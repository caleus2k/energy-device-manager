# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""Regression test of the actual Bridge.read method with simulated HA APIs.

Models the recorder restriction observed on Home Assistant 2026.11.1.
No upstream code or private installation data is used.
"""
from importlib import import_module
from pathlib import Path
import sys
from types import ModuleType, SimpleNamespace
import unittest
from unittest.mock import patch

COMPONENT = Path(__file__).resolve().parents[1] / "custom_components" / "energy_device_manager"


def module(name, **attributes):
    result = ModuleType(name)
    result.__dict__.update(attributes)
    return result


def load_adapter():
    package = module("_edm_runtime_fixture", __path__=[str(COMPONENT)])
    components = module("homeassistant.components")
    components.websocket_api = SimpleNamespace(
        require_admin=lambda fn: fn,
        websocket_command=lambda schema: lambda fn: fn,
        async_response=lambda fn: fn,
    )
    helpers = module("homeassistant.helpers")
    helpers.device_registry = SimpleNamespace(async_get=lambda hass: hass.devices)
    helpers.entity_registry = SimpleNamespace(async_get=lambda hass: hass.registry)

    async def get_manager(hass):
        return hass.manager

    async def list_statistics(hass, statistic_ids=None, statistic_type=None):
        hass.recorder_calls.append((statistic_ids, statistic_type))
        # Deliberately model the mutually exclusive filter contract, not HA source.
        if statistic_ids is not None and statistic_type is not None:
            raise ValueError("Recorder filters conflict")
        return [entry for entry in hass.statistics if entry["statistic_id"] in statistic_ids]

    fake_modules = {
        "_edm_runtime_fixture": package,
        "voluptuous": module("voluptuous", Required=lambda value: value, Optional=lambda value: value),
        "homeassistant": module("homeassistant"),
        "homeassistant.components": components,
        "homeassistant.components.energy": module("homeassistant.components.energy"),
        "homeassistant.components.energy.data": module("homeassistant.components.energy.data", async_get_manager=get_manager),
        "homeassistant.components.recorder": module("homeassistant.components.recorder"),
        "homeassistant.components.recorder.statistics": module("homeassistant.components.recorder.statistics", async_list_statistic_ids=list_statistics),
        "homeassistant.core": module("homeassistant.core", callback=lambda fn: fn),
        "homeassistant.helpers": helpers,
        "homeassistant.helpers.event": module("homeassistant.helpers.event", async_track_time_interval=lambda *args: None),
        "homeassistant.helpers.start": module("homeassistant.helpers.start", async_at_started=lambda *args: None),
        "homeassistant.helpers.storage": module("homeassistant.helpers.storage", Store=lambda *args: None),
    }
    with patch.dict(sys.modules, fake_modules):
        return import_module("_edm_runtime_fixture.runtime")


class TestRecorderAdapter(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.runtime = load_adapter()
        self.prefs = {"device_consumption": [], "energy_sources": []}
        self.hass = SimpleNamespace(
            manager=SimpleNamespace(data=self.prefs),
            registry=SimpleNamespace(entities={}),
            devices=SimpleNamespace(async_get=lambda key: None),
            recorder_calls=[],
            statistics=[],
            states=SimpleNamespace(async_all=lambda: self.states),
        )
        self.states = []

    def sensor(self, key, kind="energy"):
        entity_id = "sensor." + key
        self.states.append(SimpleNamespace(entity_id=entity_id, state="3",
            attributes={"device_class": kind, "state_class": "total_increasing",
                        "unit_of_measurement": "kWh" if kind == "energy" else "W"}))
        return entity_id

    async def test_id_filter_only_and_still_requires_sum(self):
        good = self.sensor("sum")
        mean_only = self.sensor("mean")
        unknown = self.sensor("without_statistics")
        self.sensor("power", "power")
        self.hass.statistics = [
            {"statistic_id": good, "has_sum": True, "unit_class": "energy",
             "statistics_unit_of_measurement": "kWh"},
            {"statistic_id": mean_only, "has_sum": False, "unit_class": "energy",
             "statistics_unit_of_measurement": "kWh"},
        ]
        before, rows = await self.runtime.Bridge(self.hass).read()
        self.assertEqual(self.hass.recorder_calls, [({good, mean_only, unknown}, None)])
        by_id = {row["id"]: row for row in rows}
        self.assertEqual(by_id[good]["status"], "available")
        for sensor_id in (mean_only, unknown):
            self.assertEqual(by_id[sensor_id]["status"], "review")
            self.assertEqual(by_id[sensor_id]["reason"], "statistics")
        self.assertEqual(by_id["sensor.power"]["status"], "power")
        self.assertEqual(before, self.prefs)
        self.assertEqual(self.prefs, {"device_consumption": [], "energy_sources": []})

    async def test_no_energy_entities_skips_recorder(self):
        self.sensor("power_only", "power")
        _, rows = await self.runtime.Bridge(self.hass).read()
        self.assertEqual(self.hass.recorder_calls, [])
        self.assertEqual(rows[0]["status"], "power")

    async def test_notifications_include_reload_hint_and_write_guard(self):
        calls = []
        async def service_call(domain, service, data, blocking):
            calls.append((domain, service, data, blocking))
        self.hass.services = SimpleNamespace(async_call=service_call)
        for lang, reload_hint, guard_hint in (
                ("de", "App neu", "Schreibschutz"),
                ("en", "restart the app", "writes paused")):
            self.hass.config = SimpleNamespace(language=lang)
            bridge = self.runtime.Bridge(self.hass)
            await bridge.notify("added", ["washer"])
            self.assertIn(reload_hint, calls[-1][2]["message"])
            self.assertTrue(calls[-1][2]["notification_id"].endswith("_added"))
            await bridge.notify("blocked", ["washer"])
            self.assertIn(guard_hint, calls[-1][2]["title"])
            self.assertTrue(calls[-1][2]["notification_id"].endswith("_blocked"))

    async def test_nonadmin_cannot_acknowledge_guard(self):
        errors = []
        self.hass.data = {self.runtime.DOMAIN: {"controller": object()}}
        connection = SimpleNamespace(user=SimpleNamespace(is_admin=False),
                                     send_error=lambda *args: errors.append(args))
        await self.runtime.manage(self.hass, connection, {"id": 1, "action": "acknowledge_write"})
        self.assertEqual(errors[0][1], "not_allowed")

    async def test_partial_subscription_failure_removes_controller(self):
        removed = []
        controllers = []
        runtime = {}
        async def load():
            return None
        def register_start(*args):
            controllers.append(runtime["controller"])
            return lambda: removed.append("start")
        with patch.object(self.runtime, "Store", return_value=SimpleNamespace(async_load=load)), \
                patch.object(self.runtime, "async_at_started", side_effect=register_start), \
                patch.object(self.runtime, "async_track_time_interval", side_effect=RuntimeError("setup failed")):
            with self.assertRaises(RuntimeError):
                await self.runtime.start_controller(self.hass, runtime)
        self.assertEqual(removed, ["start"])
        self.assertTrue(controllers[0].stopped)
        self.assertNotIn("controller", runtime)
        self.assertNotIn("unsubscribers", runtime)

    async def test_unload_removes_other_callback_even_if_one_fails(self):
        controller = self.runtime.Controller(object(), None)
        removed = []
        def failing_unsubscribe():
            raise RuntimeError("unsubscribe failed")
        runtime = {"controller": controller,
                   "unsubscribers": [failing_unsubscribe, lambda: removed.append("interval")]}
        with self.assertLogs("_edm_runtime_fixture.runtime", level="ERROR"):
            await self.runtime.stop_controller(runtime)
        self.assertTrue(controller.stopped)
        self.assertEqual(removed, ["interval"])
        self.assertEqual(runtime, {})

    async def test_nonadmin_cannot_send_any_supported_command(self):
        errors = []
        self.hass.data = {self.runtime.DOMAIN: {"controller": object()}}
        connection = SimpleNamespace(user=SimpleNamespace(is_admin=False),
                                     send_error=lambda *args: errors.append(args))
        for action in ("scan", "status", "configure", "ignore", "restore",
                       "add", "approve", "revoke", "acknowledge_write"):
            await self.runtime.manage(self.hass, connection, {"id": 1, "action": action})
        self.assertEqual([e[1] for e in errors], ["not_allowed"] * 9)

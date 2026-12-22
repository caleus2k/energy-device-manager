# SPDX-License-Identifier: MIT
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""HA-independent backend tests, including restart and write failure."""
import asyncio
from copy import deepcopy
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "custom_components" / "energy_device_manager"))
from engine import Controller, SafetyError, initial_settings, inspect_sensors, verify_addition


class FakeBridge:
    def __init__(self):
        self.prefs = {"energy_sources": [{"type": "grid", "stat_energy_from": "sensor.grid"}],
                      "device_consumption": [{"stat_consumption": "sensor.old", "name": "Old"}],
                      "fixed_costs": [{"number_amount": 12.10}]}
        self.states, self.entities, self.devices = {}, {}, {}
        self.stats, self.notices, self.writes = [], [], []
        self.saved = None
        self.fail = False
        for name in ("washer", "old", "grid"):
            self.sensor(name)

    def sensor(self, name, device=None, kind="energy", unit="kWh", state="4.25",
               state_class="total_increasing", has_sum=True, stable=True):
        entity_id = "sensor." + name
        device = device or name
        self.states[entity_id] = {"state": state, "attributes": {"device_class": kind,
            "friendly_name": name, "unit_of_measurement": unit, "state_class": state_class}}
        self.entities[entity_id] = {"id": entity_id if stable else None, "device_id": device, "platform": "demo"}
        self.devices[device] = {"name": device}
        self.stats.append({"statistic_id": entity_id, "has_sum": has_sum, "unit_class": "energy",
                           "statistics_unit_of_measurement": unit})
        return entity_id

    async def read(self):
        return deepcopy(self.prefs), inspect_sensors(self.states, self.entities, self.devices, self.stats, self.prefs)

    async def save(self, data):
        self.saved = deepcopy(data)

    async def notify(self, kind, names):
        self.notices.append((kind, names))

    async def write(self, before, entity_id):
        assert self.prefs == before
        self.writes.append(entity_id)
        if self.fail:
            raise RuntimeError("simulated uncertain write")
        self.prefs["device_consumption"].append({"stat_consumption": entity_id})


class TestEngine(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.bridge = FakeBridge()
        self.c = Controller(self.bridge, None)

    async def test_default_notice_deduplicates_across_restart(self):
        await self.c.command("scan")
        await self.c.command("scan")
        restarted = Controller(self.bridge, self.bridge.saved)
        await restarted.command("scan")
        self.assertEqual(self.bridge.notices, [("new", ["washer"])])
        self.assertEqual(self.bridge.writes, [])
        self.bridge.sensor("new")
        await restarted.command("scan")
        self.assertEqual(self.bridge.notices[-1], ("new", ["new"]))

    async def test_manually_add_preserves_sources_and_costs(self):
        before = deepcopy(self.bridge.prefs)
        result = await self.c.command("add", "sensor.washer")
        self.assertEqual(result["position"], 1)
        self.assertTrue(verify_addition(before, self.bridge.prefs, "sensor.washer"))
        with self.assertRaises(SafetyError):
            await self.c.command("add", "sensor.washer")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])

    async def test_ignore_persistent_and_blocks_auto_approval(self):
        await self.c.command("ignore", "sensor.washer")
        restarted = Controller(self.bridge, self.bridge.saved)
        await restarted.command("scan")
        self.assertEqual(restarted.snapshot()["ignored"], ["sensor.washer"])
        self.assertEqual(self.bridge.notices, [])
        await restarted.command("configure", mode="auto")
        with self.assertRaises(SafetyError):
            await restarted.command("approve", "sensor.washer")
        await restarted.command("restore", "sensor.washer")
        await restarted.command("approve", "sensor.washer")
        self.assertEqual(restarted.snapshot()["approved"], ["sensor.washer"])

    async def test_manual_mode_no_notification(self):
        await self.c.command("configure", mode="manual")
        await self.c.command("scan")
        self.assertEqual(self.bridge.notices, [])
        self.assertEqual(self.bridge.writes, [])

    async def test_auto_opt_in_not_enough_single_use(self):
        await self.c.command("configure", mode="auto")
        await self.c.command("scan")
        self.assertEqual(self.bridge.writes, [])
        await self.c.command("approve", "sensor.washer")
        self.assertEqual(self.bridge.writes, [])
        restarted = Controller(self.bridge, self.bridge.saved)
        await restarted.command("scan")
        await restarted.command("scan")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])
        self.assertEqual(restarted.snapshot()["approved"], [])
        self.bridge.prefs["device_consumption"].pop()
        await restarted.command("scan")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])

    async def test_failed_write_consumes_approval_no_retry(self):
        await self.c.command("configure", mode="auto")
        await self.c.command("approve", "sensor.washer")
        self.bridge.fail = True
        with self.assertRaises(RuntimeError):
            await self.c.command("scan")
        self.assertTrue(self.c.snapshot()["last_error"])
        self.bridge.fail = False
        restarted = Controller(self.bridge, self.bridge.saved)
        await restarted.command("scan")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])

    async def test_changed_fingerprint_revokes(self):
        await self.c.command("configure", mode="auto")
        await self.c.command("approve", "sensor.washer")
        self.bridge.entities["sensor.washer"]["id"] = "new_registry_id"
        await self.c.command("scan")
        self.assertEqual(self.bridge.writes, [])
        self.assertEqual(self.c.snapshot()["approved"], [])

    async def test_switch_away_revokes(self):
        await self.c.command("configure", mode="auto")
        await self.c.command("approve", "sensor.washer")
        await self.c.command("configure", mode="notify")
        await self.c.command("configure", mode="auto")
        await self.c.command("scan")
        self.assertEqual(self.bridge.writes, [])

    async def test_concurrent_add_is_serialized(self):
        results = await asyncio.gather(self.c.command("add", "sensor.washer"),
                                       self.c.command("add", "sensor.washer"), return_exceptions=True)
        self.assertEqual(self.bridge.writes, ["sensor.washer"])
        self.assertEqual(sum(isinstance(r, SafetyError) for r in results), 1)

    async def test_ambiguous_or_export_or_occupied_never_auto(self):
        self.bridge.sensor("washer_alt", device="washer")
        self.bridge.sensor("energy_export")
        self.bridge.sensor("grid_alt", device="grid")
        self.bridge.sensor("unregistered", stable=False)
        self.bridge.sensor("invalid", state="unknown")
        self.bridge.sensor("nostats", has_sum=False)
        self.bridge.sensor("power", kind="power", unit="W", state_class="measurement")
        await self.c.command("configure", mode="auto")
        await self.c.command("scan")
        for key in ("washer", "washer_alt", "energy_export", "grid_alt", "unregistered", "invalid", "nostats", "power"):
            with self.subTest(key=key), self.assertRaises(SafetyError):
                await self.c.command("approve", "sensor." + key)
        self.assertEqual(self.bridge.writes, [])

    async def test_revocation_and_ignore_cancel_pending(self):
        await self.c.command("configure", mode="auto")
        await self.c.command("approve", "sensor.washer")
        await self.c.command("revoke", "sensor.washer")
        self.assertFalse(self.c.snapshot()["approved"])
        await self.c.command("approve", "sensor.washer")
        await self.c.command("ignore", "sensor.washer")
        await self.c.command("scan")
        self.assertFalse(self.c.snapshot()["approved"])
        self.assertEqual(self.bridge.writes, [])

    async def test_new_same_device_counter_revokes_auto(self):
        await self.c.command("configure", mode="auto")
        await self.c.command("approve", "sensor.washer")
        self.bridge.sensor("washer_alt", device="washer")
        await self.c.command("scan")
        self.assertEqual(self.bridge.writes, [])
        self.assertEqual(self.c.snapshot()["approved"], [])

    def test_bad_store_fails_closed(self):
        with self.assertRaises(SafetyError):
            initial_settings({"mode": "auto"})

    def test_unknown_preferences_fail_closed(self):
        with self.assertRaises(SafetyError):
            inspect_sensors({}, {}, {}, [], {"energy_sources": [], "device_consumption": [], "config_hash": "x"})


if __name__ == "__main__":
    unittest.main()

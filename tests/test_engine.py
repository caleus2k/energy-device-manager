# SPDX-License-Identifier: Apache-2.0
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
        self.fail_save = None
        self.fail_read = False
        self.bad_write = False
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
        if self.fail_read:
            raise RuntimeError("simulated read failure")
        return deepcopy(self.prefs), inspect_sensors(self.states, self.entities, self.devices, self.stats, self.prefs)

    async def save(self, data):
        if self.fail_save and self.fail_save(data):
            raise RuntimeError("simulated storage failure")
        self.saved = deepcopy(data)

    async def notify(self, kind, names):
        self.notices.append((kind, names))

    async def write(self, before, entity_id):
        assert self.prefs == before
        assert self.saved["write_guard"] == entity_id
        self.writes.append(entity_id)
        if self.fail:
            raise RuntimeError("simulated uncertain write")
        self.prefs["device_consumption"].append({"stat_consumption": entity_id})
        if self.bad_write:
            self.prefs["fixed_costs"] = []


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
        self.assertIsNone(self.bridge.saved["write_guard"])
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

    async def test_uncertain_write_blocks_other_approvals_and_manual_writes_after_restart(self):
        self.bridge.sensor("dryer")
        await self.c.command("configure", mode="auto")
        await self.c.command("approve", "sensor.washer")
        await self.c.command("approve", "sensor.dryer")
        self.bridge.fail = True
        with self.assertRaises(RuntimeError):
            await self.c.command("scan")
        self.assertEqual(self.bridge.saved["write_guard"], "sensor.washer")
        self.assertIn(("blocked", ["washer"]), self.bridge.notices)
        self.bridge.fail = False
        restarted = Controller(self.bridge, self.bridge.saved)
        for _ in range(2):
            await restarted.command("scan")
            self.assertEqual(restarted.snapshot()["write_guard"], "sensor.washer")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])
        for action in ("add", "approve"):
            with self.assertRaises(SafetyError):
                await restarted.command(action, "sensor.dryer")
        with self.assertRaises(SafetyError):
            await restarted.command("configure", mode="auto")
        self.bridge.fail_read = True
        with self.assertRaises(RuntimeError):
            await restarted.command("acknowledge_write")
        self.bridge.fail_read = False
        before = deepcopy(self.bridge.prefs)
        result = await restarted.command("acknowledge_write")
        self.assertIsNone(result["write_guard"])
        self.assertEqual(result["mode"], "notify")
        self.assertEqual(result["approved"], [])
        self.assertEqual(self.bridge.prefs, before)
        await restarted.command("scan")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])
        await restarted.command("add", "sensor.dryer")
        self.assertEqual(self.bridge.writes, ["sensor.washer", "sensor.dryer"])

    async def test_guard_save_failure_prevents_native_write(self):
        self.bridge.fail_save = lambda data: data["write_guard"] is not None
        with self.assertRaises(RuntimeError):
            await self.c.command("add", "sensor.washer")
        self.assertEqual(self.bridge.writes, [])

    async def test_verification_failure_leaves_guard_and_never_rolls_back(self):
        self.bridge.bad_write = True
        with self.assertRaises(SafetyError):
            await self.c.command("add", "sensor.washer")
        self.assertEqual(self.bridge.saved["write_guard"], "sensor.washer")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])
        self.assertEqual(self.bridge.prefs["fixed_costs"], [])

    async def test_clear_guard_save_failure_leaves_previous_guard(self):
        self.bridge.fail_save = lambda data: data["write_guard"] is None
        with self.assertRaises(RuntimeError):
            await self.c.command("add", "sensor.washer")
        restarted = Controller(self.bridge, self.bridge.saved)
        await restarted.command("scan")
        self.assertEqual(restarted.snapshot()["write_guard"], "sensor.washer")
        self.assertEqual(self.bridge.writes, ["sensor.washer"])

    def test_existing_settings_migrate_without_losing_ignores(self):
        original = {"mode":"notify", "ignored":["sensor.washer"], "approved":{}, "notified":["sensor.old"]}
        result = initial_settings(original)
        self.assertEqual(result, {**original, "write_guard":None})
        with self.assertRaises(SafetyError):
            initial_settings({**original, "write_guard": True})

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

    async def test_unload_during_scan_read_does_not_notify_or_write(self):
        await self.c.command("configure", mode="auto")
        await self.c.command("approve", "sensor.washer")
        read = self.bridge.read
        async def stop_during_read():
            result = await read()
            self.c.stopped = True
            return result
        self.bridge.read = stop_during_read
        await self.c.command("scan")
        self.assertEqual(self.bridge.notices, [])
        self.assertEqual(self.bridge.writes, [])
        self.assertIsNone(self.c.settings["write_guard"])
        self.assertEqual(self.c.snapshot()["approved"], ["sensor.washer"])

    async def test_unload_during_initial_add_read_does_not_journal_or_write(self):
        read = self.bridge.read
        async def stop_during_read():
            result = await read()
            self.c.stopped = True
            return result
        self.bridge.read = stop_during_read
        with self.assertRaises(SafetyError):
            await self.c.command("add", "sensor.washer")
        self.assertIsNone(self.bridge.saved)
        self.assertEqual(self.bridge.writes, [])

    def test_bad_store_fails_closed(self):
        with self.assertRaises(SafetyError):
            initial_settings({"mode": "auto"})

    def test_unknown_preferences_fail_closed(self):
        with self.assertRaises(SafetyError):
            inspect_sensors({}, {}, {}, [], {"energy_sources": [], "device_consumption": [], "config_hash": "x"})


if __name__ == "__main__":
    unittest.main()

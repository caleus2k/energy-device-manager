# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""Original, Home Assistant-independent detection and safety logic."""
from __future__ import annotations

import asyncio
from copy import deepcopy
from datetime import datetime, timezone
import math
import logging
import re
import unicodedata

_LOGGER = logging.getLogger(__name__)

ENERGY = {"Wh", "kWh", "MWh"}
POWER = {"W", "kW", "MW"}
MODES = {"manual", "notify", "auto"}
EXPORT = re.compile(
    r"einspeis|rückspeis|rueckspeis|energieerzeug|stromerzeug|solarertrag|"
    r"pv ertrag|export|feed in|feedin|returned energy|energy returned|return energy|"
    r"energy return|energy generation|generation energy|energy production|"
    r"production energy|solar yield|pv yield"
)


class SafetyError(Exception):
    """Operation refused or outcome needs manual verification."""


def checked_preferences(prefs):
    if (not isinstance(prefs, dict)
            or not isinstance(prefs.get("device_consumption"), list)
            or not isinstance(prefs.get("energy_sources"), list)
            or any(not isinstance(item, dict) for item in prefs["device_consumption"])
            or {"config_hash", "config_hash_per_key"} & prefs.keys()):
        raise SafetyError("Unsupported energy preferences; no change made.")
    return prefs


def sensor_ids(value):
    if isinstance(value, str) and value.startswith("sensor."):
        yield value
    elif isinstance(value, dict):
        for child in value.values():
            yield from sensor_ids(child)
    elif isinstance(value, list):
        for child in value:
            yield from sensor_ids(child)


def valid_reading(value):
    try:
        number = float(value)
        return math.isfinite(number) and number >= 0
    except (ValueError, TypeError, OverflowError):
        return False


def inspect_sensors(states, entities, devices, statistics, prefs):
    checked_preferences(prefs)
    consumed = {item.get("stat_consumption") for item in prefs["device_consumption"]}
    associated = set(sensor_ids(prefs["device_consumption"]))
    # Screen every configured energy preference, including new source types.
    sources = set(sensor_ids({k: v for k, v in prefs.items() if k != "device_consumption"}))
    occupied = {entities.get(e, {}).get("device_id") for e in associated | sources} - {None}
    stats = {item["statistic_id"]: item for item in statistics}
    rows = []
    for entity_id, state in states.items():
        if not entity_id.startswith("sensor."):
            continue
        attr = state.get("attributes", {})
        entry = entities.get(entity_id, {})
        device_id = entry.get("device_id")
        device = devices.get(device_id, {})
        if entry.get("disabled_by") or device.get("disabled_by"):
            continue
        kind = attr.get("device_class")
        if kind not in {"energy", "power"}:
            continue
        unit = attr.get("unit_of_measurement")
        metadata = stats.get(entity_id, {})
        name = attr.get("friendly_name") or entry.get("name") or entity_id
        text = " ".join(str(x) for x in (entity_id, name, entry.get("name"),
                                         entry.get("original_name")) if x)
        words = re.sub(r"[\W_]+", " ", unicodedata.normalize("NFKC", text).lower())
        row = dict(id=entity_id, deviceId=device_id, device=device.get("name_by_user") or device.get("name") or "",
                   name=name, kind=kind, unit=unit or "—", value=state.get("state"),
                   integration=entry.get("platform") or "", status="review", reason="attributes",
                   ambiguous=False, stable=False)
        if entity_id in consumed:
            row.update(status="added", reason="dashboard")
        elif entity_id in sources or entity_id in associated:
            row.update(status="used", reason="source")
        elif EXPORT.search(words):
            row.update(status="export", reason="export_hint")
        elif kind == "power":
            row.update(status="power", reason="power_only" if attr.get("state_class") == "measurement" and unit in POWER else "attributes")
        elif unit not in ENERGY or attr.get("state_class") not in {"total", "total_increasing"}:
            pass
        elif not valid_reading(state.get("state")):
            row["reason"] = "unavailable"
        elif (metadata.get("has_sum") is not True
              or metadata.get("unit_class") not in (None, "energy")
              or (metadata.get("statistics_unit_of_measurement") or metadata.get("unit_of_measurement")) not in ENERGY):
            row["reason"] = "statistics"
        elif device_id and device_id in occupied:
            row["reason"] = "same_device"
        else:
            row.update(status="available", reason="ready")
        # A fingerprint binds permission to the same registered entity, device,
        # integration, sensor ID, unit and state class; never rely on display name.
        if entry.get("id") and device_id and device and entry.get("platform"):
            row["fingerprint"] = [entry["id"], entity_id, device_id, entry["platform"],
                                  unit, attr.get("state_class"), name]
            row["stable"] = True
        rows.append(row)
    counts = {}
    metered = set()
    for row in rows:
        key = row["deviceId"]
        if key and row["kind"] == "energy" and row["status"] not in {"export", "used"}:
            counts[key] = counts.get(key, 0) + 1
        if key and row["kind"] == "energy" and row["status"] in {"available", "added", "used"}:
            metered.add(key)
    for row in rows:
        row["ambiguous"] = row["status"] == "available" and counts.get(row["deviceId"], 0) > 1
        if row["status"] == "power" and row["deviceId"] in metered:
            row.update(status="companion", reason="companion_power")
    return sorted(rows, key=lambda row: ((row["device"] or row["name"]).casefold(), row["name"].casefold(), row["id"]))


def verify_addition(before, after, entity_id):
    checked_preferences(before)
    checked_preferences(after)
    old, current = before["device_consumption"], after["device_consumption"]
    matching = [item for item in current if item.get("stat_consumption") == entity_id]
    return (len(matching) == 1 and len(current) == len(old) + 1
            and [item for item in current if item.get("stat_consumption") != entity_id] == old
            and {k: v for k, v in before.items() if k != "device_consumption"}
            == {k: v for k, v in after.items() if k != "device_consumption"})


def initial_settings(data):
    if data is None:
        return {"mode": "notify", "ignored": [], "notified": [], "approved": {}, "write_guard": None}
    if (not isinstance(data, dict) or data.get("mode") not in MODES
            or any(not isinstance(data.get(key), list) or not all(isinstance(v, str) for v in data[key])
                   for key in ("ignored", "notified"))
            or not isinstance(data.get("approved"), dict)
            or any(not isinstance(key, str) or not isinstance(value, list) or len(value) != 7
                   or not all(isinstance(v, str) for v in value)
                   for key, value in data["approved"].items())):
        raise SafetyError("Invalid EDM storage; automation not started.")
    result = deepcopy(data)
    result.setdefault("write_guard", None)
    if result["write_guard"] is not None and (
            not isinstance(result["write_guard"], str)
            or not result["write_guard"].startswith("sensor.")):
        raise SafetyError("Invalid EDM write guard; automation not started.")
    if result["mode"] != "auto":
        result["approved"] = {}
    return result


class Controller:
    """Single serialized writer; adapter owns all Home Assistant-specific calls."""

    def __init__(self, bridge, settings):
        self.bridge = bridge
        self.settings = initial_settings(settings)
        self.lock = asyncio.Lock()
        self.rows = []
        self.last_scan = None
        self.last_error = None
        self.stopped = False

    def snapshot(self):
        return {"rows": [{k: v for k, v in row.items() if k != "fingerprint"} for row in self.rows],
                "mode": self.settings["mode"], "ignored": list(self.settings["ignored"]),
                "approved": list(self.settings["approved"]), "last_scan": self.last_scan,
                "last_error": self.last_error, "write_guard": self.settings["write_guard"]}

    async def persist(self, new):
        await self.bridge.save(new)
        self.settings = new

    async def read(self):
        prefs, rows = await self.bridge.read()
        checked_preferences(prefs)
        self.rows = rows
        self.last_scan = datetime.now(timezone.utc).isoformat()
        self.last_error = None
        return prefs, rows

    def eligible(self, rows, entity_id, auto=False):
        row = next((r for r in rows if r["id"] == entity_id), None)
        if not row or row["status"] != "available" or entity_id in self.settings["ignored"]:
            raise SafetyError("Sensor is no longer available; refresh and review.")
        if auto and (row["ambiguous"] or not row["stable"]):
            raise SafetyError("Sensor is not eligible for automatic addition.")
        return row

    def require_write_unlocked(self):
        if self.settings["write_guard"] is not None:
            raise SafetyError("EDM writes paused; check Energy settings and acknowledge the review.")

    async def add(self, entity_id, auto=False):
        self.require_write_unlocked()
        before, rows = await self.read()
        if self.stopped:
            raise SafetyError("Integration unloaded; no write sent.")
        row = self.eligible(rows, entity_id, auto)
        if auto and (self.settings["mode"] != "auto"
                     or self.settings["approved"].get(entity_id) != row.get("fingerprint")):
            raise SafetyError("Automatic approval no longer matches.")
        # Journal intent before calling the native writer. A failed or interrupted
        # operation leaves the guard in place, including across normal restarts.
        new = deepcopy(self.settings)
        new["approved"].pop(entity_id, None)
        new["write_guard"] = entity_id
        await self.persist(new)
        try:
            refreshed, fresh_rows = await self.read()
            fresh = self.eligible(fresh_rows, entity_id, auto)
            if refreshed != before or fresh.get("fingerprint") != row.get("fingerprint"):
                raise SafetyError("Sensor or preferences changed; no write sent.")
            if self.stopped:
                raise SafetyError("Integration unloaded; no write sent.")
            await self.bridge.write(before, entity_id)
            after, rows = await self.read()
            if not verify_addition(before, after, entity_id):
                raise SafetyError("Write outcome could not be fully verified; check Energy settings.")
            position = next(i for i, item in enumerate(after["device_consumption"])
                            if item.get("stat_consumption") == entity_id)
            new = deepcopy(self.settings)
            new["write_guard"] = None
            await self.persist(new)
        except Exception:
            try:
                await self.bridge.notify("blocked", [row["name"]])
            except Exception:
                _LOGGER.exception("EDM could not send write-guard notification")
            raise
        return position

    async def scan(self):
        if self.stopped:
            raise SafetyError("Integration unloaded.")
        try:
            _, rows = await self.read()
            if self.stopped:
                return
            if self.settings["mode"] == "auto" and self.settings["write_guard"] is None:
                for entity_id in list(self.settings["approved"]):
                    try:
                        row = self.eligible(rows, entity_id, True)
                        if row.get("fingerprint") != self.settings["approved"][entity_id]:
                            raise SafetyError("Sensor identity changed.")
                    except SafetyError:
                        new = deepcopy(self.settings)
                        del new["approved"][entity_id]
                        await self.persist(new)
                        continue
                    # At most one write per scan; re-evaluate all candidates next time.
                    await self.add(entity_id, auto=True)
                    await self.bridge.notify("added", [row["name"]])
                    rows = self.rows
                    break
            if self.settings["mode"] in {"notify", "auto"}:
                unseen = [row for row in rows if row["status"] == "available"
                          and not row["ambiguous"] and row["id"] not in self.settings["ignored"]
                          and row["id"] not in self.settings["notified"]]
                if unseen:
                    await self.bridge.notify("new", [row["name"] for row in unseen])
                    new = deepcopy(self.settings)
                    new["notified"] = sorted(set(new["notified"]) | {r["id"] for r in unseen})
                    await self.persist(new)
        except Exception:
            self.last_error = "Background scan or write failed. Check Energy settings and logs."
            raise

    async def command(self, action, entity_id=None, mode=None):
        async with self.lock:
            if self.stopped:
                raise SafetyError("Integration unloaded.")
            result = {}
            if action == "status":
                return self.snapshot()
            if action == "scan":
                await self.scan()
            elif action == "acknowledge_write":
                if self.settings["write_guard"] is None:
                    raise SafetyError("No write review pending.")
                # Acknowledgement cannot write native energy preferences.
                # Require a fresh readable configuration and discard all approvals.
                await self.read()
                new = deepcopy(self.settings)
                new.update(mode="notify", approved={}, write_guard=None)
                await self.persist(new)
            elif action == "configure":
                if mode not in MODES:
                    raise SafetyError("Unknown operating mode.")
                if mode == "auto":
                    self.require_write_unlocked()
                new = deepcopy(self.settings)
                new["mode"] = mode
                if mode != "auto":
                    new["approved"] = {}
                await self.persist(new)
            elif action in {"ignore", "restore", "approve", "revoke", "add"}:
                if not isinstance(entity_id, str) or not entity_id.startswith("sensor."):
                    raise SafetyError("Invalid sensor ID.")
                if action == "add":
                    try:
                        result["position"] = await self.add(entity_id)
                    except Exception:
                        self.last_error = "Write or verification failed. Check Energy settings."
                        raise
                else:
                    new = deepcopy(self.settings)
                    if action == "ignore":
                        _, rows = await self.read()
                        if not any(r["id"] == entity_id and r["status"] not in {"added", "used"} for r in rows):
                            raise SafetyError("Sensor is not available for ignoring.")
                        new["ignored"] = sorted(set(new["ignored"]) | {entity_id})
                        new["approved"].pop(entity_id, None)
                    elif action == "restore":
                        new["ignored"] = [v for v in new["ignored"] if v != entity_id]
                    elif action == "revoke":
                        new["approved"].pop(entity_id, None)
                    else:
                        self.require_write_unlocked()
                        if new["mode"] != "auto":
                            raise SafetyError("Automatic mode is not active.")
                        _, rows = await self.read()
                        row = self.eligible(rows, entity_id, auto=True)
                        new["approved"][entity_id] = row["fingerprint"]
                    await self.persist(new)
            else:
                raise SafetyError("Unknown EDM action.")
            return {**self.snapshot(), **result}

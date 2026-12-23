# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""Original Home Assistant adapter; API references in PROVENANCE.md."""
from __future__ import annotations

from copy import deepcopy
from datetime import timedelta
import inspect
import html
import re
import logging

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.energy.data import async_get_manager
from homeassistant.components.recorder.statistics import async_list_statistic_ids
from homeassistant.core import callback
from homeassistant.helpers import device_registry, entity_registry
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store

from .engine import Controller, SafetyError, checked_preferences, inspect_sensors

DOMAIN = "energy_device_manager"
_LOGGER = logging.getLogger(__name__)


class Bridge:
    def __init__(self, hass):
        self.hass = hass
        self.store = Store(hass, 1, DOMAIN + ".settings")

    async def save(self, data):
        await self.store.async_save(deepcopy(data))

    async def read(self):
        manager = await async_get_manager(self.hass)
        prefs = deepcopy(checked_preferences(manager.data))
        registry = entity_registry.async_get(self.hass)
        device_reg = device_registry.async_get(self.hass)
        entities, devices, states = {}, {}, {}
        # Include inactive registered entities in the occupied-device check.
        for entry in registry.entities.values():
            entities[entry.entity_id] = {
                "id": entry.id, "device_id": entry.device_id, "platform": entry.platform,
                "name": entry.name, "original_name": entry.original_name, "disabled_by": entry.disabled_by,
            }
        for state in self.hass.states.async_all():
            if not state.entity_id.startswith("sensor."):
                continue
            states[state.entity_id] = {"state": state.state, "attributes": dict(state.attributes)}
            key = entities.get(state.entity_id, {}).get("device_id")
            if key and key not in devices:
                device = device_reg.async_get(key)
                if device:
                    devices[key] = {"name": device.name, "name_by_user": device.name_by_user,
                                    "disabled_by": device.disabled_by}
        energy_ids = {key for key, state in states.items()
                      if state["attributes"].get("device_class") == "energy"}
        # Recorder accepts either explicit IDs or a statistic-type filter, not both.
        # The detector independently requires has_sum=True on the returned metadata.
        stats = await async_list_statistic_ids(self.hass, statistic_ids=energy_ids) if energy_ids else []
        if not isinstance(stats, list) or any(not isinstance(item, dict) or "statistic_id" not in item for item in stats):
            raise SafetyError("Unsupported statistic metadata.")
        # Detect changes during recorder access; never build a write on stale prefs.
        if manager.data != prefs:
            raise SafetyError("Energy preferences changed during scan; refresh.")
        return prefs, inspect_sensors(states, entities, devices, stats, prefs)

    async def write(self, before, entity_id):
        manager = await async_get_manager(self.hass)
        if checked_preferences(manager.data) != before:
            raise SafetyError("Energy preferences changed; no write made.")
        update = {"device_consumption": deepcopy(before["device_consumption"]) + [{"stat_consumption": entity_id}]}
        native_update = getattr(manager, "async_update", None)
        if not callable(native_update):
            raise SafetyError("Unsupported native energy update API.")
        try:
            inspect.signature(native_update).bind(update)
        except (TypeError, ValueError) as err:
            raise SafetyError("Unsupported native energy update signature.") from err
        result = native_update(update)
        if inspect.isawaitable(result):
            await result

    async def notify(self, kind, names):
        # Plain text, with Markdown special characters escaped in user names.
        safe = [re.sub(r"([\\`*_{}\[\]()#!|])", r"\\\1",
                       html.escape(str(name).replace("\n", " ").replace("\r", " ")))
                for name in names]
        english = self.hass.config.language != "de"
        if kind == "new":
            title = "Energy Device Manager: new consumers" if english else "Energy Device Manager: neue Verbraucher"
            message = ("Suitable sensors found. Review before adding." if english else "Passende Sensoren gefunden. Bitte vor dem Hinzufügen prüfen.")
            notification_id = DOMAIN + "_new"
        elif kind == "added":
            title = "Energy Device Manager: consumer added" if english else "Energy Device Manager: Verbraucher hinzugefügt"
            message = ("An explicitly approved consumer was added." if english else "Ein ausdrücklich freigegebener Verbraucher wurde hinzugefügt.")
            message += (" Reload the Energy dashboard or restart the app if the entry is not visible." if english
                        else " Falls der Eintrag nicht angezeigt wird, lade das Energie-Dashboard neu oder starte die App neu.")
            notification_id = DOMAIN + "_added"
        elif kind == "blocked":
            title = "Energy Device Manager: writes paused" if english else "Energy Device Manager: Schreibschutz aktiv"
            message = ("A write was not fully verified. Check Energy settings, then acknowledge the review in EDM. No further EDM energy writes are allowed until acknowledgement." if english
                       else "Ein Schreibvorgang wurde nicht vollständig bestätigt. Prüfe die Energie-Einstellungen und bestätige anschließend die Prüfung in EDM. Bis dahin schreibt EDM keine weiteren Energie-Einträge.")
            notification_id = DOMAIN + "_blocked"
        else:
            raise ValueError("Unknown notification type.")
        await self.hass.services.async_call("persistent_notification", "create", {
            "title": title, "message": message + "\n\n" + "\n".join(safe),
            "notification_id": notification_id,
        }, blocking=True)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): DOMAIN + "/manage",
    vol.Required("action"): str,
    vol.Optional("entity_id"): str,
    vol.Optional("mode"): str,
})
@websocket_api.async_response
async def manage(hass, connection, msg):
    runtime = hass.data.get(DOMAIN, {})
    controller = runtime.get("controller")
    if not connection.user.is_admin or controller is None:
        connection.send_error(msg["id"], "not_allowed", "Administrator access and loaded integration required.")
        return
    try:
        result = await controller.command(msg["action"], msg.get("entity_id"), msg.get("mode"))
        connection.send_result(msg["id"], result)
    except SafetyError as err:
        connection.send_error(msg["id"], "edm_safety", str(err))
    except Exception:
        _LOGGER.exception("EDM operation failed; check the Energy dashboard before retrying")
        connection.send_error(msg["id"], "edm_error", "Operation failed. Check Energy settings and Home Assistant logs.")


async def start_controller(hass, runtime):
    bridge = Bridge(hass)
    controller = Controller(bridge, await bridge.store.async_load())
    runtime["controller"] = controller

    async def run_scan():
        if controller.stopped or controller.lock.locked():
            return
        try:
            await controller.command("scan")
        except Exception:
            _LOGGER.exception("EDM background scan failed; no blind retry of writes")

    @callback
    def trigger(*_):
        if not controller.stopped:
            hass.async_create_task(run_scan())

    # Record each subscription immediately so a partial setup can be undone.
    runtime["unsubscribers"] = []
    try:
        runtime["unsubscribers"].append(async_at_started(hass, trigger))
        runtime["unsubscribers"].append(
            async_track_time_interval(hass, trigger, timedelta(seconds=60))
        )
    except BaseException:
        await stop_controller(runtime)
        raise


async def stop_controller(runtime):
    controller = runtime.pop("controller", None)
    if controller:
        controller.stopped = True
    for unsubscribe in runtime.pop("unsubscribers", []):
        if callable(unsubscribe):
            try:
                unsubscribe()
            except Exception:
                # The stopped flag also prevents a leftover callback from scanning.
                _LOGGER.exception("EDM could not remove a scan subscription")
    if controller:
        async with controller.lock:
            pass

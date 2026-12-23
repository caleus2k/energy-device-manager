# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""Register the Energy Device Manager's local administrator panel.

API reference: https://contributors.home-assistant.io/frontend/custom-ui/panel/
No external implementation copied; see PROVENANCE.md.
"""

from pathlib import Path

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .runtime import manage, start_controller, stop_controller

DOMAIN = "energy_device_manager"
ASSET_URL = "/energy_device_manager_assets/0.3.0-beta.3"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Expose the bundled panel and add an administrator-only sidebar entry."""
    # A registered HTTP route survives an integration unload. Reuse it on reload.
    runtime = hass.data.setdefault(DOMAIN, {})
    if not runtime.get("assets_registered"):
        asset_dir = Path(__file__).parent / "static"
        route = StaticPathConfig(ASSET_URL, str(asset_dir), False)
        await hass.http.async_register_static_paths([route])
        runtime["assets_registered"] = True

    if not runtime.get("command_registered"):
        websocket_api.async_register_command(hass, manage)
        runtime["command_registered"] = True
    await start_controller(hass, runtime)
    try:
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=DOMAIN,
            webcomponent_name="energy-device-manager-panel-v030b3",
            sidebar_title="Energy Device Manager",
            sidebar_icon="mdi:lightning-bolt",
            module_url=f"{ASSET_URL}/panel.js",
            require_admin=True,
            config={},
        )
    except BaseException:
        await stop_controller(runtime)
        raise
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Remove the UI without altering the user's energy preferences."""
    await stop_controller(hass.data.get(DOMAIN, {}))
    frontend.async_remove_panel(hass, DOMAIN)
    return True

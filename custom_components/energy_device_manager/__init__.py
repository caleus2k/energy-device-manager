# SPDX-License-Identifier: MIT
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""Register the Energy Device Manager's local administrator panel.

API reference: https://contributors.home-assistant.io/frontend/custom-ui/panel/
No external implementation copied; see PROVENANCE.md.
"""

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

DOMAIN = "energy_device_manager"
ASSET_URL = "/energy_device_manager_assets/0.1.1"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Expose the bundled panel and add an administrator-only sidebar entry."""
    # A registered HTTP route survives an integration unload. Reuse it on reload.
    runtime = hass.data.setdefault(DOMAIN, {})
    if not runtime.get("assets_registered"):
        asset_dir = Path(__file__).parent / "static"
        route = StaticPathConfig(ASSET_URL, str(asset_dir), False)
        await hass.http.async_register_static_paths([route])
        runtime["assets_registered"] = True

    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=DOMAIN,
        webcomponent_name="energy-device-manager-panel-v011",
        sidebar_title="Energy Device Manager",
        sidebar_icon="mdi:lightning-bolt",
        module_url=f"{ASSET_URL}/panel.js",
        require_admin=True,
        config={},
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Remove the UI without altering the user's energy preferences."""
    frontend.async_remove_panel(hass, DOMAIN)
    return True

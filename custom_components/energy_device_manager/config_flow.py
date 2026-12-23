# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""UI-only setup for a single Energy Device Manager installation."""

from homeassistant.config_entries import ConfigFlow

from . import DOMAIN


class EnergyDeviceManagerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Offer explicit installation without asking for access tokens."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        """Show the setup description and create one configuration entry."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Energy Device Manager", data={})

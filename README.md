# Energy Device Manager (EDM)

**0.1.1-alpha · 2026-12-19 · unpublished development preview**

A local Home Assistant custom integration for finding electricity consumption
sensors and reviewing their inclusion in the built-in Energy dashboard.

[Deutsche Anleitung](README.de.md) · [Code provenance](PROVENANCE.md) ·
[Third-party notices](THIRD_PARTY_NOTICES.md) · [MIT license](LICENSE)

## What it does today

- Adds an admin-only sidebar panel using Home Assistant's existing session.
- Finds live energy and power sensors across integrations and labels them using
  the entity and device registries.
- Checks device class, state class, units, numeric state and recorder sum
  statistic metadata before offering an energy sensor.
- Reads the existing Energy dashboard configuration; flags exact matches,
  energy sources, and potentially overlapping sensors on already used devices.
- Groups sensor entries by registry device ID and defaults to available
  consumption candidates. Other statuses remain accessible via filters.
- Screens suspected export/generation by explicit German/English name hints;
  this conservative rule is not a definitive energy-flow classification.
- Displays multiple counters on the same device with an explicit caution.
- Keeps the header and search controls mounted during refresh, with a single
  bounded scroll surface and mobile single-column sensor rows.
- Rounds only the displayed numbers to two decimal places.
- On deliberate confirmation, reads preferences again and appends exactly one
  statistic to the existing electricity-consumer list using the HA WebSocket API.
- Re-reads the result and requests the native validation report.
- Includes search, filters, browser/user-specific ignore list and German/English UI.
- Refreshes automatically every 30 seconds **while the panel is open**.

No access token is requested; no telemetry; no external CDN; no runtime
packages beyond Home Assistant itself.

## Installation – alpha testing only

Target: Home Assistant Core 2026.11.1. This exact version has not yet been
fully tested on a running Home Assistant installation. Alpha 0.1.0 setup,
sidebar and read-only detection were confirmed in a real installation;
Alpha 0.1.1 and actual preference writes still need a live test. Use a disposable test instance
or take a full backup first. Do not edit the Energy settings concurrently while
using the alpha.

1. Extract the archive. Keep the project files, particularly the license and
   source-provenance documents (copies are also provided in the integration directory).
2. Copy the full directory
   `custom_components/energy_device_manager` into the Home Assistant
   `/config/custom_components/` folder. There must not be another
   `energy_device_manager` directory nested inside it.
3. Restart Home Assistant Core.
4. Go to Settings → Devices & services → Add integration. Search
   **Energy Device Manager** and confirm.
5. Open **Energy Device Manager** from the sidebar as an administrator.
6. Start with a read-only inspection. If the results are correct, select one
   unambiguous electricity consumption sensor, confirm it, then check the
   built-in Energy settings, including existing entries and sources.
7. For updates, replace only the EDM integration directory and restart Core.
   No need to remove or re-add the integration. Fully reload the client
   (desktop: Ctrl+F5; mobile app: close and reopen). A new versioned asset
   URL and web component name avoid the previous frontend bundle cache.

If the setup fails, inspect Settings → System → Logs, report the relevant
message, and stop. Never share access tokens, private URLs or full diagnostic
files without reviewing them.

## Safety and scope

EDM does not change `configuration.yaml`, edit `.storage` or access the
database directly. Installing and opening the panel are read-only for energy
preferences. Each confirmed action sends only the full, freshly read
`device_consumption` list plus one new entry. Home Assistant's endpoint
does not provide a verified atomic compare-and-swap contract for this alpha;
a simultaneous edit between read and write could still conflict. Do not edit
energy settings in another tab/client at the same time. If a save is uncertain,
check Energy settings before retrying. No automatic rollback or repeated write.

The name-based export check is only an exclusion heuristic. The review rules
cannot infer electrical topology, actual consumption direction,
or whether separate physical devices overlap electrically. The owner must
identify real individual consumption and avoid double counting. Multiple
independent meters within one already used registered device are conservatively
blocked; use native Energy settings for that case. Disabled sensors, external
statistic IDs, power-to-energy conversion and all unsupported source types
are outside the initial write path. Wh/kWh/MWh are intentionally the only
accepted electricity units in the alpha.

Energy statistics may take time to appear. Native HA validation runs after a
write, and warnings are shown rather than silently reverting any setting.
The ignore list is stored in the user's browser local storage (per HA origin
and user), not synced to other devices. It only hides candidates in EDM.

## Uninstall

Remove EDM from Settings → Devices & services, then remove its integration
directory and restart Core. Uninstalling EDM does not delete consumers,
statistics or helpers. Existing consumers can be removed in native Energy
settings if desired.

## Development status

- Node's built-in unit test runner: `npm test` (no npm install required).
- Python syntax: `python -m compileall -q custom_components`.
- Optional real browser smoke test with simulated Home Assistant data:
  `python tests/browser_smoke.py` (requires separately installed Playwright
  and Chromium; set CHROMIUM_PATH when using a nondefault executable).
- Passed: 21 Node tests covering eligibility, duplicates, partial write,
  preservation, confirmation, failure, export screening, device grouping,
  display formatting, stable refresh layout and admin restrictions using a DOM
  stand-in. Python compilation and JSON parsing also pass.
- Not yet verified in 0.1.1: live installation, preference writes, mobile rendering,
  HACS/Marketplace checks, accessibility audit, or atomic concurrent edits.

Next: validate against Core 2026.11.1, add persistent background discovery
and optional notifications; then add explicit opt-in auto-enrolment (with
allowlist and collision protection), native integration helpers, and
HACS/Marketplace packaging. The manifest's documentation URL points to the
official Energy documentation temporarily; replace it with EDM's own HTTPS
documentation and set the real maintainer's GitHub handle before publication.

This project is independent and is not an official Home Assistant product.
No upstream code was intentionally copied. See PROVENANCE.md for references
and the project rules for future contributions.

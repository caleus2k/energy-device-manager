# Energy Device Manager (EDM)

**0.2.1-alpha · 2026-12-19 · unpublished development preview**

A local Home Assistant custom integration for finding electricity consumers and
reviewing their inclusion in the built-in Energy dashboard.

[Deutsche Anleitung](README.de.md) · [Code provenance](PROVENANCE.md) ·
[Third-party notices](THIRD_PARTY_NOTICES.md) · [MIT license](LICENSE)

## Functionality

- Admin-only sidebar panel, grouped sensor list, search and status filters.
- Background scan at HA startup and every 60 seconds; frontend refresh every
  30 seconds; UI does not need to be open for detection.
- Energy/power classification, device registry, recorder sum statistics,
  conservative export and duplicate checks.
- Central persistent ignored entity IDs and one-time automatic approvals.
  Browser-local ignores from 0.1.x are not migrated automatically.
- Three modes: manual; notify (default, native persistent HA notification
  for new unambiguous candidates); automatic (explicit opt-in and separate
  one-time approval for every candidate). No blind auto-enrolment.
- Auto approval requires a stable registered device/entity identity and
  unambiguous detection; expires on a changed identity or eligibility, ignore,
  leaving automatic mode, or a write attempt. Maximum one write per scan.
- Preserves existing preferences; uses HA's internal energy manager for a
  partial update and verifies the result. Manual additions request additional
  native frontend validation.

No separate access token, telemetry, external CDN, bundled runtime libraries,
Gotify integration or automatic power-to-energy helper creation.

## Installation / update

Target: Core 2026.11.1. Take a full backup or use a test instance first.
Extract the ZIP and copy the complete `custom_components/energy_device_manager`
folder into HA's `/config/custom_components/` directory, replacing the old
EDM folder for updates. Restart Core. For new installation only, add Energy
Device Manager in Settings → Devices & services. Open the sidebar panel
as administrator. Fully reload the client if needed.

Start with notification mode, verify detection, test central ignore across a
restart, and add exactly one confirmed real individual consumer. Verify the
native Energy settings including the existing consumers and sources. Only
then test a single explicit automatic approval. See README.de.md for a
complete step-by-step test procedure.

## Safety and limitations

HA 2026.11.1 installation, mobile panel and manual Energy dashboard write
were confirmed by the project initiator for version 0.1.1. Version 0.2.0
loaded but its initial scan failed due to incompatible recorder filters.
Version 0.2.1 corrects that call; a successful live scan and write are
**not yet verified**. The private
energy manager API may change; its exact target source revision could not be
retrieved. The integration uses shape and signature guards, rechecks
preferences, updates only the consumer list, and verifies the result.
There is no verified atomic compare-and-swap against competing native
settings edits. Avoid concurrent changes. On any uncertain write, check the
native Energy settings before attempting another write. No automatic rollback.

Names are exclusion hints, not reliable electrical-flow metadata; EDM
cannot infer topology, submeter overlap, grid import vs actual device use, or
all possible export names. User confirmation is essential. The ignore list
uses entity IDs; renamed entities may reappear. One-time permissions are
bound to the entity's registry identity and other sensor characteristics.
A backup may restore previously outstanding permissions. Native notifications
replace an earlier notice of the same type; they are not mobile push alerts.

EDM does not directly edit the native energy storage file or database.
Uninstalling does not remove existing energy entries or statistics; its
separate settings store remains available for a future reinstall.

## Tests

- `npm test`: 22 Node logic and simulated DOM tests; no npm install.
- `python -m unittest discover -s tests -p 'test_*.py'`: 16 Python tests (14 engine tests and 2 adapter regression tests with simulated HA APIs).
- `python -m compileall -q custom_components`: syntax check.
- Optional browser smoke test with simulated HA data:
  `python tests/browser_smoke.py` (separately installed Playwright and
  Chromium required). Actual Chromium executable was unavailable; not run.
- Successful 0.2.1 HA scan, write, mobile browser and concurrency testing remain
  pending. The manifest's temporary documentation URL points to the official
  Energy documentation. Replace with EDM project docs and confirm maintainer
  identity and licensing before publication.

Independent project; not an official Home Assistant product. No intentionally
copied upstream source. See PROVENANCE.md for references and future source
attribution rules.

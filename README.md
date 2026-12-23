# Energy Device Manager (EDM)

**Current candidate: 0.3.0-beta.3 · 2026-12-23 · public beta candidate**

A local Home Assistant custom integration for finding electricity consumers and
reviewing their inclusion in the built-in Energy dashboard.

Project initiated and maintained by **Caleus2k**, with ChatGPT-assisted
development. This candidate uses Apache-2.0; the original 0.3.0-beta.1
test archive remains MIT. Beta.2 adds HACS metadata and original brand
assets, updates version identifiers and adds local package tests. The
consumer-discovery and write behavior remained unchanged in beta.2. Beta.3
hardens setup/unload cleanup and improves validation warnings; see CHANGELOG.md.

[Deutsche Anleitung](README.de.md) · [Code provenance](PROVENANCE.md) ·
[Third-party notices](THIRD_PARTY_NOTICES.md) · [Apache 2.0 license](LICENSE) · [Attribution](NOTICE) · [License history](LICENSING.md)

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
- On an uncertain write, a persistent EDM write guard blocks further entries.
  After checking native Energy settings, acknowledge the review in EDM; it
  switches to Notify mode and discards pending approvals.
- Preserves existing preferences; uses HA's internal energy manager for a
  partial update and verifies the result. Manual additions request additional
  native frontend validation.

No separate access token, telemetry, external CDN, bundled runtime libraries,
Gotify integration or automatic power-to-energy helper creation.

## Marketplace (public beta, not yet in the default catalog)

EDM targets the built-in Home Assistant Marketplace (Core 2026.11 onward).
The technical HACS metadata and catalog remain in use. The repository is
public. On 2026-12-23 the maintainer reported successful HACS and Hassfest
validation after adding repository topics and the Energy meters/monitoring
manifest category. The initial minimum Core version is 2026.11.1.
Once the numbered GitHub pre-release is published, test it as a custom
repository with pre-releases enabled; an actual Marketplace installation
and update, independent tests and default catalog inclusion are still
pending. See
[Marketplace preparation](HACS_PREPARATION.md) and [review](REVIEW.md).

## Installation / update

Target: Core 2026.11.1. Take a full backup or use a test instance first.
For manual installation, download the source ZIP of the matching numbered release.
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
Version 0.2.1 corrected that call; successful live detection, native notification,
persistent ignores, manual and individually approved automatic additions were
confirmed on one HA 2026.11.1 installation on 2026-12-19/22. The native dashboard
needed a client reload after automatic addition. The 0.3.0-beta.1 candidate
adds a reload hint and write guard. The maintainer confirmed successful
update, scan, explicit automatic approval and addition with an inactive
EDM tab, visible native dashboard entry and revised notification on
2026-12-23. The write guard itself has only been tested with simulated failures;
the fully closed-tab scenario was still pending for beta.1. On beta.2,
the maintainer reported normal startup and a successful approved addition
after the agreed closed-client procedure and three-minute wait. The exact
write timing was not independently logged; independent installation and a
real write-guard failure test remain pending. The maintainer subsequently
reported successful beta.3 hosted regression CI and repeat practical tests.
See [TESTING.md](TESTING.md).
The private
energy manager API may change; its exact target source revision could not be
retrieved. The integration uses shape and signature guards, rechecks
preferences, updates only the consumer list, and verifies the result.
There is no verified atomic compare-and-swap against competing native
settings edits. Avoid concurrent changes. On any uncertain write, check the
native Energy settings and acknowledge the review in EDM. No automatic rollback.
The guard depends on successful persistence and read-back of EDM's Store and
verification of the native in-memory preferences; this is not a guarantee of
filesystem durability or atomic cross-integration writes. Do not downgrade
while locked: older code does not enforce the new guard.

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

Repository CI configuration is in `.github/workflows/tests.yml`. It runs
the same tests and syntax checks on a GitHub-hosted Ubuntu runner for pushes
to main, pull requests to main, or manually requested runs, with read-only
permissions and a five-minute job timeout. The action is pinned; there are
no package installation steps, Home Assistant connection, secrets configured
by EDM, or automatic releases. See PROVENANCE.md and THIRD_PARTY_NOTICES.md.
The first hosted run (EDM tests #1) succeeded on 2026-12-23 in 21 seconds;
see TESTING.md. A passing CI run does not replace tests on a real HA instance.
Private repositories may consume the account's included GitHub Actions compute
usage. Review GitHub billing settings before enabling CI:
https://docs.github.com/en/billing/concepts/product-billing/github-actions.


- `npm test`: 25 Node logic and simulated DOM tests; no npm install.
- `python -m unittest discover -s tests -p 'test_*.py'`: 34 Python tests (21 engine, 7 adapter tests with simulated HA APIs, and 6 local packaging tests).
- `python -m compileall -q custom_components`: syntax check.
- Optional browser smoke test with simulated HA data:
  `python tests/browser_smoke.py` (separately installed Playwright and
  Chromium required). The candidate smoke test was attempted, but Chromium
  could not launch because its binary was unavailable; no browser test passed.
- Independent installations, a complete compatibility matrix, concurrency
  testing, real Marketplace installation/update and final rights review remain pending.
  Both official validators passed per maintainer report on 2026-12-23.

Independent project; not an official Home Assistant product. No intentionally
copied upstream source. See PROVENANCE.md for references and future source
attribution rules.

Release preparation and remaining checks: see [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) and [IMPORT_HISTORY.md](IMPORT_HISTORY.md).

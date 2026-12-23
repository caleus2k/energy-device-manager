# Changelog

## Public beta preparation – 2026-12-23

- Maintainer approved the public active repository after reviewing the public profile and local Git history. The historical archive must remain private.
- The initial HACS run was blocked by private visibility; after publication the topics check failed. The maintainer added topics and the valid manifest category `energy.meters_monitoring`, and reported both HACS and Hassfest passing with no ignored checks.
- Prepared public pre-release documentation for 0.3.0-beta.3. No discovery, Energy write, storage or dependency changes.
- Marketplace custom-repository installation/update, independent integration tests, isolated real write-guard failure test and catalog inclusion remain pending.

## Repository maintenance – Marketplace validators (2026-12-23)

- Maintainer confirmed green hosted beta.3 regression CI and successful practical HA tests. See TESTING.md.
- Added manual-only Marketplace validation workflow with two independent jobs:
  HACS (integration category, no ignored checks) and Hassfest. Both action
  wrappers are pinned to maintainer-retrieved commits; upstream definitions
  and licenses checked at those commits. The validator container images remain
  upstream-controlled and mutable; see THIRD_PARTY_NOTICES.md.
- Read-only repository token, no PAT, no scheduled or automatic validator run.
  Actual hosted validator results and independent installation remain pending.
- No integration code, version, application dependencies or storage changes.

## 0.3.0-beta.3 – 2026-12-23 (private review candidate)

- Clean up partially registered scan subscriptions after a setup failure;
  mark the controller stopped and wait for an in-flight operation on unload.
- Stop a scan after its read if the integration was unloaded, and refuse a
  new add before journaling if unload occurred during the first read.
- Cancel unconfirmed UI dialogs on navigation; use an amber warning instead
  of green success when additional native validation has issues or is unavailable.
- Version/cache identifiers updated. Discovery criteria, native partial update,
  persistent write guard and storage schema otherwise unchanged.
- Seven added regression tests: 34 Python and 25 Node tests passed locally
  (59 total); no actual HA or official Marketplace validator run for beta.3 yet.
- Updated Marketplace terminology, review record and deferred test plan.
  No new network access, runtime dependencies, external CI tools or licenses.

## 0.3.0-beta.2 – 2026-12-23 (private HACS preparation candidate)

- Added root hacs.json with conservative minimum Core 2026.11.1 and
  release-only HACS downloads; HACS cannot install private repositories.
- Added project documentation/issue links and Caleus2k code ownership to
  manifest; original 256/512-pixel EDM brand icons.
- Updated manifest, package, sidebar component and cache/version identifiers.
  Discovery, safety guard and Energy write logic are unchanged.
- Added six local packaging tests to existing CI discovery (52 total tests).
  Official HACS/Hassfest checks and independent candidate testing still pending.
- Live follow-up, 2026-12-23: maintainer reported normal HA startup, EDM
  functioning and no EDM startup-log errors. After the agreed closed-client
  background scenario and three-minute wait, reopening HA showed the
  approved consumer in the native dashboard and a success notification.
  Exact write timing was not independently recorded; see TESTING.md.
- First Apache-2.0 numbered candidate; earlier archives and MIT grants remain
  intact. Separate private archive retained; cleaned active Git history has
  eight commits with neutral or GitHub-noreply author/committer identities
  and the maintainer confirmed the new private CI run passed.
- See HACS_PREPARATION.md, LICENSING.md and TESTING.md.

## Repository licensing and attribution – 2026-12-23

- Project initiator chose Apache License 2.0 (OSI-approved) for future project
  releases and public attribution using the handle **Caleus2k** only.
- Added NOTICE to the repository and integration; original copyright notices
  and the full historical MIT license are retained. The earlier MIT archives
  and their license grants are not changed or revoked.
- Updated current license metadata and source-file SPDX markers. No executable
  behavior changed; this is private repository staging, not a new numbered
  Home Assistant release. The next installable archive must have its own
  new version and matching release tag.
- Initial license/reference and privacy review recorded in LICENSING.md.
  Remaining checks are required before public release.

## Repository maintenance – 2026-12-23

- Prepared GitHub Actions CI for existing Python and JavaScript tests and syntax checks, with read-only repository permission and a pinned checkout action. No changes to the tested 0.3.0-beta.1 integration or version. First hosted run pending.
- Extended development-tool provenance and license references; no upstream implementation copied or bundled.

## 0.3.0-beta.1 – 2026-12-23 (private test candidate)

- Added a persistent write guard before manual or approved automatic native
  writes. On interruption or failed verification, future EDM energy writes
  remain blocked; read-only discovery continues. No blind retry or rollback.
- Acknowledgement requires administrative review, a fresh configuration read,
  returns to notification mode and discards all outstanding approvals.
- Added German/English write-guard notice and confirmation dialog; automatic
  success notifications now recommend reloading the dashboard/restarting the app.
- Old central settings remain compatible; identical Store schema version with
  an optional write-guard field. Do not downgrade while a write guard is active.
- New regression tests for failure, restart, other approvals, storage failures,
  verification failure, acknowledgement, migration, notification and permissions.
  23 Node and 23 Python tests passed with simulated APIs.
- New original code and documentation; consulted API contracts documented in
  PROVENANCE.md. No intentional third-party source import.
- Follow-up live test (2026-12-23): confirmed successful update, scan, explicitly approved automatic addition with inactive EDM tab, native dashboard entry and the revised success notice. Fully closed-tab test and independent installation remain pending; see TESTING.md.

## 0.2.1-alpha – 2026-12-19

- Fixed incompatible recorder filter combination reported on HA Core 2026.11.1: request explicit IDs, then apply our existing sum-statistic metadata check.
- Added two adapter regression tests with simulated HA APIs. 22 Node and 16 Python tests pass.
- Updated source provenance and versioned panel asset to avoid stale cache. No intentionally copied third-party code.
- A successful live scan and server write in this release are pending.

## 0.2.0-alpha – 2026-12-19

- Version 0.1.1 mobile layout, manual write and native Energy dashboard entry confirmed by the project initiator on actual HA.
- Server-side 60-second scanning, persistent settings and HA notices, manual/notify/individually approved automatic modes.
- Serialized writes, one-time fingerprint-bound approvals, rechecks and verification; no blind retries.
- 22 Node tests and 14 HA-independent Python tests passed; actual 0.2.0 HA and browser testing pending.
- Source and API provenance updated; no intentionally imported external source.

## 0.1.1-alpha – 2026-12-19

- User-reported mobile overlapping text in 0.1.0 addressed with a single bounded scroll surface, single-column mobile rows, stable controls and deferred updates during active scroll. Actual mobile rendering still needs a retest on the target device.
- Available-only default filter; grouped device rows, separate export/generation and associated-power categories, concise two-decimal display.
- Conservative German/English name-based export screening prevents intentionally identified export/generation sensors from entering the consumer write path; ambiguous flow still requires manual confirmation.
- Updated versioned frontend module URL and element name to prevent stale code reuse.
- 21 Node logic and simulated DOM tests passed. Real installation and write-path checks for 0.1.1 remain pending.

## 0.1.0-alpha – 2026-12-19

- Initial custom integration with UI setup and admin-only sidebar panel.
- Read-only automatic scan while panel is open, including registry and
  statistic checks.
- Confirmed addition via partial native Energy preferences update.
- Search, filters, browser-specific ignore list, German and English.
- Source provenance, license ledger and contribution policy.
- 13 passing Node logic and simulated UI tests.
- Experimental: real Home Assistant and actual browser checks remain pending.

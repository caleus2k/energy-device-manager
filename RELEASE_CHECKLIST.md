# Public beta release checklist

Project repository: https://github.com/caleus2k/energy-device-manager
Owner/maintainer handle provided by the project initiator: @Caleus2k.
Status on 2026-12-22: private staging of tested 0.2.1-alpha, not a public release.
2026-12-23: private beta.1, beta.2 and beta.3 candidates tested by maintainer; see TESTING.md.
Active repository publicly visible and both validators green per maintainer. Public pre-release and installation test pending.

## Verified baseline

- [x] Imported and checked all four earlier source archives.
- [x] 22 Node tests and 16 Python tests passed on the 0.2.1 code.
- [x] Python syntax check passed.
- [x] Live scan, new-device notification, persistent ignore/restore, manual and
  individually approved automatic additions confirmed by the project initiator.
- [x] A fresh dashboard client showed the automatically added device.
- [x] Initial targeted review of source/data for private device names, internal
  IPv4 addresses and obvious credential patterns. Only a personal first name
  in two historical changelog snapshots was found and generalized.
  This is not an exhaustive secret scan.
- [x] Source provenance and license files already present. No intentionally
  copied third-party implementation and no bundled external runtime libraries.

## Before publishing the beta

- [x] Verify and improve error handling for uncertain native energy writes;
  a failed background write must not lead to an unnoticed later automatic
  enrollment. Preserve single-use approval and duplicate protection.
- [x] Add a clear reload hint to automatic success notices and regression test it.
- [x] Targeted source review and simulated non-admin, startup/unload and UI error tests; see REVIEW.md.
- [x] Beta.3 repeat practical test and green hosted CI reported by maintainer.
- [ ] Confirm compatibility with the actual supported HA Core release;
  the energy manager is an internal API and can change. Document minimum
  version and any known incompatible versions.
- [ ] Evaluate competing native Energy settings writes. No atomic
  compare-and-swap is presently verified; do not promise race-free writes.
- [ ] Confirm stable identity, multiple-meter cases and physical overlap
  limitations. Detection cannot establish actual energy direction/topology.
- [x] Prepare basic CI for all 59 HA-independent tests (existing runner automatically discovers them) and syntax checks.
- [x] First hosted run passed (EDM tests #1, 21 seconds, commit 09705a4, maintainer screenshot).
- [ ] Add real HA integration tests.
- [x] Maintainer chose Apache-2.0 for future versions and public handle Caleus2k only; NOTICE and full historical MIT license retained.
- [ ] Final rights/license review; distinguish consulted APIs, project
  code, standard license templates and external CI actions. Confirm maintainer
  attribution and rights before a public distribution. Pinned action primary
  licenses and checkout dependency-license directory reviewed; full transitive
  dependency/container review is not complete (see THIRD_PARTY_NOTICES.md).
- [x] Prepare manifest documentation/issue links, maintainer handle,
  HACS metadata, README, original icon and numbered candidate release notes.
- [x] GitHub topics configured by maintainer.
- [x] Pinned validator definitions and primary licenses checked; manual-only workflow prepared.
- [x] Both validator results reported passing, without ignored checks, after topics and manifest category added.
- [ ] Test actual Marketplace custom repository installation and updates; see HACS_PREPARATION.md.
- [x] Retest opt-in and explicit single approval on existing HA: successful
  automatic addition with inactive EDM tab, native dashboard entry and reload hint.
- [x] Beta.2 practical closed-client background scenario passed per maintainer:
  after reopening HA following three minutes, approved consumer and notice visible.
- [ ] Independently verify precise background-write timing if needed; confirm
  post-test logs, restored Notify mode and ignore list.
- [ ] Isolated real HA write-guard failure test and independent testers. No additional VM locally due to host capacity; deliberately failing a production write is out of scope.
- [x] Verify eight clean Git commit identities and history object scan in the
  isolated copy; maintainer confirmed the new repository is private and CI passed.
- [x] Maintainer's local scan of 251 Git objects and three private terms, plus logged-out public profile screenshot: no private name/email hits in the final scans (only icon filename false positives).
- [ ] Ensure remote-only metadata, workflow logs and artifacts contain no unintended personal data; the local scan cannot establish this. The old archive must always remain private.
- [x] Prepare 0.3.0-beta.2 and beta.3 version metadata under Apache-2.0; original MIT beta.1 unchanged.
- [x] Beta.2 update/startup and background addition scenario on existing HA.
- [ ] Independent installation, real write-guard test, release artifact and matching tag.
- [x] Explicit maintainer approval and confirmation of public visibility.
- [ ] Marketplace submission only after the required checks and a suitable full
  release, with the public catalog process checked against current documentation.

## Limitations

This is a preliminary source review and packaging checkpoint, not a completed
security or licensing certification. See TESTING.md for what was actually
observed. Beta.2 passed 52 local automated tests and the maintainer's live
automatic-addition scenario after the agreed closed-client procedure; it is not
a completed public beta. No deliberate failure was provoked on production HA.
Precise write timing was not independently logged. The real write-guard failure
and independent installation tests remain open.

Beta.3 review: 59 simulated/local tests passed; the maintainer reported
successful hosted CI and the practical repeat test on the existing installation. The active remote is not
accessible to the reviewing assistant. See REVIEW.md for the precise review
scope and remaining checks. The public visibility decision was approved; do not make the separate archive public.

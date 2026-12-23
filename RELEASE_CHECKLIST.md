# Private staging: beta release checklist

Project repository: https://github.com/caleus2k/energy-device-manager
Owner/maintainer handle provided by the project initiator: @Caleus2k.
Status on 2026-12-22: private staging of tested 0.2.1-alpha, not a public release.
2026-12-23: 0.3.0-beta.1 private candidate tested by maintainer; see TESTING.md.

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
- [ ] Review frontend permissions, lifecycle/unload and UI error states.
- [ ] Confirm compatibility with the actual supported HA Core release;
  the energy manager is an internal API and can change. Document minimum
  version and any known incompatible versions.
- [ ] Evaluate competing native Energy settings writes. No atomic
  compare-and-swap is presently verified; do not promise race-free writes.
- [ ] Confirm stable identity, multiple-meter cases and physical overlap
  limitations. Detection cannot establish actual energy direction/topology.
- [x] Prepare basic CI for all existing 46 HA-independent tests and syntax checks.
- [x] First hosted run passed (EDM tests #1, 21 seconds, commit 09705a4, maintainer screenshot).
- [ ] Add real HA integration tests.
- [x] Maintainer chose Apache-2.0 for future versions and public handle Caleus2k only; NOTICE and full historical MIT license retained.
- [ ] Final rights/license review; distinguish consulted APIs, project
  code, standard license templates and external CI actions. Confirm maintainer
  attribution and rights before a public distribution. Verify license and
  dependency notices at the pinned checkout revision (see THIRD_PARTY_NOTICES.md).
- [x] Prepare manifest documentation/issue links, maintainer handle,
  HACS metadata, README, original icon and numbered candidate release notes.
- [ ] Confirm GitHub topics and Issues, add pinned/reviewed official validators,
  test actual HACS custom repository installation and updates; see HACS_PREPARATION.md.
- [x] Retest opt-in and explicit single approval on existing HA: successful
  automatic addition with inactive EDM tab, native dashboard entry and reload hint.
- [ ] Confirm fully closed-tab operation and test write guard on separate real
  HA test instance; invite independent testers.
- [x] Verify eight clean Git commit identities and history object scan in the
  isolated copy; maintainer confirmed the new repository is private and CI passed.
- [ ] Verify public profile, repository metadata, workflow logs, tags/branches,
  file content and artifacts for unintended personal data; the old archive must
  always remain private.
- [x] Prepare 0.3.0-beta.2 version metadata under Apache-2.0; original MIT beta.1 unchanged.
- [ ] Verify the complete candidate on HA, prepare release artifact and matching tag.
- [ ] Explicit approval from the maintainer to change repository visibility.
- [ ] Marketplace submission only after the required checks and a suitable full
  release, with the public catalog process checked against current documentation.

## Limitations

This is a preliminary source review and packaging checkpoint, not a completed
security or licensing certification. See TESTING.md for what was actually
observed. The candidate passed 46 simulated tests and the maintainer's live
automatic-addition scenario; it is not a completed public beta. No deliberate
failure was provoked on production HA. The fully closed-tab scenario and real
write-guard failure test remain open.

# Private staging: beta release checklist

Project repository: https://github.com/caleus2k/energy-device-manager
Owner/maintainer handle provided by the project initiator: @Caleus2k.
Status on 2026-12-22: private staging of tested 0.2.1-alpha, not a public release.
No runtime implementation changes in this staging commit.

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

- [ ] Verify and improve error handling for uncertain native energy writes;
  a failed background write must not lead to an unnoticed later automatic
  enrollment. Preserve single-use approval and duplicate protection.
- [ ] Add a clear reload hint to automatic success notices and regression test it.
- [ ] Review frontend permissions, lifecycle/unload and UI error states.
- [ ] Confirm compatibility with the actual supported HA Core release;
  the energy manager is an internal API and can change. Document minimum
  version and any known incompatible versions.
- [ ] Evaluate competing native Energy settings writes. No atomic
  compare-and-swap is presently verified; do not promise race-free writes.
- [ ] Confirm stable identity, multiple-meter cases and physical overlap
  limitations. Detection cannot establish actual energy direction/topology.
- [ ] Add real HA tests and CI; preserve existing 38 tests.
- [ ] Review licenses and reference records; distinguish consulted APIs, project
  code, standard license templates and external CI actions. Confirm maintainer
  attribution and rights before a public distribution. No new license terms
  are assumed by this staging step.
- [ ] Update manifest documentation and issue-tracker links, maintainer handle,
  HACS/Marketplace metadata, README, badge/icon and release notes.
- [ ] Keep auto mode opt-in. Test release candidate again on the existing HA
  instance, then invite independent testers.
- [ ] Explicit approval from the maintainer to change repository visibility.
- [ ] Marketplace submission only after the required checks and a suitable full
  release, with the public catalog process checked against current documentation.

## Limitations

This is a preliminary source review and packaging checkpoint, not a completed
security or licensing certification. See TESTING.md for what was actually
observed. The original beta implementation is still to be prepared; this
private upload is the reproducible baseline.

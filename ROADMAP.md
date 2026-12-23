# Roadmap

The project maintainer decides the release milestones.

## 0.1.x – verify and stabilize
- [x] Local installable alpha source and first tests
- [x] User-confirmed installation, panel and read-only scan of 0.1.0
- [x] Verify 0.1.1 mobile layout and actual write path on target HA
- [ ] Compare live preferences and validation response with mock contracts
- [ ] Verify desktop/mobile rendering and accessibility
- [ ] Retest duplicate situations with actual Shelly and Zigbee2MQTT devices
- [ ] Evaluate atomic update strategy and document behavior on concurrent edits

## 0.2 – persistent discovery
- [x] Server-side periodic detection (startup + 60 seconds)
- [ ] Optional event-driven fast discovery
- [x] Persistent HA-side ignore/approval list and notices
- [x] Native Home Assistant notifications
- [ ] Configurable local Gotify notifications
- [ ] Distinguish genuine loads from generation and overlapping submetering
- [x] Optional carefully guarded auto-add mode with one-time explicit approvals
- [x] Observe real HA 0.2.0 recorder filter failure; fix in 0.2.1
- [x] Validate 0.2.1 scan, notification, manual/approved-auto write and ignore persistence on one actual HA installation
- [x] Background-with-panel-closed practical scenario reported successful in beta.2
- [ ] Independent installer

## Future – power-to-energy helper support (after initial beta)
- [ ] Reuse existing native integration helper before creating another
- [ ] Choose calculation method based on measurement pattern
- [ ] Verify compatible units, history and restart behavior
- [ ] Provide power pairing only when matching is unambiguous

## 0.3.0-beta – release preparation
- [x] Private repository created by the maintainer; local Git history prepared
- [x] Private beta.1 candidate: persistent write guard, reload hint, regression tests
- [x] Maintainer's live beta.1 update and approved automatic addition with inactive EDM tab; revised notice and native dashboard entry verified
- [x] Beta.2 update, normal startup and practical closed-client automatic addition scenario
- [x] Beta.3 local lifecycle and validation-warning hardening, 59 tests
- [x] Beta.3 live repeat and hosted CI reported successful by maintainer
- [ ] Complete [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md), independent tester and write-guard checks

## Public release
- [x] Maintainer chose Apache-2.0 for future releases and attribution as Caleus2k
- [ ] Complete rights and Git identity/privacy review; preserve MIT history
- [x] Prepare own HTTPS docs/issue tracker links and a clean private repository
- [x] Explicit approval and public visibility confirmed by maintainer
- [ ] License audit and source attribution review (including AI-assisted code)
- [x] Basic repository CI workflow prepared
- [x] First hosted CI run successful (21 seconds)
- [ ] Real Home Assistant integration tests and support policy
- [x] Review current Marketplace requirements; beta.2 metadata, local brand and package checks
- [x] Official HACS/Hassfest wrapper revisions and main licenses reviewed; manual validation workflow prepared
- [x] Both official validator runs passed per maintainer after metadata fixes
- [ ] Public numbered pre-release, real Marketplace install/update, suitable full release and default-catalog submission

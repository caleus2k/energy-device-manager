# EDM beta.3 targeted pre-publication review

2026-12-23 · local reconstructed source, not a certified security audit.

## Results
- All 34 Python and 25 Node tests pass on the local runner. Python syntax
  checks pass. Simulated tests are not official HA integration tests.
- WebSocket command requires administrator access (decorator and explicit
  check); the sidebar is administrator-only. UI uses DOM textContent for
  dynamic names, values and messages, not HTML injection. Backend
  notification names are escaped. No direct outbound application
  telemetry or network requests identified in the runtime source.
- Existing energy entries and other preferences are verified after a
  partial native update. Writes are serialized within EDM, checked anew,
  and protected by a persistent guard before calling the native writer.
  Automatic approvals are single use, bound to registered entity/device
  metadata, and rejected for ambiguous or ineligible candidates.
- On unload the runtime marks the controller stopped and waits for
  its lock. Beta.3 adds partial-registration cleanup and early stopped
  checks; unconfirmed dialogs are closed on navigation, and additional
  validation warnings no longer appear as green success.
- A targeted text scan of the reconstructed file tree and its five
  local historical source snapshots found no matches for the tested
  private IP/path, known personal names/device names, common email/secret
  patterns. This is not exhaustive and does not verify the active remote,
  image metadata, arbitrary secrets, profile or remote workflow logs.
- The component and repository LICENSE, historical MIT file and NOTICE
  agree byte for byte. No new runtime dependencies introduced.
  A subsequent repository-only update prepares external CI validators; their
  exact wrapper definitions and main licenses were reviewed, not their full
  container code or all transitive dependency notices. See THIRD_PARTY_NOTICES.md.

## Residual limitations and test gates
- The native Energy manager is an internal API. The only live test
  baseline is the maintainer's known installation; beta.3 practical repeat
  and hosted regression tests were reported successful on 2026-12-23.
  No official validator or actual HA integration suite was run yet.
- EDM's lock does not serialize native HA/UI or other integrations.
  A concurrent native update between the final check and partial write
  may still be lost; there is no verified atomic compare-and-swap. Avoid
  editing Energy settings while an addition is pending. The guard stops
  later writes on detected uncertainty, not every possible undetected race.
- Attributes, registry metadata and naming heuristics cannot establish
  electrical topology, overlapping submetering, sensor direction or
  physical ownership; the administrator must verify each real load.
  Approval binds metadata at the server's acceptance; no atomic
  guarantee is made about changes between UI confirmation and server
  receipt. A manual addition may use an unregistered/ambiguous sensor
  after explicit review.
- On unload, a native write already in progress may complete; stop waits
  for it. The guard persists across detected uncertain outcomes, including
  restart; no rollback or blind retry.
- Independent install, actual Marketplace installation/update, deliberate
  failure in an isolated real HA environment, supported-version matrix
  and remote privacy/rights checks remain open. No new local test VM due
  to constrained resources; no intentional production failure.
- The project remains private and there is no approved public release,
  catalog listing or formal security certification.

See TESTING.md, RELEASE_CHECKLIST.md, LICENSING.md and HACS_PREPARATION.md.

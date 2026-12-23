# Marketplace preparation — private EDM 0.3.0-beta.3
2026-12-23 · maintainer: Caleus2k

Starting with Home Assistant 2026.11, the Marketplace replaces standalone
HACS. The technical names `hacs.json`, `hacs/action` and `hacs/default` remain
in use. The filename of this document is retained for existing links.
Keep the active repository private until Caleus2k explicitly approves
publication. The separate historical archive must never be published.

| Requirement | Status |
| --- | --- |
| Single integration and manifest with links/code owner | Local packaging checks pass |
| Root hacs.json | Present, minimum Core 2026.11.1 |
| Own brand icons | Present in component brand/ |
| README, Apache-2.0, historical MIT notices | Present |
| Description and topics | Reported configured |
| Issues enabled | Verify on GitHub |
| Local regression and package checks | 59 tests passed for beta.3 |
| GitHub automated regression | Beta.3 run pending |
| Official HACS action, no ignored checks | Pending |
| Official Hassfest | Pending |
| Marketplace custom repository install/update | Pending public approval and release |
| Default catalog listing | Not submitted |

Known production baseline is Core 2026.11.1; that minimum is not a guarantee
for later Core versions, which can change internal Energy APIs. Only
numbered releases should be offered, not an unfinished default branch.

## Private phase
1. Upload the candidate files into the cleaned active project, keep the old
   archive unchanged, and check the regression workflow.
2. Check repository description/topics/Issues, the public profile and
   all remote history, branches, tags, log and release metadata for private
   information. Check that the old archive remains private.
3. Review rights, attribution and exact external CI references and notices.
   The HACS action repository advertises MIT; the Hassfest action repository
   advertises Apache-2.0. Exact immutable revisions and dependency notices
   are outstanding. They will be enabled only after review; no changes to
   the existing regression workflow in beta.3.
4. Retest the complete candidate on existing HA after a backup. A separate
   local VM is deferred due to resource constraints; do not deliberately
   provoke an uncertain write on production HA. Independent tests remain open.

## Public beta and catalog phase
Obtain explicit maintainer approval before making the cleaned repository
public. A public custom repository can be added via Marketplace even before
catalog inclusion; test install/update with independent volunteers. Before
requesting catalog inclusion, both official validators must pass (HACS
without ignored checks); then publish a suitable full GitHub release, not
just a tag. Follow the catalog maintainer's current instructions and
submit the owner PR to the alphabetized integration list in hacs/default.
A beta pre-release is not assumed to satisfy the full-release requirement.
Catalog review may take months. No listing or release has been promised.

Future direct install link (only after the project is public and installable):
https://my.home-assistant.io/redirect/marketplace_repository/?owner=caleus2k&repository=energy-device-manager&category=integration

## References reviewed 2026-12-23
- https://contributors.home-assistant.io/glossary/hacs/
- https://contributors.home-assistant.io/marketplace/guides/catalog/
- https://github.com/hacs/action
- https://github.com/home-assistant/actions
- Previous HACS metadata and packaging references: PROVENANCE.md.

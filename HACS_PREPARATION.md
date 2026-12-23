# Marketplace preparation — public EDM 0.3.0-beta.3
2026-12-23 · maintainer: Caleus2k

Starting with Home Assistant 2026.11, the Marketplace replaces standalone
HACS. The technical names `hacs.json`, `hacs/action` and `hacs/default` remain
in use. The filename of this document is retained for existing links.
Caleus2k approved public visibility on 2026-12-23 and reported that the
active repository was made public. The separate historical archive must
never be published.

| Requirement | Status |
| --- | --- |
| Single integration and manifest with links/code owner | Local packaging checks pass |
| Root hacs.json | Present, minimum Core 2026.11.1 |
| Own brand icons | Present in component brand/ |
| README, Apache-2.0, historical MIT notices | Present |
| Description and topics | Configured by maintainer; HACS passed |
| Issues enabled | HACS check passed per maintainer report |
| Local regression and package checks | 59 tests passed for beta.3 |
| GitHub automated regression | Beta.3 passing run reported |
| Official HACS action, no ignored checks | Passed per maintainer report |
| Official Hassfest | Passed per maintainer report |
| Marketplace custom repository install/update | Pending public pre-release and live test |
| Default catalog listing | Not submitted |

Known production baseline is Core 2026.11.1; that minimum is not a guarantee
for later Core versions, which can change internal Energy APIs. Only
numbered releases should be offered, not an unfinished default branch.

## Completed private preparation (historical checklist)
1. Upload the candidate files into the cleaned active project, keep the old
   archive unchanged, and check the regression workflow.
2. Check repository description/topics/Issues, the public profile and
   all remote history, branches, tags, log and release metadata for private
   information. Check that the old archive remains private.
3. Review rights, attribution and exact external CI references and notices.
   Exact wrapper definitions and main license files reviewed at the
   supplied commits; container images remain mutable. See THIRD_PARTY_NOTICES.md.
   The existing regression workflow is unchanged.
4. Beta.3 practical repeat test after the provided instructions: reported
   successful by the maintainer. A separate
   local VM is deferred due to resource constraints; do not deliberately
   provoke an uncertain write on production HA. Independent tests remain open.

## Start the official validation
The new .github/workflows/marketplace.yml has two independent jobs. In the
active repository, open Actions → Marketplace validation → Run workflow with
branch main. Confirm both HACS validation and Hassfest validation actually
completed successfully, rather than skipped. The HACS category is integration;
no checks are disabled and PR commenting is turned off. Do not add a PAT
or broaden permissions to force a green result. The private repository may
not satisfy catalog-specific checks; record failures honestly and rerun after
approved publication. A successful private trial is not official catalog approval.

Manual dispatch only for now, without a daily schedule, to respect the
maintainer's private CI quota. The hosted runner uses a short-lived read-only
repository token; the official validators examine the repository, and do not
receive Home Assistant credentials. Treat them as externally executed tools,
not a security sandbox; their container images can change. Review upstream
updates before repinning; consider Dependabot for GitHub Actions after public
release. Check the existing zero-dollar budget, do not increase it.

## Public beta and catalog phase
The maintainer approved public visibility, and both validators now pass per
the maintainer. Publish the exact validated numbered beta as a GitHub
pre-release, not as a stable release. A public custom repository can be
added via Marketplace before catalog inclusion; enable pre-releases to test
beta versions. Test install/update with independent volunteers. Before
requesting catalog inclusion, both official validators must pass (HACS
without ignored checks); then publish a suitable full GitHub release, not
just a tag. Follow the catalog maintainer's current instructions and
submit the owner PR to the alphabetized integration list in hacs/default.
A beta pre-release is not assumed to satisfy the full-release requirement.
Catalog review may take months. No listing or release has been promised.

Direct custom repository link (test after the pre-release is published):
https://my.home-assistant.io/redirect/marketplace_repository/?owner=caleus2k&repository=energy-device-manager&category=integration

## References reviewed 2026-12-23
- https://contributors.home-assistant.io/glossary/hacs/
- https://contributors.home-assistant.io/marketplace/guides/catalog/
- https://github.com/hacs/action
- https://github.com/home-assistant/actions
- Previous HACS metadata and packaging references: PROVENANCE.md.

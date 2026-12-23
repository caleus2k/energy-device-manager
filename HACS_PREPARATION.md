# HACS preparation — 0.3.0-beta.2 (private candidate)
2026-12-23 · project maintainer: Caleus2k

This is a repository and packaging milestone, not an accepted Marketplace
listing or a publicly released beta. Keep the main repository private until
Caleus2k explicitly approves publication. The original archive repository
must remain private permanently.

## Requirements reviewed

| Requirement | Status |
| --- | --- |
| One integration under custom_components/energy_device_manager | Local structure present |
| Root hacs.json | Added, minimum Core 2026.11.1 |
| Integration manifest | Own documentation, issue tracker and code owner added |
| Brand assets | Original PNG files in component brand/ |
| README and Apache-2.0 | Present; earlier MIT rights retained |
| Description and topics | Description reported present; topics to verify/set on GitHub |
| Repository issues enabled | Check on GitHub |
| Local package and regression checks | Included in existing CI |
| Official HACS action and Hassfest | Not yet configured/executed |
| Public custom repository install/update | Pending explicit approval, public repo and release |
| Default catalog | Not submitted; requires a successful full release and validators |

The HACS minimum is deliberately conservative, based on the known Core
2026.11.1 test baseline. It is not a guarantee of compatibility with newer
Core versions, particularly because EDM uses internal Energy APIs.
Only releases should be offered in HACS; the hidden default branch
setting is deliberate. Do not install from an unfinished main branch.

## Private phase
1. Upload this preparation into the cleaned private repository. Check the
   existing regression workflow, which also discovers the new package tests.
2. In GitHub About, set project topics: home-assistant, hacs,
   custom-integration, energy, energy-management. Check Issues is
   enabled and the description is meaningful.
3. Review the cleaned history and the profile, repository metadata, issues,
   workflow logs, images and other artifacts before making anything public.
   The separate old archive must never be published.
4. Test this numbered candidate manually using a complete integration folder
   and an HA backup. Do not install an overlay containing only changed files.
5. Confirm fully closed-browser discovery and safe writes on a separate HA
   test instance; independent testing and rights review remain open.

## Validation and release phase
The official HACS docs require public GitHub access for use in HACS, including
custom repositories. The default listing additionally requires the HACS
validator with no ignored checks, Hassfest, a full GitHub release after the
checks succeed, and a maintainer-submitted PR to the default list.

Before enabling new external CI tools, verify their exact immutable commits,
license and dependency notices. Sources: https://github.com/hacs/action and
https://github.com/home-assistant/actions. While private, the HACS check and
actual installation cannot be certified. New external action revisions were
not independently retrieved in this preparation, so no additional third-party
workflow is enabled. The existing CI remains unchanged; do not assume the
local checks substitute for the official validators. Keep CI permissions
minimal and respect the account's spending limits.

After the privacy and rights reviews, obtain maintainer approval before
changing visibility, configuring the official validation jobs or publishing a
release. Test a HACS manual custom-repository installation and update before
requesting default inclusion. Publish a beta only after its documented tests
and approval; a catalog request needs a suitable full release.

## References reviewed 2026-12-23

- General: https://hacs.xyz/docs/publish/start/
- Integration structure and assets: https://hacs.xyz/docs/publish/integration/
- Private repository limitation: https://hacs.xyz/docs/faq/private_repositories/
- HACS validator: https://hacs.xyz/docs/publish/action/
- Default catalog: https://hacs.xyz/docs/publish/include/
- HA manifest: https://contributors.home-assistant.io/core/integrations/manifest/
- HA brand placement and size: https://contributors.home-assistant.io/core/integrations/brands/

Only interface requirements were consulted. No third-party implementation,
brand artwork, templates or workflow code was copied in this revision.

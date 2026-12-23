# Third-party notices

## Redistributed code or assets

None intentionally included in releases 0.1.0, 0.1.1, 0.2.0, 0.2.1 and the 0.3.0-beta.1 candidate. No external runtime libraries,
vendor JavaScript, CSS, fonts, artwork, or Home Assistant source files are
bundled. This project uses its own implementation, calls Home Assistant APIs,
and uses the theme supplied by the existing Home Assistant frontend.

## Runtime environment and references

- Home Assistant Core and frontend — The Home Assistant Authors and
  respective contributors. Published under Apache-2.0. The installed host
  supplies its own packages, notices and frontend; EDM does not distribute
  these components. License references:
  https://github.com/home-assistant/core/blob/dev/LICENSE.md
  https://github.com/home-assistant/frontend/blob/dev/LICENSE.md
  A copy of the Apache license text is included for reference in
  licenses/Apache-2.0.txt.
- Probatio — Franck Nijhof, MIT license, supplied by HA Core 2026.9+ under the compatibility import `voluptuous`; not distributed by EDM. https://probatio.frenck.dev/project/license/
- Python and browser APIs — provided by the host; not bundled.
- Node.js (built-in test runner), Python (syntax checking), and optional
  Playwright/Chromium (browser smoke test) are development tools used or
  referenced, not bundled dependencies. The optional smoke test imports
  Playwright, available under Apache-2.0:
  https://github.com/microsoft/playwright-python/blob/main/LICENSE

## CI-only external action (repository maintenance)

- GitHub `actions/checkout`, v7.0.1, commit
  `3d3c42e5aac5ba805825da76410c181273ba90b1`.
  Copyright (c) 2018 GitHub, Inc. and contributors; MIT license as stated
  in both upstream main and exact pinned LICENSE, viewed 2026-12-23.
  The upstream dependency-license directory at that revision was confirmed;
  individual transitive notices were not exhaustively reviewed.
  - Release: https://github.com/actions/checkout/releases/tag/v7.0.1
  - Revision: https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1
  - Current upstream license: https://github.com/actions/checkout/blob/main/LICENSE
  - Pinned license (verified 2026-12-23): https://github.com/actions/checkout/blob/3d3c42e5aac5ba805825da76410c181273ba90b1/LICENSE
  - Upstream dependency notices: https://github.com/actions/checkout/tree/3d3c42e5aac5ba805825da76410c181273ba90b1/.licenses/npm
  - Use: external execution by GitHub Actions only. Neither upstream action
    code nor its dependencies are copied, vendored, packaged or redistributed
    by EDM. The complete upstream license and dependency notices remain
    supplied by that project.
- GitHub-hosted Ubuntu runner and its preinstalled Python/Node/npm tools are
  provided by the CI service, not distributed by EDM.

See PROVENANCE.md for the consultation ledger and future attribution process.
The current project license for future releases is Apache-2.0; it does not
supersede licenses governing external software or prior MIT grants.
The original full MIT license with its copyright notice is preserved in
licenses/MIT-legacy.txt. Earlier delivered archives remain MIT. NOTICE
credits project initiator and maintainer Caleus2k and ChatGPT assistance.
See LICENSING.md in the repository for the preliminary review and remaining
rights and privacy checks. No external runtime or CI code was added by this
license transition.

## Beta.2 branding and packaging

The new PNG icons are original project artwork generated with raster drawing,
not derived from Home Assistant's branding or third-party artwork. Pillow
13.0.0 was used solely as an authoring tool in the preparation workspace;
neither Pillow nor any of its dependencies is bundled or required by EDM.
The new metadata and packaging tests have no external dependencies.
At beta.2 preparation, HACS and Hassfest were planned CI tools, not yet
enabled or bundled (see subsequent workflow update below).

## Beta.3 review

No new third-party components, assets or external CI references introduced
in this candidate. The original EDM code, tests and documentation changes
use Apache-2.0. At this stage the validator references were still planned;
the later repository-only workflow update below records the exact revisions.

## Marketplace validation workflow (repository-only update, 2026-12-23)

- `hacs/action`: commit `1ebf01c408f29afcb6406bd431bc98fd8cbb15aa`.
  MIT; copyright (c) 2020–2022 HACS @hacs. The maintainer retrieved this
  main ref via git ls-remote; the exact action definition and license were
  then inspected in the public GitHub UI.
  - Definition: https://github.com/hacs/action/blob/1ebf01c408f29afcb6406bd431bc98fd8cbb15aa/action.yml
  - License: https://github.com/hacs/action/blob/1ebf01c408f29afcb6406bd431bc98fd8cbb15aa/LICENCE
  - Underlying tool: upstream image ghcr.io/hacs/action:main, a mutable tag.
    Uses the short-lived GitHub token. The EDM workflow supplies integration
    category, disables PR commenting, and does not ignore checks.
- `home-assistant/actions/hassfest`: commit
  `9e9565e68f5a70d874202871f4c4064d23814235`. Apache-2.0 at that repository
  revision; Home Assistant authors and contributors. The maintainer retrieved
  the master ref; the exact action definition and root license were inspected.
  - Definition: https://github.com/home-assistant/actions/blob/9e9565e68f5a70d874202871f4c4064d23814235/hassfest/action.yml
  - License: https://github.com/home-assistant/actions/blob/9e9565e68f5a70d874202871f4c4064d23814235/LICENSE
  - Uses the upstream ghcr.io/home-assistant/hassfest image (implicit latest
    tag) with the runner's checked-out workspace mounted into its container.

EDM references the published actions in GitHub CI only. No action
implementation, container, third-party notices from these images, or
dependencies are copied or distributed in the EDM package. Image contents,
full transitive licenses and all executable paths have not been independently
audited. Pinning action wrappers does not pin the image digests. Both wrappers
and their main licenses were inspected, not the complete supply chain.
Manual dispatch, read-only repository token, no HA credentials or PAT,
no automatic schedule; existing regression CI unchanged. Runtime use of EDM
remains independent of GitHub. See PROVENANCE.md and HACS_PREPARATION.md.

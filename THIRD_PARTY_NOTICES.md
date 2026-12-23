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
  in upstream main's LICENSE, viewed 2026-12-23. Exact pinned license
  retrieval was unavailable; verify the revision and its dependencies'
  notices before public release.
  - Release: https://github.com/actions/checkout/releases/tag/v7.0.1
  - Revision: https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1
  - Current upstream license: https://github.com/actions/checkout/blob/main/LICENSE
  - Pinned license (verification pending): https://github.com/actions/checkout/blob/3d3c42e5aac5ba805825da76410c181273ba90b1/LICENSE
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
HACS and Hassfest are consulted/planned external CI tools, not yet enabled
or bundled. Their exact revisions and notices remain to be verified.

## Beta.3 review

No new third-party components, assets or external CI references introduced
in this candidate. The original EDM code, tests and documentation changes
use Apache-2.0. Upstream HACS action and Hassfest are still planned
CI-only tools; exact pinned revisions and applicable notices remain open.

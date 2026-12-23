# Source provenance / Herkunftsnachweis

Versions 0.1.0, 0.1.1, 0.2.0 and 0.2.1 · recorded 2026-12-19

This document records the actual origin of the contents in this initial
development archive, including consulted APIs. The design was requested by
the project initiator. The implementation and documentation were generated
for this project with ChatGPT assistance. No human authorship or exclusive
copyright ownership of AI-generated material is asserted by this record.

## Copied or adapted source code ledger

**No intentionally copied or adapted third-party source code in any of these releases.**
No code was taken from EnergyCalc, PowerCalc, Auto Utility Meter, or any of
the earlier comparable projects. Those projects were considered as examples
of existing functionality, not as implementation sources.

Use of an API identifier, required JSON field, method signature, or
protocol message is documented below as interface use. Common idioms may
coincide with other code; no exhaustive similarity search was performed.
The standard MIT license text is reproduced from the standard license
template, not from another project's source code.

## 0.1.1 revision

Changes to the panel, logic, tests, manifest and documentation were written
for this project with ChatGPT assistance in response to the maintainer's
real-world mobile screenshot and feedback. No external code, patterns from a
third-party implementation, or new dependencies were imported. The UI layout,
scroll handling, grouping, exclusion heuristics, display rounding and tests
are new project code. The underlying HA API contracts and references from
0.1.0 are unchanged. The feedback screenshot is not distributed in this archive.

## 0.2.0 revision

Original server-side detector, controller, storage and Home Assistant adapter,
websocket command, mode/approval UI, test cases and documentation, generated
for this project with ChatGPT assistance. No third-party implementation was
intentionally copied. The server detection rules are a project-internal
Python port and extension of our own 0.1.1 JavaScript detector. The frontend
now uses the server for authoritative detection and writes; the earlier
pure JavaScript functions remain for regression tests/mock fixtures.
API contracts were researched separately; see A11–A19 below. The exact
0.2.0 adapter loaded on HA 2026.11.1; the initial read failed at the recorder filter call.

## 0.2.1 revision

The project initiator supplied a real-world HA 2026.11.1 traceback identifying
an incompatible combination of recorder ID and statistic-type filters.
A20 confirms the filter contract in the upstream development branch. We
changed our own adapter to request only specific IDs and retained the
existing independent has_sum check. The new adapter regression tests model
that restriction using fictional fixtures. No upstream source was copied;
the private traceback and device data are not distributed. Version 0.2.1
still requires a successful live scan and write-path test.

## Private repository import (2026-12-22)

Original source snapshots were imported into a reconstructed Git history;
see IMPORT_HISTORY.md for checksums and commit attribution. A personal
first name in the historical changelog was generalized before import.
The maintenance/staging documentation TESTING.md, RELEASE_CHECKLIST.md
and IMPORT_HISTORY.md is new project prose written with ChatGPT assistance;
no third-party implementation was added. The tested 0.2.1 executable
files are unchanged. GitHub is not yet a public distribution channel.

## 0.3.0-beta.1 revision (2026-12-23)

Original project-specific write-guard logic, acknowledgement command, UI,
notifications, tests and documentation developed with ChatGPT assistance in
response to the maintainer's live test and the private staging checklist.
No third-party source was intentionally copied or adapted; no dependencies,
artwork or new license terms were introduced. Existing Store API use was
reviewed against A21 (development branch; the exact 2026.11.1 revision was
not accessible). The supported manifest version format was checked against
A22. These are interface references, not imported implementations. The initial archive preceded live HA verification; afterward, on 2026-12-23,
the maintainer confirmed the normal automatic-addition scenario, not the
write-guard failure path. Only project documentation was edited after this
test. No screenshots, private device labels or entity IDs are redistributed.

| Changed files | Origin of changed lines |
| --- | --- |
| engine.py, runtime.py, static/panel.js (component folder) | Original safety logic, UI and notifications; existing HA APIs, A16 and A21 |
| __init__.py, manifest.json, package.json | Original version metadata and versioned panel registration; A1, A5, A22 |
| tests/test_engine.py, tests/test_runtime.py, tests/panel.test.js, tests/mock-panel.html, tests/browser_smoke.py | Original regression fixtures and version changes; fictional data |
| README files, CHANGELOG.md, TESTING.md, RELEASE_CHECKLIST.md, ROADMAP.md, PROVENANCE.md, THIRD_PARTY_NOTICES.md | Original project prose and documentation of references; license notices unchanged in substance |

2026-12-23 additional interface references:

- A21: Home Assistant Core Store interface, direct async_save and error
  propagation on development branch:
  https://github.com/home-assistant/core/blob/dev/homeassistant/helpers/storage.py
- A22: Home Assistant Contributors manifest version field:
  https://contributors.home-assistant.io/core/integrations/manifest/

## Repository-only CI setup (2026-12-23)

The workflow in `.github/workflows/tests.yml` is original project
configuration written with ChatGPT assistance. It invokes existing
project test commands and uses the GitHub Actions interface (A23–A25).
The single `uses:` reference invokes the externally maintained
actions/checkout action on the hosted runner, pinned to its full commit
`3d3c42e5aac5ba805825da76410c181273ba90b1` (release v7.0.1).
No part of that action's implementation, bundled dependencies or example
workflows was intentionally copied into EDM; the identifier, required
configuration keys and revision are interface references, not source imports.
See THIRD_PARTY_NOTICES.md for license verification scope.
No Home Assistant integration files were modified in this repository-only
step; installed provenance/notice files reflect the delivered beta.1 snapshot.

- A23: GitHub workflow syntax and security guidance:
  https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
  https://docs.github.com/en/actions/reference/security/secure-use
- A24: GitHub checkout v7.0.1 release, pinned commit and inputs:
  https://github.com/actions/checkout/releases/tag/v7.0.1
  https://github.com/actions/checkout/commit/3d3c42e5aac5ba805825da76410c181273ba90b1
  https://github.com/actions/checkout/blob/v7.0.1/action.yml
- A25: Hosted Ubuntu runner software reference (rolling image, not a
  fixed runtime version):
  https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md
- L5: actions/checkout upstream license (MIT on main):
  https://github.com/actions/checkout/blob/main/LICENSE

The action license at the exact pinned revision and its upstream dependency
notices must still be verified before public release; retrieval of the LICENSE
at that revision failed in this environment. No claim of a completed audit is
made. The first hosted CI run was reported successful by the maintainer on
2026-12-23 (EDM tests #1, commit 09705a4, 21 seconds; summary screenshot).

## Apache-2.0 license transition (private staging, 2026-12-23)

The project initiator and maintainer chose Apache License 2.0 for future
EDM releases and public attribution exclusively as **Caleus2k**.
The original 0.1.0–0.2.1 and 0.3.0-beta.1 archive licenses remain MIT.
Prior grants are unaffected; unchanged portions available under earlier
MIT grants may still be used under those grants. This transition covers
project material to the extent the project has the rights to license it.
The OpenAI European terms' assignment of any rights in output is qualified
by applicable law; purely AI-generated material may not be copyrightable.
This is not a claim of exclusive human authorship or a completed rights audit.
The provisional legacy copyright wording is retained; the NOTICE names
the project initiator and maintainer and openly acknowledges ChatGPT assistance.

- Both new LICENSE files are byte-for-byte copies of the already included
  standard Apache 2.0 text (L3, L6). Its original origin is recorded below.
- Both licenses/MIT-legacy.txt copies retain the preceding full MIT license
  with its original copyright notice, byte-for-byte.
- NOTICE and LICENSING.md are new original project documentation.
- Existing code, test and workflow SPDX identifiers and package.json license
  metadata reflect the current Apache-2.0 project license. Existing
  copyright lines are preserved; executable statements are unchanged.
- The documentation and NOTICE/legacy license copies are updated for the
  next distribution. No historic Git commit or delivered archive is rewritten.
  No new numbered integration release is being created in this staging change.
- No new third-party code or dependencies were added. External licenses stay
  intact. No outbound tracking, registration or license verification was added.

Additional references checked 2026-12-23:

- L6: Apache Software Foundation, Apache License 2.0, section 4 (redistribution
  and relevant NOTICE attribution), OSI approval and official text:
  https://www.apache.org/licenses/LICENSE-2.0
  https://opensource.org/license/apache-2.0
- L7: OpenAI Europe Terms of Use, Content / ownership and similarity:
  https://openai.com/policies/eu-terms-of-use/
- L8: German Copyright Act, section 69a (protection of computer programs):
  https://www.gesetze-im-internet.de/urhg/__69a.html
- L9: OSI Open Source Definition / no purpose-of-use restrictions:
  https://opensource.org/osd
- L10: HACS catalog license validation:
  https://hacs.xyz/docs/publish/include/
- L11: GitHub author identity and email privacy:
  https://docs.github.com/en/desktop/configuring-and-customizing-github-desktop/configuring-git-for-github-desktop
  https://docs.github.com/en/account-and-profile/concepts/email-addresses

## Per-file origin (historical MIT baseline and subsequent CI setup)

The following table records the **pre-transition** license identifiers for
historical origin. For current license metadata: original project source,
tests, workflow and documentation in the prepared repository are Apache-2.0
to the extent of licensable rights; the historical MIT text in legacy files
and pre-transition snapshots remains unchanged. The new NOTICE, LICENSING.md
and revised prose are original project material under Apache-2.0. The official
standard Apache and legacy MIT license texts are preserved, not modified.

| Files | Origin | API/reference IDs | SPDX |
| --- | --- | --- | --- |
| custom_components/energy_device_manager/__init__.py | New implementation | A1, A2, A3, A11, A13 | MIT |
| custom_components/energy_device_manager/config_flow.py | New implementation | A3, A4 | MIT |
| custom_components/energy_device_manager/manifest.json | New configuration using required HA keys; temporary official energy docs link | A3, A5 | MIT |
| strings.json and translations/en.json, translations/de.json (inside component folder) | New English/German text and protocol structure | A4 | MIT |
| static/logic.js | New discovery, validation and partial-update logic | A6, A7, A8, A9, A10 | MIT |
| static/panel.js | New UI, CSS and orchestration | A1, A6, A7, A9, A10, A11 | MIT |
| engine.py | Original server logic and internal port of project JS | A6–A10 | MIT |
| runtime.py | Original HA adapter | A9, A11–A20 | MIT |
| tests/test_engine.py | Original tests / fictional data | — | MIT |
| tests/test_runtime.py | Original adapter regression tests / fictional data | A19, A20 | MIT |
| tests/*.js, tests/mock-panel.html, tests/browser_smoke.py | New tests and fixtures; mock data is fictional | A1, A7, A9, A10 | MIT |
| package.json | New project metadata; standard Node ESM/test configuration | — | MIT |
| LICENSE and custom_components/energy_device_manager/LICENSE | Standard MIT template, copyright notice provisional; integration copy retained for standalone installation | L1 | MIT |
| README.md, README.de.md, PROVENANCE.md, THIRD_PARTY_NOTICES.md, CONTRIBUTING.md, CHANGELOG.md, ROADMAP.md, .gitignore | New prose/configuration | A1–A20, L1–L4 | MIT |
| .github/workflows/tests.yml | Original CI configuration; external checkout reference (not copied implementation) | A23–A25, L5 | MIT |
| custom_components/energy_device_manager/PROVENANCE.md and THIRD_PARTY_NOTICES.md | Copies packaged with integration at its tested release snapshot; repository-only CI notices are in the root documents | — | MIT |
| licenses/Apache-2.0.txt and custom_components/energy_device_manager/licenses/Apache-2.0.txt | Unmodified standard Apache license text for informational upstream reference, obtained from system common license files | L2, L3 | Apache-2.0 (license text) |

The static files and fixtures contain no third-party graphics, fonts,
bundles, or music. The UI uses Home Assistant's theme variables and the
browser's installed fonts.

## Technical references consulted (2026-12-19)

These references describe interfaces. Some are moving development branches;
we could not retrieve the exact v2026.11.1 source snapshots or verify commit
hashes in the research environment. This is explicitly not a claim that the
exact target version was tested. Do not represent these links as copied-code
attribution.

| ID | Owner / reference | Use |
| --- | --- | --- |
| A1 | Home Assistant Contributors: https://contributors.home-assistant.io/frontend/custom-ui/panel/ | Custom element properties and admin-only panel registration/unload |
| A2 | Home Assistant Contributors: https://contributors.home-assistant.io/blog/2024/06/18/async_register_static_paths/ | StaticPathConfig and nonblocking static route registration |
| A3 | Home Assistant Contributors: https://contributors.home-assistant.io/core/integrations/manifest/ | Integration fields, dependencies, config flow, manifest version |
| A4 | Home Assistant Contributors: https://contributors.home-assistant.io/core/integrations/config-flow/ | Config flow contract; one instance |
| A5 | Home Assistant Contributors: https://contributors.home-assistant.io/glossary/custom-integration/ | Custom integration distribution and version requirement |
| A6 | Home Assistant: https://www.home-assistant.io/docs/energy/faq/ | Appropriate sensor classes, statistics requirements, power vs energy |
| A7 | Home Assistant frontend, dev branch, src/data/energy.ts: https://github.com/home-assistant/frontend/blob/dev/src/data/energy.ts | energy/get_prefs, energy/save_prefs (top-level partial fields), energy/validate, device_consumption and stat_consumption field contracts |
| A8 | Home Assistant frontend issue #28326: https://github.com/home-assistant/frontend/issues/28326 | Confirms existing consumption entry structure incl. optional metadata |
| A9 | Home Assistant Core recorder, dev branch: https://github.com/home-assistant/core/blob/dev/homeassistant/components/recorder/websocket_api.py and https://github.com/home-assistant/core/blob/dev/homeassistant/components/recorder/statistics.py | recorder/list_statistic_ids, statistic_type sum, metadata fields |
| A10 | Paulus Schoutsen's API notes: https://github.com/balloob/llm-skills/blob/main/home-assistant/references/python_api.md | Names of config/entity_registry/list and config/device_registry/list |

| A11 | Home Assistant Contributors: https://contributors.home-assistant.io/core/internals/websocket-api/ and https://github.com/home-assistant/core/blob/dev/homeassistant/components/thread/websocket_api.py | Admin-gated command registration and response API |
| A12 | Home Assistant Core: https://github.com/home-assistant/core/blob/dev/homeassistant/components/energy/sensor.py and https://github.com/home-assistant/core/issues/188269 | Internal energy manager lookup and partial async_update call; issue traceback confirms signature, not exact target compatibility |
| A13 | Home Assistant Contributors: https://contributors.home-assistant.io/core/integrations/events/ and https://github.com/home-assistant/core/blob/dev/homeassistant/components/homeassistant/__init__.py | Background interval and async_at_started import |
| A14 | Home Assistant Core: https://github.com/home-assistant/core/blob/dev/homeassistant/helpers/storage.py | Store, async_load, async_save interface; reference link, exact implementation not retrieved |
| A15 | Home Assistant Core: https://github.com/home-assistant/core/blob/dev/homeassistant/helpers/entity_registry.py and https://github.com/home-assistant/core/blob/dev/homeassistant/helpers/device_registry.py | Registry access interface; reference links, exact implementation not retrieved |
| A16 | Home Assistant: https://www.home-assistant.io/actions/persistent_notification.create/ | Native notification service and replacement ID |
| A17 | Secondary API overview (not an implementation source): https://opendeep.wiki/home-assistant/core/data-history.energy-management | Energy preferences manager data and update contract; not relied on as exact revision |
| A18 | Home Assistant Contributors: https://contributors.home-assistant.io/blog/2026/09/30/probatio-validation-engine/ | HA-provided voluptuous-compatible validation alias |
| A19 | Home Assistant Core: https://github.com/home-assistant/core/blob/dev/homeassistant/components/recorder/statistics.py | Async Python statistics metadata interface |
| A20 | Home Assistant Core: https://github.com/home-assistant/core/blob/dev/homeassistant/components/recorder/table_managers/statistics_meta.py | Mutually exclusive ID and statistic-type filter contract, independently confirmed by the user's traceback on Core 2026.11.1 |

## License references

- L1: Open Source Initiative, MIT License: https://opensource.org/license/mit
- L2: Home Assistant Core license: https://github.com/home-assistant/core/blob/dev/LICENSE.md
- L3: Home Assistant frontend license: https://github.com/home-assistant/frontend/blob/dev/LICENSE.md ; Apache standard license: https://www.apache.org/licenses/LICENSE-2.0

- L4: Probatio (HA-supplied validation library, not bundled): https://probatio.frenck.dev/project/license/

## Rules for any future imported or adapted line

1. Identify upstream repository, copyright owner, exact file, immutable commit
   permalink and exact original lines; verify the license at that revision,
   including file-specific exceptions and NOTICES.
2. Verify whether rights permit the exact intended use and distribution.
   If a license is absent, uncertain or incompatible, do not import the code
   without explicit permission or a suitable alternative.
3. Preserve notices and the complete required license text; record what was
   changed. Respect attribution, source distribution and other obligations
   for the actual license, not a blanket assumption that "open source" means
   freely reusable under MIT.
4. Add a source marker adjacent to the borrowed block and a ledger entry
   mapping downstream file + lines (or stable marker) to upstream file + lines.
   For modified code, list all adapted blocks as well.
5. Maintain THIRD_PARTY_NOTICES.md and the appropriate licenses/ files. Review
   both with every release. Document new direct dependencies and their licenses.
6. Record AI assistance and references. Review and test code; attribution is not
   a substitute for permission, nor a legal guarantee.

Suggested ledger columns for the first future import:
downstream path and lines | upstream author | exact commit URL | upstream
lines | SPDX license | unchanged/adapted | required notices | verification date.

## 0.3.0-beta.2 HACS metadata and branding (2026-12-23)

- Original project additions: root hacs.json, manifest project links/code
  owner/version, six local packaging unit tests in tests/test_packaging.py,
  HACS_PREPARATION.md and documentation updates. Version/cache and
  custom-element names coordinated between Python, JavaScript and tests.
- Brand icons in custom_components/energy_device_manager/brand/: original
  abstract ascending energy-meter bars and readout on a dark teal rounded
  square, created with raster drawing in Pillow 13.0.0, used as an authoring
  tool only. No third-party images, fonts, icons, logos or upstream paths
  incorporated, no new runtime/CI dependency, and no implication of official
  Home Assistant branding. These project assets are distributed under the
  project Apache-2.0 license.
- Consulted HACS documentation for interface requirements only:
  https://hacs.xyz/docs/publish/start/,
  https://hacs.xyz/docs/publish/integration/,
  https://hacs.xyz/docs/publish/include/,
  https://hacs.xyz/docs/publish/action/,
  https://hacs.xyz/docs/faq/private_repositories/.
- Consulted HA manifest and local brand assets documentation:
  https://contributors.home-assistant.io/core/integrations/manifest/,
  https://contributors.home-assistant.io/core/integrations/brands/,
  https://contributors.home-assistant.io/core/integrations/file-structure/.
- Official HACS and Hassfest action references identified; exact revisions
  and notices still need review before adding them. No additional external CI
  code added or vendored. Existing CI discovers packaging tests without new
  dependencies. No changes to scan, classification, write or storage logic.

## 0.3.0-beta.3 lifecycle and warning review (2026-12-23)

- Original project edits to runtime.py, __init__.py, engine.py and panel.js;
  simulated tests and version identifiers updated. No upstream implementation,
  artwork, or workflow copied; no new dependencies. Existing host and browser
  interfaces reused. Review scope and limitations are recorded in REVIEW.md.
- Current terminology and catalog requirements consulted:
  https://contributors.home-assistant.io/glossary/hacs/
  https://contributors.home-assistant.io/marketplace/guides/catalog/
- Validator repositories identified (upstream default-branch licenses shown):
  https://github.com/hacs/action (MIT),
  https://github.com/home-assistant/actions (Apache-2.0).
  Immutable validator revisions and pinned checkout license/dependency notices
  could not be fully retrieved. External validation tools remain unconfigured
  until their exact references and notices can be reviewed.

## Marketplace validation workflow and live-test follow-up (2026-12-23)

- Original project workflow .github/workflows/marketplace.yml; manual dispatch
  on main, two independent hosted jobs, read-only repository permissions,
  limited timeouts, no schedule, no ignored HACS checks. Reuses existing
  checkout reference and adds two official wrapper references at full commits.
  Maintainer confirmed beta.3 CI and practical HA scenario successful; no new
  executable integration code, storage schema, assets or version changes.
- HACS interface contract: https://hacs.xyz/docs/publish/action/
- Hassfest interface contract: https://contributors.home-assistant.io/blog/2020/04/16/hassfest/
- Catalog process: https://contributors.home-assistant.io/marketplace/guides/catalog/
- Maintainer supplied exact full git ls-remote refs; the public GitHub UI
  subsequently displayed both pinned wrapper definitions and primary license
  files. Checkout v7.0.1 exact LICENSE (MIT) and .licenses/npm directory
  found at its already pinned SHA. See THIRD_PARTY_NOTICES.md for all
  immutable permalinks. Earlier inaccessible exact-source notes are
  superseded only for these inspected files. Images and all dependency
  license contents were not exhaustively audited. No vendor code or
  documentation example copied or redistributed; interface requirements
  used to construct the project-specific workflow.

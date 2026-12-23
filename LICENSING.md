# EDM licensing and attribution review

**2026-12-23 — private staging, preliminary review; not a legal certification.**

## Maintainer decision

The project initiator has selected **Apache License 2.0** for future releases
and public attribution as **Caleus2k** only. The project remains open source:
private and commercial users may use, modify and distribute the licensed
project according to Apache-2.0, without separate personal approval.
Section 4 requires preservation of applicable notices and marking modified
files on redistribution. The relevant NOTICE attribution must be retained
with redistributed derivatives. This does not require public disclosure of
private modifications, the maintainer's approval for reuse, or attribution
in every screen. No registration, telemetry, remote activation or monitoring
is implemented or planned in this change.

## License history

The original 0.1.0–0.2.1 and 0.3.0-beta.1 test archives were issued with MIT
notices. The exact former LICENSE is preserved in licenses/MIT-legacy.txt
and the integration copy. Prior license grants remain unaffected. The
private repository retains its honest history; old MIT versions may be
reused on those terms if made available to others. A license change does
not retroactively remove permissions. This staging revision adopts Apache-2.0
for project material to the extent of rights the project has to license.
The next release under Apache-2.0 needs a new, distinct version and tag;
no prior ZIP or Git commit is altered.

Caleus2k is credited as initiator and maintainer, not asserted to be the
sole human writer or copyright owner of all generated code. The historic
copyright wording is retained. OpenAI's European terms assign any rights
OpenAI has in output subject to applicable law; they do not establish that
purely generated material is protected or unique. Computer program protection
under German law depends on the legal requirements for authorship and
originality. Document human design, review and contributions; verify all
rights and new contributor permissions before distributing. Obtain legal
advice if claiming or enforcing exclusive rights or if uncertainty remains.

## Initial code and license inventory

Review scope: local project working tree reflecting the delivered beta and
repository CI configuration; not direct access to private GitHub or the
user's live system. Component manifest has an empty requirements list;
package.json has no runtime or development dependencies. Python imports
are standard library, Home Assistant host APIs and its validation alias.
Frontend imports only this project's logic and communicates with its local
HA WebSocket connection. Targeted source inspection found no direct
outbound telemetry calls; this is not a complete security audit.

| Material | License/reference | Deployment |
| --- | --- | --- |
| EDM source, tests, workflow, original documentation | Apache-2.0 for future project releases; earlier copies MIT | Project files, not intentionally copied from other projects |
| Standard Apache license text | Apache-2.0, exact pre-existing included copy | Full text in both LICENSE files; prior reference copies remain |
| Historical EDM MIT notice | MIT, unchanged original copyright wording | Full text in both licenses/MIT-legacy.txt copies |
| Home Assistant Core and frontend | Apache-2.0 verified on upstream dev branches | Host APIs/themes, no bundled upstream implementation |
| Probatio (HA validation alias) | MIT per upstream license page | Host-provided, not bundled |
| GitHub actions/checkout v7.0.1 | MIT at exact pinned revision; dependency-license directory checked, individual transitive notices not exhaustively audited | External hosted CI only; not bundled |
| HACS action | MIT at pinned wrapper commit | CI only, not bundled; mutable upstream image |
| Home Assistant Hassfest action | Apache-2.0 at pinned wrapper commit | CI only, not bundled; mutable upstream image |
| Playwright Python (optional tests) | Apache-2.0 verified on upstream main | Development tool, not bundled |
| Python standard library, Node/browser/runner tools | Host-provided terms for installed tools and dependencies | Not bundled or relicensed |

No intentional source imports from outside projects recorded. This is not
an exhaustive line-similarity search or independent copyright audit; exact
upstream revisions and third-party notices must be checked when material
is copied or distributed. See PROVENANCE.md and THIRD_PARTY_NOTICES.md.

## Before public release

- [x] Confirm user's public attribution handle and choice of OSI-approved license.
- [x] Keep earlier MIT grants and notice text, include full Apache license and NOTICE.
- [x] Review manifest, package dependency declaration, imports and direct network-call indicators.
- [ ] Confirm rights for all contributions; identify any outside code not yet disclosed.
- [x] Inspect pinned checkout license and location of upstream dependency notices; inspect both pinned validator wrapper licenses.
- [ ] Review all applicable transitive licenses/notices and rights before any future vendoring or redistribution; no external CI implementation is bundled.
- [x] Separate private archive and cleaned active history; maintainer confirmed
  eight local commits and all-object scan with no old personal email address,
  neutral first five identities, noreply latest three and successful CI.
- [ ] Independently verify repository branches/tags, workflow logs, metadata,
  file content, profile and other artifacts for personal information. The old
  repository and its historical metadata must remain private.
- [ ] Confirm release metadata, current Home Assistant Marketplace/HACS
  catalog and validation checks, real HA and independent test results.
- [x] Prepare distinct 0.3.0-beta.2 and beta.3 private Apache-2.0 candidate metadata.
- [ ] Create release archive and tag only with maintainer approval, after testing.

## Authoritative references checked 2026-12-23

- Apache Software Foundation license (especially redistribution section 4):
  https://www.apache.org/licenses/LICENSE-2.0
- OSI Apache-2.0 and MIT license texts:
  https://opensource.org/license/apache-2.0
  https://opensource.org/license/mit
- OSI Open Source Definition: https://opensource.org/osd
- HACS default catalog license check: https://hacs.xyz/docs/publish/include/
- OpenAI Europe Terms of Use: https://openai.com/policies/eu-terms-of-use/
- German Copyright Act, section 69a:
  https://www.gesetze-im-internet.de/urhg/__69a.html
- Home Assistant Core and frontend:
  https://github.com/home-assistant/core/blob/dev/LICENSE.md
  https://github.com/home-assistant/frontend/blob/dev/LICENSE.md
- Probatio license: https://probatio.frenck.dev/project/license/
- Playwright Python: https://github.com/microsoft/playwright-python/blob/main/LICENSE
- GitHub Checkout main license: https://github.com/actions/checkout/blob/main/LICENSE
- Exact pinned checkout license (verified 2026-12-23):
  https://github.com/actions/checkout/blob/3d3c42e5aac5ba805825da76410c181273ba90b1/LICENSE
- GitHub author settings and email privacy:
  https://docs.github.com/en/desktop/configuring-and-customizing-github-desktop/configuring-git-for-github-desktop
  https://docs.github.com/en/account-and-profile/concepts/email-addresses

- Pinned validator licenses and action definitions (23.12.2026): see
  THIRD_PARTY_NOTICES.md for immutable links and scope of review. No external
  action source or container is redistributed in this repository.

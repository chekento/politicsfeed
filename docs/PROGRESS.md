# Current 0.1.21 candidate · 2026-11-13

These are implementation estimates for the complete requested product, not measured test percentages. They supersede the historical tables below. Full worldwide delivery remains incomplete.

| Target | Estimated implementation | Remaining work |
| --- | ---: | --- |
| GUI across ten reference concepts | 65% | imagery, remaining density/fidelity and accessibility refinement |
| Responsive Web / Android UI | 80% | real Samsung verification and performance refinement |
| Interactive geography | 45% | precise district/municipality geometry, OSM basemap and international regional adapters |
| Worldwide election center | 30% | more elections/countries, calendar, seats, live results and licensed projections |
| Manual regions; no example default | 100% | implemented, consent-based behavior retained |
| Personal source management | 90% | actual custom RSS ingestion beyond bookmarks |
| Consent-first location | 90% | hardware verification |
| Pinned Android release process | 90% | durable production signing and hardware verification |
| Optional news sync | 55% | approved deployed endpoint and hardware end-to-end verification |

## Completed data package

**Bundestagswahl 2025 import: 316/316 = 100% of this one election's geographic scope.** Bund 1/1, Länder 16/16, Wahlkreise 299/299, both vote types and the official comparable previous-period columns. Turnout, valid/invalid votes and party totals reconcile across all territorial levels. Source hash, dates and licence recorded. This is not 100% of worldwide elections.

The associated result UI, search, maps, complete tables, dashboard entry and linked atlas are implemented. Candidate browser and Android validation are pending; implementation must not yet be called an accepted release.

Local checks: **16 JavaScript suites and 58 Python tests passed**, including 8 new import tests and complete election arithmetic/corruption checks. Android offline asset packaging passes. Local Chromium is blocked by the environment's socket restriction; genuine browser checks run in the existing GitHub workflow.

## Counted worldwide coverage

Government institutional sources: **42/195 countries**. Party-name candidate countries: **7/195**, 134 names. Official election imports: **1 election in 1 country**. None of these inventories is a complete current worldwide cabinet/party/election database.

## 0.1.21 release checklist

- [x] Official data, arithmetic and invalid-data rejection.
- [x] Offline archive UI, search, map and original-source references.
- [x] Country-linked atlas and optional all-state Germany navigation.
- [x] Local JavaScript/Python and offline-packaging checks.
- [ ] Candidate three-width browser tests and visual review.
- [ ] Candidate Android build and native tests.
- [ ] Merge validated candidate, publish APK and verify signature/hashes/assets.
- [ ] Downloadable APK handoff; physical Samsung acceptance remains a separate open test.

---

# Historical progress before 0.1.21

# Target progress — 2026-11-13

Engineering estimates below assess the complete requested product, not test coverage or factual dataset completeness. They are rounded planning assessments, not measured percentages of code or work hours. This table supersedes the older historical percentage table in STATUS.md.

| Target | Estimated implementation | Main remaining work |
| --- | ---: | --- |
| GUI across ten reference concepts | 60% | remaining header/article imagery, map/election fidelity, accessibility review |
| Responsive Web / Android UI | 80% | real-device review, performance/accessibility refinement |
| Manual regions; no example default/menu | 100% | delivered behavior with browser regression checks |
| Personal source management | 90% | actual user-source RSS ingestion beyond bookmarks |
| Consent-first location | 90% | Samsung hardware review |
| Pinned Android build / release process | 90% | permanent production signing and hardware validation |
| Approximate news sync | 55% | deployed public endpoint, hardware end-to-end verification |

## Counted source coverage (different metric)

- Government institutional entry countries: 42 / 195 = 21.5%. This is not complete cabinet coverage.
- Party-name candidate countries: 7 / 195 = 3.6%. None is claimed fully covered.
- National party-name candidates: 134; legal/activity status is not automatically verified.
- German federal states manually selectable with official evidence: 16 / 16 = 100%. This is not complete district/municipality coverage.

## 0.1.16 Alpha release checklist

- [x] Scope/version and limitations documented.
- [x] Local unit and packaging tests pass.
- [x] Current candidate passes complete Chromium checks.
- [x] Current candidate passes Android build and nine validator tests.
- [x] APK/asset/source provenance and checksum workflow implemented.
- [x] Merge verified candidate into main.
- [x] Main CI and signed APK verification pass.
- [x] Publish private GitHub prerelease and checksum/manifests.
- [x] Download published APK and verify exact hashes/package.
- [x] Link installable APK and record final status.

The checklist measures this alpha release only. It does not turn incomplete product targets into 100% completion.

## Released 0.1.16 Alpha

Alpha release checklist: **10/10 = 100% complete**. This is distinct from the long-term product estimates above.

- [Private release and five assets](https://github.com/chekento/politicsfeed/releases/tag/v0.1.16-alpha)
- Exact APK source: `4aecd8ed7f7b57f11e8f949a255395e6e76ff5f2`
- APK: 1,645,881 bytes; SHA-256 `e238a5087864568b5b2cbf254e6a11ac53b055537cc22d15c7abfbea26891642`
- All five downloaded artifact files match GitHub's published release-asset SHA-256 digests. All 69 embedded source-asset hashes and the importable JSON snapshot were checked against the APK.
- Candidate application/browser/Android checks passed; main Application #43278505473, main Chromium/gallery #43278051302 and main APK/publication #43278505779 passed.
- One main build could not resolve two pinned test dependencies. Explicit dependency refresh fixed the build; all nine Android tests were retained.

Real Samsung installation, permanent production signing, complete design parity, full international data coverage and deployed online sync remain open product targets.

## 0.1.17 increment

Compact directories, all 116 party records accessible, actual source search/status filtering, chronology filters and confirmed local preference backup/restore. No new country data is claimed. Responsive estimate stays at 80% pending physical-device/performance review. Local 14 JS suites and 50 Python tests pass; full candidate Chromium and Android checks pass. Exact final 0.1.18 evidence is linked below.

## Signing correction for 0.1.18

Certificate comparison found 0.1.16 and 0.1.17 had different debug identities. Their caches missed the actual SDK key directory. Version 0.1.18 retains the actual and legacy paths and becomes the fixed alpha certificate baseline. Future main publication fails on certificate drift. Previous keys were not retained; direct upgrades from 0.1.16/17 are not promised and no app/settings are automatically removed. This does not replace durable production signing.

## Released 0.1.18 Alpha

Final release checklist: **10/10 complete for this alpha**, distinct from the product estimates above.

- [Release and installable APK](https://github.com/chekento/politicsfeed/releases/tag/v0.1.18-alpha); [exact tests, hashes, signer and source](releases/v0.1.18-alpha.md).
- Source `c2c3ad12c92ed6f5de44a688b2fbbb63788948c8`; APK 1,659,650 bytes; SHA-256 `4adf3b7ca1c307430d19d5dcaa30e67698d790e7cbaf682a37a0a2ae51a7d766`.
- Five release files and 72 embedded assets verified. Complete three-width candidate/main Chromium, main application and main Android build/publication pass. All 30 current gallery images were published by green main #43286746282.
- Actual SDK signing key retention confirmed by main build log. 0.1.18 becomes the alpha certificate baseline; older 0.1.16/17 direct upgrades are not promised. Permanent production signing and Samsung hardware review remain open.


## 0.1.20 increment · 2026-11-13

Government directory and source analysis substantially redesigned toward the corresponding reference images. New combined filters, per-country chronology and genuine view-history navigation. Four new national primary-source entries and two dated official notices. Seven notices are not a complete world chronology. Existing lack of current cabinet/office-holder records and worldwide parties/elections remains open.

GUI estimate moves from 55% to 60% for the full ten-view target; this is a planning estimate. Responsive/function estimates stay unchanged until hardware verification. Local 15 JS suites, 50 Python tests and packaging pass; candidate and main browser/Android checks pass; final release evidence below.

## Released 0.1.20 Alpha

The release and exact integrity checks are documented in [v0.1.20-alpha](releases/v0.1.20-alpha.md). Main application, complete three-width layout and Desktop/Phone functional browser checks, 30-screen gallery publication, Android build/signature continuity/publication and RSS refresh all pass.

APK source: `327eb157d4f030d798491172c223e8468e28609f`; 1,686,715 bytes; SHA-256 `281d5b1302d14543e40581a6a3e72ff4ec8fc7232a80f7de2025fe12a16e4396`. All five release files and 76 embedded assets verified. Contains 818 RSS titles, 134 party-name candidates, 42 institutional entries and seven dated notices.

These successful checks do not imply worldwide dataset completeness, full reference parity or Samsung hardware acceptance. Product estimates at the top remain in force.


# Target progress — 2026-11-12

Engineering estimates below assess the complete requested product, not test coverage or factual dataset completeness. They are rounded planning assessments, not measured percentages of code or work hours. This table supersedes the older historical percentage table in STATUS.md.

| Target | Estimated implementation | Main remaining work |
| --- | ---: | --- |
| GUI across ten reference concepts | 55% | imagery, map/election fidelity and accessibility polish |
| Responsive Web / Android UI | 80% | real-device review, performance/accessibility refinement |
| Manual regions; no example default/menu | 100% | delivered behavior with browser regression checks |
| Personal source management | 90% | actual user-source RSS ingestion beyond bookmarks |
| Consent-first location | 90% | Samsung hardware review |
| Pinned Android build / release process | 90% | permanent production signing and hardware validation |
| Approximate news sync | 55% | deployed public endpoint, hardware end-to-end verification |

## Counted source coverage (different metric)

- Government institutional entry countries: 26 / 195 = 13.3%. This is not complete cabinet coverage.
- Party-name candidate countries: 6 / 195 = 3.1%. None is claimed fully covered.
- National party-name candidates: 116; legal/activity status is not automatically verified.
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

Compact directories, all 116 party records accessible, actual source search/status filtering, chronology filters and confirmed local preference backup/restore. No new country data is claimed. Responsive estimate stays at 80% pending physical-device/performance review. Local 14 JS suites and 50 Python tests pass; exact CI/release results are recorded after completion.

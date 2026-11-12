# Target progress — 2026-11-12

Engineering estimates below assess the complete requested product, not test coverage or factual dataset completeness. They are rounded planning assessments, not measured percentages of code or work hours. This table supersedes the older historical percentage table in STATUS.md.

| Target | Estimated implementation | Main remaining work |
| --- | ---: | --- |
| GUI across ten reference concepts | 45% | imagery, compact detail layouts, map and settings polish |
| Responsive Web / Android UI | 80% | real-device review, performance/accessibility refinement |
| Manual regions; no example default/menu | 100% | delivered behavior with browser regression checks |
| Personal source management | 85% | actual user-source RSS ingestion beyond bookmarks |
| Consent-first location | 90% | Samsung hardware review |
| Pinned Android build / release process | 85% | published download verification and permanent production signing |
| Approximate news sync | 55% | deployed public endpoint, hardware end-to-end verification |

## Counted source coverage (different metric)

- Government institutional entry countries: 26 / 195 = 13.3%. This is not complete cabinet coverage.
- Party-name candidate countries: 6 / 195 = 3.1%. None is claimed fully covered.
- National party-name candidates: 116; legal/activity status is not automatically verified.
- German federal states manually selectable with official evidence: 16 / 16 = 100%. This is not complete district/municipality coverage.

## 0.1.16 Alpha release checklist

- [x] Scope/version and limitations documented.
- [x] Local unit and packaging tests pass.
- [ ] Current candidate passes complete Chromium checks.
- [ ] Current candidate passes Android build and nine validator tests.
- [x] APK/asset/source provenance and checksum workflow implemented.
- [ ] Merge verified candidate into main.
- [ ] Main CI and signed APK verification pass.
- [ ] Publish private GitHub prerelease and checksum/manifests.
- [ ] Download published APK and verify exact hashes/package.
- [ ] Link installable APK and record final status.

The checklist measures this alpha release only. It does not turn incomplete product targets into 100% completion.

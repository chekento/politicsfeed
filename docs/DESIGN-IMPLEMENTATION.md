# Aktualisierung 15.11.2026 · 0.1.26-Entwicklung

Der aktuelle breite Funktions-/Gestaltungslauf ist in [FEATURE-VERIFICATION.md](FEATURE-VERIFICATION.md) dokumentiert. Die ursprünglichen zehn Vorlagen liegen in dieser Arbeitsumgebung nicht als eindeutige Referenzdateien vor; dokumentierte Anforderungen und bestehende App-Aufnahmen dienen der Weiterentwicklung. Keine neue Schätzung pixelgenauer Vorlagentreue. Die folgenden Versionsberichte sind historisch.

# Design implementation, 2026-11-12

**Current: 0.1.24 Alpha.** [Exact release proof](releases/v0.1.24-alpha.md), [current progress](PROGRESS.md) and [performance measurements](PERFORMANCE.md). Earlier version evidence below is historical.

The ten user-supplied screenshots are the visual target. Their illustrative figures, percentages, sample headlines, polling, elected seats and alleged live indicators are not production facts.

The UI is a shared HTML/CSS/JavaScript app packaged in Android WebView. `design.css` and `design.js` form its presentation layer; existing data modules and privacy controls remain in place. The dark dashboard has four navigable metric cards and a responsive map/news/activity/chronicle grid. The fixed dock is ordered Dashboard, News, Map, Governments, Settings. The secondary strip exposes overview, topics, countries, parties, elections and analytics.

There is **no extra hyperlocal/Germany menu item, presumed residence, or prominently displayed example path**. All three country scopes start worldwide. In Settings a user may select a country manually and then choose only known, officially confirmed administrative regions. A free-text city never becomes an authoritative geographic identifier. Confirmed region information appears within the existing map after explicit selection. All 16 German federal states are available as equally selectable verified regions; the district/municipal fixture is data, not a default or a separate product feature.

## Evidence added

- Federal states: [Destatis state names and codes](https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/Glossar/bundeslaender.html), all 16 states, checked 2026-11-12.
- Administrative identity: [Statistical offices' municipal directory, Ahrensburg AGS 01062001](https://www.statistikportal.de/de/gemeindeverzeichnis/01062001), territorial date 2026-09-30, accessed 2026-11-12; linked official state/district/municipality path. Population and area use this exact dated source, rather than concept-art figures.
- Brazil: [official presidency institutional directory](https://www.gov.br/pt-br/orgaos/presidencia-da-republica) and ten selected party names from [TSE](https://www.tse.jus.br/partidos/partidos-registrados-no-tse), checked 2026-11-12. These ten names are a partial import, not all parties or verified current activity.
- South Africa: [official government system](https://www.gov.za/about-government/government-system), checked 2026-11-12. Institutional entry only, no asserted office holders.

## Android build and approximate synchronization

Build inputs: JDK 17, Gradle 8.10.2, AGP 8.7.3, API/build tools 35, AndroidX WebKit 1.12.1. Run `bash scripts/build_android.sh` from a configured SDK environment. Assets have a sorted `snapshot-manifest.json` with SHA-256 values, validated by two independent packaging operations. The signed debug APK is installable but is not a byte-identical reproducible release artifact: debug signing keys and toolchain distribution remain separate concerns.

Settings in Android exposes a document-picker import of the same `data/news.json` contract used by Web. Valid JSON is limited to 2 MB, checked for supported schema, timestamp, arrays, identities, source references and safe article URL schemes, then atomically replaces the last-good private cache. Invalid imports and failed downloads retain the existing cache or bundled snapshot.

Optional foreground HTTPS fetch is configured with `-PpoliticsfeedSnapshotUrl=https://DEPLOYED_HOST/path/news.json`. No endpoint is assumed for a private repository; the default build explains this and offers file import. The confirmation names the endpoint and explains IP disclosure. No automatic background fetch, credentials, JS bridge or location transfer. Unknown new publisher IDs are not enabled automatically by the existing bundled source catalogue. Device validation remains open.

## Verification and visual evidence

Local: 48 Python tests, 13 JavaScript suites and syntax checks pass. Real Chromium runs in GitHub Actions because local browser sockets are prohibited. `tests/design_ui.py` captures current viewport screenshots for three sizes; `tests/smoke_ui.py` retains the existing interaction/privacy checks. The first run identified the hidden tablet region menu; after the user's clarification that menu was removed entirely. The next run caught phone overflow, which is fixed with bounded grid/flex content and verified again in CI.

Verified implementation head: `b762878ea5f38d53d2f4aefd516a8e6aaebb2d76`. [Application checks](https://github.com/chekento/politicsfeed/actions/runs/43273801824), [complete Chromium reference/navigation/privacy regressions](https://github.com/chekento/politicsfeed/actions/runs/43273801843) and [Android build + validator tests + APK signature verification](https://github.com/chekento/politicsfeed/actions/runs/43273801838) all passed. The visual job captures 30 reference-view images (ten per size) plus the retained regression screenshots. Twelve selected current captures are committed under `docs/screenshots/design-*.png`; their source is this exact green implementation head. They document progress, not full parity with the concepts.

## Remaining work

Full visual parity is not complete: architectural raster/header photography and article imagery, remaining country/article imagery and compact-list polish, precise geographic layers, additional verified elections/seat/polling data and a complete accessibility review. Map gestures, a dedicated chronology and the existing theme regressions are implemented. Worldwide evidence collection remains a substantive ongoing dataset task: current coverage is 26 countries with government institution entries and six countries with party-name candidates, not 195 completed datasets.

## 0.1.17 increment

Compact government rows expose source scope in disclosures. All 116 party candidates now remain visible, with country badges and collapsible research panels; the previous silent 70-row cap is removed. Country-distribution bars use the actual partial register, not ideological strength estimates. Source analysis adds status/search controls and real snapshot counts. Chronology has country/type filtering. Settings add local JSON backup/restore with confirmation, version/size checks and no exported consent or coordinates. These changes advance visual/interaction coverage; they do not complete all ten reference screens.


## 0.1.20 · 13.11.2026

Government reference: integrated metrics strip, country/flag chips, compact illustrated source cards, primary-source actions, scoped chronology, search and three sort orders. Illustrations are local SVGs, no implied institutional photography.

Source-analysis reference: five measured metrics, observed daily-title history (7/30/365-day selectors), area/bar chart with tables, transport-status donut, national-feed map, compact source rows and success sparklines, country/status/search/sort combinations. The map counts only explicitly enabled national sources; global feeds never count as coverage of 195 states. Charts never interpolate missing days or rate journalistic truth. Source health method stays expandable.

Routes are reflected in URL hashes and respond to native browser history, including direct chronicle links. No physical-device approval implied by Chromium checks.


## 0.1.24 · design and interaction increment

Two AI-generated architectural illustrations (global, DE) are locally bundled as WebP assets totalling under 185 KB. They illustrate source geography and are neither documentary photographs nor evidence of the named institution. Other available country SVGs remain in use. No article images are copied from publishers.

Maps now expose bounded zoom, reset, keyboard controls and an opt-in drag mode for pointer/touch navigation. Default touch scrolling remains page scrolling. Additional news is appended to existing DOM nodes; existing disclosures and the surrounding panels remain intact. Focus moves to the first new headline without forced scrolling and a live region announces the added count. Filtering/source indexing is memoized only within the synchronous render.

The new four-width usability suite measures news render time under Chromium 4× CPU throttling and checks map controls, retained nodes/disclosures/focus/scroll position, filter invalidation and absence of horizontal overflow. These are browser measurements, not Samsung hardware results. Full ten-screen parity and the worldwide dataset goals remain open.

Headline-topic matching now normalizes rule terms once and caches by article object and current title. Mutation-isolation checks and full-snapshot classification comparison pass. Measurements and their limits: [PERFORMANCE.md](PERFORMANCE.md).


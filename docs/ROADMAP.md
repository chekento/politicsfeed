# 2026-11-12 implementation increment

See [current work and open tasks](DESIGN-IMPLEMENTATION.md) and [PR #32](https://github.com/chekento/politicsfeed/pull/32). Regional scope is user-selected; no example path is a default or extra navigation item. Full screenshot parity and global evidence coverage remain open.

# PoliticsFeed roadmap

## Etappen bis 80 und 85 Prozent

Maßstab sind die 92 Teilziele im [Fortschrittsbericht](PROGRESS-DETAIL.md). Lab 0.1.45 erreicht 70,1 %. Die Weltkarte ist bereits breit abgedeckt. Die größten offenen Anteile liegen bei Nachrichten, Betrieb, Wahlzentrum sowie Parteien und Regierungen.

| Etappe | Abnahme |
| --- | --- |
| Bis 80 % | Nationale Quellen und überprüfte Parteien- und Regierungsdaten deutlich ausbauen. Den automatischen Snapshot-Export mit einem erreichbaren HTTPS-Endpunkt verbinden und Aktualisierung sowie Wiederherstellung überwachen. Regierungsverzeichnisse und Wahlarchive anhand amtlicher Quellen nachprüfen. |
| Weiter bis 85 % | Zusätzlich regelmäßige Aktualisierung von Wahlterminen und Amtsinhabern nachweisen, weitere UI-Sprachen redaktionell prüfen sowie mehrere Länder mit amtlichen, korrekt gekennzeichneten Auszählungsdaten anbinden. Physisches Android-Gerät und TalkBack für die wichtigsten Abläufe abnehmen. |

Produktionsbetrieb, Nutzungserlaubnisse und amtliche Datenlieferungen werden bei der Abnahme berücksichtigt. Die Reihenfolge der Teilziele kann sich ändern, wenn Herausgeber geeignete Schnittstellen bereitstellen.

## 0.1.0-alpha — foundation
Source-first RSS/Atom snapshot collector; source controls; status and freshness; 195-state selector; selectable country research queries; Germany -> SH -> Stormarn -> Ahrensburg pilot; party research watchlist; election authority links; accessible responsive dashboard; no API-provider dependency for news; privacy-first.

## 0.1.11-alpha — evidence-first national RSS coverage
The world catalogue now distinguishes all 195 selectable states from countries actually covered by enabled nationally attributed RSS feeds. Missing country feeds never become zero-news statistical claims. Next tasks: verified national publisher inventory, rights reviews, current/historical feed health per country, and genuinely improved source-country coverage.

## 0.1.12-alpha (planned) — responsive, animated political dashboard
Priority next iteration: rebuild the existing PoliticsFeed information architecture as a polished, accessible, animated and genuinely interactive political research dashboard. Include source-transparent modular overview widgets (news, country coverage, feed health, party and election-data availability), interactive global/German maps with pan/zoom and drill-down, smooth actual-data chart transitions, contextual tooltips, lightweight motion and keyboard/touch navigation. Preserve current data provenance, missing-data notices, GDPR-by-design, no invented live indicators, neutral political presentation, reduced-motion support, verified real-browser UI checks and measured Android performance. Checklist and acceptance gates: [Issue #20](https://github.com/chekento/politicsfeed/issues/20) and [STATUS.md](STATUS.md). Record *implemented* changes in a detailed `CHANGELOG.md` section when the version is actually built; this entry is a plan, not a release.

## 0.1.12-alpha implementation increment – guided dashboard and government structure
Released engineering changes: voluntary 3-step session-first setup, genuine clickable dashboard overview, measured RSS pagination, `data/governments.json` empty 195-country-target registry and strict government provenance validation. No live cabinet/members or completed world datasets. [User setup](ADAPTIVE-SETUP.md), [governments](GOVERNMENTS.md), [issues #20](https://github.com/chekento/politicsfeed/issues/20), [#21](https://github.com/chekento/politicsfeed/issues/21), [#22](https://github.com/chekento/politicsfeed/issues/22).

## End-state coverage target – all parties, governments and regional political news
Coverage goal: research **all known national, regional and municipal political parties/alliances** for the 195-state scope and maintain founding/dissolution/renaming records; source-versioned states and official registered/elected/participating distinctions. For every nation, evidence-backed executive systems, institutions, office holders, coalition histories and effective dates – never infer coverage or office-holder status. Event and region coverage needs administrative identifiers, verified public records, publishers' lawful feeds and editorial review. Each nation receives independent completeness metrics and gaps. A user-controlled, high-granularity multilingual news UI connects documents, news, parties, office holders, legislation, region, timeline and provenance without manufactured certainty or silent preference-based suppression.

## 0.1.13-alpha — first reviewed government institutions and news-filter precision
Five official executive-structure source entrypoints are now recorded for DE, CA, AU, NZ and IE, each with source URL, reviewed date and limited validity. Government completeness must be assessed separately from a source entry: **5/195 state sources, not 5 completed national cabinets**. The newsroom gains explicit feed ID, publication age (device-clock based), literal title topic and cache status filtering, resettable without silent profile learning. Next: dated verified officeholder/ministerial position facts, multi-source government changes, region-specific journalistic and institutional access, accessible deep news filters, licensed long-term archives. [Governments](GOVERNMENTS.md) · [News filters](NEWS-FILTERS.md).

## 0.1.14-alpha – source-backed government coverage and official dated notices
First verified-source research step expands from **5 to 24 countries** with an official nationally maintained government/institution entry page. The new verified official-government-notice pilot contains **5 dated notices** across France, Denmark, Slovenia, Norway and Japan, with independently validated source metadata and links to documented institutions. World-government index deep-link explorer and mobile-friendly evidence-linked history are added without claiming populated governments, correct current officeholders or complete chronology. Next: 171 further official national entries, jurisdiction/tenure documents, correction/review audit trail and subnational source coverage. [Government sources](GOVERNMENTS.md) · [Official notice methodology](GOVERNMENT-EVENTS.md) · [Issue #21](https://github.com/chekento/politicsfeed/issues/21).

## 0.1.14-alpha · Android Debug preview
First installable Android preview is based on a minimal native Java WebView wrapper and bundled, immutable PoliticsFeed PWA assets served via secure `WebViewAssetLoader` HTTPS origin. GitHub Actions JDK17/Gradle/SDK35 build verifies APK signatures and bundled data, now successfully offers an Actions APK artifact and a verified [APK prerelease download](https://github.com/chekento/politicsfeed/releases/download/v0.1.14-alpha/PoliticsFeed-0.1.14-alpha-debug.apk) from green main workflow run #43100534556. No native network/geolocation permission, no background feeds or push, no permanent release signing certificate. Phone hardware and accessibility review remain release gates. See [Android testing](../android/README.md) and [TODO](STATUS.md).

## 0.1.15-alpha – consent-first international UX and optional translation

UI implementation uses original locally bundled civic-building SVG illustrations for DE, US, GB, FR, JP and CH (neutral world fallback for all other country selections), an interactive country-driven header, mobile bottom navigation, and actual-data dashboard cards rather than the generated design concepts' imaginary statistics. **No personal region defaults**: Ahrensburg/Stormarn/Schleswig-Holstein are now illustrative regional pilot paths, not automatically assumed user locations. An explicit browser/Android consent click runs coarse on-device country matching with local 177-feature Natural Earth geometry; GPS coordinates are not persisted or transmitted. Manual country/city selection is always available.

Custom user sources now have a small consent-gated private HTTPS bookmark manager and explicit cancelable removal confirmation. It is not arbitrary RSS ingestion. Language selection first covers the navigation in de/en/fr/es; Google Cloud Translation v3 is prepared as an optional undeployed server-side adapter requiring provider language support, user request, authenticated rate-limited backend, verified copyright/reuse permissions and GDPR safeguards. Ten actual browser screenshots populate a clickable README gallery only after green main Chromium QA. The previous private APK's 404 for an unauthenticated mobile browser is documented; a distinct public APK-only channel requires owner approval, not a default public source repository.

Resources: [Location](LOCATION-PRIVACY.md) · [Personal source tools](USER-SOURCES.md) · [Translation](TRANSLATION.md) · [Actual screenshots](SHOWCASE.md) · [Release access Issue #28](https://github.com/chekento/politicsfeed/issues/28) · [Google translation Issue #29](https://github.com/chekento/politicsfeed/issues/29).

## 0.2 — genuine geographic depth
Versioned Germany geographic IDs (AGS/ARS, NUTS, municipalities, boroughs, precincts with exact time-varying topology). Open-source boundary import and official dataset attribution; local council and meeting metadata per municipality with explicit rights checks. Regional name matching must not depend on keyword-only guesswork.

## 0.3 — verified party registry
Country-specific official registries plus verified Party Facts linking; distinguish registered/active/national/regional/elected/historical party status. No invented world party count. Source and as-of date required for each entity.

## 0.4 — official election center
Election calendar, documented election-system rules, status-aware official result import, geographic reporting percentages, corrections and histories. Separate polling, projection, preliminary and final results. Never label election results live without data contract, timestamp and data delivery.

## 0.5 — newsroom intelligence
Cross-language story clustering, editorial fact provenance, document access, attribution and human review; evaluate EU AI Act obligations before enabling AI. Avoid political targeting and sensitive inference.

## 1.0 — publication gate
Legal clearance, accessibility, reproducible build, monitoring without unnecessary personal data, secure hosting, transparent source governance, corrections process, and verified rights.

### Non-goals for 0.1
No real-time election results or vote estimates, no full article scraping, no political profile inference, no automated campaigning, no generative AI text output, no asserted legal certification.


## 0.1.17 delivery tasks

- [x] Compact government and party rows; all 116 party names accessible.
- [x] Actual source status/search controls and chronology filters.
- [x] Local versioned preference backup/restore with preview confirmation and consent exclusion.
- [x] Android document-picker transport for preference files.
- [x] Local 14 JavaScript suites and 50 Python checks.
- [x] Chromium desktop/tablet/phone interaction and screenshots on current commit.
- [x] Android build, nine native validator tests and APK provenance verification.
- [x] Publish UI increment and refreshed gallery; 0.1.17 superseded by 0.1.18 signing correction.
- [ ] Samsung hardware check: document picker, exported JSON, import/cancel and Android insets.

## 0.1.19 delivery

- [x] Dedicated, filtered official chronology and return navigation.
- [x] Compact register statistics and expandable evidence sections.
- [x] Twelve newly reviewed government institutional source countries.
- [x] Eighteen South African parliamentary party-name candidates, with explicit legal-status limitations.
- [x] Local JavaScript and Python regression checks.
- [ ] Complete three-width Chromium checks and current 30-image gallery.
- [ ] Build APK, verify signature matches 0.1.18 and compare every published file hash.
- [ ] Samsung hardware validation, photographic imagery, complete worldwide/subnational data and deployed optional snapshot endpoint.

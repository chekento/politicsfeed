# Entwicklung 18.11.2026 · Lab 0.1.33

Das Wahlzentrum enthält amtliche Ergebnisse für Deutschland, Kanada und Neuseeland. Kanada umfasst zusätzlich 13 Provinzen und Territorien. Der Parteienkatalog lädt Details beim Öffnen einer Karte. Der gewichtete Umsetzungsstand liegt bei 58,6 %. [Wahldaten und Quellen](INTERNATIONALES-WAHLARCHIV.md) · [Alle 92 Teilziele](PROGRESS-DETAIL.md).

# Entwicklung 17.11.2026 · Lab 0.1.32

265 zusätzliche Quellennamen aus 39 bisher leeren Ländern: **1.462 Einträge in 115/195 Ländern** (59,0 % mit mindestens einem Namen). Datierte IPU-Wahlübersichten, klarere Statushinweise in DE/EN/FR/ES und Ausschluss generischer Repräsentationskategorien. [Aufnahme und Quellen](PARTY-INTAKE-2026-11-17b.md). Gesamtvision: **58,2 %** nach derselben 92-Teilziele-Rubrik. Vollständige Parteien-Rechtsstatusprüfungen, weltweite Live-Feeds und Google-Übersetzung bleiben offen. Nachrichten und Regierungsdaten in diesem Lauf nicht neu abgerufen oder erweitert. 57 Kernprüfungen, vier gezielte Browser-Suiten und 24 Java-Tests bestanden. [Auslieferungsnachweis](releases/v0.1.32-lab.md). Endgerätetest bleibt offen.

---

# Entwicklung 17.11.2026 · Lab 0.1.31

Eigene RSS-Abos bei geöffneter App, einzeln zuschaltbar; separater lokaler Titelcache, Fehler-Backoff und sicherer Widerruf. [Bedienung und Grenzen](OWN-FEEDS.md). 378 UI-Schlüssel je DE/EN/FR/ES. Gesamtvision **57,7 %** nach unveränderter 92-Teilziele-Rubrik. Landes-/Parteien-/Regierungsbestände und Snapshot wurden in diesem Lauf nicht erweitert oder neu abgerufen. 74/74 lokale Prüfschritte und 24/24 Java-Tests bestanden. [APK-/Signatur-/Assetnachweis](releases/v0.1.31-lab.md).

---

# Entwicklung 17.11.2026 · Lab 0.1.30

Eigene öffentliche HTTPS-RSS-/Atom-/RDF-Quellen lassen sich gezielt direkt abrufen, mit Vorschau prüfen und für die Sitzung übernehmen. Browser-CORS-Fallback, nativer Android-Abruf, sichere Fehler-/Abbruchbehandlung, Ladezeit und klare Quellenkennzeichnung ergänzt. Keine automatischen Abos. [Bedienung und Grenzen](OWN-FEEDS.md).

RSS erneut gemessen: **55/56** Feeds erfolgreich, **1.265 Titel**, davon **5 ältere Cache-Titel**. Ein rumänischer Feed lieferte kein gültiges Feedformat; die übrigen Quellen wurden weiter verarbeitet. **369 UI-Schlüssel je DE/EN/FR/ES**. Gesamtvision: **57,5 %** nach unveränderter 92-Teilziele-Rubrik. 72 lokale Prüfschritte und 22 native Java-Tests bestanden; Android-Build und Signatur-/Assetprüfung erfolgreich. [Buildnachweis](releases/v0.1.30-lab.md).

---

# Entwicklung 17.11.2026 · Lab 0.1.29

Aktuell: 1.197 Namenseinträge in 76 Ländern, neue Quellen-/Prüffilter und Türkisch/Bengali-Verbesserungen. [Aufnahme und Grenzen](PARTY-INTAKE-2026-11-17.md) · [92 Teilziele: 57,3 %](PROGRESS-DETAIL.md). Keine Vollerfassung oder aktuelle Rechtsstatus-Abnahme. Die folgenden Abschnitte sind Entwicklungshistorie.

# Entwicklung 17.11.2026 · Lab 0.1.28

Aktueller Umfang: [Direktabruf, OSM und Dateiimport](INCREMENT-2026-11-17.md). Vollständige unverändert gewichtete Rubrik: [92 Teilziele](PROGRESS-DETAIL.md), 57,1 %. Nationale aktive Feedländer: 18/195. Die bisherigen Einträge unten sind Entwicklungshistorie.

# Testauslieferung und Detailstand · 16.11.2026

Neuer getrennter Testkanal **PoliticsFeed Lab 0.1.27** mit gesicherter Testidentität, ohne die vorhandene Alpha/Preview zu ersetzen. Persönliche Quellenlinks jetzt bearbeitbar mit Abbruch, Duplikatprüfung und erhaltenem Fokus; 304 UI-Schlüssel je DE/EN/FR/ES. RSS erneuert: 48/49 Feeds erfolgreich, 1.210 Titel, davon 30 ausdrücklich älterer Cache. [Lab-Build und Installation](LAB-BUILD.md).

Der neue nachvollziehbare Detailstand umfasst **92 Teilziele** und ergibt **55,5 % gewichtete Umsetzungsschätzung**. Datenabdeckung, Umsetzung und tatsächliche Abnahme sind getrennt. Der direkte Vergleich mit den ursprünglichen zehn Bildvorlagen bleibt nicht bewertbar. Die alte 49,4-%-Schätzung ist wegen gröberer Methode nicht direkt vergleichbar. [Alle Teilziele, Gewichte, Prozente und Restarbeit](PROGRESS-DETAIL.md).

Lokaler Abschlusslauf: **63/63 Prüfkommandos bestanden**, einschließlich 20 JavaScript-Suiten, 77 Python-Tests und aller 13 Browser-Suiten. Separater erster Lab-Build mit acht bestandenen Java-Validator-Tests; endgültige APK und deren Signatur-/Assetnachweis werden nach dem Quellen-Commit separat geprüft. Physische Samsung-Abnahme bleibt offen.

---

# Internationaler Ausbau II · 16.11.2026

**826 Namensbezeichnungen in 56/195 Ländern** (+186 / +11 Länder), **58 Behörden-, Parlaments- und Berichtsquellen in 57 Ländern** und **80 Regierungsquellenländer** (+16). Quellenart, historische Ausgabe und unbekannter Rechtsstatus bleiben getrennt. Die Regierungsansicht lädt 20 Karten je Schritt und durchsucht den gesamten Bestand; kombinierte akzenttolerante Suche, Reset/Fokus und Quellenbedienung in vier Sprachen sind ergänzt. **297 app-eigene UI-Schlüssel je DE/EN/FR/ES**. Abschlusslauf: 61/61 lokale Prüfkommandos einschließlich aller zwölf Browser-Suiten bestanden. [Datenumfang und Abnahme](INTERNATIONAL-INTAKE-2026-11-16.md) · [Regierungsquellen](GOVERNMENTS.md).

Der neue Bestand enthält keine zusätzlichen aktiven Länderfeeds und keine verifizierten vollständigen aktuellen Kabinette. Es wurde keine neue APK veröffentlicht. Ältere Prozentwerte unten bleiben historische Planungsschätzungen und wurden nicht automatisch erhöht.

---

# Regionalausbau Deutschland · 16.11.2026

Das bisherige 19-Knoten-Pilotregister wurde durch **11.165 amtliche Gebietseinträge** ersetzt: Deutschland, 16 Bundesländer, 401 Kreise/kreisfreie Städte und 10.747 Gemeinden. Quelle ist die bundesweite Ausgabe des Anschriftenverzeichnisses der Statistischen Ämter vom **31.01.2026**, am 16.11. abgerufen; spätere Gebietsänderungen sind nicht zugesichert. Gestufte Auswahl und begrenzte, akzenttolerante Orts-/AGS-Suche funktionieren in Einrichtung, Einstellungen und Nachrichtenfiltern. Bestehende Regionskennungen bleiben kompatibel, es gibt weiterhin keinen vorgewählten Wohnort. **266 app-eigene UI-Schlüssel je DE/EN/FR/ES**. Lokale Abnahme: 60/60 Prüfkommandos einschließlich aller elf Browser-Suiten bestanden. [Quelle, Umsetzung und Prüfungen](REGIONS-2026-11-16.md).

Die Verzeichnisabdeckung erhöht nicht automatisch lokale RSS-Abdeckung, aktuelle Lokalregierungen oder Karten-Grenzlayer. Reguläre veröffentlichte Alpha bleibt 0.1.25; die vorherige Test-APK enthält diesen neuen Regionalausbau noch nicht. Die älteren Prozentwerte unten sind historische Planungsschätzungen und wurden nicht pauschal erhöht.

---

# Releasevorbereitung · 16.11.2026

640 Namenskandidaten in 45 Ländern (+213 / +10 Länder), 47 amtliche Quellenlinks in 46 Ländern. Parteienkarten in 60er-Schritten, Vollbestandsuche, Länderrahmen bei Kürzelkollisionen, Thai-Schriftzeichen, Fokus/Reset und 253 UI-Schlüssel je DE/EN/FR/ES. RSS erneuert: 47/49 Feeds erfolgreich, 1.191 Titel. Lokaler Chromium- und Android-Buildweg verfügbar, erste APK mit acht bestandenen Java-Tests gebaut. Eine getrennte Testinstallation wird vor regulärer Veröffentlichung geprüft. [Ausführungs-/Freigabestand](RELEASE-PREP-2026-11-16.md) · [Quellenumfang](PARTY-INTAKE-2026-11-16.md).

---

# Internationaler Daten- und Kataloglauf · 15.11.2026

123 zusätzliche Namen aus zwölf Ländern: **427 quellenbelegte Namen/Parlamentsbezeichnungen in 35/195 Ländern**, 37 amtliche Quellenverweise in 36 Ländern. Quellenart, Umfang, dokumentierte Ausgabedaten und unbekannter Geltungsbereich sind sichtbar; die globale Behördenliste startet eingeklappt. **202 UI-Schlüssel je DE/EN/FR/ES**. Rechtsstatus, Weltvollständigkeit, neue aktive Länderfeeds und APK-Veröffentlichung bleiben separat offen. [Quellenimport und Grenzen](PARTY-INTAKE-2026-11-15.md) · [Erfassungsstand](PARTY-COVERAGE.md).

Frühere Fortschrittsmeldungen unten sind historische Zwischenstände.

---

# Breiter Bedienungs- und Zuverlässigkeitslauf · 15.11.2026

Sichtbare Nachrichtenfilter mit Einzelentfernung und Reset, direkte Partei→RSS-Übergabe, kombinierbare akzenttolerante Registersuche, kompilierte Namenserkennung, Tastaturfokus, transaktionaler Sprachimport und bewusstes Übernehmen neuer RSS-Daten während der Lektüre. Bestehender Gestaltungsrahmen mit lesbareren Platzhaltern/Metadaten und größeren Touch-Zielen. **191 eigene Schlüssel je DE/EN/FR/ES.** Kein neuer APK-Release und keine pauschale Prozent-Erhöhung. [Funktionsmatrix und Grenzen](FEATURE-VERIFICATION.md).

---

# Sprachausbau · Entwicklungsbranch 15.11.2026

166 statt 11 app-eigene Schlüssel je DE/EN/FR/ES: Navigation, zentrale RSS-Suchfilter, GDELT-Bedienung und ausgewählte Einstellungen. Ländernamen, Zahlen, Zeiten und Trefferplural folgen der Sprache; Quelltitel und Originalnamen bleiben erhalten. Vollständige Übersetzung aller Bereiche und produktiver Google-Cloud-Dienst bleiben offen. Lokale JS-/Python-/Paketprüfungen bestanden; erweiterte Browserprüfung läuft separat über CI. Kein neuer APK-Release und keine rechnerische Erhöhung der bisherigen 49,4-%-Planung. [Details](TRANSLATION.md).

# Parteiverzeichnis · neue Primärquellenextrakte 15.11.2026

Dieser Datenbranch ergänzt 122 überprüfbar gelistete Namen aus elf Ländern (Register, Wahl- und Parlamentsquellen). 304 Kandidateneinträge in 23/195 Ländern, 0 vollständig auditiert. Amtliche Behörden-/Register-Quelleneinstiege: 25/195 Länder. Status einzelner Parteien, regionale Systeme, Historie und neue RSS-Feeds bleiben offen. 0.1.26 ist weiterhin unveröffentlicht. [Parteiabdeckung](PARTY-COVERAGE.md).

---

# Integration 0.1.26 in Vorbereitung · 15.11.2026

Die Entwicklerarbeit von [PR #48](https://github.com/chekento/politicsfeed/pull/48) wurde nach grüner JS/Python-, Browser- und Android-CI in `main` integriert; **das ist keine APK-Veröffentlichung**. 64/195 Länder mit nachgewiesenem amtlichem nationalen Institutionseinstieg, 131 verbleibende unbekannte Länder; 21 Wahlbehörden-/Parteienregister-Quellenlinks in 20 Ländern, weiterhin 182 Parteien-Namenskandidaten mit unbestätigtem Rechtsstatus. Google Cloud Translation Zielsprachenerkennung und nur redaktionell freizugebende UI-Pakete sind vorbereitet; vollständig übersetzte Welt-App und produktiver Google-Dienst bleiben offen. Web- und Android-Snapshot-Abgleich ist technisch implementiert; Android benötigt einen freigegebenen HTTPS-Endpunkt, ohne den die Funktion offline bleibt. Version 0.1.26 wird als signierte APK erst nach neuem separatem Abnahme-/Freigabelauf bereitgestellt. [Amtlicher Quellenaudit](GOVERNMENT-AUDIT-2026-11-15.md) · [Snapshot-Dokumentation](SNAPSHOT-SYNC.md).

# Current 0.1.25 released and verified

Explicit live research, bounded RSS streaming, 182 party-name candidates in 12 countries and 66 catalogued / 49 active sources are delivered. Candidate and main unit/browser/contrast/election/atlas/smoke/Android checks passed. The signed APK, all five published files and 91 embedded asset hashes are independently verified; the 30-image responsive gallery is current. GDELT returned live rate-limit/invalid-list responses; external news search remains available. Complete worldwide data and physical Samsung acceptance remain open. [Current progress](PROGRESS.md) · [Release proof](releases/v0.1.25-alpha.md).

Earlier entries below are historical.

---

# Current 0.1.25 candidate

Explicit on-demand GDELT search, session-only results/cache, cancellation/rate-limit handling, party-to-live-search handoff, 48 new party-name records and four new active publisher-linked RSS feeds plus a disabled archive candidate are implemented. Local 17 JavaScript suites, 63 Python tests and deterministic Android packaging pass. Browser/Android CI and real provider availability remain pending. See [current scope](PROGRESS.md) and [live search](LIVE-SEARCH.md).

Earlier entries below are historical.

---

# Current 0.1.24 released and verified

Map controls, incremental reading, realistic global/DE illustrations and measured topic-classification performance improvements are delivered. Candidate and main checks, APK hashes, signing continuity and current gallery are verified. [Current progress](PROGRESS.md) · [Exact release proof](releases/v0.1.24-alpha.md) · [Measured performance](PERFORMANCE.md). Full worldwide data, complete ten-reference parity, physical Samsung and screenreader acceptance remain open.

Earlier entries below are historical.

---

# Current 0.1.23 released and verified

All candidate/main application, browser, contrast, election/atlas, smoke, Android and RSS checks pass. The APK is published and separately verified against all five release files, 82 bundled file hashes, the exact source commit and tag. The 30-image responsive gallery is current. Detailed estimates: [PROGRESS.md](PROGRESS.md). Counted source evidence: [SOURCE-EXPANSION.md](SOURCE-EXPANSION.md). Exact release proof: [v0.1.23-alpha](releases/v0.1.23-alpha.md). Physical Samsung acceptance and full worldwide data remain open.

Earlier entries below are historical.
---

# Current 0.1.22 candidate

Detailed current estimates, exact coverage counts and acceptance checklist: [PROGRESS.md](PROGRESS.md). Light-mode contrast and selected voting-group state maps are implemented; candidate/main acceptance and APK verification are pending.

The entries below describe previous source snapshots.

---

# Current 0.1.21 candidate

The official 2025 Bundestag archive and linked atlas are implemented; browser/Android validation and publication are in progress. Current scoped completion, counted data coverage and estimates: [PROGRESS.md](PROGRESS.md). Source/method: [ELECTION-ARCHIVE.md](ELECTION-ARCHIVE.md).

- [x] Official results: Bund, all 16 Länder, all 299 Wahlkreise; first/second votes and comparable prior period.
- [x] Turnout, party shares, null-value handling, aggregate/party reconciliation and strict invalid-data rejection.
- [x] Searchable constituency selector, selectable state maps, complete data table and source evidence.
- [x] Dashboard result entry; linked country brief and all-state German headline-mention map.
- [x] 16 local JavaScript suites, 58 Python tests and deterministic offline packaging.
- [ ] Candidate browser/Android checks and exact release verification.
- [ ] Full worldwide datasets, live results and real-device acceptance.

Earlier entries below are historical and do not override the current table.

---

# Current implementation update — 2026-11-12

Current target percentages and alpha-release checklist: [PROGRESS.md](PROGRESS.md). The older percentage table below is historical.

**0.1.18 Alpha is released.** PR [#34](https://github.com/chekento/politicsfeed/pull/34) is merged. [Published APK, snapshot and checksums](https://github.com/chekento/politicsfeed/releases/tag/v0.1.18-alpha). Complete candidate/main Chromium, main application and Android publication checks pass; all 30 current gallery captures were published by green main #43286746282. APK source commit: `c2c3ad1`; exact hashes and percentages: [PROGRESS.md](PROGRESS.md). Full design parity, worldwide dataset completion and real-device approval remain open.

- [x] Shared UI shell, five-tab dock, compact page headers and four-card dashboard.
- [x] No Germany-specific default or extra menu item. Worldwide party/government defaults; regions are manually selected.
- [x] All 16 German federal states equally selectable; primary-source-backed regional identity validation; no local event inference from city names.
- [x] Personal-source deletion confirmation and opt-in location preserved.
- [x] Coverage increment: 26 governmental institution entries, 116 party-name candidates in six countries; country gaps remain explicit.
- [x] Android JSON snapshot import/cache, optional confirmation-gated HTTPS fetch, validator tests and deterministic asset hashes.
- [x] Chromium reference/navigation/privacy checks at 390 / 834 / 1440 pixels; 30 current gallery screenshots and complete Chromium checks; release-specific runs and Android evidence are linked in [v0.1.18-alpha](releases/v0.1.18-alpha.md).
- [ ] Exact design completion across all reference views: photographic imagery, compact country/source cards, elected-body/poll data only when verified, map interaction polish and complete accessibility/theme review.
- [ ] Complete and maintain source-backed party/government coverage for all 195 states and their applicable regional levels.
- [ ] Deploy an approved public snapshot endpoint for private Android builds; validate network error handling and file import on real Samsung hardware.
- [ ] Permanent production signing, final performance and accessibility verification.
- [x] 0.1.18 Alpha publication, exact APK/asset hash verification and direct file handoff.
- [x] Compact party/government lists, full 116-party rendering, source search/status and chronology filters.
- [x] Local preference-file import/export with confirmation and device-only consent.

The historical assessment below predates this increment and must not be read as a current completion claim.

---

# PoliticsFeed — Entwicklungsstand / TODO

**Stand:** 2026-11-11 · **Version:** 0.1.15-alpha · **Status:** private engineering preview, not production release.

This is a feature-delivery estimate (not factual coverage, test coverage, legal approval, or official political-data completeness). Each estimate refers to the *long-term complete product vision*, including 195 countries plus subnational Germany, not just the small alpha milestone. The final global score is a weighted engineering planning estimate.

| Bereich | Gewicht | Geschätzter Fortschritt | Was funktioniert | Was fehlt für 100 % |
|---|---:|---:|---|---|
| Weltweite Nachrichtenquellen | 20 % | 30 % | 52 katalogisierte Feeds, 36 aktiviert; UN-Genf neu, zwei zuvor erfolgreiche NZ-Feeds nach HTTP 403 respektvoll pausiert; 180-Tage-Abrufmonitor | 195-Länder-Primärquelleninventar, Nutzungsrechte und viele internationale Redaktionen |
| Interaktive Geokarten | 15 % | 33 % | Natural Earth Weltkarte, 16 Bundesländer, sichere Titel-Ortsnennungsfärbung mit Legende und Herkunftshinweis | Präzise Kreis-/Gemeinde-/Stimmbezirks-Layer, überprüfte amtliche Geometrie, Karten-Overlays |
| Deutschland hyperlokal | 12 % | 11 % | SH / Stormarn / Ahrensburg-Pilotpfad und offizielle Verweise, Landeskarte | Sämtliche Kommunen, Ratsinfosysteme, Wahlbezirke, amtliche Layer |
| Wahlzentrum und Ergebnisse | 12 % | 10 % | Länderfilter, echte Wahl-NEWS-Titel und Wahlradar, offizielle Links; keine Stimmzahlen | Amtliche Wahlimporte, Wahlkalender, Live-Ergebnisse, Auszählungsstand, Wahlhistorie, lizenzierte Prognosen |
| Parteien & politische Entitäten | 10 % | 33 % | 106 quellenbelegte Parteien-Namenskandidaten in 5 Staaten, 24 amtliche Regierungen-Institutionsquellen sowie 5 datierte Regierungsmitteilungen; separate Quellen-/Statuslogik | Verifiziertes internationales Parteienregister, Parteienstatus, regionale Organisationen, historische Daten |
| Responsive App, Branding & UX | 8 % | 99 % | Web-PWA, Premium-SVG-Icon, orbitaler Ladebildschirm, mobile Diagrammalternative; Chromium-Screenshots | Android-native Assets/Launchscreen, Endgerätetest, Feinschliff und Zugänglichkeit-Audit |
| Diagramme & Statistikvisualisierung | 6 % | 84 % | Tatsächliche RSS-Titel, Wahl-Stichwortradar, Quelle/Ort, erste 365-Tage-Erfassungshistorie mit 180-Tage-Deduplizierung und barrierefreier Zeitreihe | Echte Wahl-, Parlaments-, Gesellschafts- und Haushaltsdaten samt Diagrammtypen |
| Rechtskonformität / Datenschutzaudit | 8 % | 25 % | No-tracking Architektur, Quellenkennzeichnung, EU-AI-Act/DSGVO-Checkliste | Konkretes Betreiberimpressum, Datenschutzprüfung Hosting/Logs, Quellenrechte, juristische Freigabe |
| Qualitätssicherung | 4 % | 95 % | Python-Retry-/Signaltests, Keywordtests, GeoJSON-CI und reale Desktop-/Mobil-Chromium-Screenshots | Browser-E2E, Accessibility/Screenreader, mobile Performance, Security Audit |
| Versionierung & Change-Dokumentation | 2 % | 97 % | Versioniertes CHANGELOG, alle Änderungen über Git-Commits, automatisierte Commit-Liste, Release-Branch | Regelmäßiges Release-Gate, Änderungsprüfung und weitere Release-Historie |
| Einstellungen & Nutzerfokus | 3 % | 91 % | News-Prioritäten plus Untertab mit 3 YouTube-Vorlagen, 24 frei belegbaren Plätzen, Reihenfolge, Bearbeitung und einwilligungsbasierter lokaler Speicherung | Personalisierbares Dashboard, Geo-Fokus, Import/Export, granularer Datenschutz |
| **Gewichteter Projektfortschritt (Schätzung)** | **100 %** | **ca. 40 %** | **Funktionsfähige Alpha-Grundlage** | **Großer Daten- und Compliance-Ausbau offen** |

Weighted estimate = sum(weight × delivery estimate) / 100, rounded; scores are planning judgements and will be re-evaluated as acceptance tests are implemented.

## v0.1.15-alpha · Test-/Release-Nachweis 2026-11-11
- [x] **GitHub PR #30 und Hotfix #31** in `main` integriert; vollständige Application-Checks, Android-Komplettbuild und echte Desktop-/Smartphone-Screenshot-Tests nach CSS-Fix erfolgreich
- [x] Ursache des Mobile-Navbar-Bugs (aus altem @media≤820: `translateX(-105%)` + 270px) beseitigt; echter Chromium-Bounding-Box-Test prüft fünf sichtbare Tabs am unteren Rand
- [x] Erneute `main`-Visual-QA samt automatisch gespeicherten 10 Bildern: [Run #43109903671](https://github.com/chekento/politicsfeed/actions/runs/43109903671) – beide Jobs grün
- [x] Tatsächliche Main-Debug-APK: [Run #43109903757](https://github.com/chekento/politicsfeed/actions/runs/43109903757) erfolgreich; private Release-`v0.1.15-alpha`-APK v2-signiert, 4.157.348 Bytes, SHA-256 `ded8d62975dcab4a08948cf436a53e484c0302224e4ef20bdd2d9d71279eedd4`
- [ ] **Vor einem für alle anonym zugänglichen APK-Download:** separaten öffentlichen Downloadbereich mit Eigentümerfreigabe aufsetzen; derzeit **private** GitHub-Release-URLs liefern extern 404 ([Issue #28](https://github.com/chekento/politicsfeed/issues/28)). Diese Chat-Sitzung kann eine authentifizierte APK-Kopie als separaten Datei-Anhang bereitstellen.
- [ ] Prüfen, ob dokumentierte Screenshot-PNGs aus dem Android-Offline-Bundle ausgeschlossen werden sollen, um die Paketgröße nach der neuen Galerie wieder zu reduzieren

## v0.1.15-alpha · Architektur- und GUI-Ausbau · 2026-11-11

- [x] Echte PWA-Oberfläche auf neue dunkelblaue/tealfarbene Politik-Dashboard-Gestaltung umgebaut: Header, mobile Bottom-Dock-Navigation, responsive Widgets/Karten, Tastaturfokus und Reduced Motion
- [x] Quellengestützte original gezeichnete Länder-Architekturillustrationen DE/US/GB/FR/JP/CH plus neutrales Weltmotiv; alle anderen Länder zeigen vorerst keinen fälschlich deutschen Bundestag
- [x] Dashboard als Startseite im **globalen** Fokus, statt eines impliziten Schleswig-Holstein-/Stormarn-/Ahrensburg-Wohnorts. Feste Ahrensburg-Kartenmarkierung entfernt, Pilotpfad bleibt freiwillig und klar bezeichnet
- [x] 195-Ländermanualauswahl, freie Ortsangabe und optionale Einmal-Geolocation nur nach ausdrücklichem Knopfdruck und Browser-/Android-Freigabe; lokale Natural-Earth-Polygon-Zuordnung, keine Rohkoordinatenspeicherung/Geocoding-Datenabgabe
- [x] Android WebView mit bedarfsgebundener `ACCESS_COARSE_LOCATION` und eingeschränkter WebView-Origin statt automatischer Standortpermission
- [x] Ausklappbare persönliche RSS-/Quellenwerkzeuge: HTTPS-Bookmarks bis 30, Dubletten-/SSRF-Grundkontrolle, lokale Quellen-Ausblendung und Löschung nur nach Bestätigungsdialog mit Abbrechen; vollständige lokale Löschfunktion erweitert
- [x] Erstes lokales DE/EN/FR/ES-Navigations-i18n, sichtbarer Sprachwähler und optionaler nicht aktivierter Google-Cloud-Translation-v3-Gateway nur serverseitig mit Einwilligungs-/Urheberrechtsfilter
- [x] Zehn **echte** Chromium-390×844-Aufnahmen als UI-Testautomatisierung eingebaut; GitHub-Galerie als klickbare Thumbnails zu großen PNGs (Publikation auf Main nach grüner QA)
- [x] APK-404 eindeutig auf privates GitHub-Repository zurückgeführt; [Issue #28](https://github.com/chekento/politicsfeed/issues/28) für separate freizugebende APK-Auslieferung; [Issue #29](https://github.com/chekento/politicsfeed/issues/29) für weltweite lizenzkonforme Übersetzung
- [x] PR #30 mit vollständig grünen Application Checks, echtem Desktop-/390px-Chromium-Smoketest und signiertem Android-Debug-Build nach `main` gemergt; zusätzlich PR #31 für sichtbare mobile Bottom-Navigation nach nachweislich grünen drei Teststrecken gemergt (2026-11-11)
- [x] Genau 10 echte mobile Chromium-PNGs (je 390×844) in `docs/screenshots/` auf `main` veröffentlicht, nach dem Bottom-Dock-Fix erneut erstellt und verifiziert; README enthält anklickbare Vorschaubilder; GitHub-Run #43109903671 inkl. Gallery-Publish erfolgreich
- [ ] Standort-Koordinaten nur nach Nutzer-Einwilligung landes- und regionengenau mit amtlichen Geoschlüsseln (nicht nur 177 vereinfachte Länderflächen), regionale RSS-Nachrichten wirklich zuordnen
- [ ] Länderspezifische reale Gebäudefotos samt Quellenrechte und offiziellem Institutionenbezug für weitere Staaten recherchieren (aktuell 6 Illustrationen, keine Fotofreigaben)
- [ ] Internationales maschinelles Übersetzungs-Backend mit Nutzerauthentifizierung, Lizenz-Registry, Quotas, Provider-Ländersprachen, RTL, UI Vollübersetzung und DSGVO-/Vertragspflichten umsetzen
- [ ] Echte benutzerbezogene RSS-Abos nur nach sicherer URL-Prüfung, zulässiger Ingestion und serverseitiger SSRF-/DDoS-/Copyright-Kontrolle
- [ ] Realgerät-Samsung-Test, Accessibility-/Security-QA, unveränderliche Android-Signatur, rechtlich freigegebene Nutzerdaten- und Publisher-Richtlinien sowie öffentliche APK-only-Auslieferung erst nach Freigabe

## v0.1.14-alpha · Android-Test-APK – aktueller Entwicklungslauf
- [x] Android-Projekt mit sicherem lokalen `WebViewAssetLoader`-Origin, JDK17/AGP8.7.3/SDK35 und versionsspezifischer Build-Konfiguration angelegt
- [x] Sicheres Offline-Paket der unveränderten Web-PWA inkl. Karten, JS, CSS, Nachrichten-Snapshot, Regierungs-, Partei- und Geo-JSON mit reproduzierbarem Python-Packaging und Regressionstest vorbereitet
- [x] Android-MainActivity, Branding, externe Browser-Links, Rücknavigation, Debug-Zertifikat und Datenschutzgrundsätze ohne INTERNET-/Location-Berechtigung im Projekt implementiert
- [x] GitHub-Workflow für tatsächlich signierte Debug-APK, Inhalts-/Signaturprüfung, SHA-256, 30-Tage-Artefakt und Android-Alpha-GitHub-Prerelease hinzugefügt
- [x] PR #26: GitHub Application Checks, `tests/test_android_packaging.py`, echter Gradle-Android-APK-Build und Signatur-/Asset-Prüfungen erfolgreich
- [x] PR #26 nach Grün-Suite nach `main` gemergt; Android-Build #43100534556 erfolgreich; GitHub-Prerelease mit echter [APK-Datei](https://github.com/chekento/politicsfeed/releases/download/v0.1.14-alpha/PoliticsFeed-0.1.14-alpha-debug.apk) (1.574.706 Bytes; Debug-v2-signiert, SHA-256 `56e86d3d4a84da6c30d0d693065a75745154a2b2c79586e15b270b7a1a3f2497`) veröffentlicht
- [ ] Test auf realem Android/Samsung mit Touch, Karte, Newsroom, Regierungschronik, externen Links, Speicheroption, Zurücknavigation und Displayausrichtung; Fehler dokumentieren ([Issue #27](https://github.com/chekento/politicsfeed/issues/27))
- [ ] Dauerhaftes Android-Release-Zertifikat, Upgrade-/Rollback-Strategie, native aktuelle Newsdaten, Android-A11y/Datenschutz-/Security- und rechtliche Freigabe

## v0.1.14-alpha – 24 Regierungsquellenstaaten und offizielle Chronik
- [x] Primärquellen-Recherche für 19 zusätzliche nationale Regierungsinstitutionen (AT, BE, CH, CZ, DK, ES, FI, FR, GB, IT, JP, NL, NO, PL, PT, SE, SI, SK, US) mit originären HTTPS-Staatsquellen, Datum der Quellenprüfung, begrenzter Geltung und eigenen IDs
- [x] Nun **24 von 195 Staaten** mit mindestens einem amtlichen Regierungen-Einstieg; **171 unerschlossene Staaten** bleiben transparent und werden nicht als „ohne Regierung“ behandelt
- [x] Neue unabhängige fünfteilige amtliche Regierungsmitteilungs-Chronik für FR (26.02.), DK (03.06.), SI (04.06.), NO (11.09.) und JP (17.09.2026) mit sachlichem Datum, Originalbeleg, Institutions-Fremdschlüssel und expliziten Grenzen
- [x] Gov-Events-Datenvertrag mit nur drei belegbaren Typen, Datumsgültigkeit, Landesidentität, Verified-Institution-Referenz, HTTPS-Quelle und Dublettenprüfung
- [x] Responsive, aktive Länder-Schnellfilter für die aktuell 24 quellengestützten Staaten, echte Datumskarten und Links zu amtlichen Mitteilungen; `prefers-reduced-motion` respektiert
- [x] Externer CIA-World-Leaders-Index als **sekundäre** internationale Recherchehilfe gekennzeichnet; keine Drittquellen-Besetzungen oder Personen automatisch übernommen
- [x] Node-Regressionsprüfungen und Desktop-/390px-Smartphone-Chromium-Assertions für Quellen-, Ereignis-, Länderwechsel- und Datenlückenanzeige ergänzt
- [x] PR #25 nach vollständig erfolgreichen Application Checks und echter Desktop-/390px-Chromium-Browser-QA am 11.11.2026 per Squash-Merge nach `main` übernommen (Merge SHA `26dcd98d91e338a9d0f6eb14f9bd54473b79dd74`)
- [x] GitHub-Actions-Visual-QA auf `ubuntu-24.04` fixiert: `ubuntu-latest` migrierte auf das von Playwright 1.56 nicht unterstützte Ubuntu 26.04 und verhinderte Chromium-Installation. Neue grüne Browserprüfung nach Runner-Fix erforderlich.
- [ ] Alle 171 bislang noch nicht erfassten Staaten einzeln mit offiziellen Institutionen-Primärquellen erschließen; Erreichbarkeit, Lizenz und regelmäßige Review-Intervalle pflegen
- [ ] Für alle Staaten einzelne bestätigte Ämter, Amtsinhaber, Wahlverfahren, Koalitionen, Kabinettswechsel, Ministerien und regionale/kommunale Regierungen modellieren und datiert dokumentieren
- [ ] Länder-/Region-News aus amtlich verifizierten Gebietsschlüsseln; mehrsprachige Quellen, Dokumente, politische Ereignisdossiers und nutzerkontrollierte Profi-Filter
- [ ] Validierte Quellenimport-/Korrektur- und revisionsfähige Backup-Verfahren samt Quellen-/Nutzungsrechtsprüfung, Accessibility, reale Android- und juristische Launch-Prüfung
- [ ] Weiteres interaktives Karten- und Dashboard-Redesign, das neue Regierungs-Länder- und amtliche Ereignisregister einbindet

## v0.1.13-alpha — Amtlich recherchierte Regierungen-Einstiege und vier zusätzliche Newsroom-Filter
- [x] Fünf amtliche nationale Regierungs-/Kabinett-Institutionsquellen mit Original-URL und Prüfung vom 2026-11-11: DE, CA, AU, NZ, IE; Quelldokumentdatum NZ 2026-08-13 und IE 2026-06-02 separat erfasst
- [x] Regierungs-UI zeigt belegte Institutionsübersichten, jeweilige amtliche Links und Quellenstand sowie 5 von 195 Staaten mit wenigstens einem geprüften Einstieg; andere 190 bleiben **nicht erfasst**
- [x] Datenmodellprüfungen verhindern ungültige Dokumentdaten und unerlaubte Quellenarten; **keine** aktuellen Amtsinhaber, Ministerien oder Regierungskoalitionen aus den Übersichten behauptet
- [x] Im Newsroom zusätzliche Filter für Publikationszeitraum, exakten RSS-Feed, Titelthema und Frisch-/ALT-Status samt neutralem Reset und explizitem Datumshinweis
- [x] News-Filter bleiben ohne bestehendes Opt-in im Sitzungsspeicher; mit Opt-in nach Validierung gespeichert; vollständige Löschfunktion schließt neue Filter ein
- [x] Isolierte Node-Tests für alle Filter und Government-Quellen; echte Desktop-/Mobil-Chromium-Abläufe für Einstellungen und Quellenbelege hinzugefügt
- [x] PR #24 nach erfolgreichen Application Checks, Node-Schema-/Newsfilter-Regressionsprüfungen und echter Chromium-Desktop-/390px-Mobile-Browser-QA am 2026-11-11 per Squash-Merge nach `main` integriert
- [ ] Nachweise für aktuelle und historische Amtsinhaber je Land und Institution sowie jährliche Neuprüfung; noch **keine vollständigen Regierungen** erfasst
- [ ] 190 weitere Staaten recherchieren, autorisierte Primärquellen prüfen und dokumentieren, Rechtslage und Länderabdeckung transparent halten
- [ ] Mehrsprachige Region-News, amtliche Ereignis-IDs, Publisher-Gruppen, mehrere Profile und revisionsfähige Datenarchive als getrennte Folgebausteine
- [ ] Physische Android-/Screenreader-/Rechtsprüfung vor Produktivfreigabe

## v0.1.12-alpha – Implementiert: Dashboard-Einrichtung + quellenpflichtiges Regierungs-Grundregister
- [x] Responsive sechs interaktive Politik-Dashboard-Kacheln mit echten Bestandszahlen bzw. explizit fehlenden Behörden-/Ergebnisdaten, Klick-Navigation und reduzierbarer Motion
- [x] Freiwilliger 3-Stufen-Assistent (195-Staaten-Fokus/DE-Pilotregion, Quellentyp, Nachrichtentiefe 20/50/100, explizite Themen, lokales Opt-in)
- [x] Nachladen aller aktuell passenden RSS-Titel in gewählten Schritten; nicht mehr endgültig bei 100 abschneiden
- [x] Neu: Quellen-/Historienpflicht für künftige weltweite Regierungs-Entitäten, aktueller leerer Bestand als **nicht recherchiert**, nicht als „keine Regierung“ darstellen; 195 Länderauswahl im Regierungsmodul
- [x] Node-Schema-/Einrichtungsregressionen, Playwright-Desktop-/Smartphone-Assertions und CI-Trigger für neue Dateien hinzugefügt
- [x] PR #23: Application Checks, neue Governance-/Setup-Node-Tests und echte Chromium-Desktop-/Smartphone-Browser-QA erfolgreich; Squash-Merge nach `main` am 2026-11-11
- [ ] Nationale/regional-kommunale Regierungs-, Amts- und Ministerienbesetzungen aus geprüften Primärquellen importieren, inkl. Gültigkeit und Korrekturen ([Issue #21](https://github.com/chekento/politicsfeed/issues/21))
- [ ] Partei- und Parteienstatus-Register weltweit sowie Verknüpfung Parteien–Regierungen–Parlament–Kabinett über belegte Datensatz-IDs ([Issue #11](https://github.com/chekento/politicsfeed/issues/11))
- [ ] Ausbau für hyperdetaillierte Region-News mit quellengeprüften Geocodes, amtlichen Dokumenten, Mehrsprachigkeit und modularen individuellen Profilen ([Issue #22](https://github.com/chekento/politicsfeed/issues/22))
- [ ] Der große Karten-, Diagramm- und Gestaltungs-Refresh aus [Issue #20](https://github.com/chekento/politicsfeed/issues/20), inkl. Kartenzomm, Interaktions- und Motion-Komponenten, ist noch nicht vollständig umgesetzt
- [ ] Reale Android-Hardware, Screenreader, WCAG-Audit, Quellen-/Nutzungsrechte und Betreiberfreigabe
- [ ] Detail-Dokumentation für jede neue Version im `CHANGELOG.md` aktualisieren und To-do-Checkliste fortführen

## Geplant: v0.1.12-alpha — Aktives, interaktives und animiertes Politik-Dashboard ([Issue #20](https://github.com/chekento/politicsfeed/issues/20))
- [ ] Konsistentes hochwertiges Dark-UI mit neuer Dashboard-Informationsarchitektur und modularen Datenkarten für Newsroom, Länder, Wahlen, Quellen, Parteien und Historie
- [ ] Interaktive Welt- und Deutschlandkarten: Fokus-/Hover-/Touch-Feedback, Zoom/Pan, Land-Drill-down, klare Quellen- und Datenverfügbarkeitsanzeigen
- [ ] Animierte Diagramme, sauberer Zeitachsenwechsel, Tooltips und Filtertransitions ausschließlich auf tatsächlichen quellenbelegten Werten
- [ ] Aktive Dashboard-Kacheln, Drill-down-Navigation, Schnellfilter und optionale benutzerdefinierte Widget-Anordnung; keine verdeckte politische Nutzerprofilbildung
- [ ] Hochwertiges Motion-System mit dezenten Microinteractions, optionaler Tiefe, echten Lade-/Refreshzuständen, Verzicht auf fingierte Live-Werte
- [ ] Mobile First, Touch, Keyboard-/Screenreader-Bedienung, Kontrast und `prefers-reduced-motion`; flüssige Darstellung ohne dauerhaft laufende Animationen
- [ ] UI-/Performance-Regressionstests im echten Desktop-/Smartphone-Chromium und zusätzlich reale Android-Abnahme
- [ ] Jede abgeschlossene Teilfunktion in `docs/STATUS.md` abhaken; bei Veröffentlichung von v0.1.12 vollständige, detaillierte Versionsnotizen in `CHANGELOG.md` mit Fixes, Änderungen, Tests und bekannten Grenzen

## v0.1.11-alpha — Quellennachweis je Land und Historien-Verfügbarkeit
- [x] Nationale RSS-Quellenabdeckung strikt über aktivierte, ausdrücklich zugeordnete Quellen messen; globale Quellen nicht künstlich einzelnen Staaten zurechnen
- [x] Im Weltatlas Quellenzahlen oder fehlende Abdeckung für alle 195 Staaten sichtbar machen, mit Ländergesamtmaß
- [x] Newsroom warnt bei fehlenden Quellen pro Staat oder gewählter deutscher Unterregion
- [x] RSS-Historie zeigt für Länder ohne eigene RSS-Quelle „nicht verfügbar“ statt erfundener Nulldaten; Rohhistorie unverändert
- [x] Desktop- und Mobil-Chromium-Regressionen für Länder ohne Quelle sowie für die tatsächlich beobachtete deutsche Historie ergänzt
- [x] Pull Request #19 nach erfolgreichen GitHub Application Checks und echter Chromium-Desktop-/Smartphone-Browser-QA am 2026-11-11 per Squash-Merge nach `main` integriert
- [ ] Pro Staat verifizierte amtliche und journalistische RSS-Quellen nach Rechts-/Nutzungsbedingungen prüfen und anbinden; derzeit nur DE oder GLOBAL aktiv
- [ ] Historische Quellenerreichbarkeit je Tag verknüpfen, damit fehlgeschlagene Abrufe sauber von Null neu entdeckten IDs unterschieden werden
- [ ] Physisches Android-Gerät, Screenreader, Rechtsfreigabe, Wahl- und Kommunaldaten sowie internationale Parteien weiter bearbeiten

## v0.1.10-alpha — KI/Arbeitsmarkt-Shortcut und langfristige RSS-Eingangshistorie
- [x] Dritte YouTube-Startvorlage auf „KI & Arbeitsmarkt Deutschland“ mit Suchbegriffen zu KI, Jobs, Beschäftigung und Auswirkungen umgestellt (sehr speziell; illustrative 10 % unverändert)
- [x] Nichtdestruktive Migration der **unveränderten** bisherigen Stormarn-Vorlage in bestehenden lokal gespeicherten Einstellungen; eigene Bearbeitungen, Reihenfolge, andere Shortcuts und Datenschutz-Einwilligung bleiben erhalten
- [x] Eigens abgesicherte Tests für neuen Suchlink, nur bedingte Migration und keine Änderung ausdrücklich selbst bearbeiteter Vorlagen
- [x] Neues `scripts/news_history.py`: bis zu 365 tatsächliche UTC-Tagesaggregate über erstmals beobachtete RSS-URL-Hashes, mit bis zu 180 Tagen exakter ID-Deduplizierung
- [x] Historische Aufschlüsselung nach registriertem Quellenland, Feed und wörtlich erkanntem Titel-Thema, u. a. KI/Arbeitsmarkt; kein Nachrichtenvolltext, keine Nutzerprofile und keine erfundenen Wahl-/Ereignisstatistiken
- [x] Frische Meldungen werden erstmals gezählt; gleiche URL über wiederholte RSS-Läufe nicht, mit ALT markierte Cache-Titel gar nicht
- [x] Erster echter protokollierter Lauf: **814 erstmals beobachtete URL-Hashes am 10.11.2026 (UTC)**. Das sind keine nachträglich rekonstruierte historischen Ereignisse oder die Gesamtzahl aller politischen Nachrichten
- [x] Neuer responsiver Newsroom-Verlauf mit bis zu 14 erfassten Tagen, barrierefreier Datentabelle und Quellenlandfilter; Veröffentlichungstag und Ereignisdatum ausdrücklich getrennt
- [x] News- und Quellenqualitätsdaten werden in demselben Github-RSS-Workflow-Commit aktualisiert; Regressionstests und Browser-QA ergänzt
- [ ] Produktionsfestes revisionsfähiges Artikel-/Ereignisarchiv, dokumentierte Korrekturen, unabhängige Backups und Restore-Tests
- [ ] Historische Wahl- und Parlamentsstatistiken aus amtlichen Quellen und endgültige Rechte-/Datenschutzfreigabe
- [ ] Weltweite Parteienerfassung weiter ausbauen (aktuell nur fünf Staaten mit quellenbelegten Namen), weiterhin fehlende kommunale Tiefendaten und zwei gestörte SH-Landesfeeds

## v0.1.9-alpha — Persönliche YouTube-Suchshortcuts
- [x] Untertab „YouTube-Shortcuts“ im Party-Research-Bereich mit eigener responsiver Oberfläche; Parteikatalog und bestehende Medienlinks bleiben unverändert
- [x] Drei voreingestellte politische Suchvorlagen: allgemein („Politik Nachrichten aktuell weltweit“), speziell („Bundestag aktuelle Debatte Gesetze Deutschland“) und sehr speziell („Kreistag Stormarn Haushalt Sitzung Beschlüsse“)
- [x] **60/30/10 % ausschließlich als illustrative Gewichtung der drei Beispieltypen**, ausdrücklich keine empirisch erfasste YouTube-Suchhäufigkeit oder politische Popularitätsaussage
- [x] Bis zu 24 selbst belegbare YouTube-Suchshortcuts, davon zu Beginn 3 Beispiele und 21 freie Plätze; Hinzufügen, Bearbeiten, Löschen, Hoch-/Herunterschieben und Beispiele wiederherstellen
- [x] Externe YouTube-Suchergebnisse per sicher kodierter URL erst nach Nutzerklick, ohne YouTube-API, automatische Videodaten oder Suchverlaufstracking
- [x] Wiederverwendung der bestehenden freiwilligen lokalen Speichereinwilligung: ohne Opt-in nur für laufende Sitzung; Löschung erfasst auch persönliche YouTube-Suchbegriffe
- [x] Separate Node-Regressionstests und echte Chromium-Desktop-/390px-Smartphone-Screenshots für Vorlagen, Editieren, Benutzer-Slots, Reihenfolge, Speicherung nach Opt-in und Entfernen
- [ ] Gerätespezifischer Android-/Screenreader-Audit, Cloud-Synchronisation ausschließlich bei späterer gesonderter Datenschutzentscheidung
- [ ] Nächstes Kernziel: amtliche Wahlstatistiken, dokumentierte politische Ereignisse und weltweit mehr Parteien/Newsquellen – kein unnötiger Vorrang für kosmetische Ergänzungen

## v0.1.8-alpha — Prioritätsmenü und internationale Quellenpflege
- [x] **News-Prioritätssortierung direkt neben den vorhandenen Nachrichtenfiltern:** „Neueste zuerst“, „Allgemeine Priorität“, „Meine Priorität“
- [x] **Fünf Einstellungsregler (0–5):** Aktualität, unterschiedliche Publisher mit ähnlichen Themenstichwörtern, amtliche Quelle, eigene Themen und eigener Länderfokus
- [x] **Sechs Themenbereiche**, bis zu acht ausdrücklich selbst eingetragene Begriffe und ein freiwillig priorisiertes Land
- [x] „Themen auf einen Blick“ als prioritätsabhängig sortierte Zusammenfassung von bis zu sechs Themen mit RSS-Titelanzahl und Originalquellenlink, ohne erfundene Ereigniszahlen
- [x] Transparente „Warum hier?“-Details an jeder priorisierten Nachricht mit Punktanteilen und Quellenbegründung; kein Ranking politischer Überzeugungen, Wahlabsichten oder journalistischer Wahrheit
- [x] Gemeinsame Sortierreihenfolge für Newsroom und Wahl-Nachrichten; veraltete RSS-Titel stehen immer zuletzt
- [x] Keine veränderten Statistik-/Wahlergebniswerte durch individuelle Priorität. Die Gewichtung wird clientseitig berechnet, ohne Online-Dienst, Klickprofil oder Tracking
- [x] Persönliche Gewichte, Themen und Begriffe werden ausschließlich nach ausdrücklicher Zustimmung im Browser gespeichert; „Zurücksetzen“ und vollständiges Löschen ergänzt
- [x] Neue, erklärbare JS-Rankingtests und tatsächliche Desktop-/Smartphone-Browsertests inklusive Prioritätenmenü
- [x] 27 weitere irische Parteinamen als **datierter SIPO-2026-Quellensnapshot**, nicht als aktueller rechtsverbindlicher Registerstatus; damit 106 Kandidateneinträge aus fünf Ländern, 190 Länder ohne erfasste Parteiennamen
- [x] Offizielle irische Wahlbehörden-Einstiegsquelle ergänzt; insgesamt acht Länderverzeichnis-Quellen
- [x] UN-Genf als amtliche unabhängige RSS-Quelle aktiviert und bei RSS-Abruf erfolgreich; globaler UN-News-Feed nach zeitweisen Parsefehlern im letzten geprüften Lauf ebenfalls wieder erfolgreich
- [x] Zwei neuseeländische Crown-Feeds nach tatsächlich beobachtetem HTTP 403 **pausiert**, um den Betreiberzugriff zu respektieren; insgesamt 52 Quellen, aktuell 36 aktiviert
- [ ] Quellenneutralität und Prioritätsregeln weiter anhand vielfältiger realer Länder-/Sprach-Snapshots testen; besonders Publisher-Gruppen und lokale Ortsnennungen
- [ ] Echte Ereignisbestätigungen aus mehreren Primär-/Sekundärquellen, statt nur Themenstichwort-Ähnlichkeit
- [ ] Amtliche Kommunal-/Wahldaten und vollständige Parteien-/Sozialkanal-/Newsquellen-Erfassung weltweit
- [ ] Technische Reparatur oder zulässige Alternativen für zwei SH-Feeds; globalen UN-News-Feed weiter auf gelegentliche Parsefehler beobachten, HTTP-403-Sperren niemals umgehen
- [ ] Nutzerstudien mit Android-Endgeräten, Screenreader/Accessibility, vollständiges Betriebs-, Lizenz- und Datenschutz-Audit

## v0.1.7-alpha — Internationale Quellen und messbare RSS-Verlässlichkeit
- [x] 17 Parteien aus amtlicher Neuseeland-Wahlparteienliste vom 9.10.2026, mit eindeutigem Quellen- und Gültigkeitszeitpunkt; keine Behauptung eines dauerhaften aktiven Registrierungsstatus
- [x] Internationales Parteienregister nun 79 Kandidatenbezeichnungen aus 4 Ländern (DE 32, CA 14, AU 16, NZ 17); 191 von 195 Staaten ohne erfasste Parteien
- [x] Offizielle Register-Quellen für sieben Staaten einschließlich Neuseeland; amtlicher Link ist kein vollständig importiertes Parteienverzeichnis
- [x] Zwei amtliche RSS-Feeds für neuseeländische Regierungsmitteilungen und Kommunalverwaltung aktiviert, RNZ-Politikfeed als Rechteprüfungskandidat deaktiviert
- [x] 51 RSS-Quelleneinträge, davon 37 aktiviert. Beide NZ-Regierungsfeeds beim ersten geprüften Abruf erfolgreich; andere Quellen dürfen unabhängig davon weiterhin fehlschlagen
- [x] 180-Tage-RSS-Quellenprotokoll für tatsächlich erfasste Tages-Abrufe, Erfolgsquoten, Fehlerarten, aufeinanderfolgende Ausfälle und 2. Abrufversuch – ohne rückdatierte Daten
- [x] Responsive Quellenqualitätsdiagramme, darunter Tages-Erfolgsquote und technische Ausfallwarnungen; das sind keine Bewertungen von Medien oder Nachrichteninhalten
- [x] Präzisionskorrektur der SH-RSS-URLs nach den offiziell veröffentlichten Feedadressen. Ergebnis muss erneut gemessen werden; derzeit keine garantierte Reparatur
- [x] GitHub Actions speichert News-Snapshot und beobachtete RSS-Quellenhistorie gemeinsam; automatisierte Offline-Regressionstests und Chromium-Mobile-Checks
- [ ] Für die meisten der 195 Staaten fehlen weiterhin verfügbare Primärquellen und aktuelle Parteienlisten, insbesondere Kommunal-/Regionalpolitik
- [ ] Urheber-/Plattformrechte des RNZ-Feeds prüfen, bevor dieser aktiviert werden darf
- [ ] Wiederholt ausfallende SH-Landesfeeds und UN-Feed technisch beheben oder durch verifizierte Alternativen ersetzen; keine Sperren umgehen
- [ ] Personell verantwortete Überprüfung aktueller Parteigründungen, Auflösungen, Quellenänderungen und offizieller Social-Media-Kanäle
- [ ] Produktionsreifes Quellen-Monitoring (Alarmierung, externe Sicherungen, Recovery), offizielle Wahldaten und juristisches Launch-Gate ausarbeiten

## v0.1.6-alpha — Internationalisierung & laufende Wikimedia-Linkkontrolle
- [x] 14 Parteinamen aus dem öffentlich zugänglichen Bundesparteienregister von Elections Canada mit Primärquellenlinks, territorialem Geltungsbereich und Reviewtermin
- [x] 16 zusätzlich erfasste australische bundesrechtliche Parteiregistrierungen einschließlich einzelner regionaler Parteiverbände aus der Australian Electoral Commission
- [x] 62 Kandidateneinträge in 3 Ländern (DE 32, CA 14, AU 16); **192 Länder ohne Parteidatensätze**, vollständige nationale/kommunale Daten weiterhin nicht behauptet
- [x] Sechs geprüfte offizielle Recherche-Einstiegsquellen für DE, CA, AU, GB, SE, IN; UK/Schweden/Indien ohne bereits importierte Parteinamen
- [x] 27 direkte geprüfte Wikipedia-Artikellinks in DE/EN/FR für 23 unterschiedliche Parteiidentitäten; frei wählbare Wikipedia-Suche in DE/EN/FR/ES/IT
- [x] Technisch vorbereitete, wöchentlich geplante Wikipedia-Link-Erreichbarkeitsprüfung mit robots.txt, Quellenschutz und 403/429-Respekt
- [x] Direkte Artikelidentität, technische Linkgesundheit und rechtlicher Parteistatus werden getrennt. Kein Wikipedia-Bot darf Katalogeinträge ungesehen ändern
- [x] Zusätzliche Python-Regressionstests und mobile Browser-Prüfungen für kanadische/australische Filter und mehrsprachige Quellen
- [ ] Weltweite aktuelle Parteienregister für die restlichen 192 Staaten und kommunale Verzeichnisse integrieren; 62 Einträge sind nicht global vollständig
- [ ] Wikipedia-Wochenworkflow erstmals produktiv ausführen und Ergebnisstatus prüfen; derzeit ist der technische Status ausdrücklich 'noch nicht automatisch getestet'
- [ ] Quelle-für-Quelle Prüfregeln für Redirects, Disambiguierungen, historische Namensänderungen und maschinelle Wikidata-Kandidatenverknüpfungen ergänzen
- [ ] Länder-/Sprachenabdeckung, Rechte-/Licensing-Audits, unabhängige Monitoring- und Recovery-Infrastruktur weiter ausbauen

## v0.1.5-alpha — YouTube & Wikipedia als modulare Recherchequellen
- [x] Neun YouTube-Suchthemen pro Partei: Allgemein, News, Wahlkampf, Interviews, Parlamentsreden, Debatten, Pressekonferenzen, Programme und Regionalpolitik
- [x] Suchanfragen modular nach Thema, aktuellem (dynamisch berechnetem) Jahr/Archiv, Partei, Land und optionalem Freitext
- [x] 18 konkrete Wikipedia-Artikellinks öffentlich verifiziert und mit Partei-ID, Sprache, Artikeltitel sowie Linkprüfdatum separat referenziert
- [x] Bei 14 weiteren Parteieinträgen nur eine ausdrücklich als Suche bezeichnete Wikipedia-Verknüpfung, keine erdachten Artikel-URLs
- [x] Linkziele ausschließlich nach Nutzerklick; kein YouTube-API-Key, Video-Embed, Wikipedia-Fetch im Browser oder Nutzungsverhaltens-Tracking
- [x] Eigenes Modul mit Herkunftsprüfung, Tests und mobilen aufklappbaren Recherchecontrols
- [ ] Wikipedia-Linkerreichbarkeit/Weiterleitungen periodisch prüfen und Länder/Sprachen weltweit ausbauen
- [ ] Automatisch verifizierte YouTube-Video-Ergebnisse, offizielle Parteikanäle und deren Nutzungsrechte weiterhin offen; die verlinkten Suchseiten bestätigen keine Treffer
- [ ] Semantische Zuordnung von Medienvideos zu konkreten Wahlereignissen nur mit Quellenvalidierung statt Schlagwort-Annahme

## v0.1.4-alpha — Nachhaltiger Weltparteienkatalog
- [x] 195-Länder-Erfassungsraster und transparentes Abdeckungsdashboard; unbekannte Parteienzahlen werden nicht als Null behauptet
- [x] 32 deutsche Parteiennamen mit Originalquelle und Prüfdatum aus der Unterlagensammlung der Bundeswahlleiterin als nicht rechtlich verifizierte Startdatensätze
- [x] Pro Partei Kurzname/Akronym, exakte Such-Tags, Originalbeleg, regionaler/nationaler Geltungsbereich und Review-Termin
- [x] Politische Namensnennungen aus vorhandenen Nachrichten erkennen, jedoch ausdrücklich nicht als Parteienwertung, Wahlergebnis oder Handlung interpretieren
- [x] Responsive Parteien-Katalogseite mit Länder- und Namensfilter, RSS-Titeltreffer-Ansicht sowie expliziter externer Social-Kanal-Recherche
- [x] 32 automatisch erzeugte Quellen-Rechercheaufgaben für Parteien; Aktivierung weiterer RSS/Social-Quellen nur nach Echtheits- und Lizenzprüfung
- [x] Offline-CSV-Kandidatenimport ohne kostenpflichtige APIs, mit Lizenzangabe, Staging ohne automatische Freischaltung und ISO-3/ISO-2-Konvertierung mittels expliziter Crosswalk-Datei
- [x] Wöchentlicher GitHub-Workflow prüft Grundstruktur, Quellenbelege, Reviewtermine und erzeugt aktualisierten Länder-Abdeckungsreport
- [x] Tests für Suchalias-Mehrdeutigkeit, Kurzbezeichnungen, historische Status-Offenheit, Länder- und Quellenplankonsistenz
- [ ] Für 194 Staaten wurden noch keine verifizierten Datensätze eingebunden; auch der deutsche Katalog ist noch nicht vollständig
- [ ] Kein verifizierter offizieller Social-Media-Kanal aus dem aktuellen 32-Namen-Seed; soziale Quellen dürfen nicht erfunden werden
- [ ] Nationalstaatliche Register und amtliche Kommunal-/Regionalwählerlisten, Namenshistorie, Fusionen und Status-Änderungsprotokolle ausbauen
- [ ] Archivierte Party-Facts-CC0-Bulkdaten nur als historische Kandidatenquelle lizenzkonform importieren und danach gegen aktuelle nationale Behördenlisten prüfen
- [ ] Produktions-Monitoring, Hosting-Unabhängigkeit, Restore-Tests und Datenrettungsplan für langjährige Aktualität

## v0.1.3-alpha — Signal- und Geografieausbau
- [x] Geografische Worterkennung (16 Bundesländer, Kreis Stormarn, Ahrensburg) nur bei ausdrücklicher Titel-Nennung
- [x] Quellen-Zuständigkeitsbereich und erwähnter Ort werden fachlich getrennt; kein behaupteter Ereignisort
- [x] Quellenübergreifende, konservative Ähnlichkeitsgruppen mit Originalartikellinks und Unsicherheitskennzeichnung; keine fiktiven Ereignisse
- [x] Deutsches SVG-Länderkartenoverlay für die Anzahl von ausdrücklich erwähnten Ländernamen in frischen RSS-Titeln, nicht für Wahlwerte
- [x] Snapshot v3 mit Ortsnennung, Provenienz, Gruppenvorschlägen und Feldern für Datenqualität
- [x] Aus 805 RSS-Titeln wurden nach Korrektur der Wortgrenzen 83 ausdrückliche deutsche Ortsnennungen dokumentiert
- [x] Bugfix: "Sachsen-Anhalt" darf nicht zusätzlich als "Sachsen" gezählt werden
- [x] Python-Regressionstests und reale Chromium-QA der Kartenlegende/Signalansicht erfolgreich
- [ ] Internationale Ortsregister, mehrdeutige Ortsnamen, tatsächliche Ereignisidentität und amtliche AGS/ARS-Boundaries
- [ ] Deutsche Kreise und Gemeinden in der Karte mit offiziellen gültigen Geobasisdaten sowie Datenimport aus Ratsinfosystemen
- [ ] Offizielle Wahldaten, Partei-/Mandatsstatistiken und zugelassene Prognosequellen bleiben getrennte Arbeitsblöcke

## v0.1.2-alpha — Ergebnis der aktuellen Entwicklungsstufe
- [x] 48 RSS-Quelleneinträge recherchiert; 35 aktiviert (zusätzlich geprüfte NDR/BBC-Feeds wegen Publikationsrechten noch deaktiviert)
- [x] Paralleler Erstabruf von bis zu acht Feeds; vorübergehende Fehler erst nach allen Erstversuchen in Runde 2
- [x] HTTP-Sperren/Rate-Limits werden respektiert und nicht technisch umgangen
- [x] Nur betroffene Quellen werden als fehlgeschlagen markiert; gesunde Quellen werden weiter verarbeitet
- [x] Bestehende Nachrichten nicht erreichbarer Feeds können nur klar als ALT gekennzeichnet angezeigt werden
- [x] 805 frische Nachrichtentitel im ersten v0.1.2-Snapshot, 33 von 35 aktiven Feeds erfolgreich, zwei SH-Feeds nach Retry ausgefallen
- [x] Wahl-Nachrichtenradar mit mehrsprachigen Titel-Stichwörtern, Zeitreihen, Quellengrafiken, Länder- und Datenerfassungsanzeige
- [x] Mobil lesbare alternative Balkenlisten statt unlesbar geschrumpfter Diagrammachsen
- [x] Reale Browser-Visual-QA mit Desktop- und Android-ähnlichem Smartphone-Viewport, echte Screenshots als GitHub-Actions-Artefakt
- [x] Dokumentierte Messmethodik und geplantes amtliches Wahl-Statistikmodell in docs/ANALYTICS.md
- [ ] Noch kein amtliches Live-Wahlregister, keine seriösen Partei-/Mandats-/Umfragedaten
- [ ] Noch keine Langzeitquellenarchivierung, keine echten 195-Länder-Feedabdeckungen, keine globale mehrsprachige Vollständigkeit
- [ ] Betriebsrechtliche Freigabe und visuelle Qualitätsabnahme auf echten Android-Geräten fehlen

## v0.1.1-alpha — vorherige Entwicklungsstufe
- [x] World GeoJSON data vendored and attributed; 177 overview polygons
- [x] German federal states GeoJSON data vendored; 16 geometries
- [x] Open-source/non-proprietary SVG geoviewer integrated
- [x] Data-driven charts for RSS publisher counts and publication-day totals
- [x] New original vector application icon
- [x] Styled orbital startup / loading screen with reduced-motion fallback
- [x] Permanent per-version changelog and code/dataset-level Git history automation
- [x] Visual map and chart source caveats documented
- [ ] Full browser visual and Android hardware review
- [ ] Native Android adaptive icon export (PNG layers)
- [ ] Public legal deployment gate / correct imprint / source licensing

## Prioritized next tasks

### P0
- [ ] Fix two failed Schleswig-Holstein publisher endpoints (they have been retried twice) or replace with rights-cleared official alternatives.
- [ ] Formalize official German map geography: AGS/ARS IDs, boundaries and authority/source version.
- [ ] Complete operator-dependent DDG/MStV imprint, GDPR/hosting logs, source-rights and accessibility review before any public launch.
- [ ] Perform real Chromium + Android screen-reader/phone layout and loading tests.

### P1
- [ ] Gather sources per each of the 195 states with verified licence status, editorial diversity, language and source provenance.
- [ ] Create genuine regional/municipal adapters (German federal states, districts, towns, boroughs and vote precincts).
- [ ] Build national/region-level political-party database with official registries and as-of timestamp.
- [ ] Load official election calendar and official vote results, keeping results/projections/polls distinct.
- [ ] Create legally sourced election / parliament charts and boundary-based heatmaps with clear legends.
- [ ] Validate region-to-title matches against current official AGS/ARS identifiers and add more languages and national gazetteers.
- [ ] Expand news event deduplication across sources, multilingual keyword stemming and *verifiable* country/entity classification.

### P2
- [ ] Configurable dashboard layout, search operators and source recipe builder.
- [ ] Self-hosted or offline-permitted street map (OSM/ODbL attribution and policy check).
- [ ] Longitudinal policy, budget and parliamentary vote charts.
- [ ] Optional source-cited AI research, only after separate EU AI Act design evaluation.
- [ ] Android distribution, polished adaptive icons, notifications and production monitoring.

See [YOUTUBE-SHORTCUTS.md](YOUTUBE-SHORTCUTS.md), [PRIORITY.md](PRIORITY.md), [MEDIA.md](MEDIA.md), [PARTIES.md](PARTIES.md), [PARTY-COVERAGE.md](PARTY-COVERAGE.md), [SIGNALS.md](SIGNALS.md), [CHANGELOG.md](../CHANGELOG.md), [commit-by-commit history](COMMIT-LOG.md), [MAPS.md](MAPS.md), [COMPLIANCE.md](COMPLIANCE.md).


### 0.1.18 release correction

0.1.17 added compact directories, untruncated parties, source/chronology filters and confirmed local preference files. An extra signer comparison found that 0.1.16/17 keys were not retained at the actual SDK location. The 0.1.18 correction caches both locations and blocks future main publication on identity drift. Existing old debug installs may reject updates; no automatic uninstall/data erasure. [Current percentages and exact release evidence](PROGRESS.md).



## 0.1.24 candidate · 14.11.2026

- [x] First realistic global/DE illustration assets, compressed and bundled.
- [x] Map zoom, reset, keyboard navigation and explicitly enabled pointer/touch dragging.
- [x] Incremental news pagination preserves DOM nodes, disclosures and reading position.
- [x] Render-scoped filter/source index and larger mobile search/profile targets.
- [x] All 16 local JavaScript suites and 59 Python checks.
- [x] Four-width browser usability and throttled measurements; complete current visual suites.
- [x] Android build and signing/update-continuity check.
- [ ] Physical Samsung performance, screenreader acceptance and all remaining worldwide data tasks.




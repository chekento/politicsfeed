# PoliticsFeed — Entwicklungsstand / TODO

**Stand:** 2026-11-10 · **Version:** 0.1.1-alpha · **Status:** private engineering preview, not production release.

This is a feature-delivery estimate (not factual coverage, test coverage, legal approval, or official political-data completeness). Each estimate refers to the *long-term complete product vision*, including 195 countries plus subnational Germany, not just the small alpha milestone. The final global score is a weighted engineering planning estimate.

| Bereich | Gewicht | Geschätzter Fortschritt | Was funktioniert | Was fehlt für 100 % |
|---|---:|---:|---|---|
| Weltweite Nachrichtenquellen | 20 % | 15 % | RSS/Atom-Pipeline, 10 erfolgreiche Abrufe beim Erstlauf, Suchfilter, Quellenausfälle sichtbar | 195-Länder-Primärquelleninventar, Nutzungsrechte und viele internationale Redaktionen |
| Interaktive Geokarten | 15 % | 25 % | Natural Earth Weltkarte mit 177 Flächen, 16 Bundesländer, klickbare SVGs, tastaturbedienbar | Präzise Kreis-/Gemeinde-/Stimmbezirks-Layer, überprüfte amtliche Geometrie, Karten-Overlays |
| Deutschland hyperlokal | 12 % | 10 % | SH / Stormarn / Ahrensburg-Pilotpfad und offizielle Verweise, Landeskarte | Sämtliche Kommunen, Ratsinfosysteme, Wahlbezirke, amtliche Layer |
| Wahlzentrum und Ergebnisse | 12 % | 5 % | Eigene UI und offizielle Quellenlinks | Amtliche Wahlimporte, Wahlkalender, Live-Ergebnisse, Auszählungsstand, Wahlhistorie, lizenzierte Prognosen |
| Parteien & politische Entitäten | 10 % | 5 % | Manuelle Parteienmerkliste und Recherchelücken transparent | Verifiziertes internationales Parteienregister, Parteienstatus, regionale Organisationen, historische Daten |
| Responsive App, Branding & UX | 8 % | 80 % | Web-PWA, Premium-SVG-Icon, orbitaler Ladebildschirm, Navigation, mobile Ansicht | Android-native Assets/Launchscreen, Endgerätetest, Feinschliff und Zugänglichkeit-Audit |
| Diagramme & Statistikvisualisierung | 6 % | 45 % | RSS-Quellenbalken, Publikationszeitreihe, tabellarische Rohwerte | Echte Wahl-, Parlaments-, Gesellschafts- und Haushaltsdaten samt Diagrammtypen |
| Rechtskonformität / Datenschutzaudit | 8 % | 25 % | No-tracking Architektur, Quellenkennzeichnung, EU-AI-Act/DSGVO-Checkliste | Konkretes Betreiberimpressum, Datenschutzprüfung Hosting/Logs, Quellenrechte, juristische Freigabe |
| Qualitätssicherung | 4 % | 45 % | Python RSS-Tests, JavaScript-Syntax, JSON/GeoJSON- und Registry-Checks in CI | Browser-E2E, Accessibility/Screenreader, mobile Performance, Security Audit |
| Versionierung & Change-Dokumentation | 2 % | 90 % | Versioniertes CHANGELOG, alle Änderungen über Git-Commits, automatisierte Commit-Liste, Release-Branch | Regelmäßiges Release-Gate, Änderungsprüfung und weitere Release-Historie |
| Einstellungen & Nutzerfokus | 3 % | 45 % | Länder- und Parteien-Merklisten, Source-Toggles, ausdrückliche lokale Speicherzustimmung | Personalisierbares Dashboard, Geo-Fokus, Import/Export, granularer Datenschutz |
| **Gewichteter Projektfortschritt (Schätzung)** | **100 %** | **ca. 25 %** | **Funktionsfähige Alpha-Grundlage** | **Großer Daten- und Compliance-Ausbau offen** |

Weighted estimate = sum(weight × delivery estimate) / 100, rounded; scores are planning judgements and will be re-evaluated as acceptance tests are implemented.

## v0.1.1-alpha — Ergebnis der aktuellen Entwicklungsstufe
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
- [ ] Fix two failed Schleswig-Holstein publisher endpoints or replace with verified legal alternatives.
- [ ] Formalize official German map geography: AGS/ARS IDs, boundaries and authority/source version.
- [ ] Complete operator-dependent DDG/MStV imprint, GDPR/hosting logs, source-rights and accessibility review before any public launch.
- [ ] Perform real Chromium + Android screen-reader/phone layout and loading tests.

### P1
- [ ] Gather sources per each of the 195 states with verified licence status, editorial diversity, language and source provenance.
- [ ] Create genuine regional/municipal adapters (German federal states, districts, towns, boroughs and vote precincts).
- [ ] Build national/region-level political-party database with official registries and as-of timestamp.
- [ ] Load official election calendar and official vote results, keeping results/projections/polls distinct.
- [ ] Create legally sourced election / parliament charts and boundary-based heatmaps with clear legends.

### P2
- [ ] Configurable dashboard layout, search operators and source recipe builder.
- [ ] Self-hosted or offline-permitted street map (OSM/ODbL attribution and policy check).
- [ ] Longitudinal policy, budget and parliamentary vote charts.
- [ ] Optional source-cited AI research, only after separate EU AI Act design evaluation.
- [ ] Android distribution, polished adaptive icons, notifications and production monitoring.

See [CHANGELOG.md](../CHANGELOG.md), [commit-by-commit history](COMMIT-LOG.md), [MAPS.md](MAPS.md), [COMPLIANCE.md](COMPLIANCE.md).

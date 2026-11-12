# Current implementation screenshots — 2026-11-12

These are genuine Chromium captures, maintained by green [main Visual QA runs](https://github.com/chekento/politicsfeed/actions/workflows/visual.yml). The 0.1.17 GUI increment passed [main QA and 30-image gallery publication #43284753706](https://github.com/chekento/politicsfeed/actions/runs/43284753706). The shared GUI changes are included in 0.1.18; its full candidate Chromium [#43285752611](https://github.com/chekento/politicsfeed/actions/runs/43285752611) passes and the [main refresh #43286746282](https://github.com/chekento/politicsfeed/actions/runs/43286746282) updates the same 30-view gallery. The gallery follows current implementation progress, not completed parity with the supplied concepts. Region captures follow explicit manual selection; there is no region-specific menu item or default residence.

| View | Current phone screenshot |
| --- | --- |
| Dashboard | [Open screenshot](screenshots/design-phone-dashboard.png) |
| Newsroom | [Open screenshot](screenshots/design-phone-news.png) |
| Map | [Open screenshot](screenshots/design-phone-world.png) |
| Election center | [Open screenshot](screenshots/design-phone-elections.png) |
| Government sources | [Open screenshot](screenshots/design-phone-governments.png) |
| Official chronology | [Open screenshot](screenshots/design-phone-chronicle.png) |
| Party catalogue | [Open screenshot](screenshots/design-phone-parties.png) |
| Source analysis | [Open screenshot](screenshots/design-phone-sources.png) |
| Settings | [Open screenshot](screenshots/design-phone-settings.png) |
| Manually selected region | [Open screenshot](screenshots/design-phone-manual-region.png) |

[Desktop dashboard](screenshots/design-desktop-dashboard.png) · [Tablet dashboard](screenshots/design-tablet-dashboard.png)

---

## Historical gallery

# PoliticsFeed · 10 echte App-Aufnahmen, keine Konzept-Renderings

Die zehn in `docs/screenshots/` automatisch abgelegten PNGs werden durch `tests/smoke_ui.py` mit **echtem Chromium bei 390 × 844 px** und lokal geladenem PoliticsFeed-Code aufgenommen. Der GitHub-Workflow `.github/workflows/visual.yml` prüft zunächst die App auf Desktop und Smartphone, erzeugt dann die PNGs und speichert sie nach erfolgreichem Main-Branch-Lauf in `docs/screenshots/`. Ein Galerie-Klick auf der Repository-Startseite öffnet die jeweilige Original-PNG.

Die früheren von KI generierten **Designstudien** sind kein Beleg für aktuelle reale Funktionen, Politikergebnisse, Quellenzahlen, Wahlauszählungen oder Nachrichten. Die Screenshot-Galerie enthält stattdessen ausschließlich **implementierte echte App-Ansichten**. Der neue Stil aus den Studien (dunkles Blau, Aqua/Teal, länderabhängiges Regierungsgebäude-Motiv, klare Kacheln und mobile Bottom-Navigation) ist eine **Designrichtung**, kein 1:1-Nachbau sämtlicher in den Studien gezeigter Prototyp-Werte.

## Galerie-Screenshots
1. Dashboard und globaler, nicht festgelegter Standort
2. Newsroom mit quellengestützten Titeln
3. Weltatlas / politische Länder
4. Deutschland und wählbare Bundesländer
5. Wahlzentrum mit Quellen-/Ergebnislücken
6. Regierungen mit Quellen und offiziellem Chronikbestand
7. Parteien-/Namenskandidaten-Forschung
8. Quellenstatus / persönliches Quellenwerkzeug
9. Datenschutzeinstellungen / Sprache
10. YouTube-Kurzwahlsuche / eigene Suchshortcuts

**Hinweise:** Die zehn Bildschirmaufnahmen werden erst nach erfolgreichem GitHub-Main-Browserlauf ins Repository übernommen. Bis dahin sind mögliche Bildlinks in der README noch nicht befüllt. Screenshots sind technische Demoansichten der aktuellen PWA mit ihrem zum Buildzeitpunkt veröffentlichten RSS-Snapshot; sie belegen keine vollständige weltweite Datenabdeckung, keine Live-Ausgabe und keine Rechtsfreigabe.


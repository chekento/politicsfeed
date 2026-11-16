# Funktionsprüfung · Entwicklungsstand 16.11.2026

Dieser Lauf verbindet Oberflächen-, Such-, Performance- und Aktualisierungsarbeiten. Die Tabelle benennt konkrete Prüfungen; sie ist keine Behauptung, dass fehlende Weltdaten, physische Samsung-Abnahme oder sämtliche möglichen Fehler bereits erledigt sind.

| Bereich | In diesem Lauf umgesetzt oder gezielt geprüft | Nachweis |
| --- | --- | --- |
| Gestaltung und Navigation | Bestehende Architekturillustration, Karten-/Nachrichtenraster und untere Navigation erhalten; sichtbare Filter und besser lesbare dunkle Platzhalter, Quellenmetadaten und Touch-Ziele ergänzt | `tests/design_ui.py`, `tests/interaction_audit_ui.py` |
| Amtliche Regionalauswahl | Bundesweites Verzeichnis vom 31.01.2026 mit 16 Ländern, 401 Kreisen und 10.747 Gemeinden. Gestufte Auswahl, Offline-Orts-/AGS-Suche mit höchstens 20 Treffern, bestehende Kennungen, Stadtstaaten, Reset, Entwurf und Speicherung. Keine automatische lokale RSS-Abdeckung | `tests/test_region_import.py`, `tests/test_regions.cjs`, `tests/regions_ui.py`, [Quelle und Grenzen](REGIONS-2026-11-16.md) |
| Dashboard-Anordnung | Vier Inhaltsmodule ein-/ausblenden, mit Tastatur-/Touch-Pfeilen sortieren, unmittelbare Vorschau und Reset; Export/Import und lokale Einwilligung integriert. Grundkennzahlen und Navigation bleiben erreichbar | `tests/test_setup.cjs`, `tests/test_profiles.cjs`, `tests/interaction_audit_ui.py` |
| Tastatur und Browserhistorie | Neue Ansichten und Zurück/Vorwärts fokussieren die sichtbare Hauptüberschrift; globale Suche fokussiert weiterhin das Suchfeld | `tests/interaction_audit_ui.py`, `tests/search_ui.py` |
| RSS-Suche | Aktive Länder-, Regions-, Such-, Parteien-, Quellentyp-, Feed-, Zeitraum-, Thema-, Cache- und Quellen-Ausschlussfilter erscheinen als einzeln entfernbare Auswahl | `tests/interaction_audit_ui.py`, `tests/test_news_filter.cjs` |
| Keine Treffer | Reset entfernt Nachrichtenfilter einschließlich ausgeblendeter Feeds; Prioritäten, Theme und Sprache bleiben bestehen. Übergabe an Live-Recherche startet keine Anfrage | `tests/interaction_audit_ui.py`, `tests/live_search_ui.py` |
| Parteienbezug | Direkte Übergabe eines Katalogeintrags als sitzungsbezogener Namensfilter in den Newsroom; keine Gleichsetzung von Namensnennung, Rechtsstatus und Ereignisverantwortung | `tests/interaction_audit_ui.py`, `tests/test_parties.cjs` |
| Parteienregistersuche | Mehrere Wörter, Originalnamen, Aliase, Kürzel sowie Land/Codelabel; Akzente werden für die Registersuche vereinheitlicht | `tests/test_parties.cjs`, `tests/interaction_audit_ui.py` |
| Namenserkennung und Leistung | Muster einmal je geladenem Register kompilieren; maximal 512 Titel im Speicher-Cache; Ergebnisse bleiben veränderungsisoliert. Parität zum bisherigen konservativen Matcher im vollständigen Snapshot | `tests/test_parties.cjs`, `scripts/benchmark_party_matcher.cjs`, `tests/usability_ui.py` |
| Lesen und neue RSS-Daten | Automatischer Abruf während längerer Lektüre stellt einen neuen Snapshot bereit, ohne Daten unter der alten Liste auszutauschen. Explizites Übernehmen aktualisiert Daten und Ansicht gemeinsam | `tests/interaction_audit_ui.py`, `tests/snapshot_ui.py` |
| Einstellungsimport | Zusätzliche Offline-Sprache wird vor allen Profiländerungen geladen. Fehlendes/ungeprüftes Paket und Abbruch während des Ladens erhalten das alte Profil | `tests/interaction_audit_ui.py`, `tests/test_profiles.cjs` |
| Sprachen | 266 eigene Schlüssel je DE/EN/FR/ES; Parteienbedienung, Quellenumfang und Nachladen lokalisiert. Zusätzliche geprüfte Sprachpakete und RTL bleiben kompatibel | `tests/i18n_ui.py`, `tests/test_translation.cjs`, `scripts/build_ui_catalog.py --check` |
| Internationaler Namensbestand | 640 Namen in 45 Ländern; gemeinsame Parlamentslabels ungeteilt, historische Dokumente separat datiert und ungeprüfte Index-Auszüge sichtbar. Katalog in 60er-Schritten ohne Austausch geöffneter Karten; alle Einträge durchsuchbar und nachladbar. Länderrahmen trennt Kürzelkollisionen, Thai-Vokalzeichen bleiben erhalten | `tests/design_ui.py`, `tests/test_party_catalog.py`, `tests/test_parties.cjs`, [Quellenumfang](PARTY-INTAKE-2026-11-16.md) |
| Live-Recherche | Freiwilliger Abruf, Cache, Abbruch, 429, sichere Links und unveränderte Quelltitel bleiben geprüft; kontrollierte Antworten beweisen keine dauerhafte GDELT-Verfügbarkeit | `tests/live_search_ui.py`, `tests/test_live_news.cjs` |
| Karten und Wahlen | Zoom, Verschieben, Tastatur, amtliche Wahlergebnisse, Gebietsauswahl, fehlende Daten und Tabellen bleiben in den Regressionen | `tests/election_ui.py`, `tests/usability_ui.py`, `tests/smoke_ui.py` |
| Kontraste und Darstellung | Hell/Dunkel/System, reduzierte Bewegung, kein horizontaler Überlauf; zusätzliche Interaktionsprüfung bei 360/390/834/1440 Pixeln | `tests/theme_ui.py`, `tests/design_ui.py`, `tests/interaction_audit_ui.py` |
| Lokale Ressourcen und Android | Verweise auf lokale Skripte, Styles, Bilder und wörtliche JSON-Abhängigkeiten geprüft; deterministisches Android-Assetpaket und vorhandene native Validatorprüfungen | `scripts/verify_app_assets.py`, `tests/test_android_packaging.py`, Android-CI |

## Grenzen der Bildabnahme

Die ursprünglichen zehn Nutzervorlagen wurden in diesem Lauf weder im Projekt noch über die verfügbare Dateisuche als eindeutige Referenzdateien gefunden. Grundlage sind die dokumentierten Gestaltungsanforderungen und die vorhandenen tatsächlichen App-Aufnahmen. Es wird kein neuer Prozentwert für Vorlagentreue und keine pixelgenaue Gleichheit behauptet. Kleine aktuelle JPEG-Prüfaufnahmen des realen Startzustands werden im privaten CI-Prüflauf erzeugt; spätere synthetische Such-/RSS-Fälle sind ausschließlich Testfixtures.

## Weiter offen

Vollständige Parteien-/Regierungs-/Wahlbestände für 195 Staaten, nach Januar 2026 aktualisierte deutsche Kommunaldaten, internationale Kommunaldaten und geografische Grenzen, vollständig übersetzte Detailbereiche, produktiver Google-Dienst, ein freigegebener Android-HTTPS-Snapshot-Endpunkt, dauerhafte Produktionssignierung, vollständige Screenreader- und physische Samsung-Abnahme. Dieser Lauf veröffentlicht keine neue APK und ändert die bisherige gewichtete Gesamtschätzung nicht automatisch.


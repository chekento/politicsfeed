# PoliticsFeed · Stand 0.1.25 candidate

**Implementiert, noch in Browser-/APK-Prüfung. Geschätzter Gesamtumfang: 49,4 % (vorher 48,3 %); Gestaltungsnähe weiterhin 78 %.** Dies sind Planungsschätzungen, keine Messung vollständiger Länderabdeckung. Die vorigen Messungen unten beziehen sich weiterhin auf 0.1.24.

| Bereich | Vorher | Aktueller Codebestand |
| --- | ---: | ---: |
| Parteien-Namenskandidaten | 134 / 7 Länder | 182 / 12 Länder |
| RSS-Katalog / aktiviert | 61 / 45 | 65 / 49 |
| Nationale Quellenländer | 9 / 195 | 11 / 195 |
| Freie Suchbegriffe | Lokaler Snapshotfilter | Zusätzlich freiwillige GDELT-Live-Recherche |
| Lokale Prüfungen | 16 JS-Suiten / 59 Python-Tests | 17 JS-Suiten / 59 Python-Tests bestanden |
| Neue Browser-/APK-Abnahme | – | ausstehend |

Neu: SE, DK, NO, AT, CH als belegte Parteiennamenquellen. Schweiz: datierte Publikationsfassung mit Redaktionsschluss 12.01.2026; keine aktuelle Rechtsstatuszusage. Die weltweite Parteienzahl bleibt unbekannt.

[Live-Recherche mit Funktionsgrenzen](LIVE-SEARCH.md) · [Aktuelle maschinenlesbare Planung](PROGRESS.json). Die Schätzung erhöht Nachrichten/Quellen auf 44 % und Parteien/Regierungen auf 38 %; andere Zielschätzungen bleiben unverändert. Summe Gewicht × Stand / 100 = 49,38 %.

---

## Historischer Auslieferungsstand 0.1.24

# PoliticsFeed · Stand 0.1.24

**0.1.24 veröffentlicht und verifiziert.** [Auslieferungsnachweis](releases/v0.1.24-alpha.md) · [Leistungsmessung](PERFORMANCE.md) · [To-dos](STATUS.md).

**Gesamtumfang: geschätzt 48,3 % (vorher 47,3 %). Gestaltungsnähe zu den zehn Vorlagen: geschätzt 78 % (vorher 73 %).** Diese Werte sind Planungsschätzungen; sie messen weder vollständige Weltdaten noch Arbeitsstunden oder Testabdeckung.

## Gewichteter Umfang

| Ziel | Gewicht | Stand, geschätzt | Vorhanden / verbleibend |
| --- | ---: | ---: | --- |
| Nachrichten und weltweite Quellen | 20 % | **40 %** | 61 Katalogeinträge / 45 aktiviert, nationale Feeds in 9 Staaten. Weltweite Vollständigkeit und eigene RSS-Abos fehlen. |
| Interaktive Karten | 15 % | **55 %** | Welt-/Bundesländerkarten mit Zoom, explizitem Verschieben und Tastatursteuerung; präzise Kreis-/Gemeindelayer fehlen. |
| Deutschland bis zur Kommune | 12 % | **15 %** | Alle 16 Länder auswählbar; ein Kreis und eine Gemeinde im Pilotregister. Kein flächendeckendes kommunales Register. |
| Weltweites Wahlzentrum | 12 % | **35 %** | Eine amtliche Wahl mit 316 Gebieten, beiden Stimmenarten und Vergleichen. Weitere Länder, Wahlen, Kalender, Sitze und Live-Ergebnisse fehlen. |
| Parteien und Regierungsverzeichnisse | 10 % | **35 %** | Suchbare Quellen-/Namensregister. Weltweite aktuelle Parteienstatus und vollständige Kabinette fehlen. |
| Responsive App und Bedienung | 8 % | **88 %** | Realistischere globale/DE-Illustrationen, größere Such-/Profilflächen und Nachladen ohne Neuaufbau; Endgerätetest und vollständiger Zugänglichkeitsaudit offen. |
| Diagramme und Datenauswertung | 6 % | **88 %** | Reale RSS-/Wahlwerte, Quellenhistorie und neue Landesvergleiche; weitere politische Zeitreihen fehlen. |
| Betrieb und Quellenfreigaben | 8 % | **25 %** | Technische Datenschutzgrundlage vorhanden; Produktionsbetrieb und vollständige betreiber-/quellenbezogene Freigaben fehlen. |
| Qualitätssicherung | 4 % | **87 %** | Zusätzliche Vier-Breiten-Bedienprüfung, gedrosselte Browsermessungen und Klassifikationsvergleich; Hardware-/Screenreader-/vollständige Performanceabnahme offen. |
| Versionierung und Veröffentlichung | 2 % | **97 %** | Nachvollziehbare Commits, Releases, Signaturkontinuität und Prüfsummen. Dauerhafte Produktionssignierung offen. |
| Einstellungen und persönlicher Fokus | 3 % | **93 %** | Freiwilliger Standort, Themen, Quellenmanager, Import/Export, Darstellung. Eigene RSS-Abos bleiben Ausbauziel. |

Summe Gewicht × Stand / 100 = **48,28 %**. [Maschinenlesbarer Stand](PROGRESS.json).

## In diesem Ausbau abgeschlossen

- [x] Lokale, komprimierte KI-Architekturillustrationen für globalen und deutschen Fokus; andere vorhandene Länderillustrationen bleiben SVG.
- [x] Kartenzoom 100–800 %, Zurücksetzen, Tastatur und ausdrücklich aktivierbares Verschieben.
- [x] Weitere Meldungen werden angehängt; bisherige Knoten, offene Details, Leseposition und Fokusführung sind geprüft.
- [x] Scrollsprung im ersten Bedienlauf gefunden und behoben.
- [x] Quellenindex und gefilterte Meldungen pro Renderdurchlauf wiederverwendet.
- [x] Themenregeln einmal normalisiert; Ergebnisse pro Meldung und Titel zwischengespeichert. Geänderte Titel werden neu klassifiziert und zurückgegebene Arrays sind unabhängig.
- [x] Größere mobile Such-/Profilflächen und natürlich hohe Dashboard-Karten.
- [x] 16 JavaScript-Suiten, 59 Python-Prüfungen und identische Themenklassifikation aller 1.097 Snapshot-Schlagzeilen.
- [x] Vier-Breiten-Bedienprüfung bei 4× CPU-Drosselung; bestehende Ansichts-, Themen-/Kontrast-, Wahl-/Atlas- und Smoke-Prüfungen.
- [x] Android-Build, Signaturkontinuität seit 0.1.18 und veröffentlichte APK anhand von fünf Release-Dateien und 85 eingebetteten Datei-Hashes verifiziert.
- [x] 30 aktuelle echte Galerieaufnahmen.

## Gemessene Leistung

Der synchrone Aufbau des Newsrooms im Vier-Breiten-Chromium-Test sank von **16,98–17,15 s auf 1,15–1,73 s bei 4× CPU-Drosselung**. Das sind Messungen einer bestimmten Browser-/Runner-Konfiguration, keine Samsung-, FPS- oder allgemeinen Startzeitgarantien. [Messwerte und Grenzen](PERFORMANCE.md).

## Gezählt: Datenabdeckung

| Bestand | Erfasst |
| --- | ---: |
| Staaten im Auswahlkatalog | 195/195 |
| Nationale aktivierte RSS-Quellländer | 9/195 · 4,6 % |
| Katalogquellen / aktiviert | 61 / 45 |
| Regierungsquellenstaaten | 42/195 |
| Parteien-Namenskandidaten | 134 in 7 Staaten |
| Amtliche Wahlimporte | 1 in 1 Staat |
| Bundestagswahl 2025: Bund/Länder/Wahlkreise | 316/316 dieses Imports |
| Deutsche Länder im manuellen Register | 16/16 |
| Amtliche Mitteilungen | 7 Einzelbelege |

Es wurden in 0.1.24 keine weiteren Länderbestände ergänzt. Der ausgelieferte Offline-Snapshot enthält 1.097 Schlagzeilen; sein Prüfzeitpunkt ist 14.11.2026, 10:11 UTC. Darin sind 43 von 45 aktivierten Feeds erfolgreich, zwei fehlgeschlagen. Das ist ein technischer Snapshot und keine dauerhafte Verfügbarkeitsgarantie; Quellenländer sind keine Ereignisorte.

## Offen

Weltweite aktuelle Parteien-/Kabinettbestände, weitere amtliche Wahlen/Kalender, Live-Auszählung, Gemeinde-/Wahlkreisgrenzen und OSM, flächendeckende Kommunaldaten, eigene RSS-Abos, vollständige Übersetzung, Produktionssignierung und physische Samsung-/Screenreader-Abnahme. Volle Übereinstimmung mit allen zehn Vorlagen ist ebenfalls noch nicht erreicht.


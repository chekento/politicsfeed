# PoliticsFeed · 0.1.24 in Prüfung

Umgesetzt: erste realistischere KI-Architekturillustrationen, Kartenzoom und explizites Verschieben, inkrementelles Nachladen ohne vollständigen Neuaufbau, Filter-/Quellenindex pro Renderdurchlauf und größere mobile Such-/Profilflächen.

- [x] 16 JavaScript-Suiten und 59 Python-Prüfungen lokal bestanden.
- [ ] Neue Vier-Breiten-Browserprüfung, bestehende Darstellungs-/Kontrast-/Wahl-/Smoke-Prüfungen.
- [ ] Android-Build, Signaturkontinuität und APK-Prüfsummen.
- [ ] Physische Samsung-Abnahme und vollständige Screenreader-Abnahme.

Die bisherige bestätigte Gesamtschätzung beträgt 47,3 %; die neue Schätzung folgt nach erfolgreicher Abnahme. Es wurden in diesem Ausbau keine zusätzlichen Länderbestände behauptet. Die vollständige To-do-Liste und die zuletzt verifizierte Veröffentlichung stehen nachfolgend.

---

# PoliticsFeed · detaillierter Stand 0.1.23

**Status: 0.1.23 veröffentlicht; Kandidat und Hauptzweig vollständig geprüft, APK verifiziert und zum Testen bereitgestellt.** [Auslieferungsnachweis](releases/v0.1.23-alpha.md).

**Gesamtschätzung der vollständigen Produktvision: 47.3 %, gerundet 47 %. Nähe zu den zehn Gestaltungsvorlagen: ca. 73 %.** Dies sind begründete Planungsschätzungen, keine gemessene Code-, Zeit- oder Testabdeckung. Datenbestände werden separat gezählt.

## Gewichteter Funktionsumfang

| Ziel | Gewicht | Umsetzung, geschätzt | Vorhanden / verbleibend |
| --- | ---: | ---: | --- |
| Nachrichten und weltweite Quellen | 20 % | **40 %** | 61 Katalogeinträge / 45 aktiviert, nationale Feeds in 9 Staaten. Weltweite Vollständigkeit und eigene RSS-Abos fehlen. |
| Interaktive Karten | 15 % | **50 %** | Welt-/Bundesländerkarte, Länderbrief, neue Wahlvorschlagskarte und sortierbare Landeswerte. Präzise Kreis-/Gemeindelayer fehlen. |
| Deutschland bis zur Kommune | 12 % | **15 %** | Alle 16 Länder auswählbar; ein Kreis und eine Gemeinde im Pilotregister. Kein flächendeckendes kommunales Register. |
| Weltweites Wahlzentrum | 12 % | **35 %** | Eine amtliche Wahl mit 316 Gebieten, beiden Stimmenarten und Vergleichen. Weitere Länder, Wahlen, Kalender, Sitze und Live-Ergebnisse fehlen. |
| Parteien und Regierungsverzeichnisse | 10 % | **35 %** | Suchbare Quellen-/Namensregister. Weltweite aktuelle Parteienstatus und vollständige Kabinette fehlen. |
| Responsive App und Bedienung | 8 % | **86 %** | Kompaktere mobile Übersicht und Newsroom; Endgerätetest und vollständiger Zugänglichkeitsaudit offen. |
| Diagramme und Datenauswertung | 6 % | **88 %** | Reale RSS-/Wahlwerte, Quellenhistorie und neue Landesvergleiche; weitere politische Zeitreihen fehlen. |
| Betrieb und Quellenfreigaben | 8 % | **25 %** | Technische Datenschutzgrundlage vorhanden; Produktionsbetrieb und vollständige betreiber-/quellenbezogene Freigaben fehlen. |
| Qualitätssicherung | 4 % | **85 %** | Unit-, Paket-, Browser- und Kontrastprüfungen; vollständige Hardware-/Screenreader-/Performanceabnahme offen. |
| Versionierung und Veröffentlichung | 2 % | **97 %** | Nachvollziehbare Commits, Releases, Signaturkontinuität und Prüfsummen. Dauerhafte Produktionssignierung offen. |
| Einstellungen und persönlicher Fokus | 3 % | **93 %** | Freiwilliger Standort, Themen, Quellenmanager, Import/Export, Darstellung. Eigene RSS-Abos bleiben Ausbauziel. |

Berechnung: Summe Gewicht × Umsetzungsstand / 100 = 47.29 %. [Maschinenlesbare Daten](PROGRESS.json).

## Fortschritt dieses Ausbaus

| Teilziel | 0.1.22 | 0.1.23 | Begründung |
| --- | ---: | ---: | --- |
| Nachrichten und Quellen | 30 % | **40 %** | Neun abgerufene Feeds für acht zusätzliche Staaten; besser aufbereitete Meldungskarten |
| Responsive Bedienung | 83 % | **86 %** | Vier Kennzahlen pro Reihe und zwei Übersichtsspalten; Meldungen vor Analyseblöcken |
| Gestaltungsnähe | 68 % | **73 %** | Kompaktere Referenzstruktur, Kachelillustrationen, Herkunft und Themenchips |
| Gesamtumfang | ca. 45 % | **ca. 47 %** | Gewichtete Produktvision; globale Datenlücken bleiben berücksichtigt |

## Gezählt: tatsächliche Datenabdeckung

| Bestand | Erfasst | Anteil am Umfang |
| --- | ---: | ---: |
| Staaten im Auswahlkatalog | 195/195 | 100 % |
| Staaten mit nationalen aktivierten RSS-Feeds | **9/195** (vorher 1) | **4,6 %** |
| Katalogquellen / aktiviert | **61 / 45** (vorher 52 / 36) | Kein definierter vollständiger Weltbestand |
| Regierungsquellen-Staaten | 42/195 | 21,5 % |
| Staaten mit Parteien-Namenskandidaten | 7/195 · 134 Namen | 3,6 % |
| Staaten mit amtlichem Wahlimport | 1/195 | 0,5 % |
| Bundestagswahl 2025: Bund/Länder/Wahlkreise | 316/316 | **100 % dieses Imports** |
| Deutsche Länder im manuellen Register | 16/16 | **100 % dieser Auswahlebene** |

Die neun neuen Feeds kamen beim vollständigen Abruf alle durch. Beim letzten erneuten Abruf: 45/45 erfolgreich; 1.092 frisch abgerufene Titel und kein veralteter Cache. Ein vorheriger Lauf erreichte 44/45. Zeitpunkt und Quellenbelege: [SOURCE-EXPANSION.md](SOURCE-EXPANSION.md). Das sind Snapshotwerte, keine dauerhafte Verfügbarkeitsgarantie. Die Quellenländer sind keine Ereignisorte.

## Abgeschlossene Teilpakete und Abnahme

- [x] Neun zusätzliche Feeds integriert und tatsächlich abgerufen.
- [x] Protokollrelative amtliche Links sicher aufgelöst; neue Sicherheitsregression bestanden.
- [x] Newsroom mit Quellenstatus, Herkunftsillustrationen und Themenchips.
- [x] Kompaktere Dashboard- und mobile Meldungsdarstellung implementiert.
- [x] Alle 16 JS-Suiten, 59 Python-Tests und Offline-Paketierung lokal bestanden.
- [x] Drei Bildschirmbreiten, Kontrast-/Interaktionsprüfungen und Sichtprüfung.
- [x] Android-Build und Veröffentlichung mit Signaturkontinuität.
- [x] Veröffentlichte APK, Quellcommit und Prüfsummen verifiziert.
- [x] Installierbare APK bereitgestellt.

Die in 0.1.22 aufgetretene sporadische Smoke-Test-Regression beim schnellen Ändern des Dashboard-Lands ist behoben. Für 0.1.23 bestehen sämtliche Kandidaten- und Hauptzweigprüfungen einschließlich umfassendem Smoke-Test, Kontrastprüfung, Wahlarchiv und Android-Build. Die 30 echten Galerieaufnahmen wurden aus dem erfolgreichen Hauptzweiglauf aktualisiert. Physische Samsung-Abnahme ist weiterhin nicht erfolgt.

## Weiter offen

Weltweite heutige Parteien-/Kabinettbestände, weitere amtliche Wahlen/Kalender, echte Live-Auszählung, präzise Gemeinde-/Wahlkreisgrenzen und OSM, flächendeckende Kommunaldaten, eigene RSS-Abos, vollständige Übersetzung, Produktionssignierung, optionaler öffentlicher Snapshot-Endpunkt und physische Samsung-/Screenreader-/Performanceabnahme. Diese Ziele bleiben durch abgeschlossene Teilpakete unberührt.

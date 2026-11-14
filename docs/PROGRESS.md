# PoliticsFeed · detaillierter Stand 0.1.22

**Status: Kandidat, Abschlussprüfungen und Veröffentlichung noch offen.**

**Gesamtschätzung der vollständigen Produktvision: rund 45 %. Gestaltungsnähe zu den zehn Referenzen: ca. 68 %.** Die Werte bewerten unterschiedliche Ziele. Alle Angaben zur Umsetzung sind begründete Planungsschätzungen, keine gemessenen Code-, Zeit- oder Testabdeckungsquoten. Gezählt werden die Datensätze separat.

## Gewichteter Funktionsumfang

| Ziel | Gewicht | Umsetzung, geschätzt | Vorhanden / verbleibend |
| --- | ---: | ---: | --- |
| Nachrichten und weltweite Quellen | 20 % | **30 %** | 52 Katalogeinträge; nationale Quellenabdeckung noch sehr begrenzt. |
| Interaktive Karten | 15 % | **50 %** | Welt-/Bundesländerkarte, Länderbrief, neue Wahlvorschlagskarte und sortierbare Landeswerte. Präzise Kreis-/Gemeindelayer fehlen. |
| Deutschland bis zur Kommune | 12 % | **15 %** | Alle 16 Länder auswählbar; ein Kreis und eine Gemeinde im Pilotregister. Kein flächendeckendes kommunales Register. |
| Weltweites Wahlzentrum | 12 % | **35 %** | Eine amtliche Wahl mit 316 Gebieten, beiden Stimmenarten und Vergleichen. Weitere Länder, Wahlen, Kalender, Sitze und Live-Ergebnisse fehlen. |
| Parteien und Regierungsverzeichnisse | 10 % | **35 %** | Suchbare Quellen-/Namensregister. Weltweite aktuelle Parteienstatus und vollständige Kabinette fehlen. |
| Responsive App und Bedienung | 8 % | **83 %** | Web/Android-Oberfläche und neue Hellmoduskorrekturen; aktueller Endgerätetest und vollständiger Zugänglichkeitsaudit offen. |
| Diagramme und Datenauswertung | 6 % | **88 %** | Reale RSS-/Wahlwerte, Quellenhistorie und neue Landesvergleiche; weitere politische Zeitreihen fehlen. |
| Betrieb und Quellenfreigaben | 8 % | **25 %** | Technische Datenschutzgrundlage vorhanden; Produktionsbetrieb und vollständige betreiber-/quellenbezogene Freigaben fehlen. |
| Qualitätssicherung | 4 % | **85 %** | Unit-, Paket-, Browser- und Kontrastprüfungen; vollständige Hardware-/Screenreader-/Performanceabnahme offen. |
| Versionierung und Veröffentlichung | 2 % | **97 %** | Nachvollziehbare Commits, Releases, Signaturkontinuität und Prüfsummen. Dauerhafte Produktionssignierung offen. |
| Einstellungen und persönlicher Fokus | 3 % | **93 %** | Freiwilliger Standort, Themen, Quellenmanager, Import/Export, Darstellung. Eigene RSS-Abos bleiben Ausbauziel. |

Berechnung: Summe aus Gewicht × Umsetzungsstand / 100 = 45.05 %, gerundet. Der Gewichtung liegt die komplette gewünschte weltweite App einschließlich deutscher Regionaltiefe zugrunde. [Maschinenlesbare Berechnung](PROGRESS.json).

## Veränderungen gegenüber dem zuletzt berichteten Stand

| Teilziel | 0.1.21 | 0.1.22, vor Endprüfung | Grund |
| --- | ---: | ---: | --- |
| Nähe zu den Designreferenzen | 65 % | **68 %** | Lesbarer Hellmodus, einheitliche Formular-/Kartenwerte und neue Datendarstellung |
| Interaktive Karten | 45 % | **50 %** | Wahlvorschlags-Anteile und geordneter Landesvergleich |
| Weltweites Wahlzentrum | 30 % | **35 %** | Zusätzliche Vergleichs- und Sortierfunktionen; keine neuen Länder behauptet |
| Responsive Oberfläche | 80 % | **83 %** | Konkrete Kontrastregressionen werden zusätzlich an drei Breiten geprüft |

## Gezählt: tatsächliche Datenabdeckung

| Datenbereich | Erfasst | Anteil am genannten Umfang | Bedeutung |
| --- | ---: | ---: | --- |
| Staaten im Auswahlkatalog | 195/195 | 100 % | Auswahlkatalog; kein Nachweis vollständiger Daten |
| Staaten mit institutionellen Regierungsquellen | 42/195 | 21.5 % | Quellen-Einstiege; keine vollständigen Kabinette |
| Staaten mit erfassten Parteiennamen | 7/195 | 3.6 % | 134 Namenskandidaten; kein vollständiger heutiger Parteienstatus |
| Staaten mit mindestens einem amtlichen Wahlimport | 1/195 | 0,5 % | Eine Wahl in Deutschland, keine vollständige Wahlhistorie Deutschlands |
| Bundestagswahl 2025: Gebiete | 316/316 | **100 %** | Bund 1/1, Länder 16/16, Wahlkreise 299/299 |
| Deutsche Bundesländer im manuellen Register | 16/16 | **100 %** | Auswählbare Länderebene mit Quellenbeleg |
| Staaten mit eigenen aktivierten nationalen RSS-Feeds | 1/195 | 0.5 % | Globale Feeds zählen nicht als nationale Länderabdeckung |

## Abgeschlossene Teilpakete und Grenzen

- Der Datenimport der Bundestagswahl 2025 einschließlich beider Stimmenarten, amtlicher Vergleichswerte, Quellen-/Lizenzangabe und rechnerischem Gebiets-/Parteienabgleich ist für die 316 Gebiete vollständig.
- Länder starten weiterhin ohne voreingestellten persönlichen Wohnort. Alle 16 deutschen Länder sind manuell auswählbar.
- Die Auswertung umfasst fehlende Werte ausdrücklich als unbekannt; kleine positive Anteile unter 0,01 % werden nicht als null angezeigt.
- 0.1.21 hat die Kandidaten- und Hauptzweigprüfungen sowie Veröffentlichung bestanden. Der zusätzliche Hellmodus-/Landesvergleichsausbau in 0.1.22 ist implementiert und lokal geprüft; Browser-/Android-Endprüfung läuft separat.
- Vollständige Welt-Datensätze, aktuelle Kabinette, Live-Auszählungen und physische Samsung-Abnahme bleiben offen.

## 0.1.22 Abnahme

- [x] Hellmoduskorrekturen an Formularen, Kennzahlen, Kartenköpfen und Dashboard.
- [x] Wahlvorschlagskarte, feste Legende, unbekannte Werte und drei Landes-Sortierungen.
- [x] Rechen-/Nullwert-/Präzisionsregressionen lokal bestanden; insgesamt 16 JS-Suiten und 58 Python-Tests.
- [ ] Drei Bildschirmbreiten: echte Kontrast-/Funktions-/Kartenprüfungen und Sichtprüfung.
- [ ] Android-Kandidatenbuild, Hauptzweigprüfung und Signaturkontinuität.
- [ ] Veröffentlichte APK und alle Dateien anhand ihrer Prüfsummen verifiziert.
- [ ] Installierbare APK bereitgestellt.

## Offen für die vollständige Produktvision

Weitere Länder/Wahlen und aktuelle politische Personen; eigene RSS-Abos; präzise Gemeinde-/Wahlkreisgrenzen und OSM; vollständige Übersetzung; Produktionssignierung und optionaler öffentlicher Snapshot-Endpunkt; Samsung-/Screenreader-/Performanceabnahme. Diese offenen Ziele werden durch abgeschlossene Teilpakete nicht automatisch zu 100 % erklärt.

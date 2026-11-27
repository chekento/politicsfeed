# Amtliche Wahlarchive in PoliticsFeed

| Wahl | Anzeige | Amtliche Quelle |
| --- | --- | --- |
| Deutschland, 23. Februar 2025 | Bund, 16 Länder und 299 Wahlkreise. Erst- und Zweitstimmen, Vergleich und Wahlbeteiligung. | [Die Bundeswahlleiterin](https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse.html) |
| Kanada, 28. April 2025 | National und nach 13 Provinzen und Territorien. Kandidatenstimmen nach politischer Zugehörigkeit, Sitzverteilung und Wahlbeteiligung. | [Elections Canada, Tabellen 3, 7 und 8](https://www.elections.ca/res/rep/off/ovrGE45/home.html) |
| Neuseeland, 14. Oktober 2023 | Nationale Parteistimmen, Stimmenanteile und Direkt- und Listensitze der veröffentlichten Ausgabe. | [Electoral Commission New Zealand](https://www.electionresults.govt.nz/electionresults_2023/index.html) |
| Neuseeland, 7. November 2026 | Nationales Ergebnis für 17 Parteien, 2.888.890 gültige Parteistimmen, 130 Sitze. | [Electoral Commission New Zealand](https://www.electionresults.govt.nz/electionresults_2026/) |

Kanada umfasst 19.641.663 gültige Stimmen und 343 Sitze. Die Quelle nennt eine nationale Wahlbeteiligung von 69,0 %. Die Stimmen- und Sitzsummen aller 13 Gebiete entsprechen dem nationalen Ergebnis. Sitzwerte der Provinzen summieren die von Elections Canada veröffentlichten Kategorien. Die nationalen Stimmen für Unabhängige und Kandidaten ohne Zugehörigkeit stehen in eigenen Zeilen.

Die Ausgabe 2023 enthält 2.851.211 gültige Parteistimmen und 122 Sitze. Die anschließende Nachwahl in Port Waikato gehört zu einer eigenen Veröffentlichung. Die App übernimmt die Bündniszeile Freedoms NZ mit Zahlen. Die Electoral Commission veröffentlichte die amtliche Ausgabe 2026 am 27. November 2026. Sie umfasst 71 Wahlkreissitze und 59 Listensitze. Die App berechnet Stimmenanteile aus den absoluten Stimmen, sodass Rundungsdifferenzen zur amtlichen Tabelle möglich sind. [Amtliche Veröffentlichungsmitteilung 2026](https://elections.nz/media-and-news/2026/2026-general-election-official-results)

Die App prüft Stimmen- und Sitzsummen, eindeutige Parteienzeilen, Datum und Quellenherkunft. Jede Ausgabe hat einen Wahltag und ein Abrufdatum. Die Quelldateien sind über ihre SHA-256-Prüfsummen dokumentiert. Die Ansicht funktioniert offline. Bei mehreren Ausgaben eines Landes öffnet sie standardmäßig die jüngste. Der Kalender verlinkt Länderwahltermine mit vorliegender, genau passender Archivausgabe. Länder mit fehlenden Daten zeigen eine Lücke.

Der Export `scripts/publish_live_catalogs.cjs` nimmt internationale Wahlausgaben in das Wahlpaket auf. Eine verbundene App übernimmt gültige Ausgaben und hält sie offline verfügbar. Sie weist einen Rückschritt des Prüfdatums oder das Entfernen bereits geladener Ausgaben zurück. Fehlt der gesamte Archivabschnitt in einem Paket eines älteren Servers, behält die App ihre vorhandenen Wahlausgaben.

Kanada verwendet aggregierte Kandidatenstimmen. Neuseeland verwendet Parteistimmen. Beide lassen sich in der jeweiligen Ausgabe nach Stimmen und Sitzen sortieren. Weitere Länder, neuseeländische Wahlkreisergebnisse und Live-Auszählungen stehen aus.

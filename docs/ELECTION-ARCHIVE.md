# Amtliches Wahlarchiv · Bundestagswahl 2025

PoliticsFeed 0.1.21 importiert das endgültige Ergebnis der Bundestagswahl vom **23. Februar 2025**: **1 Bundesgebiet, alle 16 Bundesländer und alle 299 Wahlkreise**. Die Daten sind ein datierter historischer Offline-Import, kein Live-Dienst und kein Nachweis heutiger Regierungs- oder Parteienbesetzungen.

## Herkunft und Abdeckung

- Herausgeber: **Die Bundeswahlleiterin**.
- [Offizielle Ergebnisübersicht](https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse.html).
- [Originaldatei kerg2.csv](https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/opendata/btw25/csv/kerg2.csv).
- Amtlicher Dateistand: **14.03.2025, 10:50 Uhr, Europe/Berlin**. Abruf: **13.11.2026**. Abrufdatum und amtlicher Datenstand sind verschiedene Angaben.
- © Die Bundeswahlleiterin, Wiesbaden 2025. **Datenlizenz Deutschland – Namensnennung – Version 2.0**, [Lizenztext](https://www.govdata.de/dl-de/by-2-0).
- Originaldatei SHA-256: `c68b097e37da16b13a21c0b21871a7e06b1fd8d6c32e01a415d434becf761288`.
- Import: `scripts/election_import.py`; lokaler Datensatz: `data/elections/btw2025.json`.

## Bedienung

Im Wahlzentrum zwischen **Amtliche Ergebnisse** und **Wahl-Nachrichten** wechseln. Das Wahlarchiv besitzt einen eigenen Länderfilter. Die Anzeige des verfügbaren deutschen Datensatzes im weltweiten Archiv legt weder Wohnort noch persönlichen Nachrichtenfokus fest.

**Ergebnisgebiet wählen** öffnet Bundesland-, Wahlkreis- und Suchauswahl. Die Wahlkreissuche durchsucht Nummern und Namen innerhalb des gewählten Bundeslands oder alle 299 Wahlkreise im Bundesgebiet. Auswahl und Suche verändern die Ergebniswerte nicht. Über die Gebietskette geht es zurück zu Land oder Bund.

**Erststimmen / Zweitstimmen** wechseln Stimmenart und Nenner. **Vorperiode vergleichen** zeigt die amtlichen Vergleichsbalken und Veränderungen in Prozentpunkten. CDU und CSU bleiben getrennte Listen. Die vollständige Datentabelle zeigt sämtliche im Gebiet enthaltenen Wahlvorschläge und Vergleichsgruppen. Sie lässt sich auf schmalen Displays innerhalb ihres eigenen Bereichs horizontal verschieben.

Die Karte zeigt **stimmenstärkste Liste** oder **Wahlbeteiligung** je Bundesland. Ein Bundesland lässt sich per Klick, Tastatur oder Dropdown wählen. Die ergänzende Textliste enthält alle 16 Landesergebnisse. Landesergebnisse der Bundestagswahl sind keine Landtagswahlergebnisse. Die Karte stellt keine Wahlkreisgrenzen und keine Sitzverteilung dar.

Jedes Gebiet verlinkt sein amtliches Originalergebnis. Quelle, Lizenz, Dateihash, Wahl- und Datenstand sowie die Vergleichsmethode bleiben erreichbar. Andere Länder zeigen eine explizite Erfassungslücke, keine Nullstimmen oder ersatzweise deutsche Ergebnisse.

## Berechnung und Prüfung

- Stimmenanteil = Stimmen des Wahlvorschlags / gültige Stimmen der entsprechenden Stimmenart × 100. Die Anzeige verwendet zwei Nachkommastellen, damit zum Beispiel 4,98 % nicht zu 5,0 % gerundet wird. Es wird keine Sitz- oder Sperrklauselentscheidung daraus abgeleitet.
- Wahlbeteiligung = Wählende / Wahlberechtigte × 100.
- Änderung = Anteil 2025 minus Anteil der amtlichen Vorperiode, in **Prozentpunkten**.
- Vorperiodenwerte stammen aus derselben amtlichen 2025-Datei. Sie sind auf deren Gebietsstand vergleichbar gemacht; kein gesonderter Import der ursprünglichen 2021-Wahlkreisgeometrie.
- Leere Quellwerte bleiben `null`. Ein fehlender Vorperiodenwert wird nicht als Null interpretiert und erhält keine erfundene Veränderung. Historisch vorhandene Vergleichsgruppen können 2025 ohne Wert sein.
- Import und Browsermodell prüfen: 316 eindeutige Gebiete, richtige Eltern, keine doppelten Wahlvorschläge, ganze nichtnegative Stimmenwerte, gültig + ungültig = Wählende, Wählende ≤ Berechtigte, Stimmen aller Gruppen = gültige Stimmen, Kindergebiete = Elterngebiet. Parteistimmen werden zusätzlich zwischen Gebietsebenen abgeglichen.
- Ein ungültiger Datensatz wird vollständig zurückgewiesen. Nachrichten und übrige App bleiben verfügbar.

Reproduzierbarer Import einer unveränderten lokalen Originaldatei:

```bash
python scripts/election_import.py /path/to/kerg2.csv --retrieved-on 2026-11-13
node tests/test_elections.cjs
python -m unittest tests/test_election_import.py
```

## Getrennte Karten und weitere Grenzen

Im **Atlas** zählen die deutschen Flächenfarben ausschließlich wörtliche Bundesland-Nennungen in RSS-Titeln. Im **Wahlarchiv** kommen die Flächenfarben aus amtlichen Wahlergebnissen. Legenden und Quellenbeschriftungen unterscheiden beide Modi. Die Natural-Earth-Flächen sind generalisiert und keine amtlich exakten Wahlkreisgeometrien.

Noch offen: weitere deutsche und internationale Wahlen, kommunale Wahlergebnisse, Kalender, Sitze/Wahlrechtsmodell, Umfragen, lizenzierte Prognosen und Live-Auszählung. Die vollständige Abdeckung dieser einen Wahl ist keine vollständige weltweite Wahlabdeckung.

## Erweiterung 0.1.22

**Anteil eines Wahlvorschlags** färbt die Landeskarte nach den tatsächlichen Landesanteilen des gewählten Namens. Die festen Klassen sind unter 5 %, 5–unter 15 %, 15–unter 30 % und ab 30 %. Grau bezeichnet einen fehlenden Stimmenwert, keinen Stimmenanteil von null. Die geöffnete Landesliste lässt sich nach Name, Anteil oder Beteiligung sortieren und nennt absolute Stimmen.

Positive Anteile unter 0,01 % erhalten die Anzeige `<0,01 %`; echte Nullen und unbekannte Werte bleiben unterscheidbar.

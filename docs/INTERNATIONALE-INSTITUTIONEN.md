# Internationale Institutionen und Europawahlen

In **Nachrichten → International** lässt sich eine Institution auswählen. Der Quellenhinweis neben jeder Schlagzeile zeigt, ob sie vom Herausgeber stammt oder die Institution im Titel erwähnt wird. Zu den RSS-Titeln kommen datierte Mitteilungen aus offiziellen Pressebereichen. Jeder Titel führt zur Quelle. In **Wahlen → International** bleibt die Auswahl beim Wechsel erhalten.

Die Ausgabe vom 22. November 2026 enthält 20 Institutionen, elf belegte Termine und 49 Pressemitteilungen. Zur Auswahl gehören das Europäische Parlament, die Vereinten Nationen, NATO und ihre eigenständige Parlamentarische Versammlung, Versammlungen von Europarat und OSZE, die IPU, G7, G20, G24, G77 und neun weitere regionale Parlamente beziehungsweise parlamentarische Zusammenschlüsse. Eine leere Ereignisliste zeigt eine Datenlücke in dieser Ausgabe an. Die Detailansicht verlinkt die jeweilige Institution. Gipfel, Sitzungen und Wahlen haben eigene Filter. Bei einer Wahl dokumentiert die Quelle, welches Gremium wen gewählt hat.

## Sitzverteilung nach Europawahl

Jede Wahlperiode von 1979–1984 bis 2024–2029 enthält die Sitzverteilung nach Fraktion bei der konstituierenden Sitzung und die Verteilung für jedes damals vertretene Land. Deutschland ist beispielsweise 2024 mit 96 Sitzen vertreten. Die heutigen EU-Mitglieder sind für ältere Wahlperioden kein geeigneter Vergleichsmaßstab. Der Länderfilter verwendet die Mitgliedschaft der gewählten Periode. Die Sitzsummen jeder nationalen Delegation und jeder Fraktion werden beim Import gegen die offiziellen Angaben abgeglichen. Spätere Mandats- und Fraktionswechsel gehören zu anderen Stichtagen. [Datenblätter des Europäischen Parlaments](https://results.elections.europa.eu/en/tools/download-datasheets/)

Für einen neuen Abruf ein leeres Cache-Verzeichnis und das tatsächliche Abrufdatum verwenden. Ein bereits befüllter Cache ermöglicht die Reproduktion einer früheren Ausgabe.

```sh
python scripts/import_european_elections.py --cache /tmp/politicsfeed-ep-20261122 --checked-on 2026-11-22 --output data/elections/european-parliament.json
```

## Presse, Termine und Auslieferung

Das Verzeichnis enthält die Herausgeberlinks, Suchbegriffe, zugeordneten RSS-Quellen sowie Termine mit einzeln belegten Zeiträumen. Für Presseübersichten der Parlamentarischen Versammlung der NATO und des Europarats gibt es einen separaten Importer. Er prüft Links und Datumsangaben und ersetzt nur die Mitteilungen des ausgewählten Herausgebers. Beispiel für eine gespeicherte HTML-Ausgabe vom 22. November 2026 mit installiertem Python-Paket `lxml`:

```sh
python scripts/import_institution_bulletins.py --body nato-pa --html nato-pa-news.html --edition 2026-11-22
```

Die übrigen amtlichen Einzelmitteilungen und Termine werden mit Quellenlink gepflegt. Ein Verzeichniseintrag bedeutet nicht, dass ein laufender RSS-Feed für die Institution vorhanden ist. Das Datum des Verzeichnisses steht in der Ansicht. Der laufende RSS-Abruf besitzt einen eigenen Zeitstempel und kennzeichnet ältere Cache-Titel.

Für Aktualisierungen ohne App-Update werden Institutionsverzeichnis, Europawahlergebnisse, nationaler Kalender und Parline-Berichte im bestehenden Wahlpaket ausgeliefert. Das Paket muss auf einem konfigurierten HTTPS-Datenserver bereitstehen. [Live-Datenpakete](LIVE-CATALOGS.md)

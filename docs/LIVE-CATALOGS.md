# Live-Daten für Nachrichten, Wahlen, Parteien, Regierungsquellen und Regionen

Mit Lab 0.1.36 erhalten Web und Android ein viertes Datenpaket für das deutsche Gebietsverzeichnis und die Kreisgrenzen. Die drei bisherigen Datenpakete sind weiterhin separat abrufbar. In den Einstellungen unter **Live-Datenverbindung** lässt sich ein HTTPS-Ordner verbinden und der regelmäßige Abgleich aktivieren. Bei sichtbarer App prüft der automatische Abgleich frühestens nach 30 Minuten erneut. Ein manueller Abruf ist jederzeit möglich. Die App zeigt pro Paket die zuletzt übernommene Ausgabe und den letzten Abrufstatus. Beim Lesen wird die Seite erst nach Klick auf „Neue Daten anzeigen“ oder beim nächsten Ansichtswechsel neu gerendert.

Der Server erhält die IP-Adresse und die Namen der angefragten Pakete. Suchbegriffe, Standort, Konten und Einstellungen werden nicht übertragen. Android ruft die fünf definierten JSON-Dateien unter dem bestätigten Serverpfad ab. Ein ungültiges, zu großes oder älteres Paket kann die zuletzt geprüfte Ausgabe nicht überschreiben. Die App behält einen Offline-Stand pro Paket. „Verbindung trennen“ entfernt Adresse, Abgleich und den heruntergeladenen Bestand und kehrt zu den lokalen Daten zurück.

## Daten auf einem vorhandenen HTTPS-Server bereitstellen

Die Pakete sind statische JSON-Dateien. Sie benötigen keine Datenbank und keinen Cloud-Anbieter. Das vorhandene Datenreview erfolgt vor der Veröffentlichung. Die folgenden Quelldateien können unabhängig vom Android-Build gepflegt werden.

| Paket | Versionierter Pfad unter dem Datenordner | Geprüfte Eingaben |
| --- | --- | --- |
| Wahlen | `v1/elections.json` | Kalender, Parline-Wahlberichte, Europawahlausgaben, Beteiligungs- und Mandatsreihen, nationale Listen, Wahlkampfmaterialien und internationale Institutionen aus `data/elections/` |
| Parteien | `v1/parties.json` | `data/parties.json` und neu berechnete `data/party-coverage.json` |
| Deutsche Regionen | `v1/regions.json` | `config/regions.json`, `data/geo/germany-districts.geojson` und die 16 Gemeindegeometrie-Dateien in `data/geo/germany-municipalities/` |
| Regierungen | `v1/governments.json` | `data/governments.json`, `data/government-events.json` und der optionale IPU-Kammerkatalog `data/legislatures.json` |
| Nachrichten | `v1/news.json` | Aktueller RSS-Snapshot, Quellenregister und separate Liste in `config/live-news-publication.json` |

Für Änderungen im Parteienregister zuerst `python3 scripts/party_catalog.py validate` und `python3 scripts/party_catalog.py report` ausführen. Der zweite Befehl erzeugt die Übersicht passend zum Register. Zum Export den vorhandenen Ausgabebaum mit seinen bisherigen Ausgaben beibehalten und einen neuen UTC-Veröffentlichungszeitpunkt angeben.

```sh
node scripts/publish_live_catalogs.cjs /srv/www/live-data "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"
```

Für eine einzelne Ausgabe am Ende `elections`, `parties`, `governments` oder `regions` ergänzen. Das Skript prüft zuerst die angeforderten Pakete und ersetzt jede Datei atomar. Identische Daten behalten ihr Datum. Der Export verweigert eine ältere Veröffentlichung eines veränderten Pakets. Ein neu eingetragenes Datum und eine spätere Publikationszeit sind getrennte Dinge. Für eine Korrektur eine neuere, redaktionell geprüfte Ausgabe veröffentlichen.

Der Export des Nachrichtenpakets erfolgt separat. Die Ausgabeliste enthält die vier zuletzt aufgenommenen amtlichen Feeds und die Reserve Bank of Australia. Die Datei übernimmt nur Titelmetadaten dieser Quellen zusammen mit Herkunft und Nutzungsbedingungen. Neue Quellen werden erst nach redaktioneller Prüfung in die Ausgabeliste aufgenommen.

```sh
python3 scripts/refresh.py &&
  node scripts/publish_live_catalogs.cjs /srv/www/live-data "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" news
```

Den Ordner `https://…/live-data/v1/` in der App verbinden. Dateien ohne Weiterleitungen und mit `Content-Type: application/json` ausliefern. Für die Web-App auf einer anderen Domain den entsprechenden Origin per CORS freigeben. Das Paket enthält ausschließlich freigegebene Daten und keine App-Dateien, Zugangsdaten oder Einstellungen. Backups des veröffentlichten Ordners erhalten die letzte gültige Ausgabe und deren Zeitstempel.

## Regelmäßiger Nachrichtenlauf auf Linux

Der Serverlauf verwendet ausschließlich aktive Quellen aus `config/live-news-publication.json`. Er führt Beschaffung, Prüfung und atomaren Export zusammen. Arbeitsdateien und das Protokoll des letzten Versuchs liegen im privaten Verzeichnis. Das öffentliche Verzeichnis enthält `v1/news.json`. Ein gleichzeitig gestarteter Lauf endet ohne erneuten Abruf. Bei einem Totalausfall meldet der Lauf einen Fehler und erhält die zuletzt veröffentlichte Ausgabe.

```sh
python3 scripts/run_live_news.py --state-dir /var/lib/politicsfeed --output /srv/www/live-data
node scripts/check_live_news.cjs /srv/www/live-data/v1/news.json 120
```

Die [Dienst- und Timer-Vorlagen](../deploy/systemd/) erwarten den Checkout in `/opt/politicsfeed`, das Dienstkonto `politicsfeed` und Schreibzugriff auf `/srv/www/live-data`. Der Timer startet den Lauf zweimal pro Stunde. Der Webserver liefert weiterhin nur das öffentliche Verzeichnis aus. Das Prüfkommando akzeptiert den lokalen Dateipfad oder den verbundenen HTTPS-Ordner und meldet Zeitstand, Quellen und Titelzahl. Es meldet einen Fehler bei fehlender Datei, fehlerhaftem Datenvertrag oder zu altem Quellenabruf. Das Zeitlimit von 120 Minuten kann der Betreiber anpassen.

Der Lauf wurde mit fünf tatsächlich abgerufenen Feeds und zusätzlich mit simuliertem Ausfall geprüft. Die Vorlagen sind für die Installation auf einem eigenen Server bereit. Ein produktiver Host und ein Alarmempfänger stehen aus.

## Schnittstelle für weitere Daten und App-Versionen

Der JSON-Umschlag enthält `schema: 1`, einen unveränderlichen Paketnamen, `published_at` als UTC-Zeitstempel und `payload`. Partei-ID, Wahldatum-ID und Institutions-ID bleiben bei Korrekturen stabil. Innerhalb eines Pakets wird eine vollständige geprüfte Ausgabe bereitgestellt. Änderungen am Parteienregister und an seiner Abdeckung werden als eine Ausgabe übernommen. Institutionen und zugehörige Chronik werden gemeinsam geprüft.

Kompatible Ergänzungen können unter `v1/` bleiben. Bei einem inkompatiblen Modell liefern Betreiber `v1/` und `v2/` parallel aus, solange ältere App-Versionen unterstützt werden. Ein Hostwechsel ist in den Einstellungen möglich. Die aktuelle Fassung begrenzt einen Download auf 512 KiB für Wahltermine, 8 MiB für Parteien, 1 MiB für Regierungen und 6 MiB für das gemeinsame Regionalpaket. Wenn ein Register diese Grenze erreicht, kann ein neuer Vertrag Länderpakete ausliefern und die alte Schnittstelle im Übergang erhalten.

Das Regionalpaket verbindet jede Kreisfläche über den amtlichen Schlüssel mit genau einem Kreis im Verzeichnis. Gebietsstand des Verzeichnisses und Stichtag der Grenzen werden einzeln auf Rückschritte geprüft. Ein fehlerhaftes Regionalpaket lässt die zuvor geladene Ausgabe weiterhin nutzbar. Betreiber älterer Datenserver können `regions.json` nachreichen. Bis dahin nutzt die App ihre mitgelieferten regionalen Daten.

Ab Lab 0.1.42 kann das Feld `municipalities` die Karten für alle 16 Bundesländer im gleichen Regionalpaket enthalten. Die App prüft vor der Übernahme jede Fläche und die vollständige Übereinstimmung der Gemeindeschlüssel mit dem Ortsverzeichnis. Alle 16 Dateien müssen denselben Stichtag, Abrufstand und Archiv-Hash angeben. Der Stichtag der Gemeindegrenzen kann unabhängig vom Kreisstand fortgeschrieben werden. Der Offline-Speicher behält die gesamte zuletzt gültige Ausgabe.

Ein bisheriger Server ohne das neue Feld kann weiterhin eine Regionalausgabe liefern. Hat die App bereits Gemeindegrenzen vom Server übernommen, prüft sie, ob diese weiterhin zu den Schlüsseln des neuen Verzeichnisses passen. Ändern sich die Schlüssel, sind passende Gemeindegrenzen im selben Paket erforderlich. Vor der ersten Live-Gemeindeausgabe dient die mitgelieferte Ebene weiterhin als Rückfallstufe. Stammen Daten aus verschiedenen Verzeichnisständen, zeigt die App nur die übereinstimmenden Flächen und weist auf fehlende Geometrien hin. [Import und Quelle](MAPS.md)

## Betriebsstand

Version 0.1.36 enthält die Abruflogik, den Exporter und Offline-Daten. Ein Produktionsendpunkt und die regelmäßige automatische Recherche neuer amtlicher Daten stehen aus. Betreiber können einen eigenen HTTPS-Ordner bereits jetzt verbinden. Der vorhandene RSS-Abruf läuft separat weiter. Amtliche Live-Auszählungen und Google-Übersetzung sind getrennte Vorhaben.

Im Entwicklungsstand nach 0.1.38 heißen die beiden Ergänzungen des Wahlpakets `europeSeries` und `campaign`. Liefert ein bisheriger Server einen neueren Kalender ohne diese Felder, bleiben die zuletzt gültigen Ergänzungen im lokalen Bestand. Nach einem Neustart wird auch diese Kombination wiederhergestellt. Explizit mitgelieferte ungültige Ergänzungen führen zur Ablehnung der Ausgabe.

Das Regierungsdatenpaket unterstützt das optionale Feld `legislatures`. Jede Kammer hat eine IPU-Kennung, Quellenlinks und einen Datenstand. Ein Server ohne Kammerkatalog kann das Register und die Chronik aktualisieren. Die App behält die zuletzt geprüften Kammerprofile auch beim Offline-Neustart.

Ab Lab 0.1.44 ergänzen die verbundenen Nachrichten den Newsroom. Die App prüft Herausgeber, Quelle, erlaubte Link-Domain und Abrufstand. Bei gemeinsam vorhandenen Quellen entscheidet der jüngere Abrufstand. Tritt ein Abruffehler auf, bleiben bereits vorhandene ältere Titel gekennzeichnet verfügbar. Die bisherige direkte Android-Aktualisierung und der Web-Abgleich am eigenen Host bleiben verfügbar. Ein Server ohne Nachrichtenpaket meldet für diese Datei HTTP 404 und kann die übrigen Pakete weiter bereitstellen. [Nachrichtenabgleich](SNAPSHOT-SYNC.md)

## Amtliche Termine gezielt nachpflegen

Der Wahlkalender enthält 25 Termine aus 13 Ländern. Die App filtert nach Land, Wahltyp und Zeitraum. Monatsauswahl und Textsuche nach Land, Region oder Wahlbehörde lassen sich damit kombinieren. Jeder Termin verlinkt seinen amtlichen Beleg und zeigt das Prüfdatum, wenn es erfasst wurde.

Ein redaktioneller Lauf kann 16 Termine auf zwölf amtlichen Webseiten prüfen. Er berücksichtigt Australien, Deutschland, Estland, Finnland, Kanada, die Niederlande, Norwegen, die Schweiz und das Vereinigte Königreich.

```sh
node scripts/refresh_election_calendar.cjs
node scripts/refresh_election_calendar.cjs --write
node tests/test_election_calendar_refresh.cjs
```

Der erste Aufruf zeigt die gefundenen Termine und vorgeschlagenen Änderungen. `--write` übernimmt eindeutig belegte Termine und deren Prüfdatum. Bei einer ausgefallenen oder mehrdeutigen Quelle bleibt der zugehörige Termin erhalten und der Lauf meldet einen Fehler. Ein neuer Wahljahrgang bleibt neben älteren Datensätzen erhalten. Zeitfenster ohne konkreten Wahltag übernimmt der Prüfer nicht. Das Datenpaket für verbundene Clients wird über den vorhandenen Live-Katalog veröffentlicht.

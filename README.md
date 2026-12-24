# ![PoliticsFeed – Nachrichten, Parlamente und Wahlen weltweit](docs/repository/titel.webp)

Mit PoliticsFeed kannst du politische Nachrichten bis zum ursprünglichen Herausgeber verfolgen, Wahlergebnisse vergleichen und nachsehen, welche Institution für ein Land zuständig ist. Die App läuft auf Android und im Browser.

**[PoliticsFeed-0.1.56-lab.apk](https://github.com/chekento/politicsfeed/releases/download/v0.1.56-lab/PoliticsFeed-0.1.56-lab.apk)** · [Lab 0.1.56 mit Prüfsumme](https://github.com/chekento/politicsfeed/releases/tag/v0.1.56-lab) · [Quellstand](https://github.com/chekento/politicsfeed/tree/v0.1.56-lab) · [Anleitung](https://github.com/chekento/politicsfeed/blob/v0.1.56-lab/docs/NEWSROOM-RELEASE-DESK.md)

**Privater Android-Test vom 24. Dezember 2026.** Melde dich mit einem GitHub-Konto an, das auf dieses Repository zugreifen kann. Öffne die heruntergeladene APK unter Android, um eine vorhandene Lab-Installation mit gleicher Signatur direkt zu aktualisieren. Im Menü oben rechts findest du die Versionsnummer und die manuelle Updateprüfung.

## Quellen für Deutschland

Öffne **Quellen für Deutschland** direkt unter der Länderleiste. Über **Feeds** findest du alle 16 Bundesländer und bundesweite Quellen. Tippe auf **Abrufen** an einer Karte oder lade mit der oberen Schaltfläche die aktiven Kanäle dieser Seite. Über den Stern legst du fest, welche Quellen der Schnellabruf bevorzugt. Auch die Ortssuche führt zu den Quellen des jeweiligen Bundeslands.

| Zugang | Umfang | Verwendung |
| --- | ---: | --- |
| RSS und Atom | 289 | 156 zusätzliche Kanäle für den direkten Privatabruf auf Android |
| Abstimmungen | 1 API | [abgeordnetenwatch.de](https://www.abgeordnetenwatch.de/api) unter CC0 |
| Portale | 587 | Medien, Behörden, Forschung, Parteien, Daten und Ratsinformationen |
| Foren und Beteiligung | 21 | Externe Debatten, Petitionen und Bürgerbeteiligung |
| Usenet | 14 | Verweise auf historische Diskussionsgruppen |

Die App liefert deutsche Presseüberschriften erst nach dem bestätigten Abruf auf deinem Gerät. Die Bedingungen des Anbieters gelten. Beim Abruf wird deine IP-Adresse sichtbar. Beiträge aus Foren und Usenet bleiben beim jeweiligen Dienst. Nicht jeder Verweis ist ein aktiver Nachrichtendienst.

<p>
  <a href="docs/repository/lab56-home.jpg"><img src="docs/repository/lab56-home.jpg" alt="Startseite mit Aktualisieren und Quellenwahl" width="226"></a>
  <a href="docs/repository/lab56-sources.jpg"><img src="docs/repository/lab56-sources.jpg" alt="Quellen nach Region und Bereich filtern" width="226"></a>
  <a href="docs/repository/lab56-forum.jpg"><img src="docs/repository/lab56-forum.jpg" alt="Diskussionen und Bürgerbeteiligung" width="226"></a>
</p>

Diese Ansichten stammen aus dem mobilen Chromium-Test. Die Ausgabe vom 24. Dezember 2026 enthält insgesamt 1.500 Titel aus 223 Quellen. Bei der Erstellung waren 227 von 235 zentral abgefragten Kanälen erreichbar. Die deutschen RSS- und Atom-Feeds werden gesondert auf dem Gerät abgerufen.

## Nachrichten aktualisieren

Tippe auf **Aktualisieren**. Auf Android fragt der Schnellabruf bis zu zwölf passende Quellen ab. Tippe auf den Pfeil neben der Schaltfläche oder ziehe die Überschrift am Seitenanfang nach unten, um die Auswahl zu sehen. Dort kannst du auch **Gesamten Katalog abrufen** wählen. Das kostet mehr Daten und Zeit. Der Browser prüft die aktuelle Ausgabe des Webservers.

**Neu im Feed** fasst die Titel zusammen, die in der vorigen Ausgabe noch fehlten. Wenn du gerade weiter unten liest, kannst du mit **Später** an deiner Stelle bleiben. Über das runde Symbol öffnest du die bereitliegende Ausgabe. Bei einem vollständigen Ausfall bleibt die bisherige Ausgabe verfügbar.

Auf der Startseite zeigt dir die Karte über der Schlagzeile, aus welchem Land die Quelle stammt. Tippe auf den Ländernamen, um die zugehörigen Meldungen auf der Karte zu öffnen.

Die [Paketprüfung](https://github.com/chekento/politicsfeed/actions/runs/51643114334) und der [Browsertest](https://github.com/chekento/politicsfeed/actions/runs/51643065096) sind auf GitHub dokumentiert. Das [Update von 0.1.55 auf 0.1.56](https://github.com/chekento/politicsfeed/actions/runs/51643114214) wurde im Android-15-Emulator getestet. Die [Alpha 0.1.25](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha) bleibt ein eigener Installationskanal. [Früherer Entwicklungszweig](https://github.com/chekento/politicsfeed/tree/development/election-archives-source-20261123)

## Weitere Ansichten vom 25. November 2026

<p>
  <a href="docs/repository/dashboard.webp"><img src="docs/repository/dashboard.webp" alt="Dashboard mit Nachrichtenquellen, Regierungsregister, Weltkarte und aktuellen Titeln" width="212"></a>
  <a href="docs/repository/europawahlen.webp"><img src="docs/repository/europawahlen.webp" alt="Europawahlen im Vergleich mit der Wahlbeteiligung Deutschlands und der EU seit 1979" width="195"></a>
  <a href="docs/repository/kammern.webp"><img src="docs/repository/kammern.webp" alt="Kammerprofil für Deutschland mit Bundestag, Bundesrat, Mitgliederzahlen und Quellenlinks" width="195"></a>
</p>

Vom **Dashboard** gelangst du in den Newsroom oder zur Karte. Im **Wahlzentrum** kannst du beispielsweise die deutsche Wahlbeteiligung mit dem EU-Wert desselben Jahres vergleichen. Ein nationaler Wahlbericht führt weiter zu den **Parlamentskammern** und zu den Regierungsquellen des gewählten Landes. Alle drei Ansichten lassen sich per Klick vergrößern.

## Themen und Datenabdeckung

| Bereich | Was du im Entwicklungsstand findest |
| --- | --- |
| Nachrichten | Suche nach Land, Quelle und Stichwort. Jeder Titel führt zum Herausgeber. Der Abruf vom 25. November lieferte 1.309 Titel aus 59 von 61 aktiven Feeds. 15 weitere Titel sind als ältere Cache-Einträge gekennzeichnet. |
| Parlamente und Regierungen | Amtliche Institutionsquellen in 195 Projektländern, dazu 278 Kammern in 193 Ländern. Bei Mitgliederzahlen stehen Quelle und Datenstand. Die Bezeichnung der Behörde zeigt, ob ein Link etwa zum Kabinett, zum Präsidialamt oder zu einem Ministerium führt. |
| Wahlen und Parteien | Zehn Europawahlen seit 1979, nationale Parlamentswahlberichte für 193 Länder und 1.672 quellenbelegte Einträge im Parteienkatalog aus 149 Ländern. Historische Wahlbezeichnungen bleiben als solche erkennbar. |
| Internationale Institutionen | 20 Profile in Nachrichten und Wahlzentrum, darunter EU-Parlament, UNO, NATO, G7, G20, G24 und G77. Wahlen, Sitzungen und Gipfel lassen sich getrennt auswählen. |
| Weltatlas | Alle 195 Projektländer besitzen eine Kartenfläche. Ein Detailzoom macht auch kleine Staaten wie Malta oder den Vatikan sichtbar. |
| Deutschland vor Ort | Vom Bundesland über den Kreis bis zur Gemeinde. Das Verzeichnis umfasst 16 Länder, 401 Kreise und 10.747 Gemeinden. Die Region lässt sich manuell wählen. |

Die mitgelieferten Register und Wahlarchive lassen sich offline lesen. Über einen verbundenen Datenserver kann die App neuere Datenpakete übernehmen. Zur Veröffentlichungsreife gehören noch der produktive Datenserver, die Quellenfreigaben und die Prüfung auf einem physischen Android-Gerät. [Fortschritt aller 92 Teilziele](https://github.com/chekento/politicsfeed/blob/development/election-archives-source-20261123/docs/PROGRESS-DETAIL.md) · [Datenherkunft der Kammerprofile](https://github.com/chekento/politicsfeed/blob/113366ba63a6c4aed7ab2b1d7c287089d64013b7/docs/PARLINE.md)

## Entwicklungsstand lokal öffnen

In einem Klon des Repositorys den Entwicklungszweig wählen und den Webserver im Projektordner starten.

```sh
git switch development/election-archives-source-20261123
python3 -m http.server 8000 --bind 127.0.0.1
```

Eine eigenständige Projektseite mit Galerie, bedienbarem Weltatlas, Quellenverzeichnis und Fortschrittsliste lässt sich mit Python und Pandoc exportieren. Der Befehl lautet `python3 scripts/export_project_page.py PoliticsFeed-Projektseite.html`. Die HTML-Datei lässt sich anschließend ohne Webserver öffnen.

Im Browser [127.0.0.1:8000](http://127.0.0.1:8000/) öffnen. Der erste Start verwendet die mitgelieferten Daten.

[Alle Releases](https://github.com/chekento/politicsfeed/releases) · [Änderungen im Entwicklungszweig](https://github.com/chekento/politicsfeed/blob/development/election-archives-source-20261123/CHANGELOG.md) · [Commitverlauf auf main](https://github.com/chekento/politicsfeed/commits/main/) · [Frühere Projektübersicht](https://github.com/chekento/politicsfeed/blob/113366ba63a6c4aed7ab2b1d7c287089d64013b7/README.md)

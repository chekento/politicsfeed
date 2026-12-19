# ![PoliticsFeed – Nachrichten, Parlamente und Wahlen weltweit](docs/repository/titel.webp)

Mit PoliticsFeed kannst du politische Nachrichten bis zum ursprünglichen Herausgeber verfolgen, Wahlergebnisse vergleichen und nachsehen, welche Institution für ein Land zuständig ist. Die App läuft auf Android und im Browser.

**[PoliticsFeed-0.1.52-lab.apk](https://github.com/chekento/politicsfeed/releases/download/v0.1.52-lab/PoliticsFeed-0.1.52-lab.apk)** · [Lab 0.1.52 mit Prüfsumme](https://github.com/chekento/politicsfeed/releases/tag/v0.1.52-lab) · [Quellstand](https://github.com/chekento/politicsfeed/tree/v0.1.52-lab) · [Anleitung](https://github.com/chekento/politicsfeed/blob/v0.1.52-lab/docs/NEWSROOM-RELEASE-DESK.md)

**Privater Android-Test vom 19. Dezember 2026.** Melde dich mit einem GitHub-Konto an, das auf dieses Repository zugreifen kann. Öffne die heruntergeladene APK unter Android, um eine vorhandene Lab-Installation mit gleicher Signatur direkt zu aktualisieren. Im Menü oben rechts findest du die Versionsnummer und die manuelle Updateprüfung.

Auf der **Startseite** kannst du durch die Titel wischen und ein Quellenland wählen. Im **Newsroom** findest du die erweiterten Optionen unter **Ansicht**. Über **Meine Suchen** merkst du dir bis zu acht Suchanfragen für die Sitzung.

Im **Ländervergleich** kannst du acht Themen oder eigene Suchbegriffe für Deutschland, die USA, Großbritannien, Australien und Kanada prüfen. Tippe auf eine Zeile, um die Titel zu öffnen. Die Anteile beziehen sich auf die gespeicherten Meldungen nach Quellenland.

<p>
  <img src="docs/repository/lab52-home.jpg" alt="Startseite mit blätterbaren Schlagzeilen" width="226">
  <img src="docs/repository/lab52-desk.jpg" alt="Newsroom mit Länderwahl und Artikelaktionen" width="226">
  <img src="docs/repository/lab52-compare.jpg" alt="Wirtschaft und Haushalt in den fünf Quellenländern" width="226">
</p>

Lab 0.1.52 im mobilen Chromium-Test. Die APK enthält 1.500 Titel vom 18. Dezember aus 277 Feeds. 291 Feeds sind aktiviert, davon 52 neu. Über **Feeds abrufen** aktualisierst du die Meldungen. Das Update von 0.1.51 wurde [im Android-15-Emulator geprüft](https://github.com/chekento/politicsfeed/actions/runs/50355375960). Die [Alpha 0.1.25](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha) bleibt ein eigener Installationskanal. [Früherer Entwicklungszweig](https://github.com/chekento/politicsfeed/tree/development/election-archives-source-20261123)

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

# ![PoliticsFeed – Nachrichten, Parlamente und Wahlen weltweit](docs/repository/titel.webp)

PoliticsFeed verbindet Nachrichten und Originalquellen mit Karten, Wahlstatistiken und Parlamentsdaten. Die App läuft auf Android und im Browser.

**[Lab 0.1.50 · Deutschlandatlas und Installation](docs/DE-ATLAS.md)** · [Änderungen](CHANGELOG.md) · [Frühere Alpha 0.1.25](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha)

Das private Lab-Update führt vom Dashboard direkt zur Gemeindesuche. Öffnen Sie **Deutschlandatlas**, geben Sie einen Namen, einen Gebietsschlüssel oder die PLZ des Verwaltungssitzes ein und wählen Sie ein Gebiet aus. Unter **Landeswahlen** können Sie zwei Bundesländer vergleichen und Sitze ausgewählter Parteien addieren.

Im Newsroom wechseln Sie direkt zwischen Deutschland, den USA, Großbritannien, Australien und Kanada. **Politikfokus** nutzt Themenbegriffe und politische Fachfeeds. Über der Überschrift öffnen Sie den Originalbeitrag, kopieren den Link, filtern nach Quelle, vergleichen ähnliche Titel oder merken den Beitrag für die laufende Sitzung. Teilen ist verfügbar, wenn die Plattform es unterstützt.

Unter **Einstellungen → App-Updates** prüfen Sie den Versionsstand. Bei einem privaten Repository können Sie die Releases im angemeldeten Browser aufrufen und einen Link oder eine Versionsnummer lokal vergleichen. [Funktionsumfang und Grenzen](docs/NEWSROOM-RELEASE-DESK.md)

## Ein Blick in die App

<p>
  <a href="docs/repository/lab-dashboard.png"><img src="docs/repository/lab-dashboard.png" alt="Start mit Weltkarte, Nachrichtenarchiv und Deutschlandatlas" width="247"></a>
  <a href="docs/repository/lab-atlas.png"><img src="docs/repository/lab-atlas.png" alt="Bevölkerungsdichte der deutschen Kreise mit Detailanzeige für Nordfriesland" width="247"></a>
  <a href="docs/repository/lab-vergleich.png"><img src="docs/repository/lab-vergleich.png" alt="Wahlbeteiligung bei den letzten Landeswahlen in Hamburg und Hessen" width="247"></a>
</p>

Diese Aufnahmen zeigen das Dashboard und den Atlas aus Lab 0.1.49 im mobilen Chromium-Test mit 390 Pixeln Breite. Die Android-Funktionen wurden im Browser simuliert.

Lab 0.1.50 ist ein privater Android-Teststand. Der Prüfnachweis gehört zur jeweiligen APK. Bitte verwenden Sie für ein Update denselben Lab-Kanal.

## Themen und Datenabdeckung

| Bereich | Was du im Entwicklungsstand findest |
| --- | --- |
| Nachrichten | Suche nach Land, Quelle, Stichwort und frei wählbarem Veröffentlichungsdatum. Jeder Titel führt zum Herausgeber. 202 Feeds sind aktiviert, davon 108 für Deutschland. Beim Abruf am 17.12.2026 lieferten 188 Feeds insgesamt 1.500 gespeicherte Titel. Unter Android aktualisiert **Feeds abrufen** die Meldungen nach Bestätigung. |
| Parlamente und Regierungen | Amtliche Institutionsquellen in 195 Projektländern, dazu 278 Kammern in 193 Ländern. Bei Mitgliederzahlen stehen Quelle und Datenstand. Die Bezeichnung der Behörde zeigt, ob ein Link etwa zum Kabinett, zum Präsidialamt oder zu einem Ministerium führt. |
| Wahlen und Parteien | Zehn Europawahlen seit 1979, nationale Parlamentswahlberichte für 193 Länder und 1.672 quellenbelegte Einträge im Parteienkatalog aus 149 Ländern. Der Wahlkalender umfasst 25 belegte Termine in 13 Ländern. Historische Wahlbezeichnungen bleiben als solche erkennbar. |
| Internationale Institutionen | 20 Profile in Nachrichten und Wahlzentrum, darunter EU-Parlament, UNO, NATO, G7, G20, G24 und G77. Wahlen, Sitzungen und Gipfel lassen sich getrennt auswählen. |
| Weltatlas | Alle 195 Projektländer besitzen eine Kartenfläche. Ein Detailzoom macht auch kleine Staaten wie Malta oder den Vatikan sichtbar. |
| Deutschland vor Ort | Vom Bundesland über den Kreis bis zur Gemeinde. Das Verzeichnis umfasst 16 Länder, 401 Kreise und 10.747 Gemeinden. Die Region lässt sich manuell wählen. |

Die mitgelieferten Register und Wahlarchive lassen sich offline lesen. Über einen verbundenen Datenserver kann die App neuere Datenpakete übernehmen. Zur Veröffentlichungsreife gehören noch der produktive Datenserver, die Quellenfreigaben und die Prüfung auf einem physischen Android-Gerät. [Fortschritt aller 92 Teilziele](https://github.com/chekento/politicsfeed/blob/prep/live-data-motion-20261125/docs/PROGRESS-DETAIL.md) · [Datenherkunft der Kammerprofile](https://github.com/chekento/politicsfeed/blob/113366ba63a6c4aed7ab2b1d7c287089d64013b7/docs/PARLINE.md)

## Entwicklungsstand lokal öffnen

In einem Klon des Repositorys den Entwicklungszweig wählen und den Webserver im Projektordner starten.

```sh
git switch prep/live-data-motion-20261125
python3 -m http.server 8000 --bind 127.0.0.1
```

Eine eigenständige Projektseite mit Galerie, bedienbarem Weltatlas, Quellenverzeichnis und Fortschrittsliste lässt sich mit Python und Pandoc exportieren. Der Befehl lautet `python3 scripts/export_project_page.py PoliticsFeed-Projektseite.html`. Die HTML-Datei lässt sich anschließend ohne Webserver öffnen.

Im Browser [127.0.0.1:8000](http://127.0.0.1:8000/) öffnen. Der erste Start verwendet die mitgelieferten Daten.

[Alle Releases](https://github.com/chekento/politicsfeed/releases) · [Änderungen im Entwicklungszweig](https://github.com/chekento/politicsfeed/blob/prep/live-data-motion-20261125/CHANGELOG.md) · [Commitverlauf auf main](https://github.com/chekento/politicsfeed/commits/main/) · [Frühere Projektübersicht](https://github.com/chekento/politicsfeed/blob/113366ba63a6c4aed7ab2b1d7c287089d64013b7/README.md)

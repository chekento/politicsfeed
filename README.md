# ![PoliticsFeed – Nachrichten, Parlamente und Wahlen weltweit](docs/repository/titel.webp)

Mit PoliticsFeed kannst du politische Nachrichten bis zum ursprünglichen Herausgeber verfolgen, Wahlergebnisse vergleichen und nachsehen, welche Institution für ein Land zuständig ist. Die App läuft auf Android und im Browser.

**[Android-APK herunterladen · Alpha 0.1.25](https://github.com/chekento/politicsfeed/releases/download/v0.1.25-alpha/PoliticsFeed-0.1.25-alpha-debug.apk)** · [Prüfsummen und Release-Dateien](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha) · [Entwicklungszweig öffnen](https://github.com/chekento/politicsfeed/tree/prep/live-data-motion-20261125)

Für den APK-Download brauchst du Zugriff auf dieses private Repository. Die zuletzt separat gebaute Testversion ist **Lab 0.1.44**. Nationale Nachrichtenquellen sind für 22 Länder aktiv. Ein verbundener Datenserver kann neue Quellen und Nachrichten liefern. Unter **Karte → Hyperlokal** lassen sich deutschlandweit Gemeindegrenzen auswählen und aktualisieren. Die Bilder zeigen den Stand vom 25. November 2026.

## Ein Blick in die App

<p>
  <a href="docs/repository/dashboard.webp"><img src="docs/repository/dashboard.webp" alt="Dashboard mit Nachrichtenquellen, Regierungsregister, Weltkarte und aktuellen Titeln" width="212"></a>
  <a href="docs/repository/europawahlen.webp"><img src="docs/repository/europawahlen.webp" alt="Europawahlen im Vergleich mit der Wahlbeteiligung Deutschlands und der EU seit 1979" width="195"></a>
  <a href="docs/repository/kammern.webp"><img src="docs/repository/kammern.webp" alt="Kammerprofil für Deutschland mit Bundestag, Bundesrat, Mitgliederzahlen und Quellenlinks" width="195"></a>
</p>

Vom **Dashboard** gelangst du in den Newsroom oder zur Karte. Im **Wahlzentrum** kannst du beispielsweise die deutsche Wahlbeteiligung mit dem EU-Wert desselben Jahres vergleichen. Ein nationaler Wahlbericht führt weiter zu den **Parlamentskammern** und zu den Regierungsquellen des gewählten Landes. Alle drei Ansichten lassen sich per Klick vergrößern.

## Themen und Datenabdeckung

| Bereich | Was du im Entwicklungsstand findest |
| --- | --- |
| Nachrichten | Suche nach Land, Quelle, Stichwort und frei wählbarem Veröffentlichungsdatum. Jeder Titel führt zum Herausgeber. Der jüngste Abruf vom 27. November lieferte 1.438 Titel aus 67 von 68 aktiven Feeds. Fünf weitere Titel sind als ältere Cache-Einträge gekennzeichnet. |
| Parlamente und Regierungen | Amtliche Institutionsquellen in 195 Projektländern, dazu 278 Kammern in 193 Ländern. Bei Mitgliederzahlen stehen Quelle und Datenstand. Die Bezeichnung der Behörde zeigt, ob ein Link etwa zum Kabinett, zum Präsidialamt oder zu einem Ministerium führt. |
| Wahlen und Parteien | Zehn Europawahlen seit 1979, nationale Parlamentswahlberichte für 193 Länder und 1.672 quellenbelegte Einträge im Parteienkatalog aus 149 Ländern. Der Wahlkalender umfasst 21 belegte Termine in zwölf Ländern. Historische Wahlbezeichnungen bleiben als solche erkennbar. |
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

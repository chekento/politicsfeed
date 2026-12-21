# ![PoliticsFeed – Nachrichten, Parlamente und Wahlen weltweit](docs/repository/titel.webp)

Mit PoliticsFeed kannst du politische Nachrichten bis zum ursprünglichen Herausgeber verfolgen, Wahlergebnisse vergleichen und nachsehen, welche Institution für ein Land zuständig ist. Die App läuft auf Android und im Browser.

**[PoliticsFeed-0.1.54-lab.apk](https://github.com/chekento/politicsfeed/releases/download/v0.1.54-lab/PoliticsFeed-0.1.54-lab.apk)** · [Lab 0.1.54 mit Prüfsumme](https://github.com/chekento/politicsfeed/releases/tag/v0.1.54-lab) · [Quellstand](https://github.com/chekento/politicsfeed/tree/v0.1.54-lab) · [Anleitung](https://github.com/chekento/politicsfeed/blob/v0.1.54-lab/docs/NEWSROOM-RELEASE-DESK.md)

**Privater Android-Test vom 21. Dezember 2026.** Melde dich mit einem GitHub-Konto an, das auf dieses Repository zugreifen kann. Öffne die heruntergeladene APK unter Android, um eine vorhandene Lab-Installation mit gleicher Signatur direkt zu aktualisieren. Im Menü oben rechts findest du die Versionsnummer und die manuelle Updateprüfung.

## Was dich in Lab 0.1.54 erwartet

**Mein Feed** ist von der Startseite und aus dem Newsroom erreichbar. Unter **Anpassen** kombinierst du Themen und Länder. Mit **⋯ → Quelle folgen** stellst du unter **Meine Quellen** eine eigene Liste zusammen. Die Merkliste enthält deine Lesezeichen für diese Sitzung.

**Auf der Startseite** zeigen die kleinen Diagramme je sechs Vierstundenabschnitte bis zum letzten Abruf. Tippe auf ein Thema für die Titel und dann auf **Treffer auf der Karte**. Unter **Thema und Zeit** kannst du Suchbegriff, Rubrik, Zeitraum und Quellenart kombinieren. Die Weltkarte und **EU 27** zeigen das Land der Quelle. Der Ereignisort kann abweichen.

**Über die Lupe** suchst du einen deutschen Ort oder eine Postleitzahl. Neben dem gewünschten Treffer öffnet **Region** die getrennten Listen für Ort, Kreis und Bundesland. Gleiche Überschriften werden in den Trefferlisten gebündelt. Die zusätzlichen Links findest du unter **Weitere Fundstellen**.

<p>
  <a href="docs/repository/lab54-home.jpg"><img src="docs/repository/lab54-home.jpg" alt="Start mit Themenverlauf" width="226"></a>
  <a href="docs/repository/lab54-mine.jpg"><img src="docs/repository/lab54-mine.jpg" alt="Mein Feed für ein Thema und ein Quellenland" width="226"></a>
  <a href="docs/repository/lab54-lawmap.jpg"><img src="docs/repository/lab54-lawmap.jpg" alt="EU-Themenkarte für Parlament und Recht über 24 Stunden" width="226"></a>
</p>

Diese Ansichten stammen aus dem mobilen Chromium-Test. Die Ausgabe vom 21. Dezember enthält 1.500 Titel aus 344 Feeds, davon 1.162 Titel aus allen 27 Mitgliedstaaten der EU. Von 367 Abrufen waren 351 erfolgreich. 17 Feeds sind neu. Unter **Feeds abrufen** aktualisierst du die Ausgabe.

Das [Update von 0.1.53 im Android-15-Emulator](https://github.com/chekento/politicsfeed/actions/runs/50909269610) und die [Paketprüfung](https://github.com/chekento/politicsfeed/actions/runs/50909269616) sind auf GitHub dokumentiert. Die [Alpha 0.1.25](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha) bleibt ein eigener Installationskanal. [Früherer Entwicklungszweig](https://github.com/chekento/politicsfeed/tree/development/election-archives-source-20261123)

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

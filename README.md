# ![PoliticsFeed – Nachrichten, Parlamente und Wahlen weltweit](docs/repository/titel.webp)

PoliticsFeed verbindet Nachrichten und Originalquellen mit Karten, Wahlstatistiken und Parlamentsdaten. Die App läuft auf Android und im Browser.

**[PoliticsFeed-0.1.58-lab.apk](https://github.com/chekento/politicsfeed/releases/download/v0.1.58-lab/PoliticsFeed-0.1.58-lab.apk)** · [Privater Lab-Test mit Prüfsumme](https://github.com/chekento/politicsfeed/releases/tag/v0.1.58-lab) · [Änderungen](CHANGELOG.md)

Melden Sie sich mit dem GitHub-Konto an, das Zugriff auf dieses Repository hat. Öffnen Sie die APK unter Android, um eine vorhandene Lab-Installation mit übereinstimmender Signatur zu aktualisieren. Die [Alpha 0.1.25](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha) ist eine eigene App.

**Neu in Lab 0.1.59** · Internationale Suche mit lokaler Übersetzung, YouTube-Kanalfavoriten und Kanalsuche, zwölf zusätzliche europäische RSS-Feeds.

**Neu in Lab 0.1.58** · Unter **YouTube** stehen 50 Kanäle zur Auswahl. Im Menü einer Meldung recherchieren Sie mit dem übersetzten Titel oder dem Original. Die aktualisierte Quellenwahl enthält 87 zusätzliche Feeds für den Privatabruf.

**Sprachen** · Tippen Sie im WLAN auf **Übersetzen**, prüfen Sie die Zielsprache und wählen Sie **Mit Google übersetzen**. Die App übersetzt sichtbare Schlagzeilen direkt auf dem Gerät. Über **Original** vergleichen Sie den Wortlaut. [Anleitung und Datenschutz](docs/NEWSROOM-RELEASE-DESK.md)

**Quellenauswahl** · Öffnen Sie **Quellen**. Im Tab **Feeds** wählen Sie eine Region und einen Bereich. Auf Android können Sie einen einzelnen Kanal oder bis zu zwölf aktive Quellen der angezeigten Seite abrufen. Mit dem Stern setzen Sie Prioritäten für **Aktualisieren**.

Die Lab-App enthält 331 deutsche RSS- und Atom-Kanäle für den privaten, nichtkommerziellen Direktabruf gemäß den Bedingungen der Anbieter. Die mitgelieferten deutschen Meldungen sind Abstimmungsdaten von [abgeordnetenwatch.de](https://www.abgeordnetenwatch.de/api) unter CC0. Über **Portale**, **Foren** und **Usenet** erreichen Sie externe Angebote. Die App übernimmt keine Diskussionsbeiträge.

Öffnen Sie **Mein Feed → Anpassen**, um Themen und Quellenländer auszuwählen. Mit **⋯ → Quelle folgen** stellen Sie eine eigene Quellenauswahl zusammen. Auf der Startseite führt eine Themenkarte zu den Titeln der letzten 24 Stunden und zur Kartenansicht.

Unter **Karte → Nachrichten → Thema und Zeit** kombinieren Sie eine Rubrik mit einem Suchbegriff, dem Zeitraum und der Quellenart. Die Lupe zeigt neben der Ortsauswahl den Zugang **Region**, der lokale Nennungen und Landesmeldungen getrennt aufführt.

Tippen Sie auf **EU 27**, um die Ausgaben von 27 Mitgliedstaaten in der Karte zu vergleichen. Mit dem Stern merken Sie Länder, über die Flagge einer Meldung springen Sie direkt zum Land des Anbieters. Im Newsroom bietet **Ansicht** eine kompakte Liste.

Blättern Sie auf der Startseite durch die Schlagzeilen oder wählen Sie ein Quellenland. Im **Ländervergleich** sehen Sie, wie häufig ein Thema im aktuellen Bestand der fünf Schwerpunktländer oder der EU-Länder vorkommt. Tippen Sie auf eine Länderzeile, um die Titel zu lesen. Unter **Meine Suchen** merken Sie sich bis zu acht Suchanfragen für die laufende Sitzung.

Über die **Lupe** finden Sie Meldungen, Quellenländer sowie Orte im [Deutschlandatlas](docs/DE-ATLAS.md). Der Politiküberblick zeigt zunächst bis zu sechs politische Titel verschiedener Anbieter. Unter **Filter** können Sie jederzeit zur zeitlichen Reihenfolge wechseln. Über **⋯** öffnen Sie das Original, kopieren den Link, vergleichen verwandte Titel oder filtern nach Quelle. Teilen ist auf unterstützten Geräten verfügbar.

In der Weltkarte vergrößern Sie einen Bereich mit zwei Fingern. Tippen Sie ein Land an, um dessen Meldungen oder Quellen zu öffnen. Zahlen auf der Karte beziehen sich auf die gewählte Ebene. Im Menü oben rechts sehen Sie Ihre Version und können nach einer neuen APK suchen. [Anleitung und Grenzen](docs/NEWSROOM-RELEASE-DESK.md)

## Ein Blick in die App

<p>
  <a href="docs/repository/lab-dashboard.png"><img src="docs/repository/lab-dashboard.png" alt="Start mit Weltkarte, Nachrichtenarchiv und Deutschlandatlas" width="247"></a>
  <a href="docs/repository/lab-atlas.png"><img src="docs/repository/lab-atlas.png" alt="Bevölkerungsdichte der deutschen Kreise mit Detailanzeige für Nordfriesland" width="247"></a>
  <a href="docs/repository/lab-vergleich.png"><img src="docs/repository/lab-vergleich.png" alt="Wahlbeteiligung bei den letzten Landeswahlen in Hamburg und Hessen" width="247"></a>
</p>

Diese Aufnahmen zeigen das Dashboard und den Atlas aus Lab 0.1.49 im mobilen Chromium-Test mit 390 Pixeln Breite. Die Android-Funktionen wurden im Browser simuliert.

Lab 0.1.58 ist ein privater Android-Teststand. Der Prüfnachweis gehört zur jeweiligen APK. Bitte verwenden Sie für ein Update denselben Lab-Kanal.

## Themen und Datenabdeckung

| Bereich | Was du im Entwicklungsstand findest |
| --- | --- |
| Nachrichten | Weltweit 611 aktive Kanäle einschließlich 331 deutscher RSS- und Atom-Kanäle und einer deutschen Abstimmungs-API. Die Ausgabe vom 25.12.2026 enthält 1.500 Titel. Deutsche RSS-Feeds werden erst auf Android nach Bestätigung geladen. |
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

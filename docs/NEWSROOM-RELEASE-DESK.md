# PoliticsFeed Lab 0.1.50

## Meldungen lesen

Wählen Sie im Newsroom oder auf der Karte Deutschland, die USA, Großbritannien, Australien oder Kanada. **Welt** löst die Ländereinschränkung. Länder bezeichnen die Herkunft der Quelle. Eine Erwähnung im Text kann einen anderen Ort betreffen. Unter **Land, Quelle, Zeitraum und Sortierung** stehen die weiteren Länder, Zeiträume und die Live-Recherche zur Verfügung.

**Politikfokus** sucht politische Fachfeeds und Schlüsselwörter in Überschriften. Dabei kann er Meldungen übersehen oder zu viel anzeigen. Mit **Nur Meldungen** blenden Sie die Analysen aus. Für die Suche lassen sich Begriffe verbinden, etwa `"Künstliche Intelligenz" ODER KI -Sport`. Ausschlüsse gelten für den jeweiligen Zweig. Kürzel wie KI werden als ganze Wörter gesucht.

Über jedem Titel finden Sie von links nach rechts das Original, Kopieren, gegebenenfalls Teilen, die Quellenansicht, ähnliche Titel und die Merkliste. Die Ähnlichkeitssuche vergleicht Wörter mit anderen Anbietern im vorhandenen Bestand. Ein Treffer belegt keine inhaltliche Übereinstimmung. Die Merkliste umfasst bis zu 100 Titel und endet beim Neuladen der App.

## Abruf am 17. Dezember 2026 um 12.15 Uhr MEZ

| Quellengebiet | Aktiviert | Abruf erfolgreich | Mit gespeicherten Titeln | Titel |
| --- | ---: | ---: | ---: | ---: |
| Deutschland | 108 | 106 | 103 | 953 |
| USA | 19 | 19 | 19 | 125 |
| Großbritannien | 7 | 6 | 5 | 77 |
| Australien | 8 | 8 | 7 | 15 |
| Kanada | 8 | 7 | 6 | 43 |
| Weltweit einschließlich weiterer Gebiete | 202 | 194 | 188 | 1.500 |

Mehrere Feeds können von demselben Herausgeber stammen. Die Ausgabe enthält Überschriften und Verweise. Volltexte können Zugangsbeschränkungen unterliegen. Beim Abruf fielen acht Feeds aus. Sechs weitere Abrufe ergaben keine verwendbaren Titel. Der nächste Abruf kann andere Ergebnisse liefern. Die automatische Auswahl berücksichtigt zuerst Länder und liefernde Kanäle und füllt dann bis zu 1.500 Plätze nach Aktualität.

## Sprache und Aktualisierungen

Die App liest die Sprachen des Browsers oder der Android-WebView in ihrer Reihenfolge. Eine manuelle Auswahl hat Vorrang. Für die Hauptnavigation und die neuen Schnellaktionen sind Deutsch, Englisch, Französisch und Spanisch enthalten. Teile der Fachansichten bleiben deutsch. Überschriften bleiben im Original.

Über **Einstellungen → App-Updates** prüfen Sie veröffentlichte Versionen desselben Installationskanals. Android verwendet ein gegebenenfalls verbundenes Release-Verzeichnis, der Browser ein aktuelles lokales Verzeichnis. Bei Bedarf fragt die App die feste GitHub-Adresse ohne Zugangsdaten ab. Ist das Repository privat oder das Netz nicht verfügbar, öffnen Sie GitHub im angemeldeten Browser. Eingefügte Versionsnummern und Release-Links vergleicht die App lokal. Dieser Vergleich prüft weder die Veröffentlichung noch die Signatur. Es erfolgt keine automatische Installation.

## Export privately hosted metadata
Run `python3 scripts/export_app_release_index.py /path/to/served/data/app-releases.json` on an authorised web host. Supply `GITHUB_TOKEN` there via its secret manager with read-only Contents access to this private repository. Do not copy the token into the app, configuration checked into Git, or release notes. The script emits only tag/channel/publication metadata, excludes drafts, refuses redirects, and preserves the previous file if no published release is returned. For Android, place `app-releases.json` directly in the already configured catalog directory (beside `news.json`), not in the APK. For the browser, serve it at `data/app-releases.json` relative to the app. Its presence does not indicate the host is deployed.


# PoliticsFeed Lab 0.1.52

## Startseite und Ländervergleich

Auf der Startseite können Sie durch bis zu fünf Titel wischen oder mit den Pfeilen blättern. Die Illustrationen sind Symbolbilder. Durch Antippen der Überschrift gelangen Sie zum Original. Die Länderauswahl bezieht sich auf den Sitz der Quelle. Über das Menü wechseln Sie zwischen heller, dunkler und automatischer Darstellung.

Im **Ländervergleich** wählen Sie eine von acht Themenrubriken oder suchen nach einem eigenen Begriff. Schränken Sie den Zeitraum auf die letzten 24 Stunden oder sieben Tage vor dem letzten Abruf ein. Medien und amtliche Quellen lassen sich getrennt betrachten. Tippen Sie auf die Zeile eines Landes, um die Treffer der einzelnen Anbieter zu öffnen. Die Prozentzahl setzt die Treffer ins Verhältnis zu allen berücksichtigten Titeln desselben Quellenlandes. Die Themenzuordnung nach Wörtern in Überschriften ist eine Annäherung. Auswahl und Umfang der Feeds beeinflussen das Ergebnis. Es lässt sich daraus keine öffentliche Meinung ableiten.

Unter **Meine Suchen** können Sie bis zu acht Suchanfragen für diese Sitzung hinterlegen. Über **Suche merken** übernehmen Sie den aktuellen Suchbegriff. Beim Neuladen werden die Einträge entfernt.

## Meldungen und Orte finden

Öffnen Sie die **Lupe** oder drücken Sie **Strg+K**. Die Vorschau durchsucht Ihre aktivierten Feeds, die Namen der Quellenländer sowie das deutsche Ortsverzeichnis. Eine PLZ bezieht sich auf den Verwaltungssitz. Ein Ortsvorschlag öffnet das zugehörige Profil. Mit der Eingabetaste übernehmen Sie den Suchbegriff für die Nachrichtensuche über alle Länder. Ihre deaktivierten Feeds bleiben ausgeblendet. Für eine Suche innerhalb Ihrer bisherigen Auswahl verwenden Sie das Suchfeld direkt im Newsroom.

Über **Filter** wählen Sie Land, Feed, Zeit und Sortierung oder starten die Live-Recherche. **Ansicht → Analyse** zeigt Kennzahlen und Quellenstatus. Auf der Weltkarte beziehen sich die Zahlen auf die ausgewählte Ebene. Die Nachrichtenebene zählt Titel nach Quellenland. Ein Land kann über Ereignisse in anderen Ländern berichten.

Der **Politiküberblick** stellt bis zu sechs politische Titel unterschiedlicher Web-Domains voran. Maßgeblich sind die 24 Stunden vor dem letzten Abruf. Danach folgen die restlichen Treffer nach Datum. Für gezielte Suchen oder einen einzelnen Feed entfällt diese Vorauswahl. Unter **Filter → Neueste zuerst** können Sie sie ausschalten.

**Politikfokus** sucht politische Fachfeeds und Schlüsselwörter in Überschriften. Dabei kann er Meldungen übersehen oder zu viel anzeigen. Mit **Ansicht → Nur Meldungen** blenden Sie die Analysen aus. Für die Suche lassen sich Begriffe verbinden, etwa `"Künstliche Intelligenz" ODER KI -Sport`. Ausschlüsse gelten für den jeweiligen Zweig. Kürzel wie KI werden als ganze Wörter gesucht.

Mit dem Lesezeichen oben rechts merken Sie einen Beitrag. Die Merkliste umfasst bis zu 100 Titel und endet beim Neuladen der App. Über **⋯** öffnen Sie das Original, kopieren oder teilen den Link auf unterstützten Geräten, filtern nach Quelle oder vergleichen ähnliche Meldungen anderer Anbieter. Die Ähnlichkeitssuche vergleicht Wörter. Ein Treffer belegt keine inhaltliche Übereinstimmung.

## Abruf am 18. Dezember 2026 um 18.48 Uhr MEZ

| Quellengebiet | Aktiviert | Hinzugefügt | Abruf erfolgreich | Mit gespeicherten Titeln | Titel |
| --- | ---: | ---: | ---: | ---: | ---: |
| Deutschland | 125 | 9 | 123 | 120 | 789 |
| USA | 46 | 17 | 45 | 45 | 210 |
| Großbritannien | 25 | 10 | 24 | 23 | 258 |
| Australien | 18 | 5 | 18 | 17 | 31 |
| Kanada | 25 | 11 | 24 | 23 | 87 |
| Weltweit einschließlich weiterer Gebiete | 291 | 52 | 283 | 277 | 1.500 |

Mehrere Feeds können von demselben Herausgeber stammen. Volltexte können Zugangsbeschränkungen unterliegen. Beim Abruf fielen acht Feeds aus. Alle 1.500 gespeicherten Titel stammen aus der neuen Abfrage. Damit ist die Obergrenze für diese Ausgabe erreicht.

## Sprache und Aktualisierungen

Die App liest die Sprachen des Browsers oder der Android-WebView in ihrer Reihenfolge. Eine manuelle Auswahl hat Vorrang. Für die Hauptnavigation und die neuen Schnellaktionen sind Deutsch, Englisch, Französisch und Spanisch enthalten. Teile der Fachansichten bleiben deutsch. Überschriften bleiben im Original.

### Updates selbst prüfen

1. Öffnen Sie das **Menü oben rechts → App-Updates**. Unter der Versionsnummer starten Sie **Auf GitHub prüfen**. Ein vorhandener Katalog darf höchstens 24 Stunden alt sein. Ohne passenden Katalog fragt die App GitHub ohne Zugangsdaten ab. Nur veröffentlichte Einträge mit einer fertig hochgeladenen, passenden APK desselben Kanals werden berücksichtigt. Bei Netzwerk- oder Zugriffsproblemen kann der Stand unbekannt bleiben.
2. Für das private Repository öffnen Sie **GitHub-Releases öffnen** im angemeldeten Browser. Alternativ bietet Android **Privates Repository prüfen**. Dazu dient ein kurz gültiger, auf dieses Repository begrenzter GitHub-Token mit Leserecht für Inhalte. Er wird einmalig über die native Eingabe an die GitHub-API gesendet. Die App speichert ihn nicht. Geben Sie kein Passwort ein. Ein lokal eingefügter Versionslink vergleicht nur die Nummer.
3. Laden Sie die Datei selbst herunter. Mit **Heruntergeladene APK prüfen** können Sie in Android eine Datei auswählen und Paketkennung, Zertifikat und Versionscode mit Ihrer Installation vergleichen. Vergleichen Sie auch SHA-256 mit der Prüfsumme im Release. Das ist kein Virenscan.
4. Öffnen Sie die Datei im Downloadordner von Android. Die App fordert keine Installationsberechtigung an. Wenn Android die Aktualisierung ablehnt, behalten Sie Ihre Installation und prüfen Sie Kanal und Signatur. Lassen Sie Play Protect aktiviert.

## Export privately hosted metadata
Run `python3 scripts/export_app_release_index.py /path/to/served/data/app-releases.json` on an authorised web host. Supply `GITHUB_TOKEN` there via its secret manager with read-only Contents access to this private repository. Do not copy the token into the app, configuration checked into Git, or release notes. The script emits only tag, channel, publication time and matching APK metadata, excludes drafts, refuses redirects, and preserves the previous file if no published release is returned. For Android, place `app-releases.json` directly in the already configured catalog directory (beside `news.json`), not in the APK. For the browser, serve it at `data/app-releases.json` relative to the app. Its presence does not indicate the host is deployed.


# PoliticsFeed Lab 0.1.59

## Schlagzeilen übersetzen

1. Tippen Sie auf **Übersetzen** und prüfen Sie die angezeigte Sprache. Die App übernimmt die eingestellte App-Sprache oder eine unterstützte Sprache Ihres Geräts. Alternativ wählen Sie die Zielsprache selbst.
2. Aktivieren Sie bei Bedarf **Sprachwahl auf diesem Gerät speichern** und tippen Sie im WLAN auf **Mit Google übersetzen**. Es ist kein Schlüssel erforderlich. Die Übersetzung startet für sichtbare Schlagzeilen und läuft beim Scrollen und nach dem Aktualisieren weiter.
3. **Original** zeigt den Ausgangstext. Tippen Sie auf die Sprache, um zur Übersetzung zurückzukehren. Der Artikel selbst öffnet sich beim Anbieter. Bei politischen Zitaten und Namen empfiehlt sich ein Vergleich mit dem Original.
4. Über die Sprachtaste und **Sprachpakete und Datenschutz** können Sie geladene Pakete löschen. Das beendet die automatische Übersetzung. **Originaltitel anzeigen** deaktiviert die Übersetzung ohne Löschen.

Android verwendet [Google Translate](https://cloud.google.com/translate) über [Google ML Kit](https://developers.google.com/ml-kit/language/translation/android). Die Texte werden auf dem Gerät verarbeitet. Für fehlende Sprachpakete benötigt die App WLAN und etwa 30 MB pro Sprache. Google kann technische Nutzungsdaten empfangen. [Hinweise zum Datenschutz](https://developers.google.com/ml-kit/terms). Übersetzte Titel bleiben nur im Arbeitsspeicher. Wenn ein Paket fehlt, können Sie den Originaltitel einblenden oder den Vorgang erneut versuchen.

Im Web ist ein Browser mit integrierter Translator-API erforderlich. Je nach Browser kann pro Sprachpaar ein weiterer Klick nötig sein. Die App sendet Schlagzeilen an keinen externen Übersetzungsdienst.

Mit **Original unter der Übersetzung anzeigen** vergleichen Sie beide Versionen direkt. **Feed nach Quellensprache filtern** beschränkt den Feed ohne Übersetzung auf Anbieter, die üblicherweise in der gewählten Sprache publizieren. Fremdsprachige Ausnahmen sind möglich. **Alle zeigen** hebt den Filter auf.

## YouTube und Quellen

Tippen Sie auf **YouTube** oder im Menü einer Meldung auf **Auf YouTube recherchieren**. Wählen Sie den übersetzten Titel oder das Original, bearbeiten Sie den Text und ergänzen Sie etwa „Shorts“ oder „Debatte“. Das sind Suchwörter. Welche Treffer erscheinen, bestimmt YouTube. Die Suche wird erst beim Öffnen übertragen. **Suche merken** nutzt die vorhandenen 24 Kurzbefehle und die bestehende Speicherwahl.

Über **Kanäle** wählen Sie aus 50 geprüften Kanaladressen. Der Abruf von bis zu 15 Videotiteln erfordert auf Android einen eigenen Tastendruck. YouTube sieht Ihre IP-Adresse und den Kanal. Geladene Titel stehen für diese Sitzung zur Verfügung. Die Übersetzung funktioniert auch für Videotitel. Die Videos selbst und die Webansichten öffnen sich bei YouTube. Keine automatische Wiedergabe. [YouTube-Kanalfeeds](https://developers.google.com/youtube/data/guides/push_notifications)

Unter **Quellen** wählen Sie das Quellenland und suchen nach Anbieter oder Thema. Die 611 aktiven Nachrichtenzugänge enthalten 87 neue Feeds für den bestätigten Privatabruf. Auf Deutschland entfallen 42, auf die USA 33, auf Großbritannien 7, auf Australien 3 und auf Kanada 2. Die 50 YouTube-Kanäle sind separat. Bei allen neuen Feeds wurden abrufbare Titel und Links geprüft. Die Bedingungen des Anbieters gelten.

## Nachrichten aktualisieren

Tippen Sie auf **Aktualisieren**. Auf Android öffnen Sie die Abrufoptionen über den Pfeil daneben oder indem Sie am Seitenanfang die Überschrift nach unten ziehen. Im Newsroom finden Sie die Darstellung am Zahnrad. **Neu im Feed** öffnet die seit dem Abruf hinzugekommenen Titel.

- Auf Android fragt der Schnellabruf bis zu zwölf aktivierte Katalogfeeds ab. Die Auswahl berücksichtigt die Filter für Land, Region, Quellentyp und Einzelquelle. Gefolgte Quellen haben Vorrang. Beim weltweiten Überblick berücksichtigt die App auch gemerkte Länder. Eigene Feed-URLs sind ausgenommen.
- Bestätigen Sie den direkten HTTPS-Abruf. Die Herausgeber sehen Ihre IP-Adresse. Sie können die Bestätigung für genau diese Auswahl bis zum Schließen der App merken. Der vollständige Abruf benötigt eine gesonderte Bestätigung und umfasst auch ausgeblendete Quellen.
- Der Schnellabruf hat ein Zeitbudget von 15 Sekunden für die Quellenanfragen, der Gesamtabruf zwei Minuten. Verarbeitung und Speicherung kommen hinzu. Die Fortschrittsanzeige zählt abgeschlossene Anfragen, das Ergebnis zeigt erfolgreiche Abrufe. Bei einem Ausfall bleiben gespeicherte Titel im Rahmen der Begrenzung erhalten. Bei einem vollständigen Fehlschlag bleibt die gesamte bisherige Ausgabe bestehen.
- **Stand** gibt den Zeitpunkt der Ausgabe an. Beim Schnellabruf behalten die übrigen Quellen ihren älteren Datenstand. **Neu** bedeutet, dass Link und Kennung in der vorigen Ausgabe fehlten. Die Liste enthält Titel des aktuellen Abrufs aus allen eingeblendeten Quellen. Ein neu erfasster Titel kann schon früher veröffentlicht worden sein.
- Wenn Sie weiter unten lesen oder gerade etwas eingeben, erscheint die neue Ausgabe zunächst als Hinweis. Sie entscheiden, wann Sie wechseln. Beim Zurückscrollen erscheint das runde Aktualisierungssymbol.
- Im Browser fragt die Schaltfläche die aktuelle Ausgabe des Webservers ab. Die Prüfung auf neue APK-Versionen bleibt getrennt im Menü.

## Mein Feed und Quellen

Gleiche Überschriften erscheinen im Newsroom und in den Trefferlisten einmal. Unter **Weitere Fundstellen** öffnen Sie die zusätzlichen Links. Für den Vergleich und die Kartenwerte zählt jeder Beitrag einzeln.

Öffnen Sie auf der Startseite oder im Newsroom **Mein Feed → Anpassen**. Wählen Sie beliebig viele Themen und Länder. Innerhalb einer Gruppe genügt ein Treffer. Zwischen beiden Gruppen gilt eine UND-Verknüpfung. Ohne Auswahl bleibt die jeweilige Gruppe uneingeschränkt. Die Länderauswahl ist dieselbe wie die Sternliste der Karte. Die Vorschau zeigt sofort, wie viele Titel und Feeds passen.

Über **⋯ → Quelle folgen** nehmen Sie einen Anbieter in **Meine Quellen** auf. Bis zu 60 Feeds aus dem Katalog sind möglich. Mit **×** beenden Sie die Auswahl. Diese Liste lässt sich unabhängig von den bevorzugten Themen und Ländern auswerten. Importe lassen sich separat verwalten. Die persönliche Ansicht berücksichtigt alle aktivierten Quellen und schließt alte Ersatzdaten aus.

Die Auswahl und die kompakte Darstellung bleiben bei aktivierter lokaler Speicherung erhalten. Die Merkliste und eigene Suchbegriffe gelten weiterhin nur für die Sitzung. Der Zeitraum der thematischen Auswertung endet beim letzten Abruf. Die Balken zeigen sechs aufeinanderfolgende Vierstundenabschnitte. Fehlende Zeitstempel zählen nur bei der Option **Ganze Ausgabe**. Titel können zu mehreren Themen gehören.

## Von der Schlagzeile zur Karte

Tippen Sie auf eine Themenkarte der Startseite, um die zugehörigen Meldungen zu lesen. **Treffer auf der Karte** öffnet die Weltkarte mit derselben Themenauswahl und dem Zeitraum von 24 Stunden. Die Karte berücksichtigt nur Feeds mit einem zugeordneten Staat. Unter **Thema und Zeit** können Sie Rubrik, Suchbegriff, Zeitraum und Quellenart kombinieren. Die Vorschau und die Karte verwenden dieselben Kriterien. Über die Gesamtzahl öffnen Sie die Trefferliste für den aktuellen Bereich. Wählen Sie ein Land und anschließend **Treffer**, um die gefilterten Titel einzeln zu lesen. **Zum Länderfeed** öffnet den kompletten Newsroom dieses Landes.

Die **Lupe** sucht deutsche Ortsnamen, Gemeindeschlüssel und Postleitzahlen der Verwaltungssitze. Neben dem Treffer führt **Region** zu getrennten Gruppen für Ort, Kreis und Land. Die App zeigt zunächst die kleinste Ebene mit Treffern. Der Schalter **Nur Politik** filtert die Titel mit dem Politikfokus. Ortsnamen sind wörtliche Treffer. Meldungen aus einem Landesfeed allein belegen keinen Bezug zu einer bestimmten Gemeinde.

## Die EU-Karte

Tippen Sie auf **EU 27** im Newsroom oder auf der Startseite. In der Karte wechseln Sie zwischen **Welt** und **EU 27**. Die Ebene bestimmt, was gezählt wird. Wählen Sie Nachrichten, Wahlkalender, Parteien oder Regierungen. Bei einem Wechsel der Ebene bleibt der Ausschnitt erhalten. Eine leere Fläche kann auch eine Lücke im Datenbestand bedeuten.

- Tippen Sie auf ein Land oder die Zahl daneben. Über **Land suchen** finden Sie auch Malta und Luxemburg. Ein Stern merkt das Land in der Liste. Ohne aktivierte Speicherung gilt die Auswahl nur für die Sitzung.
- Ziehen Sie die Karte zum Verschieben, zoomen Sie mit zwei Fingern oder **+** und **−**. **↺** stellt die Übersicht wieder her. **Aa** blendet Beschriftungen ein oder aus. Bei Platzmangel sehen Sie weitere Zahlen nach dem Vergrößern. Die Taste ganz oben rechts öffnet das Vollbild.
- Die Färbung steht für die Zahl der Einträge. Gold markiert die Auswahl. Die Länder in der Liste unter oder neben der Karte lassen sich einzeln öffnen. **Vergleichen** öffnet die Themenauswertung.
- Im Newsroom springen Sie mit der Flagge oder über **⋯ → Quellenland auf der Karte** direkt zum Land des Anbieters. Unter **Ansicht → Kompakte Liste** reduzieren Sie den Platzbedarf. Über **Kartenansicht** stellen Sie die ausführliche Ansicht wieder her.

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

## Deutschland am 25. Dezember 2026

**Quellen** öffnet die Auswahl für alle 16 Länder und bundesweite Angebote. Filtern Sie nach Bundesland, Bereich, Ort oder Name. Der obere Abrufknopf lädt die aktiven Quellen der sichtbaren Seite, höchstens zwölf. Eine einzelne Quelle lässt sich über den Knopf an ihrer Karte abrufen. Der Stern gibt ihr beim allgemeinen Schnellabruf Vorrang.

- 331 RSS- und Atom-Kanäle sind für den privaten, nichtkommerziellen Abruf auf Android hinterlegt. Bei den 42 neuen deutschen Feeds enthielt der Stichprobentest jeweils mindestens einen Eintrag mit einem Link auf eine zugelassene Domain. Weder dauerhafte Erreichbarkeit noch ein politischer Bezug jedes Titels sind gewährleistet. Es gelten die jeweiligen Bedingungen, etwa die [RSS-Hinweise der Tagesschau](https://www.tagesschau.de/infoservices/rssfeeds).
- Das Verzeichnis ergänzt 406 Links. Davon gehören 21 zu Foren und Beteiligungsangeboten und 14 zu historischen Usenet-Gruppen. Inhalte, Nutzernamen und Kommentare werden nicht eingelesen. Unter **Portale** finden Sie auch Links zu Datenangeboten. Zugangs- und Lizenzbedingungen gelten je Datensatz.
- Die mitgelieferten deutschen Nachrichten stammen ausschließlich aus der [Abstimmungs-API von abgeordnetenwatch.de](https://www.abgeordnetenwatch.de/api) unter [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Die App zeigt Abstimmungstag, Bezeichnung und Verweis. Andere Inhalte der Website sind nicht Teil dieser Freigabe.
- Deutsche Presseüberschriften werden weder im zentralen Abruf verarbeitet noch mit der APK ausgeliefert. Im privaten Abruf speichert die App Titel, Verweis, Datum und Herkunft auf dem Gerät. Eine technische Erreichbarkeitsprüfung ist keine Nutzungserlaubnis. Für eine öffentliche Fassung ist die Einzelprüfung der Rechte offen.

Bei der Erstellung der Ausgabe am 25. Dezember 2026 um 12.39 Uhr MEZ antworteten 225 von 235 zentral abgefragten Kanälen erfolgreich. 224 Quellen trugen zu den 1.500 gespeicherten Titeln bei. Die 331 deutschen Privatfeeds sind in dieser Quote nicht enthalten.

Bei mehr als 1.500 Titeln reserviert die Auswahl zunächst nationale Meldungen und anschließend einen aktuellen Titel je lieferndem Feed. Danach berücksichtigt sie je Quellenland die bis zu zwölf neuesten Titel aus den sieben Tagen vor der jüngsten datierten Meldung, soweit vorhanden. Weitere Plätze werden nach Zeitstempel vergeben. Diese Regel garantiert keine Mindestzahl.

## Sprache und Aktualisierungen

Die App liest die Sprachen des Browsers oder der Android-WebView in ihrer Reihenfolge. Eine manuelle Auswahl hat Vorrang. Für die Hauptnavigation und die neuen Schnellaktionen sind Deutsch, Englisch, Französisch und Spanisch enthalten. Teile der Fachansichten bleiben deutsch. Die Sprache der Schlagzeilen wählen Sie separat über **Übersetzen**.

### Updates selbst prüfen

1. Öffnen Sie das **Menü oben rechts → App-Updates**. Unter der Versionsnummer starten Sie **Auf GitHub prüfen**. Ein vorhandener Katalog darf höchstens 24 Stunden alt sein. Ohne passenden Katalog fragt die App GitHub ohne Zugangsdaten ab. Nur veröffentlichte Einträge mit einer fertig hochgeladenen, passenden APK desselben Kanals werden berücksichtigt. Bei Netzwerk- oder Zugriffsproblemen kann der Stand unbekannt bleiben.
2. Für das private Repository öffnen Sie **GitHub-Releases öffnen** im angemeldeten Browser. Alternativ bietet Android **Privates Repository prüfen**. Dazu dient ein kurz gültiger, auf dieses Repository begrenzter GitHub-Token mit Leserecht für Inhalte. Er wird einmalig über die native Eingabe an die GitHub-API gesendet. Die App speichert ihn nicht. Geben Sie kein Passwort ein. Ein lokal eingefügter Versionslink vergleicht nur die Nummer.
3. Laden Sie die Datei selbst herunter. Mit **Heruntergeladene APK prüfen** können Sie in Android eine Datei auswählen und Paketkennung, Zertifikat und Versionscode mit Ihrer Installation vergleichen. Vergleichen Sie auch SHA-256 mit der Prüfsumme im Release. Das ist kein Virenscan.
4. Öffnen Sie die Datei im Downloadordner von Android. Die App fordert keine Installationsberechtigung an. Wenn Android die Aktualisierung ablehnt, behalten Sie Ihre Installation und prüfen Sie Kanal und Signatur. Lassen Sie Play Protect aktiviert.

## Export privately hosted metadata
Run `python3 scripts/export_app_release_index.py /path/to/served/data/app-releases.json` on an authorised web host. Supply `GITHUB_TOKEN` there via its secret manager with read-only Contents access to this private repository. Do not copy the token into the app, configuration checked into Git, or release notes. The script emits only tag, channel, publication time and matching APK metadata, excludes drafts, refuses redirects, and preserves the previous file if no published release is returned. For Android, place `app-releases.json` directly in the already configured catalog directory (beside `news.json`), not in the APK. For the browser, serve it at `data/app-releases.json` relative to the app. Its presence does not indicate the host is deployed.


## Internationale Suche und Videokanäle

Öffnen Sie die globale Suche (auch Strg+K). Unter **International suchen** wählen Sie eine zusätzliche Suchsprache. Ein einfacher Suchbegriff wird lokal übersetzt, danach können Sie die Übersetzung zur Originalsuche hinzufügen. Bereits formulierte Suchoperatoren werden nicht automatisch verändert. Fehlende Sprachmodelle können einen WLAN-Download erfordern.

Im YouTube-Bereich merken Sie Kanäle per Stern und zeigen sie unter **Meine Kanäle** unabhängig vom Land an. Die Suche im ausgewählten Kanal öffnet YouTube mit dem Suchbegriff. Nur bei aktivierter lokaler Speicherung bleiben Favoriten erhalten.

12 weitere europäische RSS-Zugänge wurden am 25.12.2026 auf abrufbare Titel und passende Original-URLs geprüft. Sie sind standardmäßig nur für den ausdrücklich bestätigten Privatabruf verfügbar. Eine öffentliche Weiterverbreitung von Meldungsinhalten wurde nicht freigegeben. Insgesamt 623 aktive Zugänge.

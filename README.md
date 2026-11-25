# PoliticsFeed

**Entwicklungsstand vom 25. November 2026 · nach Lab 0.1.38**

Das Regierungsregister verlinkt für alle 195 Projektländer mindestens eine staatliche Institution. Unter **Wahlen → Parlamentswahlen** lassen sich 278 Kammern in 193 Ländern nachschlagen. Mitgliederangaben, Geltungsdaten und Wahlberichte haben eigene Quellen. Die Länderansicht verbindet Kammerprofil, Wahlergebnis und Regierungsregister. [Kammerprofil auf dem Handy](docs/screenshots/kammerprofil-mobil.png) · [Amtliche Institutionen](docs/GOVERNMENTS.md)

Die internationale Auswahl umfasst 20 Institutionen in Nachrichten und Wahlen. Der mitgelieferte Nachrichtenstand vom 25. November enthält 1.309 frisch abgerufene und 15 ältere, gekennzeichnete Titel. Die letzte gebaute Lab-Testversion ist 0.1.38. Die hier beschriebenen neuen Kammerprofile gehören zum anschließenden Quellstand. [Änderungen](CHANGELOG.md) · [Entwicklungsstand nach 92 Teilzielen](docs/PROGRESS-DETAIL.md)

<details>
<summary>Frühere Lab-Stände und regulärer Alpha-Kanal</summary>

> **Lab 0.1.33 · 18.11.2026.** Amtliche Wahlarchive für Deutschland, Kanada und Neuseeland. Kanada bis zu den 13 Provinzen und Territorien. [Wahldaten und Quellen](docs/INTERNATIONALES-WAHLARCHIV.md) · [Fortschritt](docs/PROGRESS-DETAIL.md).

> **Entwicklung 17.11.2026 · PoliticsFeed Lab 0.1.32:** 265 zusätzliche datierte Quellennamen aus 39 zuvor leeren Ländern. Insgesamt 1.462 Namen in 115/195 Ländern. [Aufnahme und Grenzen](docs/PARTY-INTAKE-2026-11-17b.md) · [92 Teilziele: 58,2 %](docs/PROGRESS-DETAIL.md). Kein heutiger Rechtsstatus aus Wahlarchiven abgeleitet. [APK-/Prüfnachweis](docs/releases/v0.1.32-lab.md).

> **Entwicklung 17.11.2026 · PoliticsFeed Lab 0.1.31:** Eigene RSS-Abos mit Aktualisierung bei sichtbarer App und optionalem Titelcache. [Bedienung](docs/OWN-FEEDS.md) · [Gesamtvision: 57,7 %](docs/PROGRESS-DETAIL.md). 74 lokale Prüfschritte und 24 Java-Tests bestanden. [APK-Nachweis](docs/releases/v0.1.31-lab.md). Physische Samsung-Abnahme offen.

> **Entwicklung 17.11.2026 · PoliticsFeed Lab 0.1.30:** Eigene HTTPS-Feeds direkt abrufen, Vorschau prüfen und Sitzungstitel übernehmen. 55/56 Feeds beim erneuten Abruf, 1.265 Titel. 72 lokale Prüfschritte und 22 Java-Tests bestanden; signierte Lab-Test-APK erstellt. [Bedienung](docs/OWN-FEEDS.md) · [Build und Tests](docs/releases/v0.1.30-lab.md) · [Gesamtvision: 57,5 %](docs/PROGRESS-DETAIL.md). Reguläre öffentliche Alpha bleibt separat.

> **Entwicklung 17.11.2026 · PoliticsFeed Lab 0.1.29:** 371 zusätzliche Namenseinträge aus 20 Ländern, insgesamt 1.197 in 76/195 Ländern. Neue Quellen-/Prüffilter und verbesserte türkische/Bengali-Suche. [Umfang und Datenherkunft](docs/PARTY-INTAKE-2026-11-17.md) · [Gesamtvision: 57,3 %](docs/PROGRESS-DETAIL.md). Lab-Testkanal; reguläre öffentliche Alpha bleibt separat.

## Regulärer Android-Alpha-Kanal

**0.1.26 Alpha – Release-Kandidat in Prüfung, noch keine veröffentlichte APK.** Der Entwicklungsstand enthält 64 amtliche Regierungs-Institutionslinks, 640 quellenbelegte Namen/Parlamentsbezeichnungen in 45 Ländern, 47 amtliche Quellenverweise in 46 Ländern, 195 differenzierte Regierungsländer-Prüfslots, sichere Web-/Android-RSS-Synchronisierung und die vorbereitete Google-v3-Offline-Sprachpaketarchitektur. [Aktueller Parteien-Quellenumfang](docs/PARTY-INTAKE-2026-11-16.md) · [Regierungs-Quellenplan](data/government-source-plan.json) · [Funktionsprüfung](docs/FEATURE-VERIFICATION.md). **Keine** vollständigen 195 Kabinette, keine automatisch übersetzten weltweiten News und kein produktiver HTTPS-Snapshot-Endpunkt. Die nachstehende Download-Schaltfläche verweist bis zur tatsächlichen Veröffentlichung weiterhin auf die **letzte geprüfte 0.1.25 APK**.

**0.1.25 Alpha · Live-Recherche, mehr belegte Parteien und frische APK-Snapshots.** Freiwillige Suche mit GDELT, Sitzungscache, Abbruch und externer News-Alternative; 182 belegte Parteien-Namenskandidaten in zwölf Ländern, vier weitere aktive amtliche Feeds und begrenztes RSS-Streaming. [Funktionsweise und Grenzen](docs/LIVE-SEARCH.md) · [Prüfnachweis](docs/releases/v0.1.25-alpha.md). Vollständige Weltdaten und physische Samsung-Abnahme bleiben offen.

[**Download Android APK 0.1.25 Alpha**](https://github.com/chekento/politicsfeed/releases/download/v0.1.25-alpha/PoliticsFeed-0.1.25-alpha-debug.apk) · [Release and checksums](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha) · [Target progress](docs/PROGRESS.md)

</details>

[Quellen-Ausbau und Nachweise](docs/SOURCE-EXPANSION.md) · [Prüfnachweis 0.1.25](docs/releases/v0.1.25-alpha.md) · [Amtliches Wahlarchiv 2025](docs/ELECTION-ARCHIVE.md) · [Historische Nachrichten-Zeitreihe](docs/NEWS-HISTORY.md) · [Meine YouTube-Shortcuts](docs/YOUTUBE-SHORTCUTS.md) · [News-Prioritäten](docs/PRIORITY.md) · [Quellenzuverlässigkeit](docs/RELIABILITY.md) · [YouTube-/Wikipedia-Quellen](docs/MEDIA.md) · [Globaler Parteienkatalog](docs/PARTIES.md) · [195-Länder-Erfassungsstand](docs/PARTY-COVERAGE.md) · [Nachrichten-Geografie & Quellengruppen](docs/SIGNALS.md) · [Erklärbare News-/Wahlanalytik](docs/ANALYTICS.md) · [Fortschritt & TODO mit Prozenten](docs/STATUS.md) · [Versions-Changelog](CHANGELOG.md) · [Vollständiges Commit-Protokoll](docs/COMMIT-LOG.md) · [Offene Karten-/Geodatenlizenzen](docs/MAPS.md) · [Rechtliche Freigabeliste](docs/COMPLIANCE.md) · [Roadmap](docs/ROADMAP.md)

![PoliticsFeed App-Icon](assets/icon.svg)

## Aktuelle Oberfläche · echte Browser-Screenshots

| Dashboard | Newsroom | Karte | Einstellungen |
| --- | --- | --- | --- |
| [![Dashboard](docs/screenshots/design-phone-dashboard.png)](docs/screenshots/design-phone-dashboard.png) | [![News](docs/screenshots/design-phone-news.png)](docs/screenshots/design-phone-news.png) | [![Karte](docs/screenshots/design-phone-world.png)](docs/screenshots/design-phone-world.png) | [![Einstellungen](docs/screenshots/design-phone-settings.png)](docs/screenshots/design-phone-settings.png) |

[Weitere Ansichten und Herkunft der Aufnahmen](docs/SHOWCASE.md). Die Aufnahmen stammen aus Chromium, nicht aus generierten Entwürfen. Die gewählte Region ist optional und wird niemals aus einem Beispiel als Wohnort übernommen.

[Gestaltungs- und Screenshot-Methode](docs/SHOWCASE.md) · [Standort und Länderheader](docs/LOCATION-PRIVACY.md) · [Eigene Quellen](docs/USER-SOURCES.md) · [Übersetzungsstrategie](docs/TRANSLATION.md)


## Android-Test-APK · v0.1.25-alpha

**Release-Nachweise:** [Exakte APK-Herkunft, Hashes und Prüfungen](docs/releases/v0.1.25-alpha.md). Alle fünf Dateien werden gegen die veröffentlichten SHA-256-Digests geprüft.

**Signaturhinweis:** 0.1.25 verwendet die seit 0.1.18 festgelegte Alpha-Signatur. Die verlorenen Debug-Schlüssel der 0.1.16/17 erlauben kein zugesichertes direktes Update. Es wird nichts automatisch deinstalliert oder gelöscht. Künftige Main-Releases stoppen bei einer abweichenden Signatur.

Die installierbare, signierte Debug-APK enthält die gemeinsame Weboberfläche und einen lokalen Datenbestand. In den Einstellungen lassen sich neue Nachrichten-Snapshots als JSON-Datei importieren. Optionaler HTTPS-Abgleich erfolgt nur nach Nutzerfreigabe und benötigt einen ausdrücklich konfigurierten Endpunkt; für das private Repository wird kein öffentlicher Endpunkt angenommen. Die INTERNET-Berechtigung dient diesem nativen Abruf und der ausdrücklich gestarteten GDELT-Live-Recherche; es gibt keine Hintergrundsynchronisierung oder Standortübermittlung.

[APK herunterladen](https://github.com/chekento/politicsfeed/releases/download/v0.1.25-alpha/PoliticsFeed-0.1.25-alpha-debug.apk) · [Importierbarer Nachrichten-Snapshot](https://github.com/chekento/politicsfeed/releases/download/v0.1.25-alpha/PoliticsFeed-news-snapshot.json) · [Release mit SHA-256 und Herkunftsnachweisen](https://github.com/chekento/politicsfeed/releases/tag/v0.1.25-alpha).

Private GitHub-Downloads erfordern eine berechtigte Anmeldung. Details zu Version, exakter Quellcode-Revision, Paketgröße, APK- und Asset-Prüfsummen stehen in `RELEASE-MANIFEST.json`, `ASSET-MANIFEST.json` und `SHA256SUMS.txt` beim Release. Alpha-Debug-Signierung ist keine dauerhafte Produktionssignierung; ältere Debug-Zertifikate können abweichen. [Bauen, installieren und bekannte Grenzen](android/README.md).

**Die GitHub-Startseite enthält dauerhaft die Links zu allen Versionen und jedem dokumentierten Änderungs-Commit.** Der genaue technische Änderungsverlauf wird nach Code-Pushes automatisch erzeugt. Die Versionshinweise werden für jedes Release zusätzlich im CHANGELOG.md geführt.

### v0.1.15-alpha – Premium-GUI, freiwilliger Standort und Nutzereinstellungen
- Globale Dashboard-Vorgabe statt eines persönlichen Ahrensburg-Defaults; 195 Länder manuell wählbar, Stadt optional. Geräteortung nur nach ausdrücklichem Klick + Browser-/Android-Berechtigung, lokale Landzuordnung ohne GPS-Speicherung.
- Länderadaptiver Regierungskopf mit eigengezeichneten lokalen Vektoren für DE, FR, GB, US, JP und CH; bei anderen Staaten neutrale Weltillustration, nicht der deutsche Bundestag.
- Mobil optimierte Karten, Header, Navigation und Smartphone-Bottom-Dock; echte politische Quelldaten statt Konzept-Fantasiewerte.
- Dezenter persönlicher Quellenmanager: bis zu 30 eigene HTTPS-Lesezeichen (noch kein automatisches RSS-Ingest), Katalogquellen ausblenden, Löschen nur mit Bestätigung oder Abbruch.
- Sprachmenü: Basistexte in DE/EN/FR/ES; nicht deployter serverseitiger Google-Cloud-Translation-v3-Gateway mit strengem Rechte-/Einwilligungsfilter. **Keine vollautomatische Übersetzung in alle Sprachen oder von ungeprüften Artikeln versprochen.**
- Genau zehn echte, aktuelle Browser-Screenshots in der klickbaren GitHub-Galerie, nach dem sichtbarkeitsgeprüften Bottom-Dock-Hotfix erneut aufgenommen.

### v0.1.14-alpha – Weltweites Regierungs-Quellenregister und datierte amtliche Chronik

- **Von 5 auf 24 Staaten mit individuell recherchierten amtlichen Regierungs-/Kabinetts-Quelleneinstiegen** (19 neue Länder; originale HTTPS-Primärquellen mit Prüfdatum 11.11.2026 und ausdrücklichem Quellenumfang). **171 Staaten sind weiterhin nicht recherchiert** – kein Beleg für fehlende Regierungen.
- **Neue separate amtliche Regierungsmitteilungs-Chronik mit fünf datierten Belegen** (FR, DK, SI, NO, JP), jeweils Original-URL, Ereignisdatum, Institutionsreferenz und überprüftem Reviewdatum. Der Verlauf ist kein vollständiger Ereignisfeed und enthält keine importierten aktuellen Amtsträger oder Wahlresultate.
- **Interaktiver Regierungsbrowser:** 24 direkt anklickbare Länderchips, 195-staatiger Selektor bleibt vorhanden; Länder ohne bestätigte Quellen oder Ereignisse werden klar als **nicht recherchiert** ausgewiesen. Neue Timeline mit auswählbaren Ländern und direkten amtlichen Originalbelegen; reduzierte Animationen und Smartphone-Layout.
- **Forschungshilfe:** externer Link auf das CIA-World-Leaders-Verzeichnis als ausdrücklich **sekundäre** US-Behördenperspektive, die nationale Primärquellen nicht ersetzt und deren Daten nicht importiert werden.
- Strengere Schema- und Ereignistests, gültige Institution-Land-Verknüpfung, ausschließlich zulässige offizielle Ereignistypen und kalendarisch korrekte Datumsvorgaben; Desktop-/Mobil-Chromium-Smoke erweitert.
- **Detaillierte Quellen-/Rechts- und Abdeckungsdokumentation:** [24 Regierungs-Einstiege](docs/GOVERNMENTS.md), [Amtliche Ereignis-Chronik](docs/GOVERNMENT-EVENTS.md), [Status und Aufgaben](docs/STATUS.md), [CHANGELOG](CHANGELOG.md).

**Weiter offen:** vollständige Regierungen, aktuelle Amtsinhaber, parteipolitische Beziehungen, Quellenrechte, alle internationalen Parteien, 171 andere Länderquellen, regionale Nachrichten- und Wahlregister sowie der rechtliche Produktiv-Release.

### v0.1.13-alpha – Amtliche Regierungsquellen und erweiterte Nachrichtenfilter

- **Fünf tatsächlich recherchierte institutionelle Regierungs-Einstiege** in Deutschland, Kanada, Australien, Neuseeland und Irland: jeweils amtliche Original-URL, Prüfdatum und auf den einzelnen Quellenbeleg begrenzte Gültigkeitsaussage. Keine Behauptung vollständiger Kabinette oder der heutigen Amtsinhaber.
- Die Regierungen-Seite zeigt recherchierte Quellen pro Staat, Originalbelege, Quellenstände und **190 Staaten ohne erfasste Regierungs-Institutions-Einstiege**. Keine künstliche Nullregierung.
- **Vier neue kombinierbare Newsroom-Filter:** Veröffentlichungszeitraum (alle/24h/7d/30d), konkreter Quellen-Feed, wörtliches Titelthema und Frisch-/ALT-Status. Zeitfilter sind an das `published_at`-Feld und die Gerätezeit gebunden, nicht an ein nachweisbares politisches Ereignisdatum.
- Reset auf eine neutrale vollständige Ansicht; alle Filter lokal und nur nach bereits erteilter Einwilligung persistent. Original-Metadaten und Historien werden nicht manipuliert.
- Neue Offline-Regressionstests sowie echte Chromium-Desktop-/Phone-UI-Szenarien für Regierungseinträge und Nachrichtenfilter. Weiterhin kein öffentlich freigegebenes Produkt.

[Methodik Regierungsregister](docs/GOVERNMENTS.md) · [News-Filter-Handbuch](docs/NEWS-FILTERS.md) · [Fortschritt](docs/STATUS.md).

### v0.1.12-alpha – Geführtes Politik-Dashboard und weltweites Regierungsregister-Grundmodell

- **Neuer Menüpunkt „Mein Dashboard“:** sechs klickbare, datenquellentransparente Kacheln für aktuelle RSS-Titel, Quelleneinträge, Parteiennamen, Regierungen, Wahlzentrum und Weltatlas; visuelle Microinteractions (inklusive Unterstützung für reduzierte Bewegung).
- **Freiwillige dreistufige Einrichtung:** Land/DE-Pilotregion, Quellentyp und Anzeigeumfang (20/50/100 nachladbare Meldungen), ausdrücklich markierte Themen und optionales lokales Speicher-Opt-in. Ohne Einwilligung keine dauerhafte Speicherung, kein politisches Profil.
- **Newsroom:** Weitere passende RSS-Titel lassen sich nachladen, statt nach 100 Einträgen endgültig abgeschnitten zu bleiben; technische Daten- und Quellenfilter bleiben transparent.
- **Regierungen der Welt:** neue quellenpflichtige **Registerstruktur** und Ländersuche (195 Staaten), anfänglich ohne aktuelle Regierungsbesetzungs-Datensätze. „Nicht erfasst“ ist keine Behauptung, dass eine Regierung fehlt.
- **Tests:** Node-Validierung für Regierungsschema und Einrichtung; Desktop-/Smartphone-Chromium-Smoketests für Wizard, Datendichte, Datenlücken und Navigation.
- **Wichtig:** Weder 195 vollständige Regierungsprofile noch vollständige weltweite Parteien- oder Regionalnews-Abdeckung sind damit erreicht. Die erweiterte global-hyperlokale Erfassung steht weiterhin aus.

Details: [Adaptive Einrichtung](docs/ADAPTIVE-SETUP.md) · [Weltweite Regierungen – Methodik](docs/GOVERNMENTS.md) · [Backlog](docs/STATUS.md) · [Changelog](CHANGELOG.md).

### v0.1.11 – Reale Länderquellen-Abdeckung statt irreführender Nullen

- **Weltatlas:** Aktuelle Länderzahl mit mindestens einem aktivierten, direkt zugeordneten RSS-Feed sowie sichtbarer Quellenstatus für jeden der 195 Staaten. Globale Feeds zählen nicht als nationale Quellen.
- **Newsroom und Historie:** Länder ohne nationale Quelle zeigen einen klaren Warnhinweis statt fehlende Erfassung als Nullwert zu präsentieren.
- **Neue Desktop-/Smartphone-Regressionstests** für ein Land ohne Quelle (Andorra) und den Rückwechsel auf Deutschlands tatsächliche Zeitreihe.
- **Keine zusätzlichen RSS-Quellen behauptet:** Bisher sind aktivierte Feeds nur DE oder GLOBAL zugeordnet. Internationale Erweiterung erfordert Rechte- und Quellenprüfungen.

### v0.1.10 – KI/Arbeitsmarkt und historischer Nachrichten-Eingangsverlauf

- **KI & Arbeitsmarkt Deutschland** ist jetzt die dritte vordefinierte YouTube-Suche (Jobs, Beschäftigung, Effekte von Künstlicher Intelligenz in Deutschland). Die alte Stormarn-Vorlage wird nur ersetzt, wenn sie unverändert gespeichert war; selbst bearbeitete Shortcuts bleiben erhalten. 10 % ist weiterhin nur eine illustrative Vorlage.
- **Neue RSS-Historie:** Tagesaggregierte, 365 Tage lang aufbewahrte Anzahl erstmals gesehener RSS-Link-Hashes. Innerhalb von 180 Tagen wird derselbe Hash nicht mehrfach gezählt; Cache-Altmeldungen sind ausgeschlossen.
- **Neue historische Diagrammansicht** im Newsroom: bis zu 14 tatsächlich protokollierte Erfassungstage, Länderbezug der Publisher und zugängliche Datentabelle. Der Tag der ersten Erfassung ist weder Nachrichtenveröffentlichungs- noch Ereignisdatum.
- **Erster echter gespeicherter Datentag:** 10. November 2026 UTC mit 814 erstmals beobachteten URLs. Kein zurückgerechnetes Mehrjahresarchiv und keine Zahl bestätigter Ereignisse.
- **Qualität:** Offline-Python-Tests für Deduplizierung, 365-/180-Tage-Grenzen, fehlende Quellen, Themenbegriffe und Zeitpunkt sowie echte Desktop-/Smartphone-Browsertests.

Details: [News-Historie](docs/NEWS-HISTORY.md) · [YouTube-Shortcuts](docs/YOUTUBE-SHORTCUTS.md) · [vollständiges Changelog](CHANGELOG.md).

### v0.1.9 – Eigene YouTube-Suchshortcuts im Untertab

- **Neuer Untertab** im Bereich Party Research: „Parteienverzeichnis“ und „YouTube-Shortcuts“. Auch über die Datenschutzeinstellungen erreichbar.
- **Drei bearbeitbare Beispielabfragen** für Politik-News – allgemein (60 %), Bundestag-Debatten (30 %) und Kreispolitik Stormarn (10 %). Die Prozente sind ausschließlich **illustrative Beispielgewichtungen**, **keine gemessenen YouTube-Suchvolumina**.
- **24 frei belegbare Plätze** (drei Vorlagen und 21 zusätzliche), mit Kurzname, Suchbegriffen, direkter YouTube-Suchergebnisseite, Bearbeiten, Hinzufügen, Löschen, Reihenfolge ändern und Rücksetzen.
- **Datenschutz:** ohne ausdrückliche Einwilligung nur in der laufenden Sitzung; nach Opt-in Speicherung im eigenen Browser und vollständiges Entfernen über die bisherigen Datenschutzeinstellungen. Keine automatische YouTube-Abfrage, keine Videos, kein Nutzungsprofil.
- **Browser- und CI-Tests:** 3 Beispiele, neue Slots, Editieren, Umordnung, Einwilligung, Neustart und Löschen auf Desktop und Smartphone.
- Details: [YOUTUBE-SHORTCUTS.md](docs/YOUTUBE-SHORTCUTS.md).

### v0.1.8 explainable three-mode news prioritization

- **Neue Reihenfolge für Nachrichten & Wahl-Nachrichten:** „Neueste zuerst“, „Allgemeine Priorität“ und „Meine Priorität“ direkt am Such-/Quellen-/Länderfilter.
- **Fünf transparente Faktoren:** Aktualität, Publisher-Vielfalt bei Themenstichwörtern, amtlicher Quellentyp, sechs eigene Themenbereiche / acht eigene Begriffe und ein frei priorisiertes Land. Regler 0–5, Anwenden und Reset.
- **„Themen auf einen Blick“** zeigt bis zu sechs nach demselben Modus sortierte Themenkarten mit überprüfbaren Titelzahlen und Originallinks; keine erfundenen Ereignisse.
- **Jede sortierte Meldung erklärt „Warum hier?“** mit relativen Punktbeiträgen. Kein politisches Wahrheitsurteil, Parteiranking oder verborgenes Nutzerprofil; Diagramme und Nachrichtenmenge bleiben unverändert.
- **Datenschutz:** persönliche Prioritäten bleiben im Browser im Arbeitsspeicher, außer bei ausdrücklicher Einwilligung zur lokalen Speicherung. Keine Tracking-Cookies, keine API zum Nutzerprofil.
- **Quellen-/Parteiausbau:** 106 quellenbelegte Parteikandidaten aus DE/CA/AU/NZ/IE. Amtlicher UN-Genf-Feed ergänzt; Neuseeland-Crown-Feeds wegen HTTP 403 respektvoll pausiert. Quellekatalog 52 Einträge, 36 aktiviert.
- **Neue Methodik:** [PRIORITY.md](docs/PRIORITY.md), JS-Testfälle und tatsächliche Smartphone-/Desktop-Browsertests mit Qualitätsnachweis.
  
### v0.1.7 New Zealand party coverage, political feeds and operational reliability

- **79 Party-Kandidaten aus 4 Ländern**: DE 32, CA 14, AU 16 und NZ 17 aus der amtlichen neuseeländischen 2026-Wahlparteienliste vom 9. Oktober. Der datierte Wahlstand ist kein Beleg dauerhaft aktueller Parteiregistrierung; 191 Länder ohne importierten Parteibestand.
- **7 amtliche Parteienregister-Einstiege**: jetzt einschließlich Elections New Zealand.
- **51 RSS-Quellen, 37 eingeschaltet**: zwei offizielle NZ-Beihive-Regierungsfeeds neu, RNZ-Politikfeeds als Rechteprüfungskandidat deaktiviert; zuletzt 34/37 erfolgreich, SH-Feeds und UN News fehlerhaft.
- **Neue langfristige technische Quellenhistorie**: maximale Aufbewahrung 180 Tage tatsächlicher Beobachtungen, tägliche Erfolgs- und Fehlermessungen je Feed, technische Fehlerserien, Wiederholungsversuche und ein mobiles Balkendiagramm. Es werden keine vergangenen 180 Tage erfunden.
- **Amtliche SH-RSS-Linkpräzisierung**, die bislang aber noch nicht zur Erreichbarkeit geführt hat.
- **Qualitätssicherung**: Python-Tests für Quellenausfälle und Historie; Browser-/Mobile-Checks des neuen Source-Health-Dashboards.

**Nicht vorhanden:** globale aktuelle Parteienvollständigkeit, amtliche nationale/kommunale Wahldaten, dauerhafte Produktionsgarantie oder rechtliche Freigabe.

[Technische Zuverlässigkeit](docs/RELIABILITY.md) · [195-Länder-Erfassung](docs/PARTY-COVERAGE.md) · [Versionsverlauf](CHANGELOG.md)

### v0.1.6 international country registry & multilingual evidence

- **62 primary-source party names (DE 32, CA 14, AU 16)**: Canada federal registrants, Australian federal and selected regional branch registrants; legal/administrative status remains time-dependent and the global data set is incomplete.
- **Primary party-register links for six countries**: DE/CA/AU/GB/SE/IN, with jurisdiction and legal distinction noted; UK, Sweden and India currently remain research leads without complete imported party data.
- **Wikipedia**: 27 checked article URLs for 23 separate parties in German, English and French; a direct source link is only shown when there is a reviewed association. Every party also has an explicit Wikipedia search in DE/EN/FR/ES/IT.
- **Weekly Wikimedia link monitor**: robots-aware and 403/429-respecting script, preserves original evidence, no Wikipedia API or copied content. First automatic technical availability result remains pending.
- **Verified browser layout**: CI and Chromium desktop/phone screenshots check regional/national party filters and multilingual Wikipedia interaction.

Details: [Media methodology](docs/MEDIA.md) · [Party model](docs/PARTIES.md) · [195-country coverage](docs/PARTY-COVERAGE.md).

### v0.1.5 modular YouTube searches + Wikipedia articles

- **Neun frei kombinierbare YouTube-Suchthemen** pro Partei (News, Wahlen, Interviews, Debatten, Parlamentsreden, Pressekonferenzen, Programme, Regionalpolitik, Allgemeines), plus Zeitraum und optionales Orts-/Themenstichwort.
- **18 geprüfte Wikipedia-Artikellinks**, jeweils eindeutig einer Parteikatalog-ID zugeordnet; für die übrigen 14 Datensätze nur eine klar markierte Wikipedia-Suchseite.
- **Quellenhygiene:** Wikipedia-Seiten sind keine amtlichen Parteistatusnachweise. YouTube-Suchen bestätigen keine Treffer, Videos oder offiziellen Kanäle.
- **Datenschutz:** kein YouTube-API-Schlüssel, keine YouTube-Einbettung, keine externe Wikipedia-Anfrage beim Öffnen der App. Externe Plattform wird nur bei bewusstem Nutzerklick besucht.
- **Mobile Panels, automatisierte Linktests und Browser-QA**; Details unter [MEDIA.md](docs/MEDIA.md).

### v0.1.4 worldwide parties and source intelligence

- **Partei-Entitäten:** 32 belegbare deutsche Parteibezeichnungen als Quellennamen-Kandidaten; 195-Länder-Raster mit 194 ausdrücklich noch nicht erfassten Ländern. Kein Eintrag wird automatisch als rechtlich aktive Partei oder vollständig verifiziert behauptet.
- **Recherche- und Such-Tags:** Originalname, Kurzbezeichnung, exakte und mehrdeutigkeitsbewusste Titelerkennung; Verbindung zum Newsroom ohne automatisch politische Bewertungen oder Präferenzprofile zu erzeugen.
- **Proportionale Quellenplanung:** eine Quellen-Rechercheaufgabe pro Partei (32 zunächst), amtliche und journalistische Quellen sowie Social Media nur nach URL-/Account-/Lizenzprüfung. Noch nicht 32 zusätzliche RSS-Feeds.
- **Nachhaltigkeit:** wöchentlicher GitHub-Workflow prüft lokale Quellenbelege, veraltete Reviewtermine, Katalogschema und 195-Staaten-Abdeckung. Er erzeugt keine ungeprüften Neugründungen.
- **Offline-Bulkimport:** lokale, lizenzgeprüfte CSV-Quellen können als separate Kandidaten-Staging-Dateien verarbeitet werden; ISO3-zu-ISO2 explizit mit geprüftem Crosswalk.
- **Keine API-Abhängigkeit für Nachrichten** und keine Social-Media-Scraper. Historische Party-Facts-/Wikidata-Dumps sind mögliche spätere Ergänzungsquellen mit entsprechender Prüfung.

**Wichtig:** Für langjährige Aktualität reicht GitHub-CRON allein nicht; neue Parteien und Rechtsstatus müssen aus aktuellen nationalen Quellen bestätigt werden. Eine vollständige globale Parteiliste ist noch nicht vorhanden.

### v0.1.3 source-linked political research signals

- **Verknüpfte Schlagzeilenrecherche**: ausdrücklich in Titeln genannte Länder/Orte und konservative Gruppen fast gleicher Titel unterschiedlicher Publisher; nie als nachgewiesenes Einzelereignis ausgegeben.
- **Bundesländerkarte mit Ortsnamen-Intensität**: nur Anzahl wörtlich erwähnter Ländernamen in aktuellen RSS-Titeln (0 / 1–3 / 4–9 / ab 10), keine Wahlergebnisse, Ereignisorte oder politische Bewertungen.
- **Datenqualität**: Quelle/Land-Zuständigkeit strikt von tatsächlichem Geschehensort getrennt, jedes Signal mit Originalartikel verknüpft.
- **805 aktuelle RSS-Titel / 83 direkte Ortsnennungen / 0 ausreichende Ähnlichkeitsgruppen** aus dem geprüften v3-Snapshot vom 10.11.2026 (20:55 UTC). 33 von 35 aktiven Feeds erfolgreich, zwei Schleswig-Holstein-Feeds bleiben defekt.
- **Geprüft**: automatisierte Python-Signaltests, JavaScript-CI, echte Desktop-/Phone-Browser-Screenshots.

**Grenzen:** Derzeit nur ein deutscher Ortsnamen-Pilot und heuristische Schlagzeilen-Ähnlichkeiten. Keine bestätigten Ereignisverknüpfungen, keine offizielle Kreis-/Gemeindekartografie oder Wahldaten. Siehe [Methodik](docs/SIGNALS.md).

### v0.1.2 monitoring and analytics

- **48 registrierte RSS-Quelleneinträge, 35 aktiviert**: inklusive aller 16 deutschen Bundesländer als regionale Quellen sowie EU-Primärquellen; NDR/BBC-Kandidaten aus Lizenzgründen zunächst deaktiviert.
- **Zweistufige ausfallsichere Abfragen**: parallele Erstversuche, transiente Fehler am Ende erneut; HTTP 403 und 429 werden respektiert; fehlerhafte Quellen blockieren keine anderen.
- **Aktueller geprüfter Snapshot**: 805 Titel, 33 erfolgreiche von 35 aktivierten Feeds, 2 ausgefallene Schleswig-Holstein-Feeds; Quellen- und Wiederholungsstatus sind sichtbar.
- **Wahl-Nachrichtenradar**: länderbezogene Stichworttreffer, Quellen-, Themen- und Zeitdiagramme; keine fiktiven Stimmen oder Hochrechnungen.
- **Mobile optimiert**: Grafiken nutzen bei geringer Bildschirmbreite besser lesbare Balkenlisten.
- **Original-Screenshots**: die [Browser-Visual-QA](https://github.com/chekento/politicsfeed/actions/workflows/visual.yml) prüft die echte Oberfläche am Desktop und Smartphone und speichert Screenshots im Workflow-Artefakt. Die vorherigen Designillustrationen sind keine Screenshots aus der App.

**Bisher nicht enthalten:** kommunale RSS-Vollständigkeit, valide globale Wahlresultate, 195 Länder mit eigenen Quellen, echte Android-Gerätetests und rechtliche Publikationsfreigabe.

### v0.1.1 visual modules
- **Newsroom-Diagramme:** echte Publisher-Feed-Titel und Datumsverteilung aus lokalen RSS-Daten; keine fiktiven Wahlwerte.
- **Interaktive Weltkarte:** 177 vereinfachte Natural-Earth-Polygone, verlinkt mit dem 195-Länder-Auswahlkatalog.
- **Deutschlandkarte:** alle 16 Bundesländer als klickbare Vektorflächen; Ahrensburg als ungefährer Ortsmarker.
- **Branding:** neuer SVG-App-Icon und animierter Ladebildschirm mit Offline-Grafik.
- **Open Data / Privacy:** lokale Karten-/Grafikdaten, keine externe Karten-API und keine öffentlichen OSM-Kachelserver.
- **Change Control:** vollständige Git-Historie mit jeder kleinen Änderung, CI und Statusdashboard im Repo.

**Wichtige Grenzen:** Die App ist privat, nicht öffentlich gehostet, besitzt keine amtliche Echtzeit-Wahlergebnisdatenbank und keine vollständige bundesdeutsche Gemeindekarte. Die v0.1.1-GeoJSON-Geometrien sind generalisiert und dürfen nicht für rechtlich genaue Grenzen verwendet werden. Eine betreiberspezifische Rechtsfreigabe steht aus.

---


**v0.1.0-alpha | 10 November 2026 | PRIVATE engineering preview**

A source-first, no-news-API political news PWA with a 195-state country selector and a Germany-deep regional navigator. It distinguishes fetched headlines from search shortcuts and from official election data. This release includes **no election result ingestion, no AI text generation, no analytics, and no political profiling**.

## Run locally

1. `python3 scripts/refresh.py` to attempt collecting headlines from a curated list of public RSS/Atom feeds.
2. `python3 -m http.server 8000`; open `http://localhost:8000`.
3. `python3 -m unittest discover -s tests -v` to run the ingestion tests.

The static PWA reads `data/news.json` and never makes client requests to news publishers. Research search links open an external search engine **only on explicit user click**. Scheduled refreshing is defined in `.github/workflows/refresh.yml`, but is not guaranteed to run until Actions is enabled.

## Security, ethics and release gate

No external JavaScript, cookies, trackers, remote fonts, embedded ads, accounts or political-opinion inference. All linked headlines stay with source attribution and original URLs. Date and fetch status are visible. No headlines or election numbers are fabricated.

**IMPORTANT**: The v0.1.0-alpha repository build is not a legally certified public release. Before public launch, supply a complete §5 DDG / §18 MStV imprint if applicable, controller-specific GDPR disclosures, review each source's terms and syndication rights, confirm hosting and processing details, and complete an editorial/legal review. See `docs/COMPLIANCE.md`. Do not mistake RSS headlines for verified facts or research shortcuts for ingested coverage.

## Status

| Capability | v0.1.0-alpha |
|---|---|
| 195 states (193 UN members + Holy See and Palestine) | Country picker |
| Germany -> Bundesland -> Kreis -> municipality | Schleswig-Holstein / Stormarn / Ahrensburg pilot navigator |
| Newsroom with search, country and source filters | Implemented for curated feed snapshot |
| Live research | Explicit external keyword search, not hidden crawler |
| Source controls | Client-side hide/show, no central user profile |
| Parties | Local research watchlist only; no invented register |
| Elections / live results | Official source directory only, NOT real-time results |
| Public deployment | Not configured; repository stays private |

This is a substantial initial scaffold, not the completed global coverage goal.





# PoliticsFeed – Work-Handoff ab 29.11.2026

Basis: development/election-archives-source-20261123, Stand 25.11.2026 nach Lab 0.1.38. Die Schätzung 65,5 % aus 92 Teilzielen bleibt bis zur erneuten Abnahme unverändert. Dieser Prep-Zweig enthält eine neue Discovery-Warteschlange und CSS-Motion-Vorbereitung, keine neue APK.

## P0 – Release und Betrieb
1. Aktuellen Entwicklungszweig und Prep-Diff vergleichen; vorhandene PRs nicht überschreiben. CI-Joblogs lesen, Ursachen der schnellen Abbrüche belegen; lokale Tests unabhängig ausführen.
2. Bestehende vier v1-Datenpakete und RSS-Snapshot über einen freigegebenen HTTPS-Host anbieten. Keine Zugangsdaten im Client. Atomare Publikation, ETag/Cache-Control, täglicher Healthcheck, Backups und Rollback über eine neue monotone Version. Fehler eines Providers dürfen keine anderen Pakete blockieren. Web-CORS und Android prüfen. Nicht öffentlich deployen ohne Betreiberfreigabe.
3. Quellenrechte, Datenschutz, Store-Unterlagen, Produktionssignatur abschließen. Vor Veröffentlichung physisches Samsung und TalkBack testen. Alte Alpha-Installation nicht durch inkompatibel signiertes Lab ersetzen.

## P1 – Daten
- config/source-discovery-20261125.json enthält 33 Recherchekandidaten insgesamt, einschließlich nationaler, regionaler und globaler Ansätze. Keine Aktivierung ohne exakten Endpoint, erfolgreiche Parserprüfung, Rechteprüfung und korrektes Ressortlabel. Ziel zuerst Länder ohne aktive nationale Quelle. Amtliche Quellen durch zulässige unabhängige Medien ergänzen.
- Parteien: 46 Länder ohne Namensbestand; vorhandene 149 Länder nach Rechtsstatus, Gültigkeit, Alias, Region und Primärbeleg prüfen. Historische Wahlbezeichnungen nie als aktuell registrierte Partei umdeuten.
- Regierung: Amtsinhaber, Ernennung, Amtsende, Ressort und offizielle Quellen getrennt vom Institutionseintrag; keine Vermutung bei fehlenden Daten.
- Wahlkalender: IFES nur nach Zugangs-/Nutzungsprüfung als Recherchehilfe, Wahlbehörde für Bestätigung. Getrennte Zustände angekündigt, bestätigt, verschoben, abgesagt, durchgeführt. Live-Zahlen nur aus geeigneter Quelle; vorläufig, amtlich, korrigiert, Hochrechnung und Umfrage getrennt; keine synthetischen Werte.
- Kommunal: OParl-Endpunkte prüfen, AGS-Zuordnung einzeln belegen, nur öffentliche Sitzungen und Dokumente; bei fehlenden Daten ehrlicher Leerzustand.
- Internationale Institutionen: vorhandene 20 Profile pflegen; Termine, Sitzungen und Gipfel getrennt von Wahlen. Keine falsche Zuordnung als nationale Partei.
- i18n: bestehendes Google-Translation-Staging nutzen; serverseitige Schlüssel, Quoten, Cache, Sprachliste dynamisch vom Anbieter, BCP 47 und RTL. Keine Behauptung aller Weltsprachen ohne Anbieterabdeckung.

## P2 – modernes Interface
Designbasis: neun dokumentierte Referenzansichten, zehnte Vorlage fehlt in bisherigem Audit. Navy/Teal, klare Datenhierarchie, responsive Karten; keine erfundenen Kennzahlen. Motion: 140 ms Eingabereaktion, 220 ms Detail-Einblendung, nur transform/opacity für Bewegung; kein künstlicher Live-Puls, keine Endlosschleifen; prefers-reduced-motion respektieren. CSS-Änderung auf diesem Zweig ist eine erste Vorbereitung, nicht visuell abgenommen.
Weiter: animierte Kartenübergänge auf ausdrückliche Navigation begrenzen, Diagramme nur beim belegten Datenwechsel aktualisieren, Nachrichten ohne Verlust von Leseposition nachladen, Wahlergebnisstatus mit Zeitstempel. Tests 360/390/834/1440 px, Landscape, RTL, Tastatur, reduced motion, offline, Fehlerzustände und große Kataloge. Animation darf weder Fokus noch Klickbarkeit verändern.

## Abnahme
- Vorher/Nachher-Screenshots je Ansicht, bestehende 50 Designkriterien einzeln bewerten.
- python3 scripts/check_local.py gemäß Repository-Anleitung; CI separat; neue Motion- und Provider-Tests hinzufügen.
- Echte Datenabdeckung und Softwareumsetzung getrennt zählen; nicht bestandene oder nicht durchgeführte Tests ausdrücklich kennzeichnen.
- APK erst nach Integrationsprüfung bauen, Quellcommit, Hash und Signatur dokumentieren; keine automatische Produktionsfreigabe.

## Ergänzung: automatischer Lückenaudit

`node scripts/coverage_audit.cjs` berechnet die Länderzeilen und Abdeckungszahlen direkt aus den vorhandenen vier Katalogdateien. Der Audit schreibt keine Produktionsdaten und kontaktiert keine Provider. `node tests/test_coverage_audit.cjs` prüft zwölf Assertions; die bestehende lokale Prüfroutine erkennt die Datei über test_*.cjs. Die Funktionslogik wurde mit Testfixtures und echten Katalogdaten ausgeführt, nicht jedoch der gesamte Node-/Browser-/Android-Build.

Stand vor Aktivierung weiterer Quellen: 195 Länder, 18 mit aktiv konfigurierten nationalen Feeds, 149 mit Parteikandidaten, 46 ohne beides, 0 vollständig auditierte Parteienregister. Die Discovery-Warteschlange ist keine Abdeckungsverbesserung, solange keine geprüften Datensätze aktiviert sind. Für Abu Dhabi liegt ein vom Anbieter dokumentierter RSS-Endpunkt vor; regionale Abdeckung nicht mit Bundesabdeckung gleichsetzen.

Nächster Schritt: Länder mit beiden Lücken zuerst prüfen; in Ländern ohne registriertes Parteiensystem einen amtlich belegten Sonderstatus erfassen statt fiktive Parteien anzulegen. Quellen mit exaktem Endpunkt in isoliertem Testabruf auf gültiges RSS/Atom, Datum, Attribution, Größenlimits und Nutzungsrechte prüfen. Keine Aktivierung allein aufgrund dieser Warteschlange.

## Erweiterung: historischer Namensbestand und weitere Massendatenquellen

- `data/staging/historical-electoral-labels-20261125.json`: 122 historische Wahlbezeichnungen in zehn im vorhandenen Register leeren Ländern, davon 106 aus IPU-Parline und 16 Kürzel aus der Wahlkommission Sambias. Kein aktueller Rechtsstatus. IPU CC BY-NC-SA 4.0, sambische Rechteprüfung offen; Sammelkategorien und zwei ausdrücklich unabhängige Listen aus Mali ausgeschlossen.
- `node scripts/historical_intake_preview.cjs`: validiert Länder ohne vorhandene Einträge, eindeutige Labels, Zeitstände, HTTPS-Quelle und Rechtehinweis; erzeugt nur Review-JSON. Neun Assertions der gleichen Funktionslogik mit realen Daten und manipulierten Negativfällen bestanden, kein kompletter Node-/CI-Lauf.
- 149/195 Länder aktuell, potenziell 159/195 nach Freigabe; 1672 aktive Katalogkandidaten, potenziell 1794 nach Freigabe und Dubletten-/Namensprüfung. Keine Fortschrittsgutschrift für Staging.
- Party Facts 2023: DOI 10.7910/DVN/TJINLQ, CC0, 7199 Core-Beobachtungen laut Dataverse-Metadaten. Archivabruf in aktueller Umgebung nicht möglich; keine Datensätze übernommen. Vor Import fixierte Ausgabe, Prüfsumme, ISO3-Crosswalk und vorhandenes stage_csv nutzen. PPEG, IDEA, CLEA, REPDEM, V-Party und weitere Anbieter in Discovery-Warteschlange; Überlappungen und Lizenzbedingungen prüfen. Keine Summierung überlappender Bestände als einzigartige Parteien.
- GDELT ist bereits in live-news.js implementiert; nicht als neue Funktion zählen. Nationale Quellen und ausländische Berichte über ein Land weiterhin unterscheiden.

## Ergänzung: öffentliche Community-Auswertung und Länderabdeckung

- Umfrage im Impressumsbereich, formal-deutsche Sie-Ansprache, serverseitige Sammlung und öffentliche aggregierte Ergebnisansicht; Betrieb deaktiviert bis HTTPS-Gateway, private Sammlung, Datenschutz und Abuse-Schutz abgenommen sind. Siehe [FEEDBACK.md](FEEDBACK.md). Keine Teststimmen im Produktivbestand.
- Quellenanalyse enthält nun einen interaktiven Länderabdeckungsbereich mit Filter, Suche und Sprüngen zu Quellen und Parteien. Die Matrix wird beim Rendern aus geladenem Katalog, letztem Snapshot und Parteienabdeckung berechnet, nicht aus einer statischen Schätzung. Aktueller Test der tatsächlichen Repository-Daten: 195 Länder, 18 mit aktiven national zugeordneten Feeds, 16 mit mindestens einem erfolgreichen Feed im Snapshot, 14 aktive internationale Feeds, 149 Länder mit Parteikandidaten und 46 doppelte Lücken. Fehlende Parteidaten werden als unbekannt, nicht als null Einträge dargestellt.
- Elf Assertions der exakt aus dem Repository bestätigten Matrixfunktion mit Testfixtures bestanden. Browser-/Android-Komplettlauf ausstehend. Neu: Android-Assetpaket schließt data/staging ausdrücklich aus; Packaging-Regressionstest ergänzt, nicht vollständig ausgeführt. Der Web-Deployment-Prozess muss Staging ebenfalls ausschließen.
- Fortschritt bleibt bis erneuter Prüfung der 92 gewichteten Teilziele unverändert. Datenvorbereitung zählt nicht als aktivierter Bestand. Nächste Schritte: UI-Browser- und Realgerätetest, Rechtefreigabe historischer Datensätze, dann kontrollierter Katalogimport und produktive Live-Feeds.

## Erweiterung: technische Prüfung dokumentierter RSS-Kandidaten

Die Recherchewarteschlange enthält jetzt 42 Kandidaten, davon zwölf mit konkretem, vom Anbieter dokumentiertem Feed-Endpunkt: zehn Abu-Dhabi-Fachfeeds (regionale Quelle), japanische Auslandsreisehinweise und Meldungen der singapurischen Umweltbehörde. Quellenbelege: [ADMO](https://www.mediaoffice.abudhabi/en/rss-news-feeds-abu-dhabi-media-office/), [MOFA](https://www.anzen.mofa.go.jp/c_info/oshirase_rss.html), [NEA](https://www.nea.gov.sg/rss/rss-feeds). Der Webabruf der drei exemplarischen Feed-URLs meldete nicht unterstützten XML-/RSS-Inhaltstyp; kein Nachweis erfolgreicher Parser-Verarbeitung. Weitere Schnittstellen: [Österreichisches Parlament](https://www.parlament.gv.at/services/hilfe/website-funktionen/rss-feeds), [Schweizer News Service Bund](https://www.admin.ch/de/nsb-schnittstellen), [Government.nl](https://www.government.nl/service/rss).

```sh
python3 scripts/probe_feed_candidates.py
python3 scripts/probe_feed_candidates.py --probe --id prep-20261125-5 --id prep-20261125-7 --id prep-20261125-17
python3 -m unittest discover -s tests -p test_feed_candidates.py
```

Standardmäßig offline; Netzprüfung nur nach expliziter ID-Auswahl, maximal zwölf Kandidaten je Lauf. Verwendet den bestehenden begrenzten RSS-Parser, überprüft HTTPS-Hostzuordnung, berichtet Status, Anzahl datierter Metadaten und jüngstes Veröffentlichungsdatum, speichert keine Titel und verändert keinen Produktivbestand. Rechteprüfung bleibt obligatorisch. Neue Unit-Tests hinterlegt, nicht ausgeführt. Kein neuer APK-Build, keine Produktionsaktivierung, keine Änderung der 65,5-%-Bewertung ohne erneute Abnahme.

## Erweiterung: historischer Parteiimport in das eigentliche Katalogformat

122 Namenskandidaten in zehn Ländern liegen jetzt zusätzlich in `data/staging/historical-party-delta-20261125.json` im bestehenden Parteidatensatzformat vor: eindeutige stabile IDs, Originalbezeichnungen, Wahl- und Abrufdatum, Quellenbeleg, Lizenzhinweis, Such-Tags; kein bestätigter Rechtsstatus und keine unbelegten Social-Konten. 106 IPU-Einträge mit CC BY-NC-SA-Hinweis und 16 sambische Einträge mit offener Rechteprüfung.

```sh
node scripts/build_historical_party_delta.cjs > /tmp/historical-party-delta.json
node scripts/create_historical_review_manifest.cjs noncommercial > /tmp/party-review.json
# Tatsächliche Quellen- und Rechteprüfung durch zuständigen Reviewer; keine Blankofreigabe.
node scripts/preview_reviewed_party_merge.cjs /tmp/party-review.json YYYY-MM-DD noncommercial > /tmp/party-merge-preview.json
```

Freigabedatei an SHA-256 der exakten Staging-Datei gebunden, einzeln geprüfte Quell- und Rechtebelege obligatorisch. Kommerzielle IPU-Nutzung erfordert separate Erlaubnis. Dubletten anhand ID und normalisiertem Namen/Alias im selben Land werden abgelehnt. Die Vorschau schreibt ausschließlich stdout, aktualisiert weder den produktiven Katalog noch seine Statistik. Nach tatsächlicher Freigabe die Vorschau im isolierten Arbeitszweig übernehmen, mit scripts/party_catalog.py validate und report alle abhängigen Dateien regenerieren, Live-Catalog-Validator und Browser-/Android-Tests ausführen. Kein aktueller Parteirechtsstatus wird aus historischen Wahldaten abgeleitet.

22 Assertions der Konvertierungs- und Freigabefunktionen in isolierter JS-Ausführung bestanden (einschließlich synthetischer Freigabe, nicht real). Kein tatsächlicher Freigabedatensatz, kein produktiver Import, kein vollständiger Node-/CI-Lauf. Potenzieller Bestand 1794 Kandidaten in 159 Ländern, aktiver Bestand unverändert 1672 in 149. Keine neue Gesamtbewertung.

## Historisches Parlamentswahlarchiv – 27.11.2026

Der vorhandene IPU-Katalog vom 22.11.2026 wurde im privaten Zweig unverändert als Referenzdatei `data/elections/history/parliaments-2026-11-22.json` gesichert. Er enthält 193 Länderberichte, 142 Länder mit mindestens einer numerischen Sitzangabe, 1071 Ergebniszeilen (8 explizite null-Sitzwerte), Wahlzeitraum 01.02.1994 bis 05.11.2026. Das ist ein Ausgangsbestand mit höchstens einem Wahlbericht pro Land und keine vollständige historische Wahlserie. Kein neuer externer Quellenabruf. IPU CC BY-NC-SA 4.0; kommerzielle Nutzung nur nach separater Genehmigung. Die Quelle und Lizenz bleiben in jedem generierten Länderpaket erhalten.

```sh
node scripts/collect_election_history.cjs data/elections/history/parliaments-2026-11-22.json > /tmp/election-history.json
node scripts/export_election_history.cjs /tmp/politicsfeed-history-new data/elections/history/parliaments-2026-11-22.json
node tests/test_election_history.cjs
```

Mehrere datierte Katalogstände werden anhand der Wahl-ID und normalisierter Ergebnisdaten zu einzelnen Beobachtungen zusammengeführt, nicht zu scheinbar neuen Wahlen. Abweichende Fassungen bleiben getrennt; fehlende oder unbekannte Sitzangaben werden nicht als Nullsitze interpretiert. Export erzeugt neue lokale Verzeichnisse mit Länderdateien, SHA-256 und einem Index; keine Veröffentlichung oder Überschreibung vorhandener Verzeichnisse. Pro Land derzeit 512 KiB Grenze; vor Überschreitung in Zeitabschnitte teilen. Archivquellen werden nicht in die APK eingebettet. Zwölf isolierte Assertions der Kollektionsfunktion mit tatsächlichem Repository-Referenzbestand bestanden. Vollständige Node-Export-/Packaging-/CI-/Browser-/Android-Tests nicht ausgeführt. Keine UI- oder Netz-Anbindung des Langzeit-Wahlarchivs in diesem Schritt, keine neue APK, kein Fortschrittswert ohne Neubewertung. Vor Deployment Rechte prüfen, autorisierten Host einrichten und Abruf mit Hash-/Schema-/Größenvalidierung sowie explizitem Offline-Verhalten implementieren.

## Wahlhistorie: bedarfsgesteuerter Client und Vergleichsansicht

Neue Module election-history.js und election-history-ui.js. Manuell ausgelöster Abruf im Parlamentsbereich unter dem bereits konfigurierten HTTPS-Live-Endpunkt: election-history/manifest.json und anschließend genau die Länderdatei mit inhaltshashgebundenem Dateinamen. Manifest maximal 256 KiB, Länderdatei maximal 512 KiB, 15 Sekunden UI-Timeout, keine Cookies, keine Referrer, keine Redirects, keine automatische Anfrage. WebCrypto-SHA-256 prüft die Bytes gegen den Index; der Hash beweist nicht die Authentizität des Indexes. HTTPS und vertrauenswürdiger Betreiber bleiben erforderlich. Keine persistente Archivkopie. Bei Fehler bleibt der zuvor gerenderte Stand verfügbar.

Der Export bleibt review_only_not_deployed. Vor realem Hosting muss der Betreiber die Lizenz- und Nutzungsrechte separat prüfen und dokumentieren; erst dann darf der Index den Status published_reviewed, reviewed_on und rights_basis erhalten. Der Client prüft die Metadaten, kann eine rechtliche Freigabe nicht selbst bestätigen. Keine Freigabe vorgenommen, keine produktiven Pakete veröffentlicht. Android-Netzabruf bewusst deaktiviert bis zur Prüfung und Implementierung des nativen Proxys; die UI-Module sind im Android-Assetvertrag enthalten. Neue UI-Texte zunächst Deutsch, Übersetzung und Barrierefreiheits-/Browserprüfung offen.

Vergleich zweier Archivfassungen bzw. mit dem geladenen Landesbericht. Exakte Quellbezeichnungen sind keine dauerhaften Parteiidentitäten; fehlender Eintrag und expliziter null-Wert bleiben von null Sitzen getrennt. Nur beidseitig numerische Werte ergeben eine Differenz. Sitzdiagramm bis 20 Gruppen, Tabelle vollständig, Vorläufigkeitskennzeichnung und Quellenlinks. Kein automatischer Koalitionsschluss. 16 isolierte Assertions bestanden; die tatsächlich gespeicherte JS-Datei wurde zusätzlich in isolierter JS-Ausführung geladen und validierte alle 193 vorhandenen Länderberichte mit synthetischem Freigabeindex (keine tatsächliche Lizenzfreigabe). Node-Regressionstests für Streaming und Hash-Manipulation angelegt, aber vollständiger Node-/Browser-/CI-/Android-Lauf noch nicht durchgeführt. Keine neue APK. Vorheriger gewichteter Gesamtstand 65,5 % nicht neu bewertet.

## Quellenprüfung – 27.11.2026

Die Discovery-Liste umfasst nun 51 Kandidaten (vorher 42), davon 23 mit konkreter Feed-Adresse. Elf Adressen sind in diesem Lauf direkt aus amtlichen RSS-Verzeichnissen belegt: sechs polnische Kanäle (BBN und UOKiK), zwei slowenische Regierungskanäle und drei UN-Geneva-Kanäle. Zehn lieferten dem Webabruf lediglich einen XML-/RSS-Content-Type, ein Kanal eine Challenge-Seite; kein XML-Inhalt wurde erfolgreich importiert. Die zwölf früher eingetragenen konkreten Adressen sind ausdrücklich als unverified gekennzeichnet, bis ihre Verlinkung beim Anbieter erneut tatsächlich geprüft ist. Dies präzisiert frühere Aussagen zur Quellenbestätigung. Probe-Script verlangt provider_link_confirmed, Tests entsprechend erweitert. Keine Aktivierung, keine Rechtefreigabe. Internationale UN-Kanäle zählen nicht als nationale Feedabdeckung. Regierungs- und Behördenmeldungen sind als solche zu kennzeichnen, nicht als unabhängige Presse. Vollständiger Python-/Netzwerk-/CI-Lauf ausstehend.

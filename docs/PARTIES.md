# PoliticsFeed · Internationaler Namen- und Parteienkatalog

Aktueller Entwicklungsstand: **640 quellenbelegte Namenskandidaten und parlamentarische Bezeichnungen in 45/195 Ländern**; 150 Länder ohne importierte Namen, kein Land vollständig auditiert. 47 amtliche Quellenverweise in 46 Ländern. Rechtsstatus und Social-Konten bleiben separat ungeprüft. [Jüngster Quellenimport und Grenzen](PARTY-INTAKE-2026-11-16.md) · [automatisch erzeugte Länderübersicht](PARTY-COVERAGE.md).

Neue Einträge kennzeichnen mit `entity_kind` den Ursprung als `parliamentary_label`, `registered_name` oder `manifesto_directory_name`. Das Feld behauptet keinen rechtlich überprüften Entitätstyp. `source.edition_on` ist das ausdrücklich belegte Ausgabedatum eines Dokuments, nicht Parteigründung, Aktivitätsbeginn oder Aktualitätsnachweis. Die Karten zeigen Quelle, Umfang und Ausgabe; unbekannter Geltungsbereich bleibt unbekannt. Ältere Einträge ohne diese Zusatzfelder bleiben kompatibel.

## Kernprinzip: Parteien als versionierte Entitäten

Der Katalog ist Grundlage für Quellenfindung, Nachrichtenrecherche und später belegte Wahlstatistiken. Eine Parteierwähnung in einem RSS-Titel ist kein Beleg für Parteistatus, Popularität, politische Unterstützung, Amtsinhaberschaft, Wahlzulassung oder Regierungsverantwortung.

## Historische Ausgangsbasis v0.1.4
- 195 Länder im Erfassungsplan (config/countries.json).
- 32 deutsche politische Parteibezeichnungen aus der Unterlagensammlung der Bundeswahlleiterin (data/parties.json), nicht das vollständige deutsche Verzeichnis und nicht alle kommunalen Wählervereinigungen.
- 1 Land mit ersten Kandidaten, 194 Länder ohne erfasste Datensätze; **unbekannt ist nicht null**.
- 0 im Projekt manuell geprüfte Statusbestätigungen und 0 verifizierte offizielle Social-Media-Konten.
- Quellenbeleg pro Eintrag: https://www.bundeswahlleiterin.de/parteien/unterlagensammlung/downloads.html.
- Die Unterlagensammlung begründet keine allgemeingültige rechtliche Parteianerkennung, und Kommunalparteien/Wählervereinigungen sind dort nicht vollständig erfasst: https://www.bundeswahlleiterin.de/parteien/unterlagensammlung.html.

## Neuer quellenbasierter Schritt v0.1.7-alpha

Neuseeland erweitert die Startbasis um **17 Namen** aus einer datierten Veröffentlichung der dortigen Wahlkommission zur **Parlamentswahl 2026** (9. Oktober 2026). Primärquelle: https://elections.nz/media-and-news/2026/candidate-and-party-lists-released . Dieser Nachweis ist eine offizielle Wahlparteienliste zum damaligen Stand, **nicht** die Aussage, diese Parteien seien für alle künftigen Wahlen unverändert registriert. Die offizielle Registerseite ist getrennt verlinkt.

Die internationale Datenbasis umfasst damit 79 Kandidateneinträge in vier Ländern (DE 32, CA 14, AU 16, NZ 17); 191 Länder sind noch ohne erfasste Parteidatensätze. Zu jeder Partei erzeugt der Audit eine eigene Quellen-Rechercheaufgabe. Die Zahl der tatsächlich aktivierten RSS-Feeds steigt nur, wenn eine Quelle überprüft und rechtlich zulässig eingebunden wird.

Neu sind außerdem zwei offizielle neuseeländische Regierungs-RSS-Quellen mit eindeutiger Lizenz-/Quellenangabe. Abrufe und Ausfälle werden jetzt in der auf tatsächlich beobachtete Tage begrenzten Quellenhistorie überwacht. Details: [RELIABILITY.md](RELIABILITY.md).

## Langfristiges Identitäts- und Gültigkeitsmodell
Jede Partei benötigt stabile ID, Land, geografische Zuständigkeit, Originalname, Abkürzung, Schreibvarianten, Such-Tags, Quellenbeleg, Erfassungsdatum, Prüfintervall, Rechtsstatus separat vom Erfassungsstatus und Gültigkeitsbeginn/-ende, soweit tatsächlich belegt. Namen und Beziehungen müssen später über historische Zeiträume (Gründung, Abspaltung, Fusion, Umbenennung, Auflösung, Regionalverband) versioniert werden. Nicht vorhandene Belege bleiben als unbekannt markiert.

Offizielle Accounts benötigen eine unabhängige Echtheits- und Quellenprüfung. Eine Schlagzeile oder ein Suchmaschinentreffer reicht nicht zur Verifikation einer Parteiwebsite oder eines Social-Media-Profils aus.

## Proportionaler Ausbau des Quellenuniversums
Die Datei data/party-source-plan.json führt pro Parteieintrag eine Rechercheaufgabe. Gesucht werden:

1. offiziell belegte Parteiquellen und RSS-/Atom-Feeds,
2. nationale und regionale Wahlbehörden,
3. Parlament und öffentliche Abstimmungs-/Sitzungsdokumente,
4. redaktionell unabhängige Berichterstattung,
5. Social-Media-Kanäle erst nach Authentifizierung und Nutzungsrechtsprüfung.

Der Plan wächst automatisch mit jedem neu hinzugefügten Parteieintrag. **Ein offener Quellensuchauftrag ist keine bereits aktivierte Newsquelle.** Neue Feeds werden erst nach Echtheits-, Nutzungsrechts-, robots-/ToS- und Zuverlässigkeitsprüfung in config/sources.json aktiviert. Keine Bezahlung für Nachrichten-API-Provider ist erforderlich.

## Offline-Bulkimporte ohne laufende Fremd-API
Beispielbefehl zur Vorbereitung eines lokal vorhandenen und zulässig lizenzierten CSV-Datensatzes:

    python scripts/party_catalog.py import-csv --input party-candidates.csv --dataset example --source-url https://example.org/source --licence CC0

Die Eingabe muss country,name enthalten. name_short und partyfacts_id sind optional. ISO-3-Länderangaben (z. B. DEU) benötigen eine lokal geprüfte Konvertierungstabelle:

    --country-crosswalk config/verified-iso3-map.json

Unbekannte ISO-3-Werte dürfen nicht als gültige ISO-2-Werte interpretiert werden. Importe erzeugen nur separate Staging-Kandidaten, ohne neue Daten automatisch in den für Nachrichten verwendeten Hauptkatalog zu übernehmen. Ein kontrolliertes Review vor einer Zusammenführung ist erforderlich.

### Langfristige Referenzquellen
- Party Facts, https://partyfacts.herokuapp.com/download/ – internationale Forschungsdaten mit historischen Parteien und Selektionskriterien; keine Weltvollständigkeitsgarantie. Das Harvard-Dataverse-Archiv der Version 2023 ist ausdrücklich CC0: https://doi.org/10.7910/DVN/TJINLQ. Diese Version ist nicht automatisch 2026 aktuell.
- Wikidata stellt strukturierte CC0-Dumps bereit, https://www.wikidata.org/wiki/Wikidata:Database_download; die Daten sind nicht in jedem Fall amtlich verifiziert.
- ParlGov bietet CSV-Downloads historischer Parteidaten an, https://www.parlgov.org/data-info/; Redistribution und Aktualität müssen separat geprüft werden.
- Amtliche nationale Wahl-/Parteibehörden haben Vorrang für gegenwärtige Rechts- und Zulassungsstatus. Kommunale und regionale Partei-/Wählerlisten benötigen besondere Erfassung.

## Verknüpfungen zu YouTube und Wikipedia (v0.1.5-alpha)

Die Parteienkarten bieten jetzt neun modulare, vom Nutzer auszulösende YouTube-Suchthemen mit Zeitraum und freien Zusatzstichwörtern. Diese Links sind **keine bestätigten Videos oder offiziellen Parteikanäle**, sondern reine externe Suchanfragen. Wikipedia wird durch ein **separates Linkregister** zugeordnet: 18 direkte, öffentlich überprüfte deutschsprachige Artikel; bei anderen Einträgen nur eine deutlich gekennzeichnete Suche. Ein Wikipedia-Artikel bestätigt nicht automatisch einen aktuellen rechtlichen Parteistatus.

Vollständige Quellen-, Datenschutz- und Medien-Methodik: [MEDIA.md](MEDIA.md).

## Nachhaltige Aktualisierung
Die geplante GitHub-Actions-Aufgabe unter .github/workflows/party-audit.yml läuft montags um 04:29 UTC und bei Datenänderungen. Sie validiert 195-Länder-Abdeckung, eindeutige IDs, Quellenbelege und lokale Tags und aktualisiert den Abdeckungsreport und die Rechercheaufgaben pro Partei.

Abgelaufene Reviewtermine erscheinen als Workflow-Warnung. Ein solcher Check entdeckt keine neuen Parteigründungen von selbst. Für langjährige Aktualität sind kontinuierliche nationale Quellenpflege, Monitoring, Ersatzquellen, Verantwortliche, Backups und jährliche Qualitätssicherung erforderlich. GitHub-CRON ist kein garantierter Echtzeitdienst.

Personalisierte Merkliste und Recherchefokus werden nicht serverseitig zur politischen Profilbildung verwendet; dauerhafte lokale Speicherung erfordert ausdrückliche Nutzerentscheidung.

## Verfügbare technische Tests
- data/party-coverage.json: 195-Länder-Raster mit unbekannten Parteienzahlen.
- tests/test_party_catalog.py: Quellen, Status, ISO3-Zuordnung, lizenzpflichtige Staging-Importe, Kollisionsprüfung.
- tests/test_parties.cjs: exakte Texttreffer, keine Zuordnung mehrdeutiger Wörter und Kurzkürzel, keine fiktiven Social-URLs.
- docs/PARTY-COVERAGE.md: öffentlich lesbare Erfassungslücken pro Land.
- docs/ANALYTICS.md: strikte Trennung von Titeln, Wahlresultaten und Datenständen.

**Release-Gate:** Vor öffentlicher Nutzung Quellen- und Datenschutzrechte prüfen; kein ungeprüftes politisches Targeting, keine automatische Wahlempfehlung und keine behauptete vollständige Weltparteienliste.


## Historische Parteienentwicklung – 27.11.2026

`data/party-history.json`: sieben quellenreferenzierte Ereignisse in DE, CA und GB (vier Zusammenschlüsse, zwei Namenswechsel bzw. Namensverwendungsereignisse, eine Gründung). Quellen: bpb, MDR, Bundesverfassungsgericht, kanadisches Unterhaus, Liberal Democrat History Group. Das britische Ereignis von Oktober 1989 bezeichnet die Annahme der Kurzbezeichnung, nicht einen gesondert geprüften Registerwechsel. Das kanadische Datum 07.12.2003 bezeichnet die Registrierung nach Fusion, nicht beide internen Zustimmungsbeschlüsse. Monatsgenaue Angaben werden nicht durch erfundene Tagesangaben präzisiert. Keine automatische rechtliche Gesamtrechtsnachfolge, kein neuer Rechtsstatus, keine neue Katalogpartei und keine Verknüpfung nur aufgrund von Namensähnlichkeit. Dauerhafte historische Entitäts-IDs und redaktionell belegte Querverweise zum heutigen Katalog bleiben ein Folgeprojekt. Abspaltung und Auflösung im Modell unterstützt, noch keine realen Einträge dieser Typen.

In der Parteizentrale erscheinen responsive historische Ereigniskarten mit Vorher-/Nachher-Namen, Ländern, Typfilter, übernommener Namenssuche, Datumsgenauigkeit, Quellenlink und schrittweisem Nachladen von je 20 Karten. Neue Texte zunächst Deutsch. Optionaler Live-Zusatz history im Parteienpaket; getrennte Revisionsschlüssel für den Hauptkatalog und historische Ereignisse, bisherige Zusatzdaten bleiben bei Legacy-Paketen erhalten. Kein kryptografischer Schutz gegen Inhaltsänderung unter gleicher Ereignis-ID. Offline-Android-Ressourcen vorgesehen; keine neue APK. 15 isolierte Assertions der gespeicherten JS-Datei und vier Live-Revisionsprüfungen mit synthetischem Hauptregister (URL-Testshim) bestanden. App-Syntax in JS-Isolate geprüft; vollständige Node-, CI-, Browser- und Android-Tests nicht ausgeführt. Keine neue Gesamtfortschrittsbewertung. Datenrechte, Übersetzung, echte Verknüpfung mit Parteien-IDs und produktives Hosting offen.

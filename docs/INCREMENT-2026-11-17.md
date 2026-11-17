# PoliticsFeed Lab 0.1.28 · 17.11.2026

## Umgesetzte Funktionen

- **OpenStreetMap-Straßenkarte:** Im World Atlas pro Ansicht ausdrücklich einschaltbar. Zoom 2–18, Verschieben mit Maus/Touch, Pfeiltasten, Plus/Minus und Rücksetzen. Bei Länder-/Bundeslandauswahl wird die vorhandene Polygongeometrie für den ersten Ausschnitt verwendet. Kein GPS, keine automatische Geokodierung und keine erfundenen Ereignismarker. Nur sichtbare Rasterkacheln, normale HTTP-Zwischenspeicherung, sichtbare Attribution und eigener Android-User-Agent. Ausschalten oder Navigation beendet die Kartenansicht. Ohne Verbindung bleiben die vorhandenen lokalen Vektorkarten verfügbar.
- **Eigene Feed-Dateien:** Persönlichen HTTPS-Quellenlink anlegen und „RSS-Datei importieren“ wählen. RSS 2.0, Atom und RDF werden lokal geprüft. Vorschau, ausdrückliche Übernahme, Abbrechen und bestätigtes Entfernen sind vorhanden. Titel erscheinen mit Kennzeichnung im Newsroom und nehmen an Suche, Quellen-/Länderfilter und Sortierung teil. Erneuter Import ersetzt den Bestand derselben Quelle. Maximal 2 MiB, 300 Titel je Feed und 20 Feeds. Keine Volltexte, keine DTD/Entities, keine unsicheren Links. Nur Sitzungsspeicher; Neuladen verwirft diese Titel. Einstellungen exportieren keine importierten Artikel. Eigene URLs werden weiterhin nicht automatisch live abonniert.
- **Android-Direktabruf:** „Live-Feeds jetzt aktualisieren“ im Newsroom oder in den Einstellungen ruft die aktivierten, fest eingebauten Feeds nach einer nativen Bestätigung ab. Kein Snapshot-Server nötig. HTTPS und erlaubte Quellendomänen einschließlich Weiterleitungen werden geprüft; vier parallele Abrufe, Größen-/Zeitlimits und sichere XML-Verarbeitung. Persönliche URLs, Standort, Suchbegriffe und Merkliste werden nicht gesendet. Einzelne Fehler bleiben sichtbar; ältere Titel erhalten `stale`, vollständiger Ausfall ersetzt keinen letzten gültigen Snapshot. Ergebnis wird atomar gespeichert und bei geöffneter App ohne Verlust der laufenden Filter-/Import-Sitzung übernommen. Keine neue Hintergrundautomatik.
- **Quellenbestand:** 73 Einträge, 56 aktiviert, 18 nationale Quellenländer statt 11. Neu BE, CZ, FR, GR, ID, RO und ZA. Nur tatsächlich erfolgreich geprüfte Feeds wurden aktiviert. Indien lieferte einen leeren Feed; NL lieferte am geprüften Pfad 404; MY war nicht zuverlässig erreichbar. Diese Kandidaten wurden nicht aktiviert.
- **Kompatibilität:** Leerzeichen in amtlichen PDF-Links werden als `%20` gespeichert. Der Fehler wurde beim tatsächlichen Abruf entdeckt und im Python-Importer sowie im Android-Parser mit Regressionstests abgesichert.
- **Sprachen:** Neue Kartentexte, Dateiimport und Direktabruf-Erklärungen sind in DE/EN/FR/ES enthalten. Das ist keine vollständige Lokalisierung der bestehenden Gesamt-App.

## Daten und Grenzen

Der Snapshot vom 17.11.2026 enthält 1.257 Titel, darunter 30 ältere Cache-Titel. 55 von 56 aktivierten Feeds waren in diesem Abruf erfolgreich; UN World war nicht erreichbar. Das ist eine Abrufbeobachtung und keine dauerhafte Verfügbarkeitsquote. Amtliche Quellen sind institutionelle Selbstauskünfte, keine vollständige oder ausgewogene Medienabdeckung eines Landes.

Die bestehende Rubrik mit 92 Teilzielen ergibt **57,1 %** gegenüber zuvor **55,5 %**. Gewichte wurden unverändert gelassen. Der Zuwachs stammt aus der gemessenen Länderfeed-Abdeckung und der implementierten OSM-Ebene. Dateiimport und manueller Android-Direktabruf werden zusätzlich dokumentiert, ohne einen produktiven automatischen Snapshot-Dienst oder beliebige persönliche Live-Abos als erledigt zu werten.

Offen bleiben insbesondere flächendeckende nationale/regional-kommunale Quellen, vollständige Parteien-/Kabinettsdaten, amtliche Kreis-/Gemeindegeometrien, internationale Wahlarchive und echte Live-Auswahlresultate, produktive Google-Übersetzung, der zentrale automatische Snapshot-Dienst und die physische Samsung-Abnahme. Die zehn ursprünglichen visuellen Referenzen sind hier weiterhin nicht verfügbar; kein neuer Screenshot-Abgleich wird behauptet.

## Prüfung

Die neue Browser-Suite verwendet ausschließlich simulierte Kartenkacheln. Sie prüft Einwilligung, Zoom/Tastatur, Ausschalten, Herkunft und Seitenwechsel sowie Import/Abbruch/Ersetzen/Löschen in 360, 390, 834 und 1440 Pixeln. Sie lädt keine echten OSM-Kacheln zum automatisierten Verschieben oder Zoomen. Die neun plus ergänzten nativen Tests prüfen Feed-Ziele, XML-Formate, Größen-/Titel-/Zeitlimits, Links, Cache-Fallback und vollständigen Ausfall. Reale Netzwerkprüfungen des Java-Collectors und der abschließende Build werden im Auslieferungsbericht separat ausgewiesen.

## Primärbelege

- [OSM-Kacheln und Nutzung](https://operations.osmfoundation.org/policies/tiles/)
- [Belgische Bundesinformationen und RSS](https://news.belgium.be/en)
- [Tschechischer amtlicher RSS-Hinweis](https://vlada.gov.cz/cz/urad-vlady/poskytovani-informaci/poskytnute-informace-na-zadost/informace-tykajici-se-uradu-vlady-cr-219687/)
- [Frankreich: RSS und Quellenkennzeichnung](https://www.service-public.gouv.fr/P10008)
- [Griechisches Ministerium: RSS-Verzeichnis](https://civilprotection.gov.gr/rss)
- [Indonesisches Kabinettssekretariat](https://setkab.go.id/)
- [Rumänische ANAF: RSS-Verzeichnis](https://static.anaf.ro/static/10/Anaf/Informatii_R/rss_anaf.htm)
- [Südafrika: SAnews und Herkunftshinweis](https://www.sanews.gov.za/content/sa-news)
- Maschinenlesbare Einzelbeobachtungen: [FEED-INTAKE-2026-11-17.json](FEED-INTAKE-2026-11-17.json).

## Tatsächlicher Netzwerkabruf des Java-Collectors

Der gleiche Java-Parser/Collector wurde auf JDK 17 gegen den eingebauten Katalog ausgeführt: **55/56 aktive Feeds erfolgreich**, ein zurückgewiesener UN-World-Abruf, 30 als älter markierte Cache-Titel. Der erzeugte Gesamtdatensatz besteht den Snapshot-Validator. Dies prüft echte HTTPS-Abrufe und die gemeinsame Java-Verarbeitung, aber weder Android-Gerät noch Samsung-WebView. [Maschinenlesbarer Nachweis](NATIVE-RSS-VERIFICATION-2026-11-17.json).

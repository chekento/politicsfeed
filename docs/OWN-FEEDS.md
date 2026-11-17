# Eigene Nachrichtenquellen direkt abrufen · Lab 0.1.30

Unter **Quellen → Persönliche Quellenwerkzeuge** einen eigenen öffentlichen HTTPS-Feed eintragen. **Feed jetzt abrufen** öffnet den Dialog; erst **Jetzt abrufen und Vorschau** startet einen einmaligen Abruf. Quellengebiet selbst zuordnen, Vorschau ansehen und **In dieser Sitzung übernehmen** wählen. Abbrechen übernimmt nichts. Eine Wiederholung ersetzt den Sitzungsbestand derselben Quellenadresse, statt Dubletten anzuhängen.

Die Titel lassen sich im Newsroom suchen, nach Quelle/Land filtern und priorisieren. Ein Direktabruf ist gegenüber einem Dateiimport gekennzeichnet. Persönliche Quellen werden als solche bezeichnet, ohne ihnen einen geprüften journalistischen Status zuzuweisen. Veröffentlichungs- und Ladezeit bleiben getrennt; fehlende Veröffentlichungszeiten bleiben unbekannt. Die selbst gewählte Länderzuordnung ist kein amtlicher Geografiebeleg.

## Umfang

- RSS, Atom und RDF; höchstens 2 MiB pro Abruf, 1.500 Einträge vor Auswahl, 300 verwendbare Titel je Quelle, 20 Sitzungsfeeds.
- Nur Titel, sichere HTTPS-Artikellinks und Zeitangaben; keine Artikelvolltexte und keine ausgeführten Feed-Skripte.
- Nach der Vorschau bewusste Sitzungsübernahme. Ohne neue Übernahme ändern fehlgeschlagene, ungültige oder abgebrochene Abrufe keine vorhandenen Titel.
- Keine automatischen/periodischen Abos. Artikelbestand endet beim Neuladen; persönliche Quellenlinks folgen weiterhin der freiwilligen lokalen Speichereinwilligung. Einstellungsdateien enthalten keine übernommenen Artikel.
- Einmaliger Abruf übermittelt die IP-Adresse an den Anbieter. Keine Cookies, Standortdaten, Merklisten oder Suchbegriffe. Keine Anmeldung und keine Sperrumgehung.
- Browser: direkter Abruf nur mit erlaubtem CORS-Zugriff des Anbieters; Weiterleitungen werden abgewiesen. Bei Netzwerk-/CORS-Fehlern bleibt der Dateiimport verfügbar.
- Android: explizite Navigation aus dem gebündelten Dokument mit Nutzergeste. Nur öffentliche HTTPS-Domains, keine Zugangsdaten, Ports, IP-Literale oder nichtöffentlichen DNS-Ziele. Bis zu drei Weiterleitungen innerhalb derselben Domain. 403/429 werden respektiert; keine automatischen Wiederholungen.
- Android-Antwortbytes werden einmalig über einen kurzlebigen lokalen Ergebnisweg übernommen. Der JavaScript-Rückruf enthält nur die Anforderungskennung und einen Status. Remote-XML wird nie in ausführbaren JavaScript-Code eingebettet.

## Prüfungen

`tests/user_feed_ui.py` prüft 360/390/834/1440 Pixel, erst nach Klick gestartete Abrufe, Vorschau/Abbruch/Übernahme, 429, Netzwerkfehler, ungültiges XML, Größenlimit, erneuten Abruf, Sitzungslöschung, Suchintegration und Cookies/Referrer-Abwesenheit. `tests/extensions_ui.py` deckt den gemeinsam genutzten XML-Parser zusätzlich mit RSS/Atom/RDF, DTD/Entities, Duplikaten und Datumslimits ab.

`tests/test_user_feed.cjs` prüft die native Anforderungszuordnung, lokale Ergebnisübernahme, unbekannte/doppelte Antworten, Abbruch, Timeout und Fehler. `UserFeedFetchTest.java` prüft URL-/DNS-Regeln, deklarierte und gestreamte Größenlimits, leere Antworten und Zeitbudget.

Die physische Samsung-/WebView-Abnahme bleibt separat offen; lokale Tests bestätigen keinen produktiven Dauerbetrieb. Die weltweite kuratierte Länderabdeckung wächst durch persönliche Quellen nicht automatisch.

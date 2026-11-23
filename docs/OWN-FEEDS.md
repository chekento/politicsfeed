# Eigene Nachrichtenquellen · Lab 0.1.31

Unter **Quellen → Persönliche Quellenwerkzeuge** einen öffentlichen HTTPS-Feed eintragen. **Feed jetzt abrufen → Jetzt abrufen und Vorschau → In dieser Sitzung übernehmen** lädt einmalig Titel. Quellengebiet selbst zuordnen; Abbrechen übernimmt nichts. Eine Wiederholung ersetzt dieselbe Quelle ohne Dubletten. Dateiimport von RSS/Atom/RDF bleibt ebenfalls verfügbar.

## Neue Optionen

Nach Freigabe der lokalen Speicherung unter **Einstellungen** sind zwei getrennte Optionen verfügbar:

- **Diese Quelle bei geöffneter App alle 15 Minuten aktualisieren**: je Quelle ausdrücklich einschalten. Der erste automatische Abruf folgt frühestens 15 Minuten nach Aktivierung beziehungsweise letztem übernommenen Abruf. Nur bei sichtbarer App und bestehender Verbindung; maximal ein eigener Abruf gleichzeitig. Beim Start und bei Rückkehr wird auf Fälligkeit geprüft. Keine Hintergrundaufgabe oder garantierte minutengenaue Ausführung.
- **Übernommene Titel auf diesem Gerät behalten**: optionaler Cache für Titel, HTTPS-Links und Datumsangaben; bis zu 50 Titel pro Quelle, 20 Quellen und insgesamt 1 MiB. Bei Erreichen des Gesamtlimits werden weniger Quellen gespeichert. Aktuelle Sitzung: weiterhin bis zu 300 Titel je Feed. Ohne Cache endet der Artikelbestand beim Neuladen. Die Einstellungsdatei enthält weder Titel noch Abrufberechtigungen.

Fehler löschen den letzten Bestand nicht. Vorhandene Titel werden als älter gekennzeichnet; erneuter Versuch frühestens nach 30 Minuten, bei weiteren Fehlern nach 60 Minuten. Das Abschalten eines Abos stoppt laufende Übernahmen; verspätete Antworten dürfen nichts zurückschreiben. Der letzte Titelbestand bleibt nutzbar. Entfernen einer Quelle löscht auch deren Importbestand, Cache und Abo. Bearbeiten einer Quelle beendet deren bisheriges Abo und entfernt alte Titel; anschließend bewusst neu abrufen und abonnieren.

Das Ausschalten des Titelcaches entfernt gespeicherte Titel, behält aber aktuelle Sitzungstitel. Widerruf der lokalen Speicherung entfernt den gespeicherten Titelcache und alle Abo-Freigaben. Bereits geladene Titel bleiben bis zum Schließen in der Sitzung. **Lokale Einstellungen löschen** entfernt zusätzlich diese Sitzungstitel. Einstellungsimport startet keine Abos und leert den bisherigen persönlichen Feedbestand.

## Abruf und Datenumfang

- Nur Titel, sichere HTTPS-Artikellinks und Zeitangaben; keine Artikelvolltexte und keine ausgeführten Feed-Skripte. Höchstens 2 MiB pro Abruf, 1.500 Einträge vor Auswahl und 20 gleichzeitig übernommene Feeds.
- Anbieter sehen beim Abruf die IP-Adresse. Keine Cookies, Geräteorte, Merklisten oder Suchbegriffe. Kein Login und keine Sperrumgehung.
- Browser: direkter Abruf benötigt CORS-Freigabe der Quelle; Weiterleitungen werden abgewiesen. Dateiimport bleibt bei Netzwerk-/CORS-Fehlern verfügbar.
- Android: manuelle Abrufe erfordern eine Nutzergeste. Für automatische Abrufe prüft Android zusätzlich eine separat gespeicherte, per Nutzergeste freigegebene Quellenadresse, sichtbare Activity und einen Mindestabstand von 15 Minuten. Widerruf löscht die Freigabe. Bestehende URL-/DNS-Prüfungen bleiben aktiv: nur öffentliche HTTPS-Domains, keine Zugangsdaten, Ports, IP-Literale oder privaten Netzwerkziele. Bis zu drei Weiterleitungen innerhalb derselben Domain.
- Android-Antwortbytes werden einmalig über einen lokalen Ergebnisweg übernommen. Remote-XML wird nie in ausführbaren JavaScript-Code eingebettet.
- Quellen-/Länderzuordnung bleibt eine persönliche Rechercheeinstellung, kein amtlich bestätigter Ereignisort und keine Erweiterung kuratierter Länderabdeckung.

## Prüfungen und verbleibende Abnahme

`tests/feed_subscriptions_ui.py`: 360/390/834/1440 Pixel, getrennte Einwilligungen, keine automatischen Erstabrufe, Wiederherstellung, Fehlerbestand, Backoff, offline/unsichtbar, Abbruch mit verspäteter Antwort, Cache aus, Schema-/Link-/Titelgrenzen, Speicherfehler und Widerruf. `tests/user_feed_ui.py` und `tests/extensions_ui.py`: manuelle Übernahme, Parser und Fehlerwege. `tests/test_user_feed.cjs`: native Anforderungszuordnung, doppelte Antworten, Abbruch und Timeout.

`OwnFeedPolicyTest.java` prüft native Vordergrund-/Freigabe-/Intervallregeln. Ein lokaler Java-Test ersetzt keinen tatsächlichen Android-WebView-Test. Physische Samsung-/TalkBack-Abnahme und Dauerbetrieb mit echten Anbietern bleiben offen.

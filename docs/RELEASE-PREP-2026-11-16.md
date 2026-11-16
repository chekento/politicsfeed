# Lokale Releasevorbereitung · 16.11.2026

Ziel des Nutzers: eine veröffentlichbare Version am 17. oder 18. November. Der folgende technische Zwischenstand trennt den eigenständig ausführbaren Buildweg von einer bereits freigegebenen Produktionsversion.

## Lokaler Ausführungsweg

Die Werkzeuge wurden tatsächlich installiert und gestartet: Android SDK Plattform 35, Build Tools 34.0.0, Gradle 8.10.2 und Temurin JDK 17.0.21+9. Gradle-Archiv wurde gegen den vom Anbieter veröffentlichten SHA-256 geprüft; das JDK gegen die Prüfsumme aus den Adoptium-Paketmetadaten. Der Testbrowser ist das offizielle Chrome Headless Shell 157.0.8103.78. Der ältere Playwright-Download war erfolglos, der offizielle aktuelle Chrome-for-Testing-Download funktioniert. TLS-Prüfung bleibt aktiv; das JDK verwendet den bereits vorhandenen System-Truststore dieser Umgebung.

Erster vollständiger lokaler Build mit `testDebugUnitTest` und `assembleDebug` erfolgreich. Acht Java-Validator-Tests bestanden. Danach werden die endgültigen Web-/Datenressourcen erneut paketiert und der ausgelieferte APK-Inhalt über sämtliche eingebetteten Hashes geprüft. Ein SDK-/Browserstart allein gilt nicht als bestandene Funktionsabnahme.

## Testinstallation

`-PpoliticsfeedPreview=true` erzeugt eine getrennte Testinstallation:

| Eigenschaft | Wert |
| --- | --- |
| Anwendung | PoliticsFeed Test |
| Paketkennung | `cloud.kosch.politicsfeed.preview` |
| Version | `0.1.26-alpha-preview` |
| Versionscode | 26 |
| Signierung | lokale Debug-Testidentität; nicht die bisherige CI-Alpha-Signatur |

Diese APK kann neben der bisherigen Alpha installiert werden. Sie ist kein direktes Update der alten Paketkennung und übernimmt deren private Einstellungen nicht automatisch. Der bestehende freiwillige Profilexport/-import bleibt verfügbar. Keine automatische Deinstallation, keine Löschung und keine behauptete Signaturkontinuität. Standardbuilds ohne das Preview-Argument behalten ihre bisherige Paketkennung und Bezeichnung.

## Enthaltene Arbeit

640 Namenskandidaten in 45 Ländern mit 47 Quellenlinks für 46 Länder; 213 neue Namen und sichtbare Evidenzgrenzen. 60er-Nachladen, vollständige Katalogsuche, Länderrahmen gegen Kürzelkollisionen, Fokus/Reset, 253 Offline-UI-Schlüssel in vier Sprachen. [Datenaufnahme](PARTY-INTAKE-2026-11-16.md).

RSS-Abruf vom 16.11.2026 um 15:12 MEZ: 49 aktivierte Feeds, 47 erfolgreich, zwei fehlgeschlagen; 1.141 frische und 50 ausdrücklich ältere Cache-Titel (1.191 insgesamt). Nationale Feed-Abdeckung bleibt 11 Länder. Der erneuerte JSON-Stand ist kein produktiver dauerhafter Aktualisierungsdienst. Ohne konfigurierten HTTPS-Endpunkt aktualisiert die native App nicht automatisch aus GitHub; Live-Recherche und manuelle Snapshot-Importe sind getrennte Funktionen.

Die Browserprüfung entdeckte einen tatsächlichen Tablet-Überlauf der Themen-Seitenleiste mit frischen Nachrichtentiteln. Die Grid-Spalten wurden begrenzt, ohne Inhalte auszublenden. Die Abnahme wird mit dem korrigierten Layout wiederholt.

## Erreichte Prüfungen

Alle zehn vorhandenen Browser-Suiten bestehen lokal mit dem korrigierten Layout: responsive Gestaltung, Bedienung/Performance, Suche, Lokalisierung/RTL, Snapshot-Abgleich, Themes/Kontrast, Wahlansichten, umfassender Smoke-Test, Interaktionsaudit und Live-Recherche. Die Prüfungen umfassen je Suite die vorhandenen Telefon-/Tablet-/Desktopbreiten bis 1440 CSS-Pixel; zusätzliche i18n-Fälle prüfen Thai-Originalnamen, englische Aliase, Quellenhinweis und Fokus/Reset. Kontrollierte Live-Recherche-Antworten sind kein Nachweis dauerhafter externer Providerverfügbarkeit.

20 JavaScript-Suiten, 68 Python-Tests und acht Java-Validator-Tests bestehen. Der Auslieferungsprüfer kontrolliert zusätzlich jeden eingebetteten Datei-Hash und lehnt fehlende oder veränderte Assets ab; nur eine vorhandene Manifestdatei genügt nicht mehr. APK-Signatur, tatsächliche Test-Paketkennung, Version und alle eingebetteten Assets werden vor dem bereitgestellten Download unabhängig geprüft. Keine Behauptung einer bereits erfolgten physischen Samsung- oder ursprünglichen Referenzbild-Abnahme.

## Weiter offene Freigabepunkte

Physische Samsung-Abnahme, ursprüngliche zehn Bildvorlagen für einen belastbaren direkten Vergleich, produktiver HTTPS-Snapshot-Endpunkt, produktive Übersetzungsanbindung, Produktions-/bisherige Alpha-Signatur sowie vollständige globale Parteien-, Regierungs- und Wahldaten. GitHub-Actions-Prüfläufe waren vor der Runner-Zuweisung blockiert; lokale Ergebnisse werden separat dokumentiert und nicht als erfolgreiche Actions-Läufe ausgegeben. Letzte regulär veröffentlichte Alpha bleibt 0.1.25, bis eine neue tatsächliche Veröffentlichung erfolgt.

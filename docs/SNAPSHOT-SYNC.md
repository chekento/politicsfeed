# PoliticsFeed – RSS-Datenaktualisierung auf Web und Android

**Entwicklungsetappe zu Issue #41, 15.11.2026. Keine öffentliche Bereitstellung, kein neuer APK-Release.**

## Verifizierter Datenvertrag

Der GitHub-RSS-Workflow produziert `data/news.json` mit `schema: 3`,
`status: ok/partial/stale`, `checked_at`, `last_success_at`,
Quellenstatusdaten und quellenzugeordneten RSS-Titelmetadaten.
Das sind keine vollständig verifizierten politischen Tatsachen und
kein Live-Wahl-Ticker.

### Behobene Android-Inkompatibilität

Der bisherige Validator unterstützte nur Schema 1 und zweibuchstabige
Quellenländer. Der aktuelle Produzent erstellt Schema 3 und den
Quellenbereich `GLOBAL`. Neue Testversionen akzeptieren diese
Kombination sowie weiterhin historische Schema-1-Dateien.

Vor dem atomaren Ersetzen wird sowohl das eingebaute JSON als auch der
lokale Cache gegen die neuen Daten geprüft. Es dürfen nur jüngere,
gültige, mindestens teilweise erfolgreich abgerufene Datensätze
übernommen werden. Ein vollständiger Ausfall (Status `stale`),
ein ungültiger Artikel oder ein älterer Abruf überschreibt nichts.

## Browser/PWA

- Die Newsroom-Oberfläche bietet eine manuelle Prüfung von
  `data/news.json` desselben Webhosts.
- Opt-in zur automatischen Prüfung nur bei sichtbarer App, frühestens
  alle 30 Minuten; standardmäßig deaktiviert. Ein Formularfokus
  verhindert parallele automatische Prüfungen während der Eingabe.
  Ohne explizite lokale Speichereinwilligung bleibt die Einstellung
  ausschließlich im Arbeitsspeicher der Sitzung.
- Das lokale `snapshot-sync.js` begrenzt die geladene Größe auf
  2 MB, erzwingt das Schema, sichere Links und Quellenreferenzen,
  verhindert ältere/fehlgeschlagene Datensätze und setzt niemals
  fremde HTML-Zeichen direkt als HTML ein.
- Bei langem aktiven Lesen wird die Nachrichtenliste nach einer
  automatischen Prüfung nicht plötzlich neu aufgebaut.
- Ein aktualisiertes JSON muss am tatsächlich verwendeten Webhost
  verfügbar sein. GitHub-Actions-Zeitpläne garantieren keine sofortige
  Verteilung oder erfolgreiche RSS-Quelle.
- Beim gleichen Host sieht dessen Betreiber IP-Adresse und
  Zeitpunkt eines Abrufs, jedoch werden keine Standort-, Such-
  oder Themenpräferenzen in der URL oder im JSON-Aufruf übertragen.

## Native Android-App

- Manuell aktivierter HTTPS-Dateiabruf wird wie zuvor vor jedem
  Netzabruf bestätigt. Optionaler Auto-Modus besitzt eine eigene
  ausdrückliche Einwilligung mit sichtbarem Endpunkt.
- Nach Aktivierung erfolgt bei geöffneter App bzw. nach Wiederaufnahme
  frühestens alle 30 Minuten eine Prüfung. Der Vordergrund-Timer wird
  bei `onPause` angehalten. Kein dauerhaft aktiver Android-Hintergrunddienst.
- Mit `snapshot-opt-out` kann der automatische Modus sofort beendet werden;
  der allgemeine lokale Reset beendet ihn ebenfalls. Native Präferenzen
  enthalten nur den Freigabestatus und den Zeitpunkt des letzten
  Abrufversuchs, keine politische Präferenzauswertung.
- Downloads bleiben HTTPS-only, folgen keinen Redirects, haben feste
  Zeit- und Größenlimits und verwenden `AtomicFile`. Fehler oder
  alte Daten führen nicht zum Verlust einer gültigen Cache-Datei.
- Ohne im Build festgelegten freigegebenen HTTPS-Endpunkt gibt es
  keinen nativen Remote-Snapshot-Abruf. **Kein** GitHub-Token,
  privater Repository-Link oder Google-Schlüssel darf in die APK.

Eine optionale Buildkonfiguration nach Betreiberfreigabe:

    gradle :android:assembleDebug -PpoliticsfeedSnapshotUrl=https://YOUR-HOST.example/news.json

## Weiter offen

- Produktiv betriebenen, rechtlich freigegebenen öffentlichen
  Snapshot-Endpunkt mit Aktualisierung, Versionsnachweis und ETag/304
  einrichten. Nicht ohne Eigentümerfreigabe private Daten veröffentlichen.
- End-to-End-Abnahme einer installierten APK mit neuer Nachricht ohne
  Neuinstallation, Offline-Modus, wiederholten Fehlern, Reboots,
  Gerätedrehungen und Samsung-TalkBack.
- Weltweite Quellenabdeckung und verifizierte Parteien-/Regierungsdaten
  weiter ausbauen.
- Alle App-Texte in versionierte i18n-Kataloge überführen, Google-Cloud-
  Übersetzungen für tatsächlich unterstützte Zielsprachen redaktionell
  freigeben. Fremde Nachrichten nur nach pro Quelle geprüften Rechten
  und ausdrücklichem Nutzerauftrag übersetzen.

## Tests

`tests/test_snapshot_sync.cjs` prüft den Web-Datenvertrag, GLOBAL,
Größenlimits und Fehler/Altdaten. `tests/snapshot_ui.py` prüft die
Browser-Bedienung in zwei realen Viewports mit kontrollierten JSON-Daten.
`SnapshotValidatorTest.java` überprüft Android Schema 1/3 und Ablehnung
alter/defekter Daten. Produktive Dienstverfügbarkeit wird durch
kontrollierte Tests **nicht** bewiesen.

## Lab 0.1.28: manueller Android-Direktabruf

Zusätzlich zum optionalen Server-Endpunkt kann die App ihre aktivierten eingebauten Feeds einmalig direkt über HTTPS abrufen. Native Bestätigung, keine eigenen URLs, vier parallele Abrufe, begrenzte Bytes/Zeit und sichere RSS-/Atom-/RDF-Verarbeitung. Ausfälle markieren Cache-Titel; vollständiger Ausfall lässt den letzten Stand unverändert. Kein neuer automatischer Hintergrunddienst. Aktive UI-Auswahl und persönliche Dateiimporte bleiben bei Übernahme in der geöffneten App erhalten. [Umfang und Grenzen](INCREMENT-2026-11-17.md).

## Lab 0.1.43

Bei der Obergrenze von 1.500 Titeln reservieren Server und Android-Direktabruf je einen Platz für den neuesten frisch abgerufenen nationalen Titel jedes vertretenen Landes, soweit Plätze verfügbar sind. Regionale und internationale Titel können die übrigen Plätze belegen. Nationalität beschreibt das Quellengebiet. Der Server schreibt seine Ausgabedatei atomar und behält bei vollständigem Ausfall oder einem zu großen Ergebnis die vorherige Fassung. Die Daten zum Quellenzustand werden unabhängig davon aktualisiert.

## Lab 0.1.44

Ein verbundener HTTPS-Datenserver kann die Nachrichten und deren Quellenregister als `v1/news.json` aktualisieren. In der App öffnen Sie **Einstellungen → Live-Datenverbindung**, verbinden den Ordner und prüfen den Datenstand. Die bestätigte Ausgabe bleibt im Offline-Speicher, auch nach einem Neustart. Zusätzliche Quellen fließen in bestehende Länder- und Quellenfilter ein. Die Herkunftslinks führen zu Herausgebern und Nutzungsbedingungen. [Export und Datenvertrag](LIVE-CATALOGS.md)

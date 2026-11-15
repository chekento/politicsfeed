# PoliticsFeed 0.1.26 Alpha – Integrations- und Datenupdate

**Vorbereitete Testversion:** Dieser Text ist für einen *zukünftigen* Release bestimmt. Die neue APK ist erst verfügbar, wenn der ausdrücklich gestartete GitHub-Release-Workflow für 0.1.26 erfolgreich gelaufen und die Dateien/Prüfsummen kontrolliert wurden.

## Änderungen gegenüber der letzten veröffentlichten 0.1.25

- **64 von 195 Staaten** mit separat hinterlegter, amtlicher nationaler Regierungs-/Exekutiv-Einstiegsseite (plus 22 seit 0.1.25). Das sind Quellen, *keine* vollständigen Kabinette oder bestätigten Amtsinhaber.
- **21 amtliche Parteienregister-/Wahlbehörden-Verweise in 20 Staaten**, sechs neue Länder mit Quellen-Leads. Weiterhin 182 belegte Parteien-*Namenskandidaten* in zwölf Staaten; eine Behördenquelle allein bestätigt keinen aktuellen Rechtsstatus.
- **195-staatige Regierungsquellen-Prüfliste**, davon 131 ohne verzeichneten institutionellen Primärlink. Fehlende Daten sind als unbekannt statt als Null gekennzeichnet.
- **Besserer Nachrichtenabgleich:** Android unterstützt das aktuelle Schema 3 und die globale Quellen-Kategorie sowie historische Schema-1-Importe. Ungültige/ältere Snapshots überschreiben keine neueren lokal verfügbaren Daten.
- **Freiwillige Aktualisierung:** Nutzer können einmalig auf neue Daten prüfen; optional nur im Vordergrund frühestens alle 30 Minuten (keine automatische politisch personenbezogene Serverabfrage). Auf Android ist ein vorher vom Betreiber freigegebener öffentlicher HTTPS-Snapshot-Endpunkt im Build erforderlich; ohne diesen findet kein automatischer Feed-Abgleich statt.
- **Web und Android:** Gemeinsame RSS-Vertragsprüfung, keine ungeprüften Drittanbieter-News als Fakten ausgeben, korrekte Anzeige von Prüf- und Quellendaten.
- **Internationale Bedienung:** Vorbereitete sichere serverseitige Google Cloud Translation v3-Zielsprachenabfrage und redaktionell geprüfte Offline-Sprachpakete, RTL-Unterstützung. Derzeit sind nur elf Navigations-Texte in DE/EN/FR/ES eingebaut; **nicht** alle UI-Texte und nicht alle Weltsprachen sind verfügbar. Es werden keine Google-Zugangsdaten mit der APK ausgeliefert.
- **Suche/Karten:** GDELT-ODER-Suchgruppen mit Länderfilter ohne unzulässige doppelte Verschachtelung, Karteninhalte bleiben beim Zoomen im begrenzten SVG-Fenster.
- **CI:** APK- und Screenshot-Prüfungen bleiben aktiv; eine Veröffentlichung benötigt eine bewusste manuelle Freigabe. Die früheren alten Release-Tags werden nicht automatisch überschrieben.

## Installation, Datenschutz und Einschränkungen

Private GitHub-Releases sind nur bei Anmeldung mit entsprechendem Zugriff downloadbar; es wurde kein öffentliches APK-Hosting freigegeben. Die neue APK ist **nicht** automatisch veröffentlicht oder auf einem Samsung-Endgerät abgenommen. Prüfe nach einem Build die APK-SHA-256, das eingebettete Asset-Manifest und die Signaturkontinuität zu 0.1.18+ vor einer Installation über die bestehende App.

Verifizierte Live-Erreichbarkeit von GDELT ist nicht zugesichert; bei der Untersuchung vom 15.11.2026 antwortete GDELT mit HTTP 429. Die RSS-Quellen sind teils nur national, und mehrere können ausfallen. Weiter offen: flächendeckende Parteien- und Kabinettregister, Wahlimporte für andere Staaten, kommunale Grenzen, vollständige Quellenrechte, produktives Hosting, reale Android-/TalkBack-Tests sowie der gesamte UI-Übersetzungskatalog.

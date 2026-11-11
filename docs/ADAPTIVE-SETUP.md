# PoliticsFeed – nutzergeführtes Dashboard (v0.1.12-alpha)

## Grundsatz
Die PWA bietet **eine freiwillige, dreistufige Einrichtung**, nicht eine versteckte automatische Personalisierung. Der normale Newsroom bleibt ohne Einrichtung benutzbar. Änderungen bleiben ohne ausdrückliche Einwilligung nur während der Browser-Sitzung. Die App erzeugt keine Nutzerprofile, leitet keine Parteipräferenzen ab und verändert keine RSS-/Wahldaten.

## Drei Schritte
1. **Fokus:** Welt oder eines der 195 Länder, bei Deutschland optional Bundesebene/Schleswig-Holstein/Stormarn/Ahrensburg. Das bedeutet nur eine Auswahl im bestehenden Filtersystem. Fehlende nationale Feeds werden vor der Auswahl transparent angezeigt. Die regionale Pilotabdeckung ist keine vollständige Gemeindeerfassung.
2. **Nachrichten:** Alle Quellen / amtliche Originalquellen / journalistische Medien. Dichte `kompakt` = 20, `standard` = 50, `recherche` = 100 Titel **pro nachladbarem Schritt**. Weitere passende Artikel sind über „Weitere Meldungen anzeigen“ erreichbar. Eine kleine Dichte ist keine Datenlöschung.
3. **Themen und Einwilligung:** Sechs explizit ausgewählte Themen können die **Reihenfolge** in den vorhandenen persönlichen Prioritätsmodus überführen; andere Meldungen bleiben vorhanden. Die Speicherung auf dem Gerät ist **nicht vorausgewählt**. Ansonsten bleibt alles im Sitzungsspeicher. Bestehende Datenschutz- und Löschfunktionen bleiben verbindlich.

## Quelle statt Scheinvollständigkeit
Die Dashboard-Kacheln nennen echte RSS-Titel, konfigurierte Quellen und dokumentierte Parteikandidaten. Für Regierungen wird bei fehlenden Datensätzen „Nicht erfasst“ angezeigt; noch nicht belegte amtliche Wahldaten werden nicht geschätzt. Fehlende RSS-Zuordnung ≠ keine Nachrichten. Quellengebiet ≠ Ereignisort.

## Technischer Aufbau
- `setup.js` validiert bewusst gewählte ISO-Länder, DE-Pilotregionen, Quellentyp, Dichte, Themen und Opt-in. Keine automatischen Geolokations-, Tracking-, Analyseroutinen.
- `app.js` integriert Dashboard-Kacheln, Setup, echte News-Nachladefunktion und Geräte-Opt-in im vorhandenen Schlüssel `politicsfeed-v0.1-local-settings` (rückwärtskompatibel).
- `governments.js` liefert validierte Datenbasis für eine spätere globale Regierungsanzeige; siehe [GOVERNMENTS.md](GOVERNMENTS.md).
- `tests/test_setup.cjs` prüft fehlerhafte Eingaben, standardisierte Dichte, Einwilligung nur bei `true`.
- `tests/smoke_ui.py` testet echten Desktop/390px-Smartphone-Browser, die 3 Schritte, kein lokales Speichern ohne Einwilligung, News-Nachladen, Regierungsdatenlücke und Rückwärtskompatibilität.

## Neue erweiterte Nachrichtenfilter v0.1.13
Das ursprüngliche dreistufige Onboarding bleibt bewusst einfach. Wer mehr Kontrolle benötigt, öffnet anschließend im Newsroom den Bereich **„Erweiterte News-Filter“**. Die dort verfügbaren Zusatzfelder (Veröffentlichungszeitraum, konkreter Quellen-Feed, Titelthema und Frisch-/Cache-Status) sind neutral voreingestellt, gemeinsam rücksetzbar und nur mit bestehendem lokaler Speicher-Einwilligung persistent. Details: [News-Filter](NEWS-FILTERS.md).

## Ausbaustufen
Hochgradige Profi-Einstellungen (mehrere Profile, Aus-/Einfuhr, filterbare Zeiträume, verifizierte regionale Geo-IDs, Sprachen, Veröffentlichung vs Erfassungsdatum, institutionelle Hierarchien, semantische Ereignisdossiers, Benutzerrollen und Datensicherung) fehlen noch. Es gibt kein KI-Inferenzprofil oder automatisch lernende Ideologie-Präferenzen. Siehe [Issue #22](https://github.com/chekento/politicsfeed/issues/22).

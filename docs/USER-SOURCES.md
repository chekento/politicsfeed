# PoliticsFeed · Persönliche Quellenverwaltung (v0.1.15-alpha)

Der Newsroom bietet ein **kleines Werkzeug im Quellenbereich**, „⚙ Persönliche Quellenwerkzeuge“, standardmäßig eingeklappt; alternativ über Einstellungen erreichbar. Es ist bewusst keine aufdringliche zentrale Funktion.

## Bereits vorhandene Quellen

- Die 52 katalogisierten RSS-/Atom-Feeds und die serverseitigen 36 aktivierten Feeds bleiben im gemeinsamen Referenzregister unverändert.
- Nutzer können aktivierte Quellen **nur in ihrer persönlichen Ansicht ausblenden**. Beim Ausschalten erscheint ein Dialog: **„Quelle wirklich entfernen?“** mit „Abbrechen“ und „Ja, Quelle entfernen“. Kein Servereintrag wird gelöscht.
- Nach Ausblenden lässt sich die Quelle jederzeit wieder anschalten. Das wirkt auf die sichtbaren Snapshot-Titel, nicht auf die gespeicherte RSS-Abrufhistorie oder den offiziellen Quellenkatalog.
- Ausblenden ist eine **Nutzerentscheidung**, keine automatische politische Priorität und keine Inhaltsmoderation.

## Eigene Quellenlinks

- Nutzer können bis zu **30 eigene HTTPS-Quellenlinks** mit individuellen Bezeichnungen ergänzen. Das Modul validiert HTTPS, blockiert lokale/reservierte IP-Bereiche, Credential-URLs und offensichtliche interne Hostnamen und beseitigt Duplikate.
- Eigene RSS-/Nachrichtenlinks sind derzeit **persönliche externe Lesezeichen**. Die Offline-APK hat keinen Internetzugriff und die zentrale Pipeline importiert diese URLs ausdrücklich **nicht** automatisch. Ein späterer RSS-Importer muss SSRF-Sicherheit, CORS-/Netzwerkarchitektur, Quellenidentität, Zulässigkeit der Wiederverwendung, Quotas und Rechteprüfung berücksichtigen.
- Beim Entfernen eines eigenen Links gibt es einen HTML-`dialog` mit klarer Bestätigung und Abbruchmöglichkeit. „Abbrechen“ lässt den Link unverändert.
- Standard: Nur temporärer Arbeitsspeicher. Nur bei ausdrücklich aktivierter lokaler Speichereinwilligung werden die persönlichen Links auf diesem Gerät im vorhandenen `politicsfeed-v0.1-local-settings`-Schlüssel gespeichert. „Alle lokalen Einstellungen löschen“ entfernt auch die Quellenlinks und persönlichen Ausschlüsse.

## Künftige Phase
User-konfigurierbare echte RSS-Abonnements mit geprüftem Backend statt beliebiger Cross-Origin-Fetches, portable Exports, Quellengruppen, sinnvolle automatische Feed-Prüfung mit Rechtekennzeichnung und unabhängige Kontrolle über das Verschwinden von Artikeln. Kein Tracking, keine politischen Inferenzprofile.

# Direktabruf eigener Quellen

Ab Lab 0.1.30 ist zusätzlich zum Dateiimport ein bewusster HTTPS-Direktabruf mit Vorschau verfügbar. [Aktuelle Bedienung, Umfang und Prüfungen](OWN-FEEDS.md). Automatische Abos bleiben offen.

---

# PoliticsFeed · Persönliche Quellenverwaltung · Stand 16.11.2026

Der Newsroom bietet ein **kleines Werkzeug im Quellenbereich**, „⚙ Persönliche Quellenwerkzeuge“, standardmäßig eingeklappt; alternativ über Einstellungen erreichbar. Es ist bewusst keine aufdringliche zentrale Funktion.

## Bereits vorhandene Quellen

- Die 66 katalogisierten RSS-/Atom-Feeds und die serverseitigen 49 aktivierten Feeds bleiben im gemeinsamen Referenzregister unverändert.
- Nutzer können aktivierte Quellen **nur in ihrer persönlichen Ansicht ausblenden**. Beim Ausschalten erscheint ein Dialog: **„Quelle wirklich entfernen?“** mit „Abbrechen“ und „Ja, Quelle entfernen“. Kein Servereintrag wird gelöscht.
- Nach Ausblenden lässt sich die Quelle jederzeit wieder anschalten. Das wirkt auf die sichtbaren Snapshot-Titel, nicht auf die gespeicherte RSS-Abrufhistorie oder den offiziellen Quellenkatalog.
- Ausblenden ist eine **Nutzerentscheidung**, keine automatische politische Priorität und keine Inhaltsmoderation.

## Eigene Quellenlinks

- Nutzer können bis zu **30 eigene HTTPS-Quellenlinks** mit individuellen Bezeichnungen ergänzen. Das Modul validiert HTTPS, blockiert lokale/reservierte IP-Bereiche, Credential-URLs und offensichtliche interne Hostnamen und beseitigt Duplikate.
- Eigene RSS-/Nachrichtenlinks sind derzeit **persönliche externe Lesezeichen**. Die App lädt eigene Links nicht als Feed im Hintergrund und die zentrale Pipeline importiert diese URLs ausdrücklich **nicht** automatisch. Ein späterer RSS-Importer muss SSRF-Sicherheit, CORS-/Netzwerkarchitektur, Quellenidentität, Zulässigkeit der Wiederverwendung, Quotas und Rechteprüfung berücksichtigen.
- Beim Entfernen eines eigenen Links gibt es einen HTML-`dialog` mit klarer Bestätigung und Abbruchmöglichkeit. „Abbrechen“ lässt den Link unverändert.
- Standard: Nur temporärer Arbeitsspeicher. Nur bei ausdrücklich aktivierter lokaler Speichereinwilligung werden die persönlichen Links auf diesem Gerät im vorhandenen `politicsfeed-v0.1-local-settings`-Schlüssel gespeichert. „Alle lokalen Einstellungen löschen“ entfernt auch die Quellenlinks und persönlichen Ausschlüsse.

## Bearbeiten

Name und HTTPS-Adresse können über „Quelle bearbeiten“ geändert werden. Speichern ersetzt genau den ausgewählten Eintrag in derselben Listenposition. Unsichere oder bereits durch einen anderen Eintrag belegte Adressen werden abgewiesen; der alte Eintrag bleibt bestehen. Abbrechen und Escape ändern nichts, der Fokus kehrt zum Bearbeiten-Knopf zurück. Es startet kein Nachrichtenabruf. Die bestehende lokale Speichereinwilligung gilt weiterhin; Profil-Export und -Import enthalten die aktualisierten Links. Die neue Dialogbedienung liegt in DE/EN/FR/ES vor.

## Künftige Phase
User-konfigurierbare echte RSS-Abonnements mit geprüftem Backend statt beliebiger Cross-Origin-Fetches, portable Exports, Quellengruppen, sinnvolle automatische Feed-Prüfung mit Rechtekennzeichnung und unabhängige Kontrolle über das Verschwinden von Artikeln. Kein Tracking, keine politischen Inferenzprofile.


## Lab 0.1.28: lokaler Dateiimport

Der neue Knopf „RSS-Datei importieren“ an jedem eigenen Quellenlink öffnet einen lokalen RSS-/Atom-/RDF-Dateiimport mit Vorschau. Nach Bestätigung erscheinen sichere Titel/Links als gekennzeichnete Sitzungsdaten im Newsroom. Bis zu 300 Titel je Feed, 20 Feeds und 2 MiB je Datei. Ein erneuter Import ersetzt die bisherige Sitzungsversion. Entfernen verlangt Bestätigung. Kein Hintergrundabruf eigener URLs; Neuladen verwirft die importierten Artikel. Die Profil-Datei enthält weiterhin nur Einstellungen und Quellenlinks. [Details](INCREMENT-2026-11-17.md).

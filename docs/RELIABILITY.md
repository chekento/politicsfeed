# PoliticsFeed – Quellenverlässlichkeit und Langzeitbetrieb (v0.1.7-alpha)

## Einordnung
79 quellenbelegte Parteiennamen aus DE, CA, AU und NZ; 51 registrierte RSS-Quellen, davon 37 aktiv. Das ist ausdrücklich kein vollständiges globales Parteienverzeichnis.

## Neu: evidenzbasierte Quellen-Verfügbarkeit
Die Python-Komponente scripts/source_health.py erzeugt beim tatsächlichen RSS-Abruf eine auf maximal 180 Tage begrenzte Tageshistorie in data/source-health-history.json. Pro Quelle werden OK, Netzwerkfehler, Sperren, Rate-Limits, ungültige Feeds, Retry-Versuche und der letzte erfolgreiche Abruf differenziert. Einzelne fehlerhafte Quellen dürfen andere Feeds nicht blockieren. Vorübergehende Ausfälle kommen nach dem ersten Durchlauf höchstens ein zweites Mal an die Reihe. HTTP 403 und 429 werden respektiert, nicht umgangen.

Die App zeigt eine 14-Tage-Ansicht der bislang wirklich gemessenen Tage, technische Erfolgsmessungen und aufeinanderfolgende Ausfälle. Die Messhistorie beginnt bei Einführung der Komponente: **Vergangene 180 Tage werden niemals künstlich aufgefüllt.** Deaktivierte Quellen zählen nicht als Fehler. Erfolg misst Erreichbarkeit, nicht journalistische Qualität oder Parteipopularität.

Alte gespeicherte RSS-Titel erscheinen weiterhin nur klar mit ALT-Markierung und fließen nicht als frische Beiträge in Diagramme ein. Medienquellen müssen hinsichtlich Wiederverwendungsrechten weiterhin geprüft werden. Ein RSS-Abruf ersetzt kein historisches Ereignisarchiv.

## Internationaler Parteienkatalog
Neuseeland: 17 Parteien von der Elections-NZ-Veröffentlichung vom **9. Oktober 2026**, die für die Wahl 2026 eine Parteiliste eingereicht hatten. Quelle: https://elections.nz/media-and-news/2026/candidate-and-party-lists-released . Die Liste ist ein historischer Wahlzeitpunkt und **kein unbefristet amtlich bestätigter Aktivitätsstatus**.
 
Offizielles Parteienregister: https://elections.nz/democracy-in-nz/political-parties-in-new-zealand/register-of-political-parties .

Aktueller Projektbestand: DE 32, CA 14, AU 16 und NZ 17 = 79 Parteibezeichnungen; 191 Länder mit offenen Einträgen. Parteieinträge besitzen getrennte Quellen- und Statusfelder sowie einen Quellenrechercheplan.

## Neue neuseeländische Quellen
- Amtliche Regierungsmitteilungen: https://www.beehive.govt.nz/releases/feed – aktiviert
- Amtlicher Feed für Kommunalverwaltung: https://www.beehive.govt.nz/taxonomy/term/6727/feed – aktiviert
- Radio New Zealand Politik-RSS: https://www.rnz.co.nz/rss/political.xml – katalogisiert, aber wegen Nutzungsrechtsprüfung deaktiviert

Offizielle RSS-Liste: https://www.beehive.govt.nz/feeds . Copyright: https://www.beehive.govt.nz/copyright . Crown-Inhalte dürfen im Rahmen der dortigen Bedingungen korrekt und mit Quellenangabe wiedergegeben werden. Fotos, Logos und Drittmaterial unterliegen Ausnahmen.

Die zwei schleswig-holsteinischen Regierungsfeeds wurden auf die exakten URLs der amtlichen Übersicht mit deren Query-Parametern gesetzt: https://www.schleswig-holstein.de/DE/landesportal/service/RSS/rss_node . Ob sie jetzt funktionieren, muss die folgende echte Ausführung bestätigen.

## Dauerhaft offene Betriebsrisiken
- GitHub-Schedules können verzögert, unterbrochen oder deaktiviert werden; keine Echtzeitgarantie.
- Noch kein unabhängiges produktives Monitoring, Notfall-Restore, separates Backup oder langjähriges Ereignisarchiv.
- Keine vollständigen aktuellen Parteiregister weltweit und keine offiziell verifizierten kommunalen Wahlergebnisse.
- Rechtliche Freigabe für öffentliche Nutzung und Nutzungsrechte aller Feeds stehen aus.

## Qualitätssicherung
Die Offline-Tests prüfen Quellenunabhängigkeit, zwei Abrufrunden, 403/429, Tagesaggregation, Fehlerstreaks, Deaktivierung, Zeitbegrenzung und Recovery. Browserprüfungen verwenden echten Chromium mit Desktop- und Smartphone-Auflösungen. Ergebnisse und Einzeländerungen: docs/STATUS.md und CHANGELOG.md.

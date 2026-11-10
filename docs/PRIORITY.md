# PoliticsFeed – Prioritätensortierung und Nachrichten-Reihenfolge

**Version:** 0.1.8-alpha · **Status:** implementierte, nachvollziehbare clientseitige Sortierung. Kein objektives Wichtigkeitsurteil, keine Wahlprognose.

## Ziel und Platzierung

Im Newsroom **direkt neben dem Such- und Länderfilter** sowie im Wahl-Nachrichtenradar gibt es jetzt die Auswahl:

- **Neueste zuerst** – Standard. Frische Meldungen zuerst, zuletzt ältere oder fehlende Publikationszeit. Veraltete gecachte Meldungen immer am Ende.
- **Allgemeine Priorität** – transparentes heuristisches Ranking nach Aktualität, unterschiedlichen Publishern mit ähnlichen *Themenstichwörtern* und Quellentyp. Kein Anspruch, die *wichtigsten* realen politischen Ereignisse objektiv zu erkennen.
- **Meine Priorität** – selbst gewählte Themen, bis zu acht Suchbegriffe, bevorzugtes Land sowie fünf Gewichtungsregler (0–5). Kein stillschweigendes Profil aus Klicks, Leseverhalten, politischer Orientierung, Parteipräferenzen oder sozialen Interaktionen.

Ein aufklappbares Menü **„Prioritäten einstellen“** bietet diese Einstellungen; es ist auch über **Einstellungen → News-Prioritäten einstellen** erreichbar. Die Sortierung ändert die Reihenfolge der **sichtbaren** Artikel nach den bereits eingestellten Länder-, Quellen- und Suchfiltern. Sie ändert **nicht** die Daten, Quellen, Diagrammwerte oder amtlichen Statistikzahlen. Kein Artikel wird auf Grund seiner politischen Haltung ausgeblendet.

## „Themen auf einen Blick“ im Newsroom

Zusätzlich zur sortierten Nachrichtenliste zeigt das neue **Topic Pulse** bis zu sechs regelbasiert erkannte Themenbereiche. Die Karten folgen der aktuell gewählten Sortierung: In „Neueste zuerst“ bestimmt die zuletzt veröffentlichte passende Meldung das erste Vorkommen; bei allgemeiner oder persönlicher Priorität der jeweils am höchsten sortierte passende Titel. Pro Themenkarte werden Titelhäufigkeit, Veröffentlichung und verlinkte Originalmeldung gezeigt. Dieselbe Überschrift darf in mehreren Themen auftreten. **Dies sind keine bestätigten Nachrichtenereignisse, keine Medienqualitätsbewertungen und keine politischen Beliebtheitsrankings.**

## Verständliche, überprüfbare Formel

Die Berechnungen stehen im vollständig lokalen, unabhängigen `ranking.js` und sind in `tests/test_ranking.cjs` getestet. Es gibt **keine** Remote-KI, keine externen Rankingdienste und kein verstecktes Leserprofil.

Für jeden nicht veralteten Titel:

| Faktor | Messung | Einschränkung |
|---|---|---|
| **Aktualität** | `max(0, 10 × (1 − Alter in Stunden/96))` · Gewicht | Publikationsdatum vom Feed; zukünftige, fehlende oder über 96 h alte Titel erhalten 0 Aktualitätspunkte |
| **Publisher-Vielfalt** | `min(3, max(0, unabhängige Publisherhosts zum Thema − 1))` · Gewicht | Nur thematisch ähnliche **Stichwortklassen**, **keine** bestätigten identischen Ereignisse; verschiedene RSS-Feeds desselben Hosts zählen einmal |
| **Amtlicher Quellentyp** | `1` · Gewicht, wenn Quellentyp `official` | Kein Beweis für Wahrheit, Unabhängigkeit oder journalistische Qualität |
| **Meine Themen** | Bis zu zwei vom Nutzer gewählte Thema-Treffer plus zwei vom Nutzer definierte wörtliche Stichwort-Treffer, jeweils · Gewicht | Nur im Modus **Meine Priorität**. Weder Zustimmung noch politische Absichten werden daraus abgeleitet |
| **Mein Land** | `2` · Gewicht bei explizit ausgewähltem Land | Nur im Modus **Meine Priorität**. Landesgebiet der RSS-Quelle ist **kein Ereignisort** |

Die **allgemeine Priorität** nutzt feste Gewichte: Aktualität 5, Publisher-Breite 3, amtlicher Quellentyp 1, persönliche Themen/Länder 0. Der **persönliche Modus** verwendet explizite Regler (Standard 4/2/1/4/2). Unbekannte Zeiten erhalten 0 Punkte für Aktualität. Unterschieden sich Prioritätswerte nicht, entscheidet der Publikationszeitpunkt. Veraltete, bei fehlgeschlagenen Feeds übernommene Meldungen stehen **in allen drei Modi zuletzt**.

Bei **Allgemeine Priorität** und **Meine Priorität** kann unter jedem Artikel **„Warum hier?“** geöffnet werden. Dort stehen die einzelnen Faktoren und relativen Punktbeiträge. Diese Punkte sind nur innerhalb der momentanen Auswahl und Einstellungen vergleichbar, keine absolute journalistische Bewertung.

## Quelle und Ergebnis

Die Daten stammen weiterhin aus den offenen, kuratierten RSS/Atom-Titelmetadaten. Weder Volltexte noch Kommentare, Klickhäufigkeiten, Social-Reaktionen oder mutmaßliche politische Einstellungen werden in die Priorisierung eingerechnet. Alle Aufrufer und publizierenden Parteien werden nach denselben veröffentlichten Regeln behandelt. Eine hohe Themenhäufigkeit kann nur ein **Publisher-/Stichwortartefakt** sein und bestätigt weder ein Ereignis noch politische Bedeutung oder Zustimmung.

Da die verfügbaren Publisher nach Land und Thema ungleich verteilt sind, ist diese Heuristik **keine valide länderübergreifende Relevanz- oder Medienqualitätsmetrik**. Historische Wahl- und Abstimmungsdaten dürfen niemals aus RSS-Rangpunkten berechnet werden.

## Datenschutz und Einsicht

- Die Sortierung erfolgt ausschließlich **im Browser**; kein personalisierter Server-Feed.
- Die App erfasst **keine** Klickhistorie und leitet keine Parteisympathien aus der Nutzung ab.
- Persönliche Interessen, Prioritätsgewichte und Länderfokus bleiben ohne Einwilligung nur bis zum Ende der laufenden Browsersitzung im Arbeitsspeicher.
- Bei expliziter Zustimmung können sie **nur im lokalen Browser-Speicher** abgelegt und unter Einstellungen vollständig gelöscht werden.
- **Prioritäten zurücksetzen** stellt den neutralen Modus „Neueste zuerst“ wieder her, ohne Quellenmeldungen zu löschen.
- Behörden- oder Presseverweise, gekennzeichnete Altmeldungen und externe Originalquellen bleiben sichtbar und prüfbar.

## Grenzen und nächste Schritte

1. Besseres, ländersprachiges Themenwörterbuch; falschpositive und übersehene Titelbegriffe kennzeichnen und reduzieren.
2. Unabhängige Publisher-ID statt Host-Annäherung, damit Verlagsgruppen nicht versehentlich als unabhängige Berichterstattung gezählt werden.
3. Lokale Kommunal- und Verwaltungsdokumente mit amtlichem Stand und Ereignisvalidierung ergänzen; erst **danach** echte Ereignispriorität entwickeln.
4. Nutzerfreundliche, barrierefreie Gewichtungs-Mobilansicht auf physischen Android-Geräten und per Screenreader prüfen.
5. Auf Wunsch explizite Einstellung für Themenvielfalt und Gegenüberstellung, ohne politische Überzeugungsprofile oder algorithmische politische Beeinflussung.

## Dateien

- `ranking.js` – deterministische, explainable Score-Berechnung
- `app.js` / `styles.css` – Prioritätsauswahl, Regler, Themen-Tags, Erklärung und Löschung
- `tests/test_ranking.cjs` – neutrale und persönliche Sortierung, Publisher-Deduplizierung, falsche Wörter, Stale-Handling
- `tests/smoke_ui.py` – realer Chromium-Desktop- und Phone-Test
- `docs/STATUS.md` / `CHANGELOG.md` – Gewichtungsfortschritt und Versionshistorie

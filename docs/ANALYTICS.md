# Aktueller Stand 0.1.21

Das **[amtliche Wahlarchiv](ELECTION-ARCHIVE.md)** ist implementiert: Bundestagswahl 2025, Bund / 16 Länder / 299 Wahlkreise, Erst-/Zweitstimmen, Beteiligung und amtliche Vorperiodenvergleiche. Es ist vom RSS-Wahl-Nachrichtenradar getrennt. Weitere weltweite Wahlen, Sitze, Prognosen und Live-Auszählung bleiben offen.

Der folgende Konzeptteil dokumentiert ältere Planungsstände.

# PoliticsFeed — intelligentes Nachrichten- und Wahldashboard (Konzept & implementierter Teil)

**Stand:** v0.1.2-alpha, 2026-11-10. Die Newsroom-Diagramme sind implementiert. Amtliche Ergebnisstatistiken sind vorerst nur ein Datenvertrag und KEINE Live-Funktion.

## Gestaltung: international konsistentes One-Glance-System

1. **Country Brief**: Land/Gebiet, verfügbare Feeds, amtliche/journalistische Titel, Abrufzeit, Datenabdeckung. Keine künstlichen absoluten Länderranglisten bei ungleichen Quellenbeständen.
2. **Wahlradar**: Worttreffer in RSS-Schlagzeilen; Zeitpunkt, Quelle, Status. Keine „Wahlstimmung“, kein Parteien-Score, keine Wahlprognose aus Nachrichten.
3. **Official Election Center (planned)**: Wahlstatus / amtliche Auszählung / ggf. lizenzierte Prognose, voneinander strikt getrennt. Meldende Gebiete als Zähler/Nenner, Stimmen und Sitze nach jeweils geltendem Wahlrecht.
4. **Maps (planned)**: Politiknachrichten auf Ortsebene anhand amtlich überprüfter Geo-IDs; Abstimmungen als Flächenfärbung nur bei tatsächlich vorhandenen amtlichen Ergebnissen; Einheiten und Stand immer sichtbar.
5. **Source Health**: Anzahl gebrauchsfähiger Feeds, fehlgeschlagene/erneute Versuche, Zeitpunkt, veraltete gecachte Schlagzeilen. Ausfall nie als „0 politische Ereignisse“ darstellen.

## Was in 0.1.2 tatsächlich berechnet wird

Die Berechnungen erfolgen rein clientseitig auf im Repository gespeicherten RSS/Atom-Metadaten, ohne externe JS-Bibliothek und ohne Übermittlung von Nutzerdaten.

| Anzeige | Messwert | Zulässige Interpretation |
|---|---|---|
| Titel gesamt | Anzahl eindeutiger Artikellinks nach Quellensnapshot | Verfügbare erfasste Beiträge, nicht Nachrichtenereignisse |
| Aktive Publisher | Anzahl unterschiedlicher source_id in der aktuellen Auswahl | Quellenvielzahl, kein Qualitätsranking |
| Institutionelle/Medientitel | Anzahl nach explizit hinterlegtem Quellentyp | Art der Quelle, keine Richtigkeitswertung |
| Themenhäufigkeit | Wörterbuchregel auf Titel, Mehrfachzuordnung erlaubt | Sichtbare Stichworttreffer, kein Sachverhaltsnachweis |
| Wahlen | Worttreffer, einschließlich „Landtagswahl“, „election“, „élection“ usw. | Potenziell wahlbezogene Meldungen, ausdrücklich KEIN Ergebnis |
| Chronologie | Häufigkeit der Titel mit valide geliefertem Veröffentlichungsdatum (UTC) | Feed-Aktivität; keine Ereignis- oder Umfragekurve |
| Quellenstatus | HTTP/Netzwerk erfolgreich, fehlgeschlagen, gesperrt, Rate-Limit, 1./2. Versuch | Transparenz des Datenerhebungsprozesses |

**Achtung:** Schlagwortklassifikation kann ungenau sein: Falschpositive, fehlende Sprachformen und unterschiedliche redaktionelle Quellendichte. Überschriften werden nicht inhaltlich verifiziert. Kein automatisches politisches Ranking, keine personalisierte politische Beeinflussung.

## Geplantes rechtlich und fachlich sauberes Wahl-Datenmodell

Jede offizielle Wahlstatistik benötigt mindestens:

- \`election_id\`, \`country_iso\`, \`election_type\`, \`election_date\`, \`electoral_system_version\`.
- \`geography_id\`, \`geography_level\`, \`geography_version\`, \`reporting_entity_id\` (Amt/Behörde).
- \`metric\`, \`value\`, \`unit\`, \`denominator\`, \`reporting_units_count\`, \`reporting_units_total\` (sofern vorhanden).
- \`stage\`: \`poll\` (mit Methode/Feldzeitraum/Stichprobe), \`projection\` (Hochrechnung), \`official_preliminary\`, \`official_final\`. KEIN gegenseitiger Ersatz.
- \`as_of\`, \`published_at\`, \`original_url\`, \`raw_file_hash\`, \`licence\`, \`revision_id\`.
- \`source_kind\`: amtlicher Datengeber, veröffentlichender Umfrageanbieter, berechtigter Hochrechnungsdienst.
- Vergleichsgrenzen: Gebietszuschnitte, Wahlrecht, Wahlbeteiligungsdefinition, Wechsel von Parteiennamen und Mandatsformeln prüfen.

**Beispielgrafiken, sobald echte Daten existieren:** Auszählungsfortschritt als Fortschrittsbalken mit Nenner; Stimmanteile mit klarer Bezugsgröße und Zeitstempel; Veränderung zur Vorwahl mit territorialer Vergleichbarkeit; Parlamentsmandate nach amtlicher Formel; Wahlbeteiligung; geocodierte Karten und Vorjahres-Zeitreihen. Keine Fantasiedaten.

## Zuverlässige Nachrichtenrecherche in 0.1.2

- Bis zu acht parallele, begrenzte RSS-Abfragen je Runde (\`TIMEOUT=9\`, \`LIMIT_BYTES=1.5 MB\`).
- Jeder aktivierte Feed erhält in Runde 1 seine Abrufchance. Erst danach werden *vorübergehende* Netzwerkfehler und geeignete HTTP-Serverfehler in Runde 2 erneut versucht.
- HTTP 401/403/404/410/451 und 429 werden nicht umgangen oder aggressiv neu geladen. Kein Proxywechsel, keine CAPTCHA-Umgehung, keine Robots-Bypass-Strategie.
- Meldungen gesunder Quellen werden auch dann veröffentlicht, wenn andere fehlschlagen. Fehlgeschlagene Quellen dürfen alte Metadaten *nur mit Kennzeichnung „ALT“* beibehalten.
- Netzwerk-/Parserfehler, zweite Versuche und letzten erfolgreichen Abruf sichtbar dokumentieren. Stale-Einträge werden bei Diagrammzahlen nicht als frisch gezählt.
- Kein automatisiertes Crawling ganzer Artikelseiten. Externe Stichwortrecherche nur auf ausdrückliche Nutzeraktion.
- Quelle für Quelle Nutzungsrechte prüfen (besonders NDR/BBC); nicht aktivieren, solange die spätere Veröffentlichung dadurch unsicher wäre.

## Geplante nächste Ausbaustufe

- Quellenspezifischer Backoff, ETag/If-Modified-Since, Crawl-Budgets und persistierte Ausfallhistorie.
- Mehrsprachige Quellenklassifikation und Quellenverifikation durch nachvollziehbare Regeln (keine KI-Stimmenanalyse).
- Cluster unterschiedlicher Quellen zu dokumentierten Ereignissen, getrennte Zählung *Ereignisse vs. Berichte*.
- Nationaler Wahlkalender aus verifizierten Behördenangaben mit Datenstand.
- Vollständige kommunale Geografie Deutschlands mit versionierten Verwaltungs- und Wahlgebietsgrenzen.
- Barrierefreie Legenden und auditierbare Quellenformeln für echte Ergebnisstatistiken.


## Quellenanalyse 0.1.20

`source-analytics.js` computes metrics independently of UI. Success denominator = configured active feeds with a measured non-unknown state in the loaded snapshot. Paused feeds are excluded; missing states remain unknown. National coverage = unique active country IDs in the 195-state registry, excluding GLOBAL. Source title counts come from actual snapshot items.

The daily charts display `news-history.json` first-observed URL counts for existing UTC observation days only, within the selected 7/30/365 calendar days ending on the latest observation. Sparklines display per-day successful transport checks divided by measured checks; days with no check break the line. These are transport and collection measures, never political reliability, popularity or real-world event counts.


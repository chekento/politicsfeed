# PoliticsFeed · Evidence Signals v0.1.3-alpha

## Zweck
Eine **prüfbare Verbindung** zwischen Nachrichtentiteln, ausdrücklich genannten deutschen Orten, Quellen und potenziell ähnlichen Überschriften. Das ist ein Recherchewerkzeug, **keine Tatsachenfeststellung**, **kein automatisierter Faktencheck** und **keine Prognose**.

## Datenfluss
1. RSS/Atom wird wie bisher mit zulässiger Quellenliste und defensiver Zwei-Pass-Fehlerbehandlung abgerufen.
2. Die Python-Pipeline übernimmt nur Metadaten: Titel, Originallink, Quell-ID, Publikationszeit und expliziten Quellen-Zuständigkeitsbereich.
3. \`scripts/signals.py\` ermittelt aus dem Titel wortgetreue Erwähnungen von 16 Bundesländern sowie „Kreis Stormarn“ und „Ahrensburg“. Keine Orts-NLP-Auswertung, keine Benutzer-Geolokalisierung, kein externes Karten-API.
4. Das Ergebnis trägt \`geo_basis=title_only\`, \`source_scope_is_event_location=false\`, und \`geo_mentions\` mit \`basis=literal_headline_mention\`.
5. Datierte, fast gleiche Überschriften *verschiedener Quellen* können innerhalb von 48 Stunden in \`headline_groups\` erscheinen. Der konservative Jaccard-Schwellenwert ist 0,78; mindestens vier inhaltliche Text-Token sind Pflicht, und jede Überschrift muss mit allen anderen Gruppenmitgliedern ausreichend ähnlich sein. Das ist bewusst kein Transitiv-Clustering.
6. Die UI zeigt Quelle und Original-Link; Ortstreffer und Gruppen besitzen deutlich sichtbare Unsicherheitshinweise und geben keine inhaltliche Identität oder örtliche Zuständigkeit vor.

## Geografischer Status
- Bundesländer tragen zur Kartenverknüpfung ISO-3166-2-Kürzel \`DE-*\`.
- Für Stormarn/Ahrensburg sind **interne** IDs \`pf:de:stormarn\` und \`pf:de:ahrensburg\` verwendet; **keine behaupteten amtlichen AGS/ARS-Nummern**.
- Wortgrenzen beachten Bindestriche, z. B. darf „Sachsen-Anhalt“ nicht zusätzlich als „Sachsen“ gezählt werden.
- Der Kartenton in Deutschland zählt **ausdrückliche Ländernamen in Titeln pro sichtbarem Quellen-Snapshot**: 0, 1–3, 4–9, ≥10. Diese Grafik ist **keine Karte tatsächlicher Ereignisorte, Wahlergebnisse, Problemintensität oder Bevölkerungsbetroffenheit**.
- Das Verhältnis der Quellen und Sprachen ist extrem ungleich; für internationale Vergleiche dürfen absolute Schlagzeilenmengen nicht als politische Relevanz interpretiert werden.
- Die erfassten Treffer werden nicht dauerhaft pro Nutzer gespeichert. Quellenfilter bleiben clientseitig.

## Transparente Datenmodelle
\`\`\`json
{
  "id": "hash-of-url",
  "title": "Redaktionstitel",
  "source_id": "publisher-feed-id",
  "country": "DE",
  "region": "SH",
  "geo_mentions": [
    {"id": "DE-SH", "name": "Schleswig-Holstein", "level": "federal_state", "basis": "literal_headline_mention"}
  ],
  "geo_basis": "title_only",
  "source_scope_is_event_location": false
}
\`\`\`

Ähnlichkeitsgruppen enthalten \`article_ids\`, \`source_ids\`, \`minimum_similarity\`, \`basis=conservative_title_similarity\` und explizit \`keine Ereignisbestätigung\`.

## Grenzen der Version 0.1.3-alpha
- Keine Entitätsauflösung von Parteien, Personen, Gesetzen oder politischen Ämtern.
- Keine offizielle Geografie auf Kreis-/Kommunal-/Wahlbezirksebene, keine realen Wahlergebnisse.
- Keine inhaltliche Behauptung, dass zwei gleichlautende Titel dieselbe Geschichte behandeln.
- Kein Parteiranking, keine politisch sensiblen Profile und keine manipulativ personalisierten Feeds.
- Kein geografischer Abdeckungsanspruch für alle 195 Staaten.

## Nächste fachliche Schritte
- Offizielles, versioniertes Gazetteer mit geprüften AGS/ARS/BKG-Grenzdaten für alle deutschen Verwaltungsebenen.
- Internationale mehrsprachige Entity-Namenslisten mit Mehrdeutigkeitsprüfung (z. B. Georgia als Staat/US-Bundesstaat) und Quellen-/Sprachqualität.
- Redaktionell prüfbare Ereignisakte mit Akten-ID, Datum, Verwaltungsebene, beteiligten Institutionen, Originaldokumenten und Korrekturhistorie.
- Wahldatenpipeline: ausschließlich amtliche, nachvollziehbare Stimmen-/Sitz-/Wahlbeteiligungsdaten mit Status, Nenner und Herkunft; separate Darstellung von Umfragen und Hochrechnungen.
- Visualisierung nach Qualität und ausreichender Zahl verschiedener Publisher; mobile Barrierefreiheits-Audits und quellenspezifische Urheberrechtsfreigabe.

## Test und Change Control
- \`tests/test_signals.py\`: Wortgrenzen, Orts-ID-Sicherheit, Mehrquellenbedingung, nichttransitive Gruppierung, Zeithorizont und stale-Ausschluss.
- \`tests/smoke_ui.py\`: reale Chromium-Screenshots von Desktop und Smartphone, Sichtbarkeit von Legende und Unsicherheitshinweisen.
- Details: \`docs/ANALYTICS.md\`, \`docs/MAPS.md\`, \`CHANGELOG.md\`, \`docs/COMMIT-LOG.md\`.

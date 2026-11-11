# PoliticsFeed – weltweites Regierungsregister (0.1.12-alpha, Grundmodell)

## Ziel
Regierungsstrukturen, politische Ämter und Institutionen aller 195 Staaten – später regional und kommunal – mit **unabhängig nachprüfbarer Primärquelle, amtlichem Zuständigkeitsbereich, Zeitstand und Änderungshistorie** verknüpfen. Das ist ein langfristiger Forschungsauftrag; die erste Version liefert absichtlich **noch keine aktuellen Regierungsbesetzungen**.

## Datenvertrag
`data/governments.json` enthält `schema:1`, `countries_in_scope:195`, `entities:[]`, `last_review_at` und einen Coverage-Hinweis. Die Eingangsprüfung in `governments.js` akzeptiert künftig nur Datensätze mit:
- stabiler ID und ISO-2-Ländercode aus dem 195er Katalog;
- Originalbezeichnung `original_name` und `role` (nationale/subnationale Exekutive, Ministerium, Legislative, Staatsoberhaupt oder sonstige öffentliche Institution);
- Status `source_verified` oder `historical` (keine automatische Gleichsetzung mit „aktuell im Amt“);
- amtlicher HTTPS-Quellen-URL `source_url`, überprüftem Datum `source_checked_on`, optional `valid_from`/`valid_to`;
- zukünftigen Belegen pro Person/Amt/Koalition, möglichen Mehrfachämtern, verschiedenen verfassungsrechtlichen Systemen, Historie, Übergangsregierungen, lokalen Ebenen und formeller redaktioneller Freigabe.

**Kein Datensatz = nicht recherchiert.** Niemals „keine Regierung“, „0 Parteien“, „keine Ereignisse“ oder den Status einer Person behaupten. Ein Quelleneinstieg ersetzt keine personenbezogene Besetzungsprüfung. Die aktuelle Alpha-Ansicht zeigt daher 0 dokumentierte Regierungs-Entitäten und nennt den Zustand ausdrücklich als **nicht erfasst**. Nicht nach einem Nachrichten-Feed mutmaßen, wer regiert.

## Ausbaufolge
1. Quellenregister je Land: offizielle Regierungsseiten, Staatsanzeiger, Amtsblätter, Legislativ-/Wahlbehörden, Nutzungslizenz, Abrufdatum, Review-Termin.
2. Rechts- und zeitbezogene Institutionen-/Ämtermodellierung; Primärquellen für historische Wechsel, Amtszeiten und Regierungswechsel.
3. Datenimport nur nach Prüfung, mit unveränderlichem Änderungs-/Korrekturprotokoll, Quellenversionen und manueller Review.
4. UI: Staat → Regierungssystem → Institution → Amt → Amtsinhaber (sofern belegt), regionale Ebenen und datierte Ereignisdossiers; nicht vorhandene Daten bleiben sichtbar.
5. Verknüpfung zu Parteien, Parlamenten, Gesetzen und regionalen News nur über verifizierte IDs, keine bloßen Titelwort-Schlüsse.

## Tests und Grenzen
`tests/test_governments.cjs` überprüft Schema, ISO-Gültigkeit, HTTPS-Pflicht, Datumsgültigkeit, Dubletten und „nicht recherchiert“-Status. Die PWA lädt die Datei lokal – keine zusätzlichen Tracking-Anfragen. Das Modell ist **keine globale Regierungsdatenbank** und nicht rechtsverbindlich.

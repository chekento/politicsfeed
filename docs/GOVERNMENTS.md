# PoliticsFeed – weltweites Regierungsregister (0.1.13-alpha, belegte Institutions-Einstiege)

## Ziel
Regierungsstrukturen, politische Ämter und Institutionen aller 195 Staaten – später regional und kommunal – mit **unabhängig nachprüfbarer Primärquelle, amtlichem Zuständigkeitsbereich, Zeitstand und Änderungshistorie** verknüpfen. Das ist ein langfristiger Forschungsauftrag; die erste Version liefert absichtlich **noch keine aktuellen Regierungsbesetzungen**.

## Datenvertrag
`data/governments.json` enthält `schema:1`, `countries_in_scope:195`, `entities` mit derzeit 5 einzeln belegten Institutions-Einstiegen, `last_review_at` und einen Coverage-Hinweis. Die Eingangsprüfung in `governments.js` akzeptiert künftig nur Datensätze mit:
- stabiler ID und ISO-2-Ländercode aus dem 195er Katalog;
- Originalbezeichnung `original_name` und `role` (nationale/subnationale Exekutive, Ministerium, Legislative, Staatsoberhaupt oder sonstige öffentliche Institution);
- Status `source_verified` oder `historical` (keine automatische Gleichsetzung mit „aktuell im Amt“);
- amtlicher HTTPS-Quellen-URL `source_url`, überprüftem Datum `source_checked_on`, optional `valid_from`/`valid_to`;
- zukünftigen Belegen pro Person/Amt/Koalition, möglichen Mehrfachämtern, verschiedenen verfassungsrechtlichen Systemen, Historie, Übergangsregierungen, lokalen Ebenen und formeller redaktioneller Freigabe.

**Kein Datensatz = nicht recherchiert.** Niemals „keine Regierung“, „0 Parteien“, „keine Ereignisse“ oder den Status einer Person behaupten. Ein Quelleneinstieg ersetzt keine personenbezogene Besetzungsprüfung. Die aktuelle Alpha-Ansicht zeigt derzeit **5 amtlich belegte institutionelle Regierungs-Übersichten in fünf Staaten**, aber keinerlei überprüfte vollständige Kabinette, Amtsinhaber oder Ministerien-Historie. Andere 190 Staaten bleiben ausdrücklich **nicht erfasst**. Nicht nach einem Nachrichten-Feed mutmaßen, wer regiert.

## Quellenrunde vom 11.11.2026 – erste 5 Staaten
Jede überprüfte Originalseite dokumentiert eine **Institution oder Regierungsstruktur**, nicht einen aktuellen Amtsträgerstatus. Das Prüfdatum ist kein offizielles „seit wann im Amt“. Historische Seitenstände bleiben gesondert erhalten:

| Staat | Institution / Recherchestart | Amtliche Quelle | Separater Dokumentstand |
|---|---|---|---|
| Deutschland | Bundeskabinett | https://www.bundesregierung.de/breg-de/bundesregierung/bundeskabinett | laufende Website, kein fixierter Amtszeit-Snapshot |
| Kanada | Cabinet of Canada | https://www.canada.ca/en/government/system/how-government-works/structure.html | laufende Systemübersicht, keine Kabinettsliste importiert |
| Australien | Australian Government Ministry | https://www.pm.gov.au/your-ministry | laufende amtliche Ministerialseite, keine Amtszeitliste importiert |
| Neuseeland | Executive Council of New Zealand | https://www.dpmc.govt.nz/our-business-units/cabinet-office/ministers-and-their-portfolios/ministerial-list | Ministerial List datiert **13.08.2026** |
| Irland | Government of Ireland | https://www.gov.ie/en/department-of-the-taoiseach/organisation-information/government-ministers/ | offizielle Seite zuletzt aktualisiert **02.06.2026** |

Die fünf Quellen tragen deshalb `source_kind: official_institutional_overview`, eine begrenzende `scope_note` und teils `source_document_date`. Die Validierung verwirft einen Dokumentstand nach dem Prüfdatum. Personen werden nur künftig mit getrennt belegten Amtszeiten und Quelle importiert.

## Ausbaufolge
1. Quellenregister je Land: offizielle Regierungsseiten, Staatsanzeiger, Amtsblätter, Legislativ-/Wahlbehörden, Nutzungslizenz, Abrufdatum, Review-Termin.
2. Rechts- und zeitbezogene Institutionen-/Ämtermodellierung; Primärquellen für historische Wechsel, Amtszeiten und Regierungswechsel.
3. Datenimport nur nach Prüfung, mit unveränderlichem Änderungs-/Korrekturprotokoll, Quellenversionen und manueller Review.
4. UI: Staat → Regierungssystem → Institution → Amt → Amtsinhaber (sofern belegt), regionale Ebenen und datierte Ereignisdossiers; nicht vorhandene Daten bleiben sichtbar.
5. Verknüpfung zu Parteien, Parlamenten, Gesetzen und regionalen News nur über verifizierte IDs, keine bloßen Titelwort-Schlüsse.

## Tests und Grenzen
`tests/test_governments.cjs` überprüft Schema, ISO-Gültigkeit, HTTPS-Pflicht, Datumsgültigkeit, Dubletten und „nicht recherchiert“-Status. Die PWA lädt die Datei lokal – keine zusätzlichen Tracking-Anfragen. Das Modell ist **keine globale Regierungsdatenbank** und nicht rechtsverbindlich.

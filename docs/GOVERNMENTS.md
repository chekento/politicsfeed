# PoliticsFeed – Regierungsregister und amtliche Quellen (v0.1.14-alpha)

## Ziel und strenge Datenbedeutung
Langfristig soll die App die Regierungen, Kabinette, staatlichen Institutionen, Ämter, Parlamentsorganisationen und subnationalen Ebenen aller **195 Staaten** erfassen und mit historischen Wechseln und verifizierten Belegen verknüpfen. Die Alpha-Version enthält derzeit **24 individuell recherchierte amtliche Regierungs-Institutionseinstiege in 24 Staaten**. Das ist keine Vollerfassung der Regierungssysteme, Kabinette, Abgeordneten, Koalitionen oder aktuellen Amtsträger. **171 Staaten haben keinen solchen Eintrag – das bedeutet nicht, dass sie keine Regierung haben.**

## Datensatz und Belegvertrag
`data/governments.json` (Schema 1, 195 Zielstaaten) enthält pro Quelle eine stabile ID, ISO-2-Nation, Originalbezeichnung, Institutionsrolle, überprüften HTTPS-Link, `source_checked_on` (Tag der Quellenprüfung), `source_kind: official_institutional_overview`, eine ausführliche `scope_note` mit Grenzen und bei vorhandener ausdrücklicher Datierung `source_document_date`. `governments.js` prüft ISO-Code, ID, Datum, nicht zukünftigen Dokumentstand relativ zum Prüftag, offizielle Eintragstypisierung und Doppelungen. Ein `source_verified` belegt **die amtliche Institutionsquelle**, nicht alle Personen darin, nicht die Aktualität der Regierungszusammensetzung und nicht Rechts-/Nutzungsfreigabe für Weiterverarbeitung.

Die Regierungssysteme unterscheiden sich stark. Daher werden keine westlichen Kabinettkategorien auf alle Staaten übertragen. Personelle Ernennungen, Amtszeitintervalle, Parteienverbindungen, Koalitionen oder institutionelle Nachfolge erfordern separate Primärbelege, Auswertungsreview und datierte Quellen.

## Amtliche Regierungsquellen – Quellenrunde 11.11.2026

| Staat | Amtliche Institutionsübersicht | Original-Link | Dokumentstand falls ausdrücklich datiert |
|---|---|---|---|
| Österreich (`AT`) | Österreichische Bundesregierung | [Primärquelle](https://www.bundeskanzleramt.gv.at/bundeskanzleramt/die-bundesregierung/bundesministerinnen-und-bundesminister.htm) | – |
| Australien (`AU`) | Australian Government Ministry | [Primärquelle](https://www.pm.gov.au/your-ministry) | – |
| Belgien (`BE`) | Gouvernement fédéral belge | [Primärquelle](https://www.belgium.be/en/about_belgium/government/federal_authorities/federal_government/composition_government) | – |
| Kanada (`CA`) | Cabinet of Canada | [Primärquelle](https://www.canada.ca/en/government/system/how-government-works/structure.html) | – |
| Schweiz (`CH`) | Schweizerischer Bundesrat | [Primärquelle](https://www.admin.ch/de/bundesrat-mitglieder) | – |
| Tschechien (`CZ`) | Vláda České republiky | [Primärquelle](https://vlada.gov.cz/en/vlada/) | – |
| Deutschland (`DE`) | Bundeskabinett | [Primärquelle](https://www.bundesregierung.de/breg-de/bundesregierung/bundeskabinett) | – |
| Dänemark (`DK`) | Regeringen Mette Frederiksen III | [Primärquelle](https://stm.dk/regeringen/regeringer-siden-1848/regeringen-mette-frederiksen-iii/) | 2026-06-03 |
| Spanien (`ES`) | Consejo de Ministros – Composición del Gobierno | [Primärquelle](https://www.lamoncloa.gob.es/gobierno/composiciondelgobierno/Paginas/index.aspx) | – |
| Finnland (`FI`) | Suomen valtioneuvosto | [Primärquelle](https://valtioneuvosto.fi/en/ministries) | – |
| Frankreich (`FR`) | Composition du Gouvernement | [Primärquelle](https://www.info.gouv.fr/composition-du-gouvernement) | 2026-02-26 |
| Vereinigtes Königreich (`GB`) | Cabinet of the United Kingdom | [Primärquelle](https://www.gov.uk/government/ministers) | – |
| Irland (`IE`) | Government of Ireland | [Primärquelle](https://www.gov.ie/en/department-of-the-taoiseach/organisation-information/government-ministers/) | 2026-06-02 |
| Italien (`IT`) | Presidenza del Consiglio dei Ministri | [Primärquelle](https://presidenza.governo.it/AmministrazioneTrasparente/Organizzazione/OrganiIndirizzoPolitico/index.html) | – |
| Japan (`JP`) | 第２次高市改造内閣 | [Primärquelle](https://japan.kantei.go.jp/105/meibo/daijin/index.html) | 2026-11-02 |
| Niederlande (`NL`) | Kabinet van Nederland | [Primärquelle](https://www.government.nl/government/members-of-cabinet) | – |
| Norwegen (`NO`) | Norges regjering | [Primärquelle](https://www.regjeringen.no/en/the-government/id443314/) | – |
| Neuseeland (`NZ`) | Executive Council of New Zealand | [Primärquelle](https://www.dpmc.govt.nz/our-business-units/cabinet-office/ministers-and-their-portfolios/ministerial-list) | 2026-08-13 |
| Polen (`PL`) | Rada Ministrów | [Primärquelle](https://www.gov.pl/web/premier/sklad-rady-ministrow) | – |
| Portugal (`PT`) | XXV Governo Constitucional | [Primärquelle](https://portugal.gov.pt/pt/gc25/governo/composicao) | – |
| Schweden (`SE`) | Sveriges regering | [Primärquelle](https://www.regeringen.se/sveriges-regering/) | – |
| Slowenien (`SI`) | Vlada Republike Slovenije | [Primärquelle](https://www.gov.si/en/state-authorities/government/about-the-government/) | 2026-06-04 |
| Slowakei (`SK`) | Vláda Slovenskej republiky | [Primärquelle](https://www.vlada.gov.sk/vlada-sr/clenovia-vlady/) | – |
| USA (`US`) | Cabinet of the United States | [Primärquelle](https://www.whitehouse.gov/administration/cabinet/) | – |

**Dokumentstand ≠ Quellenprüfung ≠ heutiger Amtsinhaberstatus.** Der Quellenstand 02.11.2026 für Japan ist insbesondere keine Aussage über die Entwicklung nach diesem Tag. Der dänische 03.06.2026-Termin ist der auf der Amtseite genannte Regierungsperiodenbeginn; der französische 26.02.2026-Stand dokumentiert eine Regierungsbekanntgabe. Der frühere Katalog (DE, AU, CA, NZ, IE) bleibt unverändert erhalten.

## Separater Verlauf: amtliche Regierungsmitteilungen
Die neue Datei `data/government-events.json` enthält **fünf** ausdrücklich datierte amtliche Mitteilungen für Frankreich, Dänemark, Slowenien, Norwegen und Japan mit Ereignistyp, wirksamem Datum, Primärquellenlink, Prüftag, erläuternder Einschränkung und **Referenz auf einen belegten Regierungs-Institutionseintrag desselben Staates**. `governments.js` verwirft unzulässige Ereignistypen, falsche Quellendomänen-Protokolle, Datumskollisionen, fehlende Institutionsreferenzen, Länderwechsel und doppelte IDs. Die Chronik ist **kein lückenloser weltpolitischer Ereignisfeed**. Siehe [GOVERNMENT-EVENTS.md](GOVERNMENT-EVENTS.md).

## Rechercheunterstützung und Quellenhierarchie
Das externe US-Behördenverzeichnis [CIA World Leaders](https://www.cia.gov/resources/world-leaders) führt einen eigenen internationalen Vergleichskatalog und dient ausschließlich als **sekundäre Recherchehilfe** für die Identifizierung potenzieller Regierungsämter. Es wird **nicht** automatisch in diese App importiert und ersetzt keine jeweilige nationale Primärquelle, keine Amtszeitprüfung und keine unabhängige rechtliche Herkunftsprüfung.

## Nächster Ausbau
1. Nationale Primärquellen für die übrigen 171 Staaten prüfen (und alle 24 bestehenden regelmäßig erneut), Dokumentstand, Quellenausfall und Rechte protokollieren.
2. Echte aktuelle und historische Amtsinhaber mit separat nachgewiesenen Ernennungs- und Entlassungsdaten sowie Zeitachsen pro Amt modellieren. Vollständigkeit der Personen und Institutionen getrennt bewerten.
3. Staatliche Ebenen inklusive Gebietsschlüssel (AGS, ISO 3166-2, NUTS und jeweilige landesspezifische amtliche Identitäten), Koalitions- und Parteiverknüpfungen mit überprüfbaren IDs hinzufügen.
4. Zeitlich korrekte Korrekturen/Quellenversionen, Provenance-Graph, unabhängige Backups und klaren Redaktionierungsprozess etablieren.
5. Quelldatenrechte, Accessibility, Hosting, nationale Nutzungslizenzen, personenbezogene Angaben und öffentliche Freigabe rechtlich prüfen.

## Technische Prüfungen
`tests/test_governments.cjs`, `tests/test_government_events.cjs` und echte Chromium-Desktop-/Smartphone-Prüfungen testen Quellen-/Ereignisvalidierung, Quellenabdeckung, Länderwechsler, Länder ohne Daten und amtliche Beleglinks. Ein grüner Test ist keine amtliche Zertifizierung, keine aktuelle ministerielle Besetzungsprüfung und keine Freigabe zur öffentlichen Veröffentlichung.

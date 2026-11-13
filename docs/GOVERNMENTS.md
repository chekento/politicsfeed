# PoliticsFeed – Regierungsregister und amtliche Quellen (v0.1.20-alpha)

## Ziel und strenge Datenbedeutung
Langfristig soll die App die Regierungen, Kabinette, staatlichen Institutionen, Ämter, Parlamentsorganisationen und subnationalen Ebenen aller **195 Staaten** erfassen und mit historischen Wechseln und verifizierten Belegen verknüpfen. Die Alpha-Version enthält derzeit **42 individuell recherchierte amtliche Regierungs-Institutionseinstiege in 42 Staaten**. Das ist keine Vollerfassung der Regierungssysteme, Kabinette, Abgeordneten, Koalitionen oder aktuellen Amtsträger. **153 Staaten haben keinen solchen Eintrag – das bedeutet nicht, dass sie keine Regierung haben.**

## Datensatz und Belegvertrag
`data/governments.json` (Schema 1, 195 Zielstaaten) enthält pro Quelle eine stabile ID, ISO-2-Nation, Originalbezeichnung, Institutionsrolle, überprüften HTTPS-Link, `source_checked_on` (Tag der Quellenprüfung), `source_kind: official_institutional_overview`, eine ausführliche `scope_note` mit Grenzen und bei vorhandener ausdrücklicher Datierung `source_document_date`. `governments.js` prüft ISO-Code, ID, Datum, nicht zukünftigen Dokumentstand relativ zum Prüftag, offizielle Eintragstypisierung und Doppelungen. Ein `source_verified` belegt **die amtliche Institutionsquelle**, nicht alle Personen darin, nicht die Aktualität der Regierungszusammensetzung und nicht Rechts-/Nutzungsfreigabe für Weiterverarbeitung.

Die Regierungssysteme unterscheiden sich stark. Daher werden keine westlichen Kabinettkategorien auf alle Staaten übertragen. Personelle Ernennungen, Amtszeitintervalle, Parteienverbindungen, Koalitionen oder institutionelle Nachfolge erfordern separate Primärbelege, Auswertungsreview und datierte Quellen.

## Amtliche Institutionsquellen · Stand 13.11.2026

| ISO | Institution | Primärquelle | Quellenprüfung |
| --- | --- | --- | --- |
| AR | Jefatura de Gabinete de Ministros | [Amtliche Seite](https://www.argentina.gob.ar/jefatura) | 2026-11-13 |
| AT | Österreichische Bundesregierung | [Amtliche Seite](https://www.bundeskanzleramt.gv.at/bundeskanzleramt/die-bundesregierung/bundesministerinnen-und-bundesminister.htm) | 2026-11-11 |
| AU | Australian Government Ministry | [Amtliche Seite](https://www.pm.gov.au/your-ministry) | 2026-11-11 |
| BE | Gouvernement fédéral belge | [Amtliche Seite](https://www.belgium.be/en/about_belgium/government/federal_authorities/federal_government/composition_government) | 2026-11-11 |
| BR | Presidência da República | [Amtliche Seite](https://www.gov.br/pt-br/orgaos/presidencia-da-republica) | 2026-11-12 |
| CA | Cabinet of Canada | [Amtliche Seite](https://www.canada.ca/en/government/system/how-government-works/structure.html) | 2026-11-11 |
| CH | Schweizerischer Bundesrat | [Amtliche Seite](https://www.admin.ch/de/bundesrat-mitglieder) | 2026-11-11 |
| CZ | Vláda České republiky | [Amtliche Seite](https://vlada.gov.cz/en/vlada/) | 2026-11-11 |
| DE | Bundeskabinett | [Amtliche Seite](https://www.bundesregierung.de/breg-de/bundesregierung/bundeskabinett) | 2026-11-11 |
| DK | Regeringen Mette Frederiksen III | [Amtliche Seite](https://stm.dk/regeringen/regeringer-siden-1848/regeringen-mette-frederiksen-iii/) | 2026-11-11 |
| EG | Presidency of the Arab Republic of Egypt | [Amtliche Seite](https://www.presidency.eg/en/) | 2026-11-13 |
| ES | Consejo de Ministros – Composición del Gobierno | [Amtliche Seite](https://www.lamoncloa.gob.es/gobierno/composiciondelgobierno/Paginas/index.aspx) | 2026-11-11 |
| FI | Suomen valtioneuvosto | [Amtliche Seite](https://valtioneuvosto.fi/en/ministries) | 2026-11-11 |
| FR | Composition du Gouvernement | [Amtliche Seite](https://www.info.gouv.fr/composition-du-gouvernement) | 2026-11-11 |
| GB | Cabinet of the United Kingdom | [Amtliche Seite](https://www.gov.uk/government/ministers) | 2026-11-11 |
| GH | The Presidency, Republic of Ghana | [Amtliche Seite](https://presidency.gov.gh/) | 2026-11-13 |
| HR | Vlada Republike Hrvatske | [Amtliche Seite](https://vlada.gov.hr/government-members/15051) | 2026-11-13 |
| IE | Government of Ireland | [Amtliche Seite](https://www.gov.ie/en/department-of-the-taoiseach/organisation-information/government-ministers/) | 2026-11-11 |
| IN | Prime Minister’s Office, Government of India | [Amtliche Seite](https://www.pmindia.gov.in/en/) | 2026-11-13 |
| IT | Presidenza del Consiglio dei Ministri | [Amtliche Seite](https://presidenza.governo.it/AmministrazioneTrasparente/Organizzazione/OrganiIndirizzoPolitico/index.html) | 2026-11-11 |
| JP | 第２次高市改造内閣 | [Amtliche Seite](https://japan.kantei.go.jp/105/meibo/daijin/index.html) | 2026-11-11 |
| KE | The Presidency, Republic of Kenya | [Amtliche Seite](https://www.president.go.ke/) | 2026-11-13 |
| KR | 국무조정실·국무총리비서실 | [Amtliche Seite](https://www.opm.go.kr/opm/index.do) | 2026-11-13 |
| LT | Lietuvos Respublikos Vyriausybė | [Amtliche Seite](https://lrv.lt/en/ministries/) | 2026-11-13 |
| LV | Ministru kabinets | [Amtliche Seite](https://www.mk.gov.lv/en/cabinet-composition) | 2026-11-13 |
| MA | Head of Government, Kingdom of Morocco | [Amtliche Seite](https://www.cg.gov.ma/en) | 2026-11-13 |
| MY | Prime Minister’s Office of Malaysia | [Amtliche Seite](https://www.pmo.gov.my/en/) | 2026-11-13 |
| NG | The Presidency, State House Abuja | [Amtliche Seite](https://statehouse.gov.ng/presidency/) | 2026-11-13 |
| NL | Kabinet van Nederland | [Amtliche Seite](https://www.government.nl/government/members-of-cabinet) | 2026-11-11 |
| NO | Norges regjering | [Amtliche Seite](https://www.regjeringen.no/en/the-government/id443314/) | 2026-11-11 |
| NZ | Executive Council of New Zealand | [Amtliche Seite](https://www.dpmc.govt.nz/our-business-units/cabinet-office/ministers-and-their-portfolios/ministerial-list) | 2026-11-11 |
| PH | Office of the President of the Philippines | [Amtliche Seite](https://op-proper.gov.ph/) | 2026-11-13 |
| PK | Cabinet Division, Government of Pakistan | [Amtliche Seite](https://cabinet.gov.pk/) | 2026-11-13 |
| PL | Rada Ministrów | [Amtliche Seite](https://www.gov.pl/web/premier/sklad-rady-ministrow) | 2026-11-11 |
| PT | XXV Governo Constitucional | [Amtliche Seite](https://portugal.gov.pt/pt/gc25/governo/composicao) | 2026-11-11 |
| SE | Sveriges regering | [Amtliche Seite](https://www.regeringen.se/sveriges-regering/) | 2026-11-11 |
| SG | Prime Minister’s Office Singapore | [Amtliche Seite](https://www.pmo.gov.sg/) | 2026-11-13 |
| SI | Vlada Republike Slovenije | [Amtliche Seite](https://www.gov.si/en/state-authorities/government/about-the-government/) | 2026-11-11 |
| SK | Vláda Slovenskej republiky | [Amtliche Seite](https://www.vlada.gov.sk/vlada-sr/clenovia-vlady/) | 2026-11-11 |
| UA | Cabinet of Ministers of Ukraine | [Amtliche Seite](https://www.kmu.gov.ua/en/catalog) | 2026-11-13 |
| US | Cabinet of the United States | [Amtliche Seite](https://www.whitehouse.gov/administration/cabinet/) | 2026-11-11 |
| ZA | Government of South Africa | [Amtliche Seite](https://www.gov.za/about-government/government-system) | 2026-11-12 |

Die zwölf Ergänzungen vom 13.11.2026 betreffen AR, EG, GH, IN, KE, KR, MA, MY, NG, PH, PK und SG. Die Prüfung belegt Institutions-Webseiten und deren Verweise; keine aktuellen Amtsträger wurden übernommen. Abrufhindernisse bei weiteren recherchierten Ländern führten nicht zu Ersatzdaten.

## Separater Verlauf: amtliche Regierungsmitteilungen
Die neue Datei `data/government-events.json` enthält **sieben** ausdrücklich datierte amtliche Mitteilungen für Frankreich, Dänemark, Slowenien, Norwegen, Japan, Lettland und die Ukraine mit Ereignistyp, wirksamem Datum, Primärquellenlink, Prüftag, erläuternder Einschränkung und **Referenz auf einen belegten Regierungs-Institutionseintrag desselben Staates**. `governments.js` verwirft unzulässige Ereignistypen, falsche Quellendomänen-Protokolle, Datumskollisionen, fehlende Institutionsreferenzen, Länderwechsel und doppelte IDs. Die Chronik ist **kein lückenloser weltpolitischer Ereignisfeed**. Siehe [GOVERNMENT-EVENTS.md](GOVERNMENT-EVENTS.md).

## Rechercheunterstützung und Quellenhierarchie
Das externe US-Behördenverzeichnis [CIA World Leaders](https://www.cia.gov/resources/world-leaders) führt einen eigenen internationalen Vergleichskatalog und dient ausschließlich als **sekundäre Recherchehilfe** für die Identifizierung potenzieller Regierungsämter. Es wird **nicht** automatisch in diese App importiert und ersetzt keine jeweilige nationale Primärquelle, keine Amtszeitprüfung und keine unabhängige rechtliche Herkunftsprüfung.

## Nächster Ausbau
1. Nationale Primärquellen für die übrigen 153 Staaten prüfen (und alle 42 bestehenden regelmäßig erneut), Dokumentstand, Quellenausfall und Rechte protokollieren.
2. Echte aktuelle und historische Amtsinhaber mit separat nachgewiesenen Ernennungs- und Entlassungsdaten sowie Zeitachsen pro Amt modellieren. Vollständigkeit der Personen und Institutionen getrennt bewerten.
3. Staatliche Ebenen inklusive Gebietsschlüssel (AGS, ISO 3166-2, NUTS und jeweilige landesspezifische amtliche Identitäten), Koalitions- und Parteiverknüpfungen mit überprüfbaren IDs hinzufügen.
4. Zeitlich korrekte Korrekturen/Quellenversionen, Provenance-Graph, unabhängige Backups und klaren Redaktionierungsprozess etablieren.
5. Quelldatenrechte, Accessibility, Hosting, nationale Nutzungslizenzen, personenbezogene Angaben und öffentliche Freigabe rechtlich prüfen.

## Technische Prüfungen
`tests/test_governments.cjs`, `tests/test_government_events.cjs` und echte Chromium-Desktop-/Smartphone-Prüfungen testen Quellen-/Ereignisvalidierung, Quellenabdeckung, Länderwechsler, Länder ohne Daten und amtliche Beleglinks. Ein grüner Test ist keine amtliche Zertifizierung, keine aktuelle ministerielle Besetzungsprüfung und keine Freigabe zur öffentlichen Veröffentlichung.


## Ergänzung 0.1.20 · 13.11.2026

42 von 195 Staaten (21,5 %) besitzen mindestens einen Institutions-Einstieg; 153 sind noch offen. Vier neue amtliche Seiten wurden inhaltlich abgerufen:

| Staat | Institution | Amtlicher Beleg | Prüftag |
| --- | --- | --- | --- |
| HR | Vlada Republike Hrvatske | [Government Members](https://vlada.gov.hr/government-members/15051) | 2026-11-13 |
| LT | Lietuvos Respublikos Vyriausybė | [Ministries](https://lrv.lt/en/ministries/) | 2026-11-13 |
| LV | Ministru kabinets | [Cabinet composition](https://www.mk.gov.lv/en/cabinet-composition) | 2026-11-13 |
| UA | Cabinet of Ministers of Ukraine | [Central and local executive authorities](https://www.kmu.gov.ua/en/catalog) | 2026-11-13 |

Die beiden datierten Mitteilungen zu Lettland (28.05.2026, veröffentlicht 29.05.) und Ukraine (16.07.2026) sind als Einzelereignisse hinzugekommen. Aktuelle Personenbesetzungen werden daraus nicht abgeleitet. Gesamtchronik: sieben Mitteilungen in sieben Staaten. Suche, Sortierung und Direktwahl der jeweiligen Landes-Chronik sind vollständig auf den vorhandenen Bestand beschränkt.

Weitere recherchierte Seiten aus CL, MX, IL, CO, ID und AE wurden bei unlesbarem Abruf/403/Timeout nicht in den neuen verifizierten Bestand aufgenommen.

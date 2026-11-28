# PoliticsFeed · detaillierter Entwicklungsstand 2026-11-28

**Gewichtete Gesamt-Umsetzungsschätzung: 70,2 %**, berechnet aus **92 Teilzielen**. Quellstand: Lab 0.1.48 mit quellenbelegter Parteienrecherche. Letzte Test-APK: `0.1.48-lab`.

Gewichtete Umsetzungsschätzung der vereinbarten Gesamtvision, aus einzeln benannten Teilzielen. Keine Messung vollständiger Datenqualität oder Fehlerfreiheit. 100 % gilt nur für den ausdrücklich benannten Umfang. Unbewertete Abnahmen erhalten keine Fertigstellungsgutschrift, ohne eine schlechte visuelle Qualität zu behaupten.

Designabgleich: 34 von 50 Kriterien erreicht. Vorlagen für 9 von zehn Ansichten lagen vor. Die frühere pauschale 49,4-%-Schätzung verwendete eine gröbere Methode.

## Bereichsübersicht

| Bereich | Gewicht | Umsetzungsstand |
| --- | ---: | ---: |
| Nachrichten und weltweite Quellen | 20 % | 72,0 % |
| Interaktive Karten | 15 % | 88,8 % |
| Deutschland bis zur Kommune | 12 % | 70,5 % |
| Weltweites Wahlzentrum | 12 % | 60,5 % |
| Parteien und Regierungsverzeichnisse | 10 % | 47,6 % |
| Responsive App und Bedienung | 8 % | 78,5 % |
| Diagramme und Datenauswertung | 6 % | 97,5 % |
| Betrieb und Quellenfreigaben | 8 % | 35,0 % |
| Qualitätssicherung | 4 % | 80,0 % |
| Versionierung und Veröffentlichung | 2 % | 50,0 % |
| Einstellungen und persönlicher Fokus | 3 % | 96,8 % |

## Gezählt statt geschätzt

| Bestand | Aktueller Wert | Bedeutung |
| --- | ---: | --- |
| Länderwahl | 195/195 | 100,0 % des definierten Auswahlumfangs |
| Eigene Weltkarten-Geometrie | 195/195 Länder | 206 Länder- und Gebietsgeometrien insgesamt, einschließlich zusätzlicher Gebiete außerhalb des Projektkatalogs |
| Namensbestand | 1672 Namen in 149/195 Ländern | 76,4 % Länder mit mindestens einem Namen; keine Vollerfassung |
| Vollständig auditierte Parteienländer | 0/195 | Rechtsstatus und Vollständigkeit separat offen |
| Amtliche Parteiregister | 3 nationale oder föderale Register mit 88 Einträgen | Darunter 23 separat registrierte Gliederungen. Stand und Geltungsbereich sind je Register belegt. |
| Parteienrecherche | 44 Wahlzeilen für 33 Registereinträge | 11 Vergleiche zwischen zwei Wahlausgaben. Namen und Quellen sind je Ergebnis nachvollziehbar. |
| Regierungs-Institutionsquellen | 195/195 Länder | 100,0 % Quellenabdeckung; keine Kabinettsvollständigkeit |
| Vollständig verifizierte aktuelle Kabinette | 0 | Keine vollständigen Amtsinhaber-/Amtszeitbestände |
| Kabinettsdaten und Koalitionen | 10 Mitgliederlisten mit 182 Amtszuordnungen, 10 Archivstände, 5 Koalitionsbelege | Datierte Quellenstände. Vollständige Amtszeitverläufe sind offen. |
| Regierungs-Chronik | 10/195 Länder | Länder mit mindestens einem datierten Regierungsbeleg |
| Direkte Wikipedia-Verknüpfungen | 27 Artikellinks für 23 Partei-IDs | Sprachvarianten zählen nicht als weitere Partei |
| Nationale aktive Feedländer | 22/195 | 11,3 %; globale Feeds nicht umgedeutet |
| Erfolgreiche aktive Feeds | 67/68 | 98,5 % in diesem Abruf, keine Dauerverfügbarkeitsquote |
| RSS-Snapshot | 1443 Titel, davon 5 älterer Cache | Geprüft: 2026-11-27T19:52:58.491519Z |
| Deutschland-Verzeichnis | 16 Länder, 401 Kreise, 10747 Gemeinden | Ausgabe 2026-01-31; spätere Gebietsänderungen nicht zugesichert |
| Kreisgrenzen | 401/401 Kreise | Kartenausgabe 2026-01-01, deutschlandweiter Schlüsselabgleich |
| Gemeindegrenzen | 10747/10747 Gemeinden | Kartenausgabe 2026-01-01, deutschlandweiter Schlüsselabgleich |
| Nationale Kammerprofile | 278 Kammern in 193 Ländern | Einkammer- und Zweikammersysteme, IPU-Status und datierte Mitgliederangaben |
| IPU-Parlamentswahlen | 193/195 Länder, davon 142 mit Sitzangaben | Je Land die jüngste im Import enthaltene Wahl der unteren oder einzigen Kammer |
| Amtliche Wahlarchive | 4 nationale Wahlausgaben | Deutschland 2025, Kanada 2025, Neuseeland 2023 und 2026 |
| Europawahlergebnisse | 10 Wahlperioden, 193 Länderergebnisse | Fraktionssitze bei der konstituierenden Sitzung jeder Wahlperiode |
| Europäische Wahlstatistik | 1711 nationale Listenergebnisse | 212 Beteiligungswerte in 16 Wahljahren |
| Wahlkampfmaterial | 56 Quellen in 2 Wahlen | Programme, Porträts und Debatten |
| Internationale Institutionen | 20 Profile, 11 Ereignisse, 49 Pressemitteilungen | Kuratierte Auswahl mit getrennten Ereignistypen und Quellenlinks |
| Amtlicher Wahlkalender | 25 Termine in 13 Ländern | Quellenprüfung per Skript für zwei Behörden |
| Offline-UI | 663 eigene Schlüssel je DE/EN/FR/ES | Vier teilweise lokalisierte Sprachen, kein Anteil aller Sprachen der Welt |

## Alle Teilziele

Die Spalte „Art“ trennt gezählte Datenabdeckung, Umsetzungsschätzung und Abnahme eines konkret benannten Umfangs. Die Untergewichte werden innerhalb eines Bereichs zu 100 % summiert; Bereichsgewichte stehen oben. 100 % einer Prüfsuite bedeutet ausschließlich: die angeforderten vorhandenen Fälle bestehen.

### Nachrichten und weltweite Quellen · 72,0 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| RSS-/Atom-/RDF-Metadatenimport | 100,0 % | Umsetzungsschätzung · 10 % | Vorhandener begrenzter Import; weitere Quellformate bei Bedarf. | [scripts/refresh.py](../scripts/refresh.py) |
| Timeout, Retry, 429 und Cache-Fallback | 100,0 % | Umsetzungsschätzung · 8 % | Fehler einzelner Anbieter bleiben sichtbar; keine Erreichbarkeitsgarantie. | [tests/test_refresh.py](../tests/test_refresh.py) |
| Zeitstempel und Kennzeichnung älterer Titel | 100,0 % | Umsetzungsschätzung · 8 % | Cache-Titel werden ausdrücklich getrennt. | [snapshot-sync.js](../snapshot-sync.js) |
| Nationale aktive Feedländer | 11,3 % | gezählte Abdeckung · 25 % | Österreich, Indien und Japan ergänzen die Abdeckung. Bei ausgeschöpftem Titellimit bleibt ein frisch abgerufener nationaler Titel je vertretenem Land erhalten, soweit Plätze verfügbar sind. 173 Länder ohne aktivierte nationale Quelle. | [config/sources.json](../config/sources.json) |
| Kombinierte RSS-Suche mit AND/OR/Phrasen/Ausschlüssen | 100,0 % | Umsetzungsschätzung · 10 % | Stichwortsyntax und kombinierbarer Veröffentlichungsbereich mit einschließlichen UTC-Grenzen geprüft. | [news-filter.js](../news-filter.js) |
| Bewusst gestartete Live-Recherche | 90,0 % | Umsetzungsschätzung · 10 % | Provider-Verfügbarkeit und Rate-Limits bleiben offen. | [live-news.js](../live-news.js) |
| Persönliche Themen-/Begriffs-/Frischepriorität | 100,0 % | Umsetzungsschätzung · 8 % | Vorhandene Regeln und Gewichte; kein politisches Inferenzprofil. | [ranking.js](../ranking.js) |
| Produktiver automatischer Snapshot-Dienst | 60,0 % | Umsetzungsschätzung · 12 % | Geplanter Linux-Lauf, verbindliche Exportauswahl und Veröffentlichung mit Rückfall auf die letzte gültige Datei wurden geprüft. Produktive Installation und Dauerbetrieb stehen aus. | [docs/LIVE-CATALOGS.md](../docs/LIVE-CATALOGS.md) |
| Quellenzustand, Verlauf und Einzel-Ausschlüsse | 100,0 % | Umsetzungsschätzung · 5 % | Produktiver Dauerbetrieb separat offen. | [source-analytics.js](../source-analytics.js) |
| Parteinamenfilter und Newsroom-Übergabe | 100,0 % | Umsetzungsschätzung · 4 % | Wörtliche Namenszuordnung; keine Ereignis- oder Verantwortungsbestätigung. | [parties.js](../parties.js) |

### Interaktive Karten · 88,8 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Interaktion der vorhandenen Weltkarte und Länderwahl | 100,0 % | Umsetzungsschätzung · 15 % | Vorhandene Vektorkarte; keine komplette politische Geodatenbank. | [maps.js](../maps.js) |
| Länder im 195er-Katalog mit eigener Weltkarten-Geometrie | 100,0 % | gezählte Abdeckung · 10 % | 195 Länder mit Polygonen. Küsten und Grenzen sind generalisiert. Bei Inselstaaten zeigt der Detailzoom die größte einzelne Landfläche. | [data/geo/world-details.geojson](../data/geo/world-details.geojson) |
| Alle 16 deutschen Bundesländer als Kartenebene | 100,0 % | Abnahme des benannten Umfangs · 15 % | Länderkarte implementiert und lokal geprüft. | [tests/election_ui.py](../tests/election_ui.py) |
| Zoom, Verschieben, Touch und Tastatur | 100,0 % | Abnahme des benannten Umfangs · 15 % | Physische Samsung-Bedienung separat offen. | [tests/usability_ui.py](../tests/usability_ui.py) |
| Amtliche Kreisgrenzen als eigene Kartenebene | 100,0 % | Abnahme der Ausgabe vom 01.01.2026 · 15 % | 401 von 401 Kreisen verknüpft. Flächenauswahl, Bundesland-Zoom, Tastatur und Ausweichbedienung vorhanden. | [tests/district_map_ui.py](../tests/district_map_ui.py) |
| Gemeinde-/Stimmbezirks-Grenzebenen | 65,0 % | Umsetzungsschätzung · 15 % | Alle 10.747 Gemeindegrenzen sind mit dem Ortsverzeichnis verknüpft und auswählbar. Verbundene Geräte können geprüfte Ausgaben ohne APK-Wechsel beziehen. Stimmbezirke und ein Produktionsendpunkt stehen aus. | [tests/district_map_ui.py](../tests/district_map_ui.py) |
| OSM-Karten-/Kachelebenen | 90,0 % | Umsetzungsschätzung · 10 % | Zuschaltbare Straßenkarte mit Herkunft, Touch-/Tastatursteuerung und normalem HTTP-Cache implementiert. Physische Android-Abnahme und langfristiger Anbieterbetrieb offen. | [tests/extensions_ui.py](../tests/extensions_ui.py) |
| Verifizierte lokale Ereignismarker/Overlays | 0,0 % | Umsetzungsschätzung · 5 % | Ereignisort nicht aus bloßer Ortsnennung ableiten. | [docs/ROADMAP.md](../docs/ROADMAP.md) |

### Deutschland bis zur Kommune · 70,5 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Bundesweites amtliches Gebietsverzeichnis der Ausgabe 31.01.2026 | 100,0 % | gezählte Abdeckung · 20 % | 16 Länder, 401 Kreise, 10.747 Gemeinden; keine Zusicherung des heutigen Gebietsstands. | [config/regions.json](../config/regions.json) |
| Bundeslandauswahl und stabile IDs | 100,0 % | Abnahme des benannten Umfangs · 10 % | Vorhandene Kennungen und alte Einstellungen kompatibel. | [regions.js](../regions.js) |
| Kreis-/kreisfreie-Stadt-Auswahl | 100,0 % | Abnahme des benannten Umfangs · 10 % | Nur Kinder des gewählten Bundeslands anzeigen. | [tests/regions_ui.py](../tests/regions_ui.py) |
| Gemeinde-/AGS-Suche und mehrdeutige Ortsnamen | 100,0 % | Abnahme des benannten Umfangs · 15 % | Begrenzte Treffer, Gebietsweg, Reset und Stadtstaaten geprüft. | [tests/regions_ui.py](../tests/regions_ui.py) |
| Strikter Regionsfilter für Quellenmeldungen | 100,0 % | Umsetzungsschätzung · 10 % | Quellengebiet bleibt von Ereignisort getrennt. | [regions.js](../regions.js) |
| Flächendeckende kommunale Nachrichtenquellen | 0,0 % | Umsetzungsschätzung · 10 % | Noch keine deutschlandweite Zuordnung lokaler Feeds. | [docs/REGIONS-2026-11-16.md](../docs/REGIONS-2026-11-16.md) |
| Rats-/Ausschuss-/Sitzungsdaten flächendeckend | 0,0 % | Umsetzungsschätzung · 10 % | Einzelne institutionelle Links ersetzen keinen vollständigen Datenbestand. | [docs/ROADMAP.md](../docs/ROADMAP.md) |
| Automatische Übernahme neuer amtlicher Gebietsausgaben | 55,0 % | Umsetzungsschätzung · 10 % | Der Client übernimmt veröffentlichte Verzeichnisse, Kreisgrenzen und Gemeindegrenzen gemeinsam und hält die letzte gültige Ausgabe offline vor. Automatische Beschaffung, redaktionelle Prüfung neuer Amtsausgaben und zentraler Betrieb stehen aus. | [docs/LIVE-CATALOGS.md](../docs/LIVE-CATALOGS.md) |
| Entsprechende Gebietshierarchien anderer Staaten | 0,0 % | Umsetzungsschätzung · 5 % | Länderspezifische amtliche Modelle und Quellen ergänzen. | [docs/ROADMAP.md](../docs/ROADMAP.md) |

### Weltweites Wahlzentrum · 60,5 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Amtliches Bundestagswahlarchiv 2025 | 100,0 % | Abnahme des benannten Umfangs · 25 % | Bund, 16 Länder und 299 Wahlkreise importiert. | [data/elections/btw2025.json](../data/elections/btw2025.json) |
| Erst-/Zweitstimme, Vergleich und Wahlbeteiligung | 100,0 % | Abnahme des benannten Umfangs · 15 % | Vorhandene Zahlen-/Nullwertdarstellung geprüft. | [tests/test_elections.cjs](../tests/test_elections.cjs) |
| Internationaler Bestand amtlicher Wahlarchive | 37,0 % | Umsetzungsschätzung · 15 % | Vier Primärarchive für DE, CA und NZ. Neuseeland hat zwei Wahlausgaben, mit Direktlink vom Kalender. Neue Ausgaben können über das Live-Wahlpaket eingespielt werden. Nationale Listensitze liegen für alle zehn regulären Europawahlen vor. Weitere nationale Primärarchive fehlen. | [docs/INTERNATIONALES-WAHLARCHIV.md](../docs/INTERNATIONALES-WAHLARCHIV.md) |
| Automatisch gepflegter Wahlkalender | 83,0 % | Umsetzungsschätzung · 15 % | 25 belegte Termine aus 13 Ländern. 16 Termine an zwölf amtlichen Webseiten nachgeprüft. Terminbezogene Prüfdaten und die Ausfallbehandlung sind geprüft. Weitere Behörden und ein geplanter produktiver Lauf stehen aus. | [scripts/refresh_election_calendar.cjs](../scripts/refresh_election_calendar.cjs) |
| Amtliche Live-Auszählung | 0,0 % | Umsetzungsschätzung · 15 % | Datenlieferung, Auszählungsstand, Korrekturen und Zeitstempel fehlen. | [docs/ROADMAP.md](../docs/ROADMAP.md) |
| Hochrechnungen | 0,0 % | Umsetzungsschätzung · 5 % | Belastbare Datenquelle und klare Status-/Methodenkennzeichnung fehlen. | [docs/ROADMAP.md](../docs/ROADMAP.md) |
| Reale Umfrage-Zeitreihen | 0,0 % | Umsetzungsschätzung · 5 % | RSS-Titelzählungen sind keine Wähleranteile. | [docs/ROADMAP.md](../docs/ROADMAP.md) |
| Wahlkampf-/Debatten-/Programmzentrum | 50,0 % | Umsetzungsschätzung · 5 % | Zwei historische Wahlen; Materialart, Suchfeld, 29 deutsche Parteiporträts und drei Debattenquellen. Weitere Länder, Wahlgänge und laufende Wahlkämpfe fehlen. | [docs/WAHLARCHIV-ENTWICKLUNG.md](../docs/WAHLARCHIV-ENTWICKLUNG.md) |

### Parteien und Regierungsverzeichnisse · 47,6 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Neutraler 195-Länder-Auswahlkatalog | 100,0 % | gezählte Abdeckung · 5 % | Alle Staaten im definierten Produktumfang auswählbar. | [config/countries.json](../config/countries.json) |
| Länder mit mindestens einem Namenseintrag | 76,4 % | gezählte Abdeckung · 25 % | 1.672 Namen in 149 Ländern. 46 Länder ohne Namensbestand. Datierte Wahlbelege und Rechtsstatus werden separat ausgewiesen. | [docs/PARTY-INTAKE-2026-11-17b.md](../docs/PARTY-INTAKE-2026-11-17b.md) |
| Namenssuche, Aliase und nachladbarer Parteienkatalog | 100,0 % | Abnahme des benannten Umfangs · 5 % | 1.672 Namen mit Suchbegriffen. Direkter Wechsel von einer Parlamentswahl ins Länderregister und zurück. Amtliche Registereinträge mit 44 nachvollziehbaren Wahlzeilen und wörtlicher Schlagzeilenrecherche. | [tests/test_party_filters.cjs](../tests/test_party_filters.cjs) |
| Geprüfte amtliche Registerausgaben auf nationaler oder föderaler Ebene | 1,5 % | gezählte Abdeckung · 15 % | Drei vollständige amtliche Registerausgaben im dokumentierten Quellenumfang mit 88 Einträgen. Regionale Register, durchgängige Aktualisierung und weitere Länder fehlen. | [docs/PARTY-REGISTRATION.md](../docs/PARTY-REGISTRATION.md) |
| Länder mit amtlichem Regierungs-Institutionseinstieg | 100,0 % | gezählte Abdeckung · 15 % | 195 Länder mit einem staatlichen Einstieg. Bei Fachbehörden ist das Ressort ausgewiesen. Kabinettsbesetzung und regelmäßige Nachprüfung bleiben eigene Aufgaben. | [data/governments.json](../data/governments.json) |
| Vollständige aktuelle Kabinette/Amtsinhaber | 0,0 % | gezählte Abdeckung · 10 % | 10 quellenbelegte Mitgliederlisten und Archivstände mit 182 Amtszuordnungen. Suche nach Name, Ressort oder Land. Vollständige Amtszeiten und laufende Verifikation pro Land stehen aus. | [docs/GOVERNMENTS.md](../docs/GOVERNMENTS.md) |
| Länder mit mindestens einer datierten Regierungsmitteilung | 5,1 % | gezählte Abdeckung · 5 % | 10 datierte Mitteilungen aus 10 Ländern sind erfasst. Eine durchgehende Chronik pro Land steht aus. | [data/government-events.json](../data/government-events.json) |
| Automatisch gepflegte offizielle Parteiwebseiten/-feeds | 0,0 % | Umsetzungsschätzung · 5 % | Aktuell Recherche-Rezepte, keine verifizierten Feeds je Partei. | [data/party-source-plan.json](../data/party-source-plan.json) |
| Direkte Wikipedia-Parteiverknüpfungen | 1,4 % | gezählte Abdeckung · 3 % | 27 Artikellinks für 23 verschiedene Partei-IDs von 1.672 Einträgen. Weitere Links prüfen. | [data/wikipedia-links.json](../data/wikipedia-links.json) |
| Modulare YouTube-/Wikipedia-Recherchelinks | 100,0 % | Umsetzungsschätzung · 3 % | Bewusste externe Suche; keine automatisierte Social-Media-Sammlung. | [media.js](../media.js) |
| Echte belegte Parteienlogos | 0,0 % | Umsetzungsschätzung · 4 % | Aktuell Monogramme/Flaggen statt flächendeckender Original-Logos. | [app.js](../app.js) |
| Verifizierte offizielle Social-Media-Konten | 0,0 % | gezählte Abdeckung · 5 % | Noch keine geprüften Konten importiert. | [data/parties.json](../data/parties.json) |

### Responsive App und Bedienung · 78,5 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Telefon-/Tablet-/Desktop-Layout | 100,0 % | Abnahme des benannten Umfangs · 20 % | Vorhandene Breiten lokal geprüft; Realgerät separat. | [tests/design_ui.py](../tests/design_ui.py) |
| Hell/Dunkel/System und reduzierte Bewegung | 100,0 % | Abnahme des benannten Umfangs · 10 % | Lokale Theme-/Kontrastprüfungen bestanden. | [tests/theme_ui.py](../tests/theme_ui.py) |
| Navigation, Browserhistorie und Ansichtsfokus | 100,0 % | Abnahme des benannten Umfangs · 10 % | Weitere Assistenztechnologie-Abnahme bleibt offen. | [tests/interaction_audit_ui.py](../tests/interaction_audit_ui.py) |
| Nachladen ohne Verlust vorhandener Karten/Details | 100,0 % | Abnahme des benannten Umfangs · 10 % | News, Parteien und Regierungsquellen geprüft. | [tests/governments_ui.py](../tests/governments_ui.py) |
| Tastaturbedienung über alle Detailbereiche | 90,0 % | Umsetzungsschätzung · 10 % | Kernabläufe geprüft; vollständiger manueller Audit offen. | [tests/interaction_audit_ui.py](../tests/interaction_audit_ui.py) |
| Vollständige UI-Lokalisierung der vier eingebauten Sprachen | 62,0 % | Umsetzungsschätzung · 15 % | 607 eigene Schlüssel in DE/EN/FR/ES. Ergänzt wurden Beschriftungen für Kalender- und Newsroom-Filter, Kalenderstatus und Quellenbelege. Detailtexte bleiben teilweise deutsch. | [locales/source.de.json](../locales/source.de.json) |
| Alle zusätzlich gewünschten Sprachpakete | 0,0 % | Umsetzungsschätzung · 10 % | Google-Staging vorhanden; produktive weltweite Sprachpakete fehlen. Neue Funktionen besitzen geprüfte DE/EN/FR/ES-Texte. | [docs/TRANSLATION.md](../docs/TRANSLATION.md) |
| Direkter Abgleich gegen die zehn ursprünglichen Screenshots | 68,0 % | Abnahme des benannten Umfangs · 15 % | 34 von 50 Prüfpunkten erreicht. Neun Vorlagen abgenommen. Die zehnte Vorlage und elf Punkte der gelieferten Vorlagen bleiben offen. | [docs/VISUAL-REVIEW-0.1.34.md](../docs/VISUAL-REVIEW-0.1.34.md) |

### Diagramme und Datenauswertung · 97,5 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Quellen-Erfolg, Fehler und Verlauf | 100,0 % | Abnahme des benannten Umfangs · 30 % | Bezieht sich auf tatsächlich beobachtete Abrufe. | [source-analytics.js](../source-analytics.js) |
| RSS-Themen-/Länder-/Parteierwähnungsdiagramme | 100,0 % | Abnahme des benannten Umfangs · 25 % | Erwähnungen ausdrücklich von Unterstützung/Votum getrennt. | [charts.js](../charts.js) |
| Diagramme des importierten amtlichen Wahlarchivs | 100,0 % | Abnahme des benannten Umfangs · 25 % | Gilt für den vorhandenen Bundestagswahlbestand. | [election-ui.js](../election-ui.js) |
| Fehlende Werte, Cache und Zeitstände verständlich | 100,0 % | Abnahme des benannten Umfangs · 10 % | Keine erfundenen Nullwerte für unbekannte Daten. | [tests/test_charts.cjs](../tests/test_charts.cjs) |
| Weitere reale politische Zeitreihen | 75,0 % | Umsetzungsschätzung · 10 % | Wahlbeteiligung und Zusammensetzung des Europäischen Parlaments mit Landesvergleich. Elf neue Parteivergleiche zwischen nationalen Wahlausgaben. Weitere Institutionen und nationale Zeitreihen bleiben offen. | [docs/PARTY-REGISTRATION.md](../docs/PARTY-REGISTRATION.md) |

### Betrieb und Quellenfreigaben · 35,0 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Offline-Grundbetrieb und Verzicht auf Tracking | 100,0 % | Umsetzungsschätzung · 20 % | Keine gespeicherten GPS-Koordinaten oder politischen Inferenzprofile. | [android/src/main/AndroidManifest.xml](../android/src/main/AndroidManifest.xml) |
| Produktiver Snapshot-HTTPS-Endpunkt | 35,0 % | Umsetzungsschätzung · 20 % | Versioniertes Paket aus einem echten RSS-Lauf und HTTPS-Prüfkommando sind vorhanden. Ein produktiver Webhost steht aus. | [tests/test_live_news_operations.py](../tests/test_live_news_operations.py) |
| Produktive Google-Übersetzung | 0,0 % | Umsetzungsschätzung · 15 % | Kein aktiver Google-Cloud-Übersetzungsdienst freigegeben/deployt. | [docs/TRANSLATION.md](../docs/TRANSLATION.md) |
| Serveradapter/Zielsprachen-/Platzhaltervalidierung | 100,0 % | Abnahme des benannten Umfangs · 5 % | Vorbereiteter Adapter lokal geprüft; kein Nachweis eines aktiven Dienstes. | [services/google_translation.py](../services/google_translation.py) |
| Produktive Cloud-Identität, Quoten und Kostenkontrolle | 0,0 % | Umsetzungsschätzung · 5 % | Für tatsächlichen Betrieb noch einzurichten. | [docs/TRANSLATION.md](../docs/TRANSLATION.md) |
| Abgeschlossene Quellen-/Weiterverwendungsfreigaben | 0,0 % | Umsetzungsschätzung · 15 % | Quellenbeleg allein ersetzt keine Freigabe aller geplanten Verwendungen. | [docs/COMPLIANCE.md](../docs/COMPLIANCE.md) |
| Produktives Monitoring und Wartungsbetrieb | 30,0 % | Umsetzungsschätzung · 10 % | Quellenalter, Vertragsprüfung und der Zustand des letzten Abrufs sind per Kommando prüfbar. Alarmierung und dauerhafter Betrieb stehen aus. | [scripts/check_live_news.cjs](../scripts/check_live_news.cjs) |
| Abgeschlossene Betreiber-/Store-Veröffentlichungsunterlagen | 0,0 % | Umsetzungsschätzung · 10 % | Endgültige Freigabeunterlagen vor öffentlicher Version fertigstellen. | [docs/COMPLIANCE.md](../docs/COMPLIANCE.md) |

### Qualitätssicherung · 80,0 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Vorhandene JavaScript-Prüfsuiten | 100,0 % | Abnahme des benannten Umfangs · 15 % | 100 % der angeforderten Suiten; kein Beweis aller denkbaren Fehlerfälle. | [scripts/check_local.py](../scripts/check_local.py) |
| Vorhandene Python-/Paketierungsprüfungen | 100,0 % | Abnahme des benannten Umfangs · 15 % | Aktueller angeforderter lokaler Prüfstand. | [scripts/check_local.py](../scripts/check_local.py) |
| Vorhandene echte Browser-Prüfsuiten | 100,0 % | Abnahme des benannten Umfangs · 20 % | 13 Suiten nach Abschluss dieses Laufs; keine physische Geräteprüfung. | [scripts/check_local.py](../scripts/check_local.py) |
| Native Java-Validator-Tests | 100,0 % | Abnahme des benannten Umfangs · 15 % | Snapshot-Validator und Direktfeed-Parser/Collector werden getrennt lokal getestet; reale Samsung-Abnahme bleibt offen. | [android/src/test/java/cloud/kosch/politicsfeed/NativeFeedRefreshTest.java](../android/src/test/java/cloud/kosch/politicsfeed/NativeFeedRefreshTest.java) |
| APK-Signatur/Identität/Assets geprüft | 100,0 % | Abnahme des benannten Umfangs · 15 % | Auslieferung nur nach abschließender tatsächlicher APK-Prüfung. | [scripts/release_manifest.py](../scripts/release_manifest.py) |
| Physische Samsung-Abnahme des aktuellen Builds | 0,0 % | Abnahme des benannten Umfangs · 10 % | Aktuellen Lab-Build auf deinem Gerät testen. | [docs/LAB-BUILD.md](../docs/LAB-BUILD.md) |
| Vollständiger realer Screenreader-Audit | 0,0 % | Abnahme des benannten Umfangs · 10 % | Noch keine vollständige TalkBack-/Screenreader-Abnahme. | [docs/FEATURE-VERIFICATION.md](../docs/FEATURE-VERIFICATION.md) |

### Versionierung und Veröffentlichung · 50,0 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Quellstand, Commits und Datei-Hash-Nachweis | 100,0 % | Abnahme des benannten Umfangs · 15 % | Der ausgelieferte Build erhält eine konkrete Quellenreferenz. | [scripts/release_manifest.py](../scripts/release_manifest.py) |
| Neue lokal gebaute Test-APK | 100,0 % | Abnahme des benannten Umfangs · 20 % | PoliticsFeed Lab 0.1.35. Build und Signatur separat dokumentiert. | [android/build.gradle](../android/build.gradle) |
| Dauerhaft gesicherte Lab-Testsignatur | 100,0 % | Abnahme des benannten Umfangs · 15 % | Nur Lab-Testkanal; keine Produktionssignatur. | [docs/LAB-BUILD.md](../docs/LAB-BUILD.md) |
| Bisherige Alpha-/Preview-Signatur hier wiederhergestellt | 0,0 % | Abnahme des benannten Umfangs · 15 % | Alte Signaturdateien hier nicht verfügbar; Lab installiert parallel. | [docs/LAB-BUILD.md](../docs/LAB-BUILD.md) |
| Dauerhafte Produktionssignatur | 0,0 % | Umsetzungsschätzung · 15 % | Noch einzurichten; Lab-Schlüssel nicht dafür verwenden. | [docs/RELEASE-GATES-2026-11-15.md](../docs/RELEASE-GATES-2026-11-15.md) |
| Neue reguläre öffentliche Version freigegeben | 0,0 % | Abnahme des benannten Umfangs · 15 % | Lab ist eine Testauslieferung, keine Produktivfreigabe. | [docs/LAB-BUILD.md](../docs/LAB-BUILD.md) |
| Play-Store-Veröffentlichung | 0,0 % | Abnahme des benannten Umfangs · 5 % | Noch nicht erfolgt. | [docs/ROADMAP.md](../docs/ROADMAP.md) |

### Einstellungen und persönlicher Fokus · 96,8 %

| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |
| --- | ---: | --- | --- | --- |
| Manuelle Länder-/Ortswahl ohne Standardwohnort | 100,0 % | Abnahme des benannten Umfangs · 15 % | Kein automatischer Ahrensburg-/Stormarn-Fokus. | [location.js](../location.js) |
| Einmalige Standortfreigabe und lokale Länderzuordnung | 90,0 % | Umsetzungsschätzung · 10 % | Code/Browserfälle vorhanden; physisches Android-Verhalten noch abnehmen. | [docs/LOCATION-PRIVACY.md](../docs/LOCATION-PRIVACY.md) |
| Einrichtungsassistent und Dashboard-Anordnung | 100,0 % | Abnahme des benannten Umfangs · 10 % | Module, Reihenfolge und getrennte Entwürfe geprüft. | [setup.js](../setup.js) |
| Lokale Speichereinwilligung und vollständiger Reset | 100,0 % | Abnahme des benannten Umfangs · 15 % | Ohne Einwilligung nur Sitzungsspeicher. | [profiles.js](../profiles.js) |
| Einstellungen exportieren/importieren | 100,0 % | Abnahme des benannten Umfangs · 15 % | Keine Übernahme von Speicher-/GPS-Freigaben aus Dateien. | [profiles.js](../profiles.js) |
| Eigene Quellenlinks hinzufügen/bearbeiten | 100,0 % | Abnahme des benannten Umfangs · 5 % | Validierung, Duplikate, Reihenfolge und Abbruch geprüft. | [tests/source_edit_ui.py](../tests/source_edit_ui.py) |
| Eigene Quellen entfernen mit Bestätigung | 100,0 % | Abnahme des benannten Umfangs · 5 % | Abbrechen lässt den Bestand unverändert. | [tests/smoke_ui.py](../tests/smoke_ui.py) |
| Eigene Links als echte Live-RSS-Abos | 85,0 % | Umsetzungsschätzung · 15 % | Einzeln aktivierbare Aktualisierung bei sichtbarer App, 15-Minuten-Abstand, Fehler-Backoff und optionaler lokaler Titelcache implementiert. Browser benötigt CORS. Physischer Android-/WebView-Test, Dauerbetrieb und Hintergrundaktualisierung bleiben offen. | [tests/feed_subscriptions_ui.py](../tests/feed_subscriptions_ui.py) |
| YouTube-Short-Binder mit drei Beispielen | 100,0 % | Abnahme des benannten Umfangs · 5 % | Allgemeine Politik, spezielleres Thema, KI/Arbeitsmarkt. | [youtube-shortcuts.js](../youtube-shortcuts.js) |
| Eigene Short-Suchbegriffe bearbeiten und speichern | 100,0 % | Abnahme des benannten Umfangs · 5 % | Frei belegbare Begriffe; bewusste externe Suche. | [tests/test_youtube_shortcuts.cjs](../tests/test_youtube_shortcuts.cjs) |

## Testauslieferung und nächster Abnahmeschritt

PoliticsFeed Lab ist eine eigene Testinstallation mit Paketkennung `cloud.kosch.politicsfeed.lab`. Sie ersetzt keine vorhandene Alpha/Preview und übernimmt deren privaten Speicher nicht automatisch. Für Übernahme den vorhandenen Einstellungs-Export/-Import verwenden. Die Lab-Testsignatur ist gesichert; sie ist keine Produktionssignatur. Die reguläre veröffentlichte Alpha bleibt 0.1.25.

Für eine belastbare nächste Freigabe zuerst die neue APK auf dem Samsung-Gerät prüfen und die offenen Punkte aus dem Designabgleich nachziehen. Danach folgen der freigegebene Snapshot-Dienst, die produktive Übersetzung und die deutlich größeren globalen Datenlücken. Eine Test-APK mit grünen lokalen Prüfungen ist keine Zusage vollständiger Weltabdeckung oder öffentlicher Produktivfreigabe.

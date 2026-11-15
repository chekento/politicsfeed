# Internationaler Namensausbau · 15.11.2026

123 zusätzliche quellenbelegte Namen in zwölf bislang leeren Ländern: **427 Einträge in 35/195 Ländern**. Der Behörden-/Quellenkatalog umfasst 37 Links in 36 Ländern. Alle Rechtsstatus bleiben `not_verified`; kein Land wird als vollständig erfasst ausgewiesen. 160 Länder sind ohne Namen. Der Quellen-Rechercheplan enthält eine Aufgabe je Eintrag, keine automatisch freigeschalteten Newsfeeds.

| Land | Neue Namen | Primärquelle und begrenzter Umfang |
| --- | ---: | --- |
| Italien | 12 | [Camera dei deputati, XIX legislatura](https://www.camera.it/Leg19/46): vollständige Gruppen-/Komponentenlabels; generische gemischte Gruppe, Sprachminderheiten und Ungebundene ausgeschlossen |
| Tschechien | 8 | [Poslanecká sněmovna](https://www.psp.cz/cgi-bin/win/sqw/organy2.sqw?k=1): Clubnamen ohne generischen Club-Präfix |
| Slowakei | 7 | [Národná rada](https://www.nrsr.sk/web/default.aspx?SectionId=69): Clubnamen, gemeinsame Bezeichnung SLOVENSKO - ZA ĽUDÍ nicht aufgeteilt |
| Rumänien | 7 | [Camera Deputaților, 2024–heute](https://www.cdep.ro/ords/pls/parlam/structura.gp): Gruppenlabels mit Originalflexion, generische Gruppenpräfixe entfernt; Minderheiten, Ungebundene und frühere POT-Gruppe ausgeschlossen |
| Bulgarien | 6 | [Народно събрание](https://www.parliament.bg/bg/parliamentarygroups): kyrillische Gruppenlabels; keine abgeleiteten Einzelparteien aus Bündnissen |
| Estland | 6 | [Riigikogu](https://www.riigikogu.ee/en/parliament-of-estonia/parliamentary-groups/): amtlich veröffentlichte englische Bezeichnungen, allgemeiner Gruppensuffix entfernt |
| Lettland | 6 | [15. Saeima, 2026–heute](https://www.saeima.lv/lv/sasaukumi/15-saeima/frakcijas/): Fraktionslabels, gemeinsame Bezeichnungen bleiben ungeteilt |
| Japan | 7 | [House of Representatives](https://www.shugiin.go.jp/internet/itdb_english.nsf/html/statics/english/strength.htm): englische In-House-Gruppenbezeichnungen der Ausgabe 24.09.2026; keine Gleichsetzung von Gruppen und einzelnen Parteien |
| Ghana | 4 | [National Development Planning Commission](https://ndpc.gov.gh/resource_and_publications/political_parties): Namen und Kürzel aus dem Programmverzeichnis; kein Wahlregister, Quellenschreibweise erhalten |
| Costa Rica | 28 | [Tribunal Supremo de Elecciones](https://www.tse.go.cr/partidos_inscritos.html): Teilübernahme aus Escala Nacional, ausdrücklich als Inactivo markierte Zeilen ausgeschlossen. Übrige Namen dadurch nicht als aktiv bestätigt |
| Belgien | 11 | [Kammerdokument 56 1784/002](https://www.dekamer.be/flwb/pdf/56/1784/56K1784002.pdf), 13.11.2026, gedruckte S. 2: Namens-/Kürzellegende; gemeinsames Ecolo-Groen-Label erhalten, Unabhängige ausgeschlossen |
| Kenia | 21 | [National Assembly, historische Liste](https://parliament.go.ke/sites/default/files/2025-02/List%20of%20Members%20by%20Parties%2013th%20Parliament%20as%20at%2024022025_0.pdf), gedruckte S. 13–14: interne Datierung 25.02.2025 hat Vorrang vor abweichendem Dateinamen. Keine heutigen Mitgliedschafts-/Aktivitätsaussagen |

## Daten und Bedienung

Jeder Name behält eine eindeutige ID, Quellenadresse, Zugriffsdatum, Prüfaufgabe und ausdrückliche Umfangsnotiz. Quellenlabels sind keine geprüften rechtlichen Entitäten; das bestehende Feld `official_name` bezeichnet den aus der amtlichen Quelle übernommenen Namen. Bei ausschließlich kyrillischen Namen verwendet die neue Aufnahme einen stabilen Hash der Originalschreibweise, keine erfundene Transliteration. Kein Sitzanteil und keine Mitgliedschaft wird übernommen. Keine Bündnisaufteilung, Fusion oder aktuelle Umbenennung wird aus einer Liste geraten.

Die Karten zeigen die neue Quellenart und beim Öffnen die Umfangsnotiz sowie gegebenenfalls das dokumentierte Ausgabedatum. Unbekannter Geltungsbereich wird nicht mehr als national ausgegeben. Die globale Quellenliste startet eingeklappt; für ein ausgewähltes Land wird sie geöffnet. Neue Bedientexte sind in DE/EN/FR/ES enthalten (202 Schlüssel insgesamt). Die Katalogsuche bleibt akzenttolerant; Nachrichtenzuordnung bleibt konservativ: ein zwischen Kenia und Südafrika geteiltes Kürzel ANC darf allein keine eindeutige Partei bestimmen.

## Prüfungen und offene Grenzen

65 lokale Python-Tests einschließlich Quellenumfang-/Datumsprüfung; JavaScript-Prüfungen für internationale Suche und mehrdeutige Kürzel; vollständige Matcher-Parität über den geladenen Snapshot; deterministisches Android-Assetpaket und lokale Assetprüfung. Browserregressionen prüfen kenianische Quellenzeit, bulgarische Suche und lange italienische Koalitionsnamen bei 390, 834 und 1440 CSS-Pixeln. Die automatischen Browser- und Android-Läufe sind getrennte CI-Nachweise; ein Browserlauf ist keine Samsung-Geräteabnahme.

Unverändert offen: vollständige nationale/regionale/historische Parteiverzeichnisse und Identitätsverknüpfungen, Statusnachweise, neue aktive nationale RSS-Quellen für die hinzugekommenen Länder sowie vollständige Mehrsprachigkeit. Letzte veröffentlichte APK bleibt 0.1.25; dieser Quellenimport allein veröffentlicht keine APK.

# PoliticsFeed – amtlich belegte Regierungswechsel / Chronik (v0.1.20-alpha)

## Worum es sich handelt
Sieben handkuratierte **historische bzw. datierte amtliche Regierungsmitteilungen**, kein vollständiges nationales Kabinettsarchiv, kein Newsfeed und keine Aussage darüber, dass in anderen Ländern keine Regierungswechsel stattfanden. Die Nachrichten-RSS-Zeitreihe und diese datierten amtlichen Belege sind bewusst unterschiedliche Datenarten.

## Dokumentierte Pilotereignisse

| Wirksamkeitsdatum | Staat | Amtlich dokumentierte Mitteilung | Originalbeleg |
|---|---|---|---|
| 26.02.2026 | Frankreich (FR) | Nomination du gouvernement – Ernennungsmitteilung (nicht automatisch gegenwärtige Besetzung) | [Élysée](https://www.elysee.fr/emmanuel-macron/2026/02/26/nomination-du-gouvernement-7) |
| 03.06.2026 | Dänemark (DK) | Beginn der als Mette Frederiksen III dokumentierten Regierungsperiode | [Statsministeriet](https://stm.dk/regeringen/regeringer-siden-1848/regeringen-mette-frederiksen-iii/) |
| 04.06.2026 | Slowenien (SI) | Ernennung der 16. Regierung laut amtlicher Regierungsseite | [GOV.SI](https://www.gov.si/en/state-authorities/government/about-the-government/) |
| 11.09.2026 | Norwegen (NO) | Offizielle Mitteilung über Regierungsumbildung und Personalwechsel | [regjeringen.no](https://www.regjeringen.no/en/whats-new/changes-in-the-government/id3172378/) |
| 17.09.2026 | Japan (JP) | Startdatum der auf der offiziellen Liste als Kabinettsumbildung dokumentierten Regierung, Listenstand 02.11.2026 | [Prime Minister's Office](https://japan.kantei.go.jp/105/meibo/daijin/index.html) |

**Achtung:** Das Ereignisdatum `effective_on` wird nur gesetzt, wenn eine amtliche Seite das Datum ausdrücklich trägt. Ein amtlich datierter Wechsel ist kein Beleg dafür, dass die damaligen Ministerinnen und Minister heute noch im Amt sind. Das Datum der Quellenprüfung (`source_checked_on`, 11.–13.11.2026) ist ein anderes Feld.

## Datensatz- und Prüfregeln
- `data/government-events.json`: Schema 1, 195 Staaten Zielhorizont, Liste `events`, letzter manueller Review. Je Ereignis: stabile ID, ISO-2-Code, `institution_id` mit prüfbar vorhandenem nationalem `data/governments.json`-Datensatz, Ereignistyp, `effective_on`, amtliche Originalüberschrift, HTTPS-Originalbeleg, `source_kind: official_government_notice`, `source_checked_on` und erklärende `scope_note`.
- Erlaubte Typen: `government_formation`, `cabinet_reshuffle`, `appointment_notice`. Keine automatische inferierte Tatsachenbehauptung, keine Wahl-Ergebnis-Statistik.
- Validierung verwirft künftige `effective_on`-Daten relativ zum Prüftag, ungültige Kalendertage, nicht vorhandene Institutions-IDs, Länderinkonsistenzen und doppelte Ereignisse.
- Die PWA rendert nur validierte Belege, sortiert sie nach `effective_on` absteigend und erlaubt den Wechsel zur jeweiligen belegten Institution. Für andere Staaten zeigt sie **„keine Einträge in diesem Pilotbestand“**, nicht „keine politischen Ereignisse“.
- Ein externes [CIA-World-Leaders-Verzeichnis](https://www.cia.gov/resources/world-leaders) wird höchstens als ausdrücklich gekennzeichnete sekundäre internationale Recherchehilfe verlinkt; nicht als nationale amtliche Entscheidung importiert.

## Was für eine belastbare globale Chronik fehlt
Vollständiges datiertes Amts-/Kabinettsregister, Änderungs-/Korrekturversionen, Quellen-Ausfälle, mehrsprachige Semantik, Länder- und Regionalschlüssel, partei-/koalitionshistorische Beziehungen, unabhängige Archivierung, prüfbare Regierungsbeschlüsse und öffentlicher Nutzungs-/Personendatenaudit. Siehe [GOVERNMENTS.md](GOVERNMENTS.md) und [GitHub Issue #21](https://github.com/chekento/politicsfeed/issues/21).


## Neue Belege in 0.1.20 · geprüft 13.11.2026

- [Lettland: Regierungsantritt am 28.05.2026](https://www.mk.gov.lv/en/article/government-led-andris-kulbergs-assumes-office), Mitteilung vom 29.05.2026. Ereignisdatum und Veröffentlichungsdatum bleiben getrennt.
- [Ukraine: Ernennungsmitteilung vom 16.07.2026](https://www.kmu.gov.ua/en/news/verkhovna-rada-pryznachyla-serhiia-koretskoho-premier-ministrom-ukrainy).

## Neue Belege in Lab 0.1.46 · geprüft am 27.11.2026

- [Kanada: Ernennung des Kabinetts nach der Wahl am 13.05.2025](https://www.pm.gc.ca/en/news/news-releases/2025/05/13/prime-minister-carney-announces-new-ministry).
- [Tschechien: Ernennung und erste Kabinettssitzung am 15.12.2025](https://vlada.gov.cz/en/media-centrum/aktualne/andrej-babiss-government-appoints-its-first-deputy-prime-minister--head-of-the-government-office-and-a-new-spokesperson-at-its-constituent-meeting-224771/).

Gesamt: sieben einzelne datierte Mitteilungen aus sieben Ländern. Die Quelle belegt jeweils den damaligen Vorgang, keine unveränderte heutige Besetzung.

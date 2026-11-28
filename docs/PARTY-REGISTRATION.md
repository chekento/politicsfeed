# Amtliche Parteienregister in PoliticsFeed

Die Ansicht **Parteien → Amtliche Register** zeigt die geprüften amtlichen Registerausgaben mit Namen, Kurzname, Registrierungsdatum und Originalquelle. Die Suche findet auch Namen ohne Akzente. Die Quelle nennt den nachgewiesenen Geltungsbereich. Kandidaten- und Wahllabel bleiben im Parteienkatalog anhand ihrer eigenen Belege recherchierbar.

| Land | Geltungsbereich | Einträge | Quelle |
| --- | --- | ---: | --- |
| Australien | Bundesregister, 34 Haupteinträge und 23 separat registrierte Gliederungen. Ausgabe vom 06.11.2026. | 57 | [Australian Electoral Commission](https://www.aec.gov.au/Parties_and_Representatives/Party_Registration/Registered_parties/) |
| Kanada | Der am 28.11.2026 geprüfte Abschnitt der registrierten Bundesparteien. Inhaltsliste und Einzelabschnitte stimmen überein. | 14 | [Elections Canada](https://www.elections.ca/content.aspx?section=pol&dir=par&document=index&lang=e) |
| Neuseeland | Der am 28.11.2026 geprüfte vollständige Abschnitt der national registrierten Parteien. | 17 | [Electoral Commission New Zealand](https://elections.nz/democracy-in-nz/political-parties-in-new-zealand/register-of-political-parties) |

Australische und kanadische Bundesregister beziehen sich auf die Bundesebene. Die einzelnen Bundesstaaten, Provinzen und Territorien führen eigene Register. Der Status gilt für den sichtbaren Registerstand. Politische Aktivität, Wahlzulassung zu einem bestimmten Termin und spätere Statusänderungen brauchen eigene Nachweise. Die Prüfung der drei gelieferten Registerausgaben umfasst ihre veröffentlichten Einträge und keine umfassende Prüfung aller Parteiformen der jeweiligen Länder.

## Neue Ausgaben vorbereiten

- Bei Australien die auf der Registerseite referenzierte JSON-Ausgabe speichern. Bei Kanada das amtliche HTML speichern. Rohdateien bleiben außerhalb des Repositorys. Die Vorschau enthält Namen, Kurzbezeichnungen, Registerdaten, Quellenangaben und bei Australien die amtlichen Beziehungen zwischen Hauptpartei und Gliederung. Ausschließlich diese Felder werden in den Datenbestand übernommen.
- Für Neuseeland die Namensliste und Felder „Party registered“ und „Abbreviation“ in der amtlichen Übersicht abgleichen. Beim Zugriff über die offiziell indexierte Darstellung wird keine Prüfsumme eines HTML-Dokuments behauptet. Spezifische Hinweise zur Ballot-Bezeichnung gehören zur Quellenbeschreibung und werden aus den Kurznamen weggelassen.

```sh
python3 scripts/import_party_registration.py AU /pfad/aec-register.json \
  --checked-on YYYY-MM-DD --previous data/party-registration.json > /tmp/party-registration-next.json
python3 scripts/import_party_registration.py CA /pfad/elections-canada.html \
  --checked-on YYYY-MM-DD --previous data/party-registration.json > /tmp/party-registration-next.json
```

Der kanadische HTML-Adapter benötigt `lxml`. Bei der Übernahme der geprüften Vorschau zuerst die referenzierten Registerabschnitte und Summen abgleichen. Das Live-Paket `v1/parties.json` enthält die Daten danach über `scripts/publish_live_catalogs.cjs`. Der Client behält die vorhandenen Register bei Paketen älterer Server ohne Registerabschnitt. Bei einem Register-Update prüft er jedes Land und das amtliche Ausgabedatum. Er verweigert ältere Stände und fehlende bereits enthaltene Länder. Änderungen innerhalb einer neueren Registerausgabe sind möglich. Die App deutet einen entfernten Eintrag nicht automatisch als Auflösung oder Aberkennung.

Quelle der australischen Daten ist die Australian Electoral Commission. In der App erscheinen die verarbeiteten Registerfakten mit Quellenhinweis und Link zur CC-BY-4.0-Nutzungsseite. Kanada und Neuseeland sind mit ihren Originalregistern ausgewiesen. Logos, personenbezogene Kontaktdaten und vollständige Quellseiten sind außerhalb des Imports. [Australian Electoral Commission – Nutzungsbedingungen](https://www.aec.gov.au/footer/copyright.htm) · [Elections Canada – Nutzungsbedingungen](https://www.elections.ca/content.aspx?document=index&lang=e&section=pri)

## Recherche aus einem Registereintrag

Die Recherche verbindet amtliche Parteienregister mit fertigen Ergebnissen der jeweiligen nationalen Wahl. Die Treffer zeigen Wahltag, Originalbezeichnung, Sitzanzahl und bei vorhandener amtlicher Stimmenbasis die Stimmen und den Anteil. Bei zwei Ausgaben mit derselben Stimmart zeigt die App die Differenz in Prozentpunkten und Sitzen. Die Schaltfläche führt zur passenden Zeile im Wahlarchiv oder im Parline-Bericht. Mit den eingebauten Daten ergeben sich 44 nachvollziehbare Wahlzeilen für 33 Einträge und elf Zeitvergleiche.

Die Zuordnung erfolgt über den amtlichen Vollnamen oder einen eindeutigen registrierten Kurznamen im selben Land. Normalisiert werden Unicode-Schreibweise, Groß- und Kleinschreibung, Apostrophe und Leerraum. Mehrdeutige Namen und separat registrierte Gliederungen erhalten keine automatische Wahlzuordnung. Die Recherche verwendet abgeschlossene Parline-Sitzberichte dort, wo für das Wahldatum keine nationale Primärausgabe vorliegt. Sie weist Parline separat mit Urheber und Lizenz aus.

Bei einer amtlich belegten Namensänderung berücksichtigt die Suche den jeweiligen Namen am Wahltag. Zwei solche Fälle sind erstmals belegt. Neuseelands Electoral Commission hat am 28.01.2026 Änderungen von The Opportunities Party (TOP) zu Opportunity Party und von New Conservatives zu Conservative Party NZ registriert. Unklare Zusammenschlüsse und Namensähnlichkeiten ergeben keinen Treffer. [Mitteilung der neuseeländischen Wahlbehörde](https://elections.nz/media-and-news/2026/name-changes-for-two-parties)

Die Nachrichtenansicht verwendet wörtliche Namensnennungen aus aktivierten, im Bestand vorhandenen Quellen desselben Landes. Sie zeigt den gefundenen Namen und das Quellenland. Der Bereich lässt sich ohne Netzverbindung öffnen. Die Schaltfläche zur Live-Recherche setzt Name und Land als Suchvorschlag. Der Abruf erfolgt nach ausdrücklichem Absenden.

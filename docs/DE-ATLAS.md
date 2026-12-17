# Deutschlandatlas · PoliticsFeed Lab 0.1.49

**Privates Testupdate vom 17. Dezember 2026.** Die Datei gehört zum Android-Testkanal PoliticsFeed Lab. Wer bereits Lab 0.1.48 installiert hat, kann das Paket als Update öffnen. Eine vorhandene Alpha hat eine eigene App-Kennung. Bitte behalten Sie Ihre bisherige Installation, falls Android eine abweichende Signatur meldet.

## Deutschland erkunden

1. Öffnen Sie auf dem Dashboard den **Deutschlandatlas**. Suchen Sie nach einem Namen, dem amtlichen Gebietsschlüssel oder der Postleitzahl eines Verwaltungssitzes. Wählen Sie bei gleichnamigen Orten den passenden Kreis. Es gibt keinen voreingestellten Standort.
2. Schalten Sie zwischen Einwohnerzahl, Bevölkerungsdichte, Fläche und Grenzen um. Im Vollbild können Sie mit zwei Fingern zoomen und den vergrößerten Ausschnitt verschieben. Am Desktop funktionieren auch das Mausrad im Vollbild sowie die Plus-, Minus- und Pfeiltasten bei Kartenfokus. Mit Enter wählen Sie eine Fläche aus.
3. Das örtliche Profil enthält den direkten Zugang zum amtlichen Gemeindeverzeichnis. Bei einer Gemeinde zeigt die App auch Nachrichten aus dem Land an. Eine Überschrift mit einem Ortsnamen ist als Texttreffer gekennzeichnet. Bei mehrdeutigen Gemeindenamen bleiben bundesweite Texttreffer ausgeblendet.
4. Öffnen Sie **Landeswahlen** im Atlas oder im Wahlzentrum. Wählen Sie ein Land auf der Karte und ein zweites in der Liste. Die App berechnet den Abstand der Wahlbeteiligung in Prozentpunkten und summiert die Sitze angekreuzter Parteien. Die Rechnung beschreibt ausschließlich die Zahlenverhältnisse zum Wahlergebnis.
5. Mit **Feeds abrufen** starten Sie unter Android nach Bestätigung den Abruf bei den jeweiligen Anbietern. Die Quellenübersicht zeigt die Abrufstände. Bei vollständigem Abrufausfall bleibt die letzte verfügbare Ausgabe erhalten. Externe Links, die politische Live-Recherche und die Suchdienste übermitteln erst beim Aufruf eine Anfrage an den jeweiligen Dienst.

## Datenherkunft und Grenzen

| Inhalt | Stand und Umfang |
| --- | --- |
| Gebiete | 31.01.2026. 16 Länder, 401 Kreise und kreisfreie Städte, 10.747 Gemeinden. Einträge aus dem [Gebietsregister](../config/regions.json). |
| Demografie | Bevölkerung vom 31.12.2025. Summe 83.467.117. Flächen in Hektar, Anzeige in km². Gemeindefreie Gebiete fließen in übergeordnete Summen ein. PLZ des Verwaltungssitzes, keine vollständigen Postzustellgebiete. |
| Letzte Landeswahlen | [Amtliche Länderübersicht](https://www.bundeswahlleiterin.de/service/landtagswahlen.html), 16 Ergebnisse von 2022 bis 2026, geprüft am 17.12.2026. Die Datensätze enthalten je Land den Wahltermin und einen Beleg. Für Rheinland-Pfalz ergeben 100 × Wählende / Wahlberechtigte gerundet 68,4 %. Die zusätzliche Quelle der Landeswahlleitung ist [im Datensatz](../data/elections/de-states.json) verlinkt. Spätere Fraktionswechsel bleiben außen vor. |
| RSS | 131 aktivierte Feeds weltweit, davon 89 für Deutschland. 63 neu eingetragene Kanäle sind mit den Verzeichnissen der Anbieter verknüpft. Für jedes Bundesland ist mindestens ein Feed konfiguriert. Das Nachrichtenarchiv vom 27.11.2026 enthält den früheren Quellenstand. Die Erreichbarkeit aller neuen Kanäle ist noch offen. |
| Deutschlandverzeichnis | 332 Einträge mit 330 unterschiedlichen URLs, darunter 89 RSS-Kanäle, 16 Ergebnislinks und 227 weitere Verweise. 111 Verweise führen zu historischen [OParl-Endpunkten](https://github.com/OParl/resources/blob/65feed2d8f46f058ca6fc06a381dbb41537c512f/endpoints.yml) aus 2022. Die Dienste liefern maschinenlesbare Ratsdaten und können inzwischen umgezogen sein. Weitere 19 Links führen zu kommunalpolitischen Angeboten. Die Zahlen beschreiben Links und umfassen teils mehrere Angebote desselben Herausgebers. |

Das amtliche [Statistikportal](https://www.statistikportal.de/de/gemeindeverzeichnis) stellt Gemeindeprofile unter dem achtstelligen AGS bereit. Die App erzeugt diese Links aus den Gebietsschlüsseln. Einzelne Links wurden stichprobenartig geprüft. Diese Verknüpfungen sind in der Quellenzahl nicht enthalten. Die demografischen Daten beruhen auf GV-ISys der Statistischen Ämter des Bundes und der Länder, [CSV-Aufbereitung von Axel Pröger](https://github.com/aproeger/german-municipalities/blob/aa8c081ab5ce8e408d7e81d6357524d1fae7ee0e/german_municipalities.csv).

Die Gemeindeprofile decken das Gebietsverzeichnis ab. Für einzelne Gemeinden können eigene Nachrichtenfeeds, Sitzungskalender, kommunale Wahlergebnisse und Ratsdaten fehlen. Ein öffentlich erreichbarer Link erteilt keine pauschalen Weiterverwendungsrechte. Die neuen Ansichten sind deutschsprachig.

## Aktualisierung und Prüfungen

- Das Skript `python scripts/import_de_profiles.py german_municipalities.csv` prüft die bekannte Dateifassung, Regionalschlüssel, Gemeindenamen, Gebietszahlen und Summen. Bei einem Gebietswechsel müssen CSV und Register gemeinsam abgeglichen werden. Bei abweichendem Registerdatum blendet die App die statistischen Kennzahlen aus.
- Bei neuen Landeswahlen in `data/elections/de-states.json` Datum, Wahlberechtigte, Wählende, Beteiligung, Mandate und Quellen anhand des amtlichen Ergebnisses erneuern. Der Rechner verwendet die ganzzahlige Hälfte der Gesamtsitze plus eins. Es gibt keinen automatischen Wahlticker.
- `python scripts/check_local.py` prüft unter anderem die Datenintegrität und die Android-Webressourcen. `python tests/de_atlas_ui.py` prüft 320, 390, 834 und 1366 Pixel, Touch-Zoom, Gebietsauswahl, Verzeichnis, Vollbild und Mehrheitsrechnung mit Chromium und Playwright.
- Für die Android-Freigabe gelten die [Bauanleitung](LAB-BUILD.md) und die [offenen betrieblichen Prüfungen](COMPLIANCE.md). Der Testkanal hat eine eigene Signatur. Ein öffentlicher Betrieb erfordert die separate Produktionssignierung, Geräteprüfung, Klärung von Betreiberangaben, Datenschutz und Nutzungsrechten sowie die Betriebsprüfung der eingesetzten Dienste.

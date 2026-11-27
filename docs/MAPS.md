# Weltatlas · Stand 25. November 2026

Das Projekt verbindet 177 vorhandene Länder- und Gebietsgeometrien mit 29 zusätzlichen Polygon- oder Multipolygon-Features. Damit besitzen alle 195 Projektländer mindestens eine auswählbare Fläche. Die beiden lokalen GeoJSON-Dateien versorgen die Weltkarte, den Startausschnitt der optionalen Straßenkarte und die freiwillige Länderbestimmung. Bei überlappenden, unterschiedlich generalisierten Grenzen erhält für den Punktvergleich die höher aufgelöste Ergänzung Vorrang. Die manuelle Länderwahl bleibt verfügbar.

28 zusätzliche Länderflächen stammen aus **Natural Earth 1:10m, Version 5.1.1**. GDAL vereinfacht diese Geometrien um 0,0005 Grad. Für den Vatikan verwendet der Import die 154 Stützpunkte der Ausgabe **geoBoundaries gbOpen VAT ADM0**, Gebietsstand 2017, auf fünf Nachkommastellen gerundet. Der Herausgeber nennt geoBoundaries und Wikimedia Commons als Quellen und Public Domain als Ursprungslizenz. Das Importskript prüft beide Eingaben per SHA-256. Das Kartenbild eignet sich zur Orientierung. [Natural Earth](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/) · [geoBoundaries, Herkunft und Ausgabe](https://www.geoboundaries.org/api/current/gbOpen/VAT/ADM0/) · [Fixierte VAT-Quelldatei](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09/releaseData/gbOpen/VAT/ADM0/geoBoundaries-VAT-ADM0.geojson)

Nach der Länderwahl vergrößert „Größte Landesfläche zeigen“ den Ausschnitt um das größte zusammenhängende Außenpolygon. Bei Inselgruppen können weitere Inseln außerhalb des Ausschnitts liegen. Zurücksetzen zeigt wieder die Weltansicht.

[Quelldatensatz](https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_0_countries.zip) · [Nutzungsbedingungen](https://www.naturalearthdata.com/about/terms-of-use/)

```sh
python3 scripts/import_world_details.py ne_10m_admin_0_countries.zip --vatican geoBoundaries-VAT-ADM0.geojson
```

# Deutschlandkarte der Kreise · Lab 0.1.36

Unter **Karte → Hyperlokal** zeigt die App die Kreisgrenzen aller 16 Bundesländer. Die Bundesansicht umfasst 401 Kreise und kreisfreie Städte. Die Auswahl eines Bundeslandes passt den Kartenausschnitt an. Ein Klick auf eine Kreisfläche öffnet den Gebietsweg und die zugehörigen Quellen. Bei einer Gemeindeauswahl markiert die Karte ihren übergeordneten Kreis. Kreisflächen lassen sich mit Pfeiltasten durchlaufen und mit Eingabe oder Leertaste auswählen. Die Textauswahl funktioniert eigenständig.

Die Geometrien stammen aus der Sonderaufbereitung VG2500 vom 1. Januar 2026. Hanau hat darin den Kreisschlüssel 06415. Das Gebietsverzeichnis der Statistischen Ämter trägt den Stand 31. Januar 2026. Alle 401 fünfstelligen Schlüssel stimmen überein. Die App verwendet den Stand der jeweiligen Veröffentlichung. [Produkt und Sonderausgabe](https://gdz.bkg.bund.de/index.php/default/verwaltungsgebiete-1-2-500-000-stand-31-12-vg2500-12-31.html)

© [BKG](https://www.bkg.bund.de) (2026) [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0). Die Bearbeitung übernimmt die Kreisflächen aus dem GeoPackage, projiziert sie in geografische Koordinaten um, rundet die Koordinaten auf vier Nachkommastellen und verknüpft sie über den amtlichen Schlüssel mit dem Verzeichnis. Die Anzeige verwendet eine für Deutschland zentrierte Breitenkreisskalierung. [Datenquellen](https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf)

Der Import verlangt GDAL mit `ogr2ogr`, prüft die SHA-256-Summe des Archivs, liest den Stichtag aus den mitgelieferten Metadaten und gleicht alle Schlüssel mit dem Ortsverzeichnis ab. Die App lädt die gebündelten Polygone erst beim Öffnen der Kreiskarte. Verzeichnis und Grenzen lassen sich gemeinsam in einer geprüften Ausgabe aktualisieren. [Datenpakete](LIVE-CATALOGS.md)

```sh
python scripts/import_district_boundaries.py vg2500_01-01-2026.utm32s.gpkg.zip --retrieved-on 2026-11-18
node tests/test_district_boundaries.cjs
```

# Deutschlandkarte der Gemeinden · Lab 0.1.41

Nach der Auswahl eines Kreises steht unter **Karte → Hyperlokal** die Ebene **Gemeindegrenzen** zur Verfügung. Sie zeigt die Gemeinden des Kreises. Die Auswahl einer Fläche übernimmt die Gemeinde in den Gebietsweg und lädt die verknüpften Quellen. Die Pfeiltasten bewegen den Fokus zwischen den Flächen. Eingabe und Leertaste wählen die fokussierte Gemeinde aus.

Alle 10.747 Gemeindeschlüssel im Verzeichnis vom 31. Januar 2026 sind mit den amtlichen Landflächen (`GF=4`) der VG250-Ausgabe vom 1. Januar 2026 verknüpft. Die App lädt eine von 16 lokal mitgelieferten Bundeslanddateien erst beim Wechsel auf die Ebene. Künftige Geometrieausgaben lassen sich mit dem Importskript erzeugen und ab Lab 0.1.42 über einen verbundenen Datenserver verteilen. Amtliche Stimmbezirksgrenzen stehen aus. [Live-Datenpakete](LIVE-CATALOGS.md)

© [BKG](https://www.bkg.bund.de) (2026) [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0). Jede Gemeindegeometrie wird mit 65 Metern Toleranz vereinfacht, auf WGS 84 umprojiziert, auf vier Nachkommastellen gerundet und kompakt gespeichert. Die Darstellung dient der Orientierung. An gemeinsam genutzten Grenzen können durch die flächenweise Vereinfachung kleine Spalten oder Überlappungen entstehen. [Quelldatei](https://daten.gdz.bkg.bund.de/produkte/vg/vg250_ebenen_0101/aktuell/vg250_01-01.utm32s.gpkg.ebenen.zip) · [Datenquellen](https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf)

```sh
python3 scripts/import_municipality_boundaries.py vg250_01-01.utm32s.gpkg.ebenen.zip --retrieved-on 2026-11-27
node tests/test_municipality_boundaries.cjs
```

# Kartenstand 0.1.21

Der Atlas öffnet nach der Landesauswahl einen verknüpften Länderüberblick. Alle 16 deutschen Bundesländer sind über die Nachrichten-Ortsnennungskarte auswählbar. Das separate [Wahlarchiv](ELECTION-ARCHIVE.md) bietet Landesfarben für amtliche Stimmenmehrheiten und Wahlbeteiligung der Bundestagswahl 2025. Die Grenzflächen bleiben vereinfachte Natural-Earth-Geometrien; keine Wahlkreis- oder Gemeindegrenzen.

Es gibt keinen festen Ortsmarker oder persönlichen Standardstandort. Freiwillige Geräteortung erfolgt ausschließlich nach bewusster Freigabe und lokal. Ältere Konzeptnotizen unten sind historisch.

# Maps and open geodata — PoliticsFeed v0.1.1-alpha

## v0.1.3-alpha — Einfache quellengestützte Ortsnennungs-Ebene
Die Deutschlandkarte besitzt nun eine **rein auf Titeltext basierende** Vier-Stufen-Färbung (0, 1–3, 4–9, 10+). Gezählt wird nur, wenn der vollständige Bundeslandname ausdrücklich in einem frischen RSS-Titel steht; der Publisher und Link bleiben erhalten. Die Zahl ist **weder Ereignisort noch Wahlresultat, Betroffenheit, Ereignisdichte oder politische Wichtigkeit**. `Sachsen-Anhalt` wird nicht zugleich als `Sachsen` gewertet. Kein automatisches Geocoding, kein Kartenanbieter-Tracking, kein personenbezogener Standortabruf.

Die genaue Signalmethode und Einschränkungen stehen in [SIGNALS.md](SIGNALS.md). Für amtliche Wahlkarten braucht es weiterhin separate offizielle Stimmen-/Gebiets- und Versionsdaten.

## Current implementation
- Local SVG engine (maps.js), no proprietary map services, SDKs, tile URLs, user geolocation or third-party scripts.
- World: 177 simplified Natural Earth Admin-0 geometries in data/geo/world-110m.geojson. Source: https://github.com/datasets/geo-boundaries-world-110m/blob/main/countries.geojson; original dataset Natural Earth, public domain / ODC-PDDL distribution.
- Germany: 16 states from https://github.com/BenPortner/geojson-atlas/blob/main/geojson/natural_earth/countries/10m/DE.geojson; Natural Earth Admin-1; derived collection published CC0.
- Both copies were reduced by retaining sampled vertices, rounding coordinates to 3 decimal places, and removing extraneous properties. This is modified, non-official geometry. Not suitable for legal use or detailed municipality boundaries.
- No fixed city marker. Coarse device location is optional and requires explicit consent.

## Geographic quality / disputed borders
- Natural Earth's presentation may differ from individual states' interpretations of disputed borders. PoliticsFeed endorses no border claims.
- The 177 geometries are not equivalent to the 195-state selectable catalogue; low-resolution cartography omits small countries/areas. Accessible text list remains primary fallback.
- Bundesland maps are not up-to-date administrative boundary determinations and have no connected electoral statistics.
- No vote heatmaps or turnout maps without official geography-matched source data.

## Roadmap: authoritative hyperlocal Germany
1. Acquire and attribute current authoritative BKG or Länder geometry with explicit licence and version; suggested source © GeoBasis-DE / BKG, dl-de/by-2-0.
2. Import federal states, districts, cities, municipality boundaries with AGS/ARS identifiers, validity dates and reconciliation rules.
3. Model election districts separately from administrative geography, match official results and revisions.
4. Add raster/vector street base map by self-hosting OSM-derived tiles or selecting a service that explicitly permits requested use; confirm ODbL attribution and obligations.
5. Progressive layers, mobile performance, disputed-areas annotation, accessibility and quality testing.

## Source / licence links
- Natural Earth terms: https://www.naturalearthdata.com/about/terms-of-use/
- OpenStreetMap tile usage: https://operations.osmfoundation.org/policies/tiles/
- OSM tile servers are a volunteer-funded service, NOT unrestricted free infrastructure. In particular public OSM tiles prohibit bulk downloading and offline prefetch.
- Before a public release, re-check each dataset's attribution, source and deployment licence.


## Lab 0.1.28: OpenStreetMap-Straßenkarte

Zusätzliche pro Ansicht einschaltbare Rasterkarte im World Atlas. Keine Standortabfrage oder amtliche Kommunalgrenzebene. Nur sichtbare Kacheln, normaler HTTP-Cache, Anbieterkennzeichnung und sichtbare Attribution; WebView erlaubt ausschließlich feste OSM-Kachelpfade. Zoom/Pan per Knöpfen, Tastatur und Ziehen, Ausschalten und Rücksetzen. Browser-Prüfungen simulieren Kacheln und rufen keine OSM-Daten für automatisierte Navigationsläufe ab. [Details](INCREMENT-2026-11-17.md).

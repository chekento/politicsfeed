# PoliticsFeed · Standort ist freiwillig (v0.1.15-alpha)

**Startzustand:** `country=ALL`, `region=DE` (nur als oberste *deutsche* Hierarchiestufe), `land=""`, `city=""`, `locationMethod="none"`. **Weder Ahrensburg noch Stormarn, Schleswig-Holstein oder irgendein anderes Land ist als persönlicher Wohnort vorausgewählt.** Der bestehende technische Pilotpfad Schleswig-Holstein → Stormarn → Ahrensburg bleibt als Beispiel im Deutschland-Informationsmodul gekennzeichnet, nicht als Standortvermutung. Der bislang fest gezeichnete Ahrensburg-Pin ist aus der Deutschlandkarte entfernt.

## Wahl der Region

- **Manuell:** 195 Länder sind auswählbar, dazu kann freiwillig eine Stadt als freier Text eingetragen werden. Die Stadt ist **keine** amtlich geokodierte Stadt-ID; ohne nachweisbar passende regionale Quellen werden dort keine lokalen Nachrichten vorgetäuscht.
- **Geräte-Ortung:** Die App fordert den Standort **ausschließlich auf ausdrücklichen Klick** auf „Land einmalig per Standortfreigabe bestimmen“ bzw. den entsprechenden Assistentenknopf an. Danach folgt im Browser oder Android-System noch die reguläre Betriebssystem-/Browser-Zustimmungsabfrage. Keine automatische Ortung beim Start.
- Bei erteilter Freigabe wird der aktuelle Längen-/Breitengrad **ausschließlich im Arbeitsspeicher** für eine lokale geometrische Punkt-in-Polygon-Zuordnung gegen die mitgelieferte Natural-Earth-Länderkarte genutzt. Es gibt **keinen** Reverse-Geocoding-HTTP-Aufruf, Google-Maps- oder Nominatim-Request und keine Speicherung/Verschickung exakter Koordinaten.
- Die vereinfachte Weltkarte enthält nur 177 generalisierte Land-/Gebietsflächen. Inseln, Mikrostaaten, Grenzen und umstrittene Gebiete können falsch oder überhaupt nicht zugeordnet werden. In diesen Fällen bleibt die **manuelle Auswahl** möglich. Regionale Präzision auf Landkreise/Gemeinden ist nicht behauptet.
- Nach erfolgreicher Erkennung wird **nur der Ländercode** als Fokus übernommen, nicht die konkrete Adresse. Bei bestehender gesonderter lokaler Speichereinwilligung wird diese reine Länderauswahl auf dem Gerät gespeichert; ansonsten gilt sie ausschließlich während der aktuellen Sitzung.

## Android

Die Android-Vorschau `v0.1.15-alpha` beantragt **nur `ACCESS_COARSE_LOCATION`**, und ausschließlich dann, wenn die Web-App nach aktivem Nutzerklick eine einmalige Geolocation-Abfrage stellt. WebView erlaubt Geolocation nur für die lokal eingebettete `appassets.androidplatform.net`-Origin. Die Berechtigung wird nicht heimlich beim Start angefragt, nicht für Hintergrundortung verwendet und nicht in APK-Logs in Koordinatenform gespeichert. Es gibt weiterhin **keine Android-INTERNET-Berechtigung**; externe Quellenlinks öffnen den separaten Browser.

## Regionale Gebäudeillustration

Der Header zeigt eine eigene lokal eingebettete SVG-Architekturillustration für DE (Bundestagskuppel), US (Capitol), GB (Westminster), FR (Élysée), JP (japanischer Parlamentsbau) oder CH (Bundeshaus), je nach **ausdrücklich gewähltem oder per Klick ermitteltem Länderfokus**. Bei allen anderen 189 Ländern erscheint eine neutrale Weltillustration mit klarer Fokus-Beschriftung; es wird **kein falsches Regierungsgebäude als landesspezifisch ausgegeben**. Die Illustrationen sind Original-Vektorgrafiken, keine amtlichen Gebäudefotografien und keine Behauptung einer fotografisch exakten Wiedergabe.

Der Ausbau auf weitere Staaten erfordert eine je-Staat-Medienquelle mit geklärtem Fotorecht bzw. weitere originale Vektoren sowie einen quellenverifizierten Eintrag für den Gebäude-/Institutionennamen. Siehe Issue #20, #21.

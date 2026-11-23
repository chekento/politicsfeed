# Wahlarchiv im Entwicklungsstand nach 0.1.38

## Europawahlen

Unter **Wahlen → International → Europäisches Parlament** kann man Fraktionssitze, nationale Listen und den Zeitverlauf öffnen. Für 193 nationale Delegationen aus zehn regulären Wahlperioden enthält die Ausgabe 1.711 Listen-, Partei- und Sammelergebnisse. Zu 1.029 Einträgen liefert das Datenblatt einen Stimmenanteil. Fehlende Anteile bleiben als „k. A.“ sichtbar. Wahlbündnisse zählen als eine Liste. Der Import prüft für jede Delegation die Summe ihrer Listensitze. Historische Listenbezeichnungen erscheinen im Original. Listen und Sammelpositionen sind keine Zählung verschiedener registrierter Parteien.

Die Wahlbeteiligung umfasst 212 Beobachtungen aus 16 Wahljahren von 1979 bis 2024. Sechs Jahre betreffen zusätzliche Wahlen in einzelnen Ländern. Ein EU-Wert wird nur für ein Jahr mit einer europäischen Gesamtwahl angezeigt. Der Abstand zum EU-Wert steht in Prozentpunkten. Die Datenblätter bezeichnen Italiens Beteiligung 2024 als vorläufig. Die Zeitreihe zur Zusammensetzung enthält 203 Verteilungen für das Parlament beziehungsweise die bei der jeweiligen Hauptwahl vertretenen Länder. Sie übernimmt die Kategorien und die Rundung der Quelle. Bei der Kategorie „Weitere“ unterscheidet die App zwischen einer gemeldeten Null und einer fehlenden Angabe. Daten von Verian für das Europäische Parlament. [Datenblätter](https://results.elections.europa.eu/en/tools/download-datasheets/) · [Wahlbeteiligung](https://results.elections.europa.eu/en/turnout/) · [Zusammensetzung](https://results.elections.europa.eu/en/mep-gender-balance/2024-2029/)

[Handyansicht mit Wahlbeteiligung und EU-Vergleich](screenshots/europawahl-zeitverlauf.png)

Der Import benötigt Python mit Standardbibliothek. Für einen unabhängigen Neuabruf ein frisches Cache-Verzeichnis verwenden. Mit einem vorhandenen Cache lässt sich dieselbe Ausgabe reproduzieren. Die ZIP- oder APK-Versionierung ist vom Import unabhängig.

```sh
python scripts/import_european_series.py --cache /tmp/politicsfeed-ep-cache --checked-on 2026-11-23 --output data/elections/europe-series.json
node tests/test_eu_series.cjs
```

## Wahlkampfarchiv

Unter **Wahlen → Wahlkampfarchiv** lassen sich die Quellen nach Wahl, Materialart und Partei beziehungsweise Titel filtern. Zur Bundestagswahl 2025 sind alle 29 teilnehmenden Parteien mit einem bpb-Porträt vertreten. Hinterlegt sind 20 Wahlprogramme (darunter das gemeinsame Programm von CDU/CSU), zwei Kurzprogramme, ein allgemeines Parteiprogramm, eine Wahlerklärung sowie die Sendungsseiten zum TV-Duell und zur Schlussrunde. Die Endfassung des grünen Wahlprogramms kommt von der Partei. Das allgemeine Programm von Menschliche Welt ist als undatierte Quelle gekennzeichnet. Bei der Europawahl 2024 führt der Eintrag zur Seite des Europäischen Parlaments über die Eurovision-Debatte vom 23. Mai. Das Verzeichnis ist offline verfügbar. Die App zeigt vor dem Öffnen die Zieldomain und bei PDF-Dateien das Format. [Teilnehmende Parteien](https://www.bundeswahlleiterin.de/bundestagswahlen/2025/wahlbewerber.html) · [bpb-Porträts](https://www.bpb.de/themen/parteien/wer-steht-zur-wahl/bundestagswahl-2025/) · [Programmarchiv](https://www.abgeordnetenwatch.de/bundestag/bundestag-wahl-2025/wahlprogramme) · [Regierungsprogramm der Grünen](https://www.gruene.de/artikel/zusammen-wachsen)

Die Quelldaten liegen unter `data/elections/campaign.json`. Neue Wahlen und Materialien können über das Wahlpaket hinzukommen. Jeder Eintrag führt zu einer Quelle. Die Suchreihenfolge richtet sich nach dem Namen. [Live-Datenpakete](LIVE-CATALOGS.md)

## Start und Prüfung

Beim Öffnen beginnen Nachrichten, Parteien, Geodaten, Sprachressourcen und Wahlarchive ihre lokalen Datenabrufe parallel. Regierungsmitteilungen werden weiterhin gegen das zuvor geladene Regierungsverzeichnis geprüft. Ein defektes Zusatzarchiv lässt die übrigen Ansichten nutzbar. Der Browsertest kontrolliert diesen Ausfall sowie Quellenfilter, Länderwechsel, fehlende Anteile, Tastaturfokus und fehlende EU-Vergleichswerte. Vier Sprach- und Fensterkombinationen decken 360 bis 1.440 Pixel ab.

Für den Startvergleich dienten die extrahierten Web-Dateien der signierten 0.1.38 und der aktuelle Quellstand. Gemessen wurde in Chromium mit 390 × 844 Pixeln bis zum Erscheinen des Dashboard-Moduls „Top-Meldungen“. Jeder JSON-Abruf erhielt eine feste zusätzliche Verzögerung von 100 ms. Der Median aus je fünf frischen Browserkontexten betrug 2.092 ms für die 0.1.38 und 903 ms für den Entwicklungsstand. Diese Werte beschreiben den kontrollierten Browsertest.

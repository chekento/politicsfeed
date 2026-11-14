# Live-Recherche · 0.1.25

Im Newsroom kann eine freiwillige GDELT-Anfrage neue Nachrichten zu eigenen Suchbegriffen abrufen. Beim Start, beim Schreiben und beim Ändern der Auswahl erfolgt kein Netzabruf. Erst **Live bei GDELT suchen** übermittelt die Anfrage an den festgelegten HTTPS-Endpunkt. Suchbegriffe und Landbezug sowie die technisch erforderliche IP-Adresse werden dabei GDELT bekannt; Cookies und Referer werden nicht mitgesendet.

Englische Begriffe sind für GDELTs sprachübergreifende Suche empfohlen. Wortgruppen, OR und Ausschlüsse richten sich nach dessen Suchsyntax. Die lokale RSS-Suche bleibt ein separater Titel-/Quellennamenfilter. Ein ausgewähltes Land ergänzt seinen englischen Namen im Suchtext. Dies ist weder ein verifizierter Ereignisort noch die Zuordnung zum Herkunftsland einer Redaktion.

Die Auswahl umfasst 24 Stunden, sieben Tage oder 30 Tage; maximal 75 sichere HTTPS-Treffer werden dargestellt. Ein Ergebnis besteht nur aus Titel, Link, Domain, Sprache, Quellenland und GDELT-Erfassungszeit. **Erfassungszeit ist nicht Veröffentlichungszeit.** Volltexte, Vorschaubilder und Trackingpixel werden nicht geladen. Fremde Titel werden als Textknoten dargestellt, niemals als HTML.

Die kuratierten Quellenzahlen, Karten, Themenanalysen und Wahlwerte werden durch diese Treffer nicht verändert. Eine GDELT-Fundstelle ist keine Freigabe einer Nachrichtenquelle und keine Bestätigung einer politischen Behauptung. Keine Treffer sind kein Beweis, dass es keine Meldungen gibt. Begrenzt werden auch Größe, Dauer und Häufigkeit der Netzantworten.

## Bedienung und Fehler

- Live-Anfrage abbrechen; laufende Anfragen enden auch beim Wechsel in andere Ansichten.
- Identische Anfragen verwenden fünf Minuten lang den Sitzungscache. Der ursprüngliche Abrufzeitpunkt bleibt sichtbar. **Live-Treffer neu abrufen** fordert ausdrücklich einen neuen Abruf an.
- Maximal acht letzte Anfragen werden nur im Arbeitsspeicher geführt. Ein Klick darauf füllt die Felder, startet jedoch keine Anfrage. **Live-Recherche leeren**, das Löschen aller lokalen Einstellungen oder das Beenden der Sitzung entfernt den Recherchebestand.
- Mindestens sechs Sekunden Abstand zwischen Netzabrufen. HTTP 429 wird nicht automatisch wiederholt; Retry-After wird berücksichtigt. Netzwerkfehler, Timeout, ungültige Antwort und Abbruch erhalten eigene Meldungen.
- Vorherige Ergebnisse bleiben bei einem fehlgeschlagenen neuen Abruf mit ihrer ursprünglichen Anfrage und ihrem Abrufdatum sichtbar.
- Belegte Parteinamen können direkt aus der Parteienansicht übernommen werden. Der abschließende Live-Klick bleibt erforderlich.

## Technische Referenz und Prüfung

Primärdokumentation: [GDELT DOC 2.0](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/), geprüft am 14.11.2026. Fester Endpunkt: `https://api.gdeltproject.org/api/v2/doc/doc`; nur JSON-ArticleList. Die eng begrenzte CSP- und Android-Freigabe lädt keine entfernten Skripte und erlaubt keine beliebigen Netzaufrufe.

`tests/test_live_news.cjs` prüft Anfragen, Cache, Größenlimit, sichere Links, Datumsvalidierung, HTTP-/Formatfehler, 429, Timeout und Abbruch. `tests/live_search_ui.py` prüft vier Browserbreiten mit kontrollierten Providerantworten und unterscheidet dies ausdrücklich von einem echten Verfügbarkeitsnachweis. Aus dieser lokalen Umgebung scheiterte ein echter Abruf mit HTTP 503; die separate GitHub-Prüfung vom 14.11.2026 um 19:24 UTC erhielt HTTP 429. Beide werden nicht als funktionierende Live-Verbindung gewertet. Eine ausdrücklich beschriftete Google-News-Verknüpfung kann die Anfrage als externe Nachrichtensuche öffnen. Physische Android-Abnahme und laufende Dienstverfügbarkeit bleiben separat zu prüfen.

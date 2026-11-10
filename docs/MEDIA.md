# PoliticsFeed · YouTube & Wikipedia Recherche (v0.1.5-alpha)

## Ziel
Direkt auf den Karten des **Parteienkatalogs** finden sich jetzt zusätzliche Recherchelinks. Die Nutzung ist freiwillig, modular und quellensensibel. Es ist keine Nachrichten-API- oder Social-Media-Scraping-Integration.

## YouTube: modulare Suchbegriffe
Konfiguration: `config/media-search.json`, Engine: `media.js`. Die Module stehen sowohl für die jetzt erfassten 32 deutschen Parteien als auch für zukünftige internationale Parteieinträge zur Verfügung.

1. Parteivideos allgemein
2. Aktuelle Nachrichten
3. Wahlkampf und Wahlen
4. Interviews
5. Parlamentsreden
6. Debatten und Diskussionen
7. Pressekonferenzen
8. Wahlprogramm und Positionen
9. Regional- und Kommunalpolitik

Dazu wird der vollständige Partei-Originalname in Anführungszeichen genutzt; der Ländercode und die ausgewählten Kontextbegriffe ergänzen die Suche. Optional kann ein freier, maximal 70 Zeichen langer zusätzlicher Suchtext eingetragen werden. Als Zeitkontexte gibt es alle Zeiträume, das *dynamische* aktuelle Jahr und historische Aufnahmen.

Ergebnis: ein Link nach `https://www.youtube.com/results?search_query=...`, **kein Videoergebnis**. Die App prüft noch nicht, ob tatsächlich Treffer existieren oder Videos offiziell und authentisch sind. Sie behauptet keine Suchergebnisse, erstellt keine Thumbnails und liest weder Nutzernamen noch Wiedergabeverläufe ein. Eine Suche wird ausschließlich vom Anwender geöffnet. Keine API, keine YouTube-Werbung, keine Einbettung.

## Wikipedia: geprüfte Artikel, sonst klar bezeichnete Suche
Quelle: `data/wikipedia-links.json`. Zum 10.11.2026 wurden für **18 der 32 deutschen Parteikandidaten** direkte Artikel-Links durch den Aufruf entsprechender Artikel/Suchergebnisse geprüft. Das ist eine **Linkzuordnung**, keine amtliche Parteiregisterprüfung und kein Audit der Wikipedia-Artikelinhalte. Artikel können später umbenannt, aktualisiert oder gelöscht werden.

Jeder direkte Link führt zu einer exakten `https://<sprache>.wikipedia.org/wiki/...`-Seite und trägt Parteikatalog-ID, Artikeltitel, Sprache, verifiziertes Linkdatum und Erfassungsmethode. Die Domain wird in `media.js` auf zulässige Wikipedia-Hostnamen begrenzt.

Für Parteien **ohne bestätigten Artikel in der lokalen Referenzliste** zeigt die App lediglich `Wikipedia-Suche (kein Artikel bestätigt)`, z. B. eine Suche auf `de.wikipedia.org/w/index.php?search=...`. Das heißt **nicht**, dass Wikipedia keinen Artikel über diese Partei hat. Keine plausibel klingenden Artikel-URLs werden erfunden.

Die offiziellen Parteienquellen bleiben eigene Felder. Eine Wikipedia-Seite darf nicht als bestätigter rechtlicher Parteistatus, aktueller Mandatsanteil oder Nachweis einer offiziellen Social-Media-Präsenz dargestellt werden.

## Datenschutz, Quellen- und Produktgrenzen
- Die UI lädt ausschließlich lokale JSON/JavaScript-Dateien. `connect-src 'self'` in der CSP verhindert zusätzliche externe Datenanforderungen.
- YouTube/Wikipedia werden erst beim tatsächlichen Nutzerklick besucht. Dann gelten die Datenschutzbedingungen der fremden Plattform; Suchbegriffe und übliche Verbindungsdaten können dorthin übertragen werden.
- Links werden mit `target="_blank"` und `rel="noopener noreferrer"` bereitgestellt.
- Kein Drittanbieter-Werbescript, keine Cookies im PoliticsFeed-Code, keine YouTube-Embeds und keine individuellen politisch profilierten Empfehlungen.
- Die Plattform liefert keine Inhalte aus Wikipedia/YouTube im eigenen Feed oder für Wahlvorhersagen. So vermeiden wir zusätzliche Lizenz-/Rechtsprobleme beim Kopieren von Artikeln oder Videos.
- Zusätzlich bei öffentlicher Freigabe: Verantwortliche, Impressum, finale DSGVO-Prüfung, Plattformbedingungen, Barrierefreiheit und Lösch-/Korrekturprozesse.

## Qualitätssicherung und Erweiterung
- `tests/test_media.cjs`: 18 Wiki-Links referenzieren genau eine katalogisierte Partei, keine Doppelzuordnung, nur HTTPS Wikipedia-Artikel-Hosts; fehlende Artikel führen zu Suche; YouTube-Fragezeichen, Sonderzeichen, Zeit- und Themenmodule werden geprüft.
- `tests/smoke_ui.py`: echte Desktop- und Mobilansichten inklusive aufklappbarer YouTube-/Wikipedia-Bereiche sowie Linkzielprüfung, ohne externe Seiten aufzurufen.
- Später: Wikipedia-Artikel-Links regelmäßig auf Erreichbarkeit, Weiterleitungen, Begriffsklärungen und Parteiidentität prüfen; mehrsprachige, länderbezogene Quellenbezüge aufbauen, nur nach Identitätsprüfung in die öffentliche Linkliste übernehmen.

## Dateipfade
- `data/wikipedia-links.json` — nur überprüfte direkte Artikellinks
- `config/media-search.json` — Suchmodule und Zeiträume, versioniert
- `media.js` — URL-Builder und Linkfilter
- `app.js` / `styles.css` — Parteienkatalog, Rechercheoberfläche
- `docs/PARTIES.md` — unabhängiger Parteien- und Quellenkatalog
- `CHANGELOG.md` — Versionshistorie

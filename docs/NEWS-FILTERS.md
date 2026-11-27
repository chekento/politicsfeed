# PoliticsFeed – Erweiterte Nachrichtenfilter (v0.1.13-alpha)

## Zweck
Der Newsroom kann RSS-**Titelmetadaten** lokal, transparent und ohne Nutzerprofilierung einschränken. Dies ergänzt bestehende Länderauswahl, deutsche Pilot-Gebietsauswahl, Quelle als amtlich/journalistisch, Freitextsuche und die erklärbare Prioritätssortierung.

## Kombinierbare Suche (Entwicklungsstand nach 0.1.24)

Die Suche prüft Titel und Quellennamen des geladenen Snapshots. Mehrere Wörter sind UND-verknüpft, unabhängig von ihrer Reihenfolge; einzelne Wörter dürfen in unterschiedlichen Feldern stehen. Groß-/Kleinschreibung und diakritische Zeichen werden vereinheitlicht. Es bleibt eine wörtliche Teilstringsuche ohne Übersetzung, Bedeutungsanalyse oder automatische Partei-Zuordnung.

| Eingabe | Bedeutung |
| --- | --- |
| `KI Jobs` | Beide Begriffe müssen vorkommen. |
| `"künstliche Intelligenz" Arbeitsmarkt` | Exakte Wortgruppe und zusätzlicher Begriff. |
| `KI Jobs OR "künstliche Intelligenz" Arbeitsmarkt` | Mindestens eine der beiden UND-Gruppen muss passen. |
| `KI -Sport` | KI muss vorkommen, Sport darf nicht vorkommen. |
| `KI -"soziale Medien"` | Eine ganze Wortgruppe ausschließen. |

`|` ist eine Alternative zu großgeschriebenem `OR`. Ausschlüsse gelten innerhalb ihrer jeweiligen UND-Gruppe. Klammern und reguläre Ausdrücke werden nicht ausgewertet. Die Oberfläche begrenzt Eingaben auf 500 Zeichen. Unvollständige Anführungszeichen blockieren die Suche nicht; leere OR-Gruppen werden ignoriert. Eine Wortgruppe wird niemals aus Titelende und Quellenanfang zusammengesetzt.

Die Ergebnisanzeige nennt Trefferzahl, Suchausdruck und Snapshot-Prüfzeitpunkt. Länder-, Quellen- und Zusatzfilter gelten weiterhin zusätzlich. „Suche löschen“ entfernt ausschließlich den Suchausdruck und stellt den Fokus wieder her. Neue Suchanfragen setzen die Nachladezahl zurück.

Die Suche veranlasst **keinen Live-Abruf**. Ein ausdrücklich angeklickter Websuche-Link übernimmt dieselben Begriffe in DuckDuckGo. Externe Treffer werden weder in den Snapshot importiert noch als verifiziert behandelt. Neue Titel erfordern weiterhin einen erfolgreich aktualisierten Snapshot beziehungsweise einen konfigurierten, freigegebenen Android-Abgleich. Datenabdeckung und Aktualisierungsbetrieb bleiben getrennte Ausbauziele.

## Neu: Vier weitere, ausdrücklich gewählte Filter
- **Veröffentlichungszeitraum:** alle / 24 Stunden / 7 Tage / 30 Tage. Bezug ist die **aktuelle Gerätezeit** und das vom Publisher gelieferte Feld `published_at`, nicht der Zeitpunkt des RSS-Abrufs oder des politischen Ereignisses. Bei gewähltem Zeitraum werden fehlende/ungültige und zukünftige Veröffentlichungszeiten ausgeschlossen.
- **Einzelner Quellen-Feed:** nur ein aktivierter `source_id` aus `config/sources.json`; dies ist **ein RSS-Feed**, nicht zwangsläufig eine unabhängige Redaktion oder ein Medienkonzern.
- **Titelthema:** eines der sechs bereits dokumentierten `PoliticsCharts.matchedTopics`-Stichwortthemen (Wahlen, Parlament/Recht, Haushalt/Wirtschaft, Außenpolitik, Klima/Energie, Kommunalpolitik). Ein Treffer ist **keine semantisch oder redaktionell verifizierte Klassifikation**.
- **Meldungsstatus:** alle / nur frische Snapshot-Titel / nur ausdrücklich als `stale` gekennzeichnete Cache-Titel. `stale` ist ein technischer Quellen-/Cache-Zustand, kein Faktencheck.

Die Auswahl beeinflusst die sichtbaren RSS-Titel und die darauf basierenden **aktuellen** Newsroom-Grafiken; die konservierte Erstbeobachtungs-Historie in `data/news-history.json` wird nicht durch individuelle Filter umgeschrieben. Erweiterte Filter verändern keine Parteidatensätze und keine amtlichen Ergebnisse.

## Einwilligung und Reversibilität
- Standardeinstellungen: ohne Zeitraum, ohne Feed-/Themen-Einschränkung und inklusive älterer Cache-Titel.
- Alle vier Filter sind durch einen sichtbaren Button zurücksetzbar.
- Ohne bereits ausdrücklich erteilte lokale Einwilligung gelten sie nur während der aktuellen Sitzung. Mit Einwilligung werden sie unter `politicsfeed-v0.1-local-settings.newsFilters` gespeichert.
- Beim Laden werden Werte validiert und ungültige/entfernte Feeds auf `ALL` zurückgesetzt; die vollständige lokale Löschfunktion löscht auch diese Filter.
- Keine externen Skripte, personenbezogene Verhaltensanalyse, politische Sentimentklassifikation, verdecktes Interessenlernen oder Telemetrie.

## Verifikation
`news-filter.js` ist deterministisch bei vorgegebener Referenzzeit; `tests/test_news_filter.cjs` prüft Zeitgrenzen, Quellen, Themen, alten Cache, Veröffentlichungszeiten ohne Datum und zukünftige Termine. Die echten Chromium-Desktop-/390px-Browserprüfungen testen alle vier Auswahlfelder, Rücksetzen und Nichtpersistenz ohne Einwilligung. Ein vollständiges langfristiges Sucharchiv, mehrsprachige NLP-Analyse, Eigentümergruppen- und politische Ereigniszuordnung erfordern eigenständige Daten-/Rechte-/Faktenprüfungen (Issue #22).

## Eigener Veröffentlichungszeitraum

Im Newsroom unter **Erweiterte Suche** können Sie einen Starttag, einen Endtag oder beide eingeben. Die Grenztage zählen mit. Das Vergleichsdatum ist UTC. Bei einem aktiven Datumsfilter fallen Titel ohne gültigen Veröffentlichungszeitpunkt sowie Datierungen in der Zukunft aus der Auswahl. Der Datumsbereich lässt sich mit Quelle, Thema, Stichwort und den relativen Zeitfenstern kombinieren. Löschen Sie die Datumsauswahl über den entsprechenden Filterchip oder über das Zurücksetzen der Filter. Der Bereich gilt innerhalb der laufenden Sitzung.

# PoliticsFeed · YouTube-Suchshortcuts

**Version:** v0.1.10-alpha · **Status:** lokaler Untertab unter **Party Research → YouTube-Shortcuts**.

## Funktion

Politikinteressierte können häufig genutzte Suchbegriffe als frei benennbare, belegbare und umsortierbare YouTube-Suchshortcuts anlegen. Der neue Untertab gehört bewusst zum bestehenden **Parteien-/Medienrecherchebereich** und ist ausdrücklich **kein** automatischer YouTube-Datenimport.

### Drei sofort nutzbare Beispiele

| Suchbreite | Startbezeichnung | Suchanfrage | Illustrativer Anteil |
|---|---|---|---:|
| Allgemein | Politik-News aktuell | Politik Nachrichten aktuell weltweit | 60 % |
| Speziell | Bundestag-Debatten | Bundestag aktuelle Debatte Gesetze Deutschland | 30 % |
| Sehr speziell | KI & Arbeitsmarkt Deutschland | Künstliche Intelligenz KI Arbeitsmarkt Deutschland Jobs Beschäftigung Auswirkungen | 10 % |

**Wichtig:** Die 60/30/10-Werte sind **nur eine vom Produktteam gewählte Beispielverteilung**, um breite, spezifische und sehr lokale Anfragen zu unterscheiden. Sie basieren auf **keinen gemessenen YouTube-Suchvolumina** und erlauben keine Aussage darüber, welche Suchanfragen politisch beliebter oder objektiv wichtiger sind. Wenn eine Vorlage verändert wird, entfällt ihre Prozentangabe automatisch.

### Eigene Suchplätze

- Insgesamt **24 frei belegbare Shortcuts**, davon drei anfänglich vorbereitet und **21 zusätzliche Plätze**.
- Jeder Eintrag besitzt eine **Bezeichnung** (maximal 64 Zeichen) und **Suchbegriffe** (maximal 180 Zeichen).
- **Hinzufügen, Bearbeiten, Entfernen, Nach oben, Nach unten** und **drei Beispiele wiederherstellen** sind direkt im Untertab verfügbar.
- Die Reihenfolge wird **manuell** festgelegt; es wird bewusst kein politisches Interessenprofil anhand des Klickverhaltens oder vermeintlicher Suchhäufigkeit erstellt.
- Doppelte identische Suchanfragen (unter Ignorieren der Groß-/Kleinschreibung) werden abgefangen. Leerfelder, ungültige IDs und zu lange Eingaben werden abgewiesen.
- **Zurücksetzen auf drei Beispiele** ersetzt die gesamte persönliche Liste. Eigene Einträge werden dabei entfernt.

## Aktualisierung v0.1.10-alpha – Migration vorhandener Favoriten

Die frühere dritte Vorlage `Stormarn: Kreispolitik` wurde durch `KI & Arbeitsmarkt Deutschland` ersetzt. Bei bereits erteiltem lokalem Speicher-Opt-in werden **ausschließlich unveränderte** Exemplare der alten Vorlage erkannt und auf die neue vordefinierte Anfrage migriert. Wer den ursprünglichen Eintrag **selbst bearbeitet** hat, behält seine eigene Anfrage; ebenso bleiben zusätzliche Shortcuts, Reihenfolge und Einwilligung unverändert. Beim Zurücksetzen erscheinen nun die drei aktuellen Vorlagen.

Die neue dritte Suche fragt nach **Künstlicher Intelligenz, Arbeitsmarkt, Jobs, Beschäftigung und Auswirkungen in Deutschland**. Sie ist ein Suchbegriff, keine Tatsachenbehauptung über Beschäftigungseffekte und keine bestätigte YouTube-Trendstatistik. Ihre 10 % bleiben ausschließlich eine illustrative Vorlagengewichtung.

## Externe Suche und Privatsphäre

Ein Klick auf **„YouTube-Suche öffnen“** öffnet genau `https://www.youtube.com/results?search_query=...` mit sicher kodierten, selbst vorgegebenen Suchbegriffen. Es werden **keine** API-Schlüssel, YouTube-Embeds, Dritt-Skripte, Videos, Nutzungsverläufe, Klickstatistiken oder politischen Profile im Hintergrund geladen oder übertragen.

Der bereits vorhandene Consent-Mechanismus wird wiederverwendet:

- Ohne ausdrückliche Einwilligung existieren Änderungen nur im Arbeitsspeicher der aktuellen App-Sitzung. Ein erneutes Laden stellt die drei Beispiele wieder her.
- Wer **„Shortcuts dauerhaft nur in diesem Browser speichern“** einschaltet, erlaubt die Speicherung aller eigenen Shortcuts gemeinsam mit den übrigen lokalen App-Einstellungen im vorhandenen `localStorage`.
- Das Häkchen kann im Untertab oder in den Datenschutzeinstellungen jederzeit ausgeschaltet werden. Die Funktion **„Alle lokalen Einstellungen löschen“** löscht auch die gespeicherten YouTube-Shortcuts.
- YouTube erhält die Suchanfrage **erst durch die bewusste externe Navigation**; danach gelten die Bedingungen der externen Website.

## Technische Umsetzung und Grenzen

- `youtube-shortcuts.js`: eigenständige, deterministische Validierung, drei Vorlagen, Sortierung und YouTube-URL-Bildung.
- `app.js`: Untertabs in Party Research, Bearbeitungsformular, Consent, Einträge und Direktsuche; der bestehende Länder-/Parteikatalog bleibt unverändert.
- `styles.css`: reaktionsfähige zweispaltige Karten mit schmalem einspaltigem Smartphone-Layout.
- `tests/test_youtube_shortcuts.cjs`: Normalisierung, Validierung, 24er-Grenze, Demo-Gewichte, Duplicate Handling, Editing, Umordnung, Reset und Query-Encoding.
- `tests/smoke_ui.py`: echte Chromium-Desktop-/Phone-Prüfungen inkl. Anlegen, Editieren, Umordnen, Consent, Reload, Löschen und Screenshots.

**Nicht umgesetzt:** automatische Häufigkeitsstatistiken von YouTube, gemessene Suchvolumina, automatische Abrufe von Videos, programmatische Analyse von Nutzerinteressen, Zuordnung von YouTube-Shorts-Videos, unbegrenzte Cloud-Synchronisation und geräteübergreifende Accounts. Diese Bereiche erfordern separate Datenschutz-/Nutzungsrechts- und Produktentscheidungen.

## Weiterentwicklung danach

Als nächstes bleiben die bereits priorisierten Kernbausteine erhalten: verifizierte internationale Parteinamen, zuverlässige Nachrichtensammlung, amtliche kommunale Daten, historische Ereigniszuordnung und echte Wahlstatistiken. Die YouTube-Shortcuts sind ein Komfortmodul und ändern weder den Nachrichten- noch den Wahldatenbestand.

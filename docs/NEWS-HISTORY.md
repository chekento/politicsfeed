# PoliticsFeed – Langfristige News-Historie (v0.1.11-alpha)

## Zweck
Die RSS-Datenpipeline erfasst bislang einen aktuellen Nachrichtensnapshot. Ein langfristiger Betrieb benötigt zusätzlich eine **revisionsfähige, nachvollziehbare Zeitreihe** und die Unterscheidung zwischen bereits gesehenen und neu erfassten Links. Diese Version ergänzt einen ersten **täglich aggregierten, quellenbezogenen Titel-Eingangsverlauf**. Sie behauptet ausdrücklich **keine historischen Ereigniszahlen oder weltweite Vollständigkeit**.

## Modell
Datei `data/news-history.json`; Generator `scripts/news_history.py`; integriert in `scripts/refresh.py`.

- **Erfasst am**: UTC-Kalendertag, an dem PoliticsFeed den eindeutigen Link zum ersten Mal innerhalb des Dedup-Fensters gesehen hat. Dies ist **nicht** das Veröffentlichungs-, Wahl- oder Ereignisdatum.
- **Eindeutigkeit**: Die bestehende 24-stellige SHA-256-Ableitung einer publizierten RSS-Artikel-URL. Derselbe URL-Hash wird pro 180-Tage-Erfassungsfenster nur einmal als neu gezählt, auch bei wiederholten halbstündlichen Abrufen und Mehrfacheinträgen im Feed.
- **365 Tage** lang werden Tagesaggregate aufbewahrt; die zugehörigen URL-Hashes werden spätestens nach **180 Tagen** aus dem fortlaufenden Repo-Index entfernt, um das Datenvolumen zu begrenzen. Ältere erneut verlinkte Artikel können deshalb später erneut als neu beobachtet zählen. Diese Einschränkung wird nicht verschwiegen.
- **Tagesfelder**: neu beobachtete URL-Hashes, Zahlen je Publisher-Feed, registriertem Quellenland und **wörtlichem Titel-Thema**, Anteile institutioneller/journalistischer Quellentypen sowie Titel ohne Publikationsdatum.
- **Nicht erfasst**: Nutzerklicks, Suchverläufe, politische Einstellungen, vollständige Artikelinhalte, Behauptungen über wahre Ereignisse, Parteipräferenzen, View-Zahlen oder Wahlprognosen.
- Bereits im Snapshot mit `stale=true` gekennzeichnete ältere Titel zählen **nicht als neu beobachtet**. Die übrigen Feeds werden bei Ausfall einer Quelle unabhängig weiter verarbeitet.
- Die Liste der täglichen Erfassungen ist eine technische Beobachtung des tatsächlich verfügbaren Quellenuniversums. Wenige registrierte Quellen für ein Land bedeuten keine Aussagen über die tatsächliche Nachrichtenzahl im Land.
- Titel-Themen sind exakte, offengelegte Wort-/Phrasenvergleiche (Wahlen, Parlamente, Haushalt/Wirtschaft, Klima/Energie, Kommunales und KI/Arbeitsmarkt), keine semantisch geprüften Ereignisse oder gesellschaftlichen Trends.

## Verbesserung v0.1.11 – Länder ohne direkte Quellen

Der Weltatlas zählt nur **aktivierte, direkt dem jeweiligen Staat zugeordnete RSS-Feeds**; überregionale GLOBAL-Feeds gelten nicht als länderspezifische Erfassung. Für ein Land ohne aktive nationale RSS-Quelle erscheint eine **„Zeitreihe nicht verfügbar“**-Meldung statt historischer Nullbalken. Ein solches Land kann selbstverständlich Nachrichten, Medien und politische Aktivitäten besitzen, die der aktuelle Sammler nicht erfasst. Auch bei aktivierter Quelle bedeutet null neue RSS-Link-IDs **nicht** null politische Ereignisse und beweist keine Erreichbarkeit jedes Feeds. Bereits erfasste historische Daten bleiben unverändert.

## App-Darstellung
Im **Newsroom unter den aktuellen Nachrichtendiagrammen** erscheint `Politik-News im Zeitverlauf`, eine bis zu 14 erfasste UTC-Tage umfassende Balkengrafik mit aufklappbarer Datentabelle. Ein vorhandener Länderfilter wirkt auf das registrierte **Quellenland**, nicht auf den tatsächlichen Ort eines Ereignisses. Die Einstellung „Meine Priorität“ und die regionalen Filter beeinflussen diesen Verlauf ausdrücklich nicht. Für fehlende Tage, Monate oder Länder werden keine erfundenen Nullzahlen rückwirkend ergänzt.

## Langjährige Nachhaltigkeit
Der RSS-GitHub-Workflow schreibt `data/news.json` (aktueller Snapshot), `data/source-health-history.json` (Abrufgesundheit) und `data/news-history.json` (neu erfasste URL-Metadaten) gemeinsam in einem Commit. Bei parallelen Änderungen der Workflow-Dateien ist ein erneuter Lauf notwendig; Zugriffs- und Lizenzgrenzen dürfen nicht umgangen werden.

**Wichtig:** Das ist ein erster persistenter Zeitreihenindex, **kein unveränderliches Mehrjahres-Archiv**. Für jahrelange, revisionsfähige politische Ereignisgeschichten fehlen weiterhin:
1. separate archivierte und nachprüfbare Quellenversionen mit Korrektur-/Löschvorgängen,
2. redaktionell oder amtlich belegte Ereignis-IDs und Verknüpfung zu amtlichen Rats-/Gesetzes-/Wahldokumenten,
3. stabile Publisher-Identitäten und Lizenzfreigaben,
4. echtes Disaster Recovery mit unabhängigen Backups, Restore-Prüfungen, Hosting und Monitoring,
5. nach Ländern geprüfte Veröffentlichungs-/Quellendaten samt Zeitzonen und historischen Namensänderungen.

## Testabdeckung
`tests/test_news_history.py` schützt gegen Doppelzählungen über mehrere Abrufe, falsch deklarierte Ereignisdaten, stale-Funde, Zeitstempel ohne UTC, ungültige IDs, Wiederholung nach Ablauf des Dedup-Fensters und unabsichtlich gespeicherte Artikelüberschriften. Die bestehende Browser-Screenshot-QA kontrolliert, dass die Zeitreihe beziehungsweise ihr transparenter Leerzustand auf PC und Smartphone dargestellt werden.

Siehe [Quellenzuverlässigkeit](RELIABILITY.md), [Priorisierung](PRIORITY.md), [Entwicklungsstand](STATUS.md), [Changelog](../CHANGELOG.md) und [Compliance](COMPLIANCE.md).

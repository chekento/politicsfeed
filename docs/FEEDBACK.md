# PoliticsFeed Community Feedback (Easter Egg)

## App
Impressum & Feedback im Footer öffnen, dann das Umfrage-Icon. 0,1–5,0 Punkte (50 Schritte), zehn optionale Mehrfachauswahl-Merkmale und ein optionaler Freitext bis 1500 Zeichen. Plus und Minus ändern die Bewertung um je 0,1 Punkte. Der Regler lässt sich auch über die Tastatur bedienen. Über „Gesamtergebnis ansehen“ gelangen Sie direkt zur Auswertung. Kein Login, keine Standort-, Such- oder Partei-/Profilübernahme, kein automatischer Versand. Deutsch ist die erste Fassung. Die UI-Lokalisierung steht aus.

Die Auslieferung ist absichtlich mit config/feedback.json enabled=false gesperrt. Solange kein freigegebener Dienst existiert, wird nichts versandt; freiwilliges Kopieren ist möglich, wenn der Browser Clipboard erlaubt. Keine dauerhafte Speicherung im Client. Keine Teststimmen in echten Issues. Bei einem nicht bestätigten Versand wird die Eingabe erhalten; unklarer Netzwerkfehler kann bereits eine Speicherung ausgelöst haben, daher kein automatischer Retry.

## Betreiber: Freigabe vor Onlinebetrieb
- Bestehendes Repository chekento/politicsfeed bleibt privat. Feedback-Issues werden mit dem festen Titel PoliticsFeed feedback v1 und strukturierter JSON-Antwort gespeichert. Keine individuelle Antwort öffentlich anzeigen; falls das Code-Repository öffentlich werden soll, VORHER auf eine gesonderte dauerhaft private Feedback-Sammlung migrieren und bestehende Issues/Exports/Backups auf Offenlegung prüfen. Nie einfach ein Repository mit Freitextantworten öffentlich schalten. Der Gateway verweigert neue Writes bei nicht privatem Repository, kann aber keine spätere Sichtbarkeitsänderung absichern.
- Dediziertes Collector-Konto mit minimalem, ausschließlich auf dieses Repository begrenztem Issues-write-Token; nur im Server-Secretstore als PF_FEEDBACK_GITHUB_TOKEN. Keine Zugangsdaten in Git, PWA, APK oder Browser. PF_FEEDBACK_ORIGIN exakt auf den freigegebenen HTTPS-Origin setzen, PF_FEEDBACK_ENABLED=1 erst nach Abnahme. Rechte, Aufbewahrung und Löschung, Datenschutzinformationen, Verarbeitung von Serverlogs und GitHub-Vertragsbedingungen prüfen.
- WSGI callable services.feedback_gateway:application auf /api/feedback und /api/feedback/results mounten (PATH_INFO muss unverändert sein). Über produktiven WSGI-Server, HTTPS-Reverse-Proxy, feste Body-/Timeout-Limits und vorgeschaltete Bot-/Missbrauchsbegrenzung. In-Prozess-Limit 12 Versuche/Minute ist nur zusätzliche Schranke, kein verteilter Spam-Schutz. Origin-Check allein ist kein Bot-Schutz. Vor Veröffentlichung Lasttest, Rate-Limits und Monitoring ohne Freitextlogs.
- Web: config/feedback.json enabled=true ausschließlich nach Deployment; endpoint bleibt /api/feedback. Android: hosted_url auf die freigegebene HTTPS-Webroute /feedback (ohne abschließenden Slash) setzen. Host liefert dort index.html derselben App, Dialog öffnet sich direkt. Nutzer öffnet diese URL bewusst im externen Browser; keine neue native Netzwerkfreigabe. Externe Route und Android-Handoff separat auf echtem Gerät abnehmen.
- Im Formular keine persönlichen oder politischen Angaben erfragen; Freitext kann dennoch unbeabsichtigt sensible Angaben enthalten. Moderation, Löschprozess und tatsächliche Datenschutzhinweise vor Aktivierung definieren. Antwort ist ohne GitHub-Konto möglich, aber keine garantierte Anonymität gegenüber Infrastrukturbetreibern. Verbindungsdaten können beim Host verarbeitet werden.

## Auswertung
GitHub Issues: Einzelantworten im privaten Repository durch Berechtigte. In Repository-Variable PF_FEEDBACK_COLLECTOR_LOGIN den exakten Login des Collector-Kontos hinterlegen. Manuell den Workflow PoliticsFeed feedback report aufrufen, sobald er auf dem Default-Branch verfügbar ist und Actions funktionieren. Alternativ lokal mit GH_TOKEN und PF_FEEDBACK_COLLECTOR_LOGIN:
```sh
python3 scripts/feedback_report.py
```
Öffentliche Auswertung: GET /api/feedback/results liefert nur Gesamtzahl, Durchschnitt, 50 Zählwerte, zehn Funktionszählwerte und Datenstand. Keine Freitexte, Identitäten oder Issue-IDs. PF_FEEDBACK_COLLECTOR_LOGIN muss auch im Server gesetzt sein. Nach bestätigter Speicherung lädt der Browser das Gesamtergebnis erneut und fokussiert die Ergebnisüberschrift. Die Ansicht ist auch ohne Abstimmung abrufbar. Pro Serverprozess 30 Sekunden Cache; bei mehreren Workern kann ein anderer Worker noch bis zum Ablauf des Cache eine ältere Ausgabe liefern. Für garantierte sofortige globale Sichtbarkeit gemeinsamen Cache/Invalidierung einrichten. Android nutzt vorerst die freigegebene Webroute im externen Browser; direkte native Online-Anbindung noch offen. Bei Abruffehler keine erfundenen Ergebnisse. Sie-Ansprache im Formular und in den identifizierten vorhandenen App-Texten. Die Auswertung verwendet bestehende Statistik- und Panelstile; vollständige visuelle Abnahme noch offen.

Interne Ausgabe: Anzahl, Durchschnitt mit zwei Dezimalstellen, 50 Bewertungsstufen, zehn Mehrfachauswahl-Zählungen und Prozentanteile, Anzahl Freitexte. Freitext bleibt ausschließlich in den privaten Issues. Mehrfachauswahl-Anteile können insgesamt >100 % sein. Freiwillige Antworten sind nicht repräsentativ; kein Anspruch auf eindeutige Personen.

## Prüfen
```sh
python3 -m unittest discover -s tests -p test_feedback_gateway.py
node tests/test_feedback.cjs
python3 tests/feedback_ui.py
```
Der Browser-Test nutzt Playwright und Chromium (bei Bedarf über `CHROMIUM_PATH` wählen). Er prüft den Einstieg, die Bewertung, den Versandfehler und die gemeinsame Auswertung am Test-Gateway mit simuliertem GitHub. Für die Betriebsabnahme einen freigegebenen Test-Issue mit separater Testkennung verwenden und aus der Live-Auswertung heraushalten. Kein öffentlicher Start, bevor die Betreiber-/Impressumsangaben vervollständigt sind.

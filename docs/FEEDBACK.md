# PoliticsFeed Community Feedback (Easter Egg)

## App
Impressum & Feedback im Footer öffnen, dann das Umfrage-Icon. 0,1–5,0 Punkte (50 Schritte), zehn optionale Mehrfachauswahl-Merkmale und ein optionaler Freitext bis 1500 Zeichen. Plus und Minus ändern die Bewertung um je 0,1 Punkte. Der Regler lässt sich auch über die Tastatur bedienen. Über „Gesamtergebnis ansehen“ gelangen Sie direkt zur Auswertung. Kein Login, keine Standort-, Such- oder Partei-/Profilübernahme, kein automatischer Versand. Deutsch ist die erste Fassung. Die UI-Lokalisierung steht aus.

Die Online-Sammlung ist in der mitgelieferten Web-Konfiguration deaktiviert. Android-Builds ohne konfigurierten Feedback-Dienst bleiben ebenfalls im Offline-Modus. Freiwilliges Kopieren ist möglich, wenn der Browser die Zwischenablage freigibt. Keine dauerhafte Speicherung im Client. Keine Teststimmen in echten Issues. Bei einem nicht bestätigten Versand bleibt die Eingabe erhalten. Ein Netzwerkfehler kann nach einer erfolgreichen Speicherung auftreten, daher sendet die App keine automatische Wiederholung.

## Betreiber: Freigabe vor Onlinebetrieb
- Bestehendes Repository chekento/politicsfeed bleibt privat. Feedback-Issues werden mit dem festen Titel PoliticsFeed feedback v1 und strukturierter JSON-Antwort gespeichert. Keine individuelle Antwort öffentlich anzeigen; falls das Code-Repository öffentlich werden soll, VORHER auf eine gesonderte dauerhaft private Feedback-Sammlung migrieren und bestehende Issues/Exports/Backups auf Offenlegung prüfen. Nie einfach ein Repository mit Freitextantworten öffentlich schalten. Der Gateway verweigert neue Writes bei nicht privatem Repository, kann aber keine spätere Sichtbarkeitsänderung absichern.
- Dediziertes Collector-Konto mit minimalem, ausschließlich auf dieses Repository begrenztem Issues-write-Token; nur im Server-Secretstore als PF_FEEDBACK_GITHUB_TOKEN. Keine Zugangsdaten in Git, PWA, APK oder Browser. PF_FEEDBACK_ORIGIN exakt auf den freigegebenen HTTPS-Origin setzen, PF_FEEDBACK_ENABLED=1 erst nach Abnahme. Rechte, Aufbewahrung und Löschung, Datenschutzinformationen, Verarbeitung von Serverlogs und GitHub-Vertragsbedingungen prüfen.
- Die gemeinsame Auslieferung unten stellt Web-App und Feedback-API bereit. Bei separater Auslieferung `services.feedback_gateway:application` auf `/api/feedback` und `/api/feedback/results` mounten und den Pfad im WSGI-Request beibehalten. Der HTTPS-Reverse-Proxy übernimmt Body-/Timeout-Limits und vorgeschaltete Missbrauchsbegrenzung. Das In-Prozess-Limit von 12 Versuchen pro Minute gilt pro Worker. Vor Veröffentlichung Lasttest, Rate-Limits und Monitoring ohne Freitextlogs prüfen.
- Bei separater Web-Auslieferung erst nach dem Deployment `config/feedback.json` mit `enabled: true` ausliefern. Der Endpunkt bleibt `/api/feedback`. Die optionale HTTPS-Webroute `/feedback` kann über `hosted_url` verlinkt werden. Auf der Route öffnet die App den Dialog direkt.
- Für Android den Build mit `-PpoliticsfeedFeedbackOrigin=https://feedback.example.org` auf den freigegebenen HTTPS-Origin ohne Pfad oder abschließenden Schrägstrich konfigurieren. Am Gateway zusätzlich `PF_FEEDBACK_ANDROID=1` setzen und `OPTIONS /api/feedback` bis zur App durchreichen. Die WebView verwendet ausschließlich die beiden Feedback-Routen auf dem konfigurierten Host. Die Zieldomain ist eine Build-Einstellung, die Freischaltung bleibt serverseitig steuerbar. Den Ablauf auf einem physischen Gerät abnehmen.
- Im Formular keine persönlichen oder politischen Angaben erfragen; Freitext kann dennoch unbeabsichtigt sensible Angaben enthalten. Moderation, Löschprozess und tatsächliche Datenschutzhinweise vor Aktivierung definieren. Antwort ist ohne GitHub-Konto möglich, aber keine garantierte Anonymität gegenüber Infrastrukturbetreibern. Verbindungsdaten können beim Host verarbeitet werden.

## Web-App und Gateway gemeinsam ausliefern

Aus dem Repository heraus in einen neuen, ausschließlich für die Webdateien vorgesehenen Ordner bauen und den WSGI-Server starten.

```sh
python3 -m pip install -r requirements-feedback.txt
python3 scripts/package_android_assets.py --output /srv/politicsfeed/web-build
export PF_FEEDBACK_STATIC_DIR=/srv/politicsfeed/web-build
python3 -m gunicorn --bind 127.0.0.1:8080 --workers 1 --worker-class gthread --threads 4 \
  'services.feedback_site:create_application()'
```

Den öffentlichen HTTPS-Host über einen Reverse Proxy auf diesen Dienst leiten. Der Dienst liefert die App auf `/` und den geöffneten Umfragedialog auf `/feedback`. `/healthz` meldet, ob der Dienst erreichbar ist. Die GitHub-Anbindung wird separat über eine Teststimme geprüft.

Der Dienst erzeugt `/config/feedback.json` aus der Serverkonfiguration. Die Umfrage wird erst mit `PF_FEEDBACK_ENABLED=1`, einem gültigen HTTPS-Origin in `PF_FEEDBACK_ORIGIN`, einem Collector-Login und dem serverseitig hinterlegten Token aktiviert. Der Start mit einem Worker hält den Ergebniscache und das integrierte Versandlimit für alle Anfragen an diese Instanz gemeinsam.

## Auswertung
GitHub Issues: Einzelantworten im privaten Repository durch Berechtigte. In Repository-Variable PF_FEEDBACK_COLLECTOR_LOGIN den exakten Login des Collector-Kontos hinterlegen. Manuell den Workflow PoliticsFeed feedback report aufrufen, sobald er auf dem Default-Branch verfügbar ist und Actions funktionieren. Alternativ lokal mit GH_TOKEN und PF_FEEDBACK_COLLECTOR_LOGIN:
```sh
python3 scripts/feedback_report.py
```
Öffentliche Auswertung: GET /api/feedback/results liefert nur Gesamtzahl, Durchschnitt, 50 Zählwerte, zehn Funktionszählwerte und Datenstand. Keine Freitexte, Identitäten oder Issue-IDs. PF_FEEDBACK_COLLECTOR_LOGIN muss auch im Server gesetzt sein. Nach bestätigter Speicherung lädt die App das Gesamtergebnis erneut und fokussiert die Ergebnisüberschrift. Die Ansicht ist auch ohne Abstimmung abrufbar. Der Cache gilt 30 Sekunden pro Serverprozess. Bei mehreren Workern kann ein anderer Worker bis zum Ablauf des Cache noch eine ältere Ausgabe liefern. Für garantierte sofortige globale Sichtbarkeit gemeinsamen Cache/Invalidierung einrichten. Die Auswertung verwendet bestehende Statistik- und Panelstile.

Interne Ausgabe: Anzahl, Durchschnitt mit zwei Dezimalstellen, 50 Bewertungsstufen, zehn Mehrfachauswahl-Zählungen und Prozentanteile, Anzahl Freitexte. Freitext bleibt ausschließlich in den privaten Issues. Mehrfachauswahl-Anteile können insgesamt >100 % sein. Freiwillige Antworten sind nicht repräsentativ; kein Anspruch auf eindeutige Personen.

## Prüfen
```sh
python3 -m unittest discover -s tests -p test_feedback_gateway.py
node tests/test_feedback.cjs
python3 tests/feedback_ui.py
```
Der Browser-Test nutzt Playwright und Chromium (bei Bedarf über `CHROMIUM_PATH` wählen). Er prüft Einstieg, Bewertung, Versandfehler und gemeinsame Auswertung für Web und den Android-Ursprung am Test-Gateway mit simuliertem GitHub. Für die Betriebsabnahme einen freigegebenen Test-Issue mit separater Testkennung verwenden und aus der Live-Auswertung heraushalten. Kein öffentlicher Start, bevor die Betreiber-/Impressumsangaben vervollständigt sind.

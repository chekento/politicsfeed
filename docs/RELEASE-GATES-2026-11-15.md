# PoliticsFeed — sichere Integrations- und Release-Gates (2026-11-15)

## Anlass

GitHub hat für den Account `chekento` die vollständige Nutzung des inkludierten GitHub-Actions-Artefaktspeichers (0,5 GB) gemeldet. Wiederholte CI-Fehlschläge beim Upload der Screenshots und Debug-APK beweisen daher keinen Fehler im jeweiligen Code. Zugleich hatte der Android-Workflow nach jedem Push auf `main` automatisch versucht, das fest verdrahtete Release `v0.1.25-alpha` zu veröffentlichen.

## Neue Abgrenzung

- Bei jedem Pull Request und bei jedem Push auf `main` bleiben JavaScript-, Python-, Browser-, Gradle-/JUnit-, APK-Build- und APK-Signaturprüfungen aktiviert.
- Normale CI-Läufe laden **keine** APK- oder Screenshot-Artefakte mehr in das erschöpfte Actions-Kontingent und erzeugen kein neues Release.
- Nur ein bewusst gestarteter Workflow `PoliticsFeed · Android debug APK` auf `main` mit `publish_release=true` lädt ein Release-Paket als Actions-Artefakt hoch und erstellt nach den Prüfschritten den GitHub-Prerelease.
- Nur ein bewusst gestarteter `PoliticsFeed · Real browser visual QA` Workflow auf `main` mit `publish_gallery=true` lädt die Prüfbilder als Artefakte hoch und aktualisiert die Screenshot-Galerie.
- Eine Veröffentlichung mit bereits vorhandener Release-Kennung und anderem Commit ist weiter gesperrt. Für die nächste neue APK müssen Version, Android-Versionscode, Dateiname, Manifest und Release-Titel gemeinsam angehoben werden.
- Das GitHub-Speicherproblem ist dadurch umgangen, **nicht** behoben. Aufräumen oder ein Kostenbudget bedarf einer eigenen Entscheidung; bereits veröffentlichte APKs werden nicht automatisch gelöscht.

## Nächste Integration

1. Sprachen-PR #44 nach dokumentiert grüner CI zusammenführen und die gemeinsame CI nach dem Merge kontrollieren.
2. RSS-/Android-PR #45 und GDELT-/Karten-Fix #46 auf den jeweils aktuellen `main`-Stand bringen, Konflikte beheben und komplette CI prüfen.
3. Erst danach eine neue Version und einen absichtlich gestarteten APK-Release-Workflow vorbereiten.
4. Die Google-Cloud-Produktivübersetzung und ein produktiver HTTPS-Snapshot-Endpunkt bleiben **gesonderte** Betriebs-/Kostenentscheidungen. Eine standardmäßig offline nutzbare Alpha darf keine nicht freigegebenen Netzaufrufe durchführen.

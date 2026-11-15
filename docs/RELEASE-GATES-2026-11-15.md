# PoliticsFeed — sichere Integrations- und Release-Gates (2026-11-15)

## Anlass

GitHub hat für den Account `chekento` die vollständige Nutzung des inkludierten GitHub-Actions-Artefaktspeichers (0,5 GB) gemeldet. Wiederholte CI-Fehlschläge beim Upload der Screenshots und Debug-APK beweisen daher keinen Fehler im jeweiligen Code. Zugleich hatte der Android-Workflow nach jedem Push auf `main` automatisch versucht, das fest verdrahtete Release `v0.1.25-alpha` zu veröffentlichen.

## Neue Abgrenzung

- Bei jedem Pull Request und bei jedem Push auf `main` bleiben JavaScript-, Python-, Browser-, Gradle-/JUnit-, APK-Build- und APK-Signaturprüfungen aktiviert.
- Normale CI-Läufe laden **keine** APK- oder Screenshot-Artefakte mehr in das erschöpfte Actions-Kontingent und erzeugen kein neues Release.
- Nur ein bewusst gestarteter Workflow `PoliticsFeed · Android debug APK` auf `main` mit `publish_release=true` baut nach den normalen CI-Checks die APK in einem auf `main` begrenzten, schreibberechtigten Release-Job erneut. Das Paket wird direkt an ein **privates GitHub-Release** übertragen – **ohne** GitHub-Actions-Artefakt, sodass das volle Artefaktkontingent diesen Weg nicht blockiert. Vor Veröffentlichung vergleicht der Job die APK-Signatur mit dem Alpha-Basisrelease 0.1.18 und prüft Version, Asset-Dateien sowie SHA-256-Manifeste.
- Nur ein bewusst gestarteter `PoliticsFeed · Real browser visual QA` Workflow auf `main` mit `publish_gallery=true` lädt die Prüfbilder als Artefakte hoch und aktualisiert die Screenshot-Galerie.
- Eine Veröffentlichung mit bereits vorhandener Release-Kennung und anderem Commit ist weiter gesperrt. Für die nächste neue APK müssen Version, Android-Versionscode, Dateiname, Manifest und Release-Titel gemeinsam angehoben werden.
- Das GitHub-Speicherproblem ist dadurch umgangen, **nicht** behoben. Aufräumen oder ein Kostenbudget bedarf einer eigenen Entscheidung; bereits veröffentlichte APKs werden nicht automatisch gelöscht.

## Nächste Integration

1. PR #48 hat die Sprachen-, RSS-/Android- und Such-/Kartenarbeiten nach grüner integrierter CI in `main` vereinigt.
2. Version 0.1.26 wird über einen neuen Release-Kandidaten mit VersionCode 26, geänderten Manifesttests und aktuellem Changelog vorbereitet.
3. Erst nach grüner CI, erfolgreicher Integration und bewusster `publish_release=true`-Aktion wird die private APK veröffentlicht. Vorher bleibt 0.1.25 der letzte geprüfte Download.
4. Die Google-Cloud-Produktivübersetzung und ein produktiver HTTPS-Snapshot-Endpunkt bleiben **gesonderte** Betriebs-/Kostenentscheidungen. Eine standardmäßig offline nutzbare Alpha darf keine nicht freigegebenen Netzaufrufe durchführen.

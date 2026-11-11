# PoliticsFeed Android – installierbare Offline-Debug-Testversion

**Status:** Signierte Android-Debug-Test-APK `0.1.14-alpha` **erfolgreich gebaut und auf GitHub veröffentlicht**. [APK direkt herunterladen](https://github.com/chekento/politicsfeed/releases/download/v0.1.14-alpha/PoliticsFeed-0.1.14-alpha-debug.apk) · [Prerelese](https://github.com/chekento/politicsfeed/releases/tag/v0.1.14-alpha). Nicht im Play Store, nicht produktiv oder rechtlich freigegeben. Die APK zeigt den jeweils **beim Build** gespeicherten Daten-/News-Snapshot der Web-PWA. Sie ruft **keine** neuen RSS-Meldungen vom Telefon ab.

## Aufbau
- `android/src/main/java/cloud/kosch/politicsfeed/MainActivity.java`: kleine native Android-Activity mit integrierter WebView.
- AndroidX `WebViewAssetLoader` stellt unter `https://appassets.androidplatform.net/assets/politicsfeed/` die mitgepackten Assets per sicherem HTTPS-Origin bereit. Relative Skripte, Styles, JSON-Dateien und `fetch()` funktionieren anders als mit unsicheren `file://`-Zugriffen.
- Explizit **keine Android-INTERNET-, Standort- oder Tracking-Berechtigung**. Kein Native-JavaScript-Bridge-Zugriff auf Gerätedaten. Dokumentierte Quellenlinks sollen sich im Standardbrowser öffnen; Live-News-Abruf findet in der Test-APK nicht statt.
- Einstellungen werden nur nach den vorhandenen freiwilligen Web-App-Einwilligungsregeln lokal gespeichert; Android-App-Backup ist abgeschaltet.
- Enthält Newsroom, 195-Länder-Atlas, 106 quellenbelegte Parteien-Namenskandidaten (5 Länder), 24 amtliche Regierungs-Einstiege (keine vollständigen Kabinette), fünf amtlich datierte Regierungsmitteilungen sowie YouTube-Suchshortcuts. Alle Datenlücken und Zeitstände bleiben sichtbar.

## APK bauen
Das Repository enthält ein Gradle-Projekt. Es benötigt **Android SDK 35**, JDK 17 und Gradle 8.10.2 (Android Gradle Plugin 8.7.3).

Die CI-Buildpipeline `.github/workflows/android-debug.yml` führt Folgendes aus:
1. Offline-PWA-Webdateien in `android/src/main/assets/politicsfeed` kopieren (`app.js`, `index.html`, `*.js`, `styles.css`, `data/`, `config/`, `assets/`, `docs/`).
2. `gradle :android:assembleDebug --no-daemon`.
3. Nachprüfen, dass der signierte Debug-APK-Inhalt `classes.dex`, `index.html`, `data/news.json`, `data/governments.json`, `data/government-events.json`, sowie die Maps beinhaltet; APK-Signatur mit `apksigner verify` kontrollieren.
4. Das tatsächliche Paket `PoliticsFeed-0.1.14-alpha-debug.apk` als GitHub Actions Artifact bereitstellen. Ein erfolgreicher `main`-Build veröffentlicht zusätzlich ein **GitHub-Prerelease** mit direktem APK-Asset.
5. SHA-256 Prüfsumme protokollieren.

Für lokale Builds kann der Workflow-Schritt zum Kopieren der Webassets wiederholt werden; das Verzeichnis `android/src/main/assets/` ist generiert und gehört nicht unter Versionskontrolle.

**Buildnachweis:** GitHub Actions Run [#43100534556](https://github.com/chekento/politicsfeed/actions/runs/43100534556) · Package `cloud.kosch.politicsfeed` · APK-v2-Signatur bestanden · Dateigröße 1.574.706 Bytes · SHA-256 `56e86d3d4a84da6c30d0d693065a75745154a2b2c79586e15b270b7a1a3f2497`.

## Auf Android testen
1. APK aus dem GitHub-Prerelease herunterladen; ausschließlich die tatsächlich angezeigte `.apk` installieren. Android kann einmalig um Erlaubnis für eine Installation aus dieser vertrauenswürdig gewählten Quelle fragen.
2. App öffnen und **Dashboard, Weltkarte, Newsroom, Regierungsbrowser, Parteien und YouTube-Shortcuts** prüfen. Die RSS-Snapshot-Zeitangabe zeigt an, wann der Paketinhalt zuletzt gesammelt wurde, nicht die aktuelle Telefonzeit.
3. Bei Problemen Version, Gerätemodell, Bildschirmgröße und betroffenen Bereich notieren und in [GitHub-Issue #27](https://github.com/chekento/politicsfeed/issues/27) melden. Eine weitere Debug-APK kann einen anderen temporären Signaturschlüssel besitzen; falls das Update darüber scheitert, vor der Neuinstallation die alte Test-App deinstallieren (vorher gewollte Einstellungen sichern).

**Einschränkungen:** Keine native Feed-Synchronisierung, Push-Nachrichten, Widget-Integration oder Offline-Datenupdates. Die Debug-APK ist nur mit einem temporären Android-Debug-Zertifikat signiert; künftige offizielle Android-Versionen benötigen ein gesondertes dauerhaftes Release-Schlüsselpaar, Updatestrategie, aktuelle Datenschutzhinweise, Android-Gerätetest und Sicherheits-/Barrierefreiheitsaudit. **Es gibt hier keine Behauptung, dass die APK bereits auf einem realen Samsung getestet wurde.**

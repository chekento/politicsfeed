# Android 0.1.18 implementation update

## Separate Testinstallation 0.1.26 · 16.11.2026

Der lokale Buildweg ist inzwischen ausführbar und unabhängig von GitHub Actions. `bash scripts/build_android.sh -PpoliticsfeedPreview=true` baut nach Java-Validator-Tests eine APK mit Paketkennung `cloud.kosch.politicsfeed.preview`, Name „PoliticsFeed Test“ und Version `0.1.26-alpha-preview`. Sie kann neben der bisherigen Alpha installiert werden und übernimmt deren private Daten nicht automatisch. Der normale Build ohne diese Property bleibt unverändert. [Aktueller Build-/Prüfstand](../docs/RELEASE-PREP-2026-11-16.md).

The shared responsive app remains available offline. Build and snapshot synchronization details are in [DESIGN-IMPLEMENTATION](../docs/DESIGN-IMPLEMENTATION.md). Run `bash scripts/build_android.sh` with JDK 17, Gradle 8.10.2 and Android SDK 35. The build executes validator unit tests before `assembleDebug`.

In Settings, import a bounded, validated `news.json` through Android's document picker. An optional deployed public HTTPS endpoint can be compiled via `-PpoliticsfeedSnapshotUrl=https://HOST/path/news.json`; each fetch needs explicit confirmation. Private repositories have no assumed public endpoint. Failed downloads/imports preserve the last-good snapshot. The web and Android interfaces use the same presentation and data contract; feed source/catalogue differences can limit approximate parity.

No background sync, remote WebView scripts or JS bridge. INTERNET supports only the explicit native fetch. Location remains optional coarse permission after a user gesture. Samsung hardware validation remains open.

Android 15+ uses explicit system-bar and display-cutout insets around the shared WebView, following the [SDK 35 edge-to-edge guidance](https://developer.android.com/develop/ui/views/layout/edge-to-edge). Real Samsung device validation remains open.

## Release files

[0.1.18 Alpha release](https://github.com/chekento/politicsfeed/releases/tag/v0.1.18-alpha) includes the signed debug APK, importable `PoliticsFeed-news-snapshot.json`, SHA256SUMS, release manifest and asset manifest. JSON import is available under Settings → Android news synchronization. Invalid input preserves the known-good snapshot.

The debug signing identity is cached when available. This is not permanent production signing; an older installed debug version can have a different certificate. No real-device installation is claimed by CI.

## Preference files in 0.1.17

Settings → Import / Export uses Android system document pickers. Versioned JSON is limited to 64 KB; replacement requires a preview confirmation. Existing device storage consent remains unchanged and no GPS coordinates are exported. [Format and privacy](../docs/PROFILES.md). Physical Samsung/provider checks remain required.

## Signing baseline correction

The published 0.1.16 and 0.1.17 APK certificates differ. Their CI jobs wrote keys under `~/.config/.android` while the old cache covered `~/.android`; no keys were saved. Version 0.1.18 starts a new alpha signing baseline. Cache v2 includes both locations, and future main builds must match the published 0.1.18 APK certificate before publication. If a key expires from cache, publishing stops until that same key is restored. Caching is not permanent production signing. Existing 0.1.16/17 installations can reject direct updates; no app or preferences are automatically deleted.


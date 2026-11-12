# Android 0.1.17 implementation update

The shared responsive app remains available offline. Build and snapshot synchronization details are in [DESIGN-IMPLEMENTATION](../docs/DESIGN-IMPLEMENTATION.md). Run `bash scripts/build_android.sh` with JDK 17, Gradle 8.10.2 and Android SDK 35. The build executes validator unit tests before `assembleDebug`.

In Settings, import a bounded, validated `news.json` through Android's document picker. An optional deployed public HTTPS endpoint can be compiled via `-PpoliticsfeedSnapshotUrl=https://HOST/path/news.json`; each fetch needs explicit confirmation. Private repositories have no assumed public endpoint. Failed downloads/imports preserve the last-good snapshot. The web and Android interfaces use the same presentation and data contract; feed source/catalogue differences can limit approximate parity.

No background sync, remote WebView scripts or JS bridge. INTERNET supports only the explicit native fetch. Location remains optional coarse permission after a user gesture. Samsung hardware validation remains open.

Android 15+ uses explicit system-bar and display-cutout insets around the shared WebView, following the [SDK 35 edge-to-edge guidance](https://developer.android.com/develop/ui/views/layout/edge-to-edge). Real Samsung device validation remains open.

## Release files

[0.1.16 Alpha release](https://github.com/chekento/politicsfeed/releases/tag/v0.1.16-alpha) includes the signed debug APK, importable `PoliticsFeed-news-snapshot.json`, SHA256SUMS, release manifest and asset manifest. JSON import is available under Settings → Android news synchronization. Invalid input preserves the known-good snapshot.

The debug signing identity is cached when available. This is not permanent production signing; an older installed debug version can have a different certificate. No real-device installation is claimed by CI.

## Preference files in 0.1.17

Settings → Import / Export uses Android system document pickers. Versioned JSON is limited to 64 KB; replacement requires a preview confirmation. Existing device storage consent remains unchanged and no GPS coordinates are exported. [Format and privacy](../docs/PROFILES.md). Physical Samsung/provider checks remain required.

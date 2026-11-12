# PoliticsFeed 0.1.18-alpha · Android test build

Shared responsive navy/teal UI, four-card dashboard, five-tab navigation and compact page headings. Country focus starts worldwide; all regional views require manual selection. There is no special Germany/hyperlocal menu item or assumed residence.

News snapshots can be imported from a JSON file via Android's picker. Valid imports atomically replace a private last-good cache. Optional single-fetch HTTPS synchronization requires an explicitly configured deployed endpoint and user confirmation. The default private-repository build has no public endpoint and offers file import. It does not fetch in the background or transmit location/preferences.

On Android 15 and newer, system-bar and display-cutout insets protect the header and bottom navigation from overlap.

Approximate coarse location is requested only after an explicit user gesture and Android permission. Manual location selection remains available. External sources open in the system browser. No JS bridge or remote WebView scripts.

The build includes nine Android snapshot validator tests, strict typed fields, a source/APK provenance manifest, published checksums and excludes documentation screenshots. Alpha debug signing is cached when available, but previous debug certificates may differ. The build includes Android snapshot validator tests and a deterministic SHA-256 asset manifest. Full screenshot parity, worldwide government/party coverage, real Samsung device testing and release signing remain open. This is an engineering alpha, not a stable public release.

This increment adds compact party/government/source directories, source search/status filters and chronology filters. Personal preferences can be exported using Android's create-document picker and imported using the open-document picker. Import is previewed and requires confirmation in the app; settings files never grant storage/location consent or carry GPS coordinates. The JSON format is versioned and limited to 64 KB. Native document-provider operation still requires physical-device validation.

Signing correction: 0.1.16 and 0.1.17 keys were not retained because the SDK used a different directory from the cache. 0.1.18 establishes a fresh alpha signing baseline, retains both SDK key locations and prevents future main publication after signer drift. An existing 0.1.16/17 installation may reject an in-place update. Nothing is uninstalled or erased automatically; durable production signing and Samsung installation review remain open.

# PoliticsFeed 0.1.16-alpha · Android test build

Shared responsive navy/teal UI, four-card dashboard, five-tab navigation and compact page headings. Country focus starts worldwide; all regional views require manual selection. There is no special Germany/hyperlocal menu item or assumed residence.

News snapshots can be imported from a JSON file via Android's picker. Valid imports atomically replace a private last-good cache. Optional single-fetch HTTPS synchronization requires an explicitly configured deployed endpoint and user confirmation. The default private-repository build has no public endpoint and offers file import. It does not fetch in the background or transmit location/preferences.

On Android 15 and newer, system-bar and display-cutout insets protect the header and bottom navigation from overlap.

Approximate coarse location is requested only after an explicit user gesture and Android permission. Manual location selection remains available. External sources open in the system browser. No JS bridge or remote WebView scripts.

The build includes nine Android snapshot validator tests, strict typed fields, a source/APK provenance manifest, published checksums and excludes documentation screenshots. Alpha debug signing is cached when available, but previous debug certificates may differ. The build includes Android snapshot validator tests and a deterministic SHA-256 asset manifest. Full screenshot parity, worldwide government/party coverage, real Samsung device testing and release signing remain open. This is an engineering alpha, not a stable public release.

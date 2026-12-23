# PoliticsFeed Lab · Testkanal ab 0.1.27

Die neue Testauslieferung verwendet `cloud.kosch.politicsfeed.lab` und die sichtbare Bezeichnung **PoliticsFeed Lab**. Sie installiert parallel zur regulären Alpha und zur früheren Preview. Deren Signaturdateien sind in der aktuellen Arbeitsumgebung nicht vorhanden; es wird deshalb kein direkt installierbares Update dieser vorhandenen Kennungen behauptet. Keine automatische Deinstallation oder Datenlöschung. Die vorhandene Einstellungsdatei kann bewusst exportiert und in Lab übernommen werden.

## Bauen und Identität behalten

`python3 scripts/package_android_assets.py && gradle :android:assembleRelease -PpoliticsfeedLab=true` baut Version `0.1.55-lab` mit VersionCode 55. Der frühere Preview-Schalter bleibt separat kompatibel. Beide Testschalter gemeinsam werden abgewiesen.

Ein Lab-Build benötigt ausdrücklich `POLITICSFEED_LAB_KEYSTORE` (absoluter Dateipfad) und `POLITICSFEED_LAB_STORE_PASSWORD` mit dem gesicherten Testschlüssel, Alias `politicsfeed-lab`. Fehlt der Schlüssel, bricht der Build ab, statt eine andere Identität zu erzeugen. Keine Kennwörter oder Schlüssel in Git speichern. Der Testschlüssel ist ausschließlich für den Lab-Kanal vorgesehen.

Die private Wiederherstellungskopie heißt **PoliticsFeed-Lab-Testsignierung-2026-11-16.zip**. Für spätere Builds diese Kopie wiederherstellen, den darin referenzierten lokalen Dateipfad anpassen und die Werte ausschließlich als Umgebungsvariablen an den Build übergeben. Weder Archiv noch dessen Konfiguration veröffentlichen oder in das Repository aufnehmen. Diese Sicherung ist keine Produktionssignatur.

## Auslieferung prüfen

```sh
python scripts/release_manifest.py --apk dist/PoliticsFeed-0.1.55-lab.apk --commit EXACT_SOURCE_SHA --variant lab --aapt /path/to/sdk/build-tools/35.0.0/aapt --output dist/RELEASE-MANIFEST-LAB.json
```

Der Prüfer vergleicht die tatsächlich im APK enthaltene Paketkennung, Version und Versionsnummer mit dem gewählten Testkanal und kontrolliert alle eingebetteten Datei-Hashes. Zusätzlich `apksigner verify --verbose --print-certs` verwenden. Keine Dokumentations-Screenshots im APK. Bei jedem Lab-Update muss dieselbe gesicherte Signatur verwendet werden.

Lab 0.1.55 enthält den [Deutschlandatlas](DE-ATLAS.md) und den [Newsroom](NEWSROOM-RELEASE-DESK.md). Die Java-Klassen und Android-Ressourcen wurden mit Gradle und SDK 35 neu gebaut. Für die Lab-APK werden die geprüften Webdateien ergänzt und das Paket mit dem bisherigen Testzertifikat signiert. Noch offen sind die Installation auf einem physischen Android-Gerät und ein vollständiger Screenreader-Test. Die öffentliche Stimmabgabe benötigt einen produktiven Feedback-Dienst. [Änderungen](../CHANGELOG.md) · [Prüfpunkte für den Betrieb](COMPLIANCE.md)

# PoliticsFeed Lab · Testkanal ab 0.1.27

Die neue Testauslieferung verwendet `cloud.kosch.politicsfeed.lab` und die sichtbare Bezeichnung **PoliticsFeed Lab**. Sie installiert parallel zur regulären Alpha und zur früheren Preview. Deren Signaturdateien sind in der aktuellen Arbeitsumgebung nicht vorhanden; es wird deshalb kein direkt installierbares Update dieser vorhandenen Kennungen behauptet. Keine automatische Deinstallation oder Datenlöschung. Die vorhandene Einstellungsdatei kann bewusst exportiert und in Lab übernommen werden.

## Bauen und Identität behalten

`bash scripts/build_android.sh -PpoliticsfeedLab=true` baut aktuell Version `0.1.38-lab`, VersionCode 38. Der reguläre Alpha-Build bleibt bei 0.1.26-alpha/26; der frühere Preview-Schalter bleibt separat kompatibel. Beide Testschalter gemeinsam werden abgewiesen.

Ein Lab-Build benötigt ausdrücklich `POLITICSFEED_LAB_KEYSTORE` (absoluter Dateipfad) und `POLITICSFEED_LAB_STORE_PASSWORD` mit dem gesicherten Testschlüssel, Alias `politicsfeed-lab`. Fehlt der Schlüssel, bricht der Build ab, statt eine andere Identität zu erzeugen. Keine Kennwörter oder Schlüssel in Git speichern. Der Testschlüssel ist ausschließlich für den Lab-Kanal vorgesehen.

Die private Wiederherstellungskopie heißt **PoliticsFeed-Lab-Testsignierung-2026-11-16.zip**. Für spätere Builds diese Kopie wiederherstellen, den darin referenzierten lokalen Dateipfad anpassen und die Werte ausschließlich als Umgebungsvariablen an den Build übergeben. Weder Archiv noch dessen Konfiguration veröffentlichen oder in das Repository aufnehmen. Diese Sicherung ist keine Produktionssignatur.

## Auslieferung prüfen

```sh
python scripts/release_manifest.py --apk dist/PoliticsFeed-0.1.38-lab-debug.apk --commit EXACT_SOURCE_SHA --variant lab --aapt /path/to/sdk/build-tools/34.0.0/aapt --output dist/RELEASE-MANIFEST-LAB.json
```

Der Prüfer vergleicht die tatsächlich im APK enthaltene Paketkennung, Version und Versionsnummer mit dem gewählten Testkanal und kontrolliert alle eingebetteten Datei-Hashes. Zusätzlich `apksigner verify --verbose --print-certs` verwenden. Keine Dokumentations-Screenshots im APK. Bei jedem Lab-Update muss dieselbe gesicherte Signatur verwendet werden.

Der neue Build enthält das deutschlandweite Verzeichnis, 1.672 quellengebundene Namen in 149 Ländern, datierte IPU-Parlamentswahlen in 193 Ländern, 80 Regierungsquellenländer, Bearbeitung persönlicher Quellenlinks, optionale Vordergrund-Abos und Titelcache. Unter International stehen 20 Institutionsprofile, elf Ereignisse, 49 Pressemitteilungen und zehn Europawahlen bereit. Der Nachrichtenabruf vom 23.11.2026 erreichte 60 von 61 Feeds. Für die finnische Regierung sind 20 ältere Titel im Cache gekennzeichnet. Kein standardmäßiger Produktiv-Snapshot-Endpunkt und keine produktive Google-Übersetzung. Physische Samsung- und vollständige Screenreader-Abnahme bleiben offen. Der genaue Fortschrittsumfang steht in [PROGRESS-DETAIL.md](PROGRESS-DETAIL.md).

# PoliticsFeed 0.1.24 · Bedienung und Leistung

Messung: `tests/usability_ui.py`, Chromium auf GitHub Ubuntu 24.04, 4× CPU-Drosselung, 1.097 Schlagzeilen. Gemessen wird der synchrone Aufruf von `changeView('news')` bis zur Rückkehr; vollständige Bildausgabe, LCP, Scroll-FPS, App-Kaltstart und Samsung-Hardwareleistung sind damit nicht gemessen.

| Breite | Vor Themenoptimierung | Nach Themenoptimierung |
| --- | ---: | ---: |
| 360 px | 17.146,2 ms | 1.175,4 ms |
| 390 px | 17.036,8 ms | 1.729,2 ms |
| 834 px | 16.977,7 ms | 1.148,3 ms |
| 1440 px | 17.132,6 ms | 1.162,1 ms |

Vergleichsläufe: [vorher](https://github.com/chekento/politicsfeed/actions/runs/43602558285) · [nachher](https://github.com/chekento/politicsfeed/actions/runs/43603184515). Es sind einzelne Runner-Beobachtungen, keine statistische Verteilung oder hardwareunabhängige Zusage. Vorher/nachher unterscheiden sich in der Themenberechnung und geringfügiger Testprotokollierung.

Die Themenberechnung normalisiert Regeln einmal und nutzt einen WeakMap-Zwischenspeicher pro Artikelobjekt und Titel. Neue Titel erhalten neue Ergebnisse; Rückgabearrays bleiben unabhängig. Der Vergleich aller 1.097 Schlagzeilen ergab identische Klassifikationen. Ein separater lokaler Node-Lauf über sechs Durchläufe benötigte zunächst rund 2,4 s gegenüber 21 ms nach der Änderung; diese Teilmessung ist keine Beschleunigung der gesamten App.

Zusätzliche Browserprüfungen bestätigen bei 360/390/834/1440 px: bestehende Meldungsknoten und offene Details bleiben beim Nachladen erhalten, Fokus und Leseposition stimmen, Länderfilter invalidieren die Auswahl, Zoom/Pan/Reset arbeiten ohne horizontalen Seitenüberlauf und ohne Browserfehler.

Die erste Prüfung fand einen Scrollsprung durch geschätzte Offscreen-Höhen. Diese Darstellung wurde entfernt; neue Meldungen werden in einem Fragment angehängt und die Leseposition bleibt erhalten. Physische Samsung- und Screenreader-Abnahme bleiben offen.

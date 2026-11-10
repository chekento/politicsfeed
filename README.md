# PoliticsFeed — Global Political Intelligence

**Version:** 0.1.0-alpha · source-first prototype · 10 November 2026

A privacy-first political news and research PWA with a Germany-deep focus. The initial build has no analytics, cookies, advertisements, login, political profiling or AI-generated news. Source metadata is attributed and always links to original publishers.

> **Release gate:** This is an engineering preview, not a legal certification or an officially published election-data service. Public launch requires an operator-specific imprint, verified privacy disclosures, editorial responsibility and source-rights review. See `docs/COMPLIANCE.md`.

## Development

Run `python3 -m http.server 8000` and open `http://localhost:8000`. No package install or third-party SDK needed. News are refreshed by `python3 scripts/refresh.py` using curated public RSS/Atom endpoints (no news APIs) and written to `data/news.json`. GitHub Actions provides scheduled refresh where enabled.

Detailed setup, architecture, source list and limitations are in the repository files. Do not mistake previews or scheduled snapshots for live vote counts. All elections require official result source, level, and timestamp.

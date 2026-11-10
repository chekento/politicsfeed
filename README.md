# PoliticsFeed — Global Political Intelligence

**v0.1.0-alpha | 10 November 2026 | PRIVATE engineering preview**

A source-first, no-news-API political news PWA with a 195-state country selector and a Germany-deep regional navigator. It distinguishes fetched headlines from search shortcuts and from official election data. This release includes **no election result ingestion, no AI text generation, no analytics, and no political profiling**.

## Run locally

1. \`python3 scripts/refresh.py\` to attempt collecting headlines from a curated list of public RSS/Atom feeds.
2. \`python3 -m http.server 8000\`; open \`http://localhost:8000\`.
3. \`python3 -m unittest discover -s tests -v\` to run the ingestion tests.

The static PWA reads \`data/news.json\` and never makes client requests to news publishers. Research search links open an external search engine **only on explicit user click**. Scheduled refreshing is defined in \`.github/workflows/refresh.yml\`, but is not guaranteed to run until Actions is enabled.

## Security, ethics and release gate

No external JavaScript, cookies, trackers, remote fonts, embedded ads, accounts or political-opinion inference. All linked headlines stay with source attribution and original URLs. Date and fetch status are visible. No headlines or election numbers are fabricated.

**IMPORTANT**: The v0.1.0-alpha repository build is not a legally certified public release. Before public launch, supply a complete §5 DDG / §18 MStV imprint if applicable, controller-specific GDPR disclosures, review each source's terms and syndication rights, confirm hosting and processing details, and complete an editorial/legal review. See \`docs/COMPLIANCE.md\`. Do not mistake RSS headlines for verified facts or research shortcuts for ingested coverage.

## Status

| Capability | v0.1.0-alpha |
|---|---|
| 195 states (193 UN members + Holy See and Palestine) | Country picker |
| Germany -> Bundesland -> Kreis -> municipality | Schleswig-Holstein / Stormarn / Ahrensburg pilot navigator |
| Newsroom with search, country and source filters | Implemented for curated feed snapshot |
| Live research | Explicit external keyword search, not hidden crawler |
| Source controls | Client-side hide/show, no central user profile |
| Parties | Local research watchlist only; no invented register |
| Elections / live results | Official source directory only, NOT real-time results |
| Public deployment | Not configured; repository stays private |

This is a substantial initial scaffold, not the completed global coverage goal.
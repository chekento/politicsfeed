# Changelog

## v0.1.1-alpha — 2026-11-10

**Private engineering build; no public app hosting, official election results or legal launch clearance.**

### Added · geography
- Two **actual interactive** self-hosted SVG map views: 177 simplified global Natural Earth geographic shapes and Germany's 16 Bundesländer. World selector still lists all 195 states; map polygon coverage is not a claim of 195 rendered countries.
- Local GeoJSON in data/geo; no Google/Mapbox/third-party maps SDK and no public OSM tile-server traffic. Visible attribution and disputed-border/generalization caution, keyboard-accessible selectable regions, optional approximate Ahrensburg marker.
- New map documentation, including geometry precision, licensing, disputed boundaries and the OSM tile usage policy.

### Added · analytics
- Responsive source-count **bar chart** built exclusively from actual fetched RSS metadata.
- Publication-date **column time series** based on timestamps actually present in the snapshot.
- Accessible tabular representation for source-count graphic; both charts explicitly distinguish headline counts from electoral results, polls or scientific estimates.

### Added · identity and loading
- Original turquoise/navy politics-themed vector icon SVG replaces the initial placeholder-like icon.
- Dedicated local orbital splash illustration and animated startup screen, SVG-only and responsive.
- Reduced-motion compatibility and no remote graphics/images/scripts.

### Added · transparency and engineering
- Docs: weighted estimated feature-progress percentages with scope and next TODOs (docs/STATUS.md).
- Automated complete Git commit-and-file audit trail generator and a dedicated push-triggered workflow (docs/COMMIT-LOG.md).
- Links to changelog, status and compliance in the app footer; updated v0.1.1 visual build identity.

### Changed
- World overview and Germany geography views now host actual geometric map figures, not just administrative link lists.
- Newsroom surfaces honest numeric diagrams directly alongside underlying text-based news data.
- Geometry is simplified; no official municipality/precinct map precision is asserted.

### Not yet implemented
- Election turnout, vote shares, live projections, party popularity charts or election heatmaps (no legitimate official data pipeline yet).
- Native Android adaptive icon PNG packaging; complete municipal layers, geocoding and local political-data adapters.
- Production hosting and operator-specific legal approval.

### Verification
- New CI checks must pass before treating this as a validated alpha build; browser/mobile visual audit remains pending.
- All individual feature changes, including small fixes and data commits, are traceable through Git history and the generated commit ledger.

---


## v0.1.0-alpha — 2026-11-10

**Private engineering release; not publicly deployed, no legal certificate.**

### Added
- Responsive, accessible, German-first PoliticsFeed dashboard / installable web manifest.
- Global catalogue of 195 unique ISO alpha-2 codes representing the 193 UN members plus Palestine and the Holy See.
- Newsroom with query filtering, country selector, official/media source distinction and explicit publisher attribution.
- 13 source registry entries, 12 initially enabled (one disabled duplicate). Curated official and public RSS/Atom sources; **no commercial news API provider**.
- Scheduled RSS/Atom collection as source-title + original publisher link only; no article-body or image copying.
- Source fetch success/failure status, source configuration controls, last-success and freshness indicators, filtered views.
- Schleswig-Holstein / Stormarn / Ahrensburg geographic pilot navigation with verified official reference links; explicit gaps where municipal data adapters remain absent.
- Party research watchlist and country focus list; storage only in transient browser memory unless the user explicitly opts in to local persistence.
- Election research entrypoint, linked official data resources and warning that the application is NOT displaying live election counts.
- Explicit external browser search initiated only by direct user action.
- GitHub Actions CI, syntax / JSON / 195-country validation and Python RSS parser tests.
- GDPR, EU AI Act, German DDG / MStV, copyright and GitHub-policy launch checklist.

### First ingestion observed
- On 2026-11-10 at 19:53 UTC, the initial GitHub Actions source refresh completed successfully in part, ingesting 195 headline records.
- 10 active source endpoints succeeded, 2 Schleswig-Holstein direct feeds failed (URLError), 1 catalog entry was disabled.
- These are **headline metadata records, not counted countries, parties, election results, independent sources or a measure of political coverage**.

### Known limitations
- No production hosting, public download, election results, actual party database, full Germany administrative-geography registry or live vote forecasts.
- National coverage beyond the initial curated feeds requires deliberate per-country source onboarding and rights review.
- Publisher terms/licensing and operator-specific legal obligations must be resolved before public release.
- Scheduled GitHub Actions refreshes are not hard real-time and may be delayed.
- The app includes no AI module; future AI use needs separate AI Act assessment.

### Next
See [Roadmap](docs/ROADMAP.md) and [Compliance gate](docs/COMPLIANCE.md).

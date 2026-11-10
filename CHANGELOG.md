# Changelog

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

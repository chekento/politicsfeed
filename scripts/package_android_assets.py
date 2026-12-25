#!/usr/bin/env python3
"""Package an immutable PoliticsFeed PWA snapshot into an Android WebView APK."""
import argparse
import shutil
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = ("index.html", "video.css", "headlines.css", "de-sources.css", "refresh.css", "brief.css", "europe.css", "press.css", "ux.css", "atlas.css", "styles.css", "design.css", "live-news.css", "extensions.css", "manifest.webmanifest", "CHANGELOG.md")
DIRS = ("assets", "config", "data", "docs", "locales")
REQUIRED = (
    "video.js", "video.css",
    "headlines.js", "headlines.css", "assets/translate-color.png", "assets/translate-white.png",
    "de-sources.js", "de-sources.css", "data/de-media.json",
    "refresh.js", "refresh.css", "brief.js", "brief.css",
    "europe.css", "press.css", "ux.css", "ux.js", "press.js", "europe.js",
    "atlas.css", "de-atlas.js", "data/de-profiles.json", "data/de-directory.json", "data/elections/de-states.json",
    "feedback.js",
    "config/feedback.json",
    "docs/FEEDBACK.md",
    "osm-map.js",
    "district-boundaries.js",
    "data/geo/germany-districts.geojson",
    "data/geo/germany-districts.meta.json",
    "feed-import.js",
    "user-feed.js",
    "feed-subscriptions.js",
    "extensions.css",
    "CHANGELOG.md",
    "index.html",
    "app.js",
    "setup.js",
    "governments.js",
    "legislatures.js",
    "data/legislatures.json",
    "news-filter.js",
    "live-news.js",
    "live-news-ui.js",
    "snapshot-sync.js",
    "release-desk.js",
    "desk-ui.js",
    "ui-strings.js",
    "translation.js",
    "live-news.css",
    "elections.js",
    "election-ui.js",
    "data/elections/btw2025.json",
    "data/elections/international.json",
    "data/elections/calendar.json",
    "election-archive.js",
    "election-calendar.js",
    "parliament-results.js",
    "election-history.js",
    "election-history-ui.js",
    "institution-ui.js",
    "institutions.js",
    "eu-series.js",
    "campaign.js",
    "data/elections/campaign.json",
    "data/elections/europe-series.json",
    "data/elections/institutions.json",
    "data/elections/european-parliament.json",
    "data/elections/parliaments.json",
    "live-catalog.js",
    "live-catalog-client.js",
    "data/news.json",
    "data/governments.json",
    "data/government-events.json",
    "data/cabinets.json",
    "data/cabinet-history.json",
    "data/coalitions.json",
    "data/party-history.json",
    "party-history.js",
    "data/party-registration.json",
    "party-registration.js",
    "data/geo/world-110m.geojson",
    "data/geo/world-details.geojson",
    "assets/icon.svg",
    "locales/manifest.json",
    "data/geo/germany-municipalities.meta.json",
) + tuple(f"data/geo/germany-municipalities/{state:02}.json" for state in range(1, 17))

def package(output: Path):
    output = output.resolve()
    if output == ROOT or output in ROOT.parents or (ROOT in output.parents and output != ROOT / "android/src/main/assets/politicsfeed"):
        raise ValueError("Refusing to overwrite project root or data directory")
    news = json.loads((ROOT / "data/news.json").read_text())
    feeds = json.loads((ROOT / "config/sources.json").read_text())["sources"]
    permitted = {f["id"] for f in feeds if not f.get("device_only") and
                 (f["country"] != "DE" or (f["id"] == "de-aw-votes" and f.get("rights_status") == "CC0"
                                            and f.get("format") == "aw-polls"))}
    for item in news["articles"]:
        if item["source_id"] not in permitted or (item["country"] == "DE" and item["source_id"] != "de-aw-votes"):
            raise ValueError("Unapproved source in Android news edition")
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)
    for name in FILES:
        shutil.copy2(ROOT / name, output / name)
    for js in ROOT.glob("*.js"):
        shutil.copy2(js, output / js.name)
    for directory in DIRS:
        ignore = (shutil.ignore_patterns("screenshots", "repository", "__pycache__") if directory == "docs"
                  else shutil.ignore_patterns("review") if directory == "locales"
                  else shutil.ignore_patterns("staging", "history") if directory == "data" else None)
        shutil.copytree(ROOT / directory, output / directory, ignore=ignore)
    for needed in REQUIRED:
        assert (output / needed).is_file(), f"Missing Android-embedded PWA resource: {needed}"
    manifest = {"schema": 1, "files": {str(p.relative_to(output)): hashlib.sha256(p.read_bytes()).hexdigest()
                for p in sorted(output.rglob("*")) if p.is_file()}}
    (output / "snapshot-manifest.json").write_text(json.dumps(manifest, sort_keys=True, indent=2) + "\n")
    print(f"Packaged {len(list(output.rglob('*')))} files/dirs to {output}")
    return output

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "android/src/main/assets/politicsfeed")
    args = parser.parse_args()
    package(args.output)





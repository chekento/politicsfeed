#!/usr/bin/env python3
"""Package an immutable PoliticsFeed PWA snapshot into an Android WebView APK."""
import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = ("index.html", "styles.css", "design.css", "manifest.webmanifest")
DIRS = ("assets", "config", "data", "docs")
REQUIRED = (
    "index.html",
    "app.js",
    "setup.js",
    "governments.js",
    "news-filter.js",
    "data/news.json",
    "data/governments.json",
    "data/government-events.json",
    "data/geo/world-110m.geojson",
    "assets/icon.svg",
)

def package(output: Path):
    output = output.resolve()
    if output == ROOT or ROOT in output.parents and output == ROOT / "data":
        raise ValueError("Refusing to overwrite project root or data directory")
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)
    for name in FILES:
        shutil.copy2(ROOT / name, output / name)
    for js in ROOT.glob("*.js"):
        shutil.copy2(js, output / js.name)
    for directory in DIRS:
        shutil.copytree(ROOT / directory, output / directory)
    for needed in REQUIRED:
        assert (output / needed).is_file(), f"Missing Android-embedded PWA resource: {needed}"
    print(f"Packaged {len(list(output.rglob('*')))} files/dirs to {output}")
    return output

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT / "android/src/main/assets/politicsfeed")
    args = parser.parse_args()
    package(args.output)


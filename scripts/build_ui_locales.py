#!/usr/bin/env python3
"""Explicit, billable Google Cloud Translation v3 offline UI localization.

Requires a dedicated backend/build identity with ADC and Cloud Translation access.
Never run automatically in CI or an APK. Outputs UNREVIEWED packs to
locales/review/; a human must verify and publish each locale deliberately.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from services.google_translation import (  # noqa: E402
    get_supported_languages, translate_owned_ui_bundle, TranslationDenied
)

LANGUAGES = ROOT / "locales"


def source_strings() -> dict[str, str]:
    source = json.loads((LANGUAGES / "source.de.json").read_text(encoding="utf-8"))
    if source.get("schema") != 1 or source.get("locale") != "de":
        raise ValueError("Invalid canonical German UI source")
    strings = source.get("strings")
    if not isinstance(strings, dict) or not strings:
        raise ValueError("Missing canonical app-owned UI strings")
    return strings


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--language", help="Exact Google Cloud target code, e.g. it or pt-BR")
    parser.add_argument("--list", action="store_true", help="Discover current provider target languages")
    parser.add_argument("--authorize-billable", action="store_true",
                        help="Explicit confirmation of paid Google UI translation")
    args = parser.parse_args()
    if not args.list and not args.language:
        parser.error("Specify --list or --language")
    if args.language and not args.authorize_billable:
        parser.error("--language requires --authorize-billable (paid API)")
    languages = get_supported_languages()
    if args.list:
        for entry in languages:
            print(entry["languageCode"] + "\t" + entry["displayName"])
    if args.language:
        # No third-party titles, user data, RSS content or source documents.
        pack = translate_owned_ui_bundle(source_strings(), args.language, languages)
        destination = LANGUAGES / "review" / (args.language + ".json")
        destination.parent.mkdir(parents=True, exist_ok=True)
        tmp = destination.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(pack, ensure_ascii=False, indent=2) + "\n",
                       encoding="utf-8")
        tmp.replace(destination)
        print(f"STAGING ONLY (reviewed=false): {destination.relative_to(ROOT)}")
        print("Check terminology, typography, RTL, accents and screen-reader labels.")
        print("Only after editorial sign-off: change reviewed=true, place in")
        print("locales/<locale>.json, and explicitly add to locales/manifest.json.")


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, TranslationDenied, ValueError) as exc:
        print(f"Localization blocked: {exc}", file=sys.stderr)
        raise SystemExit(2) from None

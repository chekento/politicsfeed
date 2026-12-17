#!/usr/bin/env python3
"""Run existing PoliticsFeed checks without GitHub Actions or provider calls.

Core checks need Python 3.12+ and Node 22+. --browser additionally needs
Playwright and an installed Chromium; --android needs the documented SDK,
Gradle and JDK toolchain. Nothing is installed, deployed or published here.
"""
import argparse
import datetime as dt
import json
from pathlib import Path
import shutil
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
BROWSER_SUITES = (
    "feedback", "design", "usability", "search", "i18n", "snapshot", "theme",
    "election", "smoke", "interaction_audit", "live_search", "regions", "governments", "source_edit", "extensions", "party_catalog", "user_feed", "feed_subscriptions", "live_catalog", "district_map", "de_atlas", "parliament", "institutions",
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", action="store_true", help="Run all configured browser suites")
    parser.add_argument("--android", action="store_true", help="Run validator tests and assembleDebug; no release")
    parser.add_argument("--output", type=Path, default=ROOT / "artifacts/local-qa.json")
    args = parser.parse_args()
    rows = []

    def run(name, command, tier="core"):
        print(f"[{tier}] {name}", flush=True)
        started = time.monotonic()
        try:
            result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True,
                                    timeout=1800 if tier == "android" else 600)
            status, output = ("passed" if result.returncode == 0 else "failed"), result.stdout + result.stderr
        except (OSError, subprocess.TimeoutExpired) as exc:
            status, output = "blocked", str(exc)
        rows.append({"name": name, "tier": tier, "status": status,
                     "seconds": round(time.monotonic() - started, 3), "output": output[-20000:]})
        if status != "passed":
            print(output[-5000:], flush=True)
        return status == "passed"

    node = shutil.which("node")
    if node:
        for path in sorted(ROOT.glob("*.js")):
            run("JavaScript syntax: " + path.name, [node, "--check", str(path)])
        for path in sorted((ROOT / "tests").glob("test_*.cjs")):
            run(path.name, [node, str(path)])
        run("Government source plan", [node, "scripts/government_source_plan.cjs", "--check"])
    else:
        rows.append({"name": "Node runtime", "tier": "core", "status": "blocked", "output": "Node 22+ is required"})

    for name, command in (
        ("Offline UI catalogs", ["scripts/build_ui_catalog.py", "--check"]),
        ("Detailed progress rubric", ["scripts/progress_report.py", "--check"]),
        ("Party catalog", ["scripts/party_catalog.py", "validate"]),
        ("Wikipedia registry structure", ["scripts/wiki_link_audit.py", "--validate"]),
        # Discovery also executes the existing packaging and release-guard modules.
        ("Python suites and Android asset packaging", ["-m", "unittest", "discover", "-s", "tests"]),
        ("Local app resources", ["scripts/verify_app_assets.py"]),
    ):
        run(name, [sys.executable, *command])

    for path in sorted((ROOT / "config").rglob("*.json")) + sorted((ROOT / "data").rglob("*.json")):
        try:
            json.loads(path.read_text(encoding="utf-8"))
        except (ValueError, OSError) as exc:
            rows.append({"name": str(path.relative_to(ROOT)), "tier": "core", "status": "failed", "output": str(exc)})

    if args.browser:
        for suite in BROWSER_SUITES:
            if not run(suite + " browser suite", [sys.executable, "tests/" + suite + "_ui.py"], "browser"):
                # A failed launch or suite is not a successful browser acceptance.
                break
    if args.android:
        run("Android validators and APK build", ["bash", "scripts/build_android.sh"], "android")

    failed = any(row["status"] != "passed" for row in rows)
    report = {
        "checked_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "requested_checks_passed": not failed,
        "browser_requested": args.browser,
        "android_build_requested": args.android,
        "scope": "Local requested checks only; no physical-device acceptance, reference-image sign-off, production-service availability, release signing or publication.",
        "checks": rows,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{sum(r['status'] == 'passed' for r in rows)}/{len(rows)} requested checks passed; report: {args.output}")
    if not args.browser:
        print("Browser suites NOT RUN (add --browser when Chromium/Playwright are available).")
    if not args.android:
        print("Android compilation NOT RUN (add --android with the documented build toolchain).")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())

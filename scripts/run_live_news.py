#!/usr/bin/env python3
"""Collect approved RSS sources and publish one versioned news package."""
import argparse
from datetime import datetime, timezone
import fcntl
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from refresh import CONFIG, ROOT, collect, now, refresh_snapshot


def approved_sources():
    publication = json.loads((ROOT / "config/live-news-publication.json").read_text())
    wanted = publication.get("source_ids")
    if publication.get("schema") != 1 or not isinstance(wanted, list) or not wanted or len(wanted) != len(set(wanted)):
        raise ValueError("Invalid news publication list")
    by_id = {source["id"]: source for source in json.loads(CONFIG.read_text())["sources"]}
    sources = []
    for identifier in wanted:
        source = by_id.get(identifier)
        if not source or not source.get("enabled") or not all(
            source.get(field) for field in ("evidence", "licence_url", "attribution_name", "rights_status")
        ):
            raise ValueError(f"Publication source needs review: {identifier}")
        sources.append(source)
    return sources


def run(public, state, collector=collect):
    public, state = public.resolve(), state.resolve()
    if public.is_relative_to(state) or state.is_relative_to(public):
        raise ValueError("Public and private state directories must be separate")
    state.mkdir(mode=0o750, parents=True, exist_ok=True)
    with (state / "refresh.lock").open("a", encoding="utf-8") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return {"status": "busy"}

        report = {"started_at": now(), "status": "failed"}
        try:
            snapshot = state / "snapshot.json"
            result = refresh_snapshot(approved_sources(), snapshot, state / "source-health.json",
                                      state / "news-history.json", collector)
            report["collection"] = result["summary"]
            report["checked_at"] = result["checked_at"]
            if not result["summary"]["fresh_articles"]:
                raise ValueError("No newly collected headlines. Previous publication retained.")
            issued = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
            subprocess.run(["node", str(ROOT / "scripts/publish_live_catalogs.cjs"), str(public), issued,
                            "news", "--news-snapshot", str(snapshot)], check=True, timeout=30)
            report["status"] = "published"
        except (OSError, ValueError, subprocess.SubprocessError) as error:
            report["error"] = str(error)
        finally:
            report["finished_at"] = now()
            with tempfile.TemporaryDirectory(dir=state) as staging:
                file = Path(staging) / "last-run.json"
                file.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
                file.chmod(0o640)
                file.replace(state / "last-run.json")
        return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True, help="Static HTTPS document directory")
    parser.add_argument("--state-dir", type=Path, required=True, help="Private state and health data")
    args = parser.parse_args()
    try:
        report = run(args.output, args.state_dir)
        print(json.dumps(report, ensure_ascii=False))
        return int(report["status"] == "failed")
    except (OSError, ValueError) as error:
        print(str(error), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

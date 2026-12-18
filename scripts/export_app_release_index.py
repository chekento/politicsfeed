#!/usr/bin/env python3
"""Export published release metadata; run server-side with read-only GitHub access."""
import argparse
import datetime as dt
import json
import os
import re
from pathlib import Path
import tempfile
from urllib.request import HTTPRedirectHandler, Request, build_opener

API = "https://api.github.com/repos/chekento/politicsfeed/releases?per_page=100"
LIMIT = 2_000_000

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def reduce_releases(rows, now):
    if not isinstance(rows, list) or len(rows) > 100:
        raise ValueError("Invalid GitHub releases response")
    public_fields = []
    for row in rows:
        if not isinstance(row, dict) or row.get("draft") is not False:
            continue
        tag, pre, published = (row.get(k) for k in ("tag_name", "prerelease", "published_at"))
        if not isinstance(tag, str) or not 1 <= len(tag) <= 64 or not isinstance(pre, bool) or not isinstance(published, str):
            continue
        try:
            when = dt.datetime.fromisoformat(published.replace("Z", "+00:00"))
        except ValueError:
            continue
        if not when.tzinfo or when > now:
            continue
        assets = []
        if not isinstance(row.get("assets"), list):
            continue
        base = "PoliticsFeed-" + tag.removeprefix("v")
        for a in row["assets"]:
            if not isinstance(a, dict) or a.get("state") != "uploaded" or type(a.get("size")) is not int or a["size"] < 1:
                continue
            if a.get("name") not in (base + ".apk", base + "-debug.apk"):
                continue
            item = {k:a[k] for k in ("name", "state", "size")}
            if re.fullmatch("sha256:[a-f0-9]{64}", str(a.get("digest"))):
                item["digest"] = a["digest"]
            assets.append(item)
        if assets:
            public_fields.append({"tag_name": tag, "prerelease": pre, "draft": False, "published_at": published, "assets": assets})
    return {"schema": 1, "generated_at": now.isoformat(), "releases": public_fields}

def fetch_release_rows(token):
    headers = {"Accept":"application/vnd.github+json","User-Agent":"PoliticsFeed-Release-Index"}
    if token:
        headers["Authorization"] = "Bearer " + token
    with build_opener(NoRedirect()).open(Request(API, headers=headers), timeout=12) as res:
        data = res.read(LIMIT+1)
    if len(data) > LIMIT:
        raise ValueError("GitHub release response too large")
    return json.loads(data)

def write_index(path, payload):
    if not payload["releases"]:
        raise ValueError("No published releases returned; the previous index was not changed")
    path.parent.mkdir(parents=True, exist_ok=True)
    name = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as tmp:
            name = tmp.name
            json.dump(payload,tmp,ensure_ascii=False,separators=(",",":"))
            tmp.write("\n")
        os.chmod(name,0o644)
        os.replace(name,path)
    finally:
        if name is not None and os.path.exists(name):
            os.unlink(name)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Destination data/app-releases.json in the served web directory")
    args = parser.parse_args()
    rows = fetch_release_rows(os.environ.get("GITHUB_TOKEN"))
    write_index(args.output, reduce_releases(rows, dt.datetime.now(dt.timezone.utc)))

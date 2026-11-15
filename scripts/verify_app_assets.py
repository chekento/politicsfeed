#!/usr/bin/env python3
"""Check local app dependencies without fetching external services."""
import json
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
references = []


def local_reference(source, value):
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path:
        return
    target = (source.parent / unquote(url.path)).resolve()
    if not target.is_relative_to(ROOT) or not target.is_file():
        raise ValueError(f"Missing/invalid local app resource: {source.relative_to(ROOT)} -> {value}")
    references.append(str(target.relative_to(ROOT)))


class AppHTML(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("script", "img") and attrs.get("src"):
            local_reference(ROOT / "index.html", attrs["src"])
        if tag == "link" and attrs.get("href"):
            local_reference(ROOT / "index.html", attrs["href"])


AppHTML().feed((ROOT / "index.html").read_text())
for stylesheet in ROOT.glob("*.css"):
    for match in re.finditer(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)", stylesheet.read_text()):
        local_reference(stylesheet, match[1].strip())
for source in ROOT.glob("*.js"):
    # Literal same-origin data loads. Dynamic locale packs have their own validation.
    for match in re.finditer(r"\bfetch\(\s*['\"]((?:data|config|locales)/[^'\"]+)['\"]", source.read_text()):
        local_reference(source, match[1])
manifest = json.loads((ROOT / "manifest.webmanifest").read_text())
for icon in manifest.get("icons", []):
    local_reference(ROOT / "manifest.webmanifest", icon["src"])
print(f"Local app asset audit passed: {len(references)} references / {len(set(references))} files, no network calls")

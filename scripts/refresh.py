#!/usr/bin/env python3
"""Source-first RSS/Atom collector. No news API, article-body scraping, or AI generation."""
import datetime as dt
import email.utils
import hashlib
import json
import pathlib
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[1]
CONFIG = ROOT / "config" / "sources.json"
OUTPUT = ROOT / "data" / "news.json"
LIMIT_BYTES = 1_500_000
MAX_PER_SOURCE = 22
USER_AGENT = "PoliticsFeed/0.1 (+https://github.com/chekento/politicsfeed; RSS metadata only)"


def text(node, name):
    found = node.find(name)
    return "" if found is None else "".join(found.itertext()).strip()


def date_iso(value):
    if not value:
        return None
    try:
        d = email.utils.parsedate_to_datetime(value)
        if d:
            return d.astimezone(dt.timezone.utc).isoformat().replace("+00:00", "Z")
    except (TypeError, ValueError, IndexError):
        pass
    try:
        return dt.datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(dt.timezone.utc).isoformat().replace("+00:00", "Z")
    except ValueError:
        return None


def parse_feed(xml_bytes):
    """RSS and Atom; metadata-only. No HTML from descriptions or article bodies."""
    root = ET.fromstring(xml_bytes)
    atom = "{http://www.w3.org/2005/Atom}"
    items = root.findall(".//item")
    if items:
        for item in items:
            yield {"title": text(item, "title"), "link": text(item, "link"), "published_at": date_iso(text(item, "pubDate") or text(item, "{http://purl.org/dc/elements/1.1/}date"))}
    else:
        for item in root.findall(".//" + atom + "entry"):
            link = ""
            for a in item.findall(atom + "link"):
                if a.attrib.get("rel", "alternate") == "alternate" and a.attrib.get("href"):
                    link = a.attrib["href"]
                    break
            yield {"title": text(item, atom + "title"), "link": link, "published_at": date_iso(text(item, atom + "published") or text(item, atom + "updated"))}


def allowed_link(link, site):
    try:
        p = urllib.parse.urlsplit(link)
        return p.scheme == "https" and not p.username and not p.password and bool(p.hostname) and (p.hostname == site or p.hostname.endswith("." + site))
    except ValueError:
        return False


def collect(sources, opener=urllib.request.urlopen):
    articles, statuses, errors, seen = [], [], [], set()
    for source in sources:
        if not source.get("enabled", False):
            statuses.append({"id": source["id"], "state": "disabled", "count": 0})
            continue
        url = urllib.parse.urlsplit(source["url"])
        if url.scheme != "https" or not url.hostname or not (url.hostname == source["site"] or url.hostname.endswith("." + source["site"])):
            statuses.append({"id": source["id"], "state": "invalid", "count": 0})
            errors.append({"id": source["id"], "error": "Source URL fails hostname restriction"})
            continue
        try:
            req = urllib.request.Request(source["url"], headers={"User-Agent": USER_AGENT, "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml"})
            with opener(req, timeout=12) as res:
                payload = res.read(LIMIT_BYTES + 1)
            if len(payload) > LIMIT_BYTES:
                raise ValueError("Feed exceeds maximum bytes")
            count = 0
            for item in parse_feed(payload):
                title = " ".join(item["title"].split())[:240]
                link = item["link"]
                if not title or not allowed_link(link, source["site"]):
                    continue
                key = hashlib.sha256(link.encode("utf-8")).hexdigest()[:24]
                if key in seen:
                    continue
                seen.add(key)
                articles.append({"id": key, "title": title, "url": link, "source_id": source["id"], "source_name": source["name"], "type": source["type"], "country": source["country"], "region": source["region"], "published_at": item["published_at"]})
                count += 1
                if count >= MAX_PER_SOURCE:
                    break
            statuses.append({"id": source["id"], "state": "ok", "count": count})
        except (OSError, ValueError, ET.ParseError, TimeoutError) as exc:
            errors.append({"id": source["id"], "error": type(exc).__name__})
            statuses.append({"id": source["id"], "state": "failed", "count": 0})
    articles.sort(key=lambda a: a["published_at"] or "", reverse=True)
    return articles[:250], statuses, errors


def main():
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    previous = json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    articles, statuses, errors = collect(cfg["sources"])
    checked = dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z")
    successful = any(s["state"] == "ok" for s in statuses)
    result = {"schema": 1, "status": "partial" if successful and errors else "ok" if successful else "stale", "last_success_at": checked if successful else previous.get("last_success_at"), "checked_at": checked, "articles": articles if successful else previous.get("articles", []), "sources": statuses, "errors": errors, "notice": "Source-provided titles only; original article at linked publisher. Not verified election data. Terms review required before public launch."}
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"PoliticsFeed: status={result['status']}, articles={len(result['articles'])}, source failures={len(errors)}")


if __name__ == "__main__":
    main()

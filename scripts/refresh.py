#!/usr/bin/env python3
"""Resilient, rights-conscious RSS/Atom metadata collector.

No paid news APIs, article scraping, bypass/proxies, or generative AI.
Every feed receives one first-pass attempt; transient failures are retried only
after ALL other sources have had their first chance. Rate-limit/forbidden
responses are not bypassed. A failed source cannot abort the rest.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
import datetime as dt
import email.utils
import hashlib
import html
import json
import pathlib
import re
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from signals import enrich_articles, group_headlines
from source_health import HISTORY_PATH, update_history, write_report
from news_history import OUTPUT as NEWS_HISTORY, aggregate as aggregate_news, write_report as write_news_history, classify_topics

ROOT = pathlib.Path(__file__).resolve().parents[1]
CONFIG = ROOT / "config" / "sources.json"
OUTPUT = ROOT / "data" / "news.json"
LIMIT_BYTES = 1_500_000
MAX_PER_SOURCE = 35
MAX_TOTAL = 1500
MAX_SNAPSHOT_BYTES = 2_000_000
COUNTRY_CODE = re.compile(r"[A-Z]{2}")
WORKERS = 8
TIMEOUT = 9
USER_AGENT = "PoliticsFeed/0.1 (+https://github.com/chekento/politicsfeed; RSS metadata only)"


def now():
    return dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00", "Z")


def text(node, name):
    found = node.find(name)
    return "" if found is None else "".join(found.itertext()).strip()


def date_iso(value):
    # Match the Android collector. Do not rank future notices as breaking news.
    parsed = parse_timestamp(value)
    if parsed and dt.datetime.fromisoformat(parsed.replace("Z", "+00:00")) > dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=5):
        return None
    return parsed


def parse_timestamp(value):
    if not value:
        return None
    try:
        d = email.utils.parsedate_to_datetime(value)
        if d:
            if d.tzinfo is None:
                d = d.replace(tzinfo=dt.timezone.utc)
            return d.astimezone(dt.timezone.utc).isoformat().replace("+00:00", "Z")
    except (TypeError, ValueError, IndexError):
        pass
    try:
        d = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
        if d.tzinfo is None:
            d = d.replace(tzinfo=dt.timezone.utc)
        return d.astimezone(dt.timezone.utc).isoformat().replace("+00:00", "Z")
    except ValueError:
        return None


def parse_feed(xml_bytes):
    """RSS 2.0, Atom, RDF RSS 1.0; title, article URL and publication date only."""
    root = ET.fromstring(xml_bytes)
    if root.tag not in ("rss", "{http://www.w3.org/2005/Atom}feed", "{http://www.w3.org/1999/02/22-rdf-syntax-ns#}RDF"):
        raise ValueError("Not a supported RSS/Atom/RDF feed; possibly an HTML block page")
    atom = "{http://www.w3.org/2005/Atom}"
    rdf_rss = "{http://purl.org/rss/1.0/}"
    dc = "{http://purl.org/dc/elements/1.1/}date"
    items = root.findall(".//item")
    if not items:
        items = root.findall(".//" + rdf_rss + "item")
    if items:
        for item in items:
            yield {
                "title": text(item, "title") or text(item, rdf_rss + "title"),
                "link": text(item, "link") or text(item, rdf_rss + "link"),
                "published_at": date_iso(text(item, "pubDate") or text(item, dc)),
            }
    else:
        for item in root.findall(".//" + atom + "entry"):
            link = ""
            for a in item.findall(atom + "link"):
                if a.attrib.get("rel", "alternate") == "alternate" and a.attrib.get("href"):
                    link = a.attrib["href"]
                    break
            yield {
                "title": text(item, atom + "title"),
                "link": link,
                "published_at": date_iso(text(item, atom + "published") or text(item, atom + "updated")),
            }


def allowed_link(url, hosts):
    try:
        p = urllib.parse.urlsplit(url)
        name = p.hostname or ""
        return (
            p.scheme == "https"
            and not p.username and not p.password and p.port in (None, 443)
            and bool(name)
            and any(name == host or name.endswith("." + host) for host in hosts)
        )
    except ValueError:
        return False


def hostnames(source, key, default):
    value = source.get(key)
    return value if isinstance(value, list) and all(isinstance(x, str) for x in value) else [default]


class RestrictedRedirect(urllib.request.HTTPRedirectHandler):
    """Only source-approved HTTPS redirects; no SSRF via arbitrary redirects."""
    def __init__(self, allowed_hosts):
        self.allowed_hosts = allowed_hosts

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed_link(newurl, self.allowed_hosts):
            raise ValueError("Redirect target not allowlisted")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def parse_feed_stream(stream):
    """Parse bounded chunks; callers can stop after enough valid metadata.

    Large public archive feeds need not be downloaded in full just to read
    their first 35 entries. The existing 1.5 MB read cap still applies.
    """
    parser = ET.XMLPullParser(events=("start", "end"))
    root_tag = None
    read_bytes = 0
    roots = {"rss", "{http://www.w3.org/2005/Atom}feed", "{http://www.w3.org/1999/02/22-rdf-syntax-ns#}RDF"}
    items = {"item", "{http://purl.org/rss/1.0/}item", "{http://www.w3.org/2005/Atom}entry"}
    while True:
        chunk = stream.read(min(16_384, LIMIT_BYTES + 1 - read_bytes))
        if not chunk:
            break
        read_bytes += len(chunk)
        if read_bytes > LIMIT_BYTES:
            raise ValueError("Source exceeds maximum RSS size before enough valid metadata")
        parser.feed(chunk)
        for event, element in parser.read_events():
            if root_tag is None:
                root_tag = element.tag
                if root_tag not in roots:
                    raise ValueError("Not a supported RSS/Atom/RDF feed; possibly an HTML block page")
            if event == "end" and element.tag in items:
                wrapper = ET.Element(root_tag)
                wrapper.append(element)
                yield from parse_feed(ET.tostring(wrapper, encoding="utf-8"))
                element.clear()
    parser.close()  # Reject truncated XML if the consumer needed the whole response.


def poll_items(payload):
    """CC0 parliamentary vote index, without full text or personal data."""
    if len(payload) > LIMIT_BYTES:
        raise ValueError("Poll size limit")
    seen = set()
    for item in json.loads(payload)["data"]:
        if not isinstance(item, dict):
            continue
        link = str(item.get("abgeordnetenwatch_url") or "").replace(
            "https://api.abgeordnetenwatch.de/", "https://www.abgeordnetenwatch.de/")
        if link in seen or len(link) > 1200 or "/abstimmungen/" not in link or not allowed_link(link, ["abgeordnetenwatch.de"]):
            continue
        try:
            day = dt.date.fromisoformat(str(item.get("field_poll_date")))
        except ValueError:
            continue
        label = str(item.get("label") or "").strip()
        if not label or day > dt.datetime.now(dt.timezone.utc).date():
            continue
        seen.add(link)
        term = (item.get("field_legislature") or {}).get("label") or "Abstimmung"
        yield {"title": f"{term} · {label}", "link": link, "published_at": f"{day}T00:00:00Z"}


def fetch_source(source, opener=None):
    """Return article metadata. Raises on failed network/XML/parsing access."""
    feed_hosts = hostnames(source, "feed_hosts", source["site"])
    link_hosts = hostnames(source, "link_hosts", source["site"])
    if not allowed_link(source["url"], feed_hosts):
        raise ValueError("Source URL not allowlisted")
    if opener is None:
        safe_opener = urllib.request.build_opener(RestrictedRedirect(feed_hosts))
        opener = safe_opener.open
    req = urllib.request.Request(
        source["url"],
        headers={"User-Agent": USER_AGENT, "Accept": "application/json" if source.get("format") == "aw-polls" else "application/rss+xml, application/atom+xml, application/xml, text/xml"},
    )
    with opener(req, timeout=TIMEOUT) as res:
        if source.get("format") == "aw-polls":
            rows = records_from_items(source, poll_items(res.read(LIMIT_BYTES + 1)), link_hosts)
            if not rows:
                raise ValueError("No safe polls")
            return rows
        return records_from_items(source, parse_feed_stream(res), link_hosts)


def records_from_items(source, items, link_hosts):
    records = []
    for item in items:
        if source.get("preserve_titles") is True:
            title = item["title"].strip()
            if len(title) > 240:
                continue
        else:
            title = " ".join(html.unescape(item["title"]).split())[:240]
        # Official feeds also publish root-relative/protocol-relative links.
        # Resolve against the registered HTTPS feed, then enforce the SAME
        # host/scheme restrictions. Missing links must not become feed URLs.
        raw_link = item["link"].strip()
        if any(ord(char) < 32 or ord(char) == 127 for char in raw_link):
            continue
        # Some official feeds contain literal spaces in document filenames.
        # Normalize them for the Android URI contract; reject control characters.
        url = urllib.parse.urljoin(source["url"], raw_link).replace(" ", "%20") if raw_link else ""
        if any(ord(char) < 32 or ord(char) == 127 for char in url):
            continue
        if not title or not allowed_link(url, link_hosts):
            continue
        records.append({
            "id": hashlib.sha256(url.encode("utf-8")).hexdigest()[:24],
            "title": title,
            "url": url,
            "source_id": source["id"],
            "source_name": source["name"],
            "type": source["type"],
            "country": source["country"],
            "region": source["region"],
            "published_at": item["published_at"],
            "stale": False,
        })
        if len(records) >= MAX_PER_SOURCE:
            break
    return records


def failure(exc):
    if isinstance(exc, urllib.error.HTTPError):
        code = int(exc.code)
        if code == 429:
            return ("rate_limited", "HTTP 429", False)
        if code in (401, 403, 404, 410, 451):
            return ("blocked", "HTTP " + str(code), False)
        return ("failed", "HTTP " + str(code), code >= 500 or code in (408, 425))
    if isinstance(exc, (urllib.error.URLError, TimeoutError, ConnectionError)):
        return ("failed", type(exc).__name__, True)
    return ("failed", type(exc).__name__, False)


def snapshot_articles(articles, limit=MAX_TOTAL):
    """Keep one fresh national headline per represented country under the cap."""
    ordered = sorted(articles, key=lambda row: row.get("published_at") or "", reverse=True)
    if len(ordered) <= limit:
        return ordered
    countries = set()
    reserved = set()
    for article in ordered:
        country = article["country"]
        if len(reserved) == limit:
            break
        if not article["stale"] and article["region"] == country and COUNTRY_CODE.fullmatch(country) and country not in countries:
            reserved.add(article["id"])
            countries.add(country)
    # Match the Android client's minimum representation per source.
    feeds = set()
    for row in ordered:
        if len(reserved) >= limit:
            break
        source = row.get("source_id")
        if source and not row["stale"] and source not in feeds:
            feeds.add(source)
            reserved.add(row["id"])
    # Match the Android collector. Add up to twelve recent headlines per
    # publisher country, without sacrificing the one-per-feed reservations.
    if limit >= 1200:
        coverage = {}
        cutoff = None
        for row in ordered:
            if len(reserved) >= limit:
                break
            code = row["country"]
            if row["stale"] or not COUNTRY_CODE.fullmatch(code):
                continue
            stamp = parse_timestamp(row.get("published_at"))
            if not stamp:
                continue
            date = dt.datetime.fromisoformat(stamp.replace("Z", "+00:00"))
            if cutoff is None:
                cutoff = date - dt.timedelta(days=7)
            if date >= cutoff and coverage.get(code, 0) < 12:
                coverage[code] = coverage.get(code, 0) + 1
                reserved.add(row["id"])
    remaining = limit - len(reserved)
    selected = []
    for article in ordered:
        if article["id"] in reserved:
            selected.append(article)
        elif remaining:
            selected.append(article)
            remaining -= 1
    return selected


def collect(sources, opener=None, workers=WORKERS):
    """Two rounds with a retry queue after the first round. Return deduplicated articles, status and errors."""
    statuses = {}
    results = {}
    retry = []
    active = []
    for source in sources:
        sid = source["id"]
        if not source.get("enabled", False):
            statuses[sid] = {"id": sid, "state": "disabled", "count": 0, "attempts": 0}
            continue
        if not allowed_link(source["url"], hostnames(source, "feed_hosts", source["site"])):
            statuses[sid] = {"id": sid, "state": "invalid", "count": 0, "attempts": 0, "error": "Invalid feed host"}
            continue
        active.append(source)

    def attempt(group, round_number):
        if not group:
            return
        with ThreadPoolExecutor(max_workers=min(workers, len(group))) as pool:
            futures = {pool.submit(fetch_source, source, opener): source for source in group}
            for future in as_completed(futures):
                source = futures[future]
                sid = source["id"]
                try:
                    items = future.result()
                    results[sid] = items
                    statuses[sid] = {
                        "id": sid, "state": "ok", "count": len(items),
                        "attempts": round_number, "last_success_at": now(),
                    }
                except Exception as exc:  # one untrusted feed must NEVER stop others
                    state, error, can_retry = failure(exc)
                    statuses[sid] = {"id": sid, "state": state, "count": 0,
                                     "attempts": round_number, "error": error}
                    if round_number == 1 and can_retry:
                        retry.append(source)

    attempt(active, 1)
    # All first-pass feeds have completed before these transient failures get retried.
    # No bypasses or ignored 429 Retry-After headers; rate-limited sources wait for
    # the next scheduled run, rather than overwhelming the publisher.
    attempt(retry, 2)

    articles = []
    seen = set()
    for source in sources:
        for record in results.get(source["id"], []):
            if record["id"] not in seen:
                seen.add(record["id"])
                articles.append(record)
    articles.sort(key=lambda a: a["published_at"] or "", reverse=True)
    status_list = [statuses[s["id"]] for s in sources]
    errors = [{"id": s["id"], "error": s["error"], "attempts": s["attempts"]}
              for s in status_list if s["state"] in ("blocked", "failed", "invalid", "rate_limited")]
    return articles, status_list, errors


def publish_snapshot(snapshot, path=OUTPUT):
    """Replace the served snapshot as a unit and keep the last good one on outage."""
    if snapshot["status"] == "stale" and path.exists():
        return False
    body = (json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    if len(body) > MAX_SNAPSHOT_BYTES:
        raise ValueError("RSS snapshot exceeds the web and Android byte limit")
    with tempfile.TemporaryDirectory(dir=path.parent) as staging:
        temp = pathlib.Path(staging) / path.name
        temp.write_bytes(body)
        temp.chmod(0o644)
        temp.replace(path)
    return True


def refresh_snapshot(sources, output, health_path, history_path, collector=collect):
    previous = json.loads(output.read_text(encoding="utf-8")) if output.exists() else {}
    fresh, statuses, errors = collector(sources)
    checked = now()
    old_health = json.loads(health_path.read_text(encoding="utf-8")) if health_path.exists() else {}
    health,health_metrics = update_history(old_health,statuses,checked)
    for entry in statuses:
        summary = health_metrics.get(entry["id"],{})
        entry["consecutive_failures"]=summary.get("consecutive_failures",0)
        entry["observed_success_pct"]=summary.get("observed_success_pct")
        entry["observed_checks"]=summary.get("observed_checks",0)
        if summary.get("last_success_at"):
            entry["last_success_at"]=summary["last_success_at"]
    source_status = {s["id"]: s for s in statuses}
    cached = previous.get("articles", [])
    combined = list(fresh)
    present_ids = {a["id"] for a in fresh}
    # Retain a bounded previous snapshot only for sources that failed in this run.
    # It is explicitly flagged stale, never misrepresented as newly fetched.
    for a in cached:
        source = source_status.get(a.get("source_id"))
        if source and source["state"] in ("blocked", "failed", "rate_limited") and a.get("id") not in present_ids:
            old = dict(a)
            old["stale"] = True
            combined.append(old)
            present_ids.add(old["id"])
    combined = snapshot_articles(combined)
    combined = enrich_articles(combined)
    # First-seen collection metrics are distinct from publication dates/events.
    prior_history = json.loads(history_path.read_text(encoding="utf-8")) if history_path.exists() else {}
    news_history = aggregate_news(prior_history,combined,checked,topic_classifier=classify_topics)
    groups = group_headlines(combined)
    active = [s for s in statuses if s["state"] != "disabled"]
    successful = sum(s["state"] == "ok" for s in statuses)
    result = {
        "schema": 3, "status": "partial" if successful and errors else "ok" if successful else "stale",
        "last_success_at": checked if successful else previous.get("last_success_at"),
        "checked_at": checked, "articles": combined, "headline_groups": groups, "sources": statuses,
        "errors": errors,
        "summary": {"active": len(active), "ok": successful,
                    "retried": sum(s["attempts"] == 2 for s in statuses),
                    "failed": len(errors),
                    "fresh_articles": sum(not a["stale"] for a in combined),
                    "stale_articles": sum(a.get("stale") for a in combined),
                    "headline_similarity_groups": len(groups),
                    "literal_geo_mentions": sum(len(a["geo_mentions"]) for a in combined)},
        "notice": "RSS titles and outbound publisher links only. Fresh vs stale marked. Title-based place mentions and similarity groups are unverified leads, NOT event locations or confirmed event identities. No verified election results. Source usage rights pending review.",
    }
    write_report(health, health_path)
    write_news_history(news_history, history_path)
    publish_snapshot(result, output)
    return result


def main():
    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    # A missing rights flag must not silently opt a German feed into distribution.
    allowed = [s for s in config["sources"] if not s.get("device_only")
               and (s["country"] != "DE" or (s["id"] == "de-aw-votes" and s.get("format") == "aw-polls" and s.get("rights_status") == "CC0"))]
    result = refresh_snapshot(allowed, OUTPUT, HISTORY_PATH, NEWS_HISTORY)
    if result["status"] == "stale":
        print("PoliticsFeed: all sources unavailable, previous snapshot retained")
    print("PoliticsFeed:", result["summary"], "status=", result["status"])


if __name__ == "__main__":
    main()



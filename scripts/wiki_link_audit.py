#!/usr/bin/env python3
"""Polite, optional Wikipedia link reachability audit, with zero Wikipedia APIs.

The bot checks robots.txt per origin, requests each permitted ARTICLE URL
only once (not an article body archive), respects HTTP 403/429 and never tries
to evade blocks. HTTP status/redirect presence is NOT identity verification.
The main verified article registry is never overwritten by automatic checks.

Usage: python scripts/wiki_link_audit.py --validate
       python scripts/wiki_link_audit.py --probe
"""
import argparse
import datetime as dt
import json
from pathlib import Path
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser

ROOT=Path(__file__).resolve().parents[1]
REGISTRY=ROOT/"data/wikipedia-links.json"
PARTIES=ROOT/"data/parties.json"
OUTPUT=ROOT/"data/wiki-link-health.json"
USER_AGENT="PoliticsFeed-ArticleLinkAudit/0.1.6 (+https://github.com/chekento/politicsfeed; no content storage)"
MAX_BYTES=2048
TIMEOUT=10
LANG=re.compile(r"^[a-z]{2,3}$")


def utc_now():
    return dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00","Z")


def allowed_wiki(url):
    try:
        p=urllib.parse.urlsplit(url)
        return p.scheme=="https" and p.username is None and p.password is None and p.port in (None,443) and bool(
            re.fullmatch(r"[a-z]{2,3}\.wikipedia\.org",p.hostname or "")
        ) and p.path.startswith("/wiki/") and len(p.path)>6 and not p.fragment
    except ValueError:
        return False


def validate_links(registry,parties):
    problems=[]
    party_ids={p["id"] for p in parties["parties"]}
    seen=set()
    for a in registry.get("direct_article_links",[]):
        key=(a.get("party_id"),a.get("language"))
        if key in seen:problems.append("Duplicate party/language link: "+str(key))
        seen.add(key)
        if a.get("party_id") not in party_ids:problems.append("Unknown party ID: "+str(key))
        if not LANG.fullmatch(a.get("language") or ""):problems.append("Invalid wiki language: "+str(key))
        if not allowed_wiki(a.get("url","")):problems.append("Non-Wikipedia or unsafe article URL: "+str(key))
        elif urllib.parse.urlsplit(a["url"]).hostname != a["language"]+".wikipedia.org":
            problems.append("Article language and host disagree: "+str(key))
        if a.get("status")!="verified_article_link" or a.get("verification")!="public_wikipedia_article_page_checked":
            problems.append("Invalid human-link provenance: "+str(key))
        try:dt.date.fromisoformat(a.get("verified_on",""))
        except (TypeError,ValueError):problems.append("Missing verified_on: "+str(key))
    return problems


class RestrictedRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not allowed_wiki(newurl):
            raise ValueError("Wikipedia redirect outside article allowlist")
        return super().redirect_request(req,fp,code,msg,headers,newurl)


def make_opener():
    return urllib.request.build_opener(RestrictedRedirect())


def check_one(link,open_request,robot_allowed):
    url=link["url"]
    if not robot_allowed:
        return "robots_not_confirmed",None,None
    try:
        req=urllib.request.Request(url,headers={"User-Agent":USER_AGENT,"Accept":"text/html,application/xhtml+xml"})
        with open_request(req,timeout=TIMEOUT) as response:
            redirected=response.geturl()
            if not allowed_wiki(redirected):
                return "unsafe_redirect",None,None
            content_type=response.headers.get("Content-Type","").lower()
            if "text/html" not in content_type:
                return "unexpected_content_type",getattr(response,"status",None),None
            response.read(MAX_BYTES)
            return ("reachable" if redirected==url else "redirected"),getattr(response,"status",200),redirected
    except urllib.error.HTTPError as exc:
        if exc.code==404 or exc.code==410:return "not_found",exc.code,None
        if exc.code in (401,403,451):return "blocked",exc.code,None
        if exc.code==429:return "rate_limited",exc.code,None
        return "http_failure",exc.code,None
    except (urllib.error.URLError,TimeoutError,ConnectionError,ValueError):
        return "unknown_network_error",None,None


def robots_allowed(url,open_request,cache):
    p=urllib.parse.urlsplit(url);origin=p.scheme+"://"+p.hostname
    if origin not in cache:
        robots_url=origin+"/robots.txt"
        try:
            req=urllib.request.Request(robots_url,headers={"User-Agent":USER_AGENT,"Accept":"text/plain"})
            with open_request(req,timeout=TIMEOUT) as response:
                content=response.read(250_000).decode("utf-8",errors="replace")
                if len(content)>=250_000:raise ValueError("robots oversized")
            rules=urllib.robotparser.RobotFileParser()
            rules.parse(content.splitlines())
            cache[origin]=rules
        except Exception:
            cache[origin]=None
    rules=cache[origin]
    return bool(rules and rules.can_fetch(USER_AGENT,url))


def audit(registry,open_request=None,pause=1.5,robot_check=True,limit=None):
    opener=open_request or make_opener().open
    cache={}
    rows=[]
    links=registry.get("direct_article_links",[])
    if limit is not None:links=links[:limit]
    for n,link in enumerate(links):
        if n and pause:time.sleep(pause)
        permitted=robots_allowed(link["url"],opener,cache) if robot_check else True
        status,http_status,final=check_one(link,opener,permitted)
        rows.append({
            "party_id":link["party_id"],"language":link["language"],"original_url":link["url"],
            "result":status,"http_status":http_status,"redirect_url":final,
            "checked_at":utc_now(),
            "note":"Automated technical link status ONLY; no validation of article identity, current political party status, contents or election results.",
        })
    return {
        "schema":1,"checked_at":utc_now(),"total_links_in_registry":len(registry.get("direct_article_links",[])),
        "links_probed":len(rows),
        "counts":{k:sum(x["result"]==k for x in rows) for k in sorted({x["result"] for x in rows})},
        "checks":rows,
        "policy":"Publisher robots respected. Transient blocks are not bypassed. No Wikipedia APIs or full article copies. A missing link is review-needed; automatic checks never replace the human verified link registry.",
    }


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--validate",action="store_true")
    mode.add_argument("--probe",action="store_true")
    parser.add_argument("--limit",type=int,default=None)
    args=parser.parse_args()
    registry=json.loads(REGISTRY.read_text(encoding="utf-8"))
    parties=json.loads(PARTIES.read_text(encoding="utf-8"))
    errors=validate_links(registry,parties)
    if errors:raise SystemExit("Wikipedia catalog validation failed:\n"+"\n".join(errors))
    print("Valid Wikipedia article links:",len(registry["direct_article_links"]))
    if args.probe:
        report=audit(registry,limit=args.limit)
        OUTPUT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        print("Wikipedia link probe:",report["counts"])
        for row in report["checks"]:
            if row["result"] not in ("reachable","redirected"):
                print("::warning title=Wikipedia link requires review::"+row["party_id"]+" "+row["language"]+": "+row["result"])


if __name__=="__main__":
    main()

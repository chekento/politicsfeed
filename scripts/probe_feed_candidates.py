#!/usr/bin/env python3
"""Probe explicitly documented feed candidates, without publishing any titles.

Default is offline inventory; --probe makes one bounded request per selected ID
using the existing RSS collector. This is a maintainer tool, never a web endpoint.
No changes to sources.json, news.json, coverage, or activation state.
"""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit
from refresh import fetch_source, failure, now, allowed_link

ROOT=Path(__file__).resolve().parents[1]
QUEUE=ROOT/"config/source-discovery-20261125.json"

def prepare(candidate):
    if candidate.get("enabled") is not False or candidate.get("status")!="discovery" or candidate.get("rights_status")!="review_required":
        raise ValueError("Not an inactive review candidate")
    if candidate.get("endpoint_verification")!="provider_link_confirmed":
        raise ValueError("Provider link has not been confirmed")
    url=candidate.get("candidate_endpoint")
    doc=candidate.get("documentation")
    if not isinstance(url,str) or not isinstance(doc,str):
        raise ValueError("No explicit documented endpoint")
    a,b=urlsplit(url),urlsplit(doc)
    if not a.hostname or a.hostname!=b.hostname or not allowed_link(url,[a.hostname]) or not allowed_link(doc,[a.hostname]) or a.fragment:
        raise ValueError("Endpoint must use the same reviewed HTTPS host")
    if candidate.get("transport")!="rss":
        raise ValueError("Only RSS candidates supported")
    return {"id":candidate["id"],"name":candidate["name"],"url":url,
            "site":a.hostname,"feed_hosts":[a.hostname],"link_hosts":[a.hostname],
            "country":candidate["country"],"region":candidate["country"],
            "type":"official","enabled":False}

def inspect_candidate(candidate, *, probe=False, fetcher=fetch_source):
    row={"id":candidate["id"],"country":candidate["country"],
         "scope":candidate["scope"],"status":"not_probed","rights_status":"review_required",
         "endpoint_verification":candidate.get("endpoint_verification","unverified"),
         "eligible_for_activation":False}
    try:
        source=prepare(candidate)
    except (ValueError,KeyError,TypeError):
        row["status"]="needs_endpoint_review"
        return row
    if not probe:
        return row
    row["checked_at"]=now()
    try:
        articles=fetcher(source)
        dates=[x["published_at"] for x in articles if x.get("published_at")]
        row.update(status="parsed" if articles else "empty_or_filtered",
                   metadata_count=len(articles),dated_count=len(dates),
                   newest_publication=max(dates,default=None))
    except Exception as exc:
        state,error,_=failure(exc)
        row.update(status=state,error=error)
    return row

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--probe",action="store_true",help="Explicitly contact documented publisher endpoints")
    parser.add_argument("--id",action="append",default=[],help="Select candidate IDs; network mode requires explicit selection")
    args=parser.parse_args()
    data=json.loads(QUEUE.read_text(encoding="utf-8"))
    all_rows=data["candidates"]
    ids={c["id"] for c in all_rows}
    if len(ids)!=len(all_rows) or set(args.id)-ids:parser.error("duplicate or unknown candidate ID")
    if args.probe and (not args.id or len(set(args.id))>12):parser.error("select 1–12 explicit candidate IDs")
    chosen=[c for c in all_rows if not args.id or c["id"] in args.id]
    report={"schema":1,"mode":"network_probe" if args.probe else "offline_inventory",
            "policy":"No activation or rights approval; no stored titles. Regional scopes remain regional.",
            "rows":[inspect_candidate(c,probe=args.probe) for c in chosen]}
    print(json.dumps(report,ensure_ascii=False,indent=2))

if __name__=="__main__":main()

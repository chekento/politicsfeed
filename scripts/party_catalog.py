#!/usr/bin/env python3
"""Versioned political-party catalog tools, without paid APIs or network calls.

Commands:
  validate                        Check 195-country registry and party evidence model.
  report                          Generate data/party-coverage.json and docs/PARTY-COVERAGE.md.
  import-csv --input FILE --dataset NAME --source-url HTTPS --licence TEXT
                                  Stage a locally provided, rights-reviewed bulk dataset;
                                  NO automatic entity merges or unreviewed publication.

Every record must have a source, date and stable ID. 'Listed in source' is
not proof of legal party status, current activity or electoral eligibility.
"""
import argparse
import csv
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import urlparse

ROOT=Path(__file__).resolve().parents[1]
COUNTRIES=ROOT/"config/countries.json"
PARTIES=ROOT/"data/parties.json"
COVERAGE=ROOT/"data/party-coverage.json"
REPORT=ROOT/"docs/PARTY-COVERAGE.md"
PLANS=ROOT/"data/party-source-plan.json"
STAGING=ROOT/"data/staging"
MAX_IMPORT_BYTES=20_000_000
MAX_IMPORT_ROWS=80_000


def normalized(value):
    return unicodedata.normalize("NFKC", str(value or "")).casefold().strip()


def slug(value):
    value=unicodedata.normalize("NFKD",str(value or "")).casefold()
    value="".join(c for c in value if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+","-",value).strip("-")[:62]


def https(url):
    try:
        p=urlparse(url)
        return p.scheme=="https" and bool(p.hostname) and not p.username and not p.password and p.port in (None,443)
    except ValueError:
        return False


def iso_day(value):
    if not isinstance(value,str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}",value):
        return None
    try:return dt.date.fromisoformat(value)
    except ValueError:return None


def load():
    countries=json.loads(COUNTRIES.read_text(encoding="utf-8"))
    database=json.loads(PARTIES.read_text(encoding="utf-8"))
    return countries,database


def validate(countries,database):
    problems=[]
    codes=countries.get("codes",[])
    if len(codes)!=195 or len(set(codes))!=195 or not {"DE","VA","PS"}.issubset(codes):
        problems.append("Country scope must contain 195 unique ISO alpha-2 codes including DE, PS, VA")
    if any(not isinstance(code,str) or not re.fullmatch("[A-Z]{2}",code) for code in codes):
        problems.append("Country codes must be uppercase alpha-2")
    parties=database.get("parties",[])
    ids=set()
    for p in parties:
        name=p.get("official_name","")
        pid=p.get("id","")
        if pid in ids or not pid:problems.append("Missing/duplicate party ID: "+str(pid))
        ids.add(pid)
        if p.get("country") not in codes:problems.append("Invalid country for "+pid)
        if not isinstance(name,str) or len(name.strip())<2:problems.append("Invalid party name: "+pid)
        if p.get("record_status") not in ("seeded_from_primary_source","candidate_unverified","manually_reviewed"):
            problems.append("Invalid record evidence status: "+pid)
        if p.get("entity_kind") is not None and p["entity_kind"] not in ("parliamentary_label","registered_name","manifesto_directory_name","electoral_label"):
            problems.append("Invalid source-label kind: "+pid)
        source=p.get("source") or {}
        if not https(source.get("url","")) or not source.get("type") or not source.get("accessed_on"):
            problems.append("Missing qualified provenance: "+pid)
        if iso_day(source.get("accessed_on")) is None:
            problems.append("Invalid source accessed date: "+pid)
        if p.get("entity_kind") and not source.get("scope_note"):
            problems.append("Source-label kind requires explicit source scope: "+pid)
        if source.get("edition_on") is not None:
            if iso_day(source["edition_on"]) is None:problems.append("Invalid source edition date: "+pid)
        if source.get("election_on") is not None:
            election=iso_day(source["election_on"]);accessed=iso_day(source.get("accessed_on"))
            if election is None or (accessed and election>accessed):problems.append("Invalid source election date: "+pid)
        review=p.get("review") or {}
        if not isinstance(review,dict):
            problems.append("Invalid review object: "+pid);review={}
        for key in ("last_checked_on","next_check_on"):
            if review.get(key) is not None and iso_day(review[key]) is None:problems.append("Invalid review "+key+": "+pid)
        last=iso_day(review.get("last_checked_on"));next_check=iso_day(review.get("next_check_on"))
        if last and next_check and next_check<last:problems.append("Review deadline predates check: "+pid)
        if p.get("party_status") not in ("not_verified","active_verified","inactive_verified","dissolved_verified","banned_verified"):
            problems.append("Invalid political-party status: "+pid)
        if p.get("party_status")!="not_verified" and p.get("record_status")!="manually_reviewed":
            problems.append("Legal status requires manual review: "+pid)
        tags=p.get("search_tags",[])
        if not tags:problems.append("No search tags: "+pid)
        for tag in tags:
            if not tag.get("term") or tag.get("match_mode")!="exact_phrase" or not tag.get("origin"):
                problems.append("Unattributed search tag: "+pid)
        if any(x.get("url") and not https(x.get("url")) for x in p.get("social_accounts",[])):
            problems.append("Invalid social-account URL: "+pid)
        if p.get("social_accounts") and p.get("social_status")!="verified":
            problems.append("Social links require separate verification: "+pid)
        for key in ("valid_from","valid_to"):
            if p.get(key) is not None:
                try:dt.date.fromisoformat(p[key])
                except (TypeError,ValueError):problems.append("Invalid "+key+": "+pid)
        if iso_day(p.get("valid_from")) and iso_day(p.get("valid_to")) and p["valid_to"]<p["valid_from"]:
            problems.append("End predates start: "+pid)
    return problems


def country_rows(countries,database,today=None):
    """Missing is explicitly UNKNOWN, never zero parties, never an eligibility claim."""
    today=today or dt.date.today()
    rows=[]
    for code in countries["codes"]:
        found=[p for p in database["parties"] if p["country"]==code]
        reviewed=[p for p in found if p["record_status"]=="manually_reviewed"]
        next_dates=[]
        for p in found:
            d=p.get("review",{}).get("next_check_on")
            if d:
                if iso_day(d):next_dates.append(iso_day(d))
        rows.append({
            "country":code,
            "candidate_records":len(found),
            "reviewed_records":len(reviewed),
            "party_total":None,
            "coverage_status":"seeded_incomplete" if found else "not_started",
            "source_count":len({p["source"]["url"] for p in found}),
            "review_due":sum(bool(iso_day(p.get("review",{}).get("next_check_on")) and iso_day(p["review"]["next_check_on"])<=today) for p in found),
            "note":"Country total unknown; political parties cannot be inferred from news headline counts",
        })
    return rows


def make_source_plan(database):
    """One visible, rights-gated source-discovery queue entry per cataloged party.

    This does not create or enable unverified RSS feeds. It scales the work
    queue with the catalog and separates keywords from authenticated accounts.
    """
    plans=[]
    for p in database["parties"]:
        name=p["official_name"]
        plans.append({
            "party_id":p["id"],"country":p["country"],"name":name,
            "source_discovery_status":"needs_review",
            "verified_party_feeds":0,"verified_social_accounts":0,
            "search_queries":[
                '"'+name+'" Partei Nachrichten',
                '"'+name+'" Pressemitteilungen offizielle Webseite',
                '"'+name+'" social media offiziell',
            ],
            "search_tags":[t["term"] for t in p["search_tags"]],
            "source_categories_required":[
                "official_party_website","electoral_authority","parliamentary_documents",
                "independent_reporting","official_social_only_after_verification"
            ],
            "provenance_url":p["source"]["url"],
            "note":"Discovery recipe, not an already verified publisher/feed. No automated scraping or platform access.",
        })
    return {
        "schema":1,"version":database.get("version","0.1.8-alpha"),"generated_on":database["generated_on"],
        "party_plan_count":len(plans),
        "discovery_policy":"As new party records are added, generate source-discovery recipes. Sources become active only after URL, rights, public RSS availability, authenticity, and maintenance audit. Searches do not automatically scrape social networks or news sites.",
        "plans":plans,
    }


def report(countries,database,today=None,write=False):
    rows=country_rows(countries,database,today=today)
    seeded=sum(x["candidate_records"] for x in rows)
    assessed=sum(x["coverage_status"]!="not_started" for x in rows)
    reviewed=sum(x["reviewed_records"] for x in rows)
    covered_sources=sum(x["source_count"] for x in rows)
    content={
      "schema":1,"version":database.get("version","0.1.8-alpha"),
      "catalog_checked_on":database.get("generated_on"),
      "countries_in_scope":195,
      "countries_with_candidate_entries":assessed,
      "countries_without_entries":195-assessed,
      "candidate_party_entries":seeded,
      "reviewed_party_entries":reviewed,
      "fully_covered_countries":0, # never assume without per-country legal review
      "sources_referenced":covered_sources,
      "country_rows":rows,
      "disclaimer":"Unknown and unreviewed are not zero. Party names are not legal-status verification. The 195-country scope is a coverage plan, not global complete party coverage.",
    }
    report_lines=[
      "# PoliticsFeed – World Party Coverage",
      "",
      "**Version:** v"+database.get("version","0.1.8-alpha")+" · **State:** Incomplete global parties registry",
      "",
      "Countries in scope: **195** · countries with candidate records: **"+str(assessed)+"** · remaining countries: **"+str(195-assessed)+"**.",
      "",
      "Candidate party entries: **"+str(seeded)+"** · manually reviewed: **"+str(reviewed)+"** · fully audited countries: **0**.",
      "",
      "**Do not confuse a listed party with an active party.** A German entry from the Bundeswahlleiterin documents collection is not a legally definitive party recognition, and local electoral lists may be absent.",
      "",
      "Every blank country means **NOT YET RESEARCHED**, not 'there are no parties'.",
      "",
      "For each country the registry will later add current official register/party sources, regional parties, historical records, names and aliases, social URLs, source timestamps and periodic validity review.",
      "",
      "## Coverage by country (ISO 3166-1 alpha-2)",
      "",
      "| ISO | Candidate entries | Reviewed entries | Collection status |",
      "|:---|---:|---:|:---|",
    ]
    for row in rows:
        report_lines.append("| "+row["country"]+" | "+str(row["candidate_records"])+" | "+str(row["reviewed_records"])+" | "+row["coverage_status"]+" |")
    report_lines.extend([
      "",
      "## Integration and rights",
      "",
      "This seed is sourced from the German Federal Returning Officer's party document collection, cited per record. The collection does NOT establish universal party status.",
      "The Party Facts bulk CSV and ParlGov data are reference candidates only until per-dataset redistribution/licence terms are verified. Wikidata CC0 structured dumps can provide additional candidate metadata but are not official status sources.",
      "International import is offline and staged, never automatically merged, never inferred from a single acronym.",
      "",
      "- [Party model and audits](PARTIES.md)",
      "- [News/official data separation](ANALYTICS.md)",
      "- [Full version history](../CHANGELOG.md)",
      "",
    ])
    markdown="\n".join(report_lines)
    if write:
        COVERAGE.write_text(json.dumps(content,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        REPORT.write_text(markdown,encoding="utf-8")
        PLANS.write_text(json.dumps(make_source_plan(database),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    return content,markdown


def stage_csv(path,dataset,source_url,licence,countries,maxrows=MAX_IMPORT_ROWS,country_map=None):
    """For user-provided/local bulk files only, with affirmative rights metadata.

    A staged candidate is NEVER published as verified, automatically merged or
    counted as officially active. No external network requests occur here.
    """
    if not https(source_url):
        raise ValueError("Source URL must be HTTPS")
    if not licence or len(licence.strip())<3:
        raise ValueError("Explicit licence name / redistribution basis is required")
    if not re.fullmatch("[a-zA-Z0-9_-]{2,48}",dataset):
        raise ValueError("Dataset key must be safe and stable")
    src=Path(path)
    if src.stat().st_size>MAX_IMPORT_BYTES:
        raise ValueError("Bulk source exceeds 20 MB size ceiling")
    out=[]
    seen=set()
    country_map=country_map or {}
    with src.open(newline="",encoding="utf-8-sig") as stream:
        reader=csv.DictReader(stream)
        required={"country","name"}
        if not reader.fieldnames or not required.issubset(reader.fieldnames):
            raise ValueError("CSV must include country,name; optional partyfacts_id/id/name_short")
        for number,row in enumerate(reader,1):
            if number>maxrows:raise ValueError("Import exceeds row limit")
            code=(row.get("country") or "").upper().strip()
            if len(code)==3 and code not in countries["codes"]:
                if code not in country_map:
                    raise ValueError("ISO3 code "+code+" requires an explicit validated ISO3-to-ISO2 crosswalk. Rows are not silently discarded.")
                code=country_map[code]
            name=(row.get("name") or "").strip()[:240]
            if code not in countries["codes"] or len(name)<2:continue
            external=(row.get("partyfacts_id") or row.get("id") or "").strip()
            identifier=external if re.fullmatch("[a-zA-Z0-9._:-]{1,70}",external) else hashlib.sha256((code+"|"+normalized(name)).encode("utf-8")).hexdigest()[:14]
            sid=f"candidate:{dataset}:{code}:{identifier}"
            if sid in seen:continue
            seen.add(sid)
            short=(row.get("name_short") or "").strip()[:100]
            terms=[name]+([short] if short and normalized(short)!=normalized(name) else [])
            out.append({
                "id":sid,"country":code,"jurisdiction":"unknown","official_name":name,
                "short_name":short or None,"aliases":terms,
                "search_tags":[{"term":term,"match_mode":"exact_phrase","origin":"unreviewed_dataset_candidate"} for term in terms],
                "social_accounts":[],"social_status":"not_verified","party_status":"not_verified",
                "record_status":"candidate_unverified","valid_from":None,"valid_to":None,
                "source":{"type":"offline_bulk_dataset","url":source_url,"dataset":dataset,
                          "licence_basis":licence,"accessed_on":dt.date.today().isoformat(),
                          "scope_note":"Candidate record only; current status, geography, name and external references not verified"},
                "review":{"last_checked_on":None,"next_check_on":None,"method":"pending_human_source_cross_check","manual_review_required":True},
            })
    return out


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command",choices=["validate","report","import-csv"])
    parser.add_argument("--input")
    parser.add_argument("--dataset")
    parser.add_argument("--source-url")
    parser.add_argument("--licence")
    parser.add_argument("--country-crosswalk",help="Optional JSON object mapping known ISO3 codes to valid ISO2 codes")
    args=parser.parse_args()
    countries,database=load()
    problems=validate(countries,database)
    if problems:
        raise SystemExit("Invalid catalog:\n"+"\n".join(problems))
    if args.command=="validate":
        print("Validated",len(database["parties"]),"seeded party records and",len(countries["codes"]),"country codes")
    elif args.command=="report":
        data,_=report(countries,database,write=True)
        print("Party coverage:",data["candidate_party_entries"],"candidates in",data["countries_with_candidate_entries"],"of 195 countries")
    else:
        if not all((args.input,args.dataset,args.source_url,args.licence)):
            parser.error("import-csv requires --input --dataset --source-url --licence")
        crosswalk={}
        if args.country_crosswalk:
            crosswalk=json.loads(Path(args.country_crosswalk).read_text(encoding="utf-8"))
            if not isinstance(crosswalk,dict) or any(not re.fullmatch("[A-Z]{3}",k) or v not in countries["codes"] for k,v in crosswalk.items()):
                raise SystemExit("Invalid ISO3-to-ISO2 crosswalk")
        candidates=stage_csv(args.input,args.dataset,args.source_url,args.licence,countries,country_map=crosswalk)
        STAGING.mkdir(parents=True,exist_ok=True)
        out=STAGING/(args.dataset+".json")
        if out.exists():
            raise SystemExit("Staging file already exists. Review/diff the previous import instead of overwriting.")
        out.write_text(json.dumps({"schema":1,"status":"staging_only_not_verified","dataset":args.dataset,
            "records":candidates},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        print("Staged",len(candidates),"unreviewed candidates:",out)


if __name__=="__main__":
    main()


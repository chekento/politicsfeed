#!/usr/bin/env python3
"""First-observed RSS headline metadata history, with bounded exact-ID deduplication.

Calendar days are UTC *collection* dates, NEVER assumed event dates.
No article text, user interests, political scores, authors or external requests.
A publisher may syndicate the same URL in multiple feeds: count its ID once.
"""
import copy
import datetime as dt
import json
import re
import unicodedata
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUTPUT=ROOT/"data/news-history.json"
KEEP_DAYS=365
DEDUP_DAYS=180
MAX_IDS_PER_DAY=2500
TOPIC_PHRASES={
    "election":("wahl","wahlen","election","elections","voting","ballot","élection"),
    "parliament":("bundestag","landtag","parliament","parlament","legislation","gesetzentwurf","congress"),
    "economy":("haushalt","inflation","wirtschaft","economy","economic","budget","steuer"),
    "climate":("klima","climate","energie","energy","emission","umwelt"),
    "local":("kreistag","stadtrat","gemeinderat","kommunal","municipal","city council"),
    "employment_ai":("arbeitsmarkt","jobmarkt","beschäftigung","employment","labour market","labor market","künstliche intelligenz","artificial intelligence"),
}
def classify_topics(article):
    """Literal Unicode-safe title-phrase matches, NOT event or sentiment classification."""
    title=unicodedata.normalize("NFKC",str(article.get("title") or "")).casefold()
    return [topic for topic,terms in TOPIC_PHRASES.items()
            if any(re.search(r"(?<![\w-])"+re.escape(t.casefold())+r"(?![\w-])",title) for t in terms)]


def day_utc(value):
    date=dt.datetime.fromisoformat(str(value).replace("Z","+00:00"))
    if date.tzinfo is None:
        raise ValueError("UTC-aware collector timestamp required")
    return date.astimezone(dt.timezone.utc).date()


def aggregate(previous,articles,checked_at,topic_classifier=None):
    today=day_utc(checked_at)
    day=today.isoformat()
    older=dict((previous or {}).get("days") or {})
    min_day=today-dt.timedelta(days=KEEP_DAYS-1)
    days={key:record for key,record in older.items()
          if isinstance(record,dict) and len(key)==10 and min_day.isoformat()<=key<=day}
    cutoff=today-dt.timedelta(days=DEDUP_DAYS-1)
    recent_ids=set()
    for key,record in days.items():
        if key>=cutoff.isoformat():
            recent_ids.update(record.get("article_ids") or [])
    # Nested counters/IDs belong to the new snapshot, not to previous.
    # A second collector run on the same date must never mutate its input.
    record=copy.deepcopy(days.get(day) or {
        "observed_new_titles":0,
        "new_titles_by_country":{},
        "new_titles_by_source":{},
        "new_titles_by_topic":{},
        "official_titles":0,
        "media_titles":0,
        "without_publication_date":0,
        "article_ids":[],
        "collector_runs":0,
    })
    record["collector_runs"]+=1
    this_run=set()
    observed=0
    stale_excluded=0
    for article in articles:
        if article.get("stale"):
            stale_excluded+=1
            continue
        aid=article.get("id")
        if not isinstance(aid,str) or len(aid)!=24 or any(c not in "0123456789abcdef" for c in aid):
            continue
        if aid in recent_ids or aid in this_run:
            continue
        if len(record["article_ids"])>=MAX_IDS_PER_DAY:
            raise ValueError("Historical ID day limit reached; do not silently drop new story counts")
        recent_ids.add(aid)
        this_run.add(aid)
        record["article_ids"].append(aid)
        observed+=1
        record["observed_new_titles"]+=1
        country=str(article.get("country") or "UNKNOWN")[:16]
        source=str(article.get("source_id") or "unknown")[:90]
        record["new_titles_by_country"][country]=record["new_titles_by_country"].get(country,0)+1
        record["new_titles_by_source"][source]=record["new_titles_by_source"].get(source,0)+1
        category=article.get("type") or "unknown"
        if category=="official":
            record["official_titles"]+=1
        elif category=="media":
            record["media_titles"]+=1
        if not article.get("published_at"):
            record["without_publication_date"]+=1
        if topic_classifier:
            for topic in set(topic_classifier(article)):
                if not isinstance(topic,str) or not topic.isascii() or len(topic)>32:
                    continue
                record["new_titles_by_topic"][topic]=record["new_titles_by_topic"].get(topic,0)+1
    days[day]=record
    # Keep up to 365 daily aggregates; discard old ID sets after 180 days.
    # This is intentional to bound repository and public snapshot size.
    for key in days:
        if key<cutoff.isoformat():
            days[key]=dict(days[key],article_ids=[])
    total=sum(v.get("observed_new_titles",0) for v in days.values())
    report={
        "schema":1,"updated_at":checked_at,
        "collection_days":KEEP_DAYS,"dedup_window_days":DEDUP_DAYS,
        "first_observed_date":min(days) if days else None,
        "days":dict(sorted(days.items())),
        "notice":"Counts distinct new RSS URL hashes FIRST OBSERVED BY THIS COLLECTOR on each UTC date, not real-world event dates, election results, topic popularity, readers or total news output. Reappearing links after dedup window may be re-counted. Older days have aggregates but no individual URL hashes. Incomplete global RSS coverage.",
        "observed_unique_title_count_in_retained_period":total,
        "last_run_new_titles":observed,
        "last_run_stale_skipped":stale_excluded,
    }
    return report


def write_report(report,path=OUTPUT):
    target=Path(path)
    target.parent.mkdir(parents=True,exist_ok=True)
    temporary=target.with_suffix(".tmp")
    temporary.write_text(json.dumps(report,ensure_ascii=False,indent=2,sort_keys=True)+"\n",encoding="utf-8")
    temporary.replace(target)


if __name__=="__main__":
    current=json.loads(OUTPUT.read_text(encoding="utf-8")) if OUTPUT.exists() else {}
    print("News collection history:",len(current.get("days",{})),"days")

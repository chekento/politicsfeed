#!/usr/bin/env python3
"""Bounded and auditable long-term RSS source reliability ledger.

Each collector run produces ONE observation per source, grouped into calendar
days. Rates are actual scheduled-run outcomes since initial deployment, NOT
retroactive historic feed availability. No network, no personal data.
"""
import datetime as dt
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
HISTORY_PATH=ROOT/"data/source-health-history.json"
KEEP_DAYS=180
FAILURE_STATES=frozenset(("failed","blocked","rate_limited","invalid"))
FIELDS=("ok","failed","blocked","rate_limited","invalid","disabled")
MAX_HISTORY_RUNS=100_000

def checked_date(timestamp):
    value=dt.datetime.fromisoformat(timestamp.replace("Z","+00:00"))
    if value.tzinfo is None:
        raise ValueError("Check timestamp requires time zone")
    return value.astimezone(dt.timezone.utc).date()

def update_history(previous,statuses,checked_at,keep_days=KEEP_DAYS):
    """Return (bounded report, metrics); status == disabled is not a failed call."""
    today=checked_date(checked_at)
    history=dict(previous or {})
    days={k:v for k,v in (history.get("days") or {}).items()
          if isinstance(v,dict)}
    cutoff=today-dt.timedelta(days=keep_days-1)
    days={k:v for k,v in days.items()
          if len(k)==10 and k<=today.isoformat() and k>=cutoff.isoformat()}
    today_key=today.isoformat()
    record=days.get(today_key,{"run_count":0,"sources":{}})
    record["run_count"]=min(MAX_HISTORY_RUNS,record.get("run_count",0)+1)
    sources=dict(record.get("sources") or {})
    previous_state=dict(history.get("source_state") or {})
    result={}
    for status in statuses:
        sid=status["id"]
        state=status["state"]
        if state not in FIELDS:
            state="invalid"
        current=dict(previous_state.get(sid) or {})
        if state!="disabled":
            counters=dict(sources.get(sid) or {})
            for field in FIELDS:
                counters.setdefault(field,0)
            counters[state]+=1
            counters["retry_attempts"]=counters.get("retry_attempts",0)+int(status.get("attempts",0)==2)
            counters["last_checked_at"]=checked_at
            sources[sid]=counters
            current["last_checked_at"]=checked_at
            current["last_state"]=state
            current["consecutive_failures"]=0 if state=="ok" else min(9999,int(current.get("consecutive_failures",0))+1)
            if state=="ok":
                current["last_success_at"]=checked_at
        else:
            current.setdefault("consecutive_failures",0)
            current.setdefault("last_state","disabled")
        result[sid]=current
    record["sources"]=sources
    days[today_key]=record
    # Keep vanished/deselected sources as historic observations, but current
    # state is only for the present catalog so the UI doesn't invent activity.
    metrics={}
    for sid,state in result.items():
        ok=all_checks=0
        for day in days.values():
            counter=day.get("sources",{}).get(sid,{})
            ok+=counter.get("ok",0)
            all_checks+=sum(counter.get(k,0) for k in FIELDS if k!="disabled")
        metrics[sid]={
            "observed_checks":all_checks,
            "successful_checks":ok,
            "observed_success_pct":round(100*ok/all_checks,1) if all_checks else None,
            "consecutive_failures":state.get("consecutive_failures",0),
            "last_success_at":state.get("last_success_at"),
            "last_state":state.get("last_state"),
        }
    report={
        "schema":1,
        "updated_at":checked_at,
        "retention_days":keep_days,
        "history_start_day":min(days) if days else None,
        "history_end_day":max(days) if days else None,
        "days":dict(sorted(days.items())),
        "source_state":result,
        "notice":"Daily aggregates of actual observed RSS fetch attempts since this ledger was introduced; does not represent 180 days of historical checks until 180 days have elapsed. Disabled feeds do not count as failures. No article content stored.",
    }
    return report,metrics


def write_report(report,path=HISTORY_PATH):
    out=Path(path)
    out.parent.mkdir(parents=True,exist_ok=True)
    temp=out.with_suffix(out.suffix+".tmp")
    temp.write_text(json.dumps(report,ensure_ascii=False,sort_keys=True,indent=2)+"\n",encoding="utf-8")
    temp.replace(out)


if __name__=="__main__":
    current=json.loads(HISTORY_PATH.read_text(encoding="utf-8")) if HISTORY_PATH.exists() else {}
    print("Source history days:",len(current.get("days",{})))
    print("Source states:",len(current.get("source_state",{})))

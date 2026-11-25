#!/usr/bin/env python3
"""Owner-only aggregate report. No free text or identifiers in output."""
import os
import sys
from pathlib import Path
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from services.feedback_gateway import CHOICES, REPO, TITLE, parse_issue_body, github_request

def aggregate(issues, collector):
    scores=Counter()
    liked=Counter()
    seen=set()
    comments=0
    for issue in issues:
        if issue.get("title")!=TITLE or issue.get("pull_request") or issue.get("user",{}).get("login")!=collector:
            continue
        number=issue.get("number")
        if type(number) is not int or number in seen:
            continue
        data=parse_issue_body(issue.get("body"))  # fail closed on invalid collector issue
        seen.add(number)
        scores[data["rating_tenths"]]+=1
        liked.update(data["liked"])
        comments+=bool(data["feedback"])
    count=sum(scores.values())
    average=(Decimal(sum(k*v for k,v in scores.items()))/Decimal(count*10)).quantize(Decimal("0.01"),rounding=ROUND_HALF_UP) if count else None
    return {"count":count,"average":str(average) if average is not None else None,"scores":dict(sorted(scores.items())),"liked":{key:liked[key] for key in sorted(CHOICES)},"with_feedback":comments}

def main():
    token=os.environ.get("GH_TOKEN") or os.environ.get("PF_FEEDBACK_GITHUB_TOKEN")
    collector=os.environ.get("PF_FEEDBACK_COLLECTOR_LOGIN","").strip()
    if not token or not collector:
        raise SystemExit("Configure GH_TOKEN and PF_FEEDBACK_COLLECTOR_LOGIN (exact collector account).")
    issues=[]
    for page in range(1,101):
        rows=github_request(f"/repos/{REPO}/issues?state=all&per_page=100&page={page}&sort=created&direction=asc",token)
        if not isinstance(rows,list):raise RuntimeError("unexpected response")
        issues.extend(rows)
        if len(rows)<100:break
    else:raise RuntimeError("pagination ceiling reached; no partial totals")
    result=aggregate(issues,collector)
    lines=["# PoliticsFeed – Feedback","",f"Antworten: {result['count']}",f"Durchschnitt: {result['average'] or '–'} / 5,0",f"Mit Freitext: {result['with_feedback']}","","## Mehrfachauswahl","","| Funktion | Stimmen | Anteil |","|---|---:|---:|"]
    for k,v in result["liked"].items():
        pct=f"{100*v/result['count']:.1f} %" if result["count"] else "–"
        lines.append(f"| {k} | {v} | {pct} |")
    lines.extend(["","## Bewertungsverteilung","","| Punkte | Anzahl |","|---:|---:|"])
    for score in range(1,51):
        lines.append(f"| {score/10:.1f} | {result['scores'].get(score,0)} |")
    lines.extend(["","Mehrfachauswahl: Anteile können zusammen über 100 % ergeben. Antworten sind freiwillig und nicht repräsentativ. Freitexte ausschließlich in privaten Issues lesen."])
    report="\n".join(lines)+"\n"
    summary=os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary,"a",encoding="utf-8") as f:f.write(report)
    else:print(report)

if __name__=="__main__":main()

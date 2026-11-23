#!/usr/bin/env python3
"""Replay a reviewed, local source-label intake. Dry-run unless --apply is explicit.

No network requests, officeholder/contact imports, legal-status assertions or
automatic entity merges. Full party status and source completeness stay separate.
"""
import argparse
import copy
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
from party_catalog import ROOT, PARTIES, load, normalized, slug, https, validate, report

REGISTERS=ROOT/'config/party-registers.json'
KINDS={'registered_name','parliamentary_label','electoral_label','manifesto_directory_name'}
GENERIC_LABELS={'independent','independents','others','other','-','non-partisans','non-partisan','independent deputies','party-list representatives','representatives of ethnic minorities','groups of citizens of turkmenistan'}

def day(value):
    if not isinstance(value,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',value):raise ValueError('Expected ISO calendar date')
    return dt.date.fromisoformat(value)

def merge(batch,countries,database,registers):
    if batch.get('schema')!=1 or not isinstance(batch.get('groups'),list) or not 1<=len(batch['groups'])<=50:
        raise ValueError('Invalid source-label intake')
    checked=day(batch.get('checked_on'));data=copy.deepcopy(database);refs=copy.deepcopy(registers)
    existing={p['id']:p for p in data['parties']};names={(p['country'],normalized(p['official_name'])):p for p in data['parties']};seen_countries=set();added=[]
    for group in batch['groups']:
        code=group.get('country');kind=group.get('entity_kind');source=group.get('source',{});rows=group.get('records')
        if code not in countries['codes'] or code in seen_countries or kind not in KINDS:raise ValueError('Invalid/duplicate country or evidence kind')
        seen_countries.add(code)
        if not https(source.get('url','')) or not source.get('authority') or not source.get('scope_note') or not re.fullmatch('[a-f0-9]{64}',source.get('snapshot_sha256','')):
            raise ValueError('Missing qualified source evidence')
        accessed=day(source.get('accessed_on'))
        if accessed>checked or (source.get('election_on') and day(source['election_on'])>accessed):raise ValueError('Source/event date exceeds intake date')
        if not isinstance(rows,list) or not 1<=len(rows)<=1000:raise ValueError('Invalid intake size')
        seen=set()
        for row in rows:
            name=row.get('name');short=row.get('short_name');key=row.get('source_key')
            if not isinstance(name,str) or not 2<=len(name.strip())<=300 or name!=name.strip() or normalized(name) in seen:raise ValueError('Invalid/duplicate source label')
            if name.casefold() in GENERIC_LABELS:raise ValueError('Generic non-party category')
            seen.add(normalized(name))
            if short is not None and (not isinstance(short,str) or not 1<=len(short)<=90):raise ValueError('Invalid short label')
            if key is not None and (not isinstance(key,str) or not re.fullmatch('[a-z0-9._-]{2,90}',key)):raise ValueError('Unsafe source key')
            digest=hashlib.sha256(name.encode()).hexdigest()[:10];pid='pf:'+code.lower()+':'+(key or (slug(name) or 'name')+'-'+digest)
            prior=names.get((code,normalized(name)))
            if prior:
                if prior['id']!=pid or prior['source']['url']!=source['url']:raise ValueError('Existing identity needs explicit reconciliation: '+name)
                continue
            if pid in existing:raise ValueError('Existing ID conflicts with source label')
            aliases=[name]
            if short and short not in aliases:aliases.append(short)
            match=re.search(r'\s+\(([A-Z][A-Za-z0-9-]{1,14})\)$',name)
            if match:
                for alias in [name[:match.start()].strip(),match.group(1)]:
                    if alias not in aliases:aliases.append(alias)
                short=short or match.group(1)
            provenance={k:v for k,v in source.items() if k!='authority'}
            provenance['type']='inter_parliamentary_election_report' if 'data.ipu.org/' in source['url'] else {'registered_name':'official_registry_name_candidate','parliamentary_label':'official_parliamentary_label_candidate','electoral_label':'official_election_label_candidate','manifesto_directory_name':'official_manifesto_directory_name_candidate'}[kind]
            p={'id':pid,'country':code,'jurisdiction':row.get('jurisdiction','unknown'),'entity_kind':kind,'official_name':name,'short_name':short,'aliases':aliases,
               'search_tags':[{'term':a,'match_mode':'exact_phrase','origin':'official_source_label_unverified'} for a in aliases],
               'social_accounts':[],'social_status':'not_verified','party_status':'not_verified','record_status':'seeded_from_primary_source',
               'valid_from':None,'valid_to':None,'source':provenance,'review':{'last_checked_on':source['accessed_on'],'next_check_on':(accessed+dt.timedelta(days=30)).isoformat(),'method':'name_read_from_dated_primary_source_snapshot','manual_review_required':True}}
            existing[pid]=p;names[(code,normalized(name))]=p;data['parties'].append(p);added.append(pid)
        if not any(r['country']==code and r['url']==source['url'] for r in refs['registries']):
            refs['registries'].append({'country':code,'authority':source['authority'],'title':'Source-label intake · '+kind,'url':source['url'],
                'record_type':'inter_parliamentary_election_report_not_national_party_register' if 'data.ipu.org/' in source['url'] else 'source_label_reference_not_legal_status_audit',
                'national_scope':source['scope_note'],'accessed_on':source['accessed_on'],'status':'reference_verified','intake':'manual_primary_source_name_review'})
        for entry in refs['registries']:
            if entry['country']==code and entry['url']==source['url'] and entry.get('intake')=='reviewed_primary_source_name_intake':entry['intake']='manual_primary_source_name_review'
    data['version']=batch.get('release',data['version']);data['generated_on']=batch['checked_on']
    refs['updated_on']=batch['checked_on'];refs['countries_with_primary_source_lead']=len({entry['country'] for entry in refs['registries']})
    problems=validate(countries,data)
    if problems:raise ValueError('; '.join(problems[:8]))
    return data,refs,added

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--input',type=Path,required=True);parser.add_argument('--apply',action='store_true');args=parser.parse_args()
    if args.input.stat().st_size>3_000_000:raise ValueError('Intake file exceeds size limit')
    countries,database=load();registers=json.loads(REGISTERS.read_text());batch=json.loads(args.input.read_text());data,refs,added=merge(batch,countries,database,registers)
    print(json.dumps({'added_names':len(added),'names_after':len(data['parties']),'countries_after':len({p['country'] for p in data['parties']}),'applied':args.apply}))
    if args.apply:
        PARTIES.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');REGISTERS.write_text(json.dumps(refs,ensure_ascii=False,indent=2)+'\n');report(countries,data,today=day(batch['checked_on']),write=True)

if __name__=='__main__':main()

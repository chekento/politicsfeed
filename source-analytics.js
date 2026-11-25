"use strict";
/* Counts describe collection and transport, never political reliability. */
(function(){
 const n=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
 const states=["ok","failed","blocked","rate_limited","invalid","unknown","disabled"];
 function summarize(catalog,snapshot,countries=[]){
  const sources=Array.isArray(catalog?.sources)?catalog.sources:[],articles=Array.isArray(snapshot?.articles)?snapshot.articles:[];
  const observed=new Map((snapshot?.sources||[]).map(s=>[s.id,s]));
  const counts=Object.fromEntries(states.map(k=>[k,0])),bySource=new Map();
  for(const article of articles)bySource.set(article.source_id,(bySource.get(article.source_id)||0)+1);
  const rows=sources.map(source=>{
   const status=observed.get(source.id),state=!source.enabled?"disabled":states.includes(status?.state)&&status.state!=="disabled"?status.state:"unknown";
   counts[state]++;return {source,status,state,count:bySource.get(source.id)||0};
  });
  const enabled=rows.filter(r=>r.source.enabled),checked=enabled.filter(r=>r.state!=="unknown");
  const coverage=[...new Set(enabled.map(r=>r.source.country).filter(c=>countries.includes(c)))].sort();
  return {rows,counts,total:sources.length,enabled:enabled.length,checked:checked.length,success:checked.length?100*counts.ok/checked.length:null,coverage,articles:articles.length};
 }
 function observedWindow(data,limit){
  const rows=Object.entries(data?.days||{}).filter(([day])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+'T00:00:00Z'))).sort(([a],[b])=>a.localeCompare(b));
  if(!rows.length)return [];
  const end=Date.parse(rows.at(-1)[0]+'T00:00:00Z'),cutoff=end-(Math.max(1,limit)-1)*86400000;
  return rows.filter(([day])=>Date.parse(day+'T00:00:00Z')>=cutoff);
 }
 function history(data,limit=7){
  return observedWindow(data,limit)
   .map(([day,row])=>({day,count:n(row.observed_new_titles),official:n(row.official_titles),media:n(row.media_titles)}));
 }
 function healthDays(data,id,limit=7){
  return observedWindow(data,limit).map(([day,row])=>{
   const record=row.sources?.[id];if(!record)return {day,success:null,checks:0};
   const ok=n(record.ok),checks=ok+n(record.failed)+n(record.blocked)+n(record.rate_limited)+n(record.invalid);
   return {day,success:checks?100*ok/checks:null,checks};
  });
 }
function coverageMatrix(codes,catalog,snapshot,partyCoverage){
 const countries=[...new Set(codes)],known=new Set(countries);
 const rows=new Map(countries.map(country=>[country,{country,configured:0,enabled:0,observedOk:0,observedProblems:0,partyCandidates:null}]));
 const sources=Array.isArray(catalog?.sources)?catalog.sources:[];
 const observed=new Map((Array.isArray(snapshot?.sources)?snapshot.sources:[]).map(row=>[row.id,row.state]));
 const parties=Array.isArray(partyCoverage?.country_rows)?partyCoverage.country_rows:[];
 let international=0;
 for(const s of sources){
  if(s.country==="GLOBAL"){if(s.enabled===true)international++;continue;}
  const r=rows.get(s.country);if(!r)continue;
  r.configured++;
  if(s.enabled!==true)continue;
  r.enabled++;
  const status=observed.get(s.id);
  if(status==="ok")r.observedOk++;
  else if(["failed","blocked","rate_limited","invalid"].includes(status))r.observedProblems++;
 }
 for(const p of parties){if(known.has(p.country)&&Number.isSafeInteger(p.candidate_records)&&p.candidate_records>=0)rows.get(p.country).partyCandidates=p.candidate_records;}
 const result=[...rows.values()].map(r=>({...r,newsGap:r.enabled===0,partyGap:r.partyCandidates===null?null:r.partyCandidates===0}));
 return {rows:result,international,nationalFeedCountries:result.filter(r=>!r.newsGap).length,observedCountries:result.filter(r=>r.observedOk>0).length,partyCountries:result.filter(r=>r.partyCandidates>0).length,partyKnownCountries:result.filter(r=>r.partyCandidates!==null).length,dualGaps:result.filter(r=>r.newsGap&&r.partyGap===true).length};
}
 const api=Object.freeze({summarize,history,healthDays,coverageMatrix});
 if(typeof window!=="undefined")window.PoliticsSourceAnalytics=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

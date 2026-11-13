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
 const api=Object.freeze({summarize,history,healthDays});
 if(typeof window!=="undefined")window.PoliticsSourceAnalytics=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

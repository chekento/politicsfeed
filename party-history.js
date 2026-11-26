"use strict";
(function(){
function validate(data,countries){
 const day=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const text=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
 const norm=v=>v.normalize("NFKC").trim().replace(/\s+/gu," ").toLowerCase();
 const url=v=>typeof v==="string"&&v.length<=2000&&/^https:\/\/[a-z0-9]+(?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9]+(?:[a-z0-9-]*[a-z0-9])?)+\/[^\s\\<>]*$/i.test(v);
 if(data?.schema!==1||data.scope!=="historical_events_only"||!day(data.checked_on)||!Array.isArray(data.records)||data.records.length>10000)throw Error("party history schema");
 const ids=new Set();
 for(const r of data.records){
  const precision=r?.precision;
  const first=precision==="year"?r.event_on+"-01-01":precision==="month"?r.event_on+"-01":r?.event_on;
  if(!r||!countries.includes(r.country)||!["day","month","year"].includes(precision)||!day(first)||typeof r.event_on!=="string"||r.event_on.length!==({day:10,month:7,year:4}[precision])||!["foundation","merger","split","rename","dissolution"].includes(r.kind)||r.id!=="party-event-"+r.country.toLowerCase()+"-"+r.event_on+"-"+r.kind&&!(typeof r.id==="string"&&r.id.startsWith("party-event-"+r.country.toLowerCase()+"-"+r.event_on+"-"+r.kind+"-")&&/^[a-z0-9-]{1,120}$/.test(r.id))||ids.has(r.id)||!r.source||!url(r.source.url)||!text(r.source.authority,200)||!["public_history","public_broadcaster_history","court_notice","parliament_history","party_history","electoral_authority"].includes(r.source.kind)||!day(r.source.checked_on)||first>r.source.checked_on||r.source.checked_on>data.checked_on||!text(r.scope_note,500))throw Error("party history record");
  for(const side of [r.before,r.after]){
   if(!Array.isArray(side)||side.length>50||side.some(s=>!text(s,300))||new Set(side.map(norm)).size!==side.length)throw Error("party history labels");
  }
  const b=r.before.length,a=r.after.length;
  if(!({foundation:b===0&&a===1,merger:b>=2&&a===1,split:b===1&&a>=1,rename:b===1&&a===1&&norm(r.before[0])!==norm(r.after[0]),dissolution:b===1&&a===0}[r.kind]))throw Error("party history participants");
  ids.add(r.id);
 }
 return data;
}
function search(data,{country="ALL",kind="ALL",query=""}={}){
 const fold=v=>String(v??"").normalize("NFKC").toLowerCase().trim();
 const terms=fold(query).slice(0,500).split(/\s+/u).filter(Boolean);
 return (data?.records||[]).filter(r=>(country==="ALL"||r.country===country)&&(kind==="ALL"||r.kind===kind)&&terms.every(t=>[...r.before,...r.after,r.country,r.event_on,r.source.authority].some(s=>fold(s).includes(t)))).slice().sort((a,b)=>b.event_on.localeCompare(a.event_on)||a.id.localeCompare(b.id));
}
const api=Object.freeze({validate,search});
if(typeof module==="object"&&module.exports)module.exports=api;else window.PoliticsPartyHistory=api;
})();

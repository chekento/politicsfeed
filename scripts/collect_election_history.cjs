"use strict";
// Historical election observations. No inferred results, party matches or publication.
function collectHistory(snapshots,codes){
 const day=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
 const byCountry=new Map(codes.map(c=>[c,new Map()]));
 const licence="https://creativecommons.org/licenses/by-nc-sa/4.0/";
 for(const s of snapshots){
  if(s?.schema!==1||!day(s.checked_on)||s.publisher!=="Inter-Parliamentary Union"||s.licence!==licence||!Array.isArray(s.records)||s.records.length>codes.length)throw Error("archive source");
  const seen=new Set();
  for(const r of s.records){
   if(!r||!byCountry.has(r.country)||seen.has(r.country)||!/^[A-Z]{2}-LC[0-9]{2}-E[0-9]{8}$/.test(r.id)||!r.id.startsWith(r.country+"-")||!day(r.start)||!day(r.end)||r.start>r.end||r.end>s.checked_on||typeof r.provisional!=="boolean"||!Array.isArray(r.rows)||r.rows.length>500)throw Error("archive election record");
   const names=new Set();
   for(const row of r.rows){
    if(!row||typeof row.name!=="string"||!row.name.trim()||row.name.length>300||names.has(row.name)||!(row.seats===null||Number.isInteger(row.seats)&&row.seats>=0&&row.seats<=99999))throw Error("archive seat row");
    names.add(row.name);
   }
   seen.add(r.country);
   const normalized=canonical({country:r.country,id:r.id,start:r.start,end:r.end,provisional:r.provisional,rows:[...r.rows].sort((a,b)=>a.name.localeCompare(b.name,"en")).map(row=>({name:row.name,seats:row.seats}))});
   const key=JSON.stringify(normalized);
   const map=byCountry.get(r.country);
   if(!map.has(key))map.set(key,{record:normalized,observed_on:[]});
   const entry=map.get(key);if(!entry.observed_on.includes(s.checked_on))entry.observed_on.push(s.checked_on);
  }
 }
 const countries=[];
 for(const [country,map] of byCountry){
  if(!map.size)continue;
  const revisions=[...map.values()].map(e=>({...e,observed_on:e.observed_on.sort()})).sort((a,b)=>b.record.start.localeCompare(a.record.start)||a.record.id.localeCompare(b.record.id)||JSON.stringify(a.record).localeCompare(JSON.stringify(b.record),"en"));
  countries.push({country,publisher:"Inter-Parliamentary Union",licence,revisions});
 }
 countries.sort((a,b)=>a.country.localeCompare(b.country));
 return {schema:1,status:"historical_source_observations",countries};
}
module.exports={collectHistory};
if(require.main===module){const fs=require("node:fs"),{codes}=require("../config/countries.json");const paths=process.argv.slice(2);if(!paths.length)throw Error("Supply one or more locally preserved parliamentary source snapshots");const result=collectHistory(paths.map(p=>JSON.parse(fs.readFileSync(p,"utf8"))),codes);process.stdout.write(JSON.stringify(result,null,2)+"\n");}

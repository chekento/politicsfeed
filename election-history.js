"use strict";
(function(){
function validateManifest(data,codes){
 const day=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 if(data?.schema!==1||data.status!=="published_reviewed"||data.publisher!=="Inter-Parliamentary Union"||data.licence!=="https://creativecommons.org/licenses/by-nc-sa/4.0/"||typeof data.rights_basis!=="string"||!data.rights_basis.trim()||data.rights_basis.length>500||!day(data.reviewed_on)||!Array.isArray(data.countries)||data.countries.length>codes.length)throw Error("archive manifest not approved");
 const seen=new Set();
 for(const r of data.countries){
  if(!r||!codes.includes(r.country)||seen.has(r.country)||typeof r.sha256!=="string"||!/^[a-f0-9]{64}$/.test(r.sha256)||r.file!==r.country+"-"+r.sha256+".json"||!Number.isSafeInteger(r.bytes)||r.bytes<1||r.bytes>512*1024||!Number.isSafeInteger(r.revision_count)||r.revision_count<1||r.revision_count>500||!Number.isSafeInteger(r.election_count)||r.election_count<1||r.election_count>r.revision_count||!day(r.first_election)||!day(r.last_election)||r.first_election>r.last_election||r.last_election>data.reviewed_on)throw Error("archive country index");
  seen.add(r.country);
 }
 return data;
}
function validateCountry(data,entry,manifest){
 const day=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 if(data?.schema!==1||data.country!==entry.country||data.publisher!==manifest.publisher||data.licence!==manifest.licence||!Array.isArray(data.revisions)||data.revisions.length!==entry.revision_count)throw Error("country archive");
 const ids=new Set(),revisions=new Set(),dates=[];
 for(const e of data.revisions){
  const r=e?.record;
  if(!r||r.country!==entry.country||typeof r.id!=="string"||!/^[A-Z]{2}-LC[0-9]{2}-E[0-9]{8}$/.test(r.id)||!r.id.startsWith(r.country+"-")||!day(r.start)||!day(r.end)||r.start>r.end||typeof r.provisional!=="boolean"||!Array.isArray(r.rows)||r.rows.length>500||!Array.isArray(e.observed_on)||!e.observed_on.length||e.observed_on.length>1000||e.observed_on.some((d,i)=>!day(d)||d<r.end||d>manifest.reviewed_on||i>0&&d<=e.observed_on[i-1]))throw Error("historical result");
  const labels=new Set();
  for(const row of r.rows){
   if(!row||typeof row.name!=="string"||!row.name.trim()||row.name.length>300||labels.has(row.name)||!(row.seats===null||Number.isInteger(row.seats)&&row.seats>=0&&row.seats<=99999))throw Error("historical seats");
   labels.add(row.name);
  }
  const fingerprint=JSON.stringify([r.id,r.start,r.end,r.provisional,[...r.rows].sort((a,b)=>a.name.localeCompare(b.name,"en")).map(x=>[x.name,x.seats])]);
  if(revisions.has(fingerprint))throw Error("duplicate historical result");
  revisions.add(fingerprint);ids.add(r.id);dates.push(r.start,r.end);
 }
 if(ids.size!==entry.election_count||dates.sort()[0]!==entry.first_election||dates.at(-1)!==entry.last_election)throw Error("archive index mismatch");
 return data;
}
function compareResults(before,after){
 if(!before||!after||before.country!==after.country)throw Error("country mismatch");
 const a=new Map(before.rows.map(r=>[r.name,r.seats])),b=new Map(after.rows.map(r=>[r.name,r.seats]));
 const rows=[...new Set([...a.keys(),...b.keys()])].sort((x,y)=>x.localeCompare(y,"en")).map(name=>{
  const old=a.has(name)?a.get(name):null,next=b.has(name)?b.get(name):null;
  return {name,before:old,after:next,before_listed:a.has(name),after_listed:b.has(name),delta:old===null||next===null?null:next-old};
 });
 return {kind:before.id===after.id?"same_election_revision":"different_elections_exact_labels_only",rows};
}
  const api=Object.freeze({validateManifest,validateCountry,compareResults});
  if(typeof module==="object"&&module.exports)module.exports=api;else window.PoliticsElectionHistory=api;
})();

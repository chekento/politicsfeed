"use strict";
// Deterministic offline conversion into the existing party record shape; no production writes.
function buildHistoricalDelta(batch,coverage){
 const day=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const normalize=x=>x.normalize("NFKC").trim().toLowerCase().replace(/\s+/gu," ");
 function stableHash(s){let h=14695981039346656037n;for(const ch of s){h=BigInt.asUintN(64,(h^BigInt(ch.codePointAt(0)))*1099511628211n)}return h.toString(16).padStart(16,"0")}
 if(batch.schema!==1||batch.status!=="staged_not_published"||!day(batch.created_on)||!Array.isArray(batch.countries)||!Array.isArray(coverage.country_rows))throw Error("batch");
 const empty=new Set(coverage.country_rows.filter(r=>r.candidate_records===0).map(r=>r.country)),seen=new Set(),ids=new Set(),countries=new Set(),records=[];
 for(const row of batch.countries){
  const s=row.source;
  if(!empty.has(row.country)||countries.has(row.country)||!/^[A-Z]{2}$/.test(row.country)||!day(row.election_on)||!day(s?.accessed_on)||row.election_on>s.accessed_on||s.accessed_on>batch.created_on||typeof s.publisher!=="string"||!s.publisher||typeof s.rights!=="string"||!s.rights||typeof s.scope_note!=="string"||!s.scope_note||typeof s.url!=="string"||!/^https:\/\/[a-z0-9.-]+(?:\/[^\s\\]*)?$/i.test(s.url)||!Array.isArray(row.labels)||!row.labels.length)throw Error("country evidence "+row.country);
  countries.add(row.country);
  for(const label of row.labels){
   if(typeof label!=="string"||label.trim()!==label||label.length<2||label.length>240||/^(independents?|others?|non.partisan)$/i.test(label))throw Error("label");
   const key=row.country+":"+normalize(label);
   const id="historic:"+row.country.toLowerCase()+":"+stableHash(key);
   if(seen.has(key)||ids.has(id))throw Error("duplicate or ID collision "+key);
   seen.add(key);ids.add(id);
   records.push({id,country:row.country,jurisdiction:"unknown",official_name:label,short_name:null,aliases:[label],search_tags:[{term:label,match_mode:"exact_phrase",origin:"historical_electoral_label"}],entity_kind:"electoral_label",party_status:"not_verified",record_status:"candidate_unverified",social_accounts:[],social_status:"not_verified",valid_from:null,valid_to:null,source:{url:s.url,type:"historical_election_archive",publisher:s.publisher,accessed_on:s.accessed_on,election_on:row.election_on,licence_basis:s.rights,scope_note:s.scope_note},review:{last_checked_on:null,next_check_on:null,method:"pending_source_and_rights_review",manual_review_required:true}});
  }
 }
 if(records.length!==batch.label_count||countries.size!==batch.country_count)throw Error("declared totals");
 records.sort((a,b)=>a.id.localeCompare(b.id,"en"));
 return {schema:1,status:"staging_only_not_verified",created_on:batch.created_on,record_count:records.length,country_count:countries.size,records};
}
module.exports={buildHistoricalDelta};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));process.stdout.write(JSON.stringify(buildHistoricalDelta(read("data/staging/historical-electoral-labels-20261125.json"),read("data/party-coverage.json")),null,2)+"\n");}

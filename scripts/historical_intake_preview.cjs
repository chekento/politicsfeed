"use strict";
// Offline review adapter; never writes or activates production catalogue data.
function previewHistorical(batch,coverage){
 const validCodes=new Set(coverage.country_rows.filter(x=>x.candidate_records===0).map(x=>x.country));
 if(batch.schema!==1||batch.status!=="staged_not_published"||!Array.isArray(batch.countries))throw Error("Invalid batch");
 const seen=new Set(),countries=new Set(),records=[];
 const isoDay=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 for(const c of batch.countries){
  if(!validCodes.has(c.country)||countries.has(c.country))throw Error("Country no longer empty or duplicate: "+c.country);
  countries.add(c.country);
  if(!isoDay(c.election_on)||!isoDay(c.source?.accessed_on)||c.election_on>c.source.accessed_on||!c.source?.rights||!c.source?.publisher||!c.source?.scope_note||!Array.isArray(c.labels)||!c.labels.length)throw Error("Invalid evidence");
  if(typeof c.source.url!=="string"||!/^https:\/\/[a-z0-9.-]+(?:\/[^\s\\]*)?$/i.test(c.source.url))throw Error("Invalid source URL");
  for(const name of c.labels){
   if(typeof name!=="string"||name.trim()!==name||name.length<2||name.length>240||/^(independents?|others?)$/i.test(name))throw Error("Invalid label");
   const key=c.country+":"+name.normalize("NFKC").toLowerCase();
   if(seen.has(key))throw Error("Duplicate label");
   seen.add(key);
   records.push({country:c.country,name,election_on:c.election_on,evidence:c.source,entity_kind:"electoral_label",party_status:"not_verified",record_status:"candidate_unverified",publishable:false,review_required:true});
  }
 }
 if(records.length!==batch.label_count||countries.size!==batch.country_count)throw Error("Declared totals disagree");
 return {schema:1,status:"review_only_not_published",record_count:records.length,country_count:countries.size,records};
}
module.exports={previewHistorical};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));process.stdout.write(JSON.stringify(previewHistorical(read("data/staging/historical-electoral-labels-20261125.json"),read("data/party-coverage.json")),null,2)+"\n");}

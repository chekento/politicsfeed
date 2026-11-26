"use strict";
// Generate a separate static country archive; deliberately not a deployment tool.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {collectHistory}=require("./collect_election_history.cjs");
const {codes}=require("../config/countries.json");
function exportHistory(history,output){
 if(history.schema!==1||history.status!=="historical_source_observations")throw Error("history");
 // New empty destination only. Never delete or overwrite existing historical packages.
 fs.mkdirSync(output,{recursive:false});
 const countries=[];
 for(const country of history.countries){
  if(!codes.includes(country.country))throw Error("country");
  const bytes=Buffer.from(JSON.stringify({schema:1,...country})+"\n");
  if(bytes.length>512*1024)throw Error("Country history exceeds byte budget; split into dated pages");
  const sha256=crypto.createHash("sha256").update(bytes).digest("hex");
  const file=country.country+"-"+sha256+".json";
  fs.writeFileSync(path.join(output,file),bytes,{flag:"wx"});
  countries.push({country:country.country,file,sha256,bytes:bytes.length,revision_count:country.revisions.length,election_count:new Set(country.revisions.map(e=>e.record.id)).size,first_election:country.revisions.map(e=>e.record.start).sort()[0],last_election:country.revisions.map(e=>e.record.end).sort().at(-1)});
 }
 const manifest={schema:1,status:"review_only_not_deployed",publisher:"Inter-Parliamentary Union",licence:"https://creativecommons.org/licenses/by-nc-sa/4.0/",countries};
 fs.writeFileSync(path.join(output,"manifest.json"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});
 return manifest;
}
module.exports={exportHistory};
if(require.main===module){
 const [output,...inputs]=process.argv.slice(2);
 if(!output||!inputs.length)throw Error("Usage: node scripts/export_election_history.cjs NEW_OUTPUT_DIRECTORY SNAPSHOT.json [SNAPSHOT.json ...]");
 const history=collectHistory(inputs.map(p=>JSON.parse(fs.readFileSync(p,"utf8"))),codes);
 const manifest=exportHistory(history,path.resolve(output));
 console.log(manifest.countries.length+" country packages generated locally; no deployment");
}

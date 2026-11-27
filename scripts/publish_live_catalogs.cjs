// Build static, independently replaceable datasets after editorial review.
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const live=require("../live-catalog.js");
const {codes}=require("../config/countries.json");
const root=path.resolve(__dirname,"..");
const json=file=>JSON.parse(fs.readFileSync(path.join(root,file),"utf8"));

const payloads={
    regions:()=>({
      directory:json("config/regions.json"),
      boundaries:json("data/geo/germany-districts.geojson"),
      municipalities:Object.fromEntries(Array.from({length:16},(_,index)=>{
        const state=String(index+1).padStart(2,"0");
        return [state,json("data/geo/germany-municipalities/"+state+".json")];
      }))
    }),
    elections:()=>({calendar:json("data/elections/calendar.json"),parliaments:json("data/elections/parliaments.json"),institutions:json("data/elections/institutions.json"),europe:json("data/elections/european-parliament.json"),europeSeries:json("data/elections/europe-series.json"),campaign:json("data/elections/campaign.json")}),
    parties:()=>({registry:json("data/parties.json"),coverage:json("data/party-coverage.json"),history:json("data/party-history.json")}),
    governments:()=>({registry:json("data/governments.json"),chronicle:json("data/government-events.json"),legislatures:json("data/legislatures.json"),cabinets:json("data/cabinets.json"),cabinetHistory:json("data/cabinet-history.json"),coalitions:json("data/coalitions.json")})
};

function loadPayload(dataset){
  if(!Object.hasOwn(payloads,dataset))throw Error("Unknown dataset: "+dataset);
  return payloads[dataset]();
}

function publish(output,issuedAt, selected=Object.keys(live.limits)){
  const directory=path.join(output,"v1");
  const files=selected.map(dataset=>{
    const payload=loadPayload(dataset);
    const envelope={schema:1,dataset,published_at:issuedAt,payload};
    live.validate(envelope,dataset,codes);
    const file=path.join(directory,dataset+".json");
    if(fs.existsSync(file)){
      const previous=JSON.parse(fs.readFileSync(file,"utf8"));
      const old=live.validate(previous,dataset,codes),next=live.prepare(dataset,payload,codes);
      if(JSON.stringify(previous.payload)===JSON.stringify(payload))return {file,dataset};
      if(previous.published_at>=issuedAt||live.isOlder(next,old))throw Error("Refusing an older revision: "+dataset);
    }
    const data=Buffer.from(JSON.stringify(envelope)+"\n");
    if(data.length>live.limits[dataset])throw Error("Dataset exceeds byte budget: "+dataset);
    return {file,dataset,data};
  });
  fs.mkdirSync(directory,{recursive:true});
  for(const {file,dataset,data} of files){
    if(!data){console.log(dataset+": unchanged");continue}
    const temp=file+"."+crypto.randomUUID()+".tmp";
    try{fs.writeFileSync(temp,data,{flag:"wx",mode:0o644});fs.renameSync(temp,file)}
    finally{fs.rmSync(temp,{force:true})}
    console.log(dataset+": "+data.length+" bytes");
  }
}
if(require.main===module){
  const [output,issuedAt,...datasets]=process.argv.slice(2);
  if(!output||!issuedAt||new Set(datasets).size!==datasets.length){
    console.error("node scripts/publish_live_catalogs.cjs OUTPUT YYYY-MM-DDTHH:mm:ss.sssZ [elections parties governments regions]");
    process.exitCode=2;
  }else{
    try{publish(path.resolve(output),issuedAt,datasets.length?datasets:undefined)}
    catch(error){console.error(error.message);process.exitCode=1}
  }
}
module.exports={publish,loadPayload};

// Build static, independently replaceable datasets after editorial review.
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const live=require("../live-catalog.js");
const {MAX_BYTES,validate:validateSnapshot}=require("../snapshot-sync.js");
const {codes}=require("../config/countries.json");
const root=path.resolve(__dirname,"..");
const json=file=>JSON.parse(fs.readFileSync(path.resolve(root,file),"utf8"));

function newsPayload(catalog,snapshot,publication){
  validateSnapshot(snapshot);
  const selected=publication.source_ids;
  if(publication.schema!==1||!Array.isArray(selected)||!selected.length||
     selected.length!==new Set(selected).size)throw Error("Invalid news publication list");
  const catalogById=new Map(catalog.sources.map(row=>[row.id,row]));
  const statusById=new Map(snapshot.sources.map(row=>[row.id,row]));
  const sources=selected.map(id=>{
    const source=catalogById.get(id),status=statusById.get(id);
    if(!source?.enabled||!status||status.state==="disabled")throw Error("News source unavailable for publication: "+id);
    const {name,type,region,country,site,url,evidence,licence_url,attribution_name,rights_status,feed_hosts,link_hosts}=source;
    return {id,name,type,region,country,site,url,evidence,licence_url,attribution_name,rights_status,feed_hosts,link_hosts,enabled:true};
  });
  const status=selected.map(id=>{
    const {state,count,attempts,last_success_at}=statusById.get(id);
    return {id,state,count,attempts,last_success_at};
  });
  const articles=snapshot.articles.filter(article=>selected.includes(article.source_id))
    .map(({id,title,url,source_id,source_name,type,country,region,published_at,stale})=>
      ({id,title,url,source_id,source_name,type,country,region,published_at,stale}));
  const errors=status.filter(row=>row.state!=="ok").map(({id,state})=>({id,error:state}));
  return {catalog:{sources},snapshot:{schema:3,status:errors.length?"partial":"ok",checked_at:snapshot.checked_at,
    last_success_at:snapshot.last_success_at,articles,sources:status,errors}};
}

const payloads={
    news:()=>newsPayload(json("config/sources.json"),json("data/news.json"),json("config/live-news-publication.json")),
    regions:()=>({
      directory:json("config/regions.json"),
      boundaries:json("data/geo/germany-districts.geojson"),
      municipalities:Object.fromEntries(Array.from({length:16},(_,index)=>{
        const state=String(index+1).padStart(2,"0");
        return [state,json("data/geo/germany-municipalities/"+state+".json")];
      }))
    }),
    elections:()=>({calendar:json("data/elections/calendar.json"),parliaments:json("data/elections/parliaments.json"),institutions:json("data/elections/institutions.json"),europe:json("data/elections/european-parliament.json"),europeSeries:json("data/elections/europe-series.json"),campaign:json("data/elections/campaign.json"),international:json("data/elections/international.json")}),
    parties:()=>({registry:json("data/parties.json"),coverage:json("data/party-coverage.json"),history:json("data/party-history.json"),registration:json("data/party-registration.json")}),
    governments:()=>({registry:json("data/governments.json"),chronicle:json("data/government-events.json"),legislatures:json("data/legislatures.json"),cabinets:json("data/cabinets.json"),cabinetHistory:json("data/cabinet-history.json"),coalitions:json("data/coalitions.json")})
};

function loadPayload(dataset,newsSnapshot){
  if(!Object.hasOwn(payloads,dataset))throw Error("Unknown dataset: "+dataset);
  if(dataset==="news"&&newsSnapshot)
    return newsPayload(json("config/sources.json"),json(newsSnapshot),json("config/live-news-publication.json"));
  return payloads[dataset]();
}

function publish(output,issuedAt, selected=Object.keys(live.limits),newsSnapshot){
  const directory=path.join(output,"v1");
  const files=selected.map(dataset=>{
    const payload=loadPayload(dataset,newsSnapshot);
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
    if(data.length>(dataset==="news"?MAX_BYTES:live.limits[dataset]))throw Error("Dataset exceeds byte budget: "+dataset);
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
  const [output,issuedAt,...args]=process.argv.slice(2);
  const option=args.indexOf("--news-snapshot");
  const datasets=option<0?args:args.slice(0,option);
  const newsSnapshot=option<0?null:args[option+1];
  if(!output||!issuedAt||new Set(datasets).size!==datasets.length||
     option>=0&&(!newsSnapshot||newsSnapshot.startsWith("--")||option+2!==args.length||!datasets.includes("news"))){
    console.error("node scripts/publish_live_catalogs.cjs OUTPUT UTC_TIMESTAMP [elections parties governments regions news] [--news-snapshot PATH]");
    process.exitCode=2;
  }else{
    try{publish(path.resolve(output),issuedAt,datasets.length?datasets:undefined,newsSnapshot&&path.resolve(newsSnapshot))}
    catch(error){console.error(error.message);process.exitCode=1}
  }
}
module.exports={publish,loadPayload,newsPayload};

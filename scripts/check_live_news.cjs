"use strict";
// A health probe for either the local published file or its deployed HTTPS directory.
const fs=require("node:fs/promises");
const live=require("../live-catalog.js");
const {MAX_BYTES}=require("../snapshot-sync.js");
const {codes}=require("../config/countries.json");

function checkFreshness(packageData,maxAge=120,now=Date.now()){
  const {model}=live.validate(packageData,"news",codes,now);
  const age=now-Date.parse(model.snapshot.checked_at);
  if(age < -5*60*1000)throw Error("News snapshot is in the future");
  if(age > maxAge*60*1000)throw Error("News snapshot exceeds "+maxAge+" minutes");
  return {status:"ok",checked_at:model.snapshot.checked_at,published_at:packageData.published_at,
    age_minutes:Math.floor(Math.max(0,age)/60000),source_count:model.catalog.sources.length,
    article_count:model.snapshot.articles.length};
}

async function main([target,limit="120",...extra]){
  if(!target||extra.length||!/^\d{1,4}$/.test(limit)||Number(limit)<1)
    throw Error("Usage: node scripts/check_live_news.cjs PATH_OR_HTTPS_DIRECTORY [MAX_AGE_MINUTES]");
  let snapshot;
  if(target.startsWith("https://")){
    snapshot=await live.fetchPackage(live.directory(target)+"news.json","news",{signal:AbortSignal.timeout(12000)});
  }else{
    const file=await fs.open(target,"r");
    try{
      const buffer=Buffer.alloc(MAX_BYTES+1);
      let count=0;
      while(count<buffer.length){
        const {bytesRead}=await file.read(buffer,count,buffer.length-count,count);
        if(!bytesRead)break;
        count+=bytesRead;
      }
      if(count>MAX_BYTES)throw Error("News snapshot too large");
      snapshot=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(buffer.subarray(0,count)));
    }finally{await file.close()}
  }
  console.log(JSON.stringify(checkFreshness(snapshot,Number(limit))));
}

if(require.main===module)main(process.argv.slice(2)).catch(error=>{
  console.error(JSON.stringify({status:"failed",error:error.message}));
  process.exitCode=1;
});
module.exports={checkFreshness};

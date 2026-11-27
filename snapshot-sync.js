"use strict";
/* PoliticsFeed same-origin, metadata-only RSS snapshot refresh.
 * No arbitrary publisher fetches, external endpoints, credentials or hidden profiles.
 * Auto-refresh is controlled by the host app and disabled by default.
 */
(function(){
  const MAX_BYTES=2_000_000;
  const SOURCE_STATES=new Set(["ok","failed","blocked","rate_limited","disabled","invalid"]);
  const ID=/^[a-z0-9._-]{2,90}$/;
  const COUNTRY=/^(?:[A-Z]{2}|GLOBAL)$/;
  function plainObject(value){return value!==null&&typeof value==="object"&&!Array.isArray(value)}
  function stamp(value){
    if(typeof value!=="string"||!(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)))return null;
    const d=Date.parse(value);return Number.isFinite(d)?d:null;
  }
  function validate(data,{allowStale=false}={}){
    if(!plainObject(data)||![1,3].includes(data.schema)||
       !["ok","partial",...(allowStale?["stale"]:[])].includes(data.status)||
       !Array.isArray(data.sources)||data.sources.length<1||data.sources.length>1000||
       !Array.isArray(data.articles)||data.articles.length>10000||
       !Array.isArray(data.errors)||stamp(data.checked_at)===null)
      throw Error("Ungültiger Nachrichten-Datensatz");
    if(data.schema===3&&data.status!=="stale"&&stamp(data.last_success_at)===null)
      throw Error("Kein erfolgreicher Nachrichten-Abruf belegt");
    const sourceIds=new Set(),articleIds=new Set();
    let healthy=0;
    for(const source of data.sources){
      if(!plainObject(source)||typeof source.id!=="string"||!ID.test(source.id)||
         sourceIds.has(source.id)||!SOURCE_STATES.has(source.state))
        throw Error("Ungültige Quellenstatusdaten");
      if(source.state==="ok")healthy++;
      if(source.last_success_at!=null&&stamp(source.last_success_at)===null)
        throw Error("Ungültige Quellenzeit");
      sourceIds.add(source.id);
    }
    if(!healthy&&!(allowStale&&data.status==="stale"))
      throw Error("Kein erfolgreicher RSS-Quellenabruf");
    for(const article of data.articles){
      if(!plainObject(article)||typeof article.id!=="string"||!article.id||article.id.length>120||
         articleIds.has(article.id)||!sourceIds.has(article.source_id)||
         typeof article.title!=="string"||!article.title.trim()||article.title.length>2000||
         !["official","media"].includes(article.type)||typeof article.country!=="string"||
         !COUNTRY.test(article.country)||typeof article.region!=="string"||article.region.length>90||
         typeof article.source_name!=="string"||article.source_name.length>300||
         typeof article.stale!=="boolean"||(article.published_at!=null&&stamp(article.published_at)===null))
        throw Error("Ungültige Nachrichtenmetadaten");
      let url;
      try{url=new URL(article.url)}catch{throw Error("Ungültiger Nachrichtenlink")}
      if(!["https:","http:"].includes(url.protocol)||url.username||url.password||!url.hostname)
        throw Error("Unsicherer Nachrichtenlink");
      articleIds.add(article.id);
    }
    return data;
  }
  function compare(candidate,current){
    validate(candidate);
    if(current&&stamp(current.checked_at)!==null&&
       stamp(candidate.checked_at)<=stamp(current.checked_at))return "unchanged";
    return "updated";
  }
  function mergeEdition(local,live){
    if(!live)return local;
    const localSources=new Map(local.catalog.sources.map(source=>[source.id,source]));
    const localStatuses=new Map(local.snapshot.sources.map(row=>[row.id,row]));
    const managed=new Set(live.catalog.sources.filter(source=>{
      const bundled=localSources.get(source.id);
      if(bundled&&!bundled.enabled)return false;
      return !localStatuses.has(source.id)||
        (stamp(live.snapshot.checked_at)??0)>=(stamp(local.snapshot.checked_at)??0);
    }).map(source=>source.id));
    if(!managed.size)return local;
    for(const source of live.catalog.sources)if(managed.has(source.id))localSources.set(source.id,source);
    const replaceRows=(localRows,liveRows)=>[
      ...localRows.filter(row=>!managed.has(row.id)),
      ...liveRows.filter(row=>managed.has(row.id))
    ];
    const sources=replaceRows(local.snapshot.sources,live.snapshot.sources);
    const errors=replaceRows(local.snapshot.errors,live.snapshot.errors);
    const articles=live.snapshot.articles.filter(row=>managed.has(row.source_id));
    const preferred=new Set(articles.map(row=>row.id));
    const unsuccessful=new Set(live.snapshot.sources.filter(row=>row.state!=="ok").map(row=>row.id));
    for(const row of local.snapshot.articles){
      if(preferred.has(row.id))continue;
      if(!managed.has(row.source_id))articles.push(row);
      else if(unsuccessful.has(row.source_id))articles.push({...row,stale:true});
    }
    const newer=(a,b)=>(stamp(a)??0)>=(stamp(b)??0)?a:b;
    const status=sources.some(row=>row.state==="ok")?(errors.length?"partial":"ok"):"stale";
    const {checked_at,last_success_at}=live.snapshot;
    return {
      catalog:{...local.catalog,sources:[...localSources.values()]},
      snapshot:{...local.snapshot,schema:3,status,sources,errors,articles,
        checked_at:newer(checked_at,local.snapshot.checked_at),
        last_success_at:newer(last_success_at,local.snapshot.last_success_at)}
    };
  }
  async function boundedText(response){
    const declared=Number(response.headers?.get("content-length"));
    if(Number.isFinite(declared)&&declared>MAX_BYTES)throw Error("Nachrichten-Snapshot zu groß");
    if(!response.body?.getReader){
      const body=await response.text();
      if(new TextEncoder().encode(body).length>MAX_BYTES)throw Error("Nachrichten-Snapshot zu groß");
      return body;
    }
    const reader=response.body.getReader(),parts=[];let size=0;
    try{
      while(true){
        const {value,done}=await reader.read();
        if(done)break;
        if(!(value instanceof Uint8Array))throw Error("Ungültige Antwort");
        size+=value.length;
        if(size>MAX_BYTES)throw Error("Nachrichten-Snapshot zu groß");
        parts.push(value);
      }
    }catch(error){await reader.cancel().catch(()=>{});throw error}
    const bytes=new Uint8Array(size);let offset=0;
    for(const part of parts){bytes.set(part,offset);offset+=part.length}
    return new TextDecoder("utf-8",{fatal:true}).decode(bytes);
  }
  async function refresh({fetcher,prior,timeoutMs=12000}={}){
    if(typeof fetcher!=="function")throw TypeError("Fetch required");
    const abort=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),Math.min(Math.max(timeoutMs,1000),20000));
    try{
      // Same-origin, relative path: cannot be replaced with a user's arbitrary URL.
      const response=await fetcher("data/news.json",{
        method:"GET",cache:"no-store",credentials:"omit",
        redirect:"error",signal:abort.signal,headers:{"Accept":"application/json"}
      });
      if(!response.ok)throw Error("Nachrichtenserver antwortet nicht erfolgreich");
      const data=JSON.parse(await boundedText(response));
      const mode=compare(data,prior);
      return {status:mode,snapshot:mode==="updated"?data:prior};
    }finally{clearTimeout(timeout)}
  }
  const api=Object.freeze({MAX_BYTES,validate,compare,mergeEdition,refresh});
  if(typeof window!=="undefined")window.PoliticsSnapshotSync=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

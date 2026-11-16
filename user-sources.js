"use strict";
/* User-maintained external RSS/bookmark links. Intentionally NOT part of server ingestion. */
(function(){
  const MAX=30;
  const forbiddenHost=host=>host==="localhost"||host.endsWith(".localhost")||host.endsWith(".local")||host.endsWith(".internal")||/^(127|0|10|192\.168)\./.test(host)
    ||/^169\.254\./.test(host)||/^172\.(1[6-9]|2\d|3[01])\./.test(host)||host==="::1"||host.startsWith("[")||host.includes(":");
  function validate(input){
    const name=typeof input?.name==="string"?input.name.trim().slice(0,90):"";
    const url=typeof input?.url==="string"?input.url.trim():"";
    if(!name||name.length<2||url.length>500)return null;
    try{
      const parsed=new URL(url);
      if(parsed.protocol!=="https:"||parsed.username||parsed.password||parsed.port||!parsed.hostname.includes(".")||forbiddenHost(parsed.hostname))return null;
      if(parsed.hash)parsed.hash="";
      return {name,url:parsed.toString()};
    }catch{return null}
  }
  function normalize(rows){
    const list=[],seen=new Set();
    for(const row of Array.isArray(rows)?rows:[]){
      const item=validate(row);
      if(!item||seen.has(item.url))continue;
      seen.add(item.url);list.push(item);
      if(list.length>=MAX)break;
    }
    return list;
  }
  function add(rows,item){const next=normalize([...normalize(rows),item]);return {items:next,added:next.length>normalize(rows).length}}
  function remove(rows,url){return normalize(rows).filter(s=>s.url!==url)}
  function update(rows,originalUrl,input){
    const items=normalize(rows),at=items.findIndex(item=>item.url===originalUrl),next=validate(input);
    if(at<0||!next||items.some((item,i)=>i!==at&&item.url===next.url))return {items,updated:false};
    items[at]=next;return {items,updated:true};
  }
  const api=Object.freeze({MAX,validate,normalize,add,remove,update});
  if(typeof window!=="undefined")window.PoliticsUserSources=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


"use strict";
/* Explicit per-feed foreground subscriptions. No workers, telemetry or article bodies. */
(function(){
 const KEY="politicsfeed-own-feeds-v1",INTERVAL=15*60*1000,MAX_CACHE=1024*1024,MAX_TITLES=50;
 let items=new Map(),cacheEnabled=false,storageAllowed=false,busy=null,revision=0,storageError=false;
 const status=new Map();
 function erase(){try{localStorage.removeItem(KEY)}catch{storageError=true}}
 const valid=source=>window.PoliticsUserSources.validate(source);
 const native=(path,url)=>{if(!window.PoliticsUserFeed.native())return;const target=new URL(path,location.href);if(url)target.searchParams.set("url",url);location.assign(target.href)};
 function save(){
  if(!storageAllowed){try{localStorage.removeItem(KEY)}catch{}return}
  const feeds=cacheEnabled?window.PoliticsFeedImport.snapshot().map(p=>({...p,articles:p.articles.slice(0,MAX_TITLES)})):[];
  const data={schema:1,cacheEnabled,items:[...items.values()],feeds};
  let json=JSON.stringify(data);
  while(new TextEncoder().encode(json).length>MAX_CACHE&&data.feeds.length){data.feeds.pop();json=JSON.stringify(data)}
  try{if(!cacheEnabled)erase();localStorage.setItem(KEY,json);storageError=false}catch{storageError=true}
 }
 function load(sources,allowed){
  stop();items.clear();status.clear();storageAllowed=allowed===true;cacheEnabled=false;
  if(!storageAllowed){save();native("user-feed-revoke-all");return}
  try{
   const raw=localStorage.getItem(KEY);if(!raw||new TextEncoder().encode(raw).length>MAX_CACHE)return;
   const data=JSON.parse(raw);if(data?.schema!==1)return;
   const urls=new Set(sources.map(s=>valid(s)?.url));cacheEnabled=data.cacheEnabled===true;
   for(const row of Array.isArray(data.items)?data.items.slice(0,20):[]){const src=valid(row);if(!src||!urls.has(src.url))continue;const stamp=Date.parse(row.lastAttempt),lastAttempt=Number.isFinite(stamp)&&stamp<=Date.now()?new Date(stamp).toISOString():null;items.set(src.url,{...src,country:/^[A-Z]{2}$/.test(row.country)?row.country:"GLOBAL",lastAttempt,failures:Math.min(4,Math.max(0,Number.isInteger(row.failures)?row.failures:0))})}
   if(cacheEnabled)for(const feed of Array.isArray(data.feeds)?data.feeds.slice(0,20):[]){const p=window.PoliticsFeedImport.normalize(feed);if(p&&urls.has(p.source.url)){p.articles=p.articles.slice(0,MAX_TITLES);if(Date.now()-Date.parse(p.imported_at)>=INTERVAL)p.articles.forEach(a=>a.stale=true);window.PoliticsFeedImport.commit(p)}}
  }catch{/* A damaged cache does not prevent startup. */}
 }
 function stop(){revision++;if(busy){busy.controller.abort();status.set(busy.url,{state:"waiting",at:items.get(busy.url)?.lastAttempt||null})}busy=null}
 function setStorage(allowed){storageAllowed=allowed===true;if(!storageAllowed){stop();items.clear();cacheEnabled=false;status.clear();native("user-feed-revoke-all")}save()}
 function setCache(enabled){cacheEnabled=storageAllowed&&enabled===true;save();return cacheEnabled}
 function subscribe(source,enabled,country="GLOBAL"){
  const src=valid(source);if(!src)return false;
  if(enabled){if(!storageAllowed||(!items.has(src.url)&&items.size>=20))return false;
   const current=window.PoliticsFeedImport.snapshot().find(p=>p.source.url===src.url);
   items.set(src.url,{...src,country:current?.source.country||country,lastAttempt:current?.imported_at||new Date().toISOString(),failures:0});native("user-feed-authorize",src.url);
  }else{stop();items.delete(src.url);status.delete(src.url);erase();native("user-feed-revoke",src.url)}
  save();return true;
 }
 function remove(url){subscribe({name:"Removed source",url},false);window.PoliticsFeedImport.remove(url);erase();save()}
 function changed(preview){const item=items.get(preview?.source.url);if(item){item.country=preview.source.country;item.lastAttempt=preview.imported_at;item.failures=0;status.set(item.url,{state:"waiting",at:preview.imported_at})}save()}
 function enabled(url){return items.has(url)}
 function summary(url){return status.get(url)||{state:items.has(url)?"waiting":"off",at:items.get(url)?.lastAttempt||null}}
 async function tick({now=Date.now(),hidden=document.hidden,online=navigator.onLine}={}){
  if(hidden||online===false){stop();return false}if(busy||!storageAllowed||document.querySelector("dialog[open]")||document.activeElement?.matches("input:not([type=checkbox]),select,textarea,[contenteditable]"))return false;
  const entry=[...items.values()].find(row=>now-(Date.parse(row.lastAttempt)||0)>=INTERVAL*Math.min(4,2**row.failures));if(!entry)return false;
  const controller=new AbortController(),version=revision;busy={controller,url:entry.url};entry.lastAttempt=new Date(now).toISOString();save();status.set(entry.url,{state:"loading",at:entry.lastAttempt});
  try{
   const xml=await window.PoliticsUserFeed.load(entry,{signal:controller.signal});
   if(controller.signal.aborted||version!==revision||!items.has(entry.url)||document.hidden)return false;
   const result=window.PoliticsFeedImport.parse(xml,entry,{country:entry.country});result.source.fetched=true;result.articles.forEach(a=>a.fetched=true);
   window.PoliticsFeedImport.commit(result);entry.failures=0;status.set(entry.url,{state:"ok",at:result.imported_at});save();window.dispatchEvent(new Event("politicsfeed-own-feeds-updated"));return true;
  }catch(error){
   if(controller.signal.aborted||version!==revision)return false;
   entry.failures=Math.min(4,entry.failures+1);const previous=window.PoliticsFeedImport.snapshot().find(p=>p.source.url===entry.url);previous?.articles.forEach(a=>a.stale=true);
   status.set(entry.url,{state:"error",at:entry.lastAttempt,error:error.message});save();window.dispatchEvent(new Event("politicsfeed-own-feeds-updated"));return false;
  }finally{if(busy?.controller===controller)busy=null}
 }
 window.PoliticsFeedSubscriptions=Object.freeze({KEY,INTERVAL,MAX_CACHE,MAX_TITLES,load,stop,setStorage,setCache,subscribe,remove,changed,enabled,summary,tick,cache:()=>cacheEnabled,storageError:()=>storageError});
})();

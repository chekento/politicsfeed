"use strict";
/* Bounded RSS metadata parser and session store. Persistence is opt-in via feed-subscriptions.js. */
(function(){
 const MAX_BYTES=2*1024*1024,MAX_ITEMS=300,MAX_FEEDS=20;
 const sessions=new Map();
 const hash=s=>{let a=2166136261,b=5381;for(const c of s){a=Math.imul(a^c.charCodeAt(0),16777619);b=Math.imul(b,33)^c.charCodeAt(0)}return (a>>>0).toString(16)+(b>>>0).toString(16)};
 const text=node=>String(node?.textContent||"").replace(/<[^>]*>/g," ").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim();
 function safeUrl(raw,base){if(typeof raw!=="string"||!raw.trim())return null;try{const url=new URL(raw,base);return window.PoliticsUserSources.validate({name:"Feed link",url:url.href})?.url||null}catch{return null}}
 function parse(xml,source,{country="GLOBAL",now=new Date().toISOString()}={}){
  if(typeof xml!=="string"||new TextEncoder().encode(xml).length>MAX_BYTES)throw Error("feedTooLarge");
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error("feedInvalid");
  const src=window.PoliticsUserSources.validate(source);if(!src)throw Error("feedInvalid");
  const doc=new DOMParser().parseFromString(xml,"application/xml"),root=doc.documentElement;
  if(doc.getElementsByTagName("parsererror").length||!root||!["rss","feed","RDF"].includes(root.localName))throw Error("feedInvalid");
  const atom=root.localName==="feed",nodes=[...doc.getElementsByTagNameNS("*",atom?"entry":"item")];if(nodes.length>1500)throw Error("feedTooLarge");
  const id="local-"+hash(src.url),articles=[],seen=new Set();let skipped=0;
  const child=(node,name)=>[...node.children].find(n=>n.localName===name);
  for(const node of nodes){
   if(articles.length>=MAX_ITEMS){skipped++;continue}
   const title=text(child(node,"title")).slice(0,500),link=atom?[...node.children].find(n=>n.localName==="link"&&(!n.getAttribute("rel")||n.getAttribute("rel")==="alternate")):child(node,"link");
   const url=safeUrl(atom?link?.getAttribute("href"):text(link),src.url);
   if(!title||!url||seen.has(url)){skipped++;continue}seen.add(url);
   const rawDate=text(child(node,atom?"published":"pubDate"))||text(child(node,atom?"updated":"date")),date=Date.parse(rawDate),published_at=Number.isFinite(date)&&date<=Date.parse(now)+5*60_000?new Date(date).toISOString():null;
   articles.push({id:id+"-"+hash(url),source_id:id,source_name:src.name,title,url,published_at,country,region:country,type:"media",stale:false,imported:true,imported_at:now,geo_mentions:[]});
  }
  if(!articles.length)throw Error("feedEmpty");
  return {source:{...src,id,country,region:country,type:"media",enabled:true,imported:true},articles,skipped,imported_at:now};
 }
 function normalize(preview){
  const src=window.PoliticsUserSources.validate(preview?.source);if(!src)return null;
  const date=Date.parse(preview.imported_at);if(!Number.isFinite(date)||date>Date.now()+300000)return null;
  const country=/^[A-Z]{2}$/.test(preview.source.country)?preview.source.country:"GLOBAL",id="local-"+hash(src.url),seen=new Set(),articles=[];
  for(const a of Array.isArray(preview.articles)?preview.articles.slice(0,MAX_ITEMS):[]){
   const url=safeUrl(a?.url,src.url),title=typeof a?.title==="string"?a.title.replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,500):"";
   if(!url||!title||seen.has(url))continue;seen.add(url);
   const published=Date.parse(a.published_at);
   articles.push({id:id+"-"+hash(url),source_id:id,source_name:src.name,title,url,published_at:Number.isFinite(published)&&published<=Date.now()+300000?new Date(published).toISOString():null,country,region:country,type:"media",stale:a.stale===true,imported:true,fetched:preview.source.fetched===true,imported_at:new Date(date).toISOString(),geo_mentions:[]});
  }
  if(!articles.length)return null;
  return {source:{...src,id,country,region:country,type:"media",enabled:true,imported:true,fetched:preview.source.fetched===true},articles,skipped:0,imported_at:new Date(date).toISOString()};
 }
 function snapshot(){return [...sessions.values()]}
 function commit(preview){if(!sessions.has(preview.source.url)&&sessions.size>=MAX_FEEDS)throw Error("feedLimit");sessions.set(preview.source.url,preview)}
 function remove(url){sessions.delete(url)}
 function clear(){sessions.clear()}
 function sources(){return [...sessions.values()].map(p=>p.source)}
 function articles(){return [...sessions.values()].flatMap(p=>p.articles)}
 function list(){return [...sessions.values()].map(p=>({source:p.source,count:p.articles.length,imported_at:p.imported_at}))}
 window.PoliticsFeedImport=Object.freeze({MAX_BYTES,MAX_ITEMS,MAX_FEEDS,parse,normalize,snapshot,commit,remove,clear,sources,articles,list});
})();

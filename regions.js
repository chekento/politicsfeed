"use strict";
/* Official administrative identity is distinct from a news source's coverage area. */
(function(){
 const levels={country:0,state:1,district:2,municipality:3};
 const indexes=new WeakMap();
 const fold=value=>String(value||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ß/g,'ss');
 function index(nodes){
  if(!indexes.has(nodes)){
   const byId=new Map(),byFeed=new Map(),children=new Map();
   for(const n of nodes){byId.set(n.id,n);byFeed.set(n.feed_region,n);if(!children.has(n.parent_id))children.set(n.parent_id,[]);children.get(n.parent_id).push(n)}
   indexes.set(nodes,{byId,byFeed,children});
  }
  return indexes.get(nodes);
 }
 function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d}
 function load(data){
  const nodes=[],issues=[],ids=new Map(),feeds=new Set();
  if(![1,2].includes(data?.schema)||!Array.isArray(data.nodes))return {nodes,issues:['Invalid region schema']};
  for(const raw of data.nodes){
   const n={...(data.schema===2?data.defaults:{}),...raw};
   let u;try{u=new URL(n.source_url)}catch{}
   const parent=ids.get(n.parent_id);
   if(!n.id||ids.has(n.id)||!n.name||feeds.has(n.feed_region)||!/^\w[\w-]{1,29}$/.test(n.feed_region||'')||!Object.hasOwn(levels,n.level)||n.status!=='officially_confirmed'||!validDate(n.checked_on)||(n.territorial_date&&!validDate(n.territorial_date))||!u||u.protocol!=='https:'||u.username||u.password||n.country!=='DE'||
     (n.level==='country'?n.parent_id!==null:!parent||levels[parent.level]+1!==levels[n.level])){issues.push('Rejected administrative region');continue}
   const normalized=Object.freeze(n);ids.set(n.id,normalized);feeds.add(n.feed_region);nodes.push(normalized);
  }
  index(nodes);
  return {nodes,issues,provenance:data.provenance||null};
 }
 function byId(nodes,id){return index(nodes).byId.get(id)}
 function byFeed(nodes,feed){return index(nodes).byFeed.get(feed)}
 function children(nodes,id){return [...(index(nodes).children.get(id)||[])]}
 function chain(nodes,id){const result=[],seen=new Set();let n=byId(nodes,id);while(n&&!seen.has(n.id)){seen.add(n.id);result.unshift(n);n=byId(nodes,n.parent_id)}return result}
 function search(nodes,query,limit=20){
  const terms=fold(query).trim().slice(0,100).split(/\s+/);
  if(terms.join(' ').length<3)return {items:[],total:0};
  const cached=index(nodes);
  if(!cached.searchRows)cached.searchRows=nodes.filter(n=>n.level==='municipality').map(n=>({node:n,text:fold(chain(nodes,n.id).map(p=>p.name).join(' ')+' '+n.official_code)}));
  const items=[];let total=0;limit=Math.min(50,Math.max(1,Number(limit)||20));
  for(const {node,text} of cached.searchRows){
   if(terms.every(t=>text.includes(t))){total++;if(items.length<limit)items.push(node)}
  }
  return {items,total};
 }
 function matchesSource(article,node){return Boolean(node&&article.country===node.country&&(node.level==='country'||article.region===node.feed_region))}
 const api=Object.freeze({load,chain,byId,byFeed,children,search,matchesSource});if(typeof window!=='undefined')window.PoliticsRegions=api;if(typeof module!=='undefined')module.exports=api;
})();


"use strict";
/* Official administrative identity is distinct from a news source's coverage area. */
(function(){
 const levels={country:0,state:1,district:2,municipality:3};
 function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d}
 function load(data){
  const nodes=[],issues=[],ids=new Set();
  if(data?.schema!==1||!Array.isArray(data.nodes))return {nodes,issues:['Invalid region schema']};
  for(const n of data.nodes){
   let u;try{u=new URL(n.source_url)}catch{}
   const parent=nodes.find(p=>p.id===n.parent_id);
   if(!n.id||ids.has(n.id)||!n.name||!/^\w[\w-]{1,29}$/.test(n.feed_region||'')||!Object.hasOwn(levels,n.level)||n.status!=='officially_confirmed'||!validDate(n.checked_on)||!u||u.protocol!=='https:'||u.username||u.password||n.country!=='DE'||
     (n.level==='country'?n.parent_id!==null:!parent||levels[parent.level]+1!==levels[n.level])){issues.push('Rejected administrative region');continue}
   ids.add(n.id);nodes.push({...n});
  }
  return {nodes,issues};
 }
 function chain(nodes,id){const result=[],seen=new Set();let n=nodes.find(x=>x.id===id);while(n&&!seen.has(n.id)){seen.add(n.id);result.unshift(n);n=nodes.find(x=>x.id===n.parent_id)}return result}
 function matchesSource(article,node){return Boolean(node&&article.country===node.country&&(node.level==='country'||article.region===node.feed_region))}
 const api=Object.freeze({load,chain,matchesSource});if(typeof window!=='undefined')window.PoliticsRegions=api;if(typeof module!=='undefined')module.exports=api;
})();

"use strict";
/* Explicit user-owned dashboard choices. No behavioral inference, geolocation or political profiling. */
(function(){
  const DENSITIES=Object.freeze(["compact","standard","research"]);
  const SOURCE_TYPES=Object.freeze(["all","official","media"]);
  const SIZES=Object.freeze({compact:20,standard:50,research:100});
  const MODULES=Object.freeze(["map","news","activity","chronicle"]);
  function dashboardLayout(input){
    const rows=[],seen=new Set();
    for(const row of Array.isArray(input)?input:[]){
      if(!row||!MODULES.includes(row.id)||seen.has(row.id))continue;
      rows.push({id:row.id,visible:row.visible!==false});seen.add(row.id);
    }
    for(const id of MODULES)if(!seen.has(id))rows.push({id,visible:true});
    return rows;
  }
  function normalize(input={},countries=[],regions=["DE"],topics=[]){
    const country=input.country==="ALL"||countries.includes(input.country)?input.country:"ALL";
    const region=country==="DE"&&regions.includes(input.region)?input.region:"DE";
    const sourceType=SOURCE_TYPES.includes(input.sourceType)?input.sourceType:"all";
    const density=DENSITIES.includes(input.density)?input.density:"research";
    const selectedTopics=[...new Set((Array.isArray(input.topics)?input.topics:[])
      .filter(t=>topics.includes(t)))].slice(0,topics.length);
    return {country,region,sourceType,density,topics:selectedTopics,consent:input.consent===true};
  }
  function pageSize(density){return SIZES[density]||SIZES.research;}
  const api=Object.freeze({DENSITIES,SOURCE_TYPES,normalize,pageSize,MODULES,dashboardLayout});
  if(typeof window!=="undefined")window.PoliticsSetup=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


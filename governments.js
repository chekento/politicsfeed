"use strict";
/* PoliticsFeed: provenance-only government register utilities.
 * Government structures differ across countries and change over time.
 * A missing record is UNKNOWN coverage, never evidence of no government.
 */
(function(){
  const ISO_DATE=/^\d{4}-\d{2}-\d{2}$/;
  const ROLES=new Set(["national_executive","subnational_executive","ministry","legislature","head_of_state","other_public_institution"]);
  const STATUS=new Set(["source_verified","historical"]);
  function date(value){if(typeof value!=="string"||!ISO_DATE.test(value))return false;const d=new Date(value+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;}
  function safeUrl(value){try{const u=new URL(value);return u.protocol==="https:"&&!!u.hostname}catch{return false}}
  function valid(entity,countries){
    if(!entity||typeof entity!=="object"||Array.isArray(entity))return false;
    const validCountry=Array.isArray(countries)?countries.includes(entity.country_iso2):/^[A-Z]{2}$/.test(entity.country_iso2||"");
    return validCountry&&typeof entity.id==="string"&&/^[a-z0-9][a-z0-9._-]{2,90}$/.test(entity.id)
      &&typeof entity.original_name==="string"&&entity.original_name.trim().length>0&&entity.original_name.length<=180
      &&ROLES.has(entity.role)&&STATUS.has(entity.status)
      &&safeUrl(entity.source_url)&&date(entity.source_checked_on)
      &&(!entity.source_document_date||date(entity.source_document_date)&&entity.source_document_date<=entity.source_checked_on)
      &&(!entity.source_kind||entity.source_kind==="official_institutional_overview")
      &&(!entity.scope_note||typeof entity.scope_note==="string"&&entity.scope_note.length<=400)
      &&(!entity.valid_from||date(entity.valid_from))&&(!entity.valid_to||date(entity.valid_to))
      &&(!entity.valid_from||!entity.valid_to||entity.valid_from<=entity.valid_to);
  }
  function load(data,countries=[]){
    if(!data||data.schema!==1||data.countries_in_scope!==195||!Array.isArray(data.entities))return {valid:false,entities:[],issues:["Invalid government registry schema"]};
    const ids=new Set(),entities=[],issues=[];
    for(const item of data.entities){
      if(!valid(item,countries)||ids.has(item.id)){issues.push("Government entry rejected: invalid source, identity, dates or duplicate ID");continue;}
      ids.add(item.id);entities.push(item);
    }
    return {valid:issues.length===0,entities,issues};
  }
  function coverage(entities,country){
    const matches=(entities||[]).filter(x=>x.country_iso2===country);
    return {country,records:matches.length,verified:matches.filter(x=>x.status==="source_verified").length,historical:matches.filter(x=>x.status==="historical").length,uncovered:matches.length===0};
  }
  const api=Object.freeze({valid,load,coverage});
  if(typeof window!=="undefined")window.PoliticsGovernments=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

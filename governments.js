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
  function safeUrl(value){try{const u=new URL(value);return u.protocol==="https:"&&!!u.hostname&&!u.username&&!u.password&&(!u.port||u.port==="443")}catch{return false}}
  const fold=value=>String(value??"").normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu,"$1").toLocaleLowerCase("de").replace(/ß/g,"ss").trim();
  function search(entities,query="",country="ALL",countryName=code=>code,roleName=role=>role){
    const terms=fold(query).slice(0,500).split(/\s+/u).filter(Boolean);
    return entities.filter(e=>(country==="ALL"||e.country_iso2===country)&&terms.every(term=>
      [e.country_iso2,countryName(e.country_iso2),roleName(e.role),e.original_name,e.source_url].some(value=>fold(value).includes(term))));
  }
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
  const EVENT_TYPES=new Set(["government_formation","cabinet_reshuffle","appointment_notice"]);
  function validEvent(event,entities,countries=[]){
    if(!event||typeof event!=="object"||Array.isArray(event))return false;
    const validCountry=Array.isArray(countries)?countries.includes(event.country_iso2):/^[A-Z]{2}$/.test(event.country_iso2||"");
    const referenced=(entities||[]).some(e=>e.id===event.institution_id&&e.country_iso2===event.country_iso2);
    return validCountry&&referenced
      &&typeof event.id==="string"&&/^[a-z0-9][a-z0-9._-]{2,90}$/.test(event.id)
      &&EVENT_TYPES.has(event.event_type)
      &&typeof event.original_title==="string"&&event.original_title.trim().length>0&&event.original_title.length<=180
      &&date(event.effective_on)&&date(event.source_checked_on)&&event.effective_on<=event.source_checked_on
      &&event.source_kind==="official_government_notice"
      &&safeUrl(event.source_url)
      &&typeof event.scope_note==="string"&&event.scope_note.length>=20&&event.scope_note.length<=400;
  }
  function loadEvents(data,entities,countries=[]){
    if(!data||data.schema!==1||data.countries_in_scope!==195||!Array.isArray(data.events))
      return {valid:false,events:[],issues:["Invalid government event schema"]};
    const found=[],seen=new Set(),issues=[];
    for(const event of data.events){
      if(!validEvent(event,entities,countries)||seen.has(event.id)){
        issues.push("Invalid/duplicate government notice or unverified institution reference");
        continue;
      }
      seen.add(event.id);found.push(event);
    }
    return {valid:!issues.length,events:found,issues};
  }
  function timeline(events,country=null){
    return (events||[]).filter(e=>!country||e.country_iso2===country)
      .slice().sort((a,b)=>b.effective_on.localeCompare(a.effective_on)||a.id.localeCompare(b.id));
  }
  const api=Object.freeze({valid,load,coverage,search,validEvent,loadEvents,timeline});
  if(typeof window!=="undefined")window.PoliticsGovernments=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


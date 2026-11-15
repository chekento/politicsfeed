#!/usr/bin/env node
"use strict";
/**
 * Deterministic 195-country executive-authority source discovery plan.
 * Contains only source LINKS and unknown-coverage flags. No authority,
 * government membership or political status is inferred by lookup code.
 */
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const countries=JSON.parse(fs.readFileSync(path.join(ROOT,"config/countries.json"),"utf8"));
const gov=JSON.parse(fs.readFileSync(path.join(ROOT,"data/governments.json"),"utf8"));
const OUTPUT=path.join(ROOT,"data/government-source-plan.json");
function generate(){
  const codes=countries.codes;
  if(codes.length!==195||new Set(codes).size!==195)throw Error("Invalid 195 country scope");
  const names=new Intl.DisplayNames(["en"],{type:"region"});
  const byCountry=new Map();
  for(const entry of gov.entities){
    if(!codes.includes(entry.country_iso2)||byCountry.has(entry.country_iso2)||
       entry.source_kind!=="official_institutional_overview"||
       entry.status!=="source_verified"||
       !/^https:\/\//.test(entry.source_url)||!entry.source_checked_on)
      throw Error("Government institutional link must be unique and source-verifiable");
    byCountry.set(entry.country_iso2,entry);
  }
  const plans=codes.map(country=>{
    const lead=byCountry.get(country);
    const englishName=names.of(country);
    return {
      country_iso2:country,
      country_name_for_discovery:englishName,
      institutional_link_status:lead?"source_linked":"needs_primary_source",
      verified_institutional_source_id:lead?.id||null,
      official_source_url:lead?.source_url||null,
      official_link_checked_on:lead?.source_checked_on||null,
      cabinet_people_status:"not_imported_or_verified",
      party_registry_status:"independent_country_level_review_required",
      source_reuse_rights:"not_cleared",
      research_queries:lead?[]:[
        '"' + englishName + '" national government cabinet official members',
        '"' + englishName + '" ministry of government official site'
      ]
    };
  });
  return {
    schema:1,
    source_date:gov.last_review_at,
    country_scope:195,
    countries_with_primary_institutional_link:byCountry.size,
    countries_needing_link:195-byCountry.size,
    policy:"A linked official institution is not a verified current cabinet, party list, completed rights audit or 195-country political dataset. Unknown country coverage is not zero political activity.",
    plans
  };
}
const data=JSON.stringify(generate(),null,2)+"\n";
if(process.argv.includes("--write")){
  fs.writeFileSync(OUTPUT,data,"utf8");
  console.log("Updated institutional-source discovery queue:",OUTPUT);
}else if(process.argv.includes("--check")){
  // Intl country display names depend on the installed ICU/CLDR version.
  // Verify authoritative IDs, URLs, dates, scope and review states exactly,
  // but do not fail CI solely due to translated country display-name changes.
  if(!fs.existsSync(OUTPUT))throw Error("Missing government source plan");
  const recorded=JSON.parse(fs.readFileSync(OUTPUT,"utf8"));
  const generated=generate();
  for(const key of ["schema","source_date","country_scope","countries_with_primary_institutional_link","countries_needing_link","policy"]){
    if(recorded[key]!==generated[key])throw Error("Stale source-plan metadata: "+key);
  }
  if(!Array.isArray(recorded.plans)||recorded.plans.length!==195)throw Error("Country plan length mismatch");
  for(let i=0;i<generated.plans.length;i++){
    const known=generated.plans[i],saved=recorded.plans[i];
    for(const key of ["country_iso2","institutional_link_status","verified_institutional_source_id",
      "official_source_url","official_link_checked_on","cabinet_people_status",
      "party_registry_status","source_reuse_rights"]){
      if(saved?.[key]!==known[key])throw Error("Stale source-plan slot "+known.country_iso2+" "+key);
    }
    if(typeof saved.country_name_for_discovery!=="string"||saved.country_name_for_discovery.length<2)
      throw Error("Missing human-readable country name: "+known.country_iso2);
    if(known.institutional_link_status==="source_linked"){
      if(!Array.isArray(saved.research_queries)||saved.research_queries.length)
        throw Error("Linked authority must not be queued for rediscovery");
    }else if(!Array.isArray(saved.research_queries)||saved.research_queries.length!==2||
             saved.research_queries.some(q=>typeof q!=="string"||q.length<12)){
      throw Error("Missing research recipe for "+known.country_iso2);
    }
  }
  console.log("Government source plan validated: 195 slots, source/date/rights fields consistent (locale names may vary by ICU).");
}else{
  console.log(data);
}

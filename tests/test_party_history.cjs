"use strict";
const assert=require("node:assert/strict");
const api=require("../party-history.js");
const data=require("../data/party-history.json"),{codes}=require("../config/countries.json");
const clone=x=>JSON.parse(JSON.stringify(x));
assert.equal(api.validate(data,codes),data);
const fixtures=data.records.filter(r=>r.id==="party-event-de-1993-05-merger"||r.id==="party-event-de-2005-07-17-rename"||r.id==="party-event-de-2007-06-16-merger"||r.id==="party-event-de-2024-01-foundation"||r.id==="party-event-ca-2003-12-07-merger"||r.id==="party-event-gb-1988-03-03-merger"||r.id==="party-event-gb-1989-10-rename");
const baseline={...data,records:fixtures};assert.equal(fixtures.length,7);
assert.equal(api.search(baseline,{country:"DE"}).length,4);
assert.equal(api.search(baseline,{kind:"merger"}).length,4);
assert.equal(api.search(baseline,{query:"PDS"}).length,2);
assert.equal(api.search(baseline,{country:"GB",query:"Liberal Democrats"}).length,2);
for(const mutate of [d=>d.records.push(d.records[0]),d=>d.records[0].event_on="1993-02-30",d=>d.records[0].source.url="http://example.org",d=>d.records[0].source.checked_on="2099-01-01",d=>d.records[0].before=["A"],d=>d.records[0].country="XX",d=>d.records[0].before=["A","a"],d=>d.records[0].precision="day"]){const d=clone(baseline);mutate(d);assert.throws(()=>api.validate(d,codes));}
console.log("Party history sources, date precision, participant roles and filters passed");

for(const [kind,before,after] of [["split",["A"],["B","C"]],["dissolution",["A"],[]]]){
 const r={...fixtures[0],id:"party-event-de-1993-05-"+kind,kind,before,after};
 assert.equal(api.validate({...baseline,records:[r]},codes).records.length,1);
}
const live=require("../live-catalog.js");
const registry={schema_version:1,generated_on:"2026-11-25",parties:[{id:"fixture:de",country:"DE",official_name:"Test fixture",source:{url:"https://example.org/source",type:"fixture",accessed_on:"2026-11-25"},aliases:[],search_tags:[{term:"Test fixture",match_mode:"exact_phrase",origin:"fixture"}],record_status:"candidate_unverified",party_status:"not_verified"}]};
const coverage={schema:1,catalog_checked_on:registry.generated_on,countries_in_scope:codes.length,candidate_party_entries:1,countries_with_candidate_entries:1,countries_without_entries:codes.length-1,reviewed_party_entries:0,fully_covered_countries:0,country_rows:codes.map(country=>({country,candidate_records:country==="DE"?1:0,reviewed_records:0,coverage_status:country==="DE"?"seeded_incomplete":"not_started"}))};
const payload={registry,coverage,history:baseline},cur=live.prepare("parties",payload,codes);
assert.equal(cur.model.history.records.length,7);
assert.equal(live.isOlder(live.prepare("parties",{...payload,history:{...baseline,records:baseline.records.slice(1)}},codes),cur),true);
assert.equal(live.isOlder(live.prepare("parties",{...payload,registry:{...registry,generated_on:"2026-11-24"},coverage:{...coverage,catalog_checked_on:"2026-11-24"}},codes),cur),true);
assert.equal(live.isOlder(live.prepare("parties",{registry,coverage},codes),cur),true);

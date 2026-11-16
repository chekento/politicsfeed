"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const country=JSON.parse(fs.readFileSync("config/countries.json","utf8"));
const government=JSON.parse(fs.readFileSync("data/governments.json","utf8"));
const queue=JSON.parse(fs.readFileSync("data/government-source-plan.json","utf8"));
assert.equal(country.codes.length,195);
assert.equal(queue.schema,1);
assert.equal(queue.country_scope,195);
assert.equal(queue.source_date,government.last_review_at);
assert.equal(queue.plans.length,195);
assert.deepEqual(queue.plans.map(row=>row.country_iso2),country.codes);
const byCode=new Map(government.entities.map(record=>[record.country_iso2,record]));
assert.equal(byCode.size,80);
assert.equal(queue.countries_with_primary_institutional_link,byCode.size);
assert.equal(queue.countries_needing_link,195-byCode.size);
for(const row of queue.plans){
  const source=byCode.get(row.country_iso2);
  assert.equal(row.cabinet_people_status,"not_imported_or_verified");
  assert.equal(row.party_registry_status,"independent_country_level_review_required");
  assert.equal(row.source_reuse_rights,"not_cleared");
  if(source){
    assert.equal(row.institutional_link_status,"source_linked");
    assert.equal(row.verified_institutional_source_id,source.id);
    assert.equal(row.official_source_url,source.source_url);
    assert.equal(row.official_link_checked_on,source.source_checked_on);
    assert.deepEqual(row.research_queries,[]);
  }else{
    assert.equal(row.institutional_link_status,"needs_primary_source");
    assert.equal(row.verified_institutional_source_id,null);
    assert.equal(row.official_source_url,null);
    assert.equal(row.official_link_checked_on,null);
    assert.equal(row.research_queries.length,2);
    assert.ok(row.research_queries.every(query=>query.includes(row.country_name_for_discovery)));
  }
}
console.log("195-country executive-source queue validated: 80 institutional links, 115 unresearched, no invented officeholders.");


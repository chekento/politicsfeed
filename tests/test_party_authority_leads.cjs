"use strict";
const fs=require("node:fs");
const assert=require("node:assert/strict");
const scope=JSON.parse(fs.readFileSync("config/countries.json","utf8"));
const data=JSON.parse(fs.readFileSync("config/party-registers.json","utf8"));
assert.equal(data.schema,1);
assert.equal(data.updated_on,"2026-11-15");
assert.equal(data.registries.length,26);
assert.equal(new Set(data.registries.map(r=>r.country)).size,25);
assert.equal(data.countries_with_primary_source_lead,25);
for(const entry of data.registries){
  assert.ok(scope.codes.includes(entry.country),"Registry country must be a selectable state");
  assert.equal(entry.status,"reference_verified");
  assert.ok([
    "manual_primary_source_review",
    "manual_primary_source_name_review",
    "discovery_not_yet_imported",
    "parties_seeded_from_separate_official_2026_sipo_document_not_current_register"
  ].includes(entry.intake), "Preserve the authority's actual import/review evidence tier");
  assert.ok(entry.record_type.length>=12);
  assert.ok(entry.national_scope.length>=35);
  const url=new URL(entry.url);
  assert.equal(url.protocol,"https:");
  assert.equal(url.username,"");
  assert.equal(url.password,"");
  assert.match(entry.accessed_on,/^\d{4}-\d{2}-\d{2}$/);
}
for(const code of ["AR","CR","FR","MX","NL","PT","ES","FI","HU","PL","US"]){
  const entry=data.registries.find(x=>x.country===code);
  assert.equal(entry.accessed_on,"2026-11-15");
}
// A verified authority *page* is not automatically a verified party registration.
assert.ok(data.license_note.includes("Do not bulk scrape"));
console.log("26 primary electoral or parliamentary authority leads across 25 countries; party status is separately unverified.");

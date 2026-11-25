"use strict";
const assert=require("node:assert/strict");
const live=require("../live-catalog.js");
const original=require("../data/legislatures.json");
const {codes}=require("../config/countries.json");
const directory=live.prepareLegislatures(original,codes);
const profiles=Object.values(directory.profiles);
const chambers=profiles.flatMap(p=>p.chambers);
assert.equal(profiles.length,193);
assert.equal(chambers.length,278);
assert.equal(chambers.filter(c=>c.members!==null).length,268);
assert.equal(directory.profiles.AF.suspended,true);
for(const c of ["KZ","MR","TM"])assert.equal(directory.profiles[c].chambers.length,1,c);
for(const c of ["PS","VA"])assert.equal(directory.profiles[c],undefined);
for(const mutate of [
  d=>{d.profiles.DE.chambers[1].id=d.profiles.DE.chambers[0].id},
  d=>{d.profiles.DE.chambers[0].id="AT-LC01"},
  d=>{d.profiles.DE.chambers[0].members=-1},
  d=>{d.profiles.DE.chambers[0].members_from="2100-01-01"},
  d=>{d.profiles.DE.chambers[0].websites=["https://name:pw@example.org/"]},
  d=>{d.profiles.DE.chambers[0].directories=["http://example.org/"]},
  d=>{d.profiles.DE.structure="unicameral"},
  d=>{d.licence="unknown"}
]){
  const changed=structuredClone(original);
  mutate(changed);
  assert.throws(()=>live.prepareLegislatures(changed,codes));
}
const prev={day:"2026-11-25",revisions:{institutions:"2026-11-24",chronicle:"2026-11-25",legislatures:"2026-11-23"}};
for(const key of Object.keys(prev.revisions)){
  const older={day:prev.day,revisions:{...prev.revisions,[key]:"2026-11-01"}};
  assert.ok(live.isOlder(older,prev),key);
}
console.log("IPU profiles, historical exclusions, missing values, provenance and per-series revisions verified.");

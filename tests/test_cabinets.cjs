"use strict";
const assert=require("node:assert/strict");
const governments=require("../governments.js");
const live=require("../live-catalog.js");
const data=require("../data/cabinets.json");
const {codes}=require("../config/countries.json");
assert.equal(governments.loadCabinets(data,codes),data);
assert.equal(data.snapshots.length,5);
assert.equal(data.snapshots.reduce((n,s)=>n+s.members.length,0),72);
for(const mutate of [
 d=>d.snapshots.push(d.snapshots[0]),
 d=>d.snapshots[0].members.push(d.snapshots[0].members[0]),
 d=>d.snapshots[0].source_url="http://example.org",
 d=>d.snapshots[0].source_checked_on="2026-02-30",
 d=>d.snapshots[0].source_checked_on="2026-11-26",
 d=>d.snapshots[0].members[0].valid_from="2026-01-01",
 d=>d.snapshots[0].country="XX",
 d=>d.snapshots[0].members[0].office_id="ch-wrong"
]){const bad=JSON.parse(JSON.stringify(data));mutate(bad);assert.throws(()=>governments.loadCabinets(bad,codes));}
const payload={registry:require("../data/governments.json"),chronicle:require("../data/government-events.json"),legislatures:require("../data/legislatures.json"),cabinets:data};
const current=live.prepare("governments",payload,codes);
assert.equal(current.model.cabinets.snapshots.length,5);
assert.equal(current.revisions["cabinet:DE"],"2026-11-25");
assert.equal(current.revisions["cabinet:CH"],"2026-11-25");
for(const code of ["AT","LU","NL"])assert.equal(current.revisions["cabinet:"+code],"2026-11-25");
const older=JSON.parse(JSON.stringify(payload));
older.cabinets.snapshots[0].source_checked_on="2026-11-24";
assert.equal(live.isOlder(live.prepare("governments",older,codes),current),true);
const removed=JSON.parse(JSON.stringify(payload));removed.cabinets.snapshots.pop();
assert.equal(live.isOlder(live.prepare("governments",removed,codes),current),true);
console.log("Cabinet snapshot and revision regression checks passed");

for(const [checked,today,state,ageDays] of [
 ["2026-11-25","2026-11-25","recently_checked",0],
 ["2026-10-27","2026-11-25","recently_checked",29],
 ["2026-10-26","2026-11-25","review_due",30],
 ["2026-11-26","2026-11-25","unknown",null],
 ["2026-02-30","2026-11-25","unknown",null]
])assert.deepEqual(governments.cabinetFreshness(checked,today),{state,ageDays});

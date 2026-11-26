"use strict";
const assert=require("node:assert/strict");
const g=require("../governments.js"),live=require("../live-catalog.js");
const {appendCabinetHistory}=require("../scripts/archive_cabinet_snapshots.cjs");
const {codes}=require("../config/countries.json");
const history=require("../data/cabinet-history.json"),current=require("../data/cabinets.json");
const clone=x=>JSON.parse(JSON.stringify(x));
assert.equal(g.loadCabinetHistory(history,codes),history);
assert.equal(new Set(history.entries.map(e=>e.archive_id)).size,history.entries.length);
assert.ok(history.entries.length>=8);
// Use an isolated fixture so adding new real country snapshots does not break the test.
const asOf=current.checked_on;
const fixture={...current,snapshots:[clone(current.snapshots[0])]};
const baseline=appendCabinetHistory({schema:1,checked_on:asOf,entries:[]},fixture,asOf).history;
assert.equal(appendCabinetHistory(baseline,fixture,asOf).added.length,0);
const reversed=clone(fixture);reversed.snapshots[0].members.reverse();
assert.equal(appendCabinetHistory(baseline,reversed,asOf).added.length,0);
const changed=clone(fixture);changed.snapshots[0].members[0].person="Synthetic fixture";
const next=appendCabinetHistory(baseline,changed,asOf);
assert.equal(next.added.length,1);
assert.equal(next.history.entries.length,baseline.entries.length+1);
assert.equal(g.loadCabinetHistory(next.history,codes),next.history);
assert.equal(g.cabinetHistoryFor(next.history,changed.snapshots[0].country)[0].archive_id,next.added[0]);
assert.equal(appendCabinetHistory(next.history,changed,asOf).added.length,0);
assert.throws(()=>appendCabinetHistory(baseline,fixture,"2000-01-01"));
for(const mutate of [
 h=>h.entries.push(h.entries[0]),
 h=>h.entries[0].archive_id="wrong",
 h=>h.entries[0].archived_on="2000-01-01",
 h=>h.entries[0].snapshot.members[0].valid_from="2020-01-01"
]){const h=clone(history);mutate(h);assert.throws(()=>g.loadCabinetHistory(h,codes));}
const payload={registry:require("../data/governments.json"),chronicle:require("../data/government-events.json"),legislatures:require("../data/legislatures.json"),cabinets:current,cabinetHistory:history};
const prepared=live.prepare("governments",payload,codes);
assert.equal(prepared.model.cabinetHistory.entries.length,history.entries.length);
const truncated=clone(payload);truncated.cabinetHistory.entries.pop();
assert.equal(live.isOlder(live.prepare("governments",truncated,codes),prepared),true);
console.log("Cabinet history archive and live retention checks passed");

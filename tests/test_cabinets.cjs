"use strict";
const assert=require("node:assert/strict");
const governments=require("../governments.js");
const live=require("../live-catalog.js");
const data=require("../data/cabinets.json");
const {codes}=require("../config/countries.json");
assert.equal(governments.loadCabinets(data,codes),data);
assert.ok(data.snapshots.length>=7);
assert.ok(data.snapshots.reduce((n,s)=>n+s.members.length,0)>=114);
const search=(query,country="ALL")=>governments.searchCabinets(data.snapshots,query,country,code=>({CZ:"Tschechien",CA:"Kanada"}[code]||code));
assert.deepEqual(search("tschechien babis prime").flatMap(s=>s.members.map(m=>m.person)),["Andrej Babiš"]);
assert.deepEqual(search("MELANIE industry","CA").flatMap(s=>s.members.map(m=>m.person)),["Mélanie Joly"]);
assert.deepEqual(search("babis","CA"),[]);
for(const [country,total] of [["CA",28],["CZ",16]]){
 assert.equal(search("",country)[0].members.length,total);
 assert.equal(governments.cabinetHistoryFor(require("../data/cabinet-history.json"),country)[0].snapshot.members.length,total);
}
for(const mutate of [
 d=>d.snapshots.push(d.snapshots[0]),
 d=>d.snapshots[0].members.push(d.snapshots[0].members[0]),
 d=>d.snapshots[0].source_url="http://example.org",
 d=>d.snapshots[0].source_checked_on="2026-02-30",
 d=>d.snapshots[0].source_checked_on="9999-12-31",
 d=>d.snapshots[0].members[0].valid_from="2026-01-01",
 d=>d.snapshots[0].country="XX",
 d=>d.snapshots[0].members[0].office_id="zz-wrong"
]){const bad=JSON.parse(JSON.stringify(data));mutate(bad);assert.throws(()=>governments.loadCabinets(bad,codes));}
const payload={registry:require("../data/governments.json"),chronicle:require("../data/government-events.json"),legislatures:require("../data/legislatures.json"),cabinets:data};
const current=live.prepare("governments",payload,codes);
assert.equal(current.model.cabinets.snapshots.length,data.snapshots.length);
for(const s of data.snapshots)assert.equal(current.revisions["cabinet:"+s.country],s.source_checked_on);
const older=JSON.parse(JSON.stringify(payload));
older.cabinets.snapshots[0].source_checked_on="2000-01-01";
delete older.cabinets.snapshots[0].source_document_date;
for(const key of ["government_status","status_source_url","status_checked_on","status_since"])delete older.cabinets.snapshots[0][key];
for(const m of older.cabinets.snapshots[0].members){delete m.appointment;delete m.party_evidence;}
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

const historical={...data,checked_on:"2026-11-26",snapshots:require("../data/cabinet-history.json").entries.filter(e=>e.archive_id.endsWith("-r1")&&e.archived_on==="2026-11-26").map(e=>e.snapshot)};
const sweden=historical.snapshots.find(s=>s.country==="SE");
assert.equal(sweden.government_status,"caretaker");
assert.equal(sweden.members.length,24);
for(const change of [
 s=>s.government_status="invented",
 s=>delete s.status_source_url,
 s=>s.status_since="2026-11-26",
 s=>s.status_checked_on="2026-11-26",
 s=>s.government_status="unknown"
]){
 const bad=JSON.parse(JSON.stringify(historical));
 change(bad.snapshots.find(s=>s.country==="SE"));
 assert.throws(()=>governments.loadCabinets(bad,codes));
}

const copy=()=>JSON.parse(JSON.stringify(data));
assert.equal(governments.compareCabinets(data,copy()).rows.length,0);
const changed=copy();changed.snapshots[0].members[0].person="Synthetic test";
assert.equal(governments.compareCabinets(data,changed).rows[0].changes[0].kind,"office_holder_difference");
const missing=copy();missing.snapshots.pop();
assert.equal(governments.compareCabinets(data,missing).rows[0].kind,"coverage_missing");
const holder=historical.snapshots.find(s=>s.country==="DE").members.find(m=>m.office_id==="de-health");
assert.equal(holder.appointment.on,"2026-07-29");
const party={id:"fixture",country:"DE",short_name:"CDU"};
assert.equal(governments.resolveCabinetParty(holder,"DE",[party]),party);
assert.equal(governments.resolveCabinetParty(holder,"DE",[party,{...party,id:"duplicate"}]),null);
assert.equal(governments.resolveCabinetParty(holder,"DE",[{...party,country:"AT"}]),null);
assert.equal(governments.resolveCabinetParty(holder,"DE",[{...party,entity_kind:"electoral_label"}]),null);
const invalid=JSON.parse(JSON.stringify(historical));invalid.snapshots.find(s=>s.country==="DE").members.find(m=>m.office_id==="de-health").appointment.on="2099-01-01";
assert.throws(()=>governments.loadCabinets(invalid,codes));

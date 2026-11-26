"use strict";
const assert=require("node:assert/strict");
const g=require("../governments.js"),live=require("../live-catalog.js");
const data=require("../data/coalitions.json"),archive=require("../data/elections/history/parliaments-2026-11-22.json"),{codes}=require("../config/countries.json");
assert.equal(g.loadCoalitions(data,codes),data);
for(const [country,expected,total] of [["DE",328,630],["AT",110,183],["LU",35,60],["FI",108,200],["NL",66,150]]){
 const r=data.records.find(x=>x.country===country),e=archive.records.find(x=>x.id===r.election.id);
 const s=g.coalitionSeats(r,e);assert.equal(s.seats,expected);assert.equal(s.total,total);assert.equal(s.majority,country!=="NL");
 assert.equal(g.coalitionSeats(r,{...e,provisional:true}),null);
 assert.equal(g.coalitionSeats(r,{...e,id:"different"}),null);
 assert.equal(g.coalitionSeats(r,{...e,rows:e.rows.map((x,i)=>i===0?{...x,seats:null}:x)}),null);
 assert.equal(g.coalitionSeats({...r,event_kind:"agreement_ended"},e),null);
}
for(const mutate of [d=>d.records.push(d.records[0]),d=>d.records[0].source_url="http://example.org",d=>d.records[0].members.push(d.records[0].members[0]),d=>d.records[0].event_on="2099-01-01",d=>d.records[0].election.id="FR-LC01-E20250223"]){
 const d=JSON.parse(JSON.stringify(data));mutate(d);assert.throws(()=>g.loadCoalitions(d,codes));
}
const payload={registry:require("../data/governments.json"),chronicle:require("../data/government-events.json"),legislatures:require("../data/legislatures.json"),cabinets:require("../data/cabinets.json"),cabinetHistory:require("../data/cabinet-history.json"),coalitions:data};
const prepared=live.prepare("governments",payload,codes);
assert.equal(prepared.model.coalitions.records.length,data.records.length);
const reduced=JSON.parse(JSON.stringify(payload));reduced.coalitions.records.pop();
assert.equal(live.isOlder(live.prepare("governments",reduced,codes),prepared),true);
console.log("Coalition evidence, historical seat calculation and retention checks passed");

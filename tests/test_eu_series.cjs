"use strict";
const fs=require("node:fs");
const assert=require("node:assert/strict");
const live=require("../live-catalog.js");
const seriesAPI=require("../eu-series.js");
const read=path=>JSON.parse(fs.readFileSync(path));
const codes=read("config/countries.json").codes;
const base={calendar:read("data/elections/calendar.json"),europe:read("data/elections/european-parliament.json")};
const data=read("data/elections/europe-series.json");
function prepare(europeSeries){return live.prepare("elections",{...base,europeSeries},codes)}
const current=prepare(data);
assert.ok(live.isOlder(live.prepare("elections",base,codes),current));
assert.ok(!live.isOlder(current,live.prepare("elections",base,codes)));
const rows=Object.values(data.terms).flatMap(t=>Object.values(t.lists).flat());
assert.equal(rows.length,1711);
assert.equal(rows.filter(r=>r.votes!==null).length,1029);
assert.equal(seriesAPI.history(data,"turnout","DE")[0].value,64.74);
assert.equal(seriesAPI.history(data,"turnout","EU").at(-1).value,61.99);
assert.equal(seriesAPI.history(data,"turnout","IT")[0].provisional,true);
assert.deepEqual(seriesAPI.history(data,"turnout","HR").at(-1),{year:"2013",value:20.84,eu:null,provisional:false,euProvisional:false});
assert.equal(seriesAPI.history(data,"x","EU").at(-1).value,null);
assert.equal(seriesAPI.history(data,"x","EU")[0].value,0.14);
assert.equal(seriesAPI.history(data,"women","EU")[0].value,38.53);
assert.ok(!data.terms["2024-2029"].lists.GB);
assert.ok(data.terms["2019-2024"].lists.GB.some(r=>r.id==="UK01"));
for(const edit of [
 d=>{d.terms["2024-2029"].lists.DE[0].seats++},d=>{d.turnout["2024"].DE=null},
 d=>{delete d.terms["1979-1984"]},d=>{delete d.turnout["2024"].DE},d=>{d.provisional["1979"]=["HR"]},
 d=>{d.terms["1979-1984"].representation.EU.women=150},
 d=>{d.terms["1979-1984"].lists.DE[1].id=d.terms["1979-1984"].lists.DE[0].id},
 d=>{d.terms["2024-2029"].lists.DE[0].votes=-1}
]){
 const invalid=structuredClone(data);edit(invalid);assert.throws(()=>prepare(invalid),/EU /);
}
console.log("European election results, turnout, provisional figures, missing observations and update compatibility passed.");
const campaign=read("data/elections/campaign.json");
const withCampaign=live.prepare("elections",{...base,europeSeries:data,campaign},codes);
assert.ok(live.isOlder(current,withCampaign));
const federal=campaign.elections.find(e=>e.id==="de-btw-2025").entries;
assert.equal(federal.filter(e=>e.kind==="profile").length,29);
assert.equal(federal.filter(e=>e.kind==="debate").length,2);
assert.equal(federal.filter(e=>e.kind==="short").length,2);
for(const edit of [r=>{r.url="file:///unexpected"},r=>{r.kind="invalid"},r=>{r.kind="debate";delete r.date}]){
 const copy=structuredClone(campaign);edit(copy.elections[0].entries[0]);
 assert.throws(()=>live.prepare("elections",{...base,campaign:copy},codes),/campaign material/);
}

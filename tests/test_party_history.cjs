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

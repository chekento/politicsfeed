"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const gov=require("../governments.js");
const ISO=fs.readFileSync("app.js","utf8").match(/const ISO = "([A-Z ]+)"\.split/)[1].split(" ");
assert.equal(ISO.length,195);
const entries=gov.load(JSON.parse(fs.readFileSync("data/governments.json","utf8")),ISO);
assert.equal(entries.valid,true);
const events=JSON.parse(fs.readFileSync("data/government-events.json","utf8"));
const result=gov.loadEvents(events,entries.entities,ISO);
assert.equal(result.valid,true);
assert.equal(result.events.length,7);
assert.deepEqual(new Set(result.events.map(x=>x.country_iso2)),new Set(["FR","DK","SI","NO","JP","LV","UA"]));
for(const event of result.events){
  assert.equal(gov.validEvent(event,entries.entities,ISO),true);
  assert.ok(entries.entities.some(x=>x.id===event.institution_id&&x.country_iso2===event.country_iso2));
  assert.ok(event.effective_on<=event.source_checked_on);
}
const sample=result.events[0];
assert.equal(gov.validEvent({...sample,effective_on:"2027-01-01"},entries.entities,ISO),false);
assert.equal(gov.validEvent({...sample,source_url:"http://example.invalid"},entries.entities,ISO),false);
assert.equal(gov.validEvent({...sample,country_iso2:"DE"},entries.entities,ISO),false);
assert.equal(gov.validEvent({...sample,institution_id:"unreviewed"},entries.entities,ISO),false);
assert.equal(gov.validEvent({...sample,scope_note:"no"},entries.entities,ISO),false);
assert.equal(gov.validEvent({...sample,source_kind:"rss_guess"},entries.entities,ISO),false);
assert.equal(gov.validEvent({...sample,event_type:"election_result"},entries.entities,ISO),false);
assert.equal(gov.loadEvents({...events,events:[sample,sample]},entries.entities,ISO).valid,false);
assert.equal(gov.timeline(result.events,"NO").length,1);
const all=gov.timeline(result.events);
assert.equal(all[0].country_iso2,"JP");
assert.equal(all[all.length-1].country_iso2,"FR");
assert.equal(gov.timeline(result.events,"AD").length,0);
assert.equal(result.events.filter(x=>x.event_type==="cabinet_reshuffle").length,2);
console.log("Official government notice evidence, timing, references and chronology passed.");


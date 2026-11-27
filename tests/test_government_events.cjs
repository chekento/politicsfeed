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
assert.equal(result.events.length,events.events.length);
for(const country of ["FR","DK","SI","NO","JP","LV","UA","DE","CA","CZ"]){
  assert.ok(result.events.some(event=>event.country_iso2===country), country);
}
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
assert.deepEqual(gov.timeline(result.events,"NO").map(event=>event.id).sort(),
  result.events.filter(event=>event.country_iso2==="NO").map(event=>event.id).sort());
const days=gov.timeline(result.events).map(event=>event.effective_on);
assert.deepEqual(days,[...days].sort().reverse());
assert.equal(gov.timeline(result.events,"AD").length,0);
const germanReshuffle=result.events.find(event=>event.id==="gov-event-de-2026-07-29-reshuffle");
assert.equal(germanReshuffle?.event_type,"cabinet_reshuffle");
assert.equal(germanReshuffle.effective_on,"2026-07-29");
console.log("Official government notice evidence, timing, references and chronology passed.");


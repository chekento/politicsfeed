"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const live=require("../live-catalog.js");
const {publish}=require("../scripts/publish_live_catalogs.cjs");
const {codes}=require("../config/countries.json");
const issued="2026-11-18T12:00:00.000Z";
const earlier="2026-11-17T12:00:00.000Z";
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"catalog-"));
try{
  publish(dir,issued);
  const file=dataset=>path.join(dir,"v1",dataset+".json");
  const read=dataset=>JSON.parse(fs.readFileSync(file(dataset)));
  const parties=read("parties"),elections=read("elections"),governments=read("governments");
  assert.equal(live.validate(parties,"parties",codes).model.registry.parties.length,1462);
  assert.equal(live.validate(elections,"elections",codes).model.events.length,11);
  assert.equal(live.validate(governments,"governments",codes).model.events.events.length,7);
  assert.throws(()=>live.validate(elections,"governments",codes),/format/);
  assert.throws(()=>live.validate({...elections,schema:2},"elections",codes),/format/);
  assert.throws(()=>live.validate({...elections,published_at:earlier},"elections",codes),/source date/);
  elections.payload.calendar.events[0].url="javascript:alert(0)";
  assert.throws(()=>live.validate(elections,"elections",codes),/elections/);
  parties.payload.coverage.country_rows.find(row=>row.country==="DE").candidate_records++;
  assert.throws(()=>live.validate(parties,"parties",codes),/party coverage/);
  governments.payload.chronicle.events[0].institution_id="missing";
  assert.throws(()=>live.validate(governments,"governments",codes),/governments/);
  publish(dir,"2026-11-18T14:00:00.000Z");
  assert.equal(read("elections").published_at,issued);
  const different=read("elections");different.payload.calendar.events.pop();
  fs.writeFileSync(file("elections"),JSON.stringify(different));
  assert.throws(()=>publish(dir,issued,["elections"]),/older revision/);
  assert.deepEqual(read("elections"),different);
  assert.equal(live.directory("https://example.org/live-data/v1"),"https://example.org/live-data/v1/");
  for(const url of ["http://example.org/","https://127.0.0.1/","https://a.local/","https://example.org/path?token=x","https://name@example.org/"])
    assert.throws(()=>live.directory(url),/endpoint/);
}finally{fs.rmSync(dir,{recursive:true,force:true})}
(async()=>{
  const replaced=await live.fetchPackage("https://example.org/elections.json","elections",{fetcher:async(_,opts)=>{
    assert.equal(opts.credentials,"omit");assert.equal(opts.redirect,"error");assert.equal(opts.referrerPolicy,"no-referrer");
    return new Response('{"schema":1}',{headers:{"Content-Type":"application/json; charset=utf-8"}});
  }});
  assert.equal(replaced.schema,1);
  await assert.rejects(live.fetchPackage("x","elections",{fetcher:async()=>new Response("x".repeat(530000),{headers:{"Content-Type":"application/json"}})}),/size/);
  await assert.rejects(live.fetchPackage("x","elections",{fetcher:async()=>new Response("<p>Wrong</p>",{headers:{"Content-Type":"text/html"}})}),/response/);
  console.log("Live catalog contracts, atomic package publishing, limits and rollback verified");
})().catch(error=>{console.error(error);process.exitCode=1});

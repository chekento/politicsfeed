"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {mock}=require("node:test");
const live=require("../live-catalog.js");
const {publish,loadPayload}=require("../scripts/publish_live_catalogs.cjs");
const {codes}=require("../config/countries.json");
const sourceDays=Object.keys(live.limits).map(name=>live.prepare(name,loadPayload(name),codes).day);
const issued=sourceDays.sort().at(-1)+"T12:00:00.000Z";
const clock=mock.method(Date,"now",()=>Date.parse(issued));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"catalog-"));
try{
  publish(dir,issued);
  const file=dataset=>path.join(dir,"v1",dataset+".json");
  const read=dataset=>JSON.parse(fs.readFileSync(file(dataset)));
  const parties=read("parties"),elections=read("elections"),governments=read("governments");
  const regions=read("regions");
  const regionModel=live.validate(regions,"regions",codes);
  assert.equal(regionModel.revisions.municipalityBoundaries,"2026-01-01");
  assert.equal(Object.keys(regions.payload.municipalities).length,16);
  assert.ok(fs.statSync(file("regions")).size<live.limits.regions);
  const districtOnly={directory:regions.payload.directory,boundaries:regions.payload.boundaries};
  assert.ok(live.isOlder(live.prepare("regions",districtOnly,codes),regionModel));
  const mixed={...regions.payload.municipalities,"11":{
    ...regions.payload.municipalities["11"],source_sha256:"e".repeat(64)
  }};
  assert.throws(()=>live.prepare("regions",{...districtOnly,municipalities:mixed},codes),/mixed municipality editions/);
  const missing={...regions.payload.municipalities,"11":{...regions.payload.municipalities["11"],geometries:{}}};
  assert.throws(()=>live.prepare("regions",{...districtOnly,municipalities:missing},codes),/coverage/);
  const mismatched={...regions.payload.municipalities,"11":{...regions.payload.municipalities["11"],
    geometries:{"11000999":regions.payload.municipalities["11"].geometries["11000000"]}
  }};
  assert.throws(()=>live.prepare("regions",{...districtOnly,municipalities:mismatched},codes),/municipality directory join/);
  const uniformOlder=Object.fromEntries(Object.entries(regions.payload.municipalities)
    .map(([state,value])=>[state,{...value,edition:"2025-01-01"}]));
  assert.ok(live.isOlder(live.prepare("regions",{...districtOnly,municipalities:uniformOlder},codes),regionModel));
  assert.equal(live.validate(parties,"parties",codes).model.registry.parties.length,JSON.parse(fs.readFileSync("data/party-coverage.json")).candidate_party_entries);
  assert.equal(live.validate(elections,"elections",codes).model.events.length,elections.payload.calendar.events.length);
  const governmentModel=live.validate(governments,"governments",codes).model;
  assert.equal(governmentModel.events.events.length,governments.payload.chronicle.events.length);
  for(const key of ["cabinets","cabinetHistory","coalitions"])assert.deepEqual(governmentModel[key],governments.payload[key]);
  assert.deepEqual(live.validate(parties,"parties",codes).model.history,parties.payload.history);
  assert.throws(()=>live.validate(elections,"governments",codes),/format/);
  assert.throws(()=>live.validate({...elections,schema:2},"elections",codes),/format/);
  const edition=live.validate(elections,"elections",codes);
  const earlier=new Date(Date.parse(edition.day)-86_400_000).toISOString();
  assert.throws(()=>live.validate({...elections,published_at:earlier},"elections",codes),/source date/);
  assert.equal(edition.model.parliaments.records.length,elections.payload.parliaments.records.length);
  const legacy=live.prepare("elections",{calendar:elections.payload.calendar},codes);
  assert.ok(live.isOlder(legacy,edition));
  const earlierCalendar=structuredClone(elections.payload);
  earlierCalendar.calendar.checked_on="2026-11-01";
  assert.ok(live.isOlder(live.prepare("elections",earlierCalendar,codes),edition));
  const corrupt=structuredClone(elections.payload);
  const entry=corrupt.parliaments.records.find(r=>r.rows.length>0);
  entry.rows[0].seats=-1;
  assert.throws(()=>live.prepare("elections",corrupt,codes),/parliament seats/);
  entry.rows[0].seats=null;
  entry.id=(entry.country==="BB"?"DE":"BB")+"-LC01-E20260512";
  assert.throws(()=>live.prepare("elections",corrupt,codes),/parliament record/);
  elections.payload.calendar.events[0].url="javascript:alert(0)";
  assert.throws(()=>live.validate(elections,"elections",codes),/elections/);
  parties.payload.coverage.country_rows.find(row=>row.country==="DE").candidate_records++;
  assert.throws(()=>live.validate(parties,"parties",codes),/party coverage/);
  governments.payload.chronicle.events[0].institution_id="missing";
  assert.throws(()=>live.validate(governments,"governments",codes),/governments/);
  publish(dir,new Date(Date.parse(issued)+60_000).toISOString());
  assert.equal(read("elections").published_at,issued);
  const different=read("elections");different.payload.calendar.events.pop();
  fs.writeFileSync(file("elections"),JSON.stringify(different));
  assert.throws(()=>publish(dir,issued,["elections"]),/older revision/);
  assert.deepEqual(read("elections"),different);
  assert.equal(live.directory("https://example.org/live-data/v1"),"https://example.org/live-data/v1/");
  for(const url of ["http://example.org/","https://127.0.0.1/","https://a.local/","https://example.org/path?token=x","https://name@example.org/"])
    assert.throws(()=>live.directory(url),/endpoint/);
}finally{
  clock.mock.restore();
  fs.rmSync(dir,{recursive:true,force:true});
}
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

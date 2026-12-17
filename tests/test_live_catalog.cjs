"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {mock}=require("node:test");
const live=require("../live-catalog.js");
const {publish,loadPayload,newsPayload}=require("../scripts/publish_live_catalogs.cjs");
const {checkFreshness}=require("../scripts/check_live_news.cjs");
const {codes}=require("../config/countries.json");
const sourceDays=Object.keys(live.limits).map(name=>live.prepare(name,loadPayload(name),codes).day);
// Simulate release after both the catalog and the independently updated RSS edition.
sourceDays.push(loadPayload("news").snapshot.checked_at.slice(0,10));
const issued=sourceDays.sort().at(-1)+"T12:00:00.000Z";
const clock=mock.method(Date,"now",()=>Date.parse(issued));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"catalog-"));
try{
  publish(dir,issued);
  const file=dataset=>path.join(dir,"v1",dataset+".json");
  const read=dataset=>JSON.parse(fs.readFileSync(file(dataset)));
  assert.ok(!fs.existsSync(file("news")),"Standard catalog export leaves news opt-in");
  const newsAt=new Date(Date.parse(loadPayload("news").snapshot.checked_at)+60000).toISOString();
  publish(dir,newsAt,["news"]);
  const news=read("news");
  assert.equal(checkFreshness(news,120,Date.parse(newsAt)).status,"ok");
  assert.throws(()=>checkFreshness(news,120,Date.parse(newsAt)+180*60000),/exceeds/);
  assert.equal(live.validate(news,"news",codes).model.catalog.sources.length,5);
  const selected=new Set(require("../config/live-news-publication.json").source_ids);
  assert.deepEqual(new Set(news.payload.snapshot.sources.map(row=>row.id)),selected);
  assert.equal(news.payload.snapshot.articles.length,require("../data/news.json").articles.filter(row=>selected.has(row.source_id)).length);
  assert.throws(()=>newsPayload(require("../config/sources.json"), require("../data/news.json"),
    {schema:1,source_ids:["not-a-source"]}),/unavailable for publication/);
  assert.throws(()=>live.validate({...news,published_at:new Date(Date.parse(newsAt)-120000).toISOString()},"news",codes),
    /snapshot after publication/);
  const invalidNews=structuredClone(news);
  invalidNews.payload.snapshot.articles[0].url="https://wrong.example/a";
  assert.throws(()=>live.validate(invalidNews,"news",codes),/news attribution/);
  const mark=structuredClone(news);
  mark.payload.snapshot.articles[0].imported=true;
  assert.equal(live.validate(mark,"news",codes).model.snapshot.articles[0].imported,undefined);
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
  const registered=live.validate(parties,"parties",codes);
  const sources=registered.model.registration.registers;
  assert.deepEqual(sources.map(r=>[r.country,r.entries.length,r.entries.filter(e=>e.parent_id!==null).length]),[["AU",57,23],["CA",14,0],["NZ",17,0]]);
  const query=require("../party-registration.js").search;
  const countryName=code=>({AU:"Australien",CA:"Kanada",NZ:"Neuseeland"}[code]);
  assert.deepEqual(query(sources,{country:"ALL",kind:"party",query:"quebecois Kanada"},countryName).map(r=>r.entry.name),["Bloc Québécois"]);
  assert.equal(query(sources,{country:"AU",kind:"branch",query:"australian labor party"},countryName).length,8);
  assert.deepEqual(query(sources,{country:"NZ",kind:"party",query:"pati maori"},countryName).map(r=>r.entry.name),["Te Pāti Māori"]);
  const cleared=structuredClone(parties.payload);
  cleared.registration.registers.pop();
  assert.ok(live.isOlder(live.prepare("parties",cleared,codes),registered));
  const oldEdition=structuredClone(parties.payload);
  oldEdition.registration.registers[0].source.edition_on="2026-11-05";
  assert.ok(live.isOlder(live.prepare("parties",oldEdition,codes),registered));
  for(const poison of [
    r=>{r.entries[1].parent_id="au:99999"},
    r=>{r.entries[0].registered_on="2026-11-08"},
    r=>{r.entries[1].name=r.entries[0].name},
    r=>{r.source.url="javascript:alert(0)"},
  ]){
    const bad=structuredClone(parties.payload);poison(bad.registration.registers[0]);
    assert.throws(()=>live.prepare("parties",bad,codes),/party registration/);
  }
  assert.throws(()=>live.validate(elections,"governments",codes),/format/);
  assert.throws(()=>live.validate({...elections,schema:2},"elections",codes),/format/);
  const edition=live.validate(elections,"elections",codes);
  const earlier=new Date(Date.parse(edition.day)-86_400_000).toISOString();
  assert.throws(()=>live.validate({...elections,published_at:earlier},"elections",codes),/source date/);
  assert.equal(edition.model.parliaments.records.length,elections.payload.parliaments.records.length);
  assert.deepEqual(edition.model.internationalResults.get("NZ").editions.map(record=>record.date),["2026-11-07","2023-10-14"]);
  const withoutOldElection=structuredClone(elections.payload);
  withoutOldElection.international.elections=withoutOldElection.international.elections.filter(record=>record.date!=="2023-10-14");
  assert.ok(live.isOlder(live.prepare("elections",withoutOldElection,codes),edition));
  const badVotes=structuredClone(elections.payload);
  badVotes.international.elections.at(-1).areas[0].rows[0].votes++;
  assert.throws(()=>live.prepare("elections",badVotes,codes),/international election archive/);
  const legacy=live.prepare("elections",{calendar:elections.payload.calendar},codes);
  assert.ok(live.isOlder(legacy,edition));
  const earlierCalendar=structuredClone(elections.payload);
  earlierCalendar.calendar.checked_on="2026-11-01";
  assert.throws(()=>live.prepare("elections",earlierCalendar,codes),/elections/);
  for(const row of earlierCalendar.calendar.events)delete row.source_checked_on;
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
  await assert.rejects(live.fetchPackage("x","news",{fetcher:async()=>new Response("",{status:404})}),live.PackageUnavailable);
  console.log("Live catalog contracts, atomic package publishing, limits and rollback verified");
})().catch(error=>{console.error(error);process.exitCode=1});

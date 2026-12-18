"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const desk=require("../release-desk");
const row=(tag_name,prerelease=true,draft=false)=>({tag_name,prerelease,draft,published_at:"2025-01-01T01:00:00Z",assets:[{name:"PoliticsFeed-"+tag_name.replace(/^v/,"")+".apk",state:"uploaded",size:3000}]});
test("ordered browser languages, regional packs and German fallback",()=>{
 assert.deepEqual(desk.localePreferences(["unsupported","fr-CA","en-US"],["en","fr","fr-ca","de"]),["fr-ca","fr","en","de"]);
 assert.deepEqual(desk.localePreferences(["en-GB","de-DE"],["en","de"]),["en","de"]);
 assert.deepEqual(desk.localePreferences(["../../en","xx"],["en","de"]),["de"]);
});
test("version comparison compares numbers and stays within the install channel",()=>{
 const listing=[row("v0.1.9-lab"),row("v0.1.100-lab",true,true),row("v0.1.50-alpha"),row("v0.1.51",false),row("v0.1.50-lab")];
 assert.equal(desk.releaseInfo("0.1.49-lab",listing).tag,"v0.1.50-lab");
 assert.equal(desk.releaseInfo("0.1.49-lab",[row("v0.1.49-lab")]).kind,"current");
 assert.equal(desk.releaseInfo("0.1.49-lab",[row("v0.1.51",false)]).kind,"unavailable");
});
test("offline, private GitHub, and stale indexes never claim current",async()=>{
 assert.equal((await desk.check("0.1.49-lab",async()=>({ok:false}),["test"])).kind,"unavailable");
 assert.equal((await desk.check("0.1.49-lab",async()=>({ok:true,text:async()=>JSON.stringify({schema:1,generated_at:"2001-01-01",releases:[row("v0.1.50-lab")]})}),["test"])).kind,"unavailable");
});
test("new institutional feeds are unique and have publisher evidence across the five focus markets",()=>{
 const rows=JSON.parse(fs.readFileSync("config/sources.json","utf8")).sources;
 const extras=rows.filter(x=>x.publisher_feed_index);
 const ids=new Set(), urls=new Set();
 for(const x of extras){assert.equal(x.type,"official");assert.equal(x.rights_status,"review_before_publication");
 assert(!ids.has(x.id)&&!urls.has(x.url));ids.add(x.id);urls.add(x.url);
 assert.equal(new URL(x.publisher_feed_index).protocol,"https:");assert.equal(new URL(x.url).protocol,"https:");}
 for(const code of desk.focus)assert(extras.some(x=>x.country===code),code);
});

test("Android uses the fixed API with optional catalog route and rejects unknown builds",async()=>{
 const git="https://api.github.com/repos/chekento/politicsfeed/releases?per_page=30";
 assert.deepEqual(desk.indexTargets({native:true}),[git]);
 assert.deepEqual(desk.indexTargets({native:true,catalogEndpoint:"https://example.org/v1/"}),["live-catalog-data/app-releases.json",git]);
 let requests=0;
 assert.deepEqual(await desk.check("0.1.49-alpha-preview",()=>{requests++;},["bad"]),{kind:"unavailable"});
 assert.equal(requests,0);
});

test("fresh Android catalog provides a candidate; an undated raw list cannot qualify",async()=>{
 const releases=[row("v0.1.50-lab")], seen=[];
 const mock=(value)=>async(url,settings)=>{
   seen.push([url,settings]);
   return {ok:true,text:async()=>JSON.stringify(value)};
 };
 const routes=desk.indexTargets({native:true,catalogEndpoint:"https://example.org/v1/"});
 const result=await desk.check("0.1.49-lab",mock({schema:1,generated_at:new Date().toISOString(),releases}),routes);
 assert.equal(result.kind,"update");
 assert.equal(result.url,"https://github.com/chekento/politicsfeed/releases/tag/v0.1.50-lab");
 assert.equal(seen[0][1].credentials,"omit");
 assert.equal((await desk.check("0.1.49-lab",mock(releases),[routes[0]])).kind,"unavailable");
 assert.equal((await desk.check("0.1.49-lab",mock(releases),desk.indexTargets())).kind,"update");
});

test("local comparison rejects foreign links, other channels and non-version paths",()=>{
 const check=value=>desk.compareLink("0.1.49-lab",value).kind;
 assert.equal(check(desk.releases+"/tag/v0.1.50-lab"),"update");
 assert.equal(check("0.1.49-lab"),"current");
 for(const bad of ["v0.1.50","v0.1.50-beta","https://example.net/v0.1.50-lab",desk.releases+"/tag/v0.1.50-lab?fake","v1.1.5-lab/path"])
   assert.equal(check(bad),"unavailable");
});

test("download requires an uploaded, nonempty APK for this version and never uses an untrusted URL",()=>{
 const valid=row("v0.1.52-lab"), apk=valid.assets[0];
 for(const invalid of [[],[null],[{...apk,size:0}],[{...apk,state:"new"}],[{...apk,name:"PoliticsFeed-0.1.51-lab.apk"}]]){
   assert.equal(desk.releaseInfo("0.1.51-lab",[{...valid,assets:invalid}]).kind,"unavailable");
 }
 apk.browser_download_url="https://example.net/untrusted.apk";
 const result=desk.releaseInfo("0.1.51-lab",[valid]);
 assert.equal(result.download,desk.releases+"/download/v0.1.52-lab/PoliticsFeed-0.1.52-lab.apk");
 assert.equal(desk.releaseInfo("0.1.51-lab",[{...valid,published_at:"2999-01-01"}]).kind,"unavailable");
});

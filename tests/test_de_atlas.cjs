"use strict";
const assert=require("node:assert/strict");
const regions=require("../regions.js");
const de=require("../de-atlas.js");
global.window={PoliticsRegions:regions};
const {nodes,issues,provenance}=regions.load(require("../config/regions.json"));
const profiles=require("../data/de-profiles.json");
const portals=require("../data/de-directory.json").portals;
assert.deepEqual(issues,[]);
assert.equal(profiles.region_date,provenance.dataset_date);
assert.equal(Object.keys(profiles.values).length,nodes.length);
assert.equal(profiles.values.DE[0],83467117);
assert.equal(nodes.filter(n=>n.level==="district").reduce((s,n)=>s+profiles.values[n.official_code][0],0),profiles.values.DE[0]);
const counts={};
for(const n of nodes){
 const [population,ha,zip]=profiles.values[n.official_code||"DE"];
 assert.ok(Number.isInteger(population)&&population>=0&&Number.isInteger(ha)&&ha>0);
 if(n.level==="municipality")assert.match(zip,/^\d{5}$/);
 counts[n.level]=(counts[n.level]||0)+1;
}
assert.deepEqual(counts,{country:1,state:16,district:401,municipality:10747});
const feeds=require("../config/sources.json").sources;
assert.ok(feeds.length<=640);
const live=feeds.filter(f=>f.enabled&&f.country==="DE");
assert.ok(live.length>=89);
assert.equal(new Set(live.map(f=>f.url)).size,live.length);
assert.equal(new Set(feeds.map(f=>f.id)).size,feeds.length);
assert.equal(new Set(feeds.filter(f=>f.enabled).map(f=>f.url)).size,feeds.filter(f=>f.enabled).length);
for(const s of feeds.filter(f=>f.enabled)){
 const u=new URL(s.url);
 assert.ok(u.protocol==="https:"&&[s.site,...(s.feed_hosts||[])].some(h=>u.hostname===h||u.hostname.endsWith("."+h)));
 assert.match(s.id,/^[a-z0-9._-]{2,90}$/);
}
for(const s of portals){
 const u=new URL(s.url);assert.ok(u.protocol==="https:"&&!u.password&&!u.username);
 if(s.ags)assert.ok(nodes.some(n=>n.official_code===s.ags&&regions.chain(nodes,n.id).some(r=>r.feed_region===s.region)));
}
for(const land of nodes.filter(n=>n.level==="state")){
 assert.ok(live.some(f=>f.region===land.feed_region));
 for(const k of ["Landesportal","Landesparlament","Wahlen","Statistik","Kommunalpolitik"])assert.ok(portals.some(p=>p.kind===k&&p.region===land.feed_region));
}
const m=de.mentionMatcher(nodes,regions.byFeed(nodes,"AHRENSBURG"));
assert.ok(m({title:"Haushalt in Ahrensburg",country:"DE",region:"SH"}));
assert.ok(!m({title:"Ahrensburger Straße",country:"DE",region:"SH"}));
assert.ok(!m({title:"Ahrensburg",country:"DE",region:"BY"}));
const duplicate=nodes.find(x=>x.level==="municipality"&&x.name.split(",")[0]==="Buchholz");
assert.ok(!de.mentionMatcher(nodes,duplicate)({title:"Buchholz",country:"DE",region:"DE"}));
assert.equal(de.search(nodes,"Muenchen Bayern")[0].node.official_code,"09162000");
assert.equal(de.search(nodes,"01062001")[0].node.name,"Ahrensburg, Stadt");
console.log(counts,live.length,portals.length);
const races=require("../data/elections/de-states.json");
assert.equal(races.states.length,16);
assert.equal(new Set(races.states.map(r=>r.code)).size,16);
for(const race of races.states){
  assert.equal(nodes.find(n=>n.official_code===race.code).name,race.state);
  assert.equal(race.rows.reduce((a,b)=>a+b.seats,0),race.seats);
  assert.equal(race.turnout,Math.round(1000*race.voters/race.eligible)/10);
  assert.equal(new URL(race.url).hostname,"www.bundeswahlleiterin.de");
  assert.ok(race.date<=races.checked&&Number.isFinite(Date.parse(race.date)));
}
const extra=require("../data/de-media.json").links;
const idsByType=type=>extra.filter(x=>x.kind===type);
assert.ok(idsByType("forum").length>=21);
assert.ok(idsByType("usenet").length>=14);
assert.equal(extra.length,new Set(extra.map(x=>new URL(x.url).href)).size);
for(const x of extra){
 const u=new URL(x.url);
 assert.ok(u.protocol==="https:"&&!u.username&&!u.password);
 if(x.kind==="usenet")assert.equal(u.href,"https://groups.google.com/g/"+x.name);
}
const rss=live.filter(x=>!x.format);
assert.ok(rss.length>=289);
assert.ok(rss.every(s=>s.device_only&&s.rights_status==="review_before_publication"));
assert.ok(rss.filter(s=>s.id.startsWith("de-rss-")).every(s=>new URL(s.evidence).protocol==="https:"));
const votes=live.find(s=>s.id==="de-aw-votes");
assert.equal(votes.rights_status,"CC0");
assert.equal(votes.format,"aw-polls");
const german=require("../data/news.json").articles.filter(a=>a.country==="DE");
assert.ok(german.length>0&&german.every(a=>a.source_id===votes.id));

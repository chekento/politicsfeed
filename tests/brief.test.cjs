"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const brief=require("../brief");
globalThis.EuroAtlas=require("../europe");
const {subjects}=require("../press");
const {compileSearch}=require("../news-filter");
const now="2026-12-21T18:00:00Z";
const row=(id,country,h,title,source_id=country)=>({id,country,title,source_id,type:country==="FR"?"official":"media",published_at:new Date(Date.parse(now)-h*36e5).toISOString()});
const data=[row(1,"DE",24,"Bundestag beschließt Haushalt"),row(2,"FR",1,"Nouvelle loi"),row(3,"DE",0,"Wahlen"),row(4,"LV",55,"Parlament"),row(5,"LV",-5,"Wahlen"),{...row(6,"FR",2,"loi"),stale:true},{...row(7,"DE",0,"Wahlen"),published_at:null}];
function filtered(q){return brief.select([...data,data[1]],q,now,subjects,compileSearch).map(r=>r.id)}
test("topic, type, time and text combine without duplicate, stale or future matches",()=>{
  assert.deepEqual(filtered({topic:"law",hours:24}),[2,1]);
  assert.deepEqual(filtered({topic:"law",kind:"official",hours:24}),[2]);
  assert.deepEqual(filtered({topic:"law",term:"Haushalt"}),[1]);
  assert.deepEqual(filtered({hours:24,topic:"vote"}),[3]);
  assert.deepEqual(filtered({term:'"Bundestag" -Haushalt'}),[]);
});
test("preferences match countries, publishers and any selected interest",()=>{
  assert.deepEqual(filtered({countries:["FR","DE"],interests:["money","law"],feeds:["DE"]}),[1]);
  assert.deepEqual(filtered({feeds:["DE"],hours:6}),[3]);
  assert.deepEqual(filtered({countries:["BE"]}),[]);
});
test("six chronological intervals, multi-topic headlines, inclusive day boundary",()=>{
  const counts=brief.activity(data,now,subjects);
  assert.deepEqual(counts.find(x=>x.id==="law").bins,[1,0,0,0,0,1]);
  assert.equal(counts.find(x=>x.id==="money").total,1);
  assert.equal(counts.find(x=>x.id==="vote").total,1);
});
test("opt-in preferences contain no URLs or arbitrary queries",()=>{
  assert.deepEqual(brief.restore({myTopics:["law","law","x"],mySources:["de-abc","https://bad.invalid"],term:"my search",compactNews:"true"}),{myTopics:["law"],mySources:["de-abc"],compactNews:false});
  assert.equal(brief.restore({mySources:Array.from({length:90},(_,i)=>"feed-"+i)}).mySources.length,60);
});

test("identical titles preserve all records and keep other dates, imports and cache status distinct",()=>{
  const headline=data[0],again={...headline,id:22,source_id:"second",title:"  "+headline.title+" "};
  const items=[headline,data[1],again,{...again,stale:true},{...again,imported:true},{...again,title:again.title+" 2027"}];
  const grouped=brief.groupTitles(items);
  assert.equal(grouped.length,5);assert.equal(grouped[0].first,headline);
  assert.deepEqual(grouped[0].others,[again]);
  assert.equal(grouped.reduce((sum,g)=>sum+1+g.others.length,0),items.length);
  assert.equal(brief.groupTitles(items.map(article=>({article})),x=>x.article).length,5);
});

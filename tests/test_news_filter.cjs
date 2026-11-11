"use strict";
const assert=require("node:assert/strict");
const filters=require("../news-filter.js");
const now=Date.parse("2026-11-11T12:00:00Z");
const articles=[
 {id:"a",source_id:"A",published_at:"2026-11-11T10:00:00Z",stale:false,title:"Wahl"},
 {id:"b",source_id:"B",published_at:"2026-11-08T10:00:00Z",stale:false,title:"Klima"},
 {id:"c",source_id:"A",published_at:"2026-10-01T10:00:00Z",stale:true,title:"Wahl"},
 {id:"d",source_id:"A",published_at:null,stale:false,title:"Wahl"},
 {id:"e",source_id:"B",published_at:"2026-11-12T10:00:00Z",stale:false,title:"Wahl"}
];
const topics=a=>a.title==="Wahl"?["election"]:["climate"];
const defaults=filters.normalize({source:"invalid",period:"year",topic:"x",freshness:"bad"},["A","B"],["election","climate"]);
assert.deepEqual(defaults,{source:"ALL",period:"any",freshness:"all",topic:"ALL"});
assert.equal(filters.filter(articles,{filters:defaults,nowMs:now,topicFn:topics}).length,5);
assert.deepEqual(filters.filter(articles,{filters:{period:"24h"},nowMs:now}).map(x=>x.id),["a"]);
assert.deepEqual(filters.filter(articles,{filters:{period:"7d"},nowMs:now}).map(x=>x.id),["a","b"]);
assert.deepEqual(filters.filter(articles,{filters:{period:"30d"},nowMs:now}).map(x=>x.id),["a","b"]);
assert.deepEqual(filters.filter(articles,{filters:{source:"A",freshness:"stale"},nowMs:now}).map(x=>x.id),["c"]);
assert.deepEqual(filters.filter(articles,{filters:{source:"B",topic:"climate"},nowMs:now,topicFn:topics}).map(x=>x.id),["b"]);
assert.equal(filters.filter(articles,{filters:{topic:"election"},nowMs:now}).length,0);
assert.equal(filters.matches(articles[3],{filters:{period:"24h"},nowMs:now}),false);
assert.equal(filters.matches(articles[4],{filters:{period:"24h"},nowMs:now}),false);
console.log("Time, topic, source, stale and missing/future date filters passed.");

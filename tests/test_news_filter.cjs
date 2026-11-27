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

const searchRows=[
 {id:"ki",title:"Künstliche Intelligenz verändert den Arbeitsmarkt",source_name:"Politik Heute"},
 {id:"jobs",title:"Jobs und KI: Debatte im Parlament",source_name:"Reuters"},
 {id:"sport",title:"KI im Sport",source_name:"Politik Heute"},
 {id:"phrase",title:"Der künstliche Markt für Intelligenz",source_name:"Andere Quelle"},
 {id:"literal",title:"C++ und [KI] im Parlament",source_name:"Andere Quelle"}
];
const ids=query=>searchRows.filter(filters.compileSearch(query)).map(a=>a.id);
assert.deepEqual(ids("KI Jobs"),["jobs"],"Separate words combine with AND regardless of title order");
assert.deepEqual(ids('"künstliche Intelligenz" Arbeitsmarkt OR KI Jobs'),["ki","jobs"]);
assert.deepEqual(ids('"kunstliche intelligenz"'),["ki"],"Accents and case are folded");
assert.deepEqual(ids('KI -Sport'),["jobs","literal"]);
assert.deepEqual(ids('KI Reuters'),["jobs"],"Terms may match title and publisher separately");
assert.deepEqual(ids('"Politik Heute" -"künstliche Intelligenz"'),["sport"]);
assert.deepEqual(ids("C++ [KI]"),["literal"],"Regex metacharacters remain literal");
assert.deepEqual(ids('Jobs | Arbeitsmarkt'),["ki","jobs"]);
assert.deepEqual(ids('OR Jobs OR'),["jobs"],"Empty OR branches never match everything");
assert.deepEqual(ids('"Intelligenz Politik"'),[],"Phrases never cross metadata fields");
assert.equal(filters.compileSearch('')({}),true);
assert.equal(filters.compileSearch('-Sport')({title:"Sport"}),false);
assert.equal(filters.compileSearch('"Jobs')({title:"Jobs"}),true,"An unfinished quote is tolerated");
assert.equal(filters.compileSearch('KI')({}),false);
assert.equal(filters.compileSearch('Künstliche')({title:"Ku\u0308nstliche"}),true);
console.log("Combined search, OR groups, phrases, exclusions, Unicode and literal input passed.");


const inRange=(from,to)=>filters.filter(articles,{filters:{from,to},nowMs:now}).map(item=>item.id);
assert.deepEqual(inRange("2026-11-08","2026-11-11"),["a","b"]);
assert.deepEqual(inRange("2026-11-08","2026-11-08"),["b"]);
assert.deepEqual(inRange("","2026-10-01"),["c"]);
assert.deepEqual(inRange("2026-11-01",""),["a","b"]);
assert.deepEqual(inRange("2026-11-11","2026-11-08"),[]);
assert.deepEqual(inRange("2026-02-30",""),[]);
assert.deepEqual(inRange("2026-11-12","2026-11-12"),[]);
assert.equal(filters.matches({published_at:"2026-11-10T23:30:00-02:00"},{filters:{from:"2026-11-11",to:"2026-11-11"},nowMs:now}),true);
assert.equal(filters.matches(articles[2],{filters:{from:"2026-10-01",to:"2026-10-01",period:"7d"},nowMs:now}),false);

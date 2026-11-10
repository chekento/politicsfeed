"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../ranking.js");
const p=window.PoliticsRanking;
const at="2026-11-10T21:00:00Z";
const src=[
{id:"a",site:"example.org"},{id:"b",site:"example.org"},
{id:"c",site:"second.org"},{id:"d",site:"third.org"}
];
const article=(id,source,time,title,topics=[],extras={})=>({id,source_id:source,
  published_at:time,title,topics,stale:false,country:"DE",type:"media",...extras});
const topicFn=x=>x.topics;
const articles=[
article("older","a","2026-11-10T13:00:00Z","Politischer Haushalt im Parlament",["economy"]),
article("fresh","d","2026-11-10T20:55:00Z","Verschiedenes zur Schule",[]),
article("match","b","2026-11-10T18:00:00Z","Landtagswahl in Ahrensburg",["election"]),
article("match2","c","2026-11-10T16:00:00Z","Kommunalwahl in Hamburg",["election"]),
article("stale","d","2026-11-10T21:00:00Z","Wahlprogramme",["election"],{stale:true}),
article("undated","d",null,"Politik",[])
];
const latest=p.rank(articles,{mode:"latest",checkedAt:at,sources:src,topicFn});
assert.deepEqual(latest.map(x=>x.article.id),["fresh","match","match2","older","undated","stale"]);
assert(latest.every(x=>x.score===null),"Latest mode does not present hidden priority score");
const general=p.rank(articles,{mode:"general",checkedAt:at,sources:src,topicFn});
assert(general[0].score!==null);
assert(general.every(x=>!x.article.stale||x===general.at(-1)));
assert(general.find(x=>x.article.id==="match").reasons.some(x=>x.factor==="Themenbreite"));
const samePublisher=p.rank([articles[2],{...articles[3],source_id:"a"}],{mode:"general",checkedAt:at,sources:src,topicFn});
assert(!samePublisher[0].reasons.some(x=>x.factor==="Themenbreite"),"Two feeds under same publisher are not independent");
const personal=p.rank(articles,{
mode:"personal",checkedAt:at,sources:src,topicFn,
topics:["election"],keywords:["Ahrensburg"],focusCountries:["DE"],
weights:{freshness:1,breadth:1,official:0,topics:5,locality:1}
});
assert.equal(personal[0].article.id,"match","Explicit topic+keyword priority can outrank an unrelated newer title");
assert(personal[0].reasons.some(x=>x.factor==="Meine Themen"));
assert.equal(p.rank(articles,{mode:"general",checkedAt:at,sources:src,topicFn,
topics:["election"],keywords:["Ahrensburg"]})[0].score,general[0].score,
"General ranking must not silently use personal keywords or inferred preference");
assert.deepEqual(p.preferences({mode:"bad",weights:{freshness:100,breadth:-2,official:"abc"},topics:["election","election","invalid"],keywords:"  Ahrensburg; AfD; a; KlImA  "}),
 {mode:"latest",weights:{freshness:5,breadth:0,official:0,topics:4,locality:2},
 topics:["election"],keywords:["ahrensburg","afd","klima"],focusCountries:[]});
assert(p.contains("Neue Wahl in Hamburg","wahl"));
assert(!p.contains("Wahllos entschieden","wahl"));
assert(!p.contains("Anti-FDP","fdp"),"Hyphenated abbreviations cannot be casually conflated");
assert.equal(p.freshness(100),0);
assert.equal(p.freshness(-2),0);
assert.equal(p.freshness(0),10);
assert(p.rank(articles,{mode:"latest",checkedAt:at,sources:src,topicFn})
 .every(row=>!Object.hasOwn(row.article,"rankScore")),"Original RSS records remain untouched");
const digestLatest=p.topicDigest(latest,topicFn);
assert.equal(digestLatest[0].id,"election","Most recent classified topic should lead in Latest mode");
assert.equal(digestLatest.find(t=>t.id==="election").title_count,2);
const digestPersonal=p.topicDigest(personal,topicFn);
assert.equal(digestPersonal[0].id,"election","Selected topics drive topic overview order");
assert.equal(digestPersonal.find(t=>t.id==="election").leading_article.id,"match");
assert(digestPersonal.every(t=>!t.leading_article.stale),"Stale cached titles do not count as fresh topics");
console.log("User-controlled ranking passed: chronological, general, personal, publisher independence, topic digest and privacy");

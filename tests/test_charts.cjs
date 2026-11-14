"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../charts.js");
const c=window.PoliticsCharts;
const rows=[
 {id:"1",title:"Landtagswahl: Abstimmung über Wahlrecht",source_id:"s1",source_name:"Landtag",type:"official",published_at:"2026-11-10T10:00:00Z",stale:false},
 {id:"2",title:"Election results to follow",source_id:"s2",source_name:"Press",type:"media",published_at:"2026-11-10T16:00:00Z",stale:false},
 {id:"3",title:"Kommunaler Haushalt und Klima",source_id:"s2",source_name:"Press",type:"media",published_at:"2026-11-09T16:00:00Z",stale:false},
 {id:"4",title:"Wahllos gefällte Bäume",source_id:"s3",source_name:"Other",type:"media",published_at:"2026-11-09T16:00:00Z",stale:true}
];
assert.equal(c.electionMatches(rows.filter(x=>!x.stale)).length,2);
assert.deepEqual(c.matchedTopics(rows[3]),[],"No substring false positives for Wahllos");
assert.ok(c.matchedTopics(rows[0]).includes("parliament")===false || c.matchedTopics(rows[0]).includes("election"));
assert.equal(c.metrics(rows.filter(x=>!x.stale)).official,1);
assert.equal(c.metrics(rows.filter(x=>!x.stale)).publishers,2);
assert.equal(c.sourceCounts(rows).find(x=>x[0]==="Press")[1],2);
assert.equal(c.days(rows).length,2);
assert.equal(c.topicCounts(rows).find(x=>x.id==="election").count,2);
console.log("Election keyword, de-duplication assumptions, topical and temporal analytics passed.");


// Cached headline classifications must not outlive title edits or leak mutable arrays.
const changingHeadline={title:"Bundestagswahl"};
const originalTopics=window.PoliticsCharts.matchedTopics(changingHeadline);
assert.ok(originalTopics.includes("election"));
originalTopics.push("poisoned-topic");
assert.ok(!window.PoliticsCharts.matchedTopics(changingHeadline).includes("poisoned-topic"));
changingHeadline.title="city council";
assert.ok(window.PoliticsCharts.matchedTopics(changingHeadline).includes("local"));
assert.ok(!window.PoliticsCharts.matchedTopics(changingHeadline).includes("election"));

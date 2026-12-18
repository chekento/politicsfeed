"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {compare,pick,subjects}=require("../press");
const rows=["Budget cuts in Congress","Klima und Energie","No matches","Elections today","Budget cuts in Congress"].map((title,i)=>({title,source_id:"s"+i,id:"n"+i,country:i===1?"DE":"US",url:"https://site"+i+".test/",type:i===1?"official":"media",stale:i===3}));
test("title topics use whole words, not substrings and track corrections",()=>{
 const a={title:"Energie, KI und Wirtschaft"};assert.deepEqual(subjects(a),["money","energy","tech"]);
 a.title="Tequila, Kiosk und Wahl";assert.deepEqual(subjects(a),["vote"]);
});
test("market shares use the matching source type, no stale rows or duplicate IDs",()=>{
 const [us,de,uk]=compare([...rows,rows[0]],["US","DE","GB"],"money","all");
 assert.deepEqual([us.total,us.rows.length,us.feeds,us.share],[3,2,2,67]);
 assert.equal(de.share,0);assert.equal(uk.share,null);
 assert.equal(compare(rows,["DE"],"all","media")[0].total,0);
 assert.equal(compare(rows,["US"],"all","all",a=>a.title.includes("No"))[0].rows.length,1);
});
test("featured titles require distinct sites, valid links, current items and unique titles",()=>{
 assert.deepEqual(pick([...rows,{...rows[0],url:"javascript:void(0)",title:"x",source_id:"bad"}]),rows.slice(0,3));
 assert.deepEqual(pick([rows[0],{...rows[1],url:rows[0].url}]),[rows[0]]);
});

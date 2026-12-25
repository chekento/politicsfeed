const {test}=require("node:test");
const assert=require("node:assert/strict");
const {channels,clean,videoUrl,normalizePins}=require('../video.js');
test("only public YouTube watch, live and shorts URLs resolve to video IDs",()=>{
 for(const url of ['https://www.youtube.com/watch?v=abcde-1234_&utm=hello','https://www.youtube.com/shorts/abcde-1234_','https://www.youtube.com/live/abcde-1234_'])
   assert.equal(videoUrl(url),'https://www.youtube.com/watch?v=abcde-1234_');
 for(const url of ['https://example.test/shorts/abcde-1234_','https://www.youtube.com/watch?v=javascript:','https://me@www.youtube.com/watch?v=abcde-1234_','javascript:alert(1)','https://www.youtube.com/redirect?a=abcde-1234_'])assert.equal(videoUrl(url),"");
});
test("channel identity, markets, search terms and optional suffix",()=>{
 assert.equal(channels.length,50);assert.equal(new Set(channels.map(x=>x[2])).size,50);
 assert.ok(channels.every(r=>/^UC[\w-]{22}$/.test(r[2])));
 for(const market of ["DE","US","GB","CA","AU","EU"])assert.ok(channels.some(r=>r[0]===market));
 assert.equal(clean("   ","live"),"");assert.equal(clean("Berlin    heute","live"),"Berlin heute live");
 assert.ok(clean("a".repeat(220),"#Shorts").length<=180);
});
test("all newly added feeds have an evidence URL and are opt-in only",()=>{
 const sources=require('../config/sources.json').sources;
 const added=sources.filter(x=>/^[a-z]{2}-rss-[a-f0-9]{14}$/.test(x.id));
 assert.equal(added.length,96);assert.ok(sources.length<=640);
 assert.equal(new Set(sources.map(x=>x.id)).size,sources.length);
 for(const a of added){
  assert.ok(a.enabled&&a.device_only&&a.rights_status==="review_before_publication");
  assert.ok(new URL(a.evidence).protocol==="https:"&&new URL(a.url).protocol==="https:");
  const host=new URL(a.url).hostname;
  assert.ok(host===a.site||host.endsWith("."+a.site));
 }
});

test("pinned channels only retain distinct public channel IDs",()=>{
 const id=channels[0][2];assert.deepEqual(normalizePins([id,id,"javascript:alert(1)",null]),[id]);assert.deepEqual(normalizePins(null),[]);
});

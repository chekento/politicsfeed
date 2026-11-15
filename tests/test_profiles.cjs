const assert=require('node:assert/strict'),P=require('../profiles.js');
global.window={};require('../ranking.js');require('../youtube-shortcuts.js');
const ctx={countries:['DE','US'],regions:[{country:'DE',feed_region:'SH'}],feeds:['source-a'],topics:['election'],densities:['research','compact'],
 ranking:window.PoliticsRanking,filters:require('../news-filter.js'),location:require('../location.js'),sources:require('../user-sources.js'),translation:require('../translation.js'),shortcuts:window.PoliticsShortcuts};
const input={country:'US',region:'SH',theme:'system',reduceMotion:true,consent:true,sourceType:'official',disabledSources:['source-a','bad'],
 location:{city:'  New York  ',method:'device',latitude:40.7,longitude:-74},userSources:[{name:'Example',url:'https://example.org/rss'}],youtubeShortcuts:ctx.shortcuts.defaults(),watch:['Example','Example'],countryWatch:['US','XX'],priorityMode:'personal',priorityTopics:['election'],newsFilters:{period:'7d'},newsDensity:'compact'};
const encoded=P.encode(input,ctx),out=P.decode(encoded,ctx);
assert.equal(out.country,'US');assert.equal(out.region,'DE');assert.equal(out.location.city,'New York');assert.equal(out.location.method,'manual');
assert.equal(out.theme,'system');assert.equal(out.reduceMotion,true);assert.equal(out.sourceType,'official');assert.deepEqual(out.disabledSources,['source-a']);assert.deepEqual(out.countryWatch,['US']);assert.deepEqual(out.watch,['Example']);
assert.equal(out.userSources.length,1);assert.equal(out.youtubeShortcuts.length,3);assert.equal(out.newsFilters.period,'7d');assert.equal(out.newsDensity,'compact');
assert.equal(Object.hasOwn(out,'consent'),false);assert.equal(encoded.includes('latitude'),false);assert.equal(encoded.includes('longitude'),false);
assert.equal(P.decode(P.encode(out,ctx),ctx).location.method,'manual');
for(const raw of ['[]','{}','not json',JSON.stringify({format:P.FORMAT,schema:'1',preferences:input}),JSON.stringify({format:P.FORMAT,schema:2,preferences:input}),JSON.stringify({format:P.FORMAT,schema:1,preferences:[]}), ' '.repeat(P.MAX_BYTES+1)])assert.throws(()=>P.decode(raw,ctx));
const unsafe=P.decode(JSON.stringify({format:P.FORMAT,schema:1,preferences:{...input,userSources:[{name:'Local',url:'https://127.0.0.1/rss'}],theme:'unrecognized',country:'XX'}}),ctx);
assert.equal(unsafe.country,'ALL');assert.equal(unsafe.theme,'dark');assert.deepEqual(unsafe.userSources,[]);
assert.equal(P.normalize({...input,country:'DE',region:'SH'},ctx).region,'SH');
const customLayout=[{id:'chronicle',visible:true},{id:'map',visible:false},{id:'news',visible:true},{id:'activity',visible:false}];
assert.deepEqual(P.decode(P.encode({...input,dashboardLayout:customLayout},ctx),ctx).dashboardLayout,customLayout);
assert.deepEqual(out.dashboardLayout.map(x=>x.id),['map','news','activity','chronicle']);
console.log('Preference file round-trip, version/size checks, geographic validation, no imported consent/coordinates and source safety passed.');


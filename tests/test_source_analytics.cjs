"use strict";
const assert=require('node:assert/strict'),api=require('../source-analytics.js');
const catalog={sources:[{id:'a',enabled:true,country:'DE'},{id:'b',enabled:true,country:'GLOBAL'},{id:'c',enabled:false,country:'FR'},{id:'d',enabled:true,country:'US'},{id:'e',enabled:true,country:'US'}]};
const snapshot={sources:[{id:'a',state:'ok'},{id:'b',state:'blocked'},{id:'c',state:'ok'},{id:'d',state:'disabled'},{id:'not-in-catalog',state:'ok'}],articles:[{source_id:'a'},{source_id:'a'},{source_id:'b'}]};
const result=api.summarize(catalog,snapshot,['DE','FR','US']);
assert.equal(result.total,5);assert.equal(result.enabled,4);assert.equal(result.checked,2);assert.equal(result.success,50);
assert.equal(result.counts.unknown,2);assert.equal(result.counts.disabled,1);assert.deepEqual(result.coverage,['DE','US']);
assert.equal(result.rows.find(r=>r.source.id==='a').count,2);
assert.equal(api.summarize({sources:[]},{},[]).success,null,'Absent measurements must not turn into a zero-percent success claim');
const history={days:{'2026-11-11':{observed_new_titles:3,official_titles:1,media_titles:2},'2026-11-09':{observed_new_titles:8},bad:{observed_new_titles:100}}};
assert.deepEqual(api.history(history,7).map(r=>r.day),['2026-11-09','2026-11-11'],'Missing dates must remain absent');
assert.equal(api.history(history,1)[0].count,3);
const health={days:{'2026-11-10':{sources:{a:{ok:2,failed:1,blocked:1,rate_limited:0,invalid:0,disabled:9}}},'2026-11-11':{sources:{}}}};
assert.deepEqual(api.healthDays(health,'a'),[{day:'2026-11-10',checks:4,success:50},{day:'2026-11-11',checks:0,success:null}]);
console.log('Source analysis: observed denominator, unknown states, country coverage and real-day history passed.');

assert.deepEqual(api.history({days:{'2026-01-01':{observed_new_titles:10},'2026-11-13':{observed_new_titles:2}}},7).map(r=>r.day),['2026-11-13'],'7 days means calendar days anchored to the latest observation');

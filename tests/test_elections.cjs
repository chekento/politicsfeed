"use strict";
const assert=require('node:assert/strict');
global.window={};require('../elections.js');
const api=window.PoliticsElections,data=require('../data/elections/btw2025.json');
const clone=()=>structuredClone(data);
assert.equal(api.load(data).valid,true);
assert.equal(api.load(null).valid,false);
assert.equal(data.areas.filter(a=>a.level==='state').length,16);
assert.equal(data.areas.filter(a=>a.level==='constituency').length,299);
const national=data.areas.find(a=>a.id==='DE'),rows=api.results(national);
assert.equal(national.voters[0],49928653);
assert.equal(national.valid[1],49649512);
assert.equal(rows.find(p=>p.name==='SPD').votes,8149124);
assert.equal(rows.find(p=>p.name==='CDU').votes,11196374);
assert.equal(rows.find(p=>p.name==='CSU').votes,2964028);
assert.equal(api.formatPercent(api.turnout(national)),'82,5 %');
assert.equal(api.formatPercent(rows.find(p=>p.name==='AfD').share),'20,8 %');
assert.equal(api.formatDelta(rows.find(p=>p.name==='SPD').delta),'-9,3 Pp.');
assert.equal(rows.find(p=>p.name==='BSW').previousShare,null);
assert.equal(rows.find(p=>p.name==='BSW').delta,null,'A new party must not get a fabricated previous zero');
assert.equal(api.formatShare(rows.find(p=>p.name==='BSW').share),'4,98 %','Rounding must not present a below-five share as five percent');
assert.equal(api.formatShare(0),'0,00 %');
assert.equal(api.formatShare(0.004),'<0,01 %','A small positive share must not appear as zero');
assert.equal(api.formatShare(null),'–');
const ssw=api.stateResults(data,'second','SSW','share');
assert.equal(ssw.length,16);
assert.equal(ssw[0].id,'DE-SH');
assert.equal(ssw.filter(a=>a.share!==null).length,1);
assert.ok(ssw.slice(1).every(a=>a.share===null&&a.votes===null));
const sswMap=api.mapValues(data,'second','party','SSW');
assert.match(sswMap['DE-SH'].label,/SSW: .*Stimmen/);
assert.match(sswMap['DE-BY'].label,/kein Stimmenwert/);
assert.equal(sswMap['DE-BY'].color,'#697c88');
assert.equal(Object.keys(sswMap).length,16);
assert.ok(api.stateResults(data,'first','AfD','share').every((a,i,all)=>i===0||all[i-1].share>=a.share));
assert.ok(api.stateResults(data,'second',null,'turnout').every((a,i,all)=>i===0||all[i-1].turnout>=a.turnout));
assert.ok(Object.values(api.mapValues(data,'second','party',null)).every(a=>/kein Stimmenwert/.test(a.label)));
assert.equal(rows.find(p=>p.name==='Übrige').share,null,'Missing current results remain unknown');
assert.equal(api.formatPercent(null),'–');
assert.equal(api.results(national,'first').find(p=>p.name==='SPD').votes,9936433);
assert.equal(Object.keys(api.mapValues(data)).length,16);
assert.match(api.mapValues(data,'second','turnout')['DE-HH'].label,/Wahlbeteiligung/);
assert.match(api.sourceUrl(data.areas.find(a=>a.id==='DE-WK-001')),/land-1\/wahlkreis-1.html$/);
assert.equal(api.areas(data,'DE-HH').length,6);
for(const mutate of [
 d=>d.status='provisional',d=>d.areas.pop(),d=>d.areas[1].id=d.areas[0].id,
 d=>d.areas[20].parent_id='MISSING',d=>d.areas[20].code=null,
 d=>d.areas[0].groups[0].votes[1]=-1,d=>d.areas[0].groups[0].votes[1]='8149124',
 d=>d.areas[0].voters[0]++,d=>d.source.sha256='untrusted',d=>d.source.licence_url='javascript:alert(1)',
 d=>{d.areas[0].groups[0].votes[1]++;d.areas[0].groups[1].votes[1]--;},
 d=>d.areas[0].groups.push(structuredClone(d.areas[0].groups[0]))
]){const invalid=clone();mutate(invalid);assert.equal(api.load(invalid).valid,false);assert.equal(api.load(invalid).data,null);}
for(const area of data.areas)for(const vote of ['first','second']){
 const r=api.results(area,vote);assert.ok(Math.abs(r.reduce((n,p)=>n+(p.share??0),0)-100)<1e-7);
 assert.ok(r.every(p=>p.share===null||(p.share>=0&&p.share<=100)));
}
console.log('Official election results: 316 areas, both vote types, null semantics, corrupt-data rejection and hierarchy verified.');

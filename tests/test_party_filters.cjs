"use strict";
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const sandbox={window:{}};vm.runInNewContext(fs.readFileSync('parties.js','utf8'),sandbox);const api=sandbox.window.PoliticsParties;
const parties=JSON.parse(fs.readFileSync('data/parties.json','utf8')).parties;
const countryName=code=>code;
assert.equal(api.search(parties,'','BD',countryName,{kind:'registered_name'}).length,59);
assert.equal(api.search(parties,'','ID',countryName,{kind:'parliamentary_label'}).length,0);
assert.equal(api.search(parties,'','ID',countryName,{kind:'electoral_label'}).length,24);
assert.equal(api.search(parties,'','ALL',countryName,{review:'due',today:'2099-01-01'}).length,parties.length);
assert.equal(api.search(parties,'','ALL',countryName,{review:'due',today:'2020-01-01'}).length,0);
assert.equal(api.reviewState({review:{last_checked_on:'2026-11-01',next_check_on:'2026-11-17'}},'2026-11-17'),'due');
assert.equal(api.reviewState({review:{last_checked_on:'2026-11-01',next_check_on:'2026-11-18'}},'2026-11-17'),'scheduled');
assert.equal(api.reviewState({review:{last_checked_on:'2026-11-01',next_check_on:'2026-02-31'}},'2026-11-17'),'unknown');
assert.equal(api.reviewState({review:{next_check_on:'2026-12-01'}},'2026-11-17'),'unknown');
assert.equal(api.reviewState({review:{last_checked_on:'2026-11-18',next_check_on:'2026-11-01'}},'2026-11-17'),'unknown');
const tr=parties.filter(p=>p.country==='TR'),matcher=api.createMatcher(tr);
for(const text of ['Cumhuriyet Halk Partisi','CUMHURİYET HALK PARTİSİ','cumhuriyet halk partisi']){
 const simple=api.find(text,tr,{country:'TR'}),compiled=matcher.find(text,{country:'TR'});assert(simple.some(p=>p.name==='CUMHURİYET HALK PARTİSİ'));assert.equal(JSON.stringify(simple),JSON.stringify(compiled));
}
const p=tr.find(p=>p.official_name==='HALKIN KURTULUŞ PARTİSİ');assert(p,'source label present');
assert(matcher.find('Halkın Kurtuluş Partisi açıklama',{country:'TR'}).some(hit=>hit.id===p.id));
assert(api.search(tr,'halkin kurtulus','TR').some(hit=>hit.id===p.id));
// Distinct Turkish I/İ cases must not reuse an English-folded cache entry.
const fixture=[{id:'tr:dot',official_name:'İLERİ PARTİ',country:'TR',search_tags:[{term:'İLERİ PARTİ',match_mode:'exact_phrase',origin:'test'}]}];const cached=api.createMatcher(fixture);
assert.equal(cached.find('ileri parti',{country:'TR'}).length,1);assert.equal(cached.find('ILERI PARTI',{country:'TR'}).length,0);assert.equal(cached.find('İLERİ PARTİ',{country:'TR'}).length,1);
assert.equal(api.search(parties,'বাংলাদেশ জামায়াতে','BD').length,1);
console.log('Party source/review filters, exact dates, Bengali search and Turkish I/İ cache isolation passed');

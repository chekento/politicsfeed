"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
global.window={};
require("../parties.js");
const registry=JSON.parse(fs.readFileSync("data/parties.json","utf8"));
const catalog=window.PoliticsParties;
const list=registry.parties;
const names=(headline)=>catalog.find(headline,list,{country:'DE'}).map(x=>x.name);
assert(names("CDU und SPD beraten Wahlrecht").some(x=>x.includes("Christlich Demokratische Union")));
assert(names("CDU und SPD beraten Wahlrecht").some(x=>x.includes("Sozialdemokratische Partei")));
assert.equal(names("Die XS PDU erklärt etwas").length,0);
assert(!names("BP-Logistik: Neuer Vertrag").some(x=>x==="Bayernpartei"),"Two-letter acronym must not be enough");
assert(names("Die PARTEI fordert etwas").every(x=>x!=="Partei für Arbeit, Rechtsstaat, Tierschutz, Elitenförderung und basisdemokratische Initiative"),"Generic expression must not trigger");
assert.equal(catalog.find("CDU fordert Gesetz",list)[0].basis,"explicit_party_name_or_acronym_in_headline");
const lines=[
 {title:"CDU und SPD diskutieren",stale:false},
 {title:"CDU politischer Parteitag",stale:true},
 {title:"ÖDP in Bayern",stale:false}
];
const stats=catalog.counts(lines,list);
const cdu=list.find(x=>x.short_name==="CDU");
assert.equal(stats.find(x=>x[0]===cdu.id)[1],1,"stale records must not enter fresh stats");
assert(!catalog.query(cdu,"social").includes("https://"),"Social queries cannot invent verified links");
const duplicates=[{id:"1",search_tags:[{term:"ABC",origin:"x",match_mode:"exact_phrase"}]},{id:"2",search_tags:[{term:"ABC",origin:"x",match_mode:"exact_phrase"}]}];
assert.equal(catalog.find("ABC diskutiert",duplicates).length,0,"ambiguous tag cannot allocate news to a unique party");
console.log("Party alias/entity tests passed:",list.length,"seeded entries");

// Compare the compiled path against the original conservative matcher over the
// entire real snapshot; optimization must not invent new party assignments.
const articles=JSON.parse(fs.readFileSync('data/news.json','utf8')).articles;
const matcher=catalog.createMatcher(list);
for(const a of articles)assert.deepEqual(matcher.find(a.title),catalog.find(a.title,list),a.title);
const first=matcher.find('CDU und SPD beraten');
first[0].matched_terms.push('caller mutation');first[0].name='changed';
assert(!matcher.find('CDU und SPD beraten')[0].matched_terms.includes('caller mutation'));
assert.notEqual(matcher.find('CDU und SPD beraten')[0].name,'changed');
assert.deepEqual(matcher.find('CDU und SPD beraten',{limit:0}),[]);
assert.deepEqual(catalog.createMatcher(duplicates).find('ABC diskutiert'),[]);
assert(catalog.search(list,'grunen DE').some(p=>p.short_name==='GRÜNE'));
assert(catalog.search(list,'Christlich Deutschland','DE',()=> 'Deutschland').some(p=>p.id===cdu.id));
assert.equal(catalog.search(list,'SPD','FR').some(p=>p.id===cdu.id),false);
assert.equal(catalog.createMatcher([{id:'missing',official_name:'Example',search_tags:[{term:'Example',origin:'test',match_mode:'exact_phrase'}]}]).find('Example')[0].party_status_verified,false);
console.log('Compiled matcher parity, isolated results and multilingual registry search passed:',articles.length,'titles');

// Keep multilingual lookup usable as country inventories grow; ambiguous
// abbreviations across countries must not become unique news assignments.
assert(catalog.search(list,'reformateur BE').some(p=>p.official_name==='Mouvement Réformateur'));
assert(catalog.search(list,'mashinani','KE').some(p=>p.short_name==='CCM'));
assert(catalog.search(list,'Промяната','BG').some(p=>p.official_name==='Продължаваме Промяната'));
assert(catalog.search(list,'Mirai JP').some(p=>p.official_name==='Team Mirai'));
assert(catalog.search(list,'prvni','CZ').length===0);
assert(!matcher.find('ANC announces policy').some(p=>['KE','ZA'].includes(p.country)), 'Shared ANC abbreviation needs separate evidence');
assert(matcher.find('Продължаваме Промяната представя предложение').some(p=>p.country==='BG'));
assert(matcher.find('Chama Cha Mashinani announces policy').some(p=>p.country==='KE'));
assert(!matcher.find('SPD announces policy').length,'Shared DE/UG acronym needs explicit country context');
assert(matcher.find('SPD announces policy',{country:'DE'}).some(p=>p.country==='DE'));
assert(matcher.find('SPD announces policy',{country:'UG'}).some(p=>p.country==='UG'));
assert(!matcher.find('SPD announces policy').length,'Scoped cache must not leak into global lookup');
for(const country of ['DE','UG','NG','ALL'])for(const title of ['SPD announces policy','Labour Party proposal','SDP announces policy'])
 assert.deepEqual(matcher.find(title,{country}),catalog.find(title,list,{country}));
assert.deepEqual(catalog.search([{official_name:'กิ'},{official_name:'กี'}],'กิ').map(p=>p.official_name),['กิ'],'Thai vowel marks must remain distinct');



"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
global.window={};
require("../parties.js");
const registry=JSON.parse(fs.readFileSync("data/parties.json","utf8"));
const catalog=window.PoliticsParties;
const list=registry.parties;
const names=(headline)=>catalog.find(headline,list).map(x=>x.name);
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

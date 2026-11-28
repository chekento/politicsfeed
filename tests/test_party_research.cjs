"use strict";
const assert = require("node:assert/strict");
const registration = require("../party-registration.js");
const archive = require("../election-archive.js").load(require("../data/elections/international.json"));
const parliaments = require("../data/elections/parliaments.json");
const history = require("../data/party-history.json");
const registers = require("../data/party-registration.json").registers;
const byCountry = country => registers.find(register => register.country === country);
const name = (register, label) => register.entries.find(entry => entry.name === label);
const lookup = (register, label, evidence = history) => registration.research(register, evidence).elections(name(register, label), archive, parliaments);
const canada = byCountry("CA"), nz = byCountry("NZ"), australia = byCountry("AU");
assert.deepEqual(lookup(canada, "Bloc Québécois").map(row => [row.date,row.basis,row.row.seats]), [["2025-04-28","full_name",22]]);
assert.deepEqual(lookup(nz,"New Zealand Labour Party").map(row => row.basis), ["short_name","short_name"]);
const opportunity = lookup(nz,"Opportunity Party");
assert.deepEqual(opportunity.map(row => [row.date,row.basis,row.row.seats]), [["2026-11-07","full_name",7],["2023-10-14","former_name",0]]);
assert.ok(opportunity[1].rename.source.url.includes("elections.nz"));
assert.deepEqual(lookup(nz,"Conservative Party NZ").map(row => row.row.name),["Conservative Party NZ","New Conservatives"]);
assert.equal(lookup(nz,"Opportunity Party",null).length,1);
assert.deepEqual(lookup(nz,"Free Palestine").map(row=>row.date),["2026-11-07"]);
assert.deepEqual(lookup(canada,"Reforge Party"),[]);
assert.deepEqual(lookup(australia,"Liberal Party of Australia"),[]);
assert.deepEqual(lookup(australia,"Australian Labor Party (ACT Branch)"),[]);
assert.deepEqual(lookup(australia,"Australian Labor Party (ALP)").map(row=>[row.kind,row.row.seats,row.share]),[["parline",94,null]]);
const provisional = {records:parliaments.records.map(record => ({...record,provisional:true}))};
assert.deepEqual(registration.research(australia,history).elections(name(australia,"Australian Labor Party (ALP)"),archive,provisional),[]);
const ambiguous = structuredClone(nz);
ambiguous.entries.push({id:"nz:ambiguous",name:"Synthetic list",short_name:"Labour Party",registered_on:"2000-01-01",parent_id:null});
assert.deepEqual(lookup(ambiguous,"New Zealand Labour Party"),[]);

const article = (title,country="CA",url="https://example.org/article",published_at="2026-11-26T08:00:00Z",stale=false) =>
  ({title,country,url,published_at,stale});
const research = registration.research(canada,history);
const headlines = research.headlines(name(canada,"Bloc Québécois"),[
  article("Bloc Québécois interview", "CA", "https://example.org/article", "2026-11-27T08:00:00Z"),
  article("Le Bloc Québécois répond"),
  article("Bloc Québécois abroad", "FR", "https://example.org/foreign"),
  article("Bloc Québécois stale", "CA", "https://example.org/stale", "2026-11-27T08:00:00Z", true),
  article("XBloc Québécois", "CA", "https://example.org/wrong-prefix"),
  article("Bloc Québécoiste", "CA", "https://example.org/wrong-suffix"),
  article("Bloc Quebecois", "CA", "https://example.org/wrong-accent"),
]);
assert.deepEqual(headlines.map(result=>[result.name,result.article.title]),[["Bloc Québécois","Bloc Québécois interview"]]);
assert.deepEqual(research.headlines(name(canada,"Liberal Party of Canada"),[article("Liberal appointments")]),[]);
console.log("Register research: exact names, official renames, vote series, dates, distinct source countries and ambiguity rejection passed");

"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {compileSearch}=require("../news-filter");
const row={title:"Kölner Stadtrat beschließt Fahrrad-Straße",source_name:"Öffentlicher Rundfunk",geo_mentions:[{id:"DE-AHR",name:"Ahrensburg"}]};
test("matches diacritics, transliteration, sharp s, dashes and known place labels",()=>{
 for(const term of ["koelner","kolner","beschliesst","fahrrad-strasse","\"fahrrad straße\"","oeffentlicher","ahrensburg"])assert(compileSearch(term)(row),term);
});
test("preserves AND, OR, exclusions and literal quoted OR",()=>{
 assert(compileSearch("stadtrat ahrensburg -wahl")(row));
 assert(!compileSearch("stadtrat -koelner")(row));
 assert(compileSearch("Wahl OR \"fahrrad strasse\"")(row));
 assert(!compileSearch("\"Wahl OR Fahrrad\"")(row));
 assert(!compileSearch("stuttgart")(row));
});

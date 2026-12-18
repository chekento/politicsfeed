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

test("whole acronyms, German alternatives and publisher comparisons",()=>{
 const {related,political}=require("../news-filter");
 assert(!compileSearch("KI ODER EU")({title:"Kinder in Europa"}));
 assert(compileSearch("KI ODER EU")({title:"EU-Rat"}));
 assert(compileSearch("Bundestag")({title:"Bundes\u00ADtag"}));
 for(const title of ["Bundestag berät Haushalt","Election results","Le gouvernement répond","Decisión del gobierno"])assert(political({title}),title);
 assert(!political({title:"Tipps fürs Wochenende"}));
 const a={id:"a",source_id:"x",url:"https://www.one.test/a",title:"Bundestag berät über Rentenpaket"};
 const b={id:"b",source_id:"y",url:"https://two.test/b",title:"Rentenpaket im Bundestag beschlossen"};
 assert.deepEqual(related(a,[a,b,{...b,id:"c",title:"Bundestag debattiert Rentenpaket",url:"https://one.test/c"},{...b,id:"d",stale:true},{...b,id:"e",title:"Nach einer Pause"}]).map(x=>x.article.id),["b"]);
});

test("politics briefing keeps all rows while separating publishers and excluding old entries from the lead",()=>{
 const {briefing}=require("../news-filter");
 const rows=["Sport","Government decision","Congress votes","Bundestag berät","Bundestag berät","President speaks"].map((title,i)=>({
   article:{source_id:String(i),title,url:"https://site"+(i===2?1:i)+".org",published_at:"2026-01-01T04:30:00Z",stale:i===5}
 }));
 assert.deepEqual(briefing(rows,"2026-01-01T06:00:00Z"),[rows[1],rows[3],rows[0],rows[2],rows[4],rows[5]]);
 assert.deepEqual(briefing(rows,"2026-01-03T06:00:00Z"),rows);
});

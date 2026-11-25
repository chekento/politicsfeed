"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const gov=require("../governments.js");
const source=JSON.parse(fs.readFileSync("data/governments.json","utf8"));
const isoMatch=fs.readFileSync("app.js","utf8").match(/const ISO = "([A-Z ]+)"\.split/);
assert.ok(isoMatch);
const ISO=isoMatch[1].split(" ");
assert.equal(ISO.length,195);
const loaded=gov.load(source,ISO);
assert.equal(loaded.valid,true);
assert.equal(loaded.entities.length,195);
assert.equal(new Set(loaded.entities.map(e=>e.country_iso2)).size,195);
assert.ok(loaded.entities.every(e=>e.source_kind==="official_institutional_overview"));
assert.ok(loaded.entities.every(e=>e.scope_note.length>=40));
assert.ok(loaded.entities.every(e=>["2026-11-11","2026-11-12","2026-11-13","2026-11-15","2026-11-16","2026-11-23","2026-11-24","2026-11-25"].includes(e.source_checked_on)));
assert.equal(gov.coverage(loaded.entities,"DE").uncovered,false);
assert.equal(gov.coverage(loaded.entities,"FR").uncovered,false);
assert.equal(gov.coverage(loaded.entities.filter(e=>e.country_iso2!=="AD"),"AD").uncovered,true);
assert.equal(gov.coverage(loaded.entities,"NZ").records,1);
assert.equal(gov.coverage(loaded.entities,"JP").records,1);
assert.equal(gov.coverage(loaded.entities,"DE").verified,1);
const documented={id:"de-federal-executive-sample",country_iso2:"DE",original_name:"Bundesregierung",
  role:"national_executive",status:"source_verified",source_url:"https://www.bundesregierung.de/",
  source_checked_on:"2026-11-11",valid_from:"2026-11-11"};
assert.equal(gov.valid(documented,ISO),true);
assert.equal(gov.valid({...documented,country_iso2:"XX"},ISO),false);
assert.equal(gov.valid({...documented,source_url:"http://example.com"},ISO),false);
assert.equal(gov.valid({...documented,source_checked_on:"2026-02-31"},ISO),false);
assert.equal(gov.valid({...documented,source_document_date:"2026-11-12"},ISO),false);
assert.equal(gov.valid({...documented,source_kind:"unsupported"},ISO),false);
assert.equal(gov.valid({...documented,status:"current_by_guess"},ISO),false);
assert.equal(gov.load({...source,entities:[documented,documented]},ISO).valid,false);
assert.equal(gov.coverage([documented],"DE").verified,1);
console.log("Government provenance, unknown coverage and input validation passed.");


for(const c of ["AR","EG","GH","IN","KE","KR","MA","MY","NG","PH","PK","SG"])assert.equal(gov.coverage(loaded.entities,c).verified,1);


for(const c of ["HR","LT","LV","UA"])assert.equal(gov.coverage(loaded.entities,c).verified,1);

// 15 additional governments have verified authority links, NOT cabinet/person coverage.
for(const code of ["CL","CO","CY","EE","GR","ID","IL","IS","LU","MT","MX","PA","PE","TR","UY"]){
  assert.equal(gov.coverage(loaded.entities,code).verified,1,code);
  const row=loaded.entities.find(item=>item.country_iso2===code);
  assert.equal(row.source_checked_on,"2026-11-15");
  assert.equal(row.source_kind,"official_institutional_overview");
  assert.ok(row.scope_note.length>=40);
}
assert.equal(loaded.entities.filter(e=>e.country_iso2==="DE").length,1);

// Added MENA official cabinet portals: source linkage, not proof of officeholder completeness.
for(const code of ["AE","JO","KW","LB","OM","QA","SA"]){
  assert.equal(gov.coverage(loaded.entities,code).verified,1);
  const row=loaded.entities.find(entry=>entry.country_iso2===code);
  assert.equal(row.source_kind,"official_institutional_overview");
  assert.equal(row.source_checked_on,"2026-11-15");
  assert.ok(row.scope_note.length>=40);
}


for(const code of ['AM','MD','RS','AL','BG','HU','RO','BA','PY','MK','KZ','TH','LK','MU','RW','TZ']){
 const row=loaded.entities.find(e=>e.country_iso2===code);assert.equal(row.source_checked_on,'2026-11-16');assert.ok(row.scope_note.length>=40);assert.equal(row.source_kind,'official_institutional_overview');
}
assert.equal(gov.valid({...documented,source_url:'https://user:password@example.com/'},ISO),false);
assert.equal(gov.valid({...documented,source_url:'https://example.com:8443/'},ISO),false);
assert.equal(gov.valid({...documented,source_url:'https://example.com:443/'},ISO),true);
assert.ok(gov.search(loaded.entities,'kazakhstan primeminister').some(e=>e.country_iso2==='KZ'));
assert.equal(gov.search(loaded.entities,'kazakhstan primeminister','AM').length,0);
assert.equal(gov.search(loaded.entities,'zzzzzzzz').length,0);
assert.equal(gov.search([documented],'Deutschland bundesregierung','ALL',c=>c==='DE'?'Deutschland':c).length,1);
const latin={...documented,original_name:'République française'};assert.equal(gov.search([latin],'republique francaise').length,1);
const thai={...documented,original_name:'เพื่อไทย'};assert.equal(gov.search([thai],'พื่อ').length,1);assert.equal(gov.search([thai],'พอ').length,0);
assert.equal(gov.search(loaded.entities,'').length,loaded.entities.length);
console.log('Expanded international institutions, strict credential-free links and combined Unicode search passed.');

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
assert.equal(loaded.entities.length,0);
assert.equal(gov.coverage(loaded.entities,"DE").uncovered,true);
assert.equal(gov.coverage(loaded.entities,"DE").verified,0);
const documented={id:"de-federal-executive-sample",country_iso2:"DE",original_name:"Bundesregierung",
  role:"national_executive",status:"source_verified",source_url:"https://www.bundesregierung.de/",
  source_checked_on:"2026-11-11",valid_from:"2026-11-11"};
assert.equal(gov.valid(documented,ISO),true);
assert.equal(gov.valid({...documented,country_iso2:"XX"},ISO),false);
assert.equal(gov.valid({...documented,source_url:"http://example.com"},ISO),false);
assert.equal(gov.valid({...documented,source_checked_on:"2026-02-31"},ISO),false);
assert.equal(gov.valid({...documented,status:"current_by_guess"},ISO),false);
assert.equal(gov.load({...source,entities:[documented,documented]},ISO).valid,false);
assert.equal(gov.coverage([documented],"DE").verified,1);
console.log("Government provenance, unknown coverage and input validation passed.");

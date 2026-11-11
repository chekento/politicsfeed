"use strict";
const assert=require("node:assert/strict");
const setup=require("../setup.js");
const iso=["DE","FR","AD"];
const region=["DE","SH","STORMARN","AHRENSBURG"];
const topics=["local","economy","election"];
assert.deepEqual(setup.normalize({country:"FR",region:"SH",sourceType:"official",
 density:"compact",topics:["local","local","intruder"],consent:true},iso,region,topics),{
 country:"FR",region:"DE",sourceType:"official",density:"compact",topics:["local"],consent:true
});
const invalid=setup.normalize({country:"XX",region:"AB",sourceType:"pirate",
 density:"power",topics:["secret"],consent:"yes"},iso,region,topics);
assert.deepEqual(invalid,{country:"ALL",region:"DE",sourceType:"all",density:"research",topics:[],consent:false});
assert.equal(setup.pageSize("compact"),20);
assert.equal(setup.pageSize("standard"),50);
assert.equal(setup.pageSize("research"),100);
assert.equal(setup.pageSize("unexpected"),100);
console.log("User-declared setup normalization, consent and densities passed.");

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
assert.deepEqual(setup.dashboardLayout().map(x=>x.id),['map','news','activity','chronicle']);
const layout=setup.dashboardLayout([{id:'chronicle',visible:false},{id:'news',visible:true},{id:'news',visible:false},{id:'intruder',visible:true}]);
assert.deepEqual(layout,[{id:'chronicle',visible:false},{id:'news',visible:true},{id:'map',visible:true},{id:'activity',visible:true}]);
assert.equal(setup.dashboardLayout(setup.MODULES.map(id=>({id,visible:false}))).some(x=>x.visible),false);
const clean=setup.dashboardLayout(layout);clean[0].visible=true;assert.equal(layout[0].visible,false);
console.log('Dashboard module order, explicit visibility, defaults and isolated normalization passed.');


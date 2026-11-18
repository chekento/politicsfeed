"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const live=require("../live-catalog.js");
const directory=require("../config/regions.json");
const boundaries=JSON.parse(fs.readFileSync(require.resolve("../data/geo/germany-districts.geojson")));
const data={directory,boundaries};
const ready=live.prepare("regions",data);
assert.equal(ready.model.features.size,401);
assert.equal(ready.model.registry.nodes.filter(node=>node.level==="municipality").length,10747);
assert.match(ready.model.districts.get("06415").name,/Hanau/);
assert.equal(ready.model.districts.get("01062").feed_region,"STORMARN");
assert.equal(ready.model.edition,"2026-01-01");
const invalidGeometry={type:"Polygon",coordinates:[[[8,51],[9,52],[9,51],[10,51]]]};
for(const first of [
  {...boundaries.features[0],properties:{ags:"99999"}},
  {...boundaries.features[0],geometry:invalidGeometry},
  {...boundaries.features[0],geometry:{type:"Point",coordinates:[9,53]}},
  boundaries.features[1]
]){
  const broken={...boundaries,features:[first,...boundaries.features.slice(1)]};
  assert.throws(()=>live.prepare("regions",{directory,boundaries:broken}),/district/);
}
assert.throws(()=>live.prepare("regions",{directory,boundaries:{...boundaries,features:[]}}));
for(const key of ["directory","boundaries"]){
  const previous={...ready,revisions:{...ready.revisions,[key]:"2026-02-01"}};
  assert.equal(live.isOlder(ready,previous),true,"Regressive "+key+" edition");
}
assert.ok(!live.isOlder(ready,ready));
console.log("401 distinct boundaries, exact district join, geometry validation and independent edition guards passed");

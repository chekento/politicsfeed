"use strict";
const assert=require("node:assert/strict");
const geo=require("../location.js");
const points={features:[
 {type:"Feature",properties:{iso_a2:"AA"},geometry:{type:"Polygon",coordinates:[
  [[0,0],[10,0],[10,10],[0,10],[0,0]],[[4,4],[6,4],[6,6],[4,6],[4,4]]
 ]}},
 {type:"Feature",properties:{iso_a2:"BB"},geometry:{type:"MultiPolygon",coordinates:[
  [[[20,0],[30,0],[30,10],[20,10],[20,0]]],
  [[[-10,0],[-5,0],[-5,5],[-10,5],[-10,0]]]
 ]}}
]};
assert.equal(geo.countryFromCoordinates(2,2,points,["AA","BB"]),"AA");
assert.equal(geo.countryFromCoordinates(5,5,points,["AA","BB"]),null,"Inner holes must not resolve");
assert.equal(geo.countryFromCoordinates(2,22,points,["AA","BB"]),"BB");
assert.equal(geo.countryFromCoordinates(1,-7,points,["AA","BB"]),"BB");
assert.equal(geo.countryFromCoordinates(2,2,points,["BB"]),null,"Forbidden country cannot be inferred");
assert.equal(geo.countryFromCoordinates(110,4,points,["AA"]),null);
assert.equal(geo.countryFromCoordinates(NaN,4,points,["AA"]),null);
assert.equal(geo.countryFromCoordinates(40,40,points,["AA"]),null);
assert.equal(geo.cleanCity("  Bad   Oldesloe  "),"Bad Oldesloe");
assert.deepEqual(geo.normalize({country:"DE",city:"  Hamburg  ",method:"manual"},["DE"]),{country:"DE",city:"Hamburg",method:"manual"});
assert.deepEqual(geo.normalize({country:"XX",city:2,method:"gps"},["DE"]),{country:"ALL",city:"",method:"none"});
console.log("Opt-in local point-in-polygon lookup, holes, privacy defaults and manual city normalization passed.");

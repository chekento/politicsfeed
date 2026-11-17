"use strict";
const assert=require("node:assert/strict"),map=require("../osm-map.js");
for(const z of [2,5,12,18])for(const lon of [-180,-20,0,165,180])for(const lat of [-85,-30,0,52,85]){
 const p=map.project(lon,lat,z),r=map.unproject(...p,z);assert(Math.abs(r[0]-lon)<1e-8);assert(Math.abs(r[1]-lat)<1e-8);
 const tiles=map.tiles(...p,z,390,320);assert(tiles.length<=9);assert(new Set(tiles.map(t=>t.key)).size===tiles.length);
 for(const tile of tiles){assert(tile.url.startsWith("https://tile.openstreetmap.org/"));const [tz,x,y]=tile.url.split('/').slice(-3).map(parseFloat);assert(x>=0&&x<2**tz);assert(y>=0&&y<2**tz);assert(tile.left<390&&tile.left+256>0);assert(tile.top<320&&tile.top+256>0)}
}
assert.deepEqual(map.fit(null,390,320),{lon:0,lat:20,zoom:2});
assert.equal(map.bounds(null),null);
assert.deepEqual(map.bounds({geometry:{type:"MultiPolygon",coordinates:[[[[1,1],[1,2],[2,2],[2,1],[1,1]]],[[[10,10],[10,20],[20,20],[20,10],[10,10]]]]}}),[10,10,20,20]);
const f=map.fit([5.8,47.2,15.1,55.1],390,320);assert(f.zoom>=3&&f.zoom<=6);assert(f.lon>5&&f.lon<16);assert(f.lat>47&&f.lat<56);
console.log("OSM projection roundtrips, viewport bounds, wrapping and initial country fit passed");

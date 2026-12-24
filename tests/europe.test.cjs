const test=require("node:test");
const assert=require("node:assert/strict");
const eu=globalThis.EuroAtlas=require("../europe");
const press=require("../press");
const {political}=require("../news-filter");
test("EU scope has a configured feed in each member state",()=>{
  const {sources}=require("../config/sources.json");
  assert.deepEqual([...eu.members].sort(),"AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK".split(" "));
  const selected=sources.filter(s=>s.enabled);
  assert.ok(selected.length<=640);
  for(const code of eu.members)assert.ok(selected.some(s=>s.country===code&&s.url.startsWith("https://")),code);
});
test("label layout reserves space and omits crowded or off-screen points",()=>{
  const points=Array.from({length:27},(_,code)=>({x:125,y:170,w:50,code}));
  points.push({x:-1,y:80,code:"outside",w:50});
  const positions=eu.labels(points,300,370);
  assert.ok(positions.length>1&&positions.length<27);
  assert.equal(positions[0].code,0);
  for(const p of positions){
    assert.notEqual(p.code,"outside");
    assert.ok(p.x>25&&p.y>50&&p.x+25<=243);
    for(const q of positions) if(p!==q)assert.ok(Math.abs(p.x-q.x)>=54||Math.abs(p.y-q.y)>=33);
  }
});
test("political vocabulary and cross-language topics",()=>{
  for(const title of ["ΟΙ ΕΚΛΟΓΈΣ","Nowy rząd","La legge di bilancio","De verkiezingen","Решение на парламент"])assert.ok(political({title}),title);
  assert.deepEqual(press.subjects({title:"La legge di bilancio"}),["law","money"]);
  assert.ok(press.subjects({title:"Εκλογές"}).includes("vote"));
  assert.equal(political({title:"Risultati sportivi"}),false);
});
test("EU comparison measures unique current titles, retaining empty countries",()=>{
  const rows=["IT","IT","GB","MT","IT"].map((country,id)=>({country,id,title:id===0?"Elezioni":"Oggi",stale:id===3}));
  const groups=press.compare([...rows,rows[0]],eu.members,"vote","all");
  assert.equal(groups.length,27);
  assert.equal(groups.find(x=>x.code==="IT").share,33);
  assert.equal(groups.find(x=>x.code==="MT").share,null);
  assert.ok(!groups.some(x=>x.code==="GB"));
});

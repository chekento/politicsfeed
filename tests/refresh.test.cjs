const test=require("node:test");
const assert=require("node:assert/strict");
const {choose,delta}=require("../refresh");
const {sources}=require("../config/sources.json");
test("global quick selection covers all five focus countries and stays within native budget",()=>{
 const rows=choose(sources,{country:"ALL"});
 assert.equal(rows.length,12);
 for(const country of ["DE","GB","CA","AU","US"])assert.ok(rows.some(s=>s.country===country));
 assert.equal(new Set(rows.map(s=>s.id)).size,12);
});
test("quick selection respects preferred, regional, disabled, type and individual feed restrictions",()=>{
 const ctx={country:"DE",region:"SH",mySources:["de-zeit-politik","us-pbs-politics"],disabledSources:new Set(["ts-politics"])};
 const rows=choose(sources,ctx);
 assert.equal(rows[0].id,"de-zeit-politik");
 assert(rows.some(s=>s.region==="SH"));
 assert(rows.every(s=>s.enabled&&s.country==="DE"&&s.id!=="ts-politics"));
 assert(choose(sources,{...ctx,sourceType:"official"}).every(s=>s.type==="official"));
 assert.deepEqual(choose(sources,{...ctx,newsFeed:"ts-politics"}),[]);
 assert.deepEqual(choose(sources,{...ctx,newsFeed:"personal-feed"}),[]);
 assert.deepEqual(choose(sources,{...ctx,newsFeed:"de-zeit-politik"}).map(s=>s.id),["de-zeit-politik"]);
});
test("unchanged URLs, duplicate titles by URL and stale copies do not count as new",()=>{
 const a=(id,url,stale=false)=>({id,url,stale});
 assert.deepEqual([...delta([a("1","a")],[a("2","a"),a("1","b"),a("3","c",true),a("4","d"),a("5","d")])],["4"]);
});
test("automatic selection uses healthy alternatives without preventing an explicit retry",()=>{
 const ctx={country:"ALL",unavailable:new Set(["ca-cbc-politics"])};
 const batch=choose(sources,ctx);
 assert(!batch.some(s=>s.id==="ca-cbc-politics"));
 assert(batch.some(s=>s.country==="CA"));
 assert.equal(choose(sources,{...ctx,newsFeed:"ca-cbc-politics"})[0].id,"ca-cbc-politics");
});

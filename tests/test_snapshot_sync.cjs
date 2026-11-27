"use strict";
const assert=require("node:assert/strict");
const S=require("../snapshot-sync.js");
const ts="2026-11-15T01:16:49.678889Z";
const article={id:"id-1",title:"Aus internationalen Quellen",url:"https://example.org/record",
  source_id:"src-1",source_name:"Example",type:"official",country:"GLOBAL",
  region:"GLOBAL",published_at:null,stale:false};
const good={schema:3,status:"partial",checked_at:ts,last_success_at:ts,
  sources:[{id:"src-1",state:"ok"},{id:"src-2",state:"failed"}],
  articles:[article],errors:[{id:"src-2",error:"URLError"}]};
function fails(data,msg){
  assert.throws(()=>S.validate(data),Error,msg);
}
assert.equal(S.validate(good),good);
assert.equal(S.compare(good,null),"updated");
assert.equal(S.compare(good,good),"unchanged");
const old={...good,checked_at:"2026-11-14T01:16:49Z",last_success_at:"2026-11-14T01:16:49Z"};
assert.equal(S.compare(good,old),"updated");
assert.equal(S.compare(old,good),"unchanged");
fails({...good,schema:4},"Unknown schema");
fails({...good,schema:"3"},"String schema");
fails({...good,status:"stale"},"All failed status");
assert.equal(S.validate({...good,status:"stale",sources:[{id:"src-1",state:"failed"},{id:"src-2",state:"failed"}]},{allowStale:true}).status,"stale","Bundled offline fallback stays readable");
fails({...good,last_success_at:null},"Missing success time");
fails({...good,sources:[{id:"src-1",state:"failed"}]},"Failed sources");
fails({...good,articles:[{...article,id:"id-2",source_id:"absent"}]},"Unattributed article");
fails({...good,articles:[{...article,id:"id-2",country:"Europe"}]},"Unverified geography");
fails({...good,articles:[{...article,id:"id-2",stale:"false"}]},"Stale must be boolean");
fails({...good,articles:[{...article,id:"id-2",url:"javascript:alert(1)"}]},"Unsafe scheme");
fails({...good,articles:[{...article,id:"id-2",url:"https://user@example.org/a"}]},"Credential URL");
fails({...good,articles:[{...article,id:"id-2",title:""}]},"Empty article");
fails({...good,articles:[article,article]},"Duplicate ID");
fails({...good,checked_at:"not-a-date"},"Invalid date");

const local={catalog:{sources:[{id:"src-1",enabled:true},{id:"src-2",enabled:true},{id:"local-disabled",enabled:false}]},
  snapshot:good};
const newer="2026-11-15T02:00:00.000Z";
const incoming={catalog:{sources:[{id:"src-1",enabled:true},{id:"new-live",enabled:true},{id:"local-disabled",enabled:true}]},
  snapshot:{...good,checked_at:newer,last_success_at:newer,sources:[
    {id:"src-1",state:"failed"},{id:"new-live",state:"ok"},{id:"local-disabled",state:"ok"}],
    errors:[{id:"src-1",error:"failed"}],articles:[
      {...article,id:"new-live-title",source_id:"new-live"},{...article,id:"disabled",source_id:"local-disabled"}]}};
const merged=S.mergeEdition(local,incoming);
assert.deepEqual(merged.snapshot.articles.map(row=>[row.id,row.stale]),[["new-live-title",false],["id-1",true]]);
assert.equal(merged.catalog.sources.find(row=>row.id==="local-disabled").enabled,false);
assert.deepEqual(merged.snapshot.sources.map(row=>row.id),["src-2","src-1","new-live"]);
assert.equal(S.mergeEdition(local,null),local);
const older=S.mergeEdition(local,{...incoming,snapshot:{...incoming.snapshot,checked_at:old.checked_at}});
assert.equal(older.snapshot.articles.find(row=>row.id==="id-1").stale,false);

function response(json,headers={},ok=true){
  return {ok,headers:{get:key=>headers[key.toLowerCase()]??null},
    text:async()=>typeof json==="string"?json:JSON.stringify(json)};
}
(async()=>{
  let count=0;
  const fetcher=async(url,opts)=>{
    count++;assert.equal(url,"data/news.json");
    assert.equal(opts.method,"GET");assert.equal(opts.cache,"no-store");
    assert.equal(opts.credentials,"omit");assert.equal(opts.redirect,"error");
    assert.ok(opts.signal);
    return response(good);
  };
  const updated=await S.refresh({fetcher,prior:old});
  assert.equal(updated.status,"updated");
  assert.equal(updated.snapshot.checked_at,ts);
  const same=await S.refresh({fetcher,prior:good});
  assert.equal(same.status,"unchanged");
  assert.equal(same.snapshot,good);
  assert.equal(count,2);
  await assert.rejects(()=>S.refresh({fetcher:async()=>response(good,{"content-length":S.MAX_BYTES+1}),prior:old}),/zu groß/);
  await assert.rejects(()=>S.refresh({fetcher:async()=>response({...good,status:"stale"}),prior:old}),/Ungültiger/);
  await assert.rejects(()=>S.refresh({fetcher:async()=>response("{bad json",{}),prior:old}),SyntaxError);
  await assert.rejects(()=>S.refresh({fetcher:async()=>response(good,{},false),prior:old}),/nicht erfolgreich/);
  assert.equal(good.articles.length,1,"Source was never changed by failed download");
  console.log("Same-origin news v3 validation, GLOBAL scope, monotonic timestamps, rights-neutral safe fetch passed.");
})().catch(e=>{console.error(e);process.exitCode=1});

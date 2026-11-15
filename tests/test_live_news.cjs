"use strict";
const assert=require('node:assert/strict');
const live=require('../live-news.js');
const query={query:'"artificial intelligence" jobs',country:'DE',period:'7d'};
const row={title:'Parliament debates AI and jobs',url:'https://news.example.org/ai#tracking',seendate:'20261114T120000Z',sourcecountry:'Germany',language:'English'};
const response=(payload,status=200,headers={})=>new Response(typeof payload==='string'?payload:JSON.stringify(payload),{status,headers});
(async()=>{
  const u=new URL(live.url(query));assert.equal(u.origin,'https://api.gdeltproject.org');assert.equal(u.searchParams.get('query'),'("artificial intelligence" jobs) "Germany"');assert.equal(u.searchParams.get('timespan'),'7d');
  assert.equal(new URL(live.url({...query,country:'ALL'})).searchParams.get('query'),query.query);
  // Code-review regression: avoid nesting pre-grouped OR blocks, which GDELT rejects.
  assert.equal(new URL(live.url({query:'(clinton OR sanders)',country:'DE'})).searchParams.get('query'),
    '(clinton OR sanders) "Germany"');
  assert.equal(new URL(live.url({query:'clinton OR sanders',country:'DE'})).searchParams.get('query'),
    '(clinton OR sanders) "Germany"');
  assert.equal(new URL(live.url({query:'(jobs) AND (AI)',country:'DE'})).searchParams.get('query'),
    '((jobs) AND (AI)) "Germany"');
  assert.throws(()=>live.options({query:'x'}),e=>e.code==='query');assert.throws(()=>live.options({query:'x'.repeat(251)}),e=>e.code==='query');
  const rows=live.normalize({articles:[row,row,{...row,url:'javascript:alert(1)'},{...row,url:'https://127.0.0.1/admin'},{...row,url:'https://user:pass@example.org'},null]});
  assert.equal(rows.length,1);assert.equal(rows[0].url,'https://news.example.org/ai');assert.equal(rows[0].seen_at,'2026-11-14T12:00:00Z');assert.equal(rows[0].published_at,undefined);
  for(const address of ['file:///etc/passwd','https://localhost/a','https://host.local/a','https://[::1]/','https://0x7f000001/','data:text/html,x'])assert.equal(live.safeUrl(address),null,address);
  assert.equal(live.seenDate('20260230T120000Z'),null);assert.throws(()=>live.normalize({}),e=>e.code==='format');assert.deepEqual(live.normalize({articles:[]}),[]);
  let clock=100000,calls=0;
  const client=live.createClient({now:()=>clock,fetchFn:async(url,opts)=>{calls++;assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');assert.equal(opts.redirect,'error');return response({articles:[row]})}});
  const first=await client.search(query);assert.equal(first.fromCache,false);assert.equal((await client.search(query)).fromCache,true);assert.equal(calls,1);
  await assert.rejects(client.search({...query,query:'parliament'}),e=>e.code==='rate');
  clock+=6000;assert.equal((await client.search(query,{force:true})).fromCache,false);assert.equal(calls,2);
  clock+=live.TTL+1;await client.search(query);assert.equal(calls,3);
  client.clear();clock+=6000;await client.search(query);assert.equal(calls,4);
  let limitedCalls=0;const limited=live.createClient({now:()=>clock,fetchFn:async()=>{limitedCalls++;return response('',429,{'Retry-After':'120'})}});
  await assert.rejects(limited.search(query),e=>e.code==='rate'&&e.retryAt===clock+120000);
  clock+=6000;await assert.rejects(limited.search(query),e=>e.code==='rate');assert.equal(limitedCalls,1,'429 does not trigger an automatic retry');
  for(const [payload,status,code] of [['Bad query',200,'format'],[{},200,'format'],['',503,'http'],['x'.repeat(1500001),200,'size']]){
    const broken=live.createClient({fetchFn:async()=>response(payload,status)});await assert.rejects(broken.search(query),e=>e.code===code);
  }
  const pending=live.createClient({fetchFn:(_url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('cancelled','AbortError'))))});
  const promise=pending.search(query);pending.cancel();await assert.rejects(promise,e=>e.code==='cancelled');
  const slow=live.createClient({timeoutMs:5,fetchFn:(_url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('timeout','AbortError'))))});
  await assert.rejects(slow.search(query),e=>e.code==='timeout');
  let resolveOld;clock+=6000;const racing=live.createClient({now:()=>clock,fetchFn:()=>new Promise(resolve=>{resolveOld=resolve})});
  const old=racing.search(query);racing.cancel();resolveOld(response({articles:[row]}));await assert.rejects(old,e=>e.code==='cancelled');
  console.log('Live search: bounded requests, country query, safe links, dates, cache, 429, errors, cancel, timeout and stale-response rejection passed.');
})().catch(err=>{console.error(err);process.exitCode=1});

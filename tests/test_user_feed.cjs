'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function create(){const timer=new Map(),calls=[],navigations=[];let at=0;
 const context={window:{PoliticsUserSources:require('../user-sources.js')},location:{protocol:'https:',hostname:'appassets.androidplatform.net',href:'https://appassets.androidplatform.net/assets/politicsfeed/index.html',assign:url=>navigations.push(url)},crypto:{randomUUID:()=>`00000000-0000-0000-0000-${String(++at).padStart(12,'0')}`},URL,AbortController,Error,setTimeout:fn=>{timer.set(at,fn);return at},clearTimeout:id=>timer.delete(id),fetch:async(url,options)=>{calls.push({url:String(url),options});return {ok:true,text:async()=>'<rss/>'}}};vm.runInNewContext(fs.readFileSync(require.resolve('../user-feed.js'),'utf8'),context);return {api:context.window.PoliticsUserFeed,timer,calls,navigations};}
(async()=>{const source={name:'Example',url:'https://example.org/rss'};
 let t=create(),job=t.api.load(source);assert.equal(t.navigations.length,1);let url=new URL(t.navigations[0]);assert.equal(url.pathname,'/assets/politicsfeed/user-feed-fetch');assert.equal(url.searchParams.get('url'),source.url);const id=url.searchParams.get('id');
 t.api.receive('unknown',{ready:true});assert.equal(t.calls.length,0);t.api.receive(id,{ready:true});assert.equal(await job,'<rss/>');assert.equal(t.timer.size,0);assert.equal(t.calls.length,1);assert.ok(t.calls[0].url.endsWith('/user-feed-result/'+id));t.api.receive(id,{ready:true});assert.equal(t.calls.length,1);
 t=create();job=t.api.load(source);url=new URL(t.navigations[0]);t.api.receive(url.searchParams.get('id'),{error:'feedBusy'});await assert.rejects(job,/feedBusy/);assert.equal(t.calls.length,0);
 t=create();const controller=new AbortController();job=t.api.load(source,{signal:controller.signal});controller.abort();await assert.rejects(job,/feedCancelled/);url=new URL(t.navigations[0]);t.api.receive(url.searchParams.get('id'),{ready:true});assert.equal(t.calls.length,0);assert.equal(t.timer.size,0);
 t=create();job=t.api.load(source);[...t.timer.values()][0]();await assert.rejects(job,/feedTimeout/);
 t=create();await assert.rejects(t.api.load({name:'Bad',url:'http://localhost/rss'}),/feedInvalid/);assert.equal(t.navigations.length,0);
 console.log('Native own-feed request matching, bounded-result handoff, duplicate replies, errors, timeout and abort passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

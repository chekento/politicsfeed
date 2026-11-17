"use strict";
/* Explicit foreground reads; remote XML is parsed as data and previewed before use. */
(function(){
 const pending=new Map(),MAX_BYTES=2*1024*1024,TIMEOUT=40000;
 function native(){return location.protocol==='https:'&&location.hostname==='appassets.androidplatform.net'}
 function receive(id,payload){const entry=pending.get(id);if(!entry)return;pending.delete(id);entry.finish(payload)}
 async function load(source,{signal}={}){
  const src=window.PoliticsUserSources.validate(source);if(!src)throw Error('feedInvalid');
  if(signal?.aborted)throw Error('feedCancelled');
  if(native())return new Promise((resolve,reject)=>{
   const id=crypto.randomUUID();let timer;
   const abort=()=>{pending.delete(id);clearTimeout(timer);reject(Error('feedCancelled'))};
   const finish=async payload=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);if(payload?.error){reject(Error(payload.error));return}if(!payload?.ready){reject(Error('feedFetchFailed'));return}try{const response=await fetch(new URL('user-feed-result/'+id,location.href),{signal,cache:'no-store'});if(!response.ok)throw Error('feedFetchFailed');resolve(await response.text())}catch{reject(Error(signal?.aborted?'feedCancelled':'feedFetchFailed'))}};
   pending.set(id,{finish});signal?.addEventListener('abort',abort,{once:true});
   timer=setTimeout(()=>receive(id,{error:'feedTimeout'}),TIMEOUT);
   const url=new URL('user-feed-fetch',location.href);url.searchParams.set('id',id);url.searchParams.set('url',src.url);location.assign(url.href);
  });
  const controller=new AbortController(),abort=()=>controller.abort();let timeout=false;
  signal?.addEventListener('abort',abort,{once:true});const timer=setTimeout(()=>{timeout=true;controller.abort()},TIMEOUT);
  try{
   const response=await fetch(src.url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',headers:{Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml'}});
   if(!response.ok)throw Error(response.status===429?'feedRateLimited':response.status===403?'feedBlocked':'feedFetchFailed');
   if(Number(response.headers.get('content-length'))>MAX_BYTES)throw Error('feedTooLarge');
   if(!response.body)throw Error('feedEmpty');
   const reader=response.body.getReader(),chunks=[];let size=0;
   try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error('feedTooLarge');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
   const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  }catch(error){if(signal?.aborted)throw Error('feedCancelled');if(timeout)throw Error('feedTimeout');if(['feedTooLarge','feedEmpty','feedRateLimited','feedBlocked','feedFetchFailed'].includes(error.message))throw error;throw Error('feedBrowserBlocked')}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
 }
 window.PoliticsUserFeed=Object.freeze({load,receive,MAX_BYTES,TIMEOUT,native});
})();

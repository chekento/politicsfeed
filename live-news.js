"use strict";
/* Explicit on-demand GDELT metadata lookup. No automatic calls, cookies or storage. */
(function(){
  const ENDPOINT="https://api.gdeltproject.org/api/v2/doc/doc";
  const PERIODS=Object.freeze(["24h","7d","30d"]);
  const LIMIT=75,TTL=5*60_000,MIN_INTERVAL=6000,MAX_BYTES=1_500_000;
  class LiveError extends Error{constructor(code,message,retryAt=0){super(message);this.code=code;this.retryAt=retryAt}}
  function options(input={}){
    const query=String(input.query||"").normalize("NFKC").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim();
    if(query.length<2||query.length>250)throw new LiveError("query","Bitte 2–250 Zeichen als Live-Suchbegriffe eingeben.");
    const country=/^[A-Z]{2}$/.test(input.country||"")?input.country:"ALL";
    const countryName=country!=="ALL"?new Intl.DisplayNames(["en"],{type:"region"}).of(country):"";
    return {query,country,period:PERIODS.includes(input.period)?input.period:"24h",countryName};
  }
  function fullyGrouped(query){
    // GDELT cannot nest Boolean OR groups. Only preserve an outer pair
    // when it already wraps the *entire* expression, not "(a) AND (b)".
    if(!query.startsWith("(")||!query.endsWith(")"))return false;
    let depth=0,quoted=false;
    for(let i=0;i<query.length;i++){
      const ch=query[i];
      if(ch==='"'&&(i===0||query[i-1]!=="\\") ){quoted=!quoted;continue}
      if(quoted)continue;
      if(ch==="(")depth++;
      else if(ch===")"){
        depth--;
        if(depth<0||(depth===0&&i<query.length-1))return false;
      }
    }
    return depth===0&&!quoted;
  }
  function url(input){
    const opts=options(input),u=new URL(ENDPOINT);
    const grouped=fullyGrouped(opts.query)?opts.query:"("+opts.query+")";
    // Append the country as an AND condition; do not double-nest an
    // existing (term OR term) group from the user's query.
    const terms=opts.countryName?grouped+' "'+opts.countryName+'"':opts.query;
    u.search=new URLSearchParams({query:terms,mode:"artlist",format:"json",sort:"datedesc",maxrecords:String(LIMIT),timespan:opts.period});
    return u.href;
  }
  function safeUrl(value){
    try{
      const u=new URL(value),h=u.hostname.toLowerCase();
      if(u.protocol!=="https:"||u.username||u.password||u.port&&u.port!=="443")return null;
      if(!h.includes(".")||h.endsWith(".local")||h.endsWith(".localhost")||h.endsWith(".internal")||h==="localhost"||/^[\d.]+$/.test(h)||h.includes(":"))return null;
      u.hash="";return u.href;
    }catch{return null}
  }
  function seenDate(value){
    if(typeof value!=="string"||!/^\d{8}T\d{6}Z$/.test(value))return null;
    const iso=value.slice(0,4)+"-"+value.slice(4,6)+"-"+value.slice(6,8)+"T"+value.slice(9,11)+":"+value.slice(11,13)+":"+value.slice(13,15)+"Z";
    const d=new Date(iso);return Number.isFinite(d.getTime())&&d.toISOString().replace(".000Z","Z")===iso?iso:null;
  }
  function normalize(payload){
    if(!payload||typeof payload!=="object"||!Array.isArray(payload.articles))throw new LiveError("format","Der Live-Dienst hat keine gültige Trefferliste geliefert.");
    const seen=new Set(),rows=[];
    for(const row of payload.articles.slice(0,250)){
      if(!row||typeof row!=="object")continue;
      const link=safeUrl(row.url),title=typeof row.title==="string"?row.title.replace(/[\u0000-\u001f]/g," ").trim().slice(0,300):"";
      if(!link||!title||seen.has(link))continue;
      seen.add(link);rows.push({url:link,title,domain:new URL(link).hostname,seen_at:seenDate(row.seendate),language:String(row.language||"").slice(0,60),source_country:String(row.sourcecountry||"").slice(0,80)});
      if(rows.length>=LIMIT)break;
    }
    return rows;
  }
  function retryAfter(value,now){
    if(!value)return now+60_000;
    const seconds=Number(value),date=Date.parse(value);
    return Math.max(now+MIN_INTERVAL,Number.isFinite(seconds)?now+Math.max(0,seconds)*1000:Number.isFinite(date)?date:now+60_000);
  }
  function createClient({fetchFn=(...args)=>fetch(...args),now=()=>Date.now(),timeoutMs=20000}={}){
    const cache=new Map();let active=null,lastStarted=-Infinity,blockedUntil=0;
    function cancel(){if(active){active.abort();active=null}}
    function clear(){cancel();cache.clear()}
    async function search(input,{force=false}={}){
      const opts=options(input),key=JSON.stringify(opts),stamp=now();
      cancel();
      const cached=cache.get(key);
      if(!force&&cached&&stamp-cached.fetchedMs<TTL)return {...cached,fromCache:true};
      if(stamp<blockedUntil)throw new LiveError("rate","Der Live-Dienst ist vorübergehend begrenzt. Bitte später erneut versuchen.",blockedUntil);
      if(stamp-lastStarted<MIN_INTERVAL)throw new LiveError("rate","Bitte mindestens sechs Sekunden zwischen Live-Abrufen warten.",lastStarted+MIN_INTERVAL);
      const controller=new AbortController();active=controller;lastStarted=stamp;let timedOut=false;
      const timer=setTimeout(()=>{timedOut=true;controller.abort()},timeoutMs);
      try{
        const res=await fetchFn(url(opts),{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store",redirect:"error",headers:{Accept:"application/json"}});
        if(res.status===429){blockedUntil=retryAfter(res.headers?.get("Retry-After"),now());throw new LiveError("rate","GDELT begrenzt gerade Anfragen. Kein automatischer Wiederholungsabruf.",blockedUntil)}
        if(!res.ok)throw new LiveError("http","Live-Recherche derzeit nicht erreichbar (HTTP "+res.status+").");
        const length=Number(res.headers?.get("Content-Length"));if(length>MAX_BYTES)throw new LiveError("size","Die Live-Antwort ist zu groß.");
        // Read incrementally so an oversized response never accumulates in memory.
        let body="",bytes=0;
        if(res.body?.getReader){
          const reader=res.body.getReader(),decoder=new TextDecoder();
          try{while(true){const chunk=await reader.read();if(chunk.done)break;bytes+=chunk.value.byteLength;if(bytes>MAX_BYTES)throw new LiveError("size","Die Live-Antwort ist zu groß.");body+=decoder.decode(chunk.value,{stream:true})}body+=decoder.decode()}
          finally{await reader.cancel().catch(()=>{})}
        }else{body=await res.text();if(new TextEncoder().encode(body).length>MAX_BYTES)throw new LiveError("size","Die Live-Antwort ist zu groß.")}
        if(controller.signal.aborted)throw new DOMException("Abgebrochen","AbortError");
        let payload;try{payload=JSON.parse(body)}catch{throw new LiveError("format","Der Live-Dienst meldet einen Such- oder Antwortfehler. Bitte Begriffe und Suchsyntax prüfen.")}
        const result={...opts,articles:normalize(payload),fetchedMs:now(),fetchedAt:new Date(now()).toISOString(),fromCache:false};
        cache.set(key,result);if(cache.size>8)cache.delete(cache.keys().next().value);
        return result;
      }catch(err){
        if(timedOut)throw new LiveError("timeout","Die Live-Recherche hat zu lange gebraucht. Bitte später erneut versuchen.");
        if(controller.signal.aborted)throw new LiveError("cancelled","Live-Recherche abgebrochen.");
        if(err instanceof LiveError)throw err;
        throw new LiveError("network","Keine Live-Verbindung. Netzwerk, Browserfreigabe oder Dienstverfügbarkeit prüfen.");
      }finally{clearTimeout(timer);if(active===controller)active=null}
    }
    return Object.freeze({search,cancel,clear});
  }
  const api=Object.freeze({ENDPOINT,PERIODS,LIMIT,TTL,options,url,safeUrl,seenDate,normalize,retryAfter,createClient,LiveError});
  if(typeof window!=="undefined")window.PoliticsLiveNews=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

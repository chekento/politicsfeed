"use strict";
(function(){
  const api=window.PoliticsLiveCatalog;
  const datasets=[...Object.keys(api.limits),"news"];
  const supplementKeys={
    elections:["europeSeries","campaign","international"],
    parties:["history","registration"],
    governments:["legislatures","cabinets","cabinetHistory","coalitions"],
    regions:["municipalities"]
  };
  const key="politicsfeed-live-catalog-v1";
  const interval=30*60*1000;
  let database;
  function cache(mode,operation){
    if(!database)database=new Promise((resolve,reject)=>{
      const request=indexedDB.open(key,1);
      request.onupgradeneeded=()=>request.result.createObjectStore("datasets");
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    }).catch(error=>{database=null;throw error});
    return database.then(db=>new Promise((resolve,reject)=>{
      const transaction=db.transaction("datasets",mode),store=transaction.objectStore("datasets");
      const request=operation(store);
      transaction.oncomplete=()=>resolve(request?.result);
      transaction.onabort=()=>reject(transaction.error);
    }));
  }
  function create({countries,apply,onChange,isEditing}){
    const native=location.hostname==="appassets.androidplatform.net";
    const fallback=new Map(),latest=new Map(),results=new Map();
    let endpoint=null,auto=false,checking=false,lastAttempt=0,controller=null;
    let generation=0;
    function recordPreferences(){
      try{
        if(endpoint)localStorage.setItem(key,JSON.stringify({endpoint,auto}));
        else localStorage.removeItem(key);
      }catch{ /* Connection still works in the current session. */ }
    }
    function setBundled(dataset,model,day,revisions){fallback.set(dataset,{model,day,revisions});}
    function status(dataset){return {record:latest.get(dataset),result:results.get(dataset),checking};}
    function install(dataset,envelope,via){
      const current=latest.get(dataset);
      const baseline=fallback.get(dataset);
      let supplements;
      if(supplementKeys[dataset]&&envelope?.payload){
        const retained=current?.supplements||baseline?.model||{};
        const payload={...envelope.payload};
        supplements={};
        for(const key of supplementKeys[dataset]){
          if(!Object.hasOwn(payload,key) && retained[key])payload[key]=retained[key];
          if(Object.hasOwn(payload,key))supplements[key]=payload[key];
        }
        envelope={...envelope,payload};
      }
      const ready=api.validate(envelope,dataset,countries);
      const municipalEdition=ready.revisions.municipalityBoundaries;
      const bundledEdition=baseline?.model?.municipalityMetadata?.edition;
      if(municipalEdition&&bundledEdition&&municipalEdition<bundledEdition)return false;
      if(api.isOlder(ready,current||baseline)||
         current&&envelope.published_at<=current.publishedAt)return false;
      if(dataset==="regions"&&!ready.model.loadMunicipalities)
        ready.model.loadMunicipalities=baseline?.model?.loadMunicipalities;
      latest.set(dataset,{day:ready.day,revisions:ready.revisions,publishedAt:envelope.published_at,via,supplements});
      apply(dataset,ready.model);
      return envelope;
    }
    async function restore(){
      if(!endpoint)return;
      const owner=endpoint,serial=generation;
      await Promise.allSettled(datasets.map(async dataset=>{
        const entry=await cache("readonly",store=>store.get(dataset));
        if(generation===serial&&entry?.owner===owner)install(dataset,entry.envelope,"offline");
      }));
    }
    async function start(){
      let previous;
      try{previous=JSON.parse(localStorage.getItem(key)||"null")}catch{ /* Defaults apply. */ }
      try{
        if(native){
          const response=await fetch("live-catalog-endpoint.json",{cache:"no-store"});
          if(response.ok){const config=await response.json();if(config.endpoint)endpoint=api.directory(config.endpoint)}
        }else if(previous?.endpoint)endpoint=api.directory(previous.endpoint);
      }catch{endpoint=null}
      auto=Boolean(endpoint&&previous?.endpoint===endpoint&&previous.auto===true);
      await restore();
    }
    async function connect(value){
      const next=value?api.directory(value):null;
      if(next===endpoint)return;
      generation++;controller?.abort();controller=null;checking=false;lastAttempt=0;
      endpoint=next;auto=false;recordPreferences();results.clear();
      for(const dataset of latest.keys())apply(dataset,fallback.get(dataset)?.model||null);
      latest.clear();onChange();
      try{await cache("readwrite",store=>store.clear())}catch{ /* A denied cache cannot block reconnection. */ }
    }
    async function refresh(automatic=false){
      if(!endpoint||checking||automatic&&(!auto||document.hidden||navigator.onLine===false||
         isEditing()||lastAttempt&&Date.now()-lastAttempt<interval))return false;
      const owner=endpoint,serial=generation;
      const request=new AbortController();
      controller=request;checking=true;lastAttempt=Date.now();onChange();
      const timeout=setTimeout(()=>request.abort(),18000);
      let changed=false;
      try{
        await Promise.all(datasets.map(async dataset=>{
          const url=(native?"live-catalog-data/":owner)+dataset+".json";
          try{
            const envelope=await api.fetchPackage(url,dataset,{signal:request.signal});
            if(generation!==serial)return;
            const updated=install(dataset,envelope,"online");
            results.set(dataset,updated?"updated":"same");
            if(updated){
              changed=true;
              try{
                await cache("readwrite",store=>{
                  const prior=store.get(dataset);
                  prior.onsuccess=()=>{
                    if(generation!==serial)return;
                    if(prior.result?.owner!==owner||prior.result.envelope?.published_at<envelope.published_at)
                      store.put({owner,envelope:updated},dataset);
                  };
                  return prior;
                });
              }catch{if(generation===serial)results.set(dataset,"session")}
            }
          }catch(error){
            if(generation===serial)results.set(dataset,error instanceof api.PackageUnavailable?"unavailable":"failed");
          }
        }));
        return generation===serial&&changed;
      }finally{
        clearTimeout(timeout);
        if(generation===serial){checking=false;controller=null;onChange()}
      }
    }
    function setAuto(value){auto=Boolean(endpoint&&value);recordPreferences();onChange();}
    return Object.freeze({start,status,connect,refresh,setAuto,setBundled,
      endpoint:()=>endpoint,auto:()=>auto,busy:()=>checking});
  }
  window.PoliticsLiveCatalogClient=Object.freeze({create,datasets});
})();

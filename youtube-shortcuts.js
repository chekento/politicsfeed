"use strict";
/* PoliticsFeed: user-owned YouTube query shortcuts.
 * Percentages are an EDITORIAL EXAMPLE ALLOCATION, NOT YouTube search-volume data.
 * No API, cookies, usage profiling, site requests or suggested political ideology.
 */
(function(){
  const MAX_ITEMS=24;
  const MAX_LABEL=64;
  const MAX_QUERY=180;
  const SAMPLES=Object.freeze([
    {id:"sample-general",label:"Politik-News aktuell",query:"Politik Nachrichten aktuell weltweit",scope:"Allgemein",exampleShare:60},
    {id:"sample-focused",label:"Bundestag-Debatten",query:"Bundestag aktuelle Debatte Gesetze Deutschland",scope:"Speziell",exampleShare:30},
    {id:"sample-local",label:"KI & Arbeitsmarkt Deutschland",query:"Künstliche Intelligenz KI Arbeitsmarkt Deutschland Jobs Beschäftigung Auswirkungen",scope:"Sehr speziell",exampleShare:10}
  ]);
  const LEGACY_SAMPLE=Object.freeze({id:"sample-local",label:"Stormarn: Kreispolitik",query:"Kreistag Stormarn Haushalt Sitzung Beschlüsse"});
  function migrateLegacy(input){
    if(!Array.isArray(input))return input;
    return input.map(item=>{
      if(item?.id===LEGACY_SAMPLE.id&&item.label===LEGACY_SAMPLE.label&&item.query===LEGACY_SAMPLE.query)
        return {...item,...SAMPLES[2]};
      return item;
    });
  }
  const clean=v=>String(v??"").normalize("NFKC").replace(/[\x00-\x1f\x7f]/g," ").replace(/\s+/g," ").trim();
  const canonical=q=>clean(q).toLocaleLowerCase("de");
  const validId=id=>typeof id==="string"&&/^[a-z0-9-]{4,70}$/.test(id);
  const clone=x=>({...x});
  function defaults(){return SAMPLES.map(clone)}
  function normalize(input){
    if(!Array.isArray(input))return defaults();
    input=migrateLegacy(input);
    const seenIds=new Set(),seenQueries=new Set(),out=[];
    for(const row of input.slice(0,MAX_ITEMS)){
      if(!row||typeof row!=="object")continue;
      const id=row.id,label=clean(row.label),query=clean(row.query);
      if(!validId(id)||seenIds.has(id)||!label||!query||
        label.length>MAX_LABEL||query.length>MAX_QUERY||seenQueries.has(canonical(query)))continue;
      seenIds.add(id);seenQueries.add(canonical(query));
      const original=SAMPLES.find(sample=>sample.id===id&&sample.query===query&&sample.label===label);
      out.push({
        id,label,query,
        scope:original?.scope||"Eigener Shortcut",
        exampleShare:original?.exampleShare??null
      });
    }
    return out;
  }
  function valid(label,query,existing=[],skipId=null){
    const name=clean(label),term=clean(query);
    if(!name||!term)return {ok:false,error:"Bitte Bezeichnung und YouTube-Suchbegriffe eingeben."};
    if(name.length>MAX_LABEL||term.length>MAX_QUERY)
      return {ok:false,error:"Maximal 64 Zeichen für den Namen und 180 für die Suchbegriffe."};
    if(existing.some(item=>item.id!==skipId&&canonical(item.query)===canonical(term)))
      return {ok:false,error:"Diese Suchanfrage ist bereits als Shortcut vorhanden."};
    return {ok:true,label:name,query:term};
  }
  function add(items,label,query,id){
    const list=normalize(items);
    const check=valid(label,query,list);
    if(!check.ok)return {...check,items:list};
    if(list.length>=MAX_ITEMS)return {ok:false,error:"Maximal 24 Such-Shortcuts sind möglich.",items:list};
    if(!validId(id)||list.some(x=>x.id===id))
      return {ok:false,error:"Die Shortcut-ID ist ungültig oder bereits vergeben.",items:list};
    return {ok:true,items:[...list,{id,label:check.label,query:check.query,scope:"Eigener Shortcut",exampleShare:null}]};
  }
  function update(items,id,label,query){
    const list=normalize(items),old=list.find(x=>x.id===id);
    if(!old)return {ok:false,error:"Dieser Shortcut existiert nicht mehr.",items:list};
    const check=valid(label,query,list,id);
    if(!check.ok)return {...check,items:list};
    return {ok:true,items:list.map(x=>x.id===id?
      {...x,label:check.label,query:check.query,
        scope:x.label===check.label&&x.query===check.query?x.scope:"Eigener Shortcut",
        exampleShare:x.label===check.label&&x.query===check.query?x.exampleShare:null}:x)};
  }
  function remove(items,id){return normalize(items).filter(x=>x.id!==id)}
  function move(items,id,direction){
    const list=normalize(items),at=list.findIndex(x=>x.id===id),next=at+direction;
    if(![-1,1].includes(direction)||at<0||next<0||next>=list.length)return list;
    [list[at],list[next]]=[list[next],list[at]];
    return list;
  }
  function youtubeUrl(query){
    const term=clean(query);
    if(!term||term.length>MAX_QUERY)return null;
    return "https://www.youtube.com/results?search_query="+encodeURIComponent(term);
  }
  window.PoliticsShortcuts=Object.freeze({
    SAMPLES,MAX_ITEMS,MAX_LABEL,MAX_QUERY,defaults,normalize,migrateLegacy,valid,add,update,remove,move,youtubeUrl
  });
})();

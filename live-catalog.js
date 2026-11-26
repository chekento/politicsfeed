"use strict";
(function(){
  const calendar=typeof module==="object"?require("./election-calendar.js"):window.PoliticsElectionCalendar;
  const partyHistory=typeof module==="object"?require("./party-history.js"):window.PoliticsPartyHistory;
  const governments=typeof module==="object"?require("./governments.js"):window.PoliticsGovernments;
  const legislatures=typeof module==="object"?require("./legislatures.js"):window.PoliticsLegislatures;
  const districts=typeof module==="object"?require("./district-boundaries.js"):window.PoliticsDistricts;
  const campaign=typeof module==="object"?require("./campaign.js"):window.PoliticsCampaign;
  const europeSeries=typeof module==="object"?require("./eu-series.js"):window.PoliticsEuropeanSeries;
  const institutions=typeof module==="object"?require("./institutions.js"):window.PoliticsInstitutions;
  const limits=Object.freeze({elections:512*1024,parties:8*1024*1024,governments:1024*1024,regions:6*1024*1024});
  const object=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
  const text=(value,max)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
  function day(value){
    if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
    const result=new Date(value+"T00:00:00.000Z");
    return Number.isFinite(+result)&&result.toISOString().slice(0,10)===value;
  }
  function timestamp(value){
    return typeof value==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)&&day(value.slice(0,10))&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;
  }
  function https(value){
    if(!text(value,2000))return false;
    try{const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password&&!url.port}catch{return false}
  }
  function directory(raw){
    if(!text(raw,460))throw Error("endpoint");
    const url=new URL(raw);
    if(!https(raw)||url.search||url.hash||!url.hostname.includes(".")||!/^[-a-z0-9.]+$/i.test(url.hostname)||
       /^[\d.]+$/.test(url.hostname)||/(?:^|\.)(?:localhost|local|internal)$|\.$/i.test(url.hostname)||
       !/^\/(?:[a-z0-9_.~-]+\/)*[a-z0-9_.~-]*$/i.test(url.pathname))throw Error("endpoint");
    return url.href.replace(/\/$/,"")+"/";
  }
  function governmentRevisions(entities,events){
    const latest=rows=>rows.reduce((max,row)=>row.source_checked_on>max?row.source_checked_on:max,"");
    const revisions={institutions:latest(entities)};
    if(events.length)revisions.chronicle=latest(events);
    return revisions;
  }
  function prepare(dataset,payload,countries){
    if(!object(payload))throw Error("payload");
    switch(dataset){
      case "regions": return districts.prepare(payload);
      case "elections": {
        const model=calendar.load(payload.calendar,countries);
        if(!model.checkedOn||model.events.length!==payload.calendar.events.length||model.events.length>4000||
           model.events.some(row=>!https(row.url)||!text(row.authority,200)||row.area.length>200||
             row.note!=null&&!text(row.note,800)||row.round!=null&&(!Number.isInteger(row.round)||row.round<1||row.round>10)))throw Error("elections");
        const revisions={calendar:model.checkedOn};
        const archive=payload.parliaments;
        if(archive!==undefined){
          if(!object(archive)||archive.schema!==1||!day(archive.checked_on)||
             archive.publisher!=="Inter-Parliamentary Union"||archive.licence!=="https://creativecommons.org/licenses/by-nc-sa/4.0/"||
             !Array.isArray(archive.records)||!archive.records.length||archive.records.length>countries.length)throw Error("parliaments");
          const seen=new Set();
          for(const record of archive.records){
            if(!object(record)||!countries.includes(record.country)||seen.has(record.country)||
               !/^[A-Z]{2}-LC[0-9]{2}-E[0-9]{8}$/.test(record.id)||record.id.slice(0,2)!==record.country||
               !day(record.start)||!day(record.end)||record.start>record.end||record.end>archive.checked_on||
               typeof record.provisional!=="boolean"||!Array.isArray(record.rows)||record.rows.length>500)throw Error("parliament record");
            const names=new Set();
            for(const row of record.rows){
              if(!object(row)||!text(row.name,300)||names.has(row.name)||
                 !(row.seats===null||Number.isInteger(row.seats)&&row.seats>=0&&row.seats<=99999))throw Error("parliament seats");
              names.add(row.name);
            }
            seen.add(record.country);
          }
          model.parliaments=archive;
          revisions.parliaments=archive.checked_on;
        }
        if(payload.institutions!==undefined){
          model.institutions=institutions.validateDirectory(payload.institutions,countries,{day,https});
          revisions.institutions=model.institutions.checked_on;
        }
        if(payload.europe!==undefined){
          model.europe=institutions.validateEurope(payload.europe,countries,{day,https});
          revisions.europe=model.europe.checked_on;
        }
        if(payload.campaign!==undefined){
          model.campaign=campaign.validate(payload.campaign,countries,{day,https});
          revisions.campaign=model.campaign.checked_on;
        }
        if(payload.europeSeries!==undefined){
          model.europeSeries=europeSeries.validate(payload.europeSeries,model.europe,countries,{day,https});
          revisions.europeSeries=model.europeSeries.checked_on;
        }
        return {model,day:Object.values(revisions).sort().at(-1),revisions};
      }
      case "parties": {
        const {registry,coverage}=payload;
        if(!object(registry)||registry.schema_version!==1||!day(registry.generated_on)||
           !Array.isArray(registry.parties)||!registry.parties.length||registry.parties.length>25000||
           !object(coverage)||coverage.schema!==1||coverage.catalog_checked_on!==registry.generated_on||
           !Array.isArray(coverage.country_rows)||coverage.country_rows.length!==countries.length)throw Error("parties");
        const ids=new Set(),byCountry=new Map(countries.map(code=>[code,{count:0,reviewed:0}]));
        let reviews=0;
        for(const party of registry.parties){
          if(!object(party)||!text(party.id,160)||!/^[a-z0-9:._-]+$/i.test(party.id)||ids.has(party.id)||
             !byCountry.has(party.country)||!text(party.official_name,300)||(party.short_name!=null&&(typeof party.short_name!=="string"||party.short_name.length>160))||
             !object(party.source)||!https(party.source.url)||!text(party.source.type,140)||!day(party.source.accessed_on)||
             !Array.isArray(party.aliases)||party.aliases.length>60||!party.aliases.every(alias=>text(alias,300))||
             !Array.isArray(party.search_tags)||!party.search_tags.length||party.search_tags.length>100||
             !party.search_tags.every(tag=>object(tag)&&text(tag.term,300)&&tag.match_mode==="exact_phrase"&&text(tag.origin,140))||
             !["candidate_unverified","seeded_from_primary_source","manually_reviewed"].includes(party.record_status)||
             !["not_verified","active_verified","inactive_verified","dissolved_verified","banned_verified"].includes(party.party_status)||
             party.party_status!=="not_verified"&&party.record_status!=="manually_reviewed")throw Error("party record");
          ids.add(party.id);
          const stats=byCountry.get(party.country);stats.count++;
          if(party.record_status==="manually_reviewed"){stats.reviewed++;reviews++}
        }
        const seen=new Set();
        let started=0;
        for(const row of coverage.country_rows){
          const stats=row&&byCountry.get(row.country);
          if(!stats||seen.has(row.country)||row.candidate_records!==stats.count||row.reviewed_records!==stats.reviewed||
             row.coverage_status!==(stats.count?"seeded_incomplete":"not_started"))throw Error("party coverage");
          if(stats.count)started++;
          seen.add(row.country);
        }
        if(coverage.countries_in_scope!==countries.length||coverage.candidate_party_entries!==ids.size||
           coverage.countries_with_candidate_entries!==started||coverage.countries_without_entries!==countries.length-started||
           coverage.reviewed_party_entries!==reviews||coverage.fully_covered_countries!==0)throw Error("party totals");
        const model={registry,coverage},revisions={registry:registry.generated_on};
        if(Object.hasOwn(payload,"history")){
          model.history=partyHistory.validate(payload.history,countries);
          revisions.history=model.history.checked_on;
          for(const event of model.history.records)revisions["party-event:"+event.id]=event.source.checked_on;
        }
        return {model,revisions,day:Object.values(revisions).sort().at(-1)};
      }
      case "governments": {
        const registry=governments.load(payload.registry,countries);
        const events=governments.loadEvents(payload.chronicle,registry.entities,countries);
        if(!registry.valid||!registry.entities.length||registry.entities.length>3000||!events.valid||events.events.length>8000)throw Error("governments");
        const model={registry,events}, revisions=governmentRevisions(registry.entities,events.events);
        if(Object.hasOwn(payload,"legislatures")){
          model.legislatures=prepareLegislatures(payload.legislatures,countries);
          revisions.legislatures=model.legislatures.checked_on;
        }
        if(Object.hasOwn(payload,"cabinets")){
          model.cabinets=governments.loadCabinets(payload.cabinets,countries);
          revisions.cabinets=model.cabinets.checked_on;
          for(const s of model.cabinets.snapshots)revisions["cabinet:"+s.country]=s.source_checked_on;
        }
        if(Object.hasOwn(payload,"cabinetHistory")){
          model.cabinetHistory=governments.loadCabinetHistory(payload.cabinetHistory,countries);
          revisions.cabinetHistory=model.cabinetHistory.checked_on;
          for(const e of model.cabinetHistory.entries)revisions["cabinet-archive:"+e.archive_id]=e.archived_on;
        }
        if(Object.hasOwn(payload,"coalitions")){
          model.coalitions=governments.loadCoalitions(payload.coalitions,countries);
          revisions.coalitions=model.coalitions.checked_on;
          for(const r of model.coalitions.records)revisions["coalition:"+r.id]=r.source_checked_on;
        }
        return {model,revisions,day:Object.values(revisions).sort().at(-1)};
      }
      default: throw Error("dataset");
    }
  }
  function validate(envelope,dataset,countries,now=Date.now()){
    if(!object(envelope)||envelope.schema!==1||envelope.dataset!==dataset||
       !timestamp(envelope.published_at)||Date.parse(envelope.published_at)>now+24*3600*1000)throw Error("format");
    const ready=prepare(dataset,envelope.payload,countries);
    if(ready.day>envelope.published_at.slice(0,10))throw Error("source date");
    return ready;
  }
  async function read(response,limit){
    if(Number(response.headers?.get("content-length"))>limit)throw Error("size");
    const reader=response.body?.getReader();
    if(!reader){
      const bytes=await response.arrayBuffer();
      if(bytes.byteLength>limit)throw Error("size");
      return new TextDecoder("utf-8",{fatal:true}).decode(bytes);
    }
    const chunks=[];let size=0;
    try{
      for(;;){
        const {done,value}=await reader.read();if(done)break;
        size+=value.byteLength;
        if(size>limit)throw Error("size");
        chunks.push(value);
      }
    }catch(error){await reader.cancel().catch(()=>{});throw error}
    const decoder=new TextDecoder("utf-8",{fatal:true});
    return chunks.map(bytes=>decoder.decode(bytes,{stream:true})).join("")+decoder.decode();
  }
  async function fetchPackage(url,dataset,{fetcher=fetch,signal}={}){
    const response=await fetcher(url,{signal,cache:"no-store",credentials:"omit",redirect:"error",
      referrerPolicy:"no-referrer",headers:{Accept:"application/json"}});
    if(!response.ok||!/^application\/(?:[\w.+-]+\+)?json(?:\s*;|$)/i.test(response.headers.get("content-type")||""))throw Error("response");
    return JSON.parse(await read(response,limits[dataset]));
  }
  function isOlder(candidate,previous){
    if(!previous)return false;
    return candidate.day<previous.day||Object.entries(previous.revisions||{}).some(
      ([series,date])=>!candidate.revisions?.[series]||candidate.revisions[series]<date);
  }
  const prepareLegislatures=(data,countries)=>legislatures.validate(data,countries,{day,https});
  const api=Object.freeze({limits,directory,prepare,prepareLegislatures,governmentRevisions,validate,fetchPackage,isOlder});
  if(typeof module==="object"&&module.exports)module.exports=api;
  else window.PoliticsLiveCatalog=api;
})();

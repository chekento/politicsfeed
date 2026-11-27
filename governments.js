"use strict";
/* PoliticsFeed: provenance-only government register utilities.
 * Government structures differ across countries and change over time.
 * A missing record is UNKNOWN coverage, never evidence of no government.
 */
(function(){
  const ISO_DATE=/^\d{4}-\d{2}-\d{2}$/;
  const ROLES=new Set(["national_executive","subnational_executive","ministry","legislature","head_of_state","other_public_institution"]);
  const STATUS=new Set(["source_verified","historical"]);
  function date(value){if(typeof value!=="string"||!ISO_DATE.test(value))return false;const d=new Date(value+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;}
  function safeUrl(value){try{const u=new URL(value);return u.protocol==="https:"&&!!u.hostname&&!u.username&&!u.password&&(!u.port||u.port==="443")}catch{return false}}
  const fold=value=>String(value??"").normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu,"$1").toLocaleLowerCase("de").replace(/ß/g,"ss").trim();
  function search(entities,query="",country="ALL",countryName=code=>code,roleName=role=>role){
    const terms=fold(query).slice(0,500).split(/\s+/u).filter(Boolean);
    return entities.filter(e=>(country==="ALL"||e.country_iso2===country)&&terms.every(term=>
      [e.country_iso2,countryName(e.country_iso2),roleName(e.role),e.original_name,e.source_url].some(value=>fold(value).includes(term))));
  }
  function searchCabinets(snapshots,query,country,countryName){
    const terms=fold(query).slice(0,500).split(/\s+/u).filter(Boolean);
    const selected=snapshots.filter(s=>country==="ALL"||s.country===country);
    if(!terms.length)return selected;
    return selected.map(snapshot=>{
      const cabinet=fold([snapshot.country,countryName(snapshot.country),snapshot.name].join(" "));
      const members=snapshot.members.filter(member=>{
        const office=fold([member.person,member.portfolio].join(" "));
        return terms.every(term=>cabinet.includes(term)||office.includes(term));
      });
      return {...snapshot,members};
    }).filter(snapshot=>snapshot.members.length);
  }
  function valid(entity,countries){
    if(!entity||typeof entity!=="object"||Array.isArray(entity))return false;
    const validCountry=Array.isArray(countries)?countries.includes(entity.country_iso2):/^[A-Z]{2}$/.test(entity.country_iso2||"");
    return validCountry&&typeof entity.id==="string"&&/^[a-z0-9][a-z0-9._-]{2,90}$/.test(entity.id)
      &&typeof entity.original_name==="string"&&entity.original_name.trim().length>0&&entity.original_name.length<=180
      &&ROLES.has(entity.role)&&STATUS.has(entity.status)
      &&safeUrl(entity.source_url)&&date(entity.source_checked_on)
      &&(!entity.source_document_date||date(entity.source_document_date)&&entity.source_document_date<=entity.source_checked_on)
      &&(!entity.source_kind||entity.source_kind==="official_institutional_overview")
      &&(!entity.scope_note||typeof entity.scope_note==="string"&&entity.scope_note.length<=400)
      &&(!entity.valid_from||date(entity.valid_from))&&(!entity.valid_to||date(entity.valid_to))
      &&(!entity.valid_from||!entity.valid_to||entity.valid_from<=entity.valid_to);
  }
  function load(data,countries=[]){
    if(!data||data.schema!==1||data.countries_in_scope!==195||!Array.isArray(data.entities))return {valid:false,entities:[],issues:["Invalid government registry schema"]};
    const ids=new Set(),entities=[],issues=[];
    for(const item of data.entities){
      if(!valid(item,countries)||ids.has(item.id)){issues.push("Government entry rejected: invalid source, identity, dates or duplicate ID");continue;}
      ids.add(item.id);entities.push(item);
    }
    return {valid:issues.length===0,entities,issues};
  }
  function coverage(entities,country){
    const matches=(entities||[]).filter(x=>x.country_iso2===country);
    return {country,records:matches.length,verified:matches.filter(x=>x.status==="source_verified").length,historical:matches.filter(x=>x.status==="historical").length,uncovered:matches.length===0};
  }
  const EVENT_TYPES=new Set(["government_formation","cabinet_reshuffle","appointment_notice"]);
  function validEvent(event,entities,countries=[]){
    if(!event||typeof event!=="object"||Array.isArray(event))return false;
    const validCountry=Array.isArray(countries)?countries.includes(event.country_iso2):/^[A-Z]{2}$/.test(event.country_iso2||"");
    const referenced=(entities||[]).some(e=>e.id===event.institution_id&&e.country_iso2===event.country_iso2);
    return validCountry&&referenced
      &&typeof event.id==="string"&&/^[a-z0-9][a-z0-9._-]{2,90}$/.test(event.id)
      &&EVENT_TYPES.has(event.event_type)
      &&typeof event.original_title==="string"&&event.original_title.trim().length>0&&event.original_title.length<=180
      &&date(event.effective_on)&&date(event.source_checked_on)&&event.effective_on<=event.source_checked_on
      &&event.source_kind==="official_government_notice"
      &&safeUrl(event.source_url)
      &&typeof event.scope_note==="string"&&event.scope_note.length>=20&&event.scope_note.length<=400;
  }
  function loadEvents(data,entities,countries=[]){
    if(!data||data.schema!==1||data.countries_in_scope!==195||!Array.isArray(data.events))
      return {valid:false,events:[],issues:["Invalid government event schema"]};
    const found=[],seen=new Set(),issues=[];
    for(const event of data.events){
      if(!validEvent(event,entities,countries)||seen.has(event.id)){
        issues.push("Invalid/duplicate government notice or unverified institution reference");
        continue;
      }
      seen.add(event.id);found.push(event);
    }
    return {valid:!issues.length,events:found,issues};
  }
  function timeline(events,country=null){
    return (events||[]).filter(e=>!country||e.country_iso2===country)
      .slice().sort((a,b)=>b.effective_on.localeCompare(a.effective_on)||a.id.localeCompare(b.id));
  }

  function loadCabinets(data,countries){
    const text=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
    if(!data||data.schema!==1||!date(data.checked_on)||!Array.isArray(data.snapshots)||data.snapshots.length>countries.length)throw Error("cabinet schema");
    const seen=new Set();
    for(const s of data.snapshots){
      if(!s||!countries.includes(s.country)||seen.has(s.country)||!text(s.name,180)||!safeUrl(s.source_url)||!date(s.source_checked_on)||s.source_checked_on>data.checked_on||(s.source_document_date!=null&&(!date(s.source_document_date)||s.source_document_date>s.source_checked_on))||s.scope!=="national_cabinet_members_listed"||!Array.isArray(s.members)||!s.members.length||s.members.length>200)throw Error("cabinet snapshot");
      // Legacy records have no confirmed constitutional status.
      if(s.government_status!=null&&!["regular","caretaker","interim","unknown"].includes(s.government_status))throw Error("government status");
      if(["regular","caretaker","interim"].includes(s.government_status)){
        if(!safeUrl(s.status_source_url)||!date(s.status_checked_on)||s.status_checked_on>s.source_checked_on||
          (s.status_since!=null&&(!date(s.status_since)||s.status_since>s.status_checked_on)))throw Error("government status evidence");
      }else if(s.status_source_url!=null||s.status_checked_on!=null||s.status_since!=null)throw Error("status evidence without known status");
      seen.add(s.country);
      const ids=new Set();
      for(const m of s.members){
        if(!m||!text(m.office_id,90)||!m.office_id.startsWith(s.country.toLowerCase()+"-")||!/^[a-z0-9-]+$/.test(m.office_id)||ids.has(m.office_id)||!text(m.person,180)||!text(m.portfolio,220)||m.valid_from!==null||m.valid_to!==null)throw Error("cabinet member");
        if(m.appointment!=null&&(!date(m.appointment.on)||m.appointment.on>s.source_checked_on||!safeUrl(m.appointment.source_url)))throw Error("appointment evidence");
        if(m.party_evidence!=null&&(!text(m.party_evidence.label,100)||!safeUrl(m.party_evidence.source_url)||!date(m.party_evidence.checked_on)||m.party_evidence.checked_on>s.source_checked_on||m.party_evidence.kind!=="public_official_biography"))throw Error("party evidence");
        ids.add(m.office_id);
      }
    }
    return data;
  }
function cabinetFreshness(checkedOn,today=new Date().toISOString().slice(0,10)){
 const day=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 if(!day(checkedOn)||!day(today)||checkedOn>today)return {state:"unknown",ageDays:null};
 const ageDays=Math.round((Date.parse(today)-Date.parse(checkedOn))/86400000);
 return {state:ageDays>=30?"review_due":"recently_checked",ageDays};
}
function compareCabinets(previous,next){
 const old=new Map(previous.snapshots.map(s=>[s.country,s]));
 const result=[];
 for(const s of next.snapshots){
  const before=old.get(s.country);
  if(!before){result.push({country:s.country,kind:"coverage_added",checked_on:s.source_checked_on});continue}
  if(s.source_checked_on<before.source_checked_on)throw Error("Older cabinet snapshot: "+s.country);
  const changes=[],prior=new Map(before.members.map(m=>[m.office_id,m]));
  for(const m of s.members){
   const p=prior.get(m.office_id);
   if(!p)changes.push({kind:"office_added_to_snapshot",office_id:m.office_id,after:m.person});
   else{
    if(p.person!==m.person)changes.push({kind:"office_holder_difference",office_id:m.office_id,before:p.person,after:m.person});
    if(p.portfolio!==m.portfolio)changes.push({kind:"portfolio_label_difference",office_id:m.office_id,before:p.portfolio,after:m.portfolio});
    prior.delete(m.office_id);
   }
  }
  for(const p of prior.values())changes.push({kind:"office_missing_from_snapshot",office_id:p.office_id,before:p.person});
  if((before.government_status||"unknown")!==(s.government_status||"unknown"))changes.push({kind:"status_difference",before:before.government_status||"unknown",after:s.government_status||"unknown"});
  if(changes.length)result.push({country:s.country,kind:"review_required",previous_checked_on:before.source_checked_on,checked_on:s.source_checked_on,source_url:s.source_url,changes});
  old.delete(s.country);
 }
 for(const s of old.values())result.push({country:s.country,kind:"coverage_missing",previous_checked_on:s.source_checked_on});
 return {schema:1,status:"review_only_not_verified_events",rows:result.sort((a,b)=>a.country.localeCompare(b.country))};
}
function resolveCabinetParty(member,country,parties){
 const e=member.party_evidence;
 if(!e||!Array.isArray(parties))return null;
 const norm=s=>String(s||"").normalize("NFKC").trim().toLowerCase().replace(/\s+/gu," ");
 const hits=parties.filter(p=>p.country===country&&p.entity_kind!=="electoral_label"&&[p.official_name,p.short_name].some(n=>norm(n)===norm(e.label)));
 return hits.length===1?hits[0]:null;
}

  // Historical observations are separate from current membership and verified events.
  function loadCabinetHistory(data,countries){
    if(!data||data.schema!==1||!date(data.checked_on)||!Array.isArray(data.entries)||data.entries.length>6000)throw Error("cabinet history schema");
    const ids=new Set(),counts=new Map();
    for(const e of data.entries){
      if(!e||!e.snapshot||!date(e.archived_on)||e.archived_on>data.checked_on||e.snapshot.source_checked_on>e.archived_on||
        typeof e.archive_id!=="string"||!/^([a-z]{2})-\d{4}-\d{2}-\d{2}-r[1-9]\d{0,5}$/.test(e.archive_id)||
        !e.archive_id.startsWith(e.snapshot.country.toLowerCase()+"-"+e.snapshot.source_checked_on+"-r")||ids.has(e.archive_id))throw Error("cabinet archive identity");
      loadCabinets({schema:1,checked_on:e.archived_on,snapshots:[e.snapshot]},countries);
      ids.add(e.archive_id);
      counts.set(e.snapshot.country,(counts.get(e.snapshot.country)||0)+1);
      if(counts.get(e.snapshot.country)>60)throw Error("cabinet archive window exceeds country limit");
    }
    return data;
  }
  function cabinetHistoryFor(history,country){
    return (history?.entries||[]).filter(e=>e.snapshot.country===country).slice().sort((a,b)=>
      b.snapshot.source_checked_on.localeCompare(a.snapshot.source_checked_on)||
      b.archived_on.localeCompare(a.archived_on)||
      Number(b.archive_id.split("-r").at(-1))-Number(a.archive_id.split("-r").at(-1)));
  }
function loadCoalitions(data,countries){
 const day=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 const text=(x,max)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
 const url=x=>typeof x==="string"&&x.length<=2000&&/^https:\/\/[a-z0-9]+(?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9]+(?:[a-z0-9-]*[a-z0-9])?)+\/[^\s\\<>]*$/i.test(x);
 if(data?.schema!==1||!day(data.checked_on)||!Array.isArray(data.records)||data.records.length>4000)throw Error("coalition schema");
 const ids=new Set();
 for(const r of data.records){
  if(!r||!countries.includes(r.country)||!text(r.id,100)||!r.id.startsWith("coalition-"+r.country.toLowerCase()+"-")||!/^[a-z0-9-]+$/.test(r.id)||ids.has(r.id)||!day(r.event_on)||!day(r.source_checked_on)||r.event_on>r.source_checked_on||r.source_checked_on>data.checked_on||!["agreement_signed","government_formed","membership_changed","agreement_ended"].includes(r.event_kind)||!text(r.name,180)||!url(r.source_url)||!Array.isArray(r.members)||!r.members.length||r.members.length>50)throw Error("coalition record");
  ids.add(r.id);const labels=new Set(),mapped=new Set();
  for(const m of r.members){
   if(!m||!text(m.label,100)||labels.has(m.label.normalize("NFKC").toLowerCase())||!["coalition_partner","external_support"].includes(m.role)||(m.election_label!==null&&!text(m.election_label,300))||(m.election_label!==null&&mapped.has(m.election_label)))throw Error("coalition member");
   labels.add(m.label.normalize("NFKC").toLowerCase());if(m.election_label!==null)mapped.add(m.election_label);
  }
  if(r.election!==null&&(!r.election||!new RegExp("^"+r.country+"-LC[0-9]{2}-E[0-9]{8}$").test(r.election.id)||!Number.isSafeInteger(r.election.expected_seats)||r.election.expected_seats<1||r.election.expected_seats>99999))throw Error("coalition election");
 }
 return data;
}
function coalitionSeats(record,election){
 if(!election||election.country!==record.country||election.id!==record.election?.id||election.provisional||election.end>record.event_on||!Array.isArray(election.rows)||!election.rows.length||record.event_kind==="agreement_ended")return null;
 const rows=new Map();
 for(const row of election.rows){if(rows.has(row.name)||!Number.isSafeInteger(row.seats)||row.seats<0)return null;rows.set(row.name,row.seats)}
 const total=[...rows.values()].reduce((a,b)=>a+b,0);
 if(total!==record.election.expected_seats||!total)return null;
 const partners=record.members.filter(m=>m.role==="coalition_partner");
 if(!partners.length||partners.some(m=>!rows.has(m.election_label))||new Set(partners.map(m=>m.election_label)).size!==partners.length)return null;
 const seats=partners.reduce((n,m)=>n+rows.get(m.election_label),0),threshold=Math.floor(total/2)+1;
 return {seats,total,threshold,margin:seats-threshold,majority:seats>=threshold,groups:partners.map(m=>({label:m.label,seats:rows.get(m.election_label)}))};
}
  const api=Object.freeze({valid,load,coverage,search,searchCabinets,validEvent,loadEvents,timeline,loadCabinets,cabinetFreshness,compareCabinets,resolveCabinetParty,loadCabinetHistory,cabinetHistoryFor,loadCoalitions,coalitionSeats});
  if(typeof window!=="undefined")window.PoliticsGovernments=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


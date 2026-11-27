"use strict";
(function(){
  const kinds=Object.freeze({parliament:"calendarParliament",president:"calendarPresident",regional:"calendarRegional",local:"calendarLocal"});
  function validDay(day){
    if(typeof day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
    const date=new Date(day+"T00:00:00Z");
    return !Number.isNaN(+date)&&date.toISOString().slice(0,10)===day;
  }
  function localDay(date,zone){
    const format=new Intl.DateTimeFormat("en",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"});
    const parts=Object.fromEntries(format.formatToParts(date).map(({type,value})=>[type,value]));
    return parts.year+"-"+parts.month+"-"+parts.day;
  }
  function load(data,countries){
    if(data?.schema!==1||!validDay(data.checked_on)||!Array.isArray(data.events))return {checkedOn:null,events:[]};
    const seen=new Set(),events=[];
    for(const row of data.events){
      if(!row||typeof row.id!=="string"||!/^[a-z0-9-]+$/.test(row.id)||seen.has(row.id)||!countries.includes(row.country)||!Object.hasOwn(kinds,row.kind)||!validDay(row.day)||typeof row.area!=="string"||typeof row.zone!=="string"||typeof row.authority!=="string"||!row.authority||typeof row.url!=="string")continue;
      if(row.source_checked_on!==undefined&&(!validDay(row.source_checked_on)||row.source_checked_on>data.checked_on))continue;
      try{
        const url=new URL(row.url);
        if(url.protocol!=="https:"||url.username||url.password)continue;
        localDay(new Date(0),row.zone);
      }catch{continue}
      seen.add(row.id);events.push(row);
    }
    const sort=(a,b)=>a.day.localeCompare(b.day)||a.id.localeCompare(b.id);
    return {checkedOn:data.checked_on,events:events.sort(sort)};
  }
  const fold=value=>String(value??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase();
  function rows(events,options={},now=new Date()){
    const {country="ALL",kind="ALL",period="upcoming",month="",query="",countryLabel=code=>code}=options;
    const terms=fold(String(query).slice(0,160)).trim().split(/\s+/).filter(Boolean);
    const today=new Map(),matches=[];
    for(const row of events){
      if(country!=="ALL"&&country!==row.country||kind!=="ALL"&&kind!==row.kind)continue;
      if(month&&!row.day.startsWith(month+"-"))continue;
      if(terms.length){
        const searchable=fold([row.country,countryLabel(row.country),row.area,row.authority,row.note].join(" "));
        if(!terms.every(term=>searchable.includes(term)))continue;
      }
      if(!today.has(row.zone))today.set(row.zone,localDay(now,row.zone));
      const delta=Math.round((Date.parse(row.day)-Date.parse(today.get(row.zone)))/86400000);
      if(period==="past"?delta>=0:period==="upcoming"&&delta<0)continue;
      matches.push({...row,delta});
    }
    return period==="past"?matches.reverse():matches;
  }
  const api=Object.freeze({kinds,load,rows});
  if(typeof module==="object"&&module.exports)module.exports=api;
  else window.PoliticsElectionCalendar=api;
})();

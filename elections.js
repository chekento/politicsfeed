"use strict";
/* Official historical results. No seat estimation, polling or live claims. */
(function(){
 const COLORS={SPD:"#ef6c76",CDU:"#8fa4bc",CSU:"#6aade3",GRÜNE:"#54c994",FDP:"#e9ce54",AfD:"#62b8e9","Die Linke":"#dc8ac5",BSW:"#bf9bdb","FREIE WÄHLER":"#e4a15b",SSW:"#d8c480"};
 const numeric=n=>Number.isSafeInteger(n)&&n>=0;
 const rate=(n,d)=>numeric(n)&&numeric(d)&&d>0?n/d*100:null;
 function load(data){
  const issues=[];
  if(!data||data.schema!==1||data.id!=="DE-BT-2025"||data.country!=="DE"||data.status!=="final"||data.election_date!=="2025-02-23")return {valid:false,issues:["Ungültige Wahl-Metadaten"],data:null};
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(data.source_as_of||"")||!/^\d{4}-\d{2}-\d{2}$/.test(data.retrieved_on||"")||data.source_timezone!=="Europe/Berlin"||!(/^[a-f0-9]{64}$/).test(data.source?.sha256||"")||data.source?.url!=="https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/opendata/btw25/csv/kerg2.csv"||data.source?.licence_url!=="https://www.govdata.de/dl-de/by-2-0")issues.push("Quellenstand oder Herkunft fehlt");
  if(!Array.isArray(data.areas)||data.areas.length!==316)return {valid:false,issues:["Unvollständiger Gebietsbestand"],data:null};
  const ids=new Set(data.areas.map(a=>a?.id)),byId=new Map(data.areas.map(a=>[a?.id,a])),levels={country:0,state:0,constituency:0};
  if(ids.size!==316)issues.push("Doppelte Gebiete");
  for(const a of data.areas){
   if(!a||!Object.hasOwn(levels,a.level)||typeof a.name!=="string"||!a.name||a.name.length>180){issues.push("Ungültiges Gebiet");continue;}
   levels[a.level]++;
   if(a.level==="country"?(a.id!=="DE"||a.parent_id!==null||a.code!=="99"):(!ids.has(a.parent_id)||byId.get(a.parent_id)?.level!==(a.level==="state"?"country":"state")))issues.push("Ungültige Gebietskette");
   if(typeof a.code!=="string"||a.level==="state"&&!/^DE-(SH|HH|NI|HB|NW|HE|RP|BW|BY|SL|BE|BB|MV|SN|ST|TH)$/.test(a.id)||a.level==="constituency"&&(!/^DE-WK-\d{3}$/.test(a.id)||Number(a.code)<1||Number(a.code)>299||a.id!=="DE-WK-"+String(a.code).padStart(3,"0")))issues.push("Ungültige Gebietskennung");
   if(!["eligible","voters","valid","invalid"].every(k=>Array.isArray(a[k])&&a[k].length===(k==="eligible"||k==="voters"?2:4)&&a[k].every(numeric))){issues.push("Ungültige Wahlbasis");continue;}
   if(!Array.isArray(a.groups)||!a.groups.length||a.groups.some(p=>!p||typeof p.name!=="string"||!p.name||p.name.length>180||!["Partei","Einzelbewerber/Wählergruppe","System-Gruppe"].includes(p.type)||!Array.isArray(p.votes)||p.votes.length!==4||!p.votes.every(n=>n===null||numeric(n)))){issues.push("Ungültige Stimmen");continue;}
   if(new Set(a.groups.map(p=>p.name)).size!==a.groups.length)issues.push("Doppelte Gruppen");
   for(let i=0;i<4;i++)if(a.valid[i]+a.invalid[i]!==a.voters[Math.floor(i/2)]||a.voters[Math.floor(i/2)]>a.eligible[Math.floor(i/2)]||a.groups.reduce((n,p)=>n+(p.votes[i]??0),0)!==a.valid[i])issues.push("Unstimmige Stimmenbasis");
  }
  if(levels.country!==1||levels.state!==16||levels.constituency!==299)issues.push("Unvollständige Gebietsebenen");
  if(!issues.length)for(const a of data.areas){const children=data.areas.filter(c=>c.parent_id===a.id);if(children.length){for(const k of ["eligible","voters","valid","invalid"])a[k].forEach((n,i)=>{if(children.reduce((sum,c)=>sum+c[k][i],0)!==n)issues.push("Unstimmige Gebietssummen")});for(const group of a.groups.filter(p=>p.type==="Partei"))group.votes.forEach((v,i)=>{if(v!==null&&children.reduce((sum,c)=>sum+(c.groups.find(p=>p.name===group.name)?.votes[i]??0),0)!==v)issues.push("Unstimmige Partei-Gebietssummen")});}}
  return {valid:issues.length===0,issues:[...new Set(issues)],data:issues.length?null:data};
 }
 function results(area,vote="second"){
  if(!area)return [];
  const i=vote==="first"?0:1;
  return area.groups.map(p=>{const share=rate(p.votes[i],area.valid[i]),previousShare=rate(p.votes[i+2],area.valid[i+2]);
   return {name:p.name,type:p.type,votes:p.votes[i],previousVotes:p.votes[i+2],share,previousShare,delta:share!==null&&previousShare!==null?share-previousShare:null,color:COLORS[p.name]||"#709eac"};
  }).filter(p=>p.votes!==null||p.previousVotes!==null).sort((a,b)=>(b.votes??-1)-(a.votes??-1)||a.name.localeCompare(b.name,"de"));
 }
 function turnout(area,previous=false){return area?rate(area.voters[previous?1:0],area.eligible[previous?1:0]):null;}
 function areas(data,parent){return (data?.areas||[]).filter(a=>a.parent_id===parent);}
 function stateResults(data,vote="second",party=null,sort="name"){
  const rows=areas(data,"DE").map(a=>{const list=results(a,vote),result=party!==null?list.find(p=>p.name===party):list.find(p=>p.share!==null);return {id:a.id,name:a.name,party:party??result?.name??null,share:result?.share??null,votes:result?.votes??null,turnout:turnout(a)};});
  return rows.sort((a,b)=>{const key=sort==="turnout"?"turnout":sort==="share"?"share":null;if(key){if(a[key]===null&&b[key]!==null)return 1;if(b[key]===null&&a[key]!==null)return -1;if(a[key]!==b[key])return (b[key]??0)-(a[key]??0);}return a.name.localeCompare(b.name,"de");});
 }
 function partyColor(value){return value===null?"#697c88":value>=30?"#72e9b7":value>=15?"#36bfaa":value>=5?"#1a8d93":"#115d70";}
 function mapValues(data,vote="second",metric="leader",party=null){
  if(metric==="party")return Object.fromEntries(stateResults(data,vote,party??"").map(a=>[a.id,{color:partyColor(a.share),label:(party||"Wahlvorschlag")+": "+(a.share===null?"kein Stimmenwert 2025":formatShare(a.share)+" · "+a.votes.toLocaleString("de-DE")+" Stimmen")}]))
  return Object.fromEntries(areas(data,"DE").map(a=>{const lead=results(a,vote).find(p=>p.share!==null),value=metric==="turnout"?turnout(a):lead?.share;
   const color=metric==="turnout"?(value===null?"#204453":value>=85?"#33edbb":value>=80?"#18af9a":value>=75?"#368281":"#486071"):lead?.color||"#204453";
   return [a.id,{color,label:metric==="turnout"?"Wahlbeteiligung: "+formatPercent(value):(vote==="first"?"Stimmenstärkster Wahlvorschlag: ":"Stimmenstärkste Liste: ")+(lead?.name||"unbekannt")+" · "+formatShare(value)}];
  }));
 }
 function formatPercent(value){return value===null||!Number.isFinite(value)?"–":value.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1})+" %";}
 function formatShare(value){return value===null||!Number.isFinite(value)?"–":value>0&&value<0.01?"<0,01 %":value.toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2})+" %";}
 function formatDelta(value){return value===null||!Number.isFinite(value)?"kein Vergleich":(value>0?"+":"")+value.toLocaleString("de-DE",{minimumFractionDigits:1,maximumFractionDigits:1})+" Pp.";}
 function sourceUrl(area){const base="https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/";
  if(!area||area.level==="country")return base+"bund-99.html";
  if(area.level==="state")return base+"bund-99/land-"+Number(area.code)+".html";
  const codes={SH:1,HH:2,NI:3,HB:4,NW:5,HE:6,RP:7,BW:8,BY:9,SL:10,BE:11,BB:12,MV:13,SN:14,ST:15,TH:16};
  return base+"bund-99/land-"+codes[area.parent_id.slice(3)]+"/wahlkreis-"+Number(area.code)+".html";
 }
 window.PoliticsElections=Object.freeze({load,results,turnout,areas,stateResults,partyColor,mapValues,formatPercent,formatShare,formatDelta,sourceUrl,COLORS});
})();

"use strict";
// Refresh two source-specific dates. Other events remain under editorial control.
const months={
  nl:"januari februari maart april mei juni juli augustus september oktober november december".split(" "),
  de:"januar februar märz april mai juni juli august september oktober november dezember".split(" ")
};
const sources=[
  {prefix:"nl-provinciale-staten-",locale:"nl",url:"https://www.kiesraad.nl/verkiezingen/provinciale-staten",
   pattern:/volgende verkiezingen voor de Provinciale Staten zijn op (\d{1,2}) ([\p{L}]+) (\d{4})/giu},
  {prefix:"ch-nationalrat-",locale:"de",url:"https://www.bk.admin.ch/de/nationalratswahlen-2027",
   pattern:/Die Nationalratswahlen finden am (\d{1,2})\. ([\p{L}]+) (\d{4}) statt/giu}
];

function sourceDate(html,source){
  const text=html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi," ")
    .replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/\s+/g," ");
  const days=new Set();
  for(const match of text.matchAll(source.pattern)){
    const month=months[source.locale].indexOf(match[2].toLowerCase())+1;
    const day=match[3]+"-"+String(month).padStart(2,"0")+"-"+match[1].padStart(2,"0");
    const parsed=new Date(day+"T00:00:00Z");
    if(!month||!Number.isFinite(+parsed)||parsed.toISOString().slice(0,10)!==day)throw Error("Invalid election date: "+source.url);
    days.add(day);
  }
  if(days.size!==1)throw Error("Expected one official date: "+source.url);
  return [...days][0];
}

async function readAuthority(source,fetcher){
  const response=await fetcher(source.url,{redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!response.ok||!/^text\/html\b/i.test(response.headers.get("content-type")||"")||!response.body)
    throw Error("Unavailable election authority: "+source.url);
  const decoder=new TextDecoder("utf-8");
  let size=0,html="";
  for await(const bytes of response.body){
    size+=bytes.byteLength;
    if(size>768*1024)throw Error("Election authority page too large: "+source.url);
    html+=decoder.decode(bytes,{stream:true});
  }
  return sourceDate(html+decoder.decode(),source);
}

function updateCalendar(calendar,officialDays,checkedOn){
  const events=[...calendar.events],changed=[];
  sources.forEach((source,index)=>{
    const day=officialDays[index],year=day.slice(0,4);
    const latest=events.filter(row=>row.id.startsWith(source.prefix)).sort((a,b)=>b.day.localeCompare(a.day))[0];
    if(!latest||latest.url!==source.url||year<latest.day.slice(0,4))throw Error("Source needs editorial review: "+source.url);
    const id=source.prefix+year,position=events.findIndex(row=>row.id===id);
    if(events[position]?.day===day)return;
    const next={...latest,id,day};
    if(position<0)events.push(next);
    else events[position]=next;
    changed.push({id,previous:position<0?null:calendar.events[position].day,day});
  });
  if(!changed.length)return {calendar,changed};
  events.sort((a,b)=>a.day.localeCompare(b.day)||a.id.localeCompare(b.id));
  return {calendar:{...calendar,checked_on:checkedOn,events},changed};
}

async function main(args){
  if(args.length>1||(args.length&&args[0]!=="--write"))throw Error("Usage: node scripts/refresh_election_calendar.cjs [--write]");
  const fs=require("node:fs"),path=require("node:path");
  const file=path.resolve(__dirname,"../data/elections/calendar.json");
  const before=fs.readFileSync(file,"utf8");
  const officialDays=await Promise.all(sources.map(source=>readAuthority(source,fetch)));
  const result=updateCalendar(JSON.parse(before),officialDays,new Date().toISOString().slice(0,10));
  console.log(JSON.stringify({mode:args.length?"write":"check",checked:sources.map((s,i)=>({url:s.url,day:officialDays[i]})),changes:result.changed},null,2));
  if(!args.length||!result.changed.length)return;
  if(fs.readFileSync(file,"utf8")!==before)throw Error("Calendar changed during refresh");
  const temp=file+"."+process.pid+".tmp";
  try{
    fs.writeFileSync(temp,JSON.stringify(result.calendar,null,2)+"\n",{flag:"wx"});
    fs.renameSync(temp,file);
  }finally{
    fs.rmSync(temp,{force:true});
  }
}
if(require.main===module)main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={sources,sourceDate,readAuthority,updateCalendar};

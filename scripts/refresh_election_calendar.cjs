"use strict";
// Match only an unambiguous polling day on each named authority page.
const months={
  nl:"januari februari maart april mei juni juli augustus september oktober november december".split(" "),
  de:"januar februar märz april mai juni juli august september oktober november dezember".split(" "),
  en:"january february march april may june july august september october november december".split(" "),
  no:"januar februar mars april mai juni juli august september oktober november desember".split(" ")
};
const germanTable="https://www.bundeswahlleiterin.de/service/wahltermine.html";
const sources=[
  {prefix:"nl-provinciale-staten-",locale:"nl",url:"https://www.kiesraad.nl/verkiezingen/provinciale-staten",
   pattern:/volgende verkiezingen voor de Provinciale Staten zijn op (\d{1,2}) ([\p{L}]+) (\d{4})/giu},
  {prefix:"ch-nationalrat-",locale:"de",url:"https://www.bk.admin.ch/de/nationalratswahlen-2027",
   pattern:/Die Nationalratswahlen finden am (\d{1,2})\. ([\p{L}]+) (\d{4}) statt/giu},
  {prefix:"ee-riigikogu-",locale:"en",url:"https://www.valimised.ee/en/riigikogu-elections-2027",
   pattern:/The Riigikogu elections will take place on (\d{1,2}) ([\p{L}]+) (\d{4})/giu},
  {prefix:"au-nsw-",locale:"en",url:"https://elections.nsw.gov.au/elections/state-elections/2027-nsw-state-election",
   pattern:/\b\d{4} NSW State election Saturday, (\d{1,2}) ([\p{L}]+) (\d{4})/giu},
  {prefix:"ca-alberta-",locale:"en",monthFirst:true,url:"https://www.elections.ab.ca/elections/albertas-next-election/",
   pattern:/the next provincial general election is scheduled for ([\p{L}]+) (\d{1,2}), (\d{4})/giu},
  {prefix:"ca-manitoba-",locale:"en",monthFirst:true,url:"https://www.electionsmanitoba.ca/en/voting",
   pattern:/The next set date election will be ([\p{L}]+) (\d{1,2}), (\d{4})/giu},
  {prefix:"ca-pei-",locale:"en",monthFirst:true,url:"https://www.electionspei.ca/provincial-elections-by-elections",
   pattern:/The fixed date for the next Provincial General Election is [\p{L}]+, ([\p{L}]+) (\d{1,2}), (\d{4})/giu},
  {prefix:"no-",locale:"no",url:"https://www.valg.no/en/news/latest-news/valgdagen-blir-13.-september-2027",
   pattern:/Valgdagen blir (\d{1,2})\. ([\p{L}]+) (\d{4})/giu},
  {prefix:"fi-eduskunta-",numeric:true,url:"https://www.hel.fi/fi/paatoksenteko-ja-hallinto/osallistu-ja-vaikuta/vaalit-ja-aanestaminen",
   pattern:/Seuraavat eduskuntavaalit toimitetaan (?:[\p{L}]+ )?(\d{1,2})\.(\d{1,2})\.(\d{4})/giu},
  {prefix:"gb-wales-local-",locale:"en",url:"https://www.electoralcommission.org.uk/guidance-candidates-and-agents-local-government-elections-wales",
   pattern:/a specific timetable for the scheduled polls on (\d{1,2}) ([\p{L}]+) (\d{4})/giu},
  {prefix:"gb-london-gla-",locale:"en",url:"https://www.london.gov.uk/glro28-07-gla-elections-2028-decision-conduct-e-count-and-appointment-e-count-supplier",
   pattern:/The Mayor of London and London Assembly elections will take place on [\p{L}]+ (\d{1,2}) ([\p{L}]+) (\d{4})/giu},
  ...[["sh","Schleswig-Holstein","Landtagswahl"],["sl","Saarland","Landtagswahl"],
      ["nw","Nordrhein-Westfalen","Landtagswahl"],["hb","Bremen","Bürgerschaftswahl"],["ni","Niedersachsen","Landtagswahl"]]
    .map(([code,area,kind])=>({prefix:"de-"+code+"-",url:germanTable,area,kind}))
];

function plainText(html){
  return html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi," ")
    .replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/\s+/g," ");
}
function calendarDay(day,month,year,source){
  const value=year+"-"+String(month).padStart(2,"0")+"-"+day.padStart(2,"0");
  const parsed=new Date(value+"T00:00:00Z");
  if(!Number.isFinite(+parsed)||parsed.toISOString().slice(0,10)!==value)
    throw Error("Invalid election date: "+source.url);
  return value;
}
function tableDates(html,source){
  let year;
  const days=[];
  for(const [row] of html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)){
    const heading=/<th\b[^>]*\bscope=["']rowgroup["'][^>]*>\s*(\d{4})\s*<\/th>/i.exec(row);
    if(heading)year=heading[1];
    const cells=Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi),match=>plainText(match[1]).trim());
    if(!year||cells[1]!==source.area||cells[2]!==source.kind)continue;
    const date=/^(\d{1,2})\.(\d{1,2})\.$/.exec(cells[0]);
    if(date)days.push(calendarDay(date[1],date[2],year,source));
  }
  return days;
}
function sourceDate(html,source){
  if(source.area){
    const days=new Set(tableDates(html,source));
    if(days.size===1)return [...days][0];
    throw Error("Expected one official date: "+source.url+" ("+source.area+")");
  }
  const days=new Set();
  for(const match of plainText(html).matchAll(source.pattern)){
    const [,first,second,year]=match;
    const [day,month]=source.monthFirst?[second,first]:[first,second];
    const number=source.numeric?Number(month):months[source.locale].indexOf(month.toLowerCase())+1;
    days.add(calendarDay(day,number,year,source));
  }
  if(days.size!==1)throw Error("Expected one official date: "+source.url);
  return [...days][0];
}

async function readPage(source,fetcher){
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
  return html+decoder.decode();
}

async function readAuthority(source,fetcher){
  return sourceDate(await readPage(source,fetcher),source);
}
async function inspectAuthorities(fetcher,entries=sources){
  const pages=new Map();
  return Promise.all(entries.map(async source=>{
    if(!pages.has(source.url))pages.set(source.url,readPage(source,fetcher));
    try{return {prefix:source.prefix,url:source.url,day:sourceDate(await pages.get(source.url),source)}}
    catch(error){return {prefix:source.prefix,url:source.url,day:null,error:error.message}}
  }));
}

function updateCalendar(calendar,officialDays,checkedOn){
  if(checkedOn<calendar.checked_on)throw Error("Calendar check date would go backwards");
  const events=[...calendar.events],changed=[],verified=[];
  sources.forEach((source,index)=>{
    const day=officialDays[index];if(!day)return;
    const year=day.slice(0,4);
    const latest=events.filter(row=>row.id.startsWith(source.prefix)).sort((a,b)=>b.day.localeCompare(a.day))[0];
    if(!latest||latest.url!==source.url||year<latest.day.slice(0,4))throw Error("Source needs editorial review: "+source.url);
    const id=source.prefix+year,position=events.findIndex(row=>row.id===id);
    const previous=events[position];
    if(previous?.day===day&&previous.source_checked_on===checkedOn)return;
    const next={...latest,id,day,source_checked_on:checkedOn};
    if(position<0)events.push(next);
    else events[position]=next;
    if(previous?.day!==day)changed.push({id,previous:previous?.day??null,day});
    verified.push(id);
  });
  if(!verified.length)return {calendar,changed,verified};
  events.sort((a,b)=>a.day.localeCompare(b.day)||a.id.localeCompare(b.id));
  return {calendar:{...calendar,checked_on:checkedOn,events},changed,verified};
}

async function main(args){
  if(args.length>1||(args.length&&args[0]!=="--write"))throw Error("Usage: node scripts/refresh_election_calendar.cjs [--write]");
  const fs=require("node:fs"),path=require("node:path");
  const file=path.resolve(__dirname,"../data/elections/calendar.json");
  const before=fs.readFileSync(file,"utf8");
  const checked=await inspectAuthorities(fetch);
  const result=updateCalendar(JSON.parse(before),checked.map(row=>row.day),new Date().toISOString().slice(0,10));
  console.log(JSON.stringify({mode:args.length?"write":"check",checked,changes:result.changed,checked_ids:result.verified},null,2));
  if(checked.some(row=>row.error))process.exitCode=1;
  if(!args.length||!result.verified.length)return;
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
module.exports={sources,sourceDate,readAuthority,inspectAuthorities,updateCalendar};

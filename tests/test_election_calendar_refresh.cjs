"use strict";
const assert=require("node:assert/strict");
const {sources,sourceDate,updateCalendar,readAuthority,inspectAuthorities}=require("../scripts/refresh_election_calendar.cjs");
const data=require("../data/elections/calendar.json");
const nl="<p>De volgende verkiezingen voor de Provinciale Staten zijn op <b>17 maart 2027</b>.</p>";
const ch="<p>Die Nationalratswahlen finden am 24. Oktober 2027 statt.</p>";
assert.equal(sourceDate(nl,sources[0]),"2027-03-17");
assert.equal(sourceDate(ch,sources[1]),"2027-10-24");
assert.throws(()=>sourceDate(nl+nl.replace("17 maart","19 maart"),sources[0]),/Expected one official date/);
assert.throws(()=>sourceDate(nl.replace("17 maart","31 februari"),sources[0]),/Invalid election date/);
assert.throws(()=>sourceDate("<script>"+nl+"</script>",sources[0]),/Expected one official date/);
assert.deepEqual(updateCalendar(data,["2027-03-17","2027-10-24"],"2026-11-27").changed,[]);
const changed=updateCalendar(data,["2027-03-19","2031-10-26"],"2026-11-27");
assert.equal(changed.changed.length,2);
assert.equal(changed.calendar.events.find(x=>x.id==="nl-provinciale-staten-2027").day,"2027-03-19");
assert.equal(changed.calendar.events.find(x=>x.id==="ch-nationalrat-2027").day,"2027-10-24");
assert.equal(changed.calendar.events.find(x=>x.id==="ch-nationalrat-2031").day,"2031-10-26");
assert.throws(()=>updateCalendar(data,["2023-03-15","2027-10-24"],"2026-11-27"),/editorial review/);
const rule=prefix=>sources.find(source=>source.prefix===prefix);
assert.equal(sourceDate("<p>The next set date election will be October 5, 2027.</p>",rule("ca-manitoba-")),"2027-10-05");
assert.equal(sourceDate("<p>Seuraavat eduskuntavaalit toimitetaan huhtikuussa 18.4.2027.</p>",rule("fi-eduskunta-")),"2027-04-18");
assert.equal(sourceDate("<h1>Valgdagen blir 13. september 2027</h1>",rule("no-")),"2027-09-13");
const german=[
  '<tr><th scope="rowgroup">2027</th><td>18.04.&nbsp;</td><td>Schleswig-Holstein</td><td>Landtagswahl</td></tr>',
  '<tr><td>18.04.</td><td>Saarland</td><td>Landtagswahl</td></tr>',
  '<tr><th scope="rowgroup">2028</th><td>Frühjahr</td><td>Schleswig-Holstein</td><td>Kommunalwahl</td></tr>'
].join("");
assert.equal(sourceDate(german,rule("de-sh-")),"2027-04-18");
assert.equal(sourceDate(german,rule("de-sl-")),"2027-04-18");
assert.throws(()=>sourceDate(german,rule("de-nw-")),/Expected one official date/);
assert.throws(()=>sourceDate(german+german.replace("18.04.&nbsp;","19.04."),rule("de-sh-")),/Expected one official date/);
(async()=>{
  const bytes=new TextEncoder().encode(nl);
  const fetcher=async(url,options)=>{
    assert.equal(url,sources[0].url);
    assert.equal(options.redirect,"error");
    return {ok:true,headers:{get:()=>"text/html"},body:[bytes.slice(0,13),bytes.slice(13)]};
  };
  assert.equal(await readAuthority(sources[0],fetcher),"2027-03-17");
  await assert.rejects(readAuthority(sources[0],async()=>({ok:true,headers:{get:()=>"text/html"},body:[new Uint8Array(800000)]})),/too large/);
  let tableRequests=0;
  const checked=await inspectAuthorities(async url=>{
    if(url===sources[0].url)return fetcher(url,{redirect:"error"});
    tableRequests++;
    return {ok:true,headers:{get:()=>"text/html"},body:[new TextEncoder().encode(german)]};
  },[sources[0],rule("de-sh-"),rule("de-sl-"),rule("de-nw-")]);
  assert.equal(tableRequests,1);
  assert.deepEqual(checked.map(row=>row.day),["2027-03-17","2027-04-18","2027-04-18",null]);
  assert.match(checked[3].error,/Expected one official date/);
})().catch(error=>{console.error(error);process.exitCode=1;});

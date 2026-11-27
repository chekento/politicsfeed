"use strict";
const assert=require("node:assert/strict");
const {sources,sourceDate,updateCalendar,readAuthority}=require("../scripts/refresh_election_calendar.cjs");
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
(async()=>{
  const bytes=new TextEncoder().encode(nl);
  const fetcher=async(url,options)=>{
    assert.equal(url,sources[0].url);
    assert.equal(options.redirect,"error");
    return {ok:true,headers:{get:()=>"text/html"},body:[bytes.slice(0,13),bytes.slice(13)]};
  };
  assert.equal(await readAuthority(sources[0],fetcher),"2027-03-17");
  await assert.rejects(readAuthority(sources[0],async()=>({ok:true,headers:{get:()=>"text/html"},body:[new Uint8Array(800000)]})),/too large/);
})().catch(error=>{console.error(error);process.exitCode=1;});

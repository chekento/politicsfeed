"use strict";
const assert=require("node:assert/strict");
global.window={};
require("../youtube-shortcuts.js");
const S=window.PoliticsShortcuts;
const sample=S.defaults();
assert.equal(sample.length,3);
assert.deepEqual(sample.map(x=>x.exampleShare),[60,30,10]);
assert.equal(sample.reduce((n,x)=>n+x.exampleShare,0),100);
assert.deepEqual(sample.map(x=>x.scope),["Allgemein","Speziell","Sehr speziell"]);
assert(S.youtubeUrl(sample[0].query).startsWith("https://www.youtube.com/results?search_query="));
assert.equal(new URL(S.youtubeUrl("Politik & Wahlen")).searchParams.get("search_query"),"Politik & Wahlen");
assert(!S.youtubeUrl(" "));
assert.equal(S.normalize(null).length,3);
assert.equal(S.normalize([]).length,0,"Deliberate empty list must remain empty");
assert.equal(S.defaults()[0].label, "Politik-News aktuell","Defaults must not mutate");
const added=S.add(sample,"Meine Wahlrecherche","Landtagswahl Schleswig-Holstein Ergebnisse","custom-test-1");
assert(added.ok);
assert.equal(added.items.length,4);
assert.equal(added.items[3].scope,"Eigener Shortcut");
assert.equal(added.items[3].exampleShare,null);
assert(!S.add(added.items,"Doppelt","landtagswahl schleswig-holstein ergebnisse","custom-test-2").ok);
assert(!S.add(added.items,"","valid","custom-test-3").ok);
assert(!S.add(added.items,"abc","query","bad/id").ok);
const updated=S.update(added.items,"custom-test-1","Neuer Name","Europawahl Umfragen Deutschland");
assert(updated.ok);
assert.equal(updated.items[3].label,"Neuer Name");
assert.equal(updated.items[3].query,"Europawahl Umfragen Deutschland");
assert.equal(S.update(updated.items,"missing","label","query").ok,false);
const changedDefault=S.update(sample,"sample-general","Meine Politik","Politik Deutschland aktuell");
assert(changedDefault.ok);
assert.equal(changedDefault.items[0].exampleShare,null,"Changed samples cannot retain illustrative ratio");
assert.equal(S.normalize(changedDefault.items)[0].exampleShare,null);
const raised=S.move(added.items,"custom-test-1",-1);
assert.equal(raised[2].id,"custom-test-1");
assert.equal(S.move(raised,"custom-test-1",1)[3].id,"custom-test-1");
assert.equal(S.remove(raised,"custom-test-1").length,3);
assert.equal(S.remove(sample,"sample-general").length,2);
assert.equal(S.defaults().length,3,"Reset examples must be reconstructible");
let long=sample;
for(let n=0;n<21;n++){
  const result=S.add(long,"Shortcut "+n,"Suchbegriff-"+n+" politische Debatte","custom-"+n+"-id");
  assert(result.ok,"Adding item "+n);
  long=result.items;
}
assert.equal(long.length,S.MAX_ITEMS);
assert.equal(S.add(long,"Überlauf","Another valid query","custom-extra").ok,false);
const invalid=S.normalize([
 {id:"custom-good",label:"Gültig",query:"Bundestag Wahlen"},
 {id:"custom-bad",label:"Another",query:"bundestag wahlen"},
 {id:"invalid<>",label:"X",query:"other"}
]);
assert.equal(invalid.length,1,"Duplicates and malicious IDs must be rejected");
assert.equal(Object.hasOwn(sample[0],"url"),false,"Queries must not be pre-fetched or stored as external metadata");
console.log("YouTube shortcuts: 3 illustrative examples, user editing, move/delete, validation, reset, 24 limit and safe search URLs passed");

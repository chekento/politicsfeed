"use strict";
const assert=require("node:assert/strict");
const t=require("../translation.js");
const fs=require("node:fs");
const source=JSON.parse(fs.readFileSync(require.resolve("../locales/source.de.json"),"utf8")).strings;
const builtins=require("../ui-strings.js");
for(const [locale,strings] of Object.entries(builtins)){
  assert.deepEqual(Object.keys(strings).sort(),Object.keys(source).sort());
  for(const key of Object.keys(source))assert.equal(t.label(key,locale),strings[key]);
}
assert.equal(t.label("liveSuccess","en",{count:3,origin:"session",time:"12:00"}),"3 results · session · fetched 12:00");
assert.equal(t.countLabel("liveSuccess",1,"en",{origin:"session",time:"12:00"}),"1 result · session · fetched 12:00");
assert.equal(t.countLabel("liveSuccess",0,"es",{origin:"sesión",time:"12:00"}),"0 resultados · sesión · obtenidos 12:00");
assert.equal(t.label("liveResultHeading","es",{query:'$& <b>IA</b>',country:"España",period:"7d"}),'Resultados de «$& <b>IA</b>» · España · 7d');
assert.equal(t.normalizeLocale("en-US"),"en");
assert.equal(t.normalizeLocale("fr-CA"),"fr");
assert.equal(t.normalizeLocale("ar"),"de","Unsupported locale must never falsely promise translation");
assert.equal(t.label("governments","fr"),"Gouvernements");
assert.equal(t.label("news","es"),"Noticias");
assert.equal(t.label("dashboard","zz"),"Dashboard");
assert.equal(t.requestPolicy({userRequested:true,contentType:"app_ui",rights:"app_owned",targetLocale:"it"}),true);
assert.equal(t.requestPolicy({userRequested:true,contentType:"licensed_excerpt",rights:"licensed",targetLocale:"ja"}),true);
assert.equal(t.requestPolicy({userRequested:true,contentType:"permitted_full_text",rights:"explicit_permission",targetLocale:"fr"}),true);
assert.equal(t.requestPolicy({userRequested:true,contentType:"rss_headline",rights:"unreviewed",targetLocale:"fr"}),false);
assert.equal(t.requestPolicy({userRequested:true,contentType:"permitted_full_text",rights:"unknown",targetLocale:"fr"}),false);
assert.equal(t.requestPolicy({userRequested:false,contentType:"app_ui",rights:"app_owned",targetLocale:"fr"}),false);
console.log("Offline language labels and strict translation copyright/consent policy passed.");


// Published UI packs are same-origin, immutable offline files, not provider responses.
(async()=>{
  const response=body=>({ok:true,json:async()=>body});
  const manifest={schema:1,scope:"navigation_only",packs:[
    {locale:"it",name:"Italiano",path:"locales/it.json",reviewed:true},
    {locale:"ar",name:"العربية",path:"locales/ar.json",reviewed:true}
  ]};
  const fetched=[];
  assert.equal(await t.loadManifest(async path=>{fetched.push(path);return response(manifest)}),2);
  assert.deepEqual(fetched,["locales/manifest.json"]);
  assert.ok(t.localeOptions().some(x=>x.code==="ar"));
  assert.equal(t.normalizeLocale("it"),"it");
  assert.equal(t.label("news","it"),"Nachrichten","Fallback must remain visibly untranslated");
  const strings={
    dashboard:"Cruscotto",news:"Notizie",map:"Mappa",governments:"Governi",
    settings:"Impostazioni",parties:"Partiti",sources:"Fonti",elections:"Elezioni",
    search:"Politica, paesi, partiti e temi",locale:"Lingua",
    translateDisclaimer:"Traduzione solo con autorizzazione"
  };
  const itPack={schema:1,locale:"it",scope:"navigation_only",reviewed:true,direction:"ltr",strings};
  assert.equal(await t.loadLocale("it",async path=>{assert.equal(path,"locales/it.json");return response(itPack)}),true);
  assert.equal(t.label("news","it"),"Notizie");
  assert.equal(t.direction("it"),"ltr");
  const arStrings=Object.fromEntries(Object.keys(strings).map(key=>[key,"نص عربي"]));
  const arPack={...itPack,locale:"ar",direction:"rtl",strings:arStrings};
  assert.equal(await t.loadLocale("ar",async path=>{assert.equal(path,"locales/ar.json");return response(arPack)}),true);
  assert.equal(t.direction("ar"),"rtl");
  assert.equal(t.label("news","ar"),"نص عربي");
  // Even a manifest from the same origin must not smuggle a remote URL or path traversal.
  assert.equal(await t.loadManifest(async()=>response({
    schema:1,scope:"navigation_only",packs:[{locale:"pt",name:"Português",path:"https://example.com/x.json",reviewed:true}]
  })),0);
  // A provider response cannot be injected as an unreviewed UI locale.
  assert.equal(await t.loadManifest(async()=>response({
    schema:1,scope:"navigation_only",packs:[{locale:"pt",name:"Português",path:"locales/pt.json",reviewed:true}]
  })),1);
  assert.equal(await t.loadLocale("pt",async()=>response({...itPack,locale:"pt",reviewed:false})),false);
  assert.equal(t.label("news","pt"),"Nachrichten");
  assert.equal(t.canonicalCode("../private"),null);
  // Expanded packs cannot omit keys or change interpolation contracts.
  const full={schema:1,locale:"pt",scope:"app_ui_partial",reviewed:true,direction:"ltr",strings:{...source}};
  assert.equal(await t.loadLocale("pt",async()=>response({...full,strings:{...source,liveSuccess:"{wrong}"}})),false);
  assert.equal(await t.loadLocale("pt",async()=>response({...full,strings:{news:"Notícias"}})),false);
  assert.equal(await t.loadLocale("pt",async()=>response(full)),true);
  assert.equal(t.label("liveTerms","pt"),source.liveTerms);
  console.log("Reviewed offline locale manifests, RTL, fallbacks and fail-closed tests passed.");
})().catch(error=>{console.error(error);process.exitCode=1});


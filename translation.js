"use strict";
/* Offline-first app-owned UI localization. No browser API credentials.
   Local headline rendering is isolated in headlines.js. Generated packs require editorial review. */
(function(){
  const UI=typeof module!=="undefined"&&module.exports?require("./ui-strings.js"):window.PoliticsUIStrings;
  const navigationKeys="dashboard news map governments settings parties sources elections search locale translateDisclaimer".split(" ");
  const BUILTIN={de:"Deutsch",en:"English",fr:"Français",es:"Español"};
  const requiredKeys=Object.keys(UI.de);
  const catalog=new Map(); // Only explicitly reviewed, locally bundled packs.
  const loaded=new Map();
  const LANGUAGE_CODE=/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i;
  function canonicalCode(value){
    if(typeof value!=="string"||!LANGUAGE_CODE.test(value))return null;
    return value.toLowerCase();
  }
  function normalizeLocale(value){
    const code=canonicalCode(value);
    if(!code)return "de";
    if(Object.hasOwn(UI,code)||catalog.has(code))return code;
    const primary=code.split("-")[0];
    return Object.hasOwn(UI,primary)?primary:"de";
  }
  const tokens=value=>[...value.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(x=>x[1]).sort().join(",");
  function label(key,lang="de",values={}){
    const code=normalizeLocale(lang);
    const text=loaded.get(code)?.strings[key]||UI[code]?.[key]||UI.de[key]||key;
    return text.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,(whole,name)=>
      Object.hasOwn(values,name)?String(values[name]):whole);
  }
  function direction(lang="de"){
    const code=normalizeLocale(lang);
    return loaded.get(code)?.direction==="rtl"?"rtl":"ltr";
  }
  function countLabel(key,count,lang="de",values={}){
    const code=normalizeLocale(lang);
    const suffix=new Intl.PluralRules(code).select(count)==="one"?"One":"";
    return label(key+suffix,code,{...values,count:new Intl.NumberFormat(code).format(count)});
  }
  function localeOptions(){
    const names=new Map(Object.entries(BUILTIN));
    for(const [code,entry] of catalog)names.set(code,entry.name);
    return [...names.entries()].map(([code,name])=>({code,name}))
      .sort((a,b)=>a.name.localeCompare(b.name,"en"));
  }
  function validPack(pack,expected){
    if(!pack||pack.schema!==1||pack.reviewed!==true||!["navigation_only","app_ui_partial"].includes(pack.scope)||
       canonicalCode(pack.locale)!==expected||!["ltr","rtl"].includes(pack.direction)||
       !pack.strings||typeof pack.strings!=="object"||Array.isArray(pack.strings))return false;
    const keys=Object.keys(pack.strings);
    const expectedKeys=pack.scope==="navigation_only"?navigationKeys:requiredKeys;
    return keys.length===expectedKeys.length&&expectedKeys.every(key=>
      Object.hasOwn(pack.strings,key)&&typeof pack.strings[key]==="string"&&
      pack.strings[key].trim().length>0&&pack.strings[key].length<=1200&&
      tokens(pack.strings[key])===tokens(UI.de[key]));
  }
  async function loadManifest(fetcher){
    // A local static manifest lists only reviewed packs. Do not expose the
    // provider's much larger list as if the app were completely translated.
    if(typeof fetcher!=="function")return 0;
    try{
      const response=await fetcher("locales/manifest.json",{cache:"no-store"});
      if(!response.ok)return 0;
      const body=await response.json();
      if(body?.schema!==1||!["navigation_only","app_ui_partial"].includes(body.scope)||
         !Array.isArray(body.packs)||body.packs.length>300)return 0;
      const next=new Map();
      for(const pack of body.packs){
        const code=canonicalCode(pack?.locale);
        if(!code||Object.hasOwn(UI,code)||next.has(code)||pack?.reviewed!==true||
           typeof pack.name!=="string"||!pack.name.trim()||pack.name.length>80||
           pack.path!=="locales/"+code+".json")return 0;
        next.set(code,{name:pack.name,path:pack.path});
      }
      catalog.clear();loaded.clear();
      for(const [code,entry] of next)catalog.set(code,entry);
      return catalog.size;
    }catch{return 0}
  }
  async function loadLocale(lang,fetcher){
    const code=canonicalCode(lang);
    if(!code)return false;
    if(Object.hasOwn(UI,code))return true;
    if(loaded.has(code))return true;
    const entry=catalog.get(code);
    if(!entry||typeof fetcher!=="function")return false;
    try{
      const response=await fetcher(entry.path,{cache:"force-cache"});
      if(!response.ok)return false;
      const pack=await response.json();
      if(!validPack(pack,code))return false;
      loaded.set(code,{strings:Object.freeze({...pack.strings}),direction:pack.direction});
      return true;
    }catch{return false}
  }
  // This client-side predicate is not authorization for any third-party text:
  // a separately authenticated backend must verify publisher-specific rights.
  function requestPolicy({userRequested=false,contentType="",rights="",targetLocale=""}={}){
    const allowed=["app_ui","licensed_excerpt","permitted_full_text","official_open_text"];
    return Boolean(userRequested&&allowed.includes(contentType)&&
      ["licensed","public_domain","explicit_permission","app_owned"].includes(rights)&&
      canonicalCode(targetLocale));
  }
  const api=Object.freeze({
    SUPPORTED:Object.freeze(Object.keys(UI)),canonicalCode,normalizeLocale,label,
    direction,localeOptions,loadManifest,loadLocale,requestPolicy,countLabel
  });
  if(typeof window!=="undefined")window.PoliticsTranslation=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


"use strict";
/* Offline-first app-owned UI localization. NO browser Google credentials or live
   translation of third-party text. Generated packs require editorial review. */
(function(){
  const UI={
    de:{dashboard:"Dashboard",news:"Nachrichten",map:"Karte",governments:"Regierungen",settings:"Einstellungen",parties:"Parteien",sources:"Quellen",elections:"Wahlen",search:"Politik, Länder, Parteien und Themen",locale:"Sprache",translateDisclaimer:"Maschinelle Übersetzung nur nach Rechteprüfung"},
    en:{dashboard:"Dashboard",news:"Newsroom",map:"World Map",governments:"Governments",settings:"Settings",parties:"Parties",sources:"Sources",elections:"Elections",search:"Politics, countries, parties and topics",locale:"Language",translateDisclaimer:"Machine translation requires rights clearance"},
    fr:{dashboard:"Tableau de bord",news:"Actualités",map:"Carte",governments:"Gouvernements",settings:"Paramètres",parties:"Partis",sources:"Sources",elections:"Élections",search:"Politique, pays, partis et sujets",locale:"Langue",translateDisclaimer:"Traduction sous réserve des droits"},
    es:{dashboard:"Panel",news:"Noticias",map:"Mapa",governments:"Gobiernos",settings:"Ajustes",parties:"Partidos",sources:"Fuentes",elections:"Elecciones",search:"Política, países, partidos y temas",locale:"Idioma",translateDisclaimer:"La traducción requiere permiso"}
  };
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
  function label(key,lang="de"){
    const code=normalizeLocale(lang);
    return loaded.get(code)?.strings[key]||UI[code]?.[key]||UI.de[key]||key;
  }
  function direction(lang="de"){
    const code=normalizeLocale(lang);
    return loaded.get(code)?.direction==="rtl"?"rtl":"ltr";
  }
  function localeOptions(){
    const names=new Map(Object.entries(BUILTIN));
    for(const [code,entry] of catalog)names.set(code,entry.name);
    return [...names.entries()].map(([code,name])=>({code,name}))
      .sort((a,b)=>a.name.localeCompare(b.name,"en"));
  }
  function validPack(pack,expected){
    if(!pack||pack.schema!==1||pack.reviewed!==true||pack.scope!=="navigation_only"||
       canonicalCode(pack.locale)!==expected||!["ltr","rtl"].includes(pack.direction)||
       !pack.strings||typeof pack.strings!=="object"||Array.isArray(pack.strings))return false;
    const keys=Object.keys(pack.strings);
    return keys.length===requiredKeys.length&&requiredKeys.every(key=>
      Object.hasOwn(pack.strings,key)&&typeof pack.strings[key]==="string"&&
      pack.strings[key].trim().length>0&&pack.strings[key].length<=1200);
  }
  async function loadManifest(fetcher){
    // A local static manifest lists only reviewed packs. Do not expose the
    // provider's much larger list as if the app were completely translated.
    if(typeof fetcher!=="function")return 0;
    try{
      const response=await fetcher("locales/manifest.json",{cache:"no-store"});
      if(!response.ok)return 0;
      const body=await response.json();
      if(body?.schema!==1||body.scope!=="navigation_only"||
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
    direction,localeOptions,loadManifest,loadLocale,requestPolicy
  });
  if(typeof window!=="undefined")window.PoliticsTranslation=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

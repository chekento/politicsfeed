/* Local UI helpers; no telemetry and no GitHub credentials in the client. */
(function(root,factory){
  if(typeof module==="object"&&module.exports)module.exports=factory();
  else root.PoliticsReleaseDesk=factory();
})(globalThis, function(){
  "use strict";
  const releases="https://github.com/chekento/politicsfeed/releases";
  const githubApi="https://api.github.com/repos/chekento/politicsfeed/releases?per_page=30";
  const focus=Object.freeze(["DE","US","GB","AU","CA"]);
  const strings={
    de:["Systemsprache (automatisch)","Arbeitsansicht","Nur Meldungen","Analyse & Meldungen","Schnellaktionen","Original öffnen","Link kopieren","Nur diese Quelle","Merken","Gemerkt","Merkliste","Keine gemerkten Meldungen in dieser Sitzung.","Link kopiert","Link konnte nicht kopiert werden","App-Updates","Auf GitHub prüfen","GitHub-Releases öffnen","Update verfügbar: ","Keine neuere Lab-APK gefunden.","Keine passende APK nachweisbar. Prüfen Sie die Releases mit Ihrem GitHub-Zugang.","Karte: Meldungen der Auswahl","Quellen prüfen","Kein Datenserver verbunden. Die GitHub-Releases lassen sich direkt im Browser prüfen."],
    en:["System language (automatic)","Workspace","Headlines only","Analysis & headlines","Quick actions","Open original","Copy link","Only this source","Save","Saved","Reading list","No headlines saved in this session.","Link copied","Could not copy link","App updates","Check GitHub","Open GitHub releases","Update available: ","Up to date with the published release index.","No release index available. Check GitHub directly.","Map: headlines for selection","Check sources","No data server connected. Open GitHub releases to check manually."],
    fr:["Langue du système (automatique)","Espace de travail","Titres uniquement","Analyse et titres","Actions rapides","Ouvrir l’original","Copier le lien","Cette source uniquement","Enregistrer","Enregistré","Liste de lecture","Aucun titre enregistré pour cette session.","Lien copié","Impossible de copier le lien","Mises à jour","Vérifier GitHub","Ouvrir les versions GitHub","Mise à jour disponible : ","À jour selon l’index publié.","Index indisponible. Vérifiez directement sur GitHub.","Carte : titres pour la sélection","Voir les sources","Aucun serveur de données connecté. Ouvrez les versions GitHub."],
    es:["Idioma del sistema (automático)","Espacio de trabajo","Solo titulares","Análisis y titulares","Acciones rápidas","Abrir original","Copiar enlace","Solo esta fuente","Guardar","Guardado","Lista de lectura","No hay titulares guardados en esta sesión.","Enlace copiado","No se pudo copiar el enlace","Actualizaciones","Consultar GitHub","Abrir versiones de GitHub","Actualización disponible: ","Al día según el índice publicado.","Índice no disponible. Consulta GitHub directamente.","Mapa: titulares para la selección","Consultar fuentes","No hay servidor de datos conectado. Abre las versiones de GitHub."]
  };
  function text(key,locale){const language=String(locale||"").toLowerCase().split("-")[0];return (strings[language]||strings.en)[key];}
  function localePreferences(requested,supported){
    const allowed=new Set(supported.map(code=>code.toLowerCase())), order=[];
    for(const entry of requested){
      if(typeof entry!=="string"||!(/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(entry)))continue;
      let code=entry.toLowerCase();
      for(;;){
        if(allowed.has(code)&&!order.includes(code))order.push(code);
        const split=code.lastIndexOf("-");
        if(split<0)break;
        code=code.slice(0,split);
      }
    }
    return [...new Set([...order,"de"])];
  }
  function version(value){
    const hit=typeof value==="string"&&/^v?(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})(?:-(lab|alpha|beta|rc)(?:[.-](0|[1-9]\d{0,4}))?)?$/.exec(value);
    if(!hit)return null;
    return {parts:hit.slice(1,4).map(Number),channel:hit[4]||"stable",serial:Number(hit[5]||0)};
  }
  function compare(a,b){
    for(let i=0;i<3;i++){if(a.parts[i]!==b.parts[i])return Math.sign(a.parts[i]-b.parts[i]);}
    return Math.sign(a.serial-b.serial);
  }
  function releaseInfo(current, listing){
    const local=version(current);
    if(!local||!Array.isArray(listing)||listing.length>100)return {kind:"unavailable"};
    let best=null,tag=null,apk=null;
    for(const row of listing){
      if(!row||row.draft!==false||typeof row.prerelease!=="boolean"||!Number.isFinite(Date.parse(row.published_at||"")))continue;
      const remote=version(row.tag_name);
      if(!remote||remote.channel!==local.channel||row.prerelease!==(remote.channel!=="stable"))continue;
      if(Date.parse(row.published_at)>Date.now()+300000||!Array.isArray(row.assets))continue;
      const base="PoliticsFeed-"+row.tag_name.replace(/^v/,"");
      const match=suffix=>row.assets.find(a=>a?.name===base+suffix&&a.state==="uploaded"&&Number.isSafeInteger(a.size)&&a.size>0);
      const asset=match(".apk")||match("-debug.apk");
      if(asset&&(!best||compare(remote,best)>0)){best=remote;tag=row.tag_name;apk=asset;}
    }
    if(!best)return {kind:"unavailable"};
    const encoded=encodeURIComponent(tag);
    const digest=/^sha256:[a-f0-9]{64}$/.test(apk.digest)?apk.digest.slice(7):"";
    return {kind:compare(best,local)>0?"update":"current",tag,url:releases+"/tag/"+encoded,
      download:releases+"/download/"+encoded+"/"+encodeURIComponent(apk.name),size:apk.size,digest};
  }
  function compareLink(current,input){
    const value=typeof input==="string"?input.trim():"";
    const prefix=releases+"/tag/";
    const tag=value.startsWith(prefix)?value.slice(prefix.length):value;
    const local=version(current),remote=version(tag);
    if(!local||!remote||remote.channel!==local.channel)return {kind:"unavailable"};
    return {kind:compare(remote,local)>0?"update":"current",tag,url:prefix+encodeURIComponent(tag)};
  }
  async function check(current,request, urls){
    if(!version(current))return {kind:"unavailable"};
    for(const url of urls){
      try{
        const response=await request(url,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:AbortSignal.timeout(6000)});
        if(!response.ok)continue;
        const raw=await response.text();
        if(raw.length>900000)continue;
        const parsed=JSON.parse(raw);
        if(Array.isArray(parsed)&&url!==githubApi)continue;
        if(!Array.isArray(parsed)&&(parsed?.schema!==1||!Number.isFinite(Date.parse(parsed.generated_at||""))||
          Date.now()-Date.parse(parsed.generated_at)>86400000||Date.parse(parsed.generated_at)>Date.now()+300000))continue;
        const result=releaseInfo(current,Array.isArray(parsed)?parsed:parsed.releases);
        if(result.kind!=="unavailable")return result;
      }catch{ /* no misleading current-version claim during network or permission failure */ }
    }
    return {kind:"unavailable"};
  }
  function indexTargets({native=false,catalogEndpoint=null}={}){
    if(native)return catalogEndpoint?["live-catalog-data/app-releases.json",githubApi]:[githubApi];
    return ["data/app-releases.json",githubApi];
  }
  return {focus,releases,text,localePreferences,releaseInfo,compareLink,check,indexTargets};
});

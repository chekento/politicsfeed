"use strict";
/* Local, versioned preference files. Import never grants storage or device-location consent. */
(function(){
 const setup=typeof module!=="undefined"&&module.exports?require("./setup.js"):window.PoliticsSetup;
 const MAX_BYTES=65536,FORMAT='politicsfeed-settings';
 const text=v=>typeof v==='string'?v.trim():'';
 const list=(rows,limit=30)=>[...new Set((Array.isArray(rows)?rows:[]).filter(v=>typeof v==='string').map(v=>v.trim().slice(0,90)).filter(Boolean))].slice(0,limit);
 function normalize(p,ctx){
  if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Ungültige Einstellungen.');
  const iso=ctx.countries||[],countries=iso.includes(p.country)?p.country:'ALL';
  const region=(ctx.regions||[]).find(n=>n.country===countries&&n.feed_region===p.region);
  const ranking=ctx.ranking.preferences({mode:p.priorityMode,topics:p.priorityTopics,keywords:p.priorityKeywords,weights:p.priorityWeights});
  const filters=ctx.filters.normalize(p.newsFilters||{},ctx.feeds||[],ctx.topics||[]);
  const city=ctx.location.cleanCity(p.location?.city||'');
  return {country:countries,region:region?.feed_region||'DE',theme:['light','dark','system'].includes(p.theme)?p.theme:'dark',reduceMotion:p.reduceMotion===true,
   sourceType:['all','official','media'].includes(p.sourceType)?p.sourceType:'all',
   disabledSources:list(p.disabledSources,1000).filter(id=>(ctx.feeds||[]).includes(id)),watch:list(p.watch),countryWatch:list(p.countryWatch,195).filter(c=>iso.includes(c)),
   newsBriefing:p.newsBriefing!==false,priorityMode:ranking.mode,priorityTopics:ranking.topics,priorityKeywords:ranking.keywords,priorityWeights:ranking.weights,priorityCountry:iso.includes(p.priorityCountry)?p.priorityCountry:'ALL',
   youtubeShortcuts:ctx.shortcuts.normalize(p.youtubeShortcuts),newsDensity:ctx.densities.includes(p.newsDensity)?p.newsDensity:'research',
   setupComplete:p.setupComplete===true,dashboardLayout:setup.dashboardLayout(p.dashboardLayout),newsFilters:filters,location:{country:countries,city,method:countries!=='ALL'||city?'manual':'none'},
   userSources:ctx.sources.normalize(p.userSources),locale:ctx.translation.normalizeLocale(p.locale)};
 }
 function encode(p,ctx){const raw=JSON.stringify({format:FORMAT,schema:1,preferences:normalize(p,ctx)},null,2);if(new TextEncoder().encode(raw).length>MAX_BYTES)throw Error('Die Einstellungen überschreiten die maximale Dateigröße von 64 KB.');return raw}
 function decode(raw,ctx){
  if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_BYTES)throw Error('Die Einstellungsdatei darf höchstens 64 KB groß sein.');
  let data;try{data=JSON.parse(raw)}catch{throw Error('Die Datei enthält kein gültiges JSON.')}
  if(data?.format!==FORMAT||data.schema!==1)throw Error('Keine unterstützte PoliticsFeed-Einstellungsdatei.');
  return normalize(data.preferences,ctx);
 }
 const api=Object.freeze({FORMAT,MAX_BYTES,normalize,encode,decode});if(typeof window!=='undefined')window.PoliticsProfiles=api;if(typeof module!=='undefined')module.exports=api;
})();


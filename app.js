"use strict";
/* PoliticsFeed v0.1.15-alpha: no telemetry, remote scripts, AI output or direct publisher fetches. */
const ISO = "AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW".split(" ");
const REGIONS = []; // Populated only from validated administrative records during boot.
const STATES = ["Baden-Württemberg","Bayern","Berlin","Brandenburg","Bremen","Hamburg","Hessen","Mecklenburg-Vorpommern","Niedersachsen","Nordrhein-Westfalen","Rheinland-Pfalz","Saarland","Sachsen","Sachsen-Anhalt","Schleswig-Holstein","Thüringen"];
const OFFICIAL = [
  {title:"Bundeswahlleiterin – Wahlergebnisse und Open Data",url:"https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/opendata.html",desc:"Amtliche Bundestagswahldaten, CSV/XML, Status und Datenstände"},
  {title:"Deutscher Bundestag – parlamentarische Nachrichten",url:"https://www.bundestag.de/services/rss/",desc:"Direkte RSS-Quellen aus dem Parlament"}
];
const COUNTRY_NAMES = new Map();
const releaseDesk=window.PoliticsReleaseDesk;
const deskText=key=>releaseDesk.text(key,state.locale);
const sessionReading=new Map();
function uiLocale(){return window.PoliticsTranslation?.normalizeLocale(state.locale)||"de"}
function L(key,values={}){return window.PoliticsTranslation.label(key,state.locale,values)}
function LC(key,count,values={}){return window.PoliticsTranslation.countLabel(key,count,state.locale,values)}
function topicName(topic){const key={election:"topicElections",parliament:"topicLaw",economy:"topicEconomy",foreign:"topicForeign",climate:"topicClimate",local:"topicLocal"}[topic.id];return key?L(key):topic.name}
function flag(code){return /^[A-Z]{2}$/.test(code)?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):"🌐"}
function countryName(code){try{const locale=uiLocale();if(!COUNTRY_NAMES.has(locale))COUNTRY_NAMES.set(locale,new Intl.DisplayNames([locale],{type:"region"}));return COUNTRY_NAMES.get(locale).of(code)||code}catch{return code}}
let news={schema:1,status:"not_yet_fetched",articles:[],sources:[],errors:[],last_success_at:null,checked_at:null};
let catalog={sources:[]};
let localNewsEdition={catalog,snapshot:news},liveNewsEdition=null;
let partyRegistry={parties:[]};
let partyHistoryDirectory=null;
let mediaSearch={terms:[],time_scopes:[]};
let wikipediaLinks={direct_article_links:[]};
let wikiLinkHealth={checks:[],checked_at:null};
let sourceHistory={days:{},source_state:{},updated_at:null};
let newsHistory={days:{},updated_at:null,first_observed_date:null};
let partyCoverage={countries_in_scope:195,countries_with_candidate_entries:0,candidate_party_entries:0,reviewed_party_entries:0,country_rows:[]};
let partyRegisters={registries:[]};
let partyRegistrationDirectory=null;
let districtLayer=null;
let regionalMapMode="districts",focusRegionalMap=false;
let regionRegistry={nodes:[],issues:[]};
let legislatureDirectory=null;
let governmentRegistry={entities:[],loaded:false,issues:[]};
let governmentEvents={events:[],loaded:false,issues:[]};
let cabinetDirectory=null;
let cabinetHistory=null;
let coalitionDirectory=null;
let electionRegistry={data:null,valid:false,issues:[]};
let internationalElections=new Map();
let electionCalendar={checkedOn:null,events:[]};
const electionSelection={country:"ALL",state:"DE",constituency:"",search:"",vote:"second",compare:true,metric:"leader"};
const state={...Brief.restore({}),atlasQuery:Brief.defaults(),newsBriefing:true,autoNewsRefresh:false,view:"dashboard",country:"ALL",region:"DE",land:"",locationCity:"",locationMethod:"none",userSources:[],locale:"de",search:"",newsParty:"",sourceType:"all",disabledSources:new Set(),watch:[],countryWatch:[],persist:false,worldSearch:"",partySearch:"",partyCountry:"ALL",partyFocus:null,priorityMode:"latest",
 priorityTopics:[],priorityKeywords:[],priorityCountry:"ALL",
 priorityWeights:{freshness:4,breadth:2,official:1,topics:4,locality:2},
 priorityOpen:false,partySubtab:"catalog",partyEvidenceKind:"all",partyReview:"all",partyResearchId:null,youtubeShortcuts:window.PoliticsShortcuts?.defaults()||[],youtubeChannels:[],shortcutEditing:null,
 newsDensity:"research",newsVisibleCount:null,setupComplete:false,setupStep:0,setupDraft:null,governmentCountry:"ALL",cabinetSearch:"",dashboardLayout:window.PoliticsSetup.dashboardLayout(),
 newsPeriod:"any",newsDateFrom:"",newsDateTo:"",newsFeed:"ALL",newsTopic:"ALL",newsFreshness:"all",newsFiltersOpen:false,sourceToolsOpen:false,sourceRegistryStatus:"all",sourceRegistrySearch:"",sourceRegistryCountry:"ALL",sourceRegistrySort:"name",governmentSearch:"",governmentSort:"country",sourceChartPeriod:7};
const view=document.getElementById("view");
const nav=document.getElementById("nav");
const sync=document.getElementById("sync");
let catalogNeedsRender=false;
const liveCatalog=window.PoliticsLiveCatalogClient.create({
  countries:ISO,
  apply:applyLiveCatalog,
  onChange:paintLiveCatalog,
  isEditing:()=>Boolean(document.querySelector("dialog[open]")||document.activeElement?.matches("input,select,textarea,[contenteditable]"))
});
function enabledCountryFeeds(country){return catalog.sources.filter(s=>s.enabled&&s.country===country)}
const sourceHealth=()=>({active:catalog.sources.filter(s=>s.enabled).length,ok:news.sources.filter(s=>s.state==="ok").length,failed:news.sources.filter(s=>["failed","blocked","rate_limited","invalid"].includes(s.state)).length,retried:news.sources.filter(s=>s.attempts===2).length});
const storageKey="politicsfeed-v0.1-local-settings";
try{
  const prior=JSON.parse(localStorage.getItem(storageKey)||"null");
  if(prior && prior.consent===true){
    state.persist=true;Object.assign(state,Brief.restore(prior));
    if(location.hostname!=="appassets.androidplatform.net")state.autoNewsRefresh=prior.autoNewsRefresh===true;
    if(ISO.includes(prior.country)||prior.country==="ALL")state.country=prior.country;
    if(typeof prior.region==="string"&&/^[A-Z0-9_-]{2,30}$/.test(prior.region))state.region=prior.region;
    if(STATES.includes(prior.land))state.land=prior.land;
    if(window.PoliticsLocation){
      const saved=window.PoliticsLocation.normalize(prior.location||{},ISO);
      state.locationCity=saved.city;state.locationMethod=saved.method;
    }
    if(window.PoliticsUserSources)state.userSources=window.PoliticsUserSources.normalize(prior.userSources);
    if(window.PoliticsTranslation){state.preferredLocale=prior.localeMode==="auto"?null:window.PoliticsTranslation.canonicalCode(prior.locale);state.locale=state.preferredLocale||"de";}
    if(["all","official","media"].includes(prior.sourceType))state.sourceType=prior.sourceType;
    if(Array.isArray(prior.disabledSources))state.disabledSources=new Set(prior.disabledSources.filter(x=>typeof x==="string"));
    if(Array.isArray(prior.watch))state.watch=prior.watch.filter(x=>typeof x==="string").slice(0,30);
    if(Array.isArray(prior.countryWatch))state.countryWatch=prior.countryWatch.filter(x=>ISO.includes(x)).slice(0,195);
    if(window.PoliticsRanking){
      const prefs=window.PoliticsRanking.preferences({
        mode:prior.priorityMode,topics:prior.priorityTopics,keywords:prior.priorityKeywords,
        weights:prior.priorityWeights
      });
      state.priorityMode=prefs.mode;state.newsBriefing=prior.newsBriefing!==false;
      state.priorityTopics=prefs.topics;
      state.priorityKeywords=prefs.keywords;
      state.priorityWeights=prefs.weights;
    }
    if(prior.priorityCountry==="ALL"||ISO.includes(prior.priorityCountry))state.priorityCountry=prior.priorityCountry;
    if(["light","dark","system"].includes(prior.theme))state.theme=prior.theme;
    state.reduceMotion=prior.reduceMotion===true;
    state.youtubeChannels=PoliticsVideo.normalizePins(prior.youtubeChannels);
    if(Array.isArray(prior.youtubeShortcuts)&&window.PoliticsShortcuts)
      state.youtubeShortcuts=window.PoliticsShortcuts.normalize(prior.youtubeShortcuts);
    if(window.PoliticsSetup?.DENSITIES.includes(prior.newsDensity))state.newsDensity=prior.newsDensity;
    if(prior.setupComplete===true)state.setupComplete=true;
    state.dashboardLayout=window.PoliticsSetup.dashboardLayout(prior.dashboardLayout);
    if(window.PoliticsNewsFilters){
      const newsFilters=window.PoliticsNewsFilters.normalize(prior.newsFilters||{},[],(window.PoliticsRanking?.TOPICS||[]).map(t=>t.id));
      state.newsPeriod=newsFilters.period;state.newsFreshness=newsFilters.freshness;state.newsTopic=newsFilters.topic;
      // The specific feed is validated against the downloaded source catalogue during boot().
      if(typeof prior.newsFilters?.source==="string"&&/^[a-z0-9._-]{2,90}$/.test(prior.newsFilters.source))
        state.newsFeed=prior.newsFilters.source;
    }
  }
}catch{ /* corrupt preferences are ignored */ }
function preferenceSnapshot(){return {consent:true,...Brief.restore(state),theme:state.theme||"dark",reduceMotion:Boolean(state.reduceMotion),country:state.country,region:state.region,land:state.land,sourceType:state.sourceType,disabledSources:[...state.disabledSources],watch:state.watch,countryWatch:state.countryWatch,newsBriefing:state.newsBriefing,priorityMode:state.priorityMode,priorityTopics:state.priorityTopics,priorityKeywords:state.priorityKeywords,priorityWeights:state.priorityWeights,priorityCountry:state.priorityCountry,youtubeShortcuts:state.youtubeShortcuts,youtubeChannels:state.youtubeChannels,newsDensity:state.newsDensity,setupComplete:state.setupComplete,dashboardLayout:state.dashboardLayout,newsFilters:{source:state.newsFeed,period:state.newsPeriod,topic:state.newsTopic,freshness:state.newsFreshness},location:{country:state.country,city:state.locationCity,method:state.locationMethod},userSources:state.userSources,locale:state.locale,localeMode:state.preferredLocale?"manual":"auto",autoNewsRefresh:state.autoNewsRefresh}}
function persist(){
  if(!state.persist)return;
  try{localStorage.setItem(storageKey,JSON.stringify(preferenceSnapshot()))}catch{}
}
function profileContext(){return {countries:ISO,regions:regionRegistry.nodes,feeds:catalog.sources.map(s=>s.id),topics:(window.PoliticsRanking.TOPICS||[]).map(t=>t.id),densities:window.PoliticsSetup.DENSITIES,
 ranking:window.PoliticsRanking,filters:window.PoliticsNewsFilters,location:window.PoliticsLocation,sources:window.PoliticsUserSources,translation:window.PoliticsTranslation,shortcuts:window.PoliticsShortcuts}}
async function applyProfile(p,{isCurrent=()=>true}={}){
 if(!(await window.PoliticsTranslation.loadLocale(p.locale,fetch)))return false;
 if(!isCurrent())return false;
 const storageConsent=state.persist;
 Object.assign(state,{country:p.country,region:p.region,theme:p.theme,reduceMotion:p.reduceMotion,sourceType:p.sourceType,disabledSources:new Set(p.disabledSources),watch:p.watch,countryWatch:p.countryWatch,
 newsBriefing:p.newsBriefing!==false,priorityMode:p.priorityMode,priorityTopics:p.priorityTopics,priorityKeywords:p.priorityKeywords,priorityWeights:p.priorityWeights,priorityCountry:p.priorityCountry,youtubeShortcuts:p.youtubeShortcuts,
 newsDensity:p.newsDensity,setupComplete:p.setupComplete,dashboardLayout:p.dashboardLayout,newsPeriod:p.newsFilters.period,newsDateFrom:"",newsDateTo:"",newsFeed:p.newsFilters.source,newsTopic:p.newsFilters.topic,newsFreshness:p.newsFilters.freshness,
 locationCity:p.location.city,locationMethod:p.location.method,userSources:p.userSources,locale:p.locale,preferredLocale:p.locale,partyEvidenceKind:"all",partyReview:"all",partyCountry:"ALL",governmentCountry:"ALL",cabinetSearch:"",search:"",newsParty:"",land:"",setupDraft:null,setupStep:0,newsVisibleCount:null,persist:storageConsent});
 state.autoNewsRefresh=false; // Imported profiles never authorize automated network requests.
 window.PoliticsFeedSubscriptions.setStorage(false);window.PoliticsFeedSubscriptions.setStorage(state.persist);window.PoliticsFeedImport.clear();
 state.land=regionLand(state.region);
 persist();render();return true;
}
function confirmPreferenceImport(p){
 const opener=document.activeElement;
 const dialog=E("dialog","confirm-source profile-confirm");dialog.setAttribute("aria-labelledby","profile-confirm-title");
 const title=E("h2","","Einstellungen übernehmen?");title.id="profile-confirm-title";
 const actions=E("div","confirm-buttons");
 const feedback=E("p","note profile-import-status");feedback.setAttribute("role","status");
 const accept=B("Datei übernehmen",async()=>{accept.disabled=true;feedback.textContent="";try{if(await applyProfile(p,{isCurrent:()=>dialog.open}))dialog.close();else if(dialog.open)feedback.textContent=L("languageUnavailable")}catch{if(dialog.open)feedback.textContent=L("importFailed")}finally{accept.disabled=false}},"btn primary");
 actions.append(B("Abbrechen",()=>dialog.close(),"btn outline"),accept);
 dialog.append(title,info("Ersetzt Themen, Filter, Merklisten und persönliche Quellen durch die Datei. "+p.userSources.length+" Quellen · "+p.youtubeShortcuts.length+" YouTube-Shortcuts · Fokus: "+(p.country==="ALL"?L("worldwide"):countryName(p.country))+"."),info("Lokale Speicher-Einwilligung wird nicht aus der Datei übernommen. "+(state.persist?"Ihre bestehende Einwilligung gilt auf diesem Gerät weiter.":"Die Auswahl bleibt nur für diese Sitzung.")),actions);
 dialog.append(feedback);
 dialog.addEventListener("close",()=>{dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true});else focusViewHeading()},{once:true});document.body.append(dialog);dialog.showModal();actions.firstChild.focus();
}
function profileTransfer(){
 const panel=E("section","panel profile-transfer");panel.append(headline("Import / Export"),info("Einstellungen, Filter, persönliche Quellen und Shortcuts lokal als JSON sichern oder übernehmen. Die Datei enthält Ihre gewählten Interessen; teilen Sie sie bewusst."));
 const tools=E("div","profile-transfer-actions"),feedback=E("p","note profile-feedback");feedback.setAttribute("role","status");
 const input=E("input","profile-file");input.type="file";input.accept="application/json,.json";input.setAttribute("aria-label","Einstellungsdatei auswählen");
 input.addEventListener("change",async()=>{const file=input.files?.[0];if(!file)return;feedback.textContent="";try{if(file.size>window.PoliticsProfiles.MAX_BYTES)throw Error("Die Datei darf höchstens 64 KB groß sein.");const profile=window.PoliticsProfiles.decode(await file.text(),profileContext());confirmPreferenceImport(profile)}catch(err){feedback.textContent=err.message}finally{input.value=""}});
 const backup=B("Exportieren …",()=>{try{
  const json=window.PoliticsProfiles.encode(preferenceSnapshot(),profileContext());
  const url=URL.createObjectURL(new Blob([json],{type:"application/json"})),link=E("a");link.href=url;link.download="PoliticsFeed-Einstellungen.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  feedback.textContent="Export angefordert. Die Speicher-Einwilligung und GPS-Koordinaten gehören nicht zur Datei.";
 }catch(err){feedback.textContent=err.message}},"btn outline");
 let exportControl=backup;
 if(location.hostname==="appassets.androidplatform.net"){
  try{exportControl=E("a","btn outline","Exportieren …");exportControl.href="settings-export?payload="+encodeURIComponent(window.PoliticsProfiles.encode(preferenceSnapshot(),profileContext()))}catch(err){exportControl=backup;backup.disabled=true;feedback.textContent=err.message}
 }
 tools.append(B("Importieren …",()=>input.click(),"btn outline"),exportControl);panel.append(tools,input,feedback);return panel;
}
function E(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e}
function append(p,...kids){for(const k of kids){if(k)p.append(k)}return p}
function A(text,url,cls="external"){
  const a=E("a",cls,text);
  try{const parsed=new URL(url);if(parsed.protocol==="https:"||parsed.protocol==="http:"&&parsed.hostname==="localhost")a.href=parsed.href;else a.removeAttribute("href")}catch{}
  a.target="_blank";a.rel="noopener noreferrer";return a;
}
function B(label,action,cls="btn"){const b=E("button",cls,label);b.type="button";b.addEventListener("click",action);return b}
function regionLand(feed){return state.country==="DE"?window.PoliticsRegions.chain(regionRegistry.nodes,window.PoliticsRegions.byFeed(regionRegistry.nodes,feed)?.id).find(n=>n.level==="state")?.name||"":""}
function applyRegion(node){
  state.region=node.feed_region;state.land=regionLand(node.feed_region);
  state.locationCity=node.level==="municipality"?node.name:"";state.locationMethod="manual";state.newsVisibleCount=null;persist();render();
}
function regionPicker(feed,onChange,context,expanded=false){
  const api=window.PoliticsRegions,nodes=regionRegistry.nodes,current=api.byFeed(nodes,feed)||api.byId(nodes,"DE");
  const box=E("details","region-picker");box.dataset.regionContext=context;box.open=expanded;
  box.append(E("summary","",context==="hyperlocal"&&current?.level!=="country"?L("regionChoose"):L("regionChoose")+": "+(current?.name||"Deutschland")));
  const body=E("div","region-picker-body");box.append(body);
  if(!current){body.append(info(L("regionUnavailable")));return box}
  const path=api.chain(nodes,current.id),selected=level=>path.find(n=>n.level===level);
  const choose=(node,focus)=>{onChange(node);requestAnimationFrame(()=>{
    const root=[...document.querySelectorAll('.region-picker')].find(el=>el.dataset.regionContext===context);
    if(root){root.open=true;(root.querySelector('[data-level="'+focus+'"]')||root.querySelector('summary'))?.focus()}
  })};
  const fields=E("div","region-picker-fields");body.append(fields);
  for(const [level,parent,key] of [["state",api.byId(nodes,"DE"),"regionState"],["district",selected("state"),"regionDistrict"],["municipality",selected("district"),"regionMunicipality"]]){
    if(!parent)continue;
    const label=E("label","setup-field"),select=E("select","field");select.dataset.level=level;select.setAttribute("aria-label",L(key));
    label.append(E("span","",L(key)),select);select.append(new Option(L("regionWhole",{name:parent.name}),parent.feed_region));
    for(const node of api.children(nodes,parent.id).sort((a,b)=>a.name.localeCompare(b.name,uiLocale())))select.append(new Option(node.name,node.feed_region));
    select.value=selected(level)?.feed_region||parent.feed_region;
    select.addEventListener("change",()=>choose(api.byFeed(nodes,select.value),level==="state"?"district":"municipality"));fields.append(label);
  }
  const label=E("label","setup-field"),search=E("input","field");search.type="search";search.maxLength=100;search.setAttribute("aria-label",L("regionSearch"));search.placeholder=L("regionSearchHint");
  label.append(E("span","",L("regionSearch")),search);body.append(label);
  const status=E("p","note",L("regionSearchHint")),results=E("div","region-results");status.setAttribute("role","status");status.setAttribute("aria-live","polite");body.append(status,results);
  let timer;
  search.addEventListener("input",()=>{clearTimeout(timer);results.replaceChildren();status.textContent=L("regionSearchHint");timer=setTimeout(()=>{
    if(!box.isConnected)return;
    results.replaceChildren();const query=search.value.trim();
    if(query.length<3){status.textContent=L("regionSearchHint");return}
    const found=api.search(nodes,query,20);status.textContent=L(found.total?"regionSearchCount":"regionNoResults",{shown:found.items.length,total:found.total});
    for(const node of found.items){const path=api.chain(nodes,node.id).slice(1).map(p=>p.name).join(" › ");results.append(B(path+" · "+node.official_code,()=>choose(node,"municipality"),"btn outline region-result"))}
  },120)});
  const date=regionRegistry.provenance?.dataset_date||current.territorial_date||current.checked_on;
  body.append(info(L("regionEdition",{date})),info(L("regionCoverageNote")),A(L("regionOfficialSource"),current.source_url));
  return box;
}
function info(text){return E("p","note",text)}
function hero(kicker,title,description){const out=E("section","hero");if(kicker)out.append(E("div","eyebrow",kicker));out.append(E("h1","title",title),E("p","lead",description));return out}
function requestDeviceCountry(target=state){
  const status=view.querySelector(".location-feedback");
  if(!navigator.geolocation){if(status)status.textContent="Standortzugriff auf diesem Gerät nicht verfügbar. Bitte Land manuell auswählen.";return}
  if(status)status.textContent="Warte auf ausdrückliche Standortfreigabe des Browsers/Android-Systems …";
  // This call ONLY follows a user's click. Coordinates remain volatile, are never saved or sent.
  navigator.geolocation.getCurrentPosition(async pos=>{
    try{
      const world=await window.PoliticsMaps.worldData();
      const code=window.PoliticsLocation.countryFromCoordinates(pos.coords.latitude,pos.coords.longitude,world,ISO);
      if(!code){if(status)status.textContent="Ihr Land ist in dieser vereinfachten Karte nicht eindeutig bestimmbar. Bitte manuell wählen.";return}
      target.country=code;target.region="DE";target.city="";
      if(target===state){state.locationCity="";state.locationMethod="device";persist()}
      else target.locationMethod="device";
      render();
    }catch(err){if(status)status.textContent="Lokale Länderzuordnung fehlgeschlagen. Bitte Land manuell auswählen."}
  },error=>{
    if(status)status.textContent=(error.code===1?"Standortzugriff abgelehnt":"Standort nicht verfügbar")+
      ". Die App bleibt weltweit nutzbar; wählen Sie Ihr Land manuell.";
  },{enableHighAccuracy:false,timeout:12000,maximumAge:300000});
}
function locationPanel(){
  const panel=E("section","location-card");
  append(panel,E("span","eyebrow","STANDORT · FREIWILLIG · LOKAL"),
    E("h2","","Ihre Region bestimmen"),
    info("Kein vorausgewählter Wohnort. Sie können weltweit starten, ein Land und eine Stadt manuell eingeben oder einmalig nach Freigabe Ihr Land auf diesem Gerät erkennen lassen. Der Standort wird nicht an einen Geocoding-Dienst übertragen."));
  const form=E("form","location-form");
  const select=E("select","field");
  select.setAttribute("aria-label","Standort-Land manuell auswählen");
  select.append(new Option("Weltweit / kein Standort","ALL"));
  for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))
    select.append(new Option(countryName(code),code));
  select.value=state.country;
  const city=E("input","field");city.type="text";city.maxLength=80;
  city.placeholder="Ort / Stadt (optional; manuell)";
  city.setAttribute("aria-label","Ort oder Stadt manuell eingeben");city.value=state.locationCity;
  const save=E("button","btn primary","Region übernehmen");save.type="submit";
  form.addEventListener("submit",ev=>{
    ev.preventDefault();state.country=select.value;state.region="DE";state.land="";state.locationCity=window.PoliticsLocation.cleanCity(city.value);
    state.locationMethod="manual";persist();render();
  });
  append(form,select,city,save);panel.append(form);
  if(state.country==="DE")panel.append(regionPicker(state.region,applyRegion,"location",true));
  panel.append(B("Land einmalig per Standortfreigabe bestimmen",()=>requestDeviceCountry(),"btn outline location-detect"));
  const feedback=E("p","note location-feedback",state.locationMethod==="none"?"Weltweit ist der neutrale Startzustand.":state.locationMethod==="manual"?
    "Manueller Fokus: "+(state.country==="ALL"?L("worldwide"):countryName(state.country))+
      (state.locationCity?" · "+state.locationCity:"")+". Stadtnamen sind noch keine bestätigte kommunale Nachrichten-Zuordnung.":
    "Land durch einmalige Gerätefreigabe bestimmt: "+countryName(state.country)+". Es wurden keine GPS-Koordinaten gespeichert.");
  panel.append(feedback);
  return panel;
}
function headline(title,small){const h=E("div","heading");append(h,E("h2","",title),E("span","note",small||""));return h}
function stat(label,value,sub){const c=E("div","stat");append(c,E("div","label",label),E("div","num",value),E("div","micro",sub));return c}
function card(title,description,tag){const c=E("article","card");if(tag)c.append(E("span","badge",tag));append(c,E("h3","",title),E("p","",description));return c}
function newsTime(article,formatter=time){
  return article.source_id==="de-aw-votes"&&article.published_at?new Date(article.published_at).toLocaleDateString(uiLocale(),{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):formatter(article.published_at);
}
function time(value){if(!value)return L("unknownTime");const d=new Date(value);return Number.isNaN(d.getTime())?L("unknownTime"):d.toLocaleString(uiLocale(),{dateStyle:"short",timeStyle:"short"})}
function badge(text,type="muted"){return E("span","badge "+type,text)}
function searchUrl(terms){return "https://duckduckgo.com/?q="+encodeURIComponent(terms)}
function createResearch(terms){
  const c=E("div","panel");append(c,E("h3","","Live-Recherche via Suchbegriffe"),info("Recherche öffnet eine externe Suchmaschine erst nach Klick. Es werden keine Suchergebnisse im Hintergrund abgerufen oder als geprüfte Nachrichten dargestellt."));
  const form=E("form","inline-form");const input=E("input","field");input.type="search";input.value=terms||"";input.placeholder="z. B. Wahlrecht, Landtag, Haushalt";input.setAttribute("aria-label","Recherchebegriff");
  const b=E("button","btn primary","Externe Suche öffnen");b.type="submit";
  form.addEventListener("submit",event=>{event.preventDefault();const q=input.value.trim();if(q)window.open(searchUrl(q),"_blank","noopener,noreferrer")});
  append(form,input,b);c.append(form);
  return c;
}
function sectionCards(data){
  const grid=E("div","cards");for(const x of data){const c=card(x.title,x.desc,x.tag);if(x.url)c.append(A("Offizielle Seite öffnen ↗",x.url));grid.append(c)}return grid;
}
function changeView(name,international=false){
  state.newsInternational=name==="news" && international===true;
  if(name!=="news")window.PoliticsLiveResearch?.cancel();
  state.view=name;
  if(location.hash!=="#"+name)history.pushState({view:name},"","#"+name);
  for(const b of nav.querySelectorAll("button[data-view]"))b.classList.toggle("active",b.dataset.view===(name==="chronicle"?"governments":name));
  document.getElementById("crumb").textContent=name.toUpperCase();
  document.querySelector(".sidebar").classList.remove("open");
  document.getElementById("menu").setAttribute("aria-expanded","false");
  render();
  window.scrollTo({top:0,behavior:"instant"});
  focusViewHeading();
}
function focusViewHeading(){const heading=view.querySelector('.hero h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}}
window.addEventListener("popstate",()=>{const name=location.hash.slice(1);state.view=["dashboard","news","world","germany","elections","governments","chronicle","parties","sources","settings"].includes(name)?name:"dashboard";render();window.scrollTo(0,0);focusViewHeading()});
nav.addEventListener("click",event=>{const b=event.target.closest("button[data-view]");if(b)changeView(b.dataset.view)});
document.getElementById("menu").addEventListener("click",window.PoliticsUX.menu);
document.querySelector(".brand").addEventListener("click",event=>{event.preventDefault();changeView("dashboard")});
document.getElementById("global-search-trigger").addEventListener("click",window.PoliticsUX.search);
function civicImage(code){
  const key=["DE","FR","GB","US","JP","CH"].includes(code)?code.toLowerCase():"world";
  return "assets/header-"+key+(["de","world"].includes(key)?".webp":".svg");
}
function updateCivicHeader(){
  const code=state.country;
  const illustrated=["DE","FR","GB","US","JP","CH"].includes(code)?code.toLowerCase():"world";
  const img=document.getElementById("civic-art");
  if(img && img.getAttribute("src")!==civicImage(code))img.src=civicImage(code);
  const header=document.querySelector(".topbar");
  if(header)header.dataset.civicCountry=illustrated.toUpperCase();
  const label=document.getElementById("civic-country-label");
  if(label)label.textContent=illustrated==="world"?
    (code==="ALL"?"Globaler Fokus · KI-generierte Illustration":countryName(code)+" · globale KI-Illustration"):
    countryName(code)+" · "+(code==="DE"?"KI-generierte Architekturillustration":"Architekturillustration")+", keine amtliche Fotografie";
  document.documentElement.lang=window.PoliticsTranslation?.normalizeLocale(state.locale)||"de";
  document.documentElement.dir=window.PoliticsTranslation?.direction(state.locale)||"ltr";
  const translations={dashboard:"dashboard",news:"news",world:"map",governments:"governments",settings:"settings",parties:"parties",sources:"sources",elections:"elections"};
  for(const [key,token] of Object.entries(translations)){
    const button=nav.querySelector('button[data-view="'+key+'"]');
    if(button){const symbol=button.querySelector("span");button.lastChild.textContent=" "+(window.PoliticsTranslation?.label(token,state.locale)||button.lastChild.textContent.trim())}
  }
  const search=document.getElementById("global-search-label");
  if(search)search.textContent=window.PoliticsTranslation?.label("search",state.locale)||L("search");
  for(const [selector,key,attr] of [[".skip","skipContent"],[".sidebar","mainNavigation","aria-label"],["#menu","openMenu","aria-label"],["#global-search-trigger","openNewsSearch","aria-label"],["#section-nav","sections","aria-label"],["#profile-settings","openSettings","aria-label"]]){
    const node=document.querySelector(selector);if(node){if(attr)node.setAttribute(attr,L(key));else node.textContent=L(key)}
  }
}
let renderNewsCache=null;
let renderSourceIndex=null;
let partyMatcherRegistry=null,partyMatcher=null;
let partyPageKey="",partyVisibleCount=60;
function getPartyMatcher(){
  if(partyMatcherRegistry!==partyRegistry.parties){partyMatcherRegistry=partyRegistry.parties;partyMatcher=window.PoliticsParties?.createMatcher(partyRegistry.parties)}
  return partyMatcher;
}
function newsSourcePool(){return [...catalog.sources,...(window.PoliticsFeedImport?.sources()||[])]}
function newsArticlePool(){
  const rows=[...news.articles,...(window.PoliticsFeedImport?.articles()||[])];
  return HeadlineReader.filter(rows);
}
function allowedSource(sourceId){const s=renderSourceIndex?.get(sourceId)||newsSourcePool().find(s=>s.id===sourceId);return Boolean(s&&s.enabled&&!state.disabledSources.has(sourceId)&&(state.sourceType==="all"||s.type===state.sourceType))}
function visibleNews(){
  if(renderNewsCache)return renderNewsCache;
  const q=state.search.toLocaleLowerCase("de");
  const searchMatches=window.PoliticsNewsFilters?.compileSearch(state.search);
  const selectedPartyCountry=state.newsParty?partyRegistry.parties.find(p=>p.id===state.newsParty)?.country:undefined;
  const placeMention=window.PoliticsDE.mentionMatcher(regionRegistry.nodes,window.PoliticsDE.current());
  const base=newsArticlePool().filter(a=>{
    if(!allowedSource(a.source_id))return false;
    if(state.politicalOnly&&!window.PoliticsNewsFilters.political(a))return false;
    if(state.country!=="ALL" && a.country!==state.country)return false;
    if(state.country==="DE" && state.region!=="DE" && a.region!==state.region && !placeMention(a))return false;
    if(state.newsParty&&!getPartyMatcher()?.find(a.title,{limit:200,country:selectedPartyCountry}).some(p=>p.id===state.newsParty))return false;
    return searchMatches?searchMatches(a):!q||(a.title||"").toLocaleLowerCase("de").includes(q)||(a.source_name||"").toLocaleLowerCase("de").includes(q)
  });
  if(!window.PoliticsNewsFilters)return renderNewsCache=base;
  return renderNewsCache=window.PoliticsNewsFilters.filter(base,{
    filters:{source:state.newsFeed,period:state.newsPeriod,topic:state.newsTopic,freshness:state.newsFreshness,from:state.newsDateFrom,to:state.newsDateTo},
    nowMs:Date.now(),topicFn:article=>window.PoliticsCharts?.matchedTopics(article)||[]
  });
}
function rankedNews(items){
  if(!window.PoliticsRanking)return items.map(article=>({article,score:null,reasons:[]}));
  const ranked=window.PoliticsRanking.rank(items,{
    mode:state.priorityMode,topics:state.priorityTopics,
    keywords:state.priorityKeywords,weights:state.priorityWeights,
    focusCountries:state.priorityCountry==="ALL"?[]:[state.priorityCountry],
    checkedAt:news.checked_at,sources:newsSourcePool(),
    topicFn:article=>window.PoliticsCharts?.matchedTopics(article)||[]
  });
  return HeadlineReader.prefer(state.newsBriefing&&state.priorityMode==="latest"&&!state.search&&state.newsFeed==="ALL"
    ?window.PoliticsNewsFilters.briefing(ranked,news.checked_at):ranked);
}
function priorityControls(){
  const wrap=E("div","priority-container");
  const preview=E("div","priority-header");
  const sort=E("select","field priority-mode");
  sort.setAttribute("aria-label","Priorität und Sortierung der Nachrichten");
  const words=window.PoliticsUX.tr;
  sort.append(new Option(words("overview"),"briefing"),new Option(words("newest"),"latest"),
    new Option(words("general"),"general"),new Option(words("personal"),"personal"));
  sort.value=state.priorityMode==="latest"&&state.newsBriefing?"briefing":state.priorityMode;
  sort.addEventListener("change",()=>{
    state.newsBriefing=sort.value==="briefing";state.priorityMode=state.newsBriefing?"latest":sort.value;persist();render();
  });
  const disclosure=B("Prioritäten einstellen",()=>{
    state.priorityOpen=!state.priorityOpen;
    persist();render();
  },"btn priority-edit");
  disclosure.setAttribute("aria-expanded",String(state.priorityOpen));
  append(preview,E("span","priority-header-label","Sortierung"),sort,disclosure);
  wrap.append(preview);
  const panel=E("section","priority-settings");
  panel.hidden=!state.priorityOpen;
  panel.setAttribute("aria-label","Prioritätensortierung konfigurieren");
  const desc=E("p","priority-explanation",
    "Neueste: Veröffentlichungszeit. Allgemein: Aktualität, Themenvielfalt über verschiedene Publisher und amtlicher Quellentyp. Meine Priorität: ausschließlich Ihre ausdrücklich gewählten Themen, Begriffe und Länder plus einstellbare Gewichte. Keine KI-Meinungsanalyse, keine politische Vorhersage und kein Wahrheitsranking.");
  append(panel,E("h3","","Was soll in Ihrem Newsfeed oben stehen?"),desc);
  const draft={
    topics:[...state.priorityTopics],
    keywords:[...state.priorityKeywords],
    country:state.priorityCountry,
    weights:{...state.priorityWeights}
  };
  const grid=E("div","priority-settings-grid");
  const weights=E("div","priority-weights");
  append(weights,E("h4","","Prioritätsgewichte · 0–5"));
  for(const [key,label,explanation] of [
    ["freshness","Aktualität","Neue Veröffentlichungszeiten bevorzugen"],
    ["breadth","Publisher-Vielfalt","Mehrere unabhängige Publisher behandeln ein Thema"],
    ["official","Amtliche Originalquellen","Quellentyp, keine Aussage über Wahrheit"],
    ["topics","Meine Themen","Eigene Themen und exakte Suchbegriffe höher anzeigen"],
    ["locality","Mein Land","Selbst gewähltes Land bevorzugen"]
  ]){
    const labelElement=E("label","priority-weight");
    const row=E("span","priority-weight-row");
    const value=E("output","priority-weight-value",draft.weights[key]);
    append(row,E("strong","",label),value);
    const slider=E("input");slider.type="range";slider.min="0";slider.max="5";slider.step="1";
    slider.value=String(draft.weights[key]);
    slider.setAttribute("aria-label",label+" priorisieren");
    slider.addEventListener("input",()=>{draft.weights[key]=Number(slider.value);value.textContent=slider.value});
    append(labelElement,row,slider,E("small","",explanation));weights.append(labelElement);
  }
  const picks=E("div","priority-picks");
  picks.append(E("h4","","Themen selbst auswählen"));
  const chips=E("div","priority-topics");
  for(const topic of window.PoliticsRanking?.TOPICS||[]){
    const label=E("label","priority-topic");const check=E("input");check.type="checkbox";
    check.checked=draft.topics.includes(topic.id);
    check.addEventListener("change",()=>{
      draft.topics=check.checked?[...new Set([...draft.topics,topic.id])]:
        draft.topics.filter(x=>x!==topic.id);
    });
    append(label,check,E("span","",topic.name));chips.append(label);
  }
  picks.append(chips);
  const keywords=E("label","priority-keywords");
  append(keywords,E("span","priority-label","Eigene Schlagwörter (maximal 8, durch Komma getrennt)"));
  const termInput=E("textarea","field");termInput.rows=2;termInput.maxLength=420;
  termInput.value=draft.keywords.join(", ");
  termInput.placeholder="z. B. Kreistag, Pflege, Energieversorgung";
  termInput.setAttribute("aria-label","Eigene Nachrichten-Prioritätsschlagwörter");
  keywords.append(termInput);picks.append(keywords);
  const countryLabel=E("label","priority-keywords");
  append(countryLabel,E("span","priority-label","Mein bevorzugtes Land"));
  const country=E("select","field");country.setAttribute("aria-label","Priorisiertes Land");
  country.append(new Option("Keines / neutral","ALL"));
  for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))
    country.append(new Option(countryName(code),code));
  country.value=draft.country;countryLabel.append(country);picks.append(countryLabel);
  append(grid,weights,picks);panel.append(grid);
  const actions=E("div","priority-actions");
  actions.append(B("Auswahl anwenden",()=>{
    const valid=window.PoliticsRanking.preferences({
      mode:state.priorityMode,weights:draft.weights,topics:draft.topics,
      keywords:termInput.value
    });
    state.priorityWeights=valid.weights;state.priorityTopics=valid.topics;
    state.priorityKeywords=valid.keywords;state.priorityCountry=country.value;
    state.priorityMode="personal";state.priorityOpen=true;
    persist();render();
  },"btn primary"));
  actions.append(B("Prioritäten zurücksetzen",()=>{
    state.newsBriefing=true;state.priorityMode="latest";state.priorityTopics=[];state.priorityKeywords=[];
    state.priorityCountry="ALL";state.priorityWeights={...window.PoliticsRanking.BASE};
    state.priorityOpen=false;persist();render();
  },"btn outline"));
  panel.append(actions);
  panel.append(E("p","priority-privacy","Persönliche Interessen werden nur bei aktiver Zustimmung unter Einstellungen dauerhaft lokal gespeichert. Es werden weder Klickverläufe analysiert noch persönliche politische Präferenzen an einen Server übermittelt. Jede Nachricht bleibt erreichbar; Priorität verändert nur ihre Reihenfolge."));
  wrap.append(panel);
  return wrap;
}

function prioritizedTopicOverview(){
  const card=E("section","topic-overview");
  const mode=state.priorityMode==="latest"?"Neueste Themen zuerst":state.priorityMode==="general"?
    "Allgemein priorisierte Themen":"Meine priorisierten Themen";
  append(card,E("div","eyebrow","TOPIC PULSE · NACHRICHTEN, KEINE EREIGNISSE"),
    E("h2","","Themen auf einen Blick"),
    E("p","topic-overview-description",mode+" – basierend auf den im aktuellen Filter sichtbaren, frischen RSS-Überschriften. Mehrfachzuordnung von Titeln zu Themen ist möglich."));
  const ranked=rankedNews(visibleNews().filter(a=>!a.stale));
  const digest=window.PoliticsRanking?.topicDigest(ranked,a=>window.PoliticsCharts?.matchedTopics(a)||[])||[];
  if(!digest.length){
    card.append(E("p","note","Keine regelbasierten Themen-Stichworttreffer in den aktuell sichtbaren Nachrichten. Das bedeutet nicht, dass zu diesen Themen keine Politik stattfindet."));
    return card;
  }
  const grid=E("div","topic-overview-grid");
  for(const topic of digest.slice(0,6)){
    const item=E("article","topic-overview-item");
    append(item,E("div","topic-overview-name",topic.name),
      E("strong","topic-overview-count",topic.title_count+" Titel"));
    if(topic.leading_score!==null)item.append(E("span","topic-overview-score","Erster Treffer: "+topic.leading_score+" relative Punkte"));
    else item.append(E("span","topic-overview-score","Nach Veröffentlichungsdatum"));
    item.append(HeadlineReader.link(topic.leading_article,"topic-overview-link"));
    item.append(E("span","topic-overview-date",newsTime(topic.leading_article)));
    grid.append(item);
  }
  card.append(grid);
  card.append(E("p","topic-overview-note","Die Reihenfolge folgt dem gewählten Sortiermodus; die Anzahl zählt RSS-Titel, keine bestätigten unabhängigen Ereignisse und keine politische Popularität."));
  return card;
}

function topStats(){
  const wrap=E("div","stats");
  const success=new Set(news.sources.filter(s=>s.state==="ok").map(s=>s.id)).size;
  append(wrap,stat("Länder im Katalog",ISO.length,"Nicht automatisch 195 Quellengebiete"),stat("Frische Titel",news.articles.filter(a=>!a.stale).length,"Davon veraltete "+news.articles.filter(a=>a.stale).length),stat("Erreichbare Feeds",success+"/"+catalog.sources.filter(s=>s.enabled).length,"Fehler "+sourceHealth().failed+" · 2. Versuch "+sourceHealth().retried),stat("Stand der Daten",news.checked_at?time(news.checked_at):"–",news.status==="partial"?"Teilabruf · Quellenstatus prüfen":news.status));
  return wrap;
}
function filters(){
  const bar=E("div","toolbar");
  const c=E("select","field");c.setAttribute("aria-label",L("chooseCountry"));c.append(new Option(L("allCountries"),"ALL"));
  for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))c.append(new Option(countryName(code),code));
  c.value=state.country;c.addEventListener("change",()=>{if(state.country!==c.value){state.region="DE";state.land=""}state.country=c.value;persist();render()});
  const t=E("select","field");t.setAttribute("aria-label",L("sourceType"));t.append(new Option(L("allSourceTypes"),"all"),new Option(L("officialSources"),"official"),new Option(L("mediaSources"),"media"));t.value=state.sourceType;t.addEventListener("change",()=>{state.sourceType=t.value;persist();render()});
  const form=E("form","inline-form");const search=E("input","search-field");search.id="news-search";search.placeholder=L("searchPlaceholder");search.value=state.search;search.type="search";search.setAttribute("aria-label",L("feedSearch"));
  search.maxLength=500;search.setAttribute("aria-describedby","news-search-help");
  form.addEventListener("submit",ev=>{ev.preventDefault();state.search=search.value.trim();state.newsVisibleCount=null;render()});
  const searchButton=E("button","btn",L("searchAction"));searchButton.type="submit";
  append(form,search,searchButton);
  if(state.search)form.append(B(L("clearSearch"),()=>{state.search="";state.newsVisibleCount=null;render();view.querySelector('#news-search')?.focus()},"btn outline"));
  const advanced=newsFilterControls(),choices=E("div","pf-choices");
  choices.append(c,t);advanced.querySelector("summary").after(choices);
  advanced.append(priorityControls());
  advanced.querySelector("summary").textContent=window.DeskUI.t("filters");
  bar.append(form);
  if(state.country==="DE")bar.append(regionPicker(state.region,applyRegion,"filters"));
  const suite=E("div","filter-suite");
  suite.append(bar);
  const selected=activeNewsFilters();if(selected.length)suite.append(newsFilterChips(selected));
  if(state.search){
    const status=E("div","news-search-status");status.setAttribute("role","status");
    status.append(info(LC("searchResultStatus",visibleNews().length,{query:state.search,time:news.checked_at?time(news.checked_at):L("unknownSnapshot")})));
    status.append(A(L("webResearch"),searchUrl(state.search),"btn outline"));
    status.append(B(L("prepareLive"),()=>window.PoliticsLiveResearch?.prepare(state.search,state.country),"btn outline"));
    status.append(info(L("localSearchNote")));
    suite.append(status);
  }
  suite.append(advanced);return suite;
}

function activeNewsFilters(){
 const entries=[];
 const add=(id,label,clear)=>entries.push({id,label,clear});
 if(state.country!=="ALL")add("country",countryName(state.country),()=>{state.country="ALL";state.region="DE";state.land="";state.locationCity="";state.locationMethod="none"});
 if(state.country==="DE"&&state.region!=="DE")add("region",regionRegistry.nodes.find(n=>n.feed_region===state.region)?.name||state.region,()=>{state.region="DE";state.land=""});
 if(state.politicalOnly)add("politicalOnly",window.DeskUI.t("politics"),()=>{state.politicalOnly=false});
 if(state.search)add("search",state.search,()=>{state.search=""});
 if(state.newsParty){const party=partyRegistry.parties.find(p=>p.id===state.newsParty);add("party",L("parties")+": "+(party?.short_name||party?.official_name||state.newsParty),()=>{state.newsParty=""})}
 if(state.sourceType!=="all")add("type",L(state.sourceType==="official"?"officialSources":"mediaSources"),()=>{state.sourceType="all"});
 if(state.newsFeed!=="ALL")add("feed",newsSourcePool().find(s=>s.id===state.newsFeed)?.name||state.newsFeed,()=>{state.newsFeed="ALL"});
 if(state.newsPeriod!=="any")add("period",L({"24h":"last24h","7d":"last7d","30d":"last30d"}[state.newsPeriod]),()=>{state.newsPeriod="any"});
 if(state.newsDateFrom||state.newsDateTo)add("date-range",
   L("newsDateActive",{from:state.newsDateFrom||"–",to:state.newsDateTo||"–"}),
   ()=>{state.newsDateFrom="";state.newsDateTo=""});
 if(state.newsTopic!=="ALL")add("topic",topicName(window.PoliticsRanking.TOPICS.find(t=>t.id===state.newsTopic)||{id:state.newsTopic,name:state.newsTopic}),()=>{state.newsTopic="ALL"});
 if(state.newsFreshness!=="all")add("freshness",L(state.newsFreshness==="fresh"?"freshOnly":"cachedOnly"),()=>{state.newsFreshness="all"});
 if(state.disabledSources.size)add("disabled",L("hiddenSources",{count:state.disabledSources.size}),()=>state.disabledSources.clear());
 return entries;
}
function resetNewsFilters(){
 for(const entry of activeNewsFilters())entry.clear();
 state.newsVisibleCount=null;persist();render();view.querySelector('#news-search')?.focus({preventScroll:true});
}
function newsFilterChips(entries){
 const panel=E("section","active-news-filters");panel.setAttribute("aria-label",L("activeFilters"));
 const title=E("div","active-filter-heading");title.append(E("strong","",L("activeFilters")),E("span","muted",LC("filteredResult",visibleNews().length)));
 const chips=E("div","active-filter-chips");
 for(const entry of entries){const b=B(entry.label+" ×",()=>{entry.clear();state.newsVisibleCount=null;persist();render();view.querySelector('#news-search')?.focus({preventScroll:true})},"filter-chip");b.dataset.filter=entry.id;b.setAttribute("aria-label",L("removeFilter",{filter:entry.label}));chips.append(b)}
 panel.append(title,chips,B(L("resetNewsSelection"),resetNewsFilters,"btn outline reset-news-selection"));return panel;
}

function newsFilterControls(){
  const section=E("details","news-filter-panel");
  section.open=state.newsFiltersOpen;
  section.addEventListener("toggle",()=>{if(section.isConnected)state.newsFiltersOpen=section.open});
  section.append(E("summary","news-filter-summary",L("advancedSearch")));
  const help=E("p","muted",L("searchHelp"));help.id="news-search-help";section.append(help);
  const layout=E("div","news-filter-grid");
  const fields=[
    [L("publicationPeriod"),"news-period",state.newsPeriod,[["any",L("anyPublication")],["24h",L("last24h")],["7d",L("last7d")],["30d",L("last30d")]],value=>{state.newsPeriod=value}],
    [L("sourceFeed"),"news-feed",state.newsFeed,[["ALL",L("allFeeds")],...newsSourcePool().filter(s=>s.enabled).map(s=>[s.id,s.name+(s.imported?" · "+L(s.fetched?"feedFetched":"feedImported"):"")])],value=>{state.newsFeed=value}],
    [L("headlineTopic"),"news-topic",state.newsTopic,[["ALL",L("allTopics")],...(window.PoliticsRanking?.TOPICS||[]).map(t=>[t.id,topicName(t)])],value=>{state.newsTopic=value}],
    [L("newsStatus"),"news-freshness",state.newsFreshness,[["all",L("freshAndCached")],["fresh",L("freshOnly")],["stale",L("cachedOnly")]],value=>{state.newsFreshness=value}]
  ];
  for(const [name,cls,value,opts,change] of fields){
    const label=E("label","news-filter-field");label.append(E("span","",name));
    const select=E("select","field "+cls);
    select.setAttribute("aria-label",name);
    for(const [id,text] of opts)select.append(new Option(text,id));
    select.value=value;
    select.addEventListener("change",()=>{change(select.value);state.newsVisibleCount=null;state.newsFiltersOpen=true;persist();render()});
    label.append(select);layout.append(label);
  }
  for(const [key,label,cls] of [
    ["newsDateFrom",L("newsDateFrom"),"news-date-from"],
    ["newsDateTo",L("newsDateTo"),"news-date-to"]
  ]){
    const field=E("label","news-filter-field"),input=E("input","field "+cls);
    input.type="date";input.value=state[key];input.setAttribute("aria-describedby","news-date-help");
    input.addEventListener("change",()=>{
      state[key]=input.value;state.newsVisibleCount=null;state.newsFiltersOpen=true;render();
      view.querySelector("."+cls)?.focus({preventScroll:true});
    });
    field.append(E("span","",label),input);layout.append(field);
  }
  section.append(layout);
  const helpDate=E("p","muted",L("newsDateNote"));helpDate.id="news-date-help";section.append(helpDate);
  if(!window.PoliticsNewsFilters.dateRange(state.newsDateFrom,state.newsDateTo)){
    const error=E("p","warning",L("newsDateInvalid"));error.setAttribute("role","alert");section.append(error);
  }
  const bottom=E("div","news-filter-bottom");
  bottom.append(info(L("rssFilterNote")));
  if(location.hostname!=="appassets.androidplatform.net")
    bottom.append(B(L("checkRss"),()=>refreshNewsSnapshot(),"btn outline"));
  bottom.append(B(L("resetExtraFilters"),()=>{
    state.newsPeriod="any";state.newsDateFrom="";state.newsDateTo="";state.newsFeed="ALL";state.newsTopic="ALL";state.newsFreshness="all";state.newsVisibleCount=null;
    state.newsFiltersOpen=true;persist();render();
  },"btn outline"));
  section.append(bottom);return section;
}
function catalogSource(article){
  return renderSourceIndex?.get(article.source_id)||catalog.sources.find(s=>s.id===article.source_id);
}
function articlePublisher(article,source=catalogSource(article)){
  if(!source?.attribution_name)return article.source_name;
  const year=typeof article.published_at==="string"?article.published_at.match(/^\d{4}/)?.[0]:null;
  return "Source: "+source.attribution_name+(year?" "+year:"");
}
function articleItem(a,priorityInfo=null){
  const box=E("article","item");box.dataset.sourceId=a.source_id;
  const origin=E("div","news-origin-art");origin.setAttribute("aria-hidden","true");
  const image=E("img");image.alt="";image.loading="lazy";
  image.src=civicImage(a.country);image.decoding="async";image.width=144;image.height=112;
  origin.append(image,E("span","news-origin-code",a.country==="GLOBAL"?"🌐":flag(a.country)+" "+a.country));
  origin.title=window.DeskUI.t("source");
  const body=E("div","news-item-body");const topline=E("div","pill-row");
  if(a.imported)topline.append(badge(L(a.fetched?"feedFetched":"feedImported"),"feed-import-badge"));
  append(topline,badge(a.imported?L("feedOwnType"):DeSources.category(catalogSource(a))||window.DeskUI.t(a.source_id.startsWith("parl-de-")?"papers":a.type==="official"?"official":"media"),a.type==="official"?"":"muted"),badge(window.DeskUI.t("source")+" · "+(a.region==="GLOBAL"?"International":a.region==="SH"?"Schleswig-Holstein":a.country==="DE"&&a.region!=="DE"?(regionRegistry.nodes.find(n=>n.level==="state"&&n.feed_region===a.region)?.name||a.region):countryName(a.country))));if(a.stale)topline.append(badge(window.DeskUI.t("cache"),"warn"));
  if(window.PoliticsParties&&partyRegistry.parties.length){
    const mentions=getPartyMatcher().find(a.title,{limit:2});
    for(const m of mentions)topline.append(badge(window.DeskUI.t("parties")+" · "+m.name.slice(0,36),"muted"));
  }
  if(state.view==="news"&&state.country==="DE"&&state.region!=="DE"&&a.region!==state.region){
    topline.prepend(badge(window.DeskUI.t("mentions"),"de-mention"));
  }
  const source=catalogSource(a);
  const title=E("h3");title.append(HeadlineReader.link(a,""));const meta=E("div","meta");append(meta,E("span","",articlePublisher(a,source)),E("span","","·"),E("span","",newsTime(a)));
  if(source?.attribution_name&&source.licence_url)meta.append(A(L("sourceUsageTerms"),source.licence_url));
  if(a.imported&&a.imported_at)meta.append(E("span","",L("feedLoadedAt",{time:time(a.imported_at)})));
  append(body,topline,title,meta);
  const topics=window.PoliticsCharts?.matchedTopics(a)||[];
  if(topics.length){const tags=E("div","news-item-topics");for(const id of topics.slice(0,2))tags.append(E("span","",topicName(window.PoliticsRanking?.TOPICS.find(t=>t.id===id)||{id,name:id})));body.append(tags)}
  if(priorityInfo&&priorityInfo.score!==null){
    const details=E("details","priority-why");
    details.append(E("summary","",window.DeskUI.t("priority")+" · "+priorityInfo.score));
    if(priorityInfo.reasons.length){
      const list=E("ul","priority-reason-list");
      for(const reason of priorityInfo.reasons){
        const li=E("li","",reason.factor+" (+"+reason.points.toFixed(1)+"): "+reason.detail);
        list.append(li);
      }details.append(list);
    }else details.append(E("p","note","Keine besonderen Signale innerhalb der aktuellen Auswahl. Reihenfolge nach Datum."));
    body.append(details);
  }
  append(box,origin,body,articleDeskActions(a));window.Press.articleRow(a,box);
  box.dataset.sourceKind=a.type;
  window.PoliticsRefresh?.badge(a,title);
  return box;
}
function articleDeskActions(a){return window.DeskUI.tools(a)}
function paintReadingList(panel){
  if(!panel)return;
  const list=E("ol","pf-reading-entries");
  for(const [id,entry] of sessionReading){
    const row=E("li"),remove=B("×",()=>{
      sessionReading.delete(id);window.DeskUI.syncMarks(id);paintReadingList(panel);
      panel.querySelector("summary").focus({preventScroll:true});
    },"pf-tool");
    remove.setAttribute("aria-label",window.DeskUI.t("remove")+" · "+entry.title);
    row.append(E("small","",entry.source),HeadlineReader.link(entry),remove);list.append(row);
  }
  panel.hidden=!sessionReading.size;
  panel.replaceChildren(E("summary","",deskText(10)+" ("+sessionReading.size+")"),sessionReading.size?list:info(deskText(11)));
}
function newsroomDesk(){
  const panel=E("section","pf-news-desk");
  panel.setAttribute("aria-label",deskText(1));
  const focus=E("div","pill-row");
  for(const code of ["ALL",...releaseDesk.focus]){
    const label=code==="ALL"?L("mapWorldFocus"):flag(code)+" "+countryName(code);
    const button=B(label,()=>{
      state.country=code;state.region="DE";state.land="";state.locationCity="";state.locationMethod="none";
      state.newsFeed="ALL";state.newsParty="";state.newsVisibleCount=null;persist();render();
      const selected=view.querySelector('[data-pf-focus="'+code+'"]');
      selected?.focus({preventScroll:true});selected?.scrollIntoView({block:"nearest",inline:"nearest"});
    },"pill"+(state.country===code?" selected":""));
    button.dataset.pfFocus=code;button.setAttribute("aria-pressed",String(state.country===code));focus.append(button);
  }
  const action=B(deskText(state.newsHeadlinesOnly?3:2),()=>{state.newsHeadlinesOnly=!state.newsHeadlinesOnly;render();view.querySelector(".ed-show")?.focus({preventScroll:true});},"btn outline pf-density");
  action.setAttribute("aria-pressed",String(Boolean(state.newsHeadlinesOnly)));
  const toggle=B(window.DeskUI.t("politics"),()=>{
    state.politicalOnly=!state.politicalOnly;state.newsVisibleCount=null;render();
    view.querySelector(".ed-show")?.focus({preventScroll:true});
  },"pill pf-political");
  toggle.setAttribute("aria-pressed",String(Boolean(state.politicalOnly)));
  toggle.title=window.DeskUI.t("focusNote");
  const results=visibleNews(),bar=E("div","pf-layout");
  const jump=B(window.DeskUI.t("jump")+" ↓",()=>{
    const feed=view.querySelector(".news-main");if(!feed)return;
    feed.tabIndex=-1;feed.focus({preventScroll:true});feed.scrollIntoView({block:"start"});
  },"btn pf-jump");
  const metric=E("span","pf-metric",results.length+" "+window.DeskUI.t("results")+" · "+new Set(results.map(a=>a.source_id)).size+" "+window.DeskUI.t("feeds"));
  metric.setAttribute("role","status");bar.append(metric,toggle,action,jump);panel.append(focus,bar);
  if(state.politicalOnly)panel.append(info(window.DeskUI.t("focusNote")));
  const reading=E("details","pf-reading-list");paintReadingList(reading);panel.append(reading);
  return panel;
}
function releaseDeskPanel(){return window.PoliticsUX.updates()}
function countryBrief(){
  const region=state.country==="ALL"?"Weltweiter Quellen-Snapshot":countryName(state.country)+(state.country==="DE"&&state.region!=="DE"?" · "+(REGIONS.find(x=>x[0]===state.region)?.[1]||state.region):"");
  const direct=catalog.sources.filter(s=>s.enabled&&(state.country==="ALL"||s.country===state.country)&&(state.country!=="DE"||state.region==="DE"||s.region===state.region));
  const counted=visibleNews();
  const official=counted.filter(a=>a.type==="official"&&!a.stale).length;
  const media=counted.filter(a=>a.type==="media"&&!a.stale).length;
  const panel=E("section","country-brief");
  append(panel,E("div","eyebrow","COUNTRY BRIEF · DATENABDECKUNG"),E("h2","",region));
  const rows=E("div","country-brief-stats");
  for(const [name,value] of [["Aktiv zugeordnete Feeds",direct.length],["Institutionelle Titel",official],["Journalistische Titel",media]]){
    const c=E("div","country-brief-stat");append(c,E("span","",name),E("strong","",value));rows.append(c)
  }
  panel.append(rows);
  if(state.country!=="ALL"&&!enabledCountryFeeds(state.country).length)
    panel.append(E("p","country-no-feed warning","Für "+countryName(state.country)+" ist aktuell keine nationale RSS-Quelle aktiviert. Fehlende RSS-Titel sagen nichts über die politischen Aktivitäten oder Nachrichten dieses Landes aus."));
  else if(state.country==="DE"&&state.region!=="DE"&&!direct.length)
    panel.append(E("p","country-no-feed warning","Für die gewählte Unterregion ist aktuell keine direkt zugeordnete RSS-Quelle aktiviert. Nationale Titel belegen keine kommunale Nachrichtenabdeckung."));
  panel.append(info(state.country==="ALL"?"Globale Feeds sind nicht einzelnen Ländern zugeordnet; Quellenmix ist keine vollständige Länderverteilung.":"Nur direkt diesem Land/Region registrierte Quellen. Grenzüberschreitende Global-Feeds werden NICHT fälschlich als nationale Berichterstattung gezählt. Fehlen Daten, ist die Abdeckung unvollständig."));
  return panel;
}

function politicalSignalBoard(){
  const visible=visibleNews().filter(a=>!a.stale);
  const eligible=new Map(visible.map(a=>[a.id,a]));
  const locations=new Map();
  for(const item of visible){
    for(const mention of Array.isArray(item.geo_mentions)?item.geo_mentions:[]){
      const prior=locations.get(mention.id)||{id:mention.id,name:mention.name,level:mention.level,count:0};
      prior.count++;locations.set(mention.id,prior);
    }
  }
  const groups=(Array.isArray(news.headline_groups)?news.headline_groups:[])
    .map(group=>({...group,articles:group.article_ids.map(id=>eligible.get(id)).filter(Boolean)}))
    .filter(group=>group.articles.length>=2&&new Set(group.articles.map(x=>x.source_id)).size>=2)
    .sort((a,b)=>b.articles.length-a.articles.length).slice(0,4);
  const panel=E("section","signals-panel");
  append(panel,E("div","eyebrow","RESEARCH SIGNALS · KEINE EREIGNISBESTÄTIGUNG"),E("h2","","Schlagzeilen verknüpfen – transparent"));
  panel.append(info("Die App sucht exakte Ortsnamen in Überschriften und sehr ähnliche Titel unterschiedlicher Quellen. Das beweist weder den Ort des Geschehens noch, dass beide Meldungen dasselbe Ereignis beschreiben."));
  const layout=E("div","signals-layout");
  const places=E("div","signals-column");
  places.append(E("h3","","Ortsnamen in Überschriften"));
  const ranked=[...locations.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"de")).slice(0,6);
  if(!ranked.length)places.append(E("p","note","Keine direkten Ortsnamen aus dem vorläufigen Pilot-Wörterbuch gefunden. Andere Regionen und Sprachen folgen."));
  else for(const location of ranked){
    const row=E("div","signal-row");
    append(row,E("span","",location.name),E("strong","",location.count+" Titel"));
    places.append(row);
  }
  places.append(E("p","signal-caution","Ortsnamen sind nur wörtliche Erwähnungen im Titel. Keine automatisch ermittelte Ereignisgeografie."));
  const matches=E("div","signals-column");
  matches.append(E("h3","","Ähnliche Berichte verschiedener Quellen"));
  if(!groups.length)matches.append(E("p","note","Keine ausreichend ähnlichen, datierten Schlagzeilen von mindestens zwei verschiedenen Feeds. Keine Gruppen zu erfinden ist beabsichtigt."));
  else for(const group of groups){
    const card=E("article","signal-cluster");
    append(card,E("div","signal-count",group.articles.length+" sehr ähnliche Titel · Heuristik"));
    for(const article of group.articles.slice(0,3))card.append(HeadlineReader.link(article,"signal-story",articlePublisher(article)+" · "));
    if(group.articles.length>3)card.append(E("p","note","+"+(group.articles.length-3)+" weitere Titel in dieser Gruppe"));
    matches.append(card);
  }
  layout.append(places,matches);panel.append(layout);
  return panel;
}

function newsCollectionHistory(){
  const panel=E("section","news-history-panel");
  append(panel,E("div","eyebrow","HISTORIE · ERSTE ERFASSUNG VON RSS-LINKS"),
    E("h2","","Politik-News im Zeitverlauf"));
  panel.append(info("Anzahl unterschiedlicher RSS-Links, die PoliticsFeed an einem UTC-Tag erstmals beobachtet hat. Keine belegten politischen Ereignisse, keine Veröffentlichungsdaten, keine vollständige Weltberichterstattung. Gleiche Link-IDs werden über 180 Tage nicht erneut gezählt."));
  if(state.country!=="ALL"&&!enabledCountryFeeds(state.country).length){
    panel.append(E("p","news-history-unavailable warning","Für "+countryName(state.country)+" ist aktuell kein direkt national zugeordneter RSS-Feed aktiviert. Eine länderspezifische RSS-Beobachtungszeitreihe ist hier nicht verfügbar. Fehlende Datenerfassung ist NICHT gleichbedeutend mit null politischen Nachrichten. Globale RSS-Feeds werden nicht automatisch einzelnen Ländern zugeschrieben."));
    return panel;
  }
  const rows=Object.entries(newsHistory.days||{}).sort((a,b)=>a[0].localeCompare(b[0])).slice(-14);
  if(!rows.length){
    panel.append(E("p","empty","Noch keine historischen News-Daten gemessen. Der erste neue RSS-Lauf legt den ersten Datentag an; es werden keine Werte rückdatiert."));
    return panel;
  }
  const values=rows.map(([day,rec])=>({
    day,count:state.country==="ALL"?Number(rec.observed_new_titles||0):Number(rec.new_titles_by_country?.[state.country]||0)
  }));
  const max=Math.max(1,...values.map(x=>x.count));
  const grid=E("div","news-history-graph");
  for(const row of values){
    const item=E("div","news-history-day");
    const bar=E("div","news-history-track");
    const fill=E("div","news-history-fill");
    fill.style.height=(100*row.count/max)+"%";
    bar.append(fill);
    bar.title=row.day+": "+row.count+" erstmals beobachtete RSS-Links";
    append(item,E("strong","",row.count),bar,E("span","",row.day.slice(5)));
    grid.append(item);
  }
  panel.append(grid);
  const details=E("details","chart-data-list");
  details.append(E("summary","","Zugängliche Historientabelle öffnen"));
  const tbl=E("table","data-table"),thead=E("thead"),tr=E("tr");
  append(tr,E("th","","Erfassungsdatum UTC"),E("th","","Erstmals beobachtete Titel"));
  thead.append(tr);tbl.append(thead);
  const tbody=E("tbody");
  for(const item of values){const row=E("tr");append(row,E("td","",item.day),E("td","",item.count));tbody.append(row)}
  tbl.append(tbody);details.append(tbl);panel.append(details);
  panel.append(E("p","news-history-disclaimer",
    "Aktueller Filter: "+(state.country==="ALL"?"alle registrierten Quellländer":countryName(state.country))+
    ". Die Ländereinteilung beschreibt den registrierten Quellenbereich, NICHT den Ereignisort. Region-, Themen- und persönliche Prioritätsfilter wirken nicht auf die gespeicherte Zeitreihe. Null neue Link-IDs bedeuten weder null politische Ereignisse noch, dass alle Quellen erreichbar waren. Erfasst seit: "+(newsHistory.first_observed_date||L("unknown"))+"."));
  return panel;
}


function dashboard(){
  view.append(hero("GLOBAL POLITICAL INTELLIGENCE",L("dashboard"),L("dashboardLead")));
  const updateNotice=E("section","panel rss-update-notice");updateNotice.hidden=true;view.append(updateNotice);paintPendingRss();
  const cards=E("section","dashboard-grid");cards.setAttribute("aria-label","Interaktive Datenübersicht");
  const archiveEditions=[...internationalElections.values()].reduce((total,record)=>total+record.editions.length,0);
  const rows=[["Nachrichtenquellen",catalog.sources.filter(s=>s.enabled).length,"Aktiv konfigurierte Feeds","news"],
    ["Regierungsquellen",governmentRegistry.entities.length,"Belegte Institutionen","governments"],
    [L("parties"),partyRegistry.parties.length,"Quellenbelegte Namenskandidaten","parties"],
    ["Wahlarchiv",Number(electionRegistry.valid)+archiveEditions,L("archiveDashboard"),"elections"]];
  for(const [label,value,detail,dest] of rows){const c=B("",()=>changeView(dest),"dash-card");c.setAttribute("aria-label",label+" öffnen");
    c.title=label+" · "+detail;
    const shortLabel={news:"Newsquellen",governments:"Regierung",parties:L("parties"),elections:"Wahlarchiv"}[dest];
    const shortDetail={news:"Aktivierte RSS-Feeds",governments:"Belegte Institutionen",parties:"Erfasste Namen",elections:L("archiveDashboard")}[dest];
    append(c,E("span","dash-card-icon",{news:"▤",governments:"♜",parties:"♧",elections:"☑"}[dest]),E("span","dash-card-label",shortLabel),E("strong","dash-card-value",value.toLocaleString(uiLocale())),E("span","dash-card-detail",shortDetail));cards.append(c)}
  view.append(cards);
  const grid=E("div","overview-grid"),map=E("section","panel overview-map"),host=E("div","geo-host");
  map.append(headline("Politische Lage weltweit"),host,B("Karte öffnen",()=>changeView("world"),"btn outline"));grid.append(map);
  const tops=E("section","panel overview-news");tops.append(headline("Top-Meldungen","RSS-Snapshot"));
  for(const row of rankedNews(visibleNews()).slice(0,3))tops.append(articleItem(row.article,row));
  if(!visibleNews().length)tops.append(info("Keine Meldungen für diese Auswahl vorhanden."));grid.append(tops);
  const activity=E("section","panel overview-activity");activity.append(headline("Feed-Aktivität"),info("Erfasste RSS-Titel nach Veröffentlichungsdatum; keine Ereigniszählung."));
  activity.append(window.PoliticsDesign?.lineChart(visibleNews())||window.PoliticsCharts.render(visibleNews()));grid.append(activity);
  const chronicle=E("section","panel overview-chronicle");chronicle.append(headline("Regierungs-Chronik","Amtliche Mitteilungen"));
  const latest=window.PoliticsGovernments.timeline(governmentEvents.events)[0];
  if(latest){
    const art=E("img","overview-chronicle-art");art.src=civicImage(latest.country_iso2);art.alt="";art.loading="lazy";
    append(chronicle,art,badge(flag(latest.country_iso2)+" "+countryName(latest.country_iso2)),E("h3","",latest.original_title),info(latest.scope_note),info(latest.effective_on),A("Originalquelle öffnen ↗",latest.source_url,"btn outline"))
  }
  else chronicle.append(info("Keine amtlich belegten Mitteilungen geladen."));
  chronicle.append(B("Alle Mitteilungen",()=>changeView("chronicle"),"btn outline"));
  const modules={map,news:tops,activity,chronicle};
  const layout=window.PoliticsSetup.dashboardLayout(state.dashboardLayout).filter(row=>row.visible);
  for(const [id,panel] of Object.entries(modules))panel.dataset.dashboardModule=id;
  grid.replaceChildren(...layout.map(row=>modules[row.id]));grid.dataset.moduleCount=String(layout.length);
  if(!layout.length)grid.append(info(L("modulesEmpty")),B(L("dashboardModules"),()=>changeView("settings"),"btn outline"));view.append(grid);
  if(layout.some(row=>row.id==="map"))window.PoliticsMaps.mount(host,{mode:"world",codes:ISO,selected:state.country,coverage:{counts:countCountries(visibleNews().filter(a=>!a.stale).map(a=>a.country)),label:"RSS-Titel aus national zugeordneten Quellen"},onSelect:code=>{if(state.country!==code){state.region="DE";state.land="";state.locationCity="";state.locationMethod="none"}state.country=code;persist();changeView("world")}}).then(()=>{
    const footer=host.querySelector('.geo-footer');if(!footer)return;
    const details=E('details','map-source-details');details.append(E('summary','','Kartenquelle & Grenzen'));footer.before(details);details.append(footer);
  });
  if(electionRegistry.valid&&(state.country==="ALL"||state.country==="DE"))view.append(electionPreview());
  const quick=E("div","quick-filters");quick.append(E("strong","","Schnellfilter"));for(const [code,label] of [["ALL","Alle"],["DE","🇩🇪 Deutschland"],["FR","🇫🇷 Frankreich"],["US","🇺🇸 USA"]])quick.append(B(label,()=>{if(state.country!==code){state.region="DE";state.land="";state.locationCity=""}state.country=code;persist();render()},"pill"+(state.country===code?" selected":"")));view.append(quick);
  const configuration=E("details","dashboard-configuration");configuration.open=Boolean(state.dashboardConfigureOpen);configuration.addEventListener("toggle",()=>{if(configuration.isConnected)state.dashboardConfigureOpen=configuration.open});configuration.append(E("summary","","Standort & Dashboard einrichten"),locationPanel());
  if(!state.setupComplete)configuration.append(setupWizard());else {const done=E("section","panel setup-complete");done.append(info("Ihr Dashboard ist eingerichtet · "+state.newsDensity),B("Dashboard neu konfigurieren",()=>{state.setupComplete=false;state.setupStep=0;state.setupDraft=null;render()},"btn outline"));configuration.append(done)}view.append(configuration);
}
function electionPreview(){
  const api=window.PoliticsElections,panel=E("section","panel dashboard-election-preview"),area=electionRegistry.data.areas.find(a=>a.id==="DE");panel.append(headline("Wahlarchiv · Deutschland 2025","Amtliches Endergebnis"));
  const rows=E("div","election-preview-row");for(const row of api.results(area).slice(0,3)){const item=E("div");item.append(E("span","",row.name),E("strong","",api.formatShare(row.share)),E("small","","Zweitstimmen"));rows.append(item)}
  const turnout=E("div");turnout.append(E("span","","Wahlbeteiligung"),E("strong","",api.formatPercent(api.turnout(area))),E("small","","Wahltag 23.02.2025"));rows.append(turnout);panel.append(rows,info("Die Bundeswahlleiterin · Datenstand 14.03.2025 · Historischer Import mit 16 Ländern und 299 Wahlkreisen."),B("Amtliche Ergebnisse erkunden",()=>{state.electionTab="results";Object.assign(electionSelection,{country:"DE",state:"DE",constituency:"",search:""});changeView("elections")},"btn outline"));return panel;
}
function setupWizard(){
  const api=window.PoliticsSetup;
  const panel=E("section","setup-panel");
  panel.setAttribute("aria-label","Geführte Dashboard-Einrichtung");
  const draft=state.setupDraft||{country:state.country,region:state.region,city:state.locationCity,locationMethod:state.locationMethod,sourceType:state.sourceType,
    density:state.newsDensity,topics:[...state.priorityTopics],consent:state.persist};
  state.setupDraft=draft;
  const step=Math.max(0,Math.min(2,state.setupStep));
  append(panel,E("div","eyebrow","EINFACH EINRICHTEN · SCHRITT "+(step+1)+" VON 3"),
    E("h2","setup-step-heading",["1. Welches Land möchtest du beobachten?","2. Wie ausführlich sollen Nachrichten erscheinen?","3. Welche Themen möchtest du priorisieren?"][step]));
  panel.querySelector(".setup-step-heading").tabIndex=-1;
  const content=E("div","setup-fields");
  if(step===0){
    const label=E("label","setup-field");label.append(E("span","","Geografischer Fokus"));
    const country=E("select","field");country.setAttribute("aria-label","Dashboard-Land auswählen");
    country.append(new Option("Weltweit – keine Ländereinschränkung","ALL"));
    for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))
      country.append(new Option(countryName(code),code));
    country.value=draft.country;country.addEventListener("change",()=>{draft.country=country.value;draft.region="DE";render()});
    label.append(country);content.append(label);
    const geo=B("Mein Land nach Freigabe bestimmen",()=>requestDeviceCountry(draft),"btn outline location-detect");
    content.append(geo);
    const city=E("label","setup-field");city.append(E("span","","Ort/Stadt (optional, frei eingetragen; keine automatische Lokalnews-Garantie)"));
    const cityField=E("input","field");cityField.type="text";cityField.maxLength=80;
    cityField.setAttribute("aria-label","Dashboard-Ort manuell eingeben");
    cityField.value=draft.city||"";
    cityField.addEventListener("change",()=>{draft.city=window.PoliticsLocation.cleanCity(cityField.value);draft.locationMethod="manual"});
    city.append(cityField);content.append(city);
    content.append(E("p","note location-feedback","GPS wird nur auf Knopfdruck angefragt. Keine Standortübermittlung an externe Anbieter."));
    if(draft.country==="DE")content.append(regionPicker(draft.region,node=>{draft.region=node.feed_region;draft.city=node.level==="municipality"?node.name:"";draft.locationMethod="manual";render()},"setup",true));
    const feeds=draft.country==="ALL"?catalog.sources.filter(s=>s.enabled).length:enabledCountryFeeds(draft.country).length;
    content.append(info(draft.country==="ALL"?
      feeds+" derzeit aktivierte RSS-Feeds weltweit/überregional (kein vollständiger Länderkatalog).":
      feeds?feeds+" aktivierte, direkt dem Staat zugeordnete RSS-Feeds; keine garantierte vollständige Berichterstattung.":
      "Für dieses Land ist noch keine direkt nationale RSS-Quelle aktiviert. Es kann trotzdem ausgewählt werden. Das Dashboard kennzeichnet diese Lücke."));
  }else if(step===1){
    const label=E("label","setup-field");label.append(E("span","","Welche Quellenarten möchtest du anzeigen?"));
    const select=E("select","field");select.setAttribute("aria-label","Dashboard-Quellentyp");
    for(const [value,name] of [["all","Alle Quellen"],["official","Amtliche Originalquellen"],["media",L("mediaSources")]])select.append(new Option(name,value));
    select.value=draft.sourceType;select.addEventListener("change",()=>{draft.sourceType=select.value});label.append(select);content.append(label);
    const depth=E("label","setup-field");depth.append(E("span","","Nachrichtentiefe · Meldungen pro Ladeschritt"));
    const size=E("select","field");size.setAttribute("aria-label","Dashboard-Nachrichtentiefe");
    for(const [value,name] of [["compact","Kompakt · 20 Titel"],["standard","Standard · 50 Titel"],["research","Recherche · 100 Titel"]])size.append(new Option(name,value));
    size.value=draft.density;size.addEventListener("change",()=>{draft.density=size.value});depth.append(size);content.append(depth);
    content.append(info("Dies sind Anzeige- und Quellenfilter, keine politische Bewertung. Weitere Meldungen bleiben über „Weitere Meldungen anzeigen“ zugänglich, und Filter können jederzeit zurückgesetzt werden."));
  }else{
    content.append(info("Nur ausdrücklich markierte Themen verändern die Reihenfolge der Treffer. Keine News werden dadurch automatisch ausgeblendet. Ohne Auswahl bleibt Ihre bisherige Sortierart erhalten."));
    const chips=E("div","setup-topics");
    for(const item of window.PoliticsRanking?.TOPICS||[]){
      const label=E("label","setup-topic");const check=E("input");check.type="checkbox";
      check.checked=draft.topics.includes(item.id);
      check.addEventListener("change",()=>{draft.topics=check.checked?[...new Set([...draft.topics,item.id])]:draft.topics.filter(t=>t!==item.id)});
      append(label,check,E("span","",item.name));chips.append(label);
    }
    content.append(chips);
    const consent=E("label","setup-consent");const check=E("input");check.type="checkbox";
    check.checked=draft.consent;
    check.addEventListener("change",()=>{draft.consent=check.checked});
    append(consent,check,E("span","","Ich möchte meine Auswahl ausdrücklich nur auf diesem Gerät speichern."));
    content.append(consent);
    content.append(info("Ohne dieses Häkchen gelten Ihre Einstellungen nur während dieser Sitzung. Es gibt keine serverseitige Profilbildung oder automatische Auswertung Ihres politischen Verhaltens."));
  }
  panel.append(content);
  const actions=E("div","setup-actions");
  if(step>0)actions.append(B("Zurück",()=>{state.setupStep=step-1;render();view.querySelector(".setup-step-heading")?.focus()},"btn outline"));
  if(step<2)actions.append(B("Weiter",()=>{state.setupStep=step+1;render();view.querySelector(".setup-step-heading")?.focus()},"btn primary"));
  else actions.append(B("Meine Politik-Zentrale übernehmen",()=>{
    const options=api.normalize(draft,ISO,REGIONS.map(r=>r[0]),(window.PoliticsRanking?.TOPICS||[]).map(t=>t.id));
    state.country=options.country;state.region=options.region;state.sourceType=options.sourceType;
    state.land=regionLand(options.region);
    state.locationCity=window.PoliticsLocation.cleanCity(draft.city);
    state.locationMethod=draft.locationMethod||"manual";
    state.newsDensity=options.density;state.newsVisibleCount=null;state.priorityTopics=options.topics;
    if(options.topics.length)state.priorityMode="personal";
    if(!options.consent){try{localStorage.removeItem(storageKey)}catch{}}
    state.persist=options.consent;window.PoliticsFeedSubscriptions.setStorage(state.persist);state.setupComplete=true;state.setupDraft=null;state.setupStep=0;
    persist();render();
  },"btn primary"));
  actions.append(B("Ohne Einrichtung fortfahren",()=>{state.setupComplete=true;state.setupDraft=null;state.setupStep=0;render()},"btn outline"));
  panel.append(actions);return panel;
}
let governmentPageKey="",governmentVisibleCount=20;
const governmentRoleKeys={
  national_executive:"govRoleExecutive",ministry:"govRoleMinistry",head_of_state:"govRolePresident",
  other_public_institution:"govRoleInstitution",subnational_executive:"govRoleRegional",legislature:"govRoleLegislature"
};
function cabinetHistoryPanel(current){
  const p=E("details","cabinet-history");
  const entries=window.PoliticsGovernments.cabinetHistoryFor(cabinetHistory,current.country);
  p.append(E("summary","","Historische Datenstände · "+entries.length),info("Archivierte Quellenstände belegen weder eine lückenlose Amtszeit noch automatisch eine Ernennung oder Entlassung."));
  if(!entries.length){p.append(info("Für dieses Land ist noch kein Archivstand verfügbar."));return p;}
  const select=E("select","field");select.setAttribute("aria-label","Historischen Kabinettsstand auswählen");
  for(const e of entries)select.append(new Option("Quellenstand "+e.snapshot.source_checked_on+" · Revision "+e.archive_id.split("-r").at(-1),e.archive_id));
  const body=E("div","cabinet-history-content");p.append(select,body);
  function paint(){
    const e=entries.find(row=>row.archive_id===select.value);if(!e)return;
    const s=e.snapshot;body.replaceChildren();
    body.append(info("Archiviert am "+e.archived_on+" · "+s.members.length+" Amtszuordnungen"),A("Historische Quellenadresse öffnen ↗",s.source_url,"btn outline"));
    if(s.source_checked_on<=current.source_checked_on){
      const report=window.PoliticsGovernments.compareCabinets({snapshots:[s]},{snapshots:[current]});
      const changes=report.rows[0]?.changes||[];
      body.append(E("h3","","Vergleich mit dem geladenen Stand"));
      if(!changes.length)body.append(info("Keine Unterschiede bei Amtsinhabern, Ressortbezeichnungen oder Regierungsstatus festgestellt."));
      else{
        const labels={office_added_to_snapshot:"Zusätzlich erfasstes Amt",office_missing_from_snapshot:"Nicht mehr im Datenstand enthalten",office_holder_difference:"Abweichender Amtsinhaber",portfolio_label_difference:"Abweichende Ressortbezeichnung",status_difference:"Abweichender Regierungsstatus"};
        for(const change of changes)body.append(E("p","note",(labels[change.kind]||"Unterschied")+" · "+[change.before,change.after].filter(Boolean).join(" → ")));
      }
    }else body.append(info("Archivstand jünger als der geladene Kabinettsstand; Vergleich nicht verfügbar."));
    const list=E("div","cabinet-members");
    for(const m of s.members){const card=E("article","cabinet-member");card.append(E("small","",m.portfolio),E("strong","",m.person));list.append(card);}
    body.append(list);
  }
  select.addEventListener("change",paint);paint();return p;
}

function coalitionPanel(code){
  const p=E("section","panel coalition-workspace");
  p.append(E("h2","","Koalitionsgeschichte"),info("Amtlich dokumentierte Ereignisse. Die berechneten Sitzanteile beziehen sich auf das verknüpfte Wahlergebnis, nicht auf die heutige Parlamentsbesetzung oder gesicherte Unterstützung bei Abstimmungen."));
  const rows=(coalitionDirectory?.records||[]).filter(r=>code==="ALL"||r.country===code).slice().sort((a,b)=>b.event_on.localeCompare(a.event_on)||a.id.localeCompare(b.id));
  if(!rows.length){p.append(info(coalitionDirectory?"Für diese Auswahl sind noch keine Koalitionsereignisse erfasst.":"Koalitionsdaten sind nicht verfügbar."));return p;}
  const labels={agreement_signed:"Koalitionsvertrag unterzeichnet",government_formed:"Regierung gebildet",membership_changed:"Beteiligung geändert",agreement_ended:"Koalitionsvereinbarung beendet"};
  for(const r of rows){
    const d=E("details","coalition-entry");d.open=code!=="ALL";
    d.append(E("summary","",flag(r.country)+" "+countryName(r.country)+" · "+r.event_on),E("h3","",r.name),info(labels[r.event_kind]),info("Quellenprüfung: "+r.source_checked_on));
    const partners=E("div","coalition-partners");
    for(const m of r.members){const x=E("span","badge",m.label+(m.role==="external_support"?" · externe Unterstützung":""));partners.append(x);}
    d.append(partners,A("Amtlichen Ereignisbeleg öffnen ↗",r.source_url,"btn outline"));
    const election=(electionCalendar.parliaments?.records||[]).find(e=>e.country===r.country&&e.id===r.election?.id);
    const seats=window.PoliticsGovernments.coalitionSeats(r,election);
    if(seats){
      const metrics=E("div","stats");metrics.append(stat("Koalitionssitze",seats.seats+"/"+seats.total,"Wahlstand "+election.start),stat("Absolute Mehrheit",seats.threshold,"Rechnerische Schwelle"));
      d.append(metrics);
      const bar=E("progress");bar.max=seats.total;bar.value=seats.seats;bar.setAttribute("aria-label","Koalitionssitze zum Wahlergebnis: "+seats.seats+" von "+seats.total);d.append(bar,info(seats.majority?"Rechnerisch absolute Mehrheit im referenzierten Wahlergebnis.":"Rechnerisch keine absolute Mehrheit im referenzierten Wahlergebnis."));
      const breakdown=E("div","coalition-partner-seats");for(const group of seats.groups)breakdown.append(E("p","note",group.label+" · "+group.seats+" Sitze"));d.append(breakdown);
      const chamber=election.id.split("-").slice(0,2).join("-");
      d.append(A("Historischen Wahlbericht öffnen ↗","https://data.ipu.org/parliament/"+r.country+"/"+chamber+"/election/"+election.id+"/","btn outline"),info("Wahldaten: Inter-Parliamentary Union · Parline · CC BY-NC-SA 4.0"));
    }else d.append(info("Keine belastbare Sitzberechnung: Das passende vollständige und nicht vorläufige Wahlergebnis ist nicht verfügbar."));
    p.append(d);
  }
  return p;
}

function cabinetPanel(code){
  const p=E("section","panel cabinet-workspace"),rows=cabinetDirectory?.snapshots||[];
  p.append(E("div","eyebrow","CABINET REGISTER · AMTSINHABER"),E("h2","","Kabinettsübersicht"));
  p.append(info("Amtlich belegte Besetzung zum jeweiligen Prüfdatum. Amtsbeginn und Amtsende werden nur mit gesondertem Nachweis ergänzt. Fehlende Länder sind nicht recherchiert."));
  const metrics=E("div","stats");metrics.append(stat("Erfasste Kabinette",rows.length+"/"+ISO.length,"Nationale Übersichten"),stat("Amtszuordnungen",rows.reduce((n,s)=>n+s.members.length,0),"Zum Quellenprüfdatum"));p.append(metrics);
  const selected=rows.filter(s=>code==="ALL"||s.country===code);
  if(!selected.length){p.append(info(cabinetDirectory?"Für diese Auswahl ist noch keine Kabinettsbesetzung erfasst.":"Kabinettsdaten sind derzeit nicht verfügbar."));return p;}
  const search=E("input","field"), status=E("p","note"), results=E("div","cabinet-results");
  search.type="search";search.maxLength=500;search.value=state.cabinetSearch;search.placeholder=L("cabinetSearchPlaceholder");
  search.setAttribute("aria-label",L("cabinetSearchLabel"));status.setAttribute("role","status");
  p.append(search,status,results);
  const expanded=new Map();
  function paint(){
    const filtering=Boolean(state.cabinetSearch.trim());
    const matches=window.PoliticsGovernments.searchCabinets(selected,state.cabinetSearch,code,countryName);
    status.textContent=filtering?(matches.length?L("cabinetSearchResults",{count:matches.reduce((total,s)=>total+s.members.length,0)}):L("cabinetSearchEmpty")):"";
    results.replaceChildren(...matches.map(renderSnapshot));
  }
  function renderSnapshot(s){
    const filtering=Boolean(state.cabinetSearch.trim());
    const d=E("details","cabinet-country"),heading=E("summary","",flag(s.country)+" "+countryName(s.country)+" · "+s.members.length+" Amtszuordnungen");
    d.open=filtering||(expanded.get(s.country)??(code!=="ALL"));
    if(!filtering)d.addEventListener("toggle",()=>{if(d.isConnected)expanded.set(s.country,d.open)});
    d.append(heading,E("h3","",s.name),info("Geprüft am "+s.source_checked_on),A("Amtliche Kabinettsübersicht öffnen ↗",s.source_url,"btn outline"));
    if(s.source_document_date)d.append(info("Dokumentstand: "+s.source_document_date));
    const statusLabels={regular:"Reguläre Regierung",caretaker:"Geschäftsführende Regierung",interim:"Übergangsregierung",unknown:"Regierungsstatus nicht gesondert geprüft"};
    const status=s.government_status||"unknown";
    d.append(E("p",status==="caretaker"||status==="interim"?"warning":"note",statusLabels[status]+(s.status_since?" · seit "+s.status_since:"")));
    if(s.status_source_url)d.append(A("Amtlichen Statusbeleg öffnen ↗",s.status_source_url,"btn outline"),info("Status geprüft am "+s.status_checked_on));
    if(s.status_checked_on&&window.PoliticsGovernments.cabinetFreshness(s.status_checked_on).state!=="recently_checked")d.append(info("Regierungsstatus erneut prüfen."));
    const freshness=window.PoliticsGovernments.cabinetFreshness(s.source_checked_on);
    if(freshness.state==="review_due")d.append(E("p","warning","Erneute Quellenprüfung erforderlich. Die angezeigte Besetzung kann sich inzwischen geändert haben."));
    else if(freshness.state==="unknown")d.append(E("p","warning","Aktualität des Prüfdatums nicht bestimmbar."));
    const grid=E("div","cabinet-members");
    for(const m of s.members){
      const card=E("article","cabinet-member");card.append(E("small","",m.portfolio),E("strong","",m.person));
      if(m.appointment)card.append(info("Ernennung: "+m.appointment.on),A("Amtlichen Ernennungsbeleg öffnen ↗",m.appointment.source_url));
      if(m.party_evidence){
        card.append(info("Öffentlich dokumentierte Parteizuordnung: "+m.party_evidence.label+" · geprüft am "+m.party_evidence.checked_on),A("Amtlichen Beleg öffnen ↗",m.party_evidence.source_url));
        const party=window.PoliticsGovernments.resolveCabinetParty(m,s.country,partyRegistry.parties);
        if(party)card.append(B("Zum Parteieintrag",()=>{Object.assign(state,{partyCountry:s.country,partySearch:party.official_name,partyFocus:party.id,partySubtab:"catalog",partyEvidenceKind:"all",partyReview:"all"});changeView("parties");},"btn outline"));
        else card.append(info("Kein eindeutiger Katalogeintrag verknüpft."));
      }
      grid.append(card);
    }
    d.append(grid,cabinetHistoryPanel(selected.find(full=>full.country===s.country)));
    return d;
  }
  search.addEventListener("input",()=>{state.cabinetSearch=search.value;paint()});
  paint();
  return p;
}

function governments(){
  view.append(hero("GLOBAL GOVERNMENT REGISTRY",L("governmentTitle"),L("governmentLead")));
  view.append(liveCatalogBar("governments"));
  const covered=new Set(governmentRegistry.entities.map(e=>e.country_iso2)).size;
  const stats=E("div","stats government-summary");
  append(stats,stat(L("governmentSourceCountries"),covered,L("governmentScopeCount",{count:ISO.length})),stat(L("governmentMissing"),ISO.length-covered,L("governmentInstitutionLinks")),stat(L("governmentEventCount"),governmentEvents.events.length,L("governmentDatedNotices")));view.append(stats);
  if(!governmentRegistry.loaded)view.append(E("p","warning",L("governmentLoadError")));
  const focus=selector=>view.querySelector(selector)?.focus();
  const shortcuts=E("div","gov-country-quicklinks");
  for(const code of ["ALL","DE","FR","US","JP","CH","GB","UA","LV"]){
    const btn=B((code==="ALL"?"🌐 "+L("governmentAll",{count:covered}):flag(code)+" "+countryName(code)),()=>{state.governmentCountry=code;render();focus('.gov-country-chip[aria-pressed="true"]')},"gov-country-chip"+(state.governmentCountry===code?" active":""));btn.setAttribute("aria-pressed",String(state.governmentCountry===code));shortcuts.append(btn);
  }view.append(shortcuts);
  const notice=E("div","government-notice");notice.append(E("span","government-info-icon","ⓘ"),E("div"));notice.lastChild.append(E("strong","",L("governmentScopeTitle")),info(L("governmentScopeNote")));view.append(notice);
  const country=E("section","panel government-register");
  const reset=()=>{state.governmentCountry="ALL";state.governmentSearch="";render();focus('#government-search')};
  const toolbar=E("div","government-toolbar"),form=E("form","inline-form"),search=E("input","field");search.id="government-search";search.type="search";search.maxLength=500;search.placeholder=L("governmentPlaceholder");search.setAttribute("aria-label",L("governmentSearch"));search.value=state.governmentSearch;
  const submit=E("button","btn outline",L("searchAction"));submit.type="submit";form.append(search,submit);form.addEventListener("submit",event=>{event.preventDefault();state.governmentSearch=search.value.trim();render();focus('#government-search')});toolbar.append(form);
  const select=E("select","field");select.setAttribute("aria-label",L("chooseGovernmentCountry"));select.dataset.governmentControl="country";select.append(new Option(L("all195"),"ALL"));for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))select.append(new Option(countryName(code),code));select.value=state.governmentCountry;select.addEventListener("change",()=>{state.governmentCountry=select.value;render();focus('[data-government-control="country"]')});toolbar.append(select);
  const sort=E("select","field");sort.dataset.governmentControl="sort";sort.setAttribute("aria-label",L("governmentSort"));for(const [key,label] of [["country","governmentSortCountry"],["checked","governmentSortChecked"],["events","governmentSortEvents"]])sort.append(new Option(L(label),key));sort.value=state.governmentSort;sort.addEventListener("change",()=>{state.governmentSort=sort.value;render();focus('[data-government-control="sort"]')});toolbar.append(sort);
  if(state.governmentSearch||state.governmentCountry!=="ALL")toolbar.append(B(L("resetFilters"),reset,"btn outline government-reset"));country.append(toolbar);
  const eventCounts=new Map();for(const e of governmentEvents.events)eventCounts.set(e.country_iso2,(eventCounts.get(e.country_iso2)||0)+1);
  const countEvents=code=>eventCounts.get(code)||0;
  const found=window.PoliticsGovernments.search(governmentRegistry.entities,state.governmentSearch,state.governmentCountry,countryName,role=>L(governmentRoleKeys[role])).sort((a,b)=>(state.governmentSort==="checked"?b.source_checked_on.localeCompare(a.source_checked_on):state.governmentSort==="events"?countEvents(b.country_iso2)-countEvents(a.country_iso2):0)||countryName(a.country_iso2).localeCompare(countryName(b.country_iso2),uiLocale())||a.id.localeCompare(b.id));
  const pageKey=JSON.stringify([state.governmentCountry,state.governmentSearch,state.governmentSort,uiLocale()]);
  if(pageKey!==governmentPageKey){governmentPageKey=pageKey;governmentVisibleCount=20}
  country.append(headline(L("governmentResults",{count:found.length}),L("governmentSourceCount",{count:covered})));
  if(!found.length){country.append(E("p","empty",state.governmentCountry!=="ALL"&&!governmentRegistry.entities.some(g=>g.country_iso2===state.governmentCountry)?L("governmentUnknownCountry",{country:countryName(state.governmentCountry)}):L("governmentNoResults")));}
  const list=E("div","government-list");
  function governmentCard(entity){
    const card=E("article","gov-entry compact-gov-entry"),picture=E("div","gov-source-picture"),image=E("img"),code=entity.country_iso2;card.dataset.governmentId=entity.id;
    image.src=civicImage(code);image.decoding="async";image.width=144;image.height=112;picture.title=L("governmentImageDescription");image.alt="";image.loading="lazy";picture.append(image,E("span","",flag(code)));card.append(picture);
    const content=E("div","gov-source-content"),heading=E("div","gov-row-heading");heading.append(E("h3","",countryName(code)),badge(L(governmentRoleKeys[entity.role])));content.append(heading,E("p","gov-institution",entity.original_name),E("span","gov-source-host",new URL(entity.source_url).hostname),info(L("governmentChecked",{date:entity.source_checked_on})));
    const details=E("details","gov-scope-details");details.append(E("summary","",L("governmentScopeDetails")),info(entity.scope_note||L("governmentInstitutionEvidence")));content.append(details);card.append(content);
    const actions=E("div","gov-source-actions");actions.append(A(L("governmentOpenSource"),entity.source_url,"btn primary"));const events=countEvents(code);if(events)actions.append(B(L("governmentOpenEvents",{count:events}),()=>{state.timelineCountry=code;state.timelineType="ALL";changeView("chronicle")},"btn outline country-chronicle"));card.append(actions);return card;
  }
  function appendCards(start,end){const fragment=document.createDocumentFragment();for(const entity of found.slice(start,end))fragment.append(governmentCard(entity));list.append(fragment)}
  appendCards(0,governmentVisibleCount);country.append(list);
  if(found.length){
    const paging=E("div","more-governments"),status=E("p","note",L("governmentPageCount",{shown:Math.min(governmentVisibleCount,found.length),total:found.length}));status.setAttribute("role","status");
    const more=B(L("governmentShowMore"),()=>{const start=list.children.length,end=Math.min(start+20,found.length);appendCards(start,end);governmentVisibleCount=end;status.textContent=L("governmentPageCount",{shown:end,total:found.length});more.hidden=end>=found.length;const heading=list.children[start]?.querySelector('h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}},"btn outline");more.hidden=governmentVisibleCount>=found.length;paging.append(status,more);country.append(paging);
  }
  view.append(country);
  view.append(cabinetPanel(state.governmentCountry),coalitionPanel(state.governmentCountry));
  if(state.governmentCountry!=="ALL"){
    const code=state.governmentCountry;
    const profile=window.PoliticsLegislatures.render(legislatureDirectory,code,{t:L,locale:uiLocale(),countryName});
    profile.classList.add("panel");
    profile.append(B(L("legElections"),()=>{
      state.parliamentCountry=code;state.electionTab="parliaments";changeView("elections");
    },"btn outline legislature-elections"));
    view.append(profile);
  }
  const footer=E("div","government-footer");footer.append(B(L("governmentChronicle"),()=>{state.timelineCountry="ALL";state.timelineType="ALL";changeView("chronicle")},"btn outline chronicle-jump"),A(L("governmentMethodology"),"https://github.com/chekento/politicsfeed/blob/main/docs/GOVERNMENTS.md"));view.append(footer);
}
function governmentChronicle(){
  view.append(hero("OFFICIAL GOVERNMENT CHRONICLE","Regierungs-Chronik",L("chronicleLead")));
  view.append(liveCatalogBar("governments"));
  view.append(B("Zurück zu Regierungsquellen",()=>changeView("governments"),"btn outline chronicle-back"),governmentTimeline());
}
function governmentTimeline(){
  const timeline=E("section","gov-timeline");
  append(timeline,E("div","eyebrow","AMTLICHE MITTEILUNGEN · ZEITSTAND"),
    E("h2","","Internationale Regierungs-Chronik · Pilot"));
  timeline.append(info("Derzeit "+governmentEvents.events.length+" einzelne, geprüfte amtliche Mitteilungen aus "+
    new Set(governmentEvents.events.map(item=>item.country_iso2)).size+" Staaten. Das ist kein vollständiger Ereignisstrom, keine aktuelle Kabinettsbesetzung und keine algorithmisch erschlossene Nachrichtenlage."));
  if(!governmentEvents.loaded)timeline.append(E("p","warning","Chronikdaten konnten nicht vollständig geladen oder validiert werden."));
  const filters=E("div","chronology-filters"),names={government_formation:"Regierungsbildung",cabinet_reshuffle:"Kabinettsumbildung",appointment_notice:"Ernennungsmitteilung"};
  for(const [field,label,values] of [["timelineCountry","Chronik nach Land filtern",[...new Set(governmentEvents.events.map(x=>x.country_iso2))].sort().map(c=>[c,countryName(c)])],["timelineType","Chronik nach Ereignistyp filtern",Object.entries(names)]]){
    const select=E("select");select.setAttribute("aria-label",label);select.append(new Option(field==="timelineCountry"?L("allCountries"):"Alle Ereignistypen","ALL"));for(const [value,text] of values)select.append(new Option(text,value));select.value=state[field]||"ALL";select.addEventListener("change",()=>{state[field]=select.value;render()});filters.append(select);
  }
  timeline.append(filters);
  const events=(window.PoliticsGovernments?.timeline(governmentEvents.events)||[]).filter(x=>(!state.timelineCountry||state.timelineCountry==="ALL"||x.country_iso2===state.timelineCountry)&&(!state.timelineType||state.timelineType==="ALL"||x.event_type===state.timelineType));
  timeline.append(E("p","note chronology-count",events.length+" von "+governmentEvents.events.length+" amtlichen Mitteilungen in diesem Pilotarchiv"));
  const eventGrid=E("div","gov-event-grid");
  if(!events.length)eventGrid.append(E("p","empty","Für diese Auswahl liegen im Pilotarchiv noch keine bestätigten Mitteilungen vor."));
  for(const item of events){
    const card=E("article","gov-event-card");
    if(state.view==="chronicle"){
      const picture=E("img","gov-event-illustration");picture.src=civicImage(item.country_iso2);picture.alt="";picture.loading="lazy";card.append(picture);
    }
    append(card,E("span","gov-event-date",item.effective_on),E("h3","",item.original_title),
      E("p","gov-event-country",countryName(item.country_iso2)+" · "+({
        government_formation:"Regierungsbildung",
        cabinet_reshuffle:"Kabinettsumbildung",
        appointment_notice:"Amtliche Ernennungsmitteilung"
      }[item.event_type]||"Amtliche Mitteilung")),
      info(item.scope_note));
    const actions=E("div","gov-event-actions");
    append(actions,B(L("chooseCountry"),()=>{state.governmentCountry=item.country_iso2;changeView("governments")},"btn outline"),
      A("Amtliche Quelle öffnen",item.source_url,"btn outline"));
    card.append(actions);eventGrid.append(card);
  }
  timeline.append(eventGrid);
  timeline.append(A("Weiterführender weltweiter Vergleich: CIA World Leaders · US-Behördenübersicht (keine nationale Primärquelle)", "https://www.cia.gov/resources/world-leaders"));
  timeline.append(info("Das US-Verzeichnis ist eine externe sekundäre Recherchehilfe. Die nationale Primärquelle und deren Quellenzeitstand haben für veröffentlichte Regierungen-Datensätze Vorrang; durch die Verlinkung werden keine CIA-Daten importiert."));
  return timeline;
}

function newsroom(){
  const h=hero("GLOBAL NEWS INTELLIGENCE","Newsroom","Politische Schlagzeilen aus kuratierten, öffentlich angebotenen RSS-Feeds. Quellen und Abrufzeiten bleiben sichtbar. Keine Artikelvolltexte, keine synthetischen Nachrichten und keine vermeintlichen Live-Wahlergebnisse.");
  const actions=E("div","hero-actions");append(actions,B(L("configureDashboard"),()=>changeView("dashboard"),"btn primary"),B(L("newsRadar"),()=>changeView("elections"),"btn outline"),B(L("countryMap"),()=>changeView("world"),"btn outline"),B(L("sourceStatus"),()=>changeView("sources"),"btn outline"));
  h.append(actions);view.append(h);
  const nav=E("div","pill-row inst-news-tabs");nav.setAttribute("role","group");nav.setAttribute("aria-label",L("news"));
  for(const [institutional,label] of [[false,L("instHeadlines")],[true,L("instTab")]]){
    const selected=Boolean(state.newsInternational)===institutional;
    const button=B(label,()=>{state.newsInternational=institutional;render();document.getElementById(institutional?"inst-news-tab":"inst-headlines-tab")?.focus({preventScroll:true})},"pill"+(selected?" selected":""));
    button.id=institutional?"inst-news-tab":"inst-headlines-tab";button.setAttribute("aria-pressed",String(selected));nav.append(button);
  }
  view.append(nav);
  if(state.newsInternational){view.append(window.PoliticsInstitutionUI.workspace("news"));return}
  view.append(newsroomDesk());
  if(!state.newsHeadlinesOnly)view.append(topStats());
  view.append(filters());
  view.querySelector(".news-filter-panel .pf-choices")?.before(newsQuickFilters());
  const updateNotice=E("section","panel rss-update-notice");updateNotice.hidden=true;view.append(updateNotice);paintPendingRss();
  if(window.PoliticsLiveResearch){const live=E("details","live-research");view.querySelector('.news-filter-panel').append(live);window.PoliticsLiveResearch.mount(live,{E,B,A,info,time,countries:ISO,countryName})}
  if(!state.newsHeadlinesOnly){
  view.append(countryBrief(),prioritizedTopicOverview(),politicalSignalBoard());
  view.append(headline(L("newsStatistics"),"Unabhängig von der Prioritätensortierung · nur belegte RSS-Metadaten"));
  if(window.PoliticsCharts)view.append(window.PoliticsCharts.render(visibleNews().filter(a=>!a.stale),{mode:"news"}));
  view.append(newsCollectionHistory());
  }
  view.append(headline(L("sourceHeadlines"),window.DeskUI.t("ago")+" · "+(news.last_success_at?time(news.last_success_at):L("unknownSnapshot"))));
  if(news.status!=="ok")view.append(E("div","warning",news.status==="not_yet_fetched"?"Noch keine Daten geladen: Der Feed-Workflow muss zunächst ausgeführt werden.":"Quellenhinweis: "+news.errors.length+" Quelle(n) nicht verfügbar. Andere Quellen laufen weiter; gespeicherte Titel sind mit ALT markiert. Sperren und Rate-Limits werden nicht umgangen."));
  const items=Brief.groupTitles(rankedNews(visibleNews()),row=>row.article);
  const list=E("div","articles"+(state.newsDensity==="compact"?" news-compact":""));
  const pageSize=window.PoliticsSetup?.pageSize(state.newsDensity)||100;
  const displayed=Math.min(items.length,Math.max(pageSize,state.newsVisibleCount||0));
  if(!items.length){const empty=E("div","empty news-empty");empty.append(E("h3","",L("emptyNewsTitle")),info(L("emptyNewsHelp")));const actions=E("div","news-empty-actions");if(activeNewsFilters().length)actions.append(B(L("resetNewsSelection"),resetNewsFilters,"btn outline"));actions.append(B(L("prepareLive"),()=>window.PoliticsLiveResearch?.prepare(state.search||((state.country==="ALL"?"":countryName(state.country)+" ")+"politics"),state.country),"btn outline"));empty.append(actions);list.append(empty)}
  else for(const item of items.slice(0,displayed))list.append(Brief.groupedArticle(item));
  view.append(list);
  const more=E("div","more-news"),count=info(""),announcement=E("span","sr-only"),moreButton=B("",()=>{
    const readingY=window.scrollY;
    const start=list.querySelectorAll(".item").length;
    const end=Math.min(start+pageSize,items.length),fragment=document.createDocumentFragment();
    for(const item of items.slice(start,end))fragment.append(Brief.groupedArticle(item));
    list.append(fragment);state.newsVisibleCount=end;
    updateMore(end);announcement.textContent=(end-start)+" weitere Meldungen geladen. "+end+" von "+items.length+" angezeigt.";
    // Move focus to the first added headline, preserving the existing list and open details.
    list.querySelectorAll(".item")[start]?.querySelector("h3 a")?.focus({preventScroll:true});
    window.scrollTo({top:readingY,behavior:"instant"});
  },"btn outline");
  announcement.setAttribute("role","status");announcement.setAttribute("aria-live","polite");
  function updateMore(n){count.textContent=n+" von "+items.length+" passenden RSS-Titeln angezeigt · Darstellungsdichte: "+state.newsDensity+".";moreButton.textContent="Weitere "+Math.min(pageSize,items.length-n)+" Meldungen anzeigen";moreButton.hidden=n>=items.length;}
  if(items.length){updateMore(displayed);more.append(count,moreButton,announcement);view.append(more);}
  view.append(liveCatalogBar("news"));
  view.append(headline("Recherche & Quellennachweis","ohne kostenpflichtige Nachrichten-API"));
  view.append(createResearch((state.country==="ALL"?"Politik aktuell":countryName(state.country)+" Politik aktuell")+(state.search?" "+state.search:"")));
}
function newsQuickFilters(){
  const bar=E("div","pill-row news-quick-filters");
  bar.setAttribute("role","group");bar.setAttribute("aria-label",L("newsQuickFilters"));
  const topics=window.PoliticsRanking.TOPICS;
  const choices=[
    ["newsPeriod","24h",L("last24h"),"any"],["newsPeriod","7d",L("last7d"),"any"],
    ...["election","foreign","climate"].map(id=>["newsTopic",id,topicName(topics.find(t=>t.id===id)),"ALL"])
  ];
  for(const [key,value,label,fallback] of choices){
    const selected=state[key]===value,button=B(label,()=>{
      const scrollLeft=bar.scrollLeft;
      state[key]=selected?fallback:value;
      if(key==="country"){state.region="DE";state.land="";state.locationCity="";state.locationMethod="none"}
      state.newsVisibleCount=null;persist();render();
      view.querySelector('.news-quick-filters').scrollLeft=scrollLeft;
      view.querySelector('[data-quick-value="'+value+'"]')?.focus({preventScroll:true});
    },"pill"+(selected?" selected":""));
    button.dataset.quickValue=value;button.setAttribute("aria-pressed",String(selected));bar.append(button);
  }
  return bar;
}
function countCountries(codes){
  const counts=new Map();
  for(const code of codes)if(ISO.includes(code))counts.set(code,(counts.get(code)||0)+1);
  return counts;
}
function world(){
  view.append(hero("GLOBAL RESEARCH",L("map"),L("worldLead")));
  const atlas=E("section","atlas-workspace"),layers=E("div","pill-row atlas-layers"),wm=E("section","geo-host");
  layers.setAttribute("role","group");layers.setAttribute("aria-label",L("mapLayers"));
  const definitions=[
    ["news",L("news"),window.DeskUI.t("mapNews"),[]],
    ["elections",L("calendarTab"),window.DeskUI.t("mapElection"),window.PoliticsElectionCalendar.rows(electionCalendar.events).map(a=>a.country)],
    ["parties",L("parties"),window.DeskUI.t("mapParty"),partyRegistry.parties.map(a=>a.country)],
    ["governments",L("governments"),window.DeskUI.t("mapGov"),governmentRegistry.entities.map(a=>a.country_iso2)]
  ];
  const selectCountry=code=>{if(code!=="ALL"&&!EuroAtlas.isMember(code))state.euMap=false;state.flyToCountry=code;state.country=code;state.region="DE";state.land="";state.locationCity="";state.locationMethod="none";persist();render()};
  const controls=E("div","pill-row atlas-focus");
  for(const [key,label] of [["ALL",L("mapWorldFocus")],...releaseDesk.focus.map(code=>[code,flag(code)+" "+countryName(code)])]){
    const button=B(label,()=>{selectCountry(key);view.querySelector('[data-atlas-focus="'+key+'"]')?.focus({preventScroll:true})},"pill"+(state.country===key?" selected":""));
    button.dataset.atlasFocus=key;button.setAttribute("aria-pressed",String(state.country===key));controls.append(button);
  }
  controls.append(B(L("mapLocalFocus"),()=>changeView("germany"),"pill"));
  controls.append(B(deskText(20),()=>{state.newsInternational=false;state.newsFeed="ALL";state.newsVisibleCount=null;changeView("news");},"btn outline"),B(deskText(21),()=>{state.sourceRegistryCountry=state.country;changeView("sources");},"btn outline"));
  const countryPicker=E("select","field atlas-country-select");
  countryPicker.setAttribute("aria-label",L("chooseCountry"));
  countryPicker.append(new Option(L("mapWorldFocus"),"ALL"));
  for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale()))){
    countryPicker.append(new Option(countryName(code),code));
  }
  countryPicker.value=state.country;
  countryPicker.addEventListener("change",()=>{
    selectCountry(countryPicker.value);
    view.querySelector(".atlas-country-select")?.focus({preventScroll:true});
  });
  controls.prepend(countryPicker);
  let autoFit=state.flyToCountry===state.country&&state.country!=="ALL";state.flyToCountry=null;
  const scene=EuroAtlas.scene(atlas,wm,controls,layers,definitions,selectCountry,activateLayer);
  const dataset=new Map(definitions.map(([id,,,codes])=>[id,countCountries(codes)]));
  function activateLayer(key){
    const [id,,description,codes]=definitions.find(row=>row[0]===key)||definitions[0];
    state.atlasLayer=id;
    for(const button of layers.children){const selected=button.dataset.atlasLayer===id;button.classList.toggle("selected",selected);button.setAttribute("aria-pressed",String(selected))}
    const counts=id==="news"?countCountries(Brief.mapRows().map(a=>a.country)):dataset.get(id);
    const selection=scene.update(id,counts,description);
    window.PoliticsMaps.mount(wm,{mode:"world",codes:ISO,selected:selection,onSelect:scene.open,t:L,nameCountry:countryName,allowCountryFit:true,autoFit,scene,coverage:{counts,label:description}});
    autoFit=false;
  }
  for(const [id,label] of definitions){
    const button=B("",()=>activateLayer(id),"pill");button.dataset.atlasLayer=id;button.append(window.PoliticsDesign.icon(id),E("span","",label));layers.append(button);
  }
  view.append(atlas);activateLayer(state.atlasLayer);
  view.append(worldCountryDetail(selectCountry));
  if(state.country==="DE"&&state.region!=="DE"&&regionRegistry.nodes.some(n=>n.country===state.country&&n.feed_region===state.region))view.append(verifiedRegionPanel());
  const osmHost=E("div","osm-host");view.append(osmHost);
  const osmCountry=state.country,osmLand=state.land;
  Promise.all([window.PoliticsMaps.worldData(),osmCountry==="DE"&&osmLand?fetch("data/geo/germany-states.geojson").then(r=>r.json()):Promise.resolve(null)])
    .then(([world,states])=>{if(!osmHost.isConnected)return;const feature=states?.features.find(f=>f.properties.name===osmLand)||world.features.find(f=>f.properties.iso_a2===osmCountry);window.PoliticsOSM?.mount(osmHost,{locale:state.locale,bounds:window.PoliticsOSM.bounds(feature)})})
    .catch(()=>{if(osmHost.isConnected)window.PoliticsOSM?.mount(osmHost,{locale:state.locale})});
  if(state.country==="DE"){
    const panel=E("section","panel atlas-state-panel"),host=E("div","geo-host"),select=E("select","field");select.setAttribute("aria-label","Bundesland auf der Nachrichtenkarte");select.append(new Option("Bundesland auswählen",""));for(const name of STATES)select.append(new Option(name,name));select.value=state.land;
    const choose=name=>{const node=regionRegistry.nodes.find(n=>n.level==="state"&&n.name===name)||window.PoliticsRegions.byId(regionRegistry.nodes,"DE");if(node)applyRegion(node)};select.addEventListener("change",()=>choose(select.value));
    panel.append(headline("Deutschland · Nachrichten-Geografie"),info("Wörtliche Bundesland-Nennungen in RSS-Titeln. Die Farben zählen Titel, keine Wahlergebnisse oder bestätigten Ereignisse."),select,host);
    if(state.land){const node=regionRegistry.nodes.find(n=>n.level==="state"&&n.name===state.land);panel.append(info("Ausgewählt: "+state.land),B("Regionale Quellenmeldungen öffnen",()=>changeView("news"),"btn outline"));if(node)panel.append(A("Amtlichen Gebietsbeleg öffnen ↗",node.source_url));}
    view.append(panel);const mentionCounts={};for(const a of news.articles.filter(a=>!a.stale&&allowedSource(a.source_id))){for(const m of a.geo_mentions||[])if(m.level==="federal_state")mentionCounts[m.id]=(mentionCounts[m.id]||0)+1;}
    window.PoliticsMaps.mount(host,{mode:"germany",codes:ISO,selected:state.land,mentionCounts,onSelect:choose});
  }
  const p=E("div","panel");append(p,E("h3","",L("chooseCountry")),info("Wählen Sie ein Land für Nachrichtenfilter und externe Quellenrecherche. Nachrichten werden einem Land nur zugeordnet, wenn die registrierte Quelle dies ausdrücklich definiert."));
  const connected=ISO.filter(code=>enabledCountryFeeds(code).length>0);
  p.append(E("p","country-source-summary",connected.length+" von "+ISO.length+" Staaten haben aktuell mindestens einen aktivierten, direkt national zugeordneten RSS-Feed. Überregionale und globale Feeds sind keine nationalen Länderfeeds. Fehlende Quellen bedeuten NICHT fehlende politische Nachrichten."));
  const form=E("form","toolbar");const inp=E("input","search-field");inp.type="search";inp.placeholder=L("countrySearch");inp.value=state.worldSearch;
  inp.setAttribute("aria-label","Land im Katalog suchen");
  form.addEventListener("submit",e=>{e.preventDefault();state.worldSearch=inp.value.trim();render()});
  append(form,inp,E("button","btn","Filtern"));form.lastChild.type="submit";p.append(form);
  const focused=E("div","panel");append(focused,E("h3","","Beobachtete Länder ("+state.countryWatch.length+")"),info("Freiwillige Merkliste. Zur Auswahl eines einzelnen Länder-Newsfeeds den Ländernamen im Katalog anklicken."));
  const chips=E("div","pill-row");for(const code of state.countryWatch){chips.append(B(countryName(code)+" ×",()=>{state.countryWatch=state.countryWatch.filter(v=>v!==code);persist();render()},"pill selected"))}
  if(!state.countryWatch.length)chips.append(info("Noch keine Länder vorgemerkt."));focused.append(chips);view.append(focused);
  const list=E("div","country-list");
  const countryCodes=ISO.filter(c=>countryName(c).toLocaleLowerCase("de").includes(state.worldSearch.toLocaleLowerCase("de"))).sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale()));
  for(const code of countryCodes){const box=E("div","country-option");const b=B(countryName(code),()=>selectCountry(code),"country-button");if(state.country===code)b.classList.add("chosen");const star=B(state.countryWatch.includes(code)?"★":"☆",()=>{if(state.countryWatch.includes(code))state.countryWatch=state.countryWatch.filter(v=>v!==code);else state.countryWatch.push(code);persist();render()},"country-star");star.setAttribute("aria-label",(state.countryWatch.includes(code)?"Land aus Fokus entfernen: ":"Land zum Fokus hinzufügen: ")+countryName(code));const feedCount=enabledCountryFeeds(code).length;const coverage=E("span","country-coverage "+(feedCount?"available":"missing"),feedCount?feedCount+" aktivierte nationale RSS-Feeds":"Keine nationale RSS-Quelle");append(box,b,star,coverage);list.append(box)}
  p.append(list);view.append(p);
  view.append(headline("Unabhängig recherchieren","Externe Suchanfragen nur nach Klick"));
  view.append(createResearch(state.country==="ALL"?"internationale Wahlen Parteien Politik":countryName(state.country)+" Wahl Parteien Parlament"));
}
function worldCountryDetail(selectCountry){
  const panel=E("section","panel world-country-detail");
  if(state.country==="ALL"){panel.append(headline("Land auf der Karte auswählen"),info("Ein Klick zeigt erfasste Quellen, Parteien, Regierungsquellen und passende Nachrichten. Der weltweite Einstieg bleibt ohne voreingestellten Wohnort."));return panel;}
  const code=state.country,feeds=enabledCountryFeeds(code),gov=governmentRegistry.entities.filter(g=>g.country_iso2===code),parties=partyRegistry.parties.filter(p=>p.country===code),items=visibleNews().filter(a=>a.country===code);
  panel.append(headline(flag(code)+" "+countryName(code),"Ausgewähltes Rechercheland"));const stats=E("div","stats");stats.append(stat("Nationale Feeds",feeds.length,"Aktiviert im Katalog"),stat("Regierungsquellen",gov.length,"Belegte Institutionen"),stat("Parteiennamen",parties.length,"Erfasste Namenskandidaten"));panel.append(stats);
  const tools=E("div","hero-actions");tools.append(B(L("news"),()=>changeView("news"),"btn outline"),B("Regierungsquellen",()=>{state.governmentCountry=code;state.governmentSearch="";changeView("governments")},"btn outline"),B(L("parties"),()=>{state.partyCountry=code;state.partySearch="";changeView("parties")},"btn outline"),B(L("parlTab"),()=>{state.electionTab="parliaments";state.parliamentCountry=code;changeView("elections")},"btn outline"),B("Weltweiten Fokus wiederherstellen",()=>selectCountry("ALL"),"btn outline"));if(code==="DE"||internationalElections.has(code))tools.append(B(L("atlasElectionResults"),()=>{
    state.electionTab="results";Object.assign(electionSelection,{country:code,state:"DE",constituency:"",search:"",archiveDate:null,archiveArea:null});changeView("elections");
  },"btn outline"));panel.append(tools);
  if(items.length){panel.append(headline("Meldungen aus nationalen Quellen",items.length+" Titel für den aktuellen Filter"));for(const a of items.slice(0,3))panel.append(articleItem(a));}else panel.append(info("Keine passenden Titel aus nationalen Quellen vorhanden. Das bedeutet nicht, dass in diesem Land keine politischen Nachrichten existieren."));return panel;
}
function installRegions(model){
  districtLayer=model;
  regionRegistry=model?.registry||{nodes:[],issues:[]};
  REGIONS.length=0;
  for(const node of regionRegistry.nodes)REGIONS.push([node.feed_region,node.name,node.level]);
}
function reconcileRegion(previous){
  if(state.country!=="DE")return;
  const selected=window.PoliticsRegions.byFeed(regionRegistry.nodes,state.region);
  if(!selected&&state.region!=="DE"){
    const api=window.PoliticsRegions;
    const old=previous&&api.byFeed(previous.nodes,state.region);
    const surviving=old&&api.chain(previous.nodes,old.id).reverse()
      .map(node=>api.byId(regionRegistry.nodes,node.id)).find(Boolean);
    state.region=surviving?.feed_region||"DE";
    state.locationCity=surviving?.level==="municipality"?surviving.name:"";
  }else if(selected?.level==="municipality")state.locationCity=selected.name;
  state.land=regionLand(state.region);
}
function hyperlocal(){
  view.append(hero("REGIONAL","Deutschland hyperlokal",L("regionLead")));
  const choose=node=>{
    const current=window.PoliticsRegions.byId(regionRegistry.nodes,node.id);
    if(current){state.country="DE";applyRegion(current)}else render();
  };
  const region=state.country==="DE"?state.region:"DE";
  const picker=E("section","panel hyperlocal-picker");
  const configured=region!=="DE";
  picker.append(regionPicker(region,choose,"hyperlocal",Boolean(state.hyperlocalPickerOpen)));
  view.append(picker);
  const map=E("section","geo-card district-map");
  if(configured){
    const detail=verifiedRegionPanel();
    detail.querySelector(".region-workspace")?.prepend(map);
    view.append(detail);
  }else view.append(map);
  const api=window.PoliticsRegions;
  const directory=regionRegistry.nodes;
  const path=api.chain(directory,api.byFeed(directory,region)?.id);
  const stateNode=path.find(node=>node.level==="state");
  const district=path.find(node=>node.level==="district");
  const municipality=path.find(node=>node.level==="municipality");
  if(!district)regionalMapMode="districts";
  if(district){
    const controls=E("div","pill-row regional-map-modes");
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label",L("regionMapModes"));
    for(const [id,label] of [["districts","regionMapDistricts"],["municipalities","regionMapMunicipalities"]]){
      const selected=regionalMapMode===id;
      const button=B(L(label),()=>{
        if(regionalMapMode===id)return;
        regionalMapMode=id;
        render();
        view.querySelector('[data-region-map-mode="'+id+'"]')?.focus({preventScroll:true});
      },"pill"+(selected?" selected":""));
      button.dataset.regionMapMode=id;
      button.setAttribute("aria-pressed",String(selected));
      controls.append(button);
    }
    map.append(controls);
  }
  const canvas=E("div","regional-map-body");
  map.append(canvas);
  const mapChoose=node=>{focusRegionalMap=true;choose(node);};
  const restoreFocus=()=>{
    if(!focusRegionalMap)return;
    focusRegionalMap=false;
    (canvas.querySelector('[aria-pressed=true][data-id]')||map.querySelector('[data-region-map-mode][aria-pressed=true]'))?.focus({preventScroll:true});
  };
  const layer=districtLayer;
  const drawDistricts=model=>{
    if(!canvas.isConnected)return;
    canvas.replaceChildren();
    window.PoliticsMaps.mountDistricts(canvas,model,path,mapChoose,L);
    restoreFocus();
  };
  if(regionalMapMode==="municipalities"&&district&&stateNode){
    const load=layer?.loadMunicipalities||window.PoliticsDistricts.loadMunicipalities;
    const children=api.children(directory,district.id);
    const draw=()=>{
      const loading=info(L("municipalityLoading"));loading.setAttribute("role","status");
      canvas.replaceChildren(loading);
      load(stateNode.official_code).then(model=>{
        if(!canvas.isConnected)return;
        canvas.replaceChildren();
        window.PoliticsMaps.mountMunicipalities(canvas,model,children,district,municipality,mapChoose,L);
        restoreFocus();
      }).catch(()=>{
        if(!canvas.isConnected)return;
        const unavailable=info(L("municipalityUnavailable"));unavailable.setAttribute("role","status");
        canvas.replaceChildren(unavailable,B(L("atlasRetry"),()=>{focusRegionalMap=true;draw();},"btn outline"));
        restoreFocus();
      });
    };
    draw();
  }
  else if(layer?.features)drawDistricts(layer);
  else if(layer?.loadGeometry){
    const loading=info(L("districtLoading"));loading.setAttribute("role","status");canvas.append(loading);
    layer.loadGeometry().then(drawDistricts).catch(()=>{if(canvas.isConnected)canvas.replaceChildren(info(L("districtUnavailable")))});
  }else canvas.append(info(L("districtUnavailable")));
  view.append(liveCatalogBar("regions"));
  if(!configured)view.append(info("Wählen Sie ein Bundesland, einen Kreis oder eine Gemeinde."));
}
function verifiedRegionPanel(){
  const panel=E("section","panel verified-region-panel"),path=E("nav","region-breadcrumb");path.setAttribute("aria-label","Amtlich bestätigte Gebietskette");
  const compact=state.view==="germany";
  if(!compact)panel.append(headline("Ausgewählte Region","Amtlich bestätigte Gebietsebene"));
  const current=regionRegistry.nodes.find(n=>n.country===state.country&&n.feed_region===state.region);for(const node of window.PoliticsRegions.chain(regionRegistry.nodes,current?.id)){const b=B(node.name,()=>applyRegion(node),"pill"+(state.region===node.feed_region?" selected":""));path.append(b)}panel.append(path);
  const selected=regionRegistry.nodes.find(n=>n.feed_region===state.region)||regionRegistry.nodes[0];
  if(selected){
    const label={country:"Staat",state:"Bundesland",district:"Kreis",municipality:"Gemeinde"}[selected.level];
    const banner=E("div","region-banner"),metrics=E("div","stats region-metrics");
    if(compact){
      const key={state:"regionState",district:"regionDistrict",municipality:"regionMunicipality"}[selected.level];
      metrics.className="region-metrics compact-region-meta";
      if(key)metrics.append(E("span","",L(key)));
      metrics.append(E("span","",L("regionOfficialCode",{code:selected.official_code||"DE"})));
    }else metrics.append(stat("Gebietskennung",selected.official_code||"DE",label));
    if(Number.isFinite(selected.population))metrics.append(stat("Einwohner",selected.population.toLocaleString(uiLocale()),"Amtlicher Gebietsstand"));
    if(Number.isFinite(selected.area_km2))metrics.append(stat("Fläche",selected.area_km2.toLocaleString(uiLocale())+" km²","Amtlicher Gebietsstand"));
    banner.append(E("h2","",selected.name),metrics);panel.append(banner);
    const grid=E("div","region-workspace"),sources=E("section","panel region-authorities"),stories=E("section","panel region-stories");
    sources.append(headline("Amtliche Links"),A("Amtlichen Gebietsbeleg öffnen ↗",selected.source_url,"btn outline"));
    if(selected.territorial_date)sources.append(info(L("regionEdition",{date:selected.territorial_date})));
    if(selected.institution_url)sources.append(A("Politik / Bürgerinformationssystem ↗",selected.institution_url,"btn outline"));
    const items=news.articles.filter(a=>allowedSource(a.source_id)&&window.PoliticsRegions.matchesSource(a,selected));
    stories.append(headline("Regionale Nachrichten",items.length+" RSS-Titel aus diesem Quellengebiet"));
    for(const item of items.slice(0,6))stories.append(articleItem(item));
    if(!items.length)stories.append(info("Kein eigener Feed für dieses Gebiet im geladenen Nachrichtenstand. Weitere Recherchemöglichkeiten finden Sie hier."));
    stories.append(B("Alle regionalen Treffer",()=>changeView("news"),"btn outline"));
    window.PoliticsDE.addLinks(selected,sources,stories);
    grid.append(stories,sources);panel.append(grid);
  }else panel.append(info("Keine amtlich bestätigte regionale Gebietskette geladen."));
  return panel;
}
function elections(){
  view.append(hero("ELECTION COMMAND",L("electionCenterTitle"),"Schneller Länderwechsel, nachvollziehbare Stichwortanalyse und Originalquellen. Nachrichtentitel über Wahlen sind etwas anderes als Wahlresultate, Hochrechnungen oder Umfragen."));
  const tabs=E("div","pill-row election-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Bereich des Wahlzentrums");
  for(const [id,label] of [["calendar",L("calendarTab")],["parliaments",L("parlTab")],["institutions",L("instTab")],["campaign",L("campTab")],["results",L("calendarResults")],["news",L("calendarNews")]]){
    const selected=(state.electionTab||"calendar")===id,b=B(label,()=>{state.electionTab=id;render();view.querySelector('[data-election-tab="'+id+'"]')?.focus({preventScroll:true})},"pill"+(selected?" selected":""));
    b.dataset.electionTab=id;b.setAttribute("aria-pressed",String(selected));tabs.append(b)
  }view.append(tabs);
  if(!state.electionTab||state.electionTab==="calendar"){view.append(liveCatalogBar("elections"),electionCalendarPanel());return}
  if(state.electionTab==="campaign"){view.append(window.PoliticsCampaign.render(electionCalendar.campaign),liveCatalogBar("elections"));return}
  if(state.electionTab==="institutions"){view.append(window.PoliticsInstitutionUI.workspace("events"),liveCatalogBar("elections"));return}
  if(state.electionTab==="parliaments"){
    view.append(window.PoliticsParliamentResults.render(electionCalendar.parliaments,state.parliamentCountry,{
      countries:ISO,countryName,t:L,locale:uiLocale(),
      historyEndpoint:()=>liveCatalog.endpoint(),
      coalitionPanel:code=>coalitionPanel(code),
      legislatureDirectory,
      openGovernment:code=>{
        state.governmentCountry=code;state.governmentSearch="";changeView("governments");
      },
      select:code=>{state.parliamentCountry=code},
      openParty:code=>{
        Object.assign(state,{partyCountry:code,partySearch:"",partyFocus:null,partySubtab:"catalog",partyEvidenceKind:"all",partyReview:"all"});
        changeView("parties");
      }
    }),liveCatalogBar("elections"));
    return;
  }
  if(state.electionTab!=="news"){
    view.append(liveCatalogBar("elections"));
    view.append(window.PoliticsElectionUI.render(electionRegistry.data,electionSelection,{countries:[...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())),countryName,archive:internationalElections,t:L,locale:uiLocale()},patch=>{Object.assign(electionSelection,patch);render()}));return;
  }
  view.append(E("div","warning","NOCH KEINE AMTLICHEN LIVE-WAHLERGEBNISSE. Die Zahlen in den folgenden Grafiken zählen ausschließlich RSS-Titel mit Wahl-Stichwörtern. Keine Wähleranteile, keine Prognose, keine Hochrechnung."));
  view.append(filters(),countryBrief());
  const items=visibleNews().filter(a=>!a.stale);
  const hits=window.PoliticsCharts?window.PoliticsCharts.electionMatches(items):[];
  view.append(headline(L("newsRadar"),hits.length+" Titel-Treffer von "+items.length+" frischen Einträgen"));
  if(window.PoliticsCharts)view.append(window.PoliticsCharts.render(items,{mode:"elections"}));
  const orderedHits=rankedNews(hits);
  const list=E("div","articles");if(!hits.length)list.append(E("div","empty","Keine aktuell erfassten Wahl-Schlagworttreffer für diesen Filter. Das bedeutet NICHT, dass im ausgewählten Land keine Wahlen oder Wahlkampfthemen stattfinden."));else for(const row of orderedHits.slice(0,20))list.append(articleItem(row.article,row));view.append(list);
  view.append(sectionCards([
    {title:"Offizielle Ergebnisdaten",desc:"Amtliche Ergebnisse für Deutschland, Kanada und Neuseeland.",tag:"WAHLARCHIV",url:state.country==="DE"?OFFICIAL[0].url:"https://www.idea.int/data-tools"},
    {title:"Wahlkampf & Debatten",desc:"Parteiprogramme, Wahlkampfveranstaltungen und Finanzierungsberichte aus belegbaren Primärquellen.",tag:"AUSBAU"}
  ]));
  view.append(headline("Direkt zu Wahl- und Parlamentsquellen"));
  const links=E("div","panel");
  const officialLinks=state.country==="DE"?OFFICIAL:partyRegisters.registries.filter(r=>r.country===state.country).map(r=>({title:r.authority,url:r.url,desc:r.national_scope}));if(!officialLinks.length)officialLinks.push({title:"International IDEA · Daten und Werkzeuge",url:"https://www.idea.int/data-tools",desc:"Internationale Recherche; kein eingebundener Ergebnisdienst."});
  for(const s of officialLinks){const line=E("div","list-row");append(line,A(s.title,s.url),info(s.desc));links.append(line)}
  view.append(links);
  view.append(createResearch((state.country==="ALL"?"weltweit":countryName(state.country))+" Wahlbehörde Wahltermin amtliches Ergebnis"));
}

function electionCalendarPanel(){
  const api=window.PoliticsElectionCalendar,panel=E("section","calendar-workspace");
  const now=new Date(),upcoming=api.rows(electionCalendar.events,{},now);
  const localDate=(day,options)=>new Intl.DateTimeFormat(uiLocale(),{...options,timeZone:"UTC"}).format(new Date(day+"T00:00:00Z"));
  const notice=E("p","warning calendar-notice",L("calendarOfficial"));
  const stats=E("div","stats calendar-metrics");
  stats.append(stat(L("calendarUpcoming"),upcoming.length,L("calendarRecorded")),stat(L("calendarNext"),upcoming.filter(row=>row.delta<=30).length,L("calendarLocalDays")),stat(L("calendarCountries"),new Set(electionCalendar.events.map(row=>row.country)).size,L("calendarSourced")));
  const layout=E("div","calendar-grid"),main=E("section","panel calendar-list"),side=E("section","panel calendar-map"),map=E("div","calendar-map-host");
  const filters=E("div","calendar-filters"),selection=state.calendarFilters||={country:"ALL",kind:"ALL",period:"upcoming",month:"",query:""};
  const months=[...new Set(electionCalendar.events.map(row=>row.day.slice(0,7)))].sort();
  if(selection.month&&!months.includes(selection.month))selection.month="";
  for(const [key,label,choices] of [
    ["country",L("chooseCountry"),[["ALL",L("allCountries")],...[...new Set(electionCalendar.events.map(row=>row.country))].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())).map(code=>[code,countryName(code)])]],
    ["kind",L("calendarType"),[["ALL",L("calendarAllTypes")],...Object.entries(api.kinds).map(([kind,key])=>[kind,L(key)])]],
    ["period",L("calendarTime"),[["upcoming",L("calendarFutureFilter")],["past",L("calendarPast")],["all",L("calendarAllDates")]]],
    ["month",L("calendarMonth"),[["",L("calendarAllMonths")],...months.map(month=>[month,localDate(month+"-01",{month:"long",year:"numeric"})])]]
  ]){
    const field=E("label","election-field"),select=E("select","field");
    select.dataset.calendarFilter=key;field.append(E("span","",label),select);
    for(const [value,text] of choices)select.append(new Option(text,value));
    select.value=selection[key]??"";select.addEventListener("change",()=>{selection[key]=select.value;paintDates()});filters.append(field);
  }
  const queryField=E("label","election-field"),query=E("input","field");
  query.type="search";query.maxLength=160;query.value=selection.query||"";query.dataset.calendarFilter="query";
  query.addEventListener("input",()=>{selection.query=query.value;paintDates()});
  queryField.append(E("span","",L("calendarSearch")),query);filters.append(queryField);
  const summary=info("");summary.setAttribute("role","status");
  const results=E("div","calendar-dates");
  function paintDates(){
    const rows=api.rows(electionCalendar.events,{...selection,countryLabel:countryName},now);
    summary.textContent=L(rows.length===1?"calendarMatch":"calendarMatches",{count:rows.length});
    results.replaceChildren();
    if(!rows.length)results.append(E("p","empty",L("calendarEmpty")));
    for(const row of rows){
      const card=E("article","calendar-date"),date=E("time","calendar-day"),body=E("div","calendar-event");
      date.dateTime=row.day;date.append(E("strong","",row.day.slice(8)),E("span","",localDate(row.day,{month:"short",year:"numeric"})));
      card.dataset.calendarId=row.id;
      body.append(E("strong","",flag(row.country)+" "+countryName(row.country)+(row.area?" · "+row.area:"")),info(L(api.kinds[row.kind])+(row.round?" · "+L("calendarRound",{number:row.round}):"")+(row.delta===0?" · "+L("calendarDayToday"):"")));
      if(row.note)body.append(info(row.note));
      if(row.source_checked_on)body.append(info(L("calendarSourceChecked",{date:localDate(row.source_checked_on,{dateStyle:"medium"})})));
      if(row.kind==="parliament"&&!row.area&&internationalElections.get(row.country)?.editions.some(edition=>edition.date===row.day)){
        body.append(B(L("calendarArchiveResult"),()=>{
          state.electionTab="results";
          Object.assign(electionSelection,{country:row.country,archiveDate:row.day,archiveArea:null,archiveMetric:"votes"});
          render();
          const title=view.querySelector(".international-election h2");
          if(title){title.tabIndex=-1;title.focus()}
        },"btn outline calendar-archive-result"));
      }
      card.append(date,body,A(row.authority+" ↗",row.url,"btn outline"));results.append(card);
    }
  }
  main.append(headline(L("calendarHeadline")),filters,summary,results);paintDates();
  side.append(headline(L("calendarRadar")),map,info(electionCalendar.checkedOn?L("calendarChecked",{date:localDate(electionCalendar.checkedOn,{dateStyle:"medium"})}):L("calendarUnavailable")));
  const counts=countCountries(upcoming.map(row=>row.country));
  layout.append(main,side);panel.append(notice,stats,layout);
  // Mount after insertion, so cached geometry can render and stay keyboard accessible.
  queueMicrotask(()=>{if(panel.isConnected)window.PoliticsMaps.mount(map,{mode:"world",codes:[...counts.keys()],selected:null,coverage:{counts,label:L("calendarMapUpcoming")},onSelect:country=>{
    selection.country=country;selection.period="upcoming";
    filters.querySelector('[data-calendar-filter="country"]').value=country;
    filters.querySelector('[data-calendar-filter="period"]').value="upcoming";
    paintDates();filters.querySelector('[data-calendar-filter="country"]').focus();
  }})});
  return panel;
}

function partyMediaResearch(party){
  const panel=E("details","party-media");
  panel.append(E("summary","","YouTube-Suche & Wikipedia"));
  const wikiList=window.PoliticsMedia?.wikiArticles(party,wikipediaLinks)||[];
  const links=E("div","party-media-links");
  if(wikiList.length){
    for(const wiki of wikiList){
      const health=wikiLinkHealth.checks.find(x=>x.party_id===party.id&&x.language===wiki.language&&x.original_url===wiki.url);
      if(health?.result==="not_found"){
        links.append(A("Artikel nicht erreichbar · Wikipedia-Suche "+wiki.language.toUpperCase()+" ↗",window.PoliticsMedia.wikiSearch(party,wiki.language),"btn small"));
        links.append(badge("Link erneut prüfen","warn"));
        continue;
      }
      links.append(A("Wikipedia · "+wiki.language.toUpperCase()+" · "+wiki.article_title+" ↗",wiki.url,"btn small"));
      if(health?.result==="redirected")links.append(badge("Weiterleitung","muted"));
      else if(health&&health.result!=="reachable")links.append(badge("Live-Prüfung offen","muted"));
    }
    links.append(E("span","media-note","Artikelidentität geprüft am "+wikiList[0].verified_on+". "+(wikiLinkHealth.checked_at?"Technischer Linkcheck: "+wikiLinkHealth.checked_at+". ":"Live-Erreichbarkeit noch nicht erneut geprüft. ")+"Wikipedia ist kein amtliches Parteienregister."));
  }else{
    links.append(E("span","media-note","Kein direkter Wikipedia-Artikel bisher verifiziert. Externe Wikipedia-Suche bleibt möglich."));
  }
  panel.append(links);
  const wikiTools=E("div","wiki-language");
  const wikiLabel=E("span","media-note","Wikipedia in weiterer Sprache suchen:");
  const wikiLanguage=E("select","field");
  wikiLanguage.setAttribute("aria-label","Wikipedia-Sprache für "+party.short_name);
  for(const [lang,label] of [["de","Deutsch"],["en","English"],["fr","Français"],["es","Español"],["it","Italiano"]])wikiLanguage.append(new Option(label,lang));
  wikiLanguage.value=party.country==="DE"?"de":"en";
  const wikiSearch=A("Wikipedia-Suche ↗",window.PoliticsMedia?.wikiSearch(party,wikiLanguage.value)||"https://de.wikipedia.org/","btn small");
  wikiLanguage.addEventListener("change",()=>{if(window.PoliticsMedia)wikiSearch.href=window.PoliticsMedia.wikiSearch(party,wikiLanguage.value)});
  append(wikiTools,wikiLabel,wikiLanguage,wikiSearch);panel.append(wikiTools);
  const title=E("h4","","Modulare YouTube-Recherche");
  panel.append(title);
  const controls=E("div","party-media-controls");
  const topic=E("select","field"),period=E("select","field");
  topic.setAttribute("aria-label","YouTube-Suchthema für "+party.short_name);
  period.setAttribute("aria-label","Zeitraum der YouTube-Suche für "+party.short_name);
  for(const option of mediaSearch.terms||[])topic.append(new Option(option.label,option.id));
  for(const option of mediaSearch.time_scopes||[])period.append(new Option(option.label,option.id));
  const extra=E("input","field");extra.type="search";extra.maxLength=70;
  extra.placeholder="Optional: Stichwort, Ort oder Person …";
  extra.setAttribute("aria-label","Zusätzliches YouTube-Suchwort für "+party.short_name);
  const preview=E("p","media-query");
  const youtube=A("YouTube-Suche öffnen ↗","https://www.youtube.com/results","btn primary small");
  const update=()=>{
    const t=mediaSearch.terms.find(x=>x.id===topic.value)||mediaSearch.terms[0];
    const d=mediaSearch.time_scopes.find(x=>x.id===period.value)||mediaSearch.time_scopes[0];
    if(!window.PoliticsMedia||!t||!d){youtube.removeAttribute("href");preview.textContent="Suchvorlagen konnten nicht geladen werden.";return}
    const url=window.PoliticsMedia.youtubeSearch(party,t,d,extra.value);
    const q=window.PoliticsMedia.youtubeQuery(party,t,d,extra.value);
    youtube.href=url;preview.textContent="Suchbegriffe: "+q;
  };
  topic.addEventListener("change",update);
  period.addEventListener("change",update);
  extra.addEventListener("input",update);
  append(controls,topic,period,extra);panel.append(controls,preview,youtube);
  panel.append(E("p","media-privacy","Es werden nur Suchlinks erzeugt – keine YouTube-Videos, Kanäle oder Treffer vorab bestätigt. Erst beim Öffnen gelten die Datenschutzbedingungen der externen Plattform."));
  update();
  return panel;
}

function youtubeShortcutsView(){
  const S=window.PoliticsShortcuts;
  view.append(hero("MEDIA SHORTCUTS · PRIVAT & DIREKT","Meine YouTube-Suchshortcuts",
    "Häufig genutzte politische Suchanfragen mit einem Klick öffnen. Drei Beispiele sind vorbereitet, weitere Shortcuts kannst du frei belegen, ändern und sortieren."));
  const explanation=E("div","shortcut-explainer");
  append(explanation,E("strong","","Drei Startvorlagen: 60 % allgemein · 30 % speziell · 10 % sehr speziell"),
    E("p","","Die Prozentwerte sind eine frei gewählte illustrative Verteilung der drei Beispiele – KEINE gemessenen YouTube-Suchhäufigkeiten oder veröffentlichten Reichweitenzahlen. Persönliche Suchvorlieben werden nicht ausgewertet."));
  view.append(explanation);
  const toolrow=E("div","shortcut-toolbar");
  const counter=E("span","shortcut-counter",state.youtubeShortcuts.length+" von "+S.MAX_ITEMS+" Plätzen belegt");
  const consent=E("label","shortcut-consent");
  const checkbox=E("input");checkbox.type="checkbox";checkbox.checked=state.persist;
  checkbox.setAttribute("aria-label","Shortcuts und persönliche Einstellungen dauerhaft nur in diesem Browser speichern");
  checkbox.addEventListener("change",()=>{
    state.persist=checkbox.checked;
    window.PoliticsFeedSubscriptions.setStorage(state.persist);
    if(state.persist)persist();
    else try{localStorage.removeItem(storageKey)}catch{}
    render();
  });
  append(consent,checkbox,E("span","","Shortcuts und weitere Einstellungen lokal speichern"));
  append(toolrow,counter,consent);view.append(toolrow);
  view.append(E("p","shortcut-privacy",state.persist?
    "Lokale Speicherung ist ausdrücklich aktiviert. Sie können sie unter Einstellungen jederzeit löschen.":
    "Ohne diese Zustimmung gelten eigene Shortcuts nur für die laufende Sitzung; nach einem neuen App-Start stehen wieder die drei Beispiele bereit."));
  const list=E("div","shortcut-grid");
  if(!state.youtubeShortcuts.length)list.append(E("p","empty","Sie haben alle Shortcuts entfernt. Sie können eigene hinzufügen oder die drei Beispiele wiederherstellen."));
  const showError=(node,text)=>{node.textContent=text;node.hidden=!text};
  for(let index=0;index<state.youtubeShortcuts.length;index++){
    const item=state.youtubeShortcuts[index];
    const card=E("article","shortcut-card");
    const head=E("div","shortcut-card-heading");
    const text=E("div","shortcut-card-title");
    append(text,E("span","shortcut-position","SHORTCUT "+String(index+1).padStart(2,"0")),
      E("h3","",item.label));
    head.append(text);
    if(item.exampleShare!==null)head.append(E("span","shortcut-share",item.exampleShare+" % · "+item.scope));
    else head.append(E("span","shortcut-own","Eigene Auswahl"));
    card.append(head);
    card.append(E("p","shortcut-query",item.query));
    const actions=E("div","shortcut-actions");
    actions.append(A("YouTube-Suche öffnen ↗",S.youtubeUrl(item.query),"btn primary small"));
    actions.append(B("Bearbeiten",()=>{state.shortcutEditing=state.shortcutEditing===item.id?null:item.id;render()},"btn small"));
    const up=B("Nach oben",()=>{state.youtubeShortcuts=S.move(state.youtubeShortcuts,item.id,-1);persist();render()},"btn small");
    up.disabled=index===0;actions.append(up);
    const down=B("Nach unten",()=>{state.youtubeShortcuts=S.move(state.youtubeShortcuts,item.id,1);persist();render()},"btn small");
    down.disabled=index===state.youtubeShortcuts.length-1;actions.append(down);
    actions.append(B("Entfernen",()=>{state.youtubeShortcuts=S.remove(state.youtubeShortcuts,item.id);state.shortcutEditing=null;persist();render()},"btn small shortcut-remove"));
    card.append(actions);
    if(state.shortcutEditing===item.id){
      const form=E("form","shortcut-edit-form");form.setAttribute("aria-label","YouTube-Shortcut bearbeiten");
      const nameLabel=E("label","shortcut-field");nameLabel.append(E("span","","Bezeichnung"));
      const name=E("input","field");name.type="text";name.maxLength=S.MAX_LABEL;name.required=true;name.value=item.label;
      name.setAttribute("aria-label","Shortcut-Bezeichnung bearbeiten");
      nameLabel.append(name);
      const queryLabel=E("label","shortcut-field");queryLabel.append(E("span","","YouTube-Suchbegriffe"));
      const query=E("input","field");query.type="text";query.maxLength=S.MAX_QUERY;query.required=true;query.value=item.query;
      query.setAttribute("aria-label","Shortcut-Suchbegriffe bearbeiten");
      queryLabel.append(query);
      const error=E("p","shortcut-error");error.hidden=true;
      const save=E("button","btn primary small","Änderungen übernehmen");save.type="submit";
      form.addEventListener("submit",ev=>{
        ev.preventDefault();const result=S.update(state.youtubeShortcuts,item.id,name.value,query.value);
        if(!result.ok){showError(error,result.error);return}
        state.youtubeShortcuts=result.items;state.shortcutEditing=null;persist();render();
      });
      append(form,nameLabel,queryLabel,error,save);card.append(form);
    }
    list.append(card);
  }
  view.append(list);
  const composer=E("form","shortcut-composer");
  append(composer,E("div","eyebrow","MEIN NÄCHSTER SHORTCUT"),
    E("h2","","Weitere YouTube-Suche anlegen"),
    E("p","note","Lege eine freie Bezeichnung und beliebige politische oder andere Suchwörter fest. Du entscheidest, welcher Shortcut oben steht."));
  const fields=E("div","shortcut-composer-fields");
  const nameLabel=E("label","shortcut-field");nameLabel.append(E("span","","Kurzname"));
  const name=E("input","field");name.type="text";name.maxLength=S.MAX_LABEL;name.required=true;
  name.placeholder="z. B. Landespolitik Hamburg";name.setAttribute("aria-label","Neuer Shortcut-Name");nameLabel.append(name);
  const queryLabel=E("label","shortcut-field");queryLabel.append(E("span","","YouTube-Suchbegriffe"));
  const query=E("input","field");query.type="text";query.maxLength=S.MAX_QUERY;query.required=true;
  query.placeholder="z. B. Hamburger Bürgerschaft aktuelle Debatte";query.setAttribute("aria-label","Neue YouTube-Suchbegriffe");queryLabel.append(query);
  append(fields,nameLabel,queryLabel);composer.append(fields);
  const error=E("p","shortcut-error");error.hidden=true;
  const add=E("button","btn primary","Shortcut hinzufügen");add.type="submit";
  add.disabled=state.youtubeShortcuts.length>=S.MAX_ITEMS;
  composer.addEventListener("submit",ev=>{
    ev.preventDefault();
    const id="custom-"+Date.now().toString(36)+"-"+Math.floor(Math.random()*1e8).toString(36);
    const result=S.add(state.youtubeShortcuts,name.value,query.value,id);
    if(!result.ok){showError(error,result.error);return}
    state.youtubeShortcuts=result.items;persist();render();
  });
  append(composer,error,add);
  const reset=B("Drei Beispiele wiederherstellen",()=>{
    state.youtubeShortcuts=S.defaults();state.shortcutEditing=null;persist();render();
  },"btn outline");
  const resetHint=E("p","shortcut-reset-hint","Setzt die gesamte Shortcut-Liste zurück. Eigene Einträge werden dabei entfernt.");
  append(composer,reset,resetHint);view.append(composer);
  view.append(info("Jeder Shortcut öffnet nur eine YouTube-Suchergebnisseite nach Ihrem Klick. Es werden keine Suchergebnisse, Trends, Views oder politischen Profile erfasst oder vorab abgerufen."));
}

function partyHistoryPanel(country,query){
  const p=E("details","panel party-history-panel");
  const data=partyHistoryDirectory,labels={foundation:"Gründung",merger:"Zusammenschluss",split:"Abspaltung",rename:"Namenswechsel",dissolution:"Auflösung"};
  p.append(E("summary","","Historische Parteienentwicklung"),info("Historische Ereignisse und damalige Namen mit Quellenbeleg. Eine Namensähnlichkeit begründet keine rechtliche Nachfolge, aktuelle Parteizulassung oder Identität mit einem Katalogeintrag."));
  if(!data){p.append(info("Historische Parteidaten sind derzeit nicht verfügbar."));return p;}
  const filter=E("select","field");filter.setAttribute("aria-label","Historischen Ereignistyp auswählen");
  filter.append(new Option("Alle Ereignistypen","ALL"));for(const [kind,label] of Object.entries(labels))filter.append(new Option(label,kind));
  const status=E("p","note");status.setAttribute("role","status");const list=E("div","party-history-list");p.append(filter,status,list);
  function paint(){
    const rows=window.PoliticsPartyHistory.search(data,{country,query,kind:filter.value});
    status.textContent=rows.length+" dokumentierte Ereignisse · Datenstand "+data.checked_on;list.replaceChildren();
    if(!rows.length){list.append(info("Für diese Auswahl sind noch keine historischen Ereignisse erfasst."));return;}
    let shown=0;
    function add(){
      const part=rows.slice(shown,shown+20),more=list.querySelector(".party-history-more");if(more)more.remove();
      for(const r of part){
        const card=E("article","party-history-event");
        card.append(E("h3","",countryName(r.country)+" · "+labels[r.kind]),info(r.event_on+(r.precision==="month"?" · Monatsangabe":r.precision==="year"?" · Jahresangabe":"")));
        const flow=E("div","party-history-flow");
        const before=E("div","party-history-side");for(const name of r.before)before.append(E("p","",name));
        const after=E("div","party-history-side");for(const name of r.after)after.append(E("p","",name));
        if(r.before.length)flow.append(before);
        if(r.before.length&&r.after.length)flow.append(E("span","party-history-arrow","→"));
        if(r.after.length)flow.append(after);
        card.append(flow,info(r.scope_note),A(r.source.authority+" ↗",r.source.url,"btn outline"),info("Quellenprüfung: "+r.source.checked_on));list.append(card);
      }
      shown+=part.length;if(shown<rows.length)list.append(B("Weitere Ereignisse anzeigen",add,"btn outline party-history-more"));
    }
    add();
  }
  filter.addEventListener("change",paint);paint();return p;
}

function partyResearchPanel(entry,register,research){
  const panel=E("details","registration-research");
  panel.append(E("summary","",L("partyResearchOpen")));
  panel.open=state.partyResearchId===entry.id;
  function populate(){
    const number=new Intl.NumberFormat(uiLocale());
    const share=new Intl.NumberFormat(uiLocale(),{style:"percent",maximumFractionDigits:2});
    const signed=new Intl.NumberFormat(uiLocale(),{signDisplay:"exceptZero",maximumFractionDigits:2});
    const date=new Intl.DateTimeFormat(uiLocale(),{dateStyle:"medium",timeZone:"UTC"});
    const calendarDay=day=>date.format(new Date(day));
    const evidence=research.elections(entry,internationalElections,electionCalendar.parliaments);
    const elections=E("section","registration-research-elections");
    elections.append(E("h4","",L("partyResearchElections")));
    if(!evidence.length)elections.append(info(L(entry.parent_id?"partyResearchBranchUnavailable":"partyResearchElectionUnavailable")));
    const editions=evidence.filter(result=>result.kind==="archive");
    if(editions.length>=2&&editions[0].vote===editions[1].vote){
      const [latest,past]=editions;
      elections.append(E("p","note research-election-comparison",L("partyResearchComparison",{
        date:calendarDay(past.date),points:signed.format((latest.share-past.share)*100),seats:signed.format(latest.row.seats-past.row.seats)
      })));
    }
    const records=E("ul","research-evidence-list");
    for(const result of evidence){
      const item=E("li","research-election");
      const voteLabel=L(result.vote==="party"?"archivePartyVotes":"archiveCandidateVotes");
      const metrics=E("dl","research-election-metrics");
      for(const [label,value] of [[L("archiveSeats"),number.format(result.row.seats)],
        ...(result.share===null?[]:[[voteLabel,number.format(result.row.votes)],[L("archiveShare"),share.format(result.share)]])]){
        const metric=E("div");metric.append(E("dt","",label),E("dd","",value));metrics.append(metric);
      }
      const basis={full_name:"partyResearchFullName",short_name:"partyResearchShortName",former_name:"partyResearchFormerName"};
      item.append(E("strong","",L("archiveElectionDate",{date:calendarDay(result.date)})),metrics);
      if(result.share!==null){
        const meter=E("meter");meter.max=1;meter.value=result.share;meter.setAttribute("aria-hidden","true");item.append(meter);
      }
      item.append(info(L(basis[result.basis],{name:result.row.name})));
      const links=E("div","party-actions");
      links.append(B(L("partyResearchViewResult"),()=>{
        if(result.kind==="archive"){
          state.electionTab="results";
          Object.assign(electionSelection,{country:register.country,archiveDate:result.date,archiveArea:null,archiveMetric:"votes"});
        }else{
          state.electionTab="parliaments";state.parliamentCountry=register.country;
        }
        changeView("elections");
        const row=[...view.querySelectorAll(".international-election tbody tr, .parliament-seats tbody tr")]
          .find(row=>row.querySelector("th")?.textContent===result.row.name);
        if(row){row.classList.add("research-result-focus");row.tabIndex=-1;row.focus();}
      },"btn small"),A(result.source.authority+" ↗",result.source.url,"external"));
      if(result.kind==="parline")links.append(A("CC BY-NC-SA 4.0",electionCalendar.parliaments.licence,"external"));
      if(result.rename)links.append(A(L("partyResearchRenameEvidence"),result.rename.source.url,"external"));
      item.append(links);records.append(item);
    }
    if(evidence.length)elections.append(records);
    const mentions=E("section","registration-research-news");
    mentions.append(E("h4","",L("partyResearchHeadlines")),info(L("partyResearchHeadlineScope",{country:countryName(register.country)})));
    const results=research.headlines(entry,newsArticlePool().filter(article=>allowedSource(article.source_id))).slice(0,4);
    if(!results.length)mentions.append(info(L("partyResearchNoHeadlines")));
    const titles=E("ul","research-evidence-list");
    for(const {article,name} of results){
      const item=E("li","research-headline");
      item.append(HeadlineReader.link(article),info(articlePublisher(article,catalogSource(article))+" · "+newsTime(article)),
        info(L("partyResearchHeadlineName",{name})));titles.append(item);
    }
    if(results.length)mentions.append(titles);
    mentions.append(B(L("partyResearchLive"),()=>{
      changeView("news");window.PoliticsLiveResearch?.prepare('"'+entry.name.replace(/"/g,"")+'"',register.country);
    },"btn outline"));
    panel.append(elections,mentions);
  }
  panel.addEventListener("toggle",()=>{
    if(!panel.isConnected)return;
    if(panel.open){state.partyResearchId=entry.id;if(panel.children.length===1)populate();}
    else if(state.partyResearchId===entry.id)state.partyResearchId=null;
  });
  return panel;
}

function partyRegistrationView(){
  const registers=partyRegistrationDirectory?.registers||[];
  const panel=E("section","panel party-registration");
  view.append(hero("",L("partyRegistrationTitle"),L("partyRegistrationLead")),liveCatalogBar("parties"),panel);
  if(!registers.length){panel.append(info(L("partyRegistrationUnavailable")));return;}
  const filters=state.partyRegistrationFilters||={country:"ALL",kind:"all",query:""};
  const research=new Map();
  if(filters.country!=="ALL"&&!registers.some(register=>register.country===filters.country))filters.country="ALL";
  const controls=E("div","party-evidence-filters"),sources=E("div","party-registration-sources");
  const sourceDisclosure=E("details","registry-panel party-registration-provenance"),sourceSummary=E("summary","registry-summary");
  sourceDisclosure.append(sourceSummary,sources);
  const status=E("p","note"),list=E("div","party-catalog");status.setAttribute("role","status");
  const format=new Intl.DateTimeFormat(uiLocale(),{dateStyle:"medium",timeZone:"UTC"});
  const localDate=day=>format.format(new Date(day));
  for(const [key,label,options] of [
    ["country","chooseCountry",[["ALL",L("partyRegistrationAllCountries")],...registers.map(r=>[r.country,countryName(r.country)]).sort((a,b)=>a[1].localeCompare(b[1],uiLocale()))]],
    ["kind","partyRegistrationKind",[["all",L("partyRegistrationAllKinds")],["party",L("partyRegistrationParty")],["branch",L("partyRegistrationBranch")]]]
  ]){
    const wrap=E("label","party-evidence-control"),select=E("select","field");select.dataset.registrationFilter=key;
    for(const [value,label] of options)select.append(new Option(label,value));
    select.value=filters[key];select.addEventListener("change",()=>{
      filters[key]=select.value;
      if(key==="country")paintSources();
      paint();
    });
    wrap.append(E("span","",L(label)),select);controls.append(wrap);
  }
  const field=E("label","party-evidence-control"),input=E("input","search-field");
  input.type="search";input.maxLength=500;input.value=filters.query;input.dataset.registrationFilter="query";
  input.placeholder=L("partyRegistrationPlaceholder");input.addEventListener("input",()=>{filters.query=input.value;paint()});
  field.append(E("span","",L("partyRegistrationSearch")),input);controls.append(field);
  const pageSize=30;
  let matches=[],shown=0;
  const more=B(L("partyRegistrationMore"),()=>appendEntries(true),"btn outline party-registration-more");
  panel.append(controls,sourceDisclosure,status,list,more);
  function appendEntries(focus){
    let first;
    for(const {entry,register,parentName} of matches.slice(shown,shown+pageSize)){
      const card=E("article","party-entry registration-entry"),heading=E("h3","",entry.name);
      card.dataset.registrationId=entry.id;first??=heading;
      const meta=E("div","party-registration-meta");
      meta.append(badge(flag(register.country)+" "+countryName(register.country),"muted"),
        badge(L(parentName?"partyRegistrationBranch":"partyRegistrationParty")));
      card.append(heading,meta);
      if(entry.short_name&&entry.short_name!==entry.name)card.append(info(entry.short_name));
      if(parentName)card.append(info(L("partyRegistrationParent",{party:parentName})));
      if(entry.registered_on)card.append(info(L("partyRegistrationSince",{date:localDate(entry.registered_on)})));
      if(!research.has(register.country))research.set(register.country,window.PoliticsPartyRegistration.research(register,partyHistoryDirectory));
      card.append(A(L("partyRegistrationSource"),register.source.url,"external"),partyResearchPanel(entry,register,research.get(register.country)));list.append(card);
    }
    shown=Math.min(shown+pageSize,matches.length);more.hidden=shown>=matches.length;
    status.textContent=L("partyRegistrationResults",{shown,total:matches.length});
    if(focus&&first){first.tabIndex=-1;first.focus({preventScroll:true})}
  }
  function paintSources(){
    const active=registers.filter(register=>filters.country==="ALL"||filters.country===register.country);
    sourceSummary.textContent=L("partyAuthorities",{count:active.length});
    sourceDisclosure.open=filters.country!=="ALL";
    sources.replaceChildren(...active.map(register=>{
      const block=E("article","party-registration-source"),source=register.source;
      const scope={national:"partyRegistrationNational",federal:"partyRegistrationFederal",federal_with_branches:"partyRegistrationFederalBranches"};
      block.append(E("h3","",flag(register.country)+" "+countryName(register.country)),
        info(L(scope[register.scope])),info(L("partyRegistrationChecked",{date:localDate(register.checked_on)})));
      if(source.edition_on)block.append(info(L("partyRegistrationEdition",{date:localDate(source.edition_on)})));
      block.append(A(source.authority+" ↗",source.url,"external"));
      if(source.terms_url)block.append(A(L("partyRegistrationTerms"),source.terms_url,"external"));
      return block;
    }));
  }
  function paint(){
    matches=window.PoliticsPartyRegistration.search(registers,filters,countryName)
      .sort((a,b)=>countryName(a.register.country).localeCompare(countryName(b.register.country),uiLocale())||a.entry.name.localeCompare(b.entry.name,uiLocale()));
    list.replaceChildren();shown=0;
    if(!matches.length)list.append(E("p","empty",L("partyRegistrationNoMatches")));
    appendEntries(false);
  }
  paintSources();paint();
}

function parties(){
  const tabs=E("nav","party-subtabs");tabs.setAttribute("aria-label",L("partyTabs"));
  for(const [id,label] of [["catalog",L("partyCatalogTab")],["registration",L("partyRegistrationTab")],["shortcuts","YouTube-Shortcuts"]]){
    const b=B(label,()=>{state.partySubtab=id;state.shortcutEditing=null;render()},"party-subtab"+(state.partySubtab===id?" active":""));
    b.setAttribute("aria-current",state.partySubtab===id?"page":"false");tabs.append(b);
  }
  view.append(tabs);
  if(state.partySubtab==="shortcuts"){youtubeShortcutsView();return}
  if(state.partySubtab==="registration"){partyRegistrationView();return}
  view.append(hero("PARTY INTELLIGENCE · OPEN WORLD REGISTRY",L("partyCatalogTitle"),L("partyCatalogDescription")));
  view.append(liveCatalogBar("parties"));
  const stats=E("div","stats");
  append(stats,
    stat(L("partyCountriesWithNames"),partyCoverage.countries_with_candidate_entries||0,L("partyIncompleteCount")),
    stat(L("partyDocumentedNames"),partyRegistry.parties.length,L("partyCheckStatus")),
    stat(L("partyReviewedStatus"),partyCoverage.reviewed_party_entries||0,L("partyNoAutomaticStatus")));
  view.append(stats);
  view.append(E("div","warning",L("partyCoverageWarning",{count:195-partyCoverage.countries_with_candidate_entries})));
  const controls=E("form","toolbar party-controls");
  const country=E("select","field");country.id="party-country";
  country.setAttribute("aria-label",L("partyCatalogCountry"));
  country.append(new Option(L("all195"),"ALL"));
  const nameCounts=new Map((partyCoverage.country_rows||[]).map(row=>[row.country,row.candidate_records]));
  for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))
    country.append(new Option(nameCounts.get(code)?L("partyCountryOption",{country:countryName(code),count:nameCounts.get(code)}):L("partyCountryMissing",{country:countryName(code)}),code));
  country.value=state.partyCountry;
  country.addEventListener("change",()=>{state.partyCountry=country.value;state.partyFocus=null;render();document.getElementById("party-country")?.focus({preventScroll:true})});
  const input=E("input","search-field");input.type="search";input.id="party-search";
  input.placeholder=L("partySearchHint");input.value=state.partySearch;input.maxLength=500;
  input.setAttribute("aria-label",L("partyCatalogSearch"));
  controls.addEventListener("submit",ev=>{ev.preventDefault();state.partySearch=input.value.trim();state.partyFocus=null;render();document.getElementById("party-search")?.focus({preventScroll:true})});
  const button=E("button","btn primary",L("partySearchButton"));button.type="submit";
  append(controls,country,input,button);view.append(controls);
  const extra=E("div","party-evidence-filters");
  for(const [property,label,values] of [["partyEvidenceKind","partyEvidenceFilter",[["all","partyAllEvidence"],["registered_name","partyFilterRegistered"],["parliamentary_label","partyFilterParliament"],["electoral_label","partyFilterElectoral"],["manifesto_directory_name","partyFilterManifesto"]]],["partyReview","partyReviewFilter",[["all","partyAllReview"],["scheduled","partyReviewScheduled"],["due","partyReviewDue"],["unknown","partyReviewUnknown"]]]]){
    const wrap=E("label","party-evidence-control"),select=E("select","field");wrap.append(E("span","note",L(label)));select.setAttribute("aria-label",L(label));select.dataset.partyFilter=property;
    for(const [value,key] of values)select.append(new Option(L(key),value));select.value=state[property];select.addEventListener("change",()=>{state[property]=select.value;state.partyFocus=null;render();view.querySelector('[data-party-filter="'+property+'"]')?.focus({preventScroll:true})});wrap.append(select);extra.append(wrap);
  }view.append(extra,info(L("partyReviewMeaning")));
  if(state.partySearch||state.partyCountry!=="ALL"||state.partyEvidenceKind!=="all"||state.partyReview!=="all")controls.append(B(L("resetFilters"),()=>{state.partySearch="";state.partyCountry="ALL";state.partyEvidenceKind="all";state.partyReview="all";state.partyFocus=null;partyPageKey="";render();document.getElementById("party-search")?.focus({preventScroll:true})},"btn outline party-reset"));
  const row=partyCoverage.country_rows?.find(x=>x.country===state.partyCountry);
  const coverage=E("div","country-brief");
  append(coverage,E("div","eyebrow","COUNTRY PARTY COVERAGE"));
  append(coverage,E("h2","",state.partyCountry==="ALL"?L("all195"):countryName(state.partyCountry)));
  const facts=E("div","country-brief-stats");
  for(const [label,num] of [[L("partyFoundNames"),state.partyCountry==="ALL"?partyRegistry.parties.length:row?.candidate_records??0],
    [L("partyReviewedRecords"),state.partyCountry==="ALL"?partyCoverage.reviewed_party_entries||0:row?.reviewed_records??0],
    [L("partyStartedCountries"),partyCoverage.countries_with_candidate_entries||0]]){
      const cell=E("div","country-brief-stat");append(cell,E("span","",label),E("strong","",num));facts.append(cell);
  }
  coverage.append(facts);
  coverage.append(info(state.partyCountry!=="ALL"&&row?.coverage_status==="not_started"?L("partyNoCountryCatalog"):L("partyIncompleteSource")));
  const official=partyRegistrationDirectory?.registers.find(register=>register.country===state.partyCountry);
  if(official)coverage.append(B(L("partyRegistrationOpenCountry"),()=>{
    state.partyRegistrationFilters={country:official.country,kind:"all",query:""};state.partySubtab="registration";render();
    view.querySelector('[data-registration-filter="query"]')?.focus();
  },"btn outline"));
  if(state.partyCountry!=="ALL" && electionCalendar.parliaments?.records.some(item=>item.country===state.partyCountry)){
    controls.after(B(L("parlCountryLink",{country:countryName(state.partyCountry)}),()=>{
      state.parliamentCountry=state.partyCountry;state.electionTab="parliaments";changeView("elections");
    },"btn outline party-parliament-link"));
  }
  view.append(coverage,partyHistoryPanel(state.partyCountry,state.partySearch));
  const primary=E("details","registry-panel");primary.open=state.partyCountry!=="ALL";
  const relevantRegisters=partyRegisters.registries.filter(x=>state.partyCountry==="ALL"||x.country===state.partyCountry);
  primary.append(E("summary","registry-summary",L("partyAuthorities",{count:relevantRegisters.length})));
  if(!relevantRegisters.length)primary.append(info(L("partyNoAuthority")));
  else for(const entry of relevantRegisters){
    const row=E("div","registry-row");
    append(row,A(entry.authority+" · "+entry.title+" ↗",entry.url,"external"),
      E("p","note",entry.national_scope));
    primary.append(row);
  }
  primary.append(E("p","media-note",L("partyAuthorityScope")));
  view.append(primary);
  const relevant=window.PoliticsParties.search(partyRegistry.parties,state.partySearch,state.partyCountry,countryName,{kind:state.partyEvidenceKind,review:state.partyReview});
  const pageKey=JSON.stringify([state.partyCountry,state.partySearch,state.partyEvidenceKind,state.partyReview]);
  if(pageKey!==partyPageKey){partyPageKey=pageKey;partyVisibleCount=60}
  view.append(headline(L("partyNamesHeading"),L("partyResultSummary",{count:relevant.length,wiki:new Set(wikipediaLinks.direct_article_links.map(x=>x.party_id)).size})));
  const records=E("div","party-catalog");
  if(!relevant.length)records.append(E("div","empty",L("partyNoEntries")));
  function partyEntry(party){
    const box=E("article","party-entry compact-party-entry");box.dataset.partyId=party.id;
    const top=E("div","party-entry-head");
    const body=E("div");
    const jurisdiction={national:"partyJurisdictionNational",regional:"partyJurisdictionRegional"}[party.jurisdiction]||"partyJurisdictionUnknown";
    const evidence={parliamentary_label:"partyParliamentLabel",registered_name:"partyRegisteredLabel",manifesto_directory_name:"partyManifestoLabel",electoral_label:"partyElectoralLabel"}[party.entity_kind]||"partyNameCandidate";
    append(body,E("h3","",party.official_name),info((party.short_name||"–")+" · "+countryName(party.country)+" · "+L(jurisdiction)),E("p","note party-evidence-kind",L(evidence)));
    if(party.source.election_on)body.append(E("p","note party-election-reference",L("partyElectionReference",{date:party.source.election_on})));
    const mark=E("span","party-monogram",party.short_name||flag(party.country));mark.setAttribute("aria-hidden","true");append(top,mark,body,badge(flag(party.country)+" "+countryName(party.country),"muted"),badge(L("partyUnverified"),"warn"));box.append(top);
    const details=E("details","party-entry-details");details.open=state.partyFocus===party.id;details.append(E("summary","",L("partyOpenResearch")));box.append(details);
    function populateDetails() {
      if (!details.open) return;
      details.removeEventListener("toggle", populateDetails);
      if(party.source.scope_note)details.append(E("p","note party-source-scope",L("partySourceScope")+": "+party.source.scope_note));
      if(party.source.edition_on)details.append(E("p","note party-source-edition",L("partySourceEdition",{date:party.source.edition_on})));
      if(party.source.type==="inter_parliamentary_election_report")details.append(E("p","note party-interparliamentary",L("partyIpuSource")));
      const reviewState=window.PoliticsParties.reviewState(party);details.append(E("p","note party-review-state",L({scheduled:"partyReviewScheduled",due:"partyReviewDue",unknown:"partyReviewUnknown"}[reviewState])));
      if(party.source.retrieval==="indexed_primary_source")details.append(E("p","note party-source-retrieval",L("partyIndexedSource")));
      const tags=E("div","party-tags");
      for(const term of party.search_tags.slice(0,7)){
        const chip=E("span","party-term",term.term);chip.title=L("partyLiteralTerm");
        tags.append(chip);
      }details.append(tags);
      const actions=E("div","party-actions");
      actions.append(A(L("partyEvidenceLink"),party.source.url,"btn small"));
      actions.append(A(L("partyResearchNews"),searchUrl(window.PoliticsParties?window.PoliticsParties.query(party):party.official_name+" Partei"),"btn small"));
      actions.append(A(L("partyResearchSocial"),searchUrl(window.PoliticsParties?window.PoliticsParties.query(party,"social"):party.official_name+" offizielle Social-Kanäle"),"btn small"));
      actions.append(B(L("partyCheckRss"),()=>{state.partyFocus=state.partyFocus===party.id?null:party.id;render()},"btn small"));
      actions.append(B(L("partyInNewsroom"),()=>{state.newsParty=party.id;state.newsVisibleCount=null;changeView("news")},"btn small party-newsroom-link"));
      actions.append(B(L("partyResearchLive"),()=>{changeView("news");window.PoliticsLiveResearch?.prepare('"'+party.official_name.replace(/"/g,"")+'"',party.country)},"btn small"));
      details.append(actions);
      details.append(partyMediaResearch(party));
      details.append(E("p","party-meta",L("partySourceMeta",{date:party.source.accessed_on,next:party.review?.next_check_on||"–"})));
      if(state.partyFocus===party.id){
        const matched=(window.PoliticsParties?news.articles.filter(a=>!a.stale&&allowedSource(a.source_id)&&getPartyMatcher().find(a.title,{country:party.country,limit:200}).some(hit=>hit.id===party.id)):[]);
        details.append(E("h4","",L("partyRssCount",{count:matched.length})));
        details.append(info(L("partyMentionDisclaimer")));
        if(!matched.length)details.append(E("div","empty",L("partyNoRss")));
        else for(const a of matched.slice(0,12))details.append(articleItem(a));
      }
    }
    if (details.open) populateDetails();
    else details.addEventListener("toggle", populateDetails);
    return box;
  }
  function appendEntries(start,end){const fragment=document.createDocumentFragment();for(const party of relevant.slice(start,end))fragment.append(partyEntry(party));records.append(fragment)}
  appendEntries(0,partyVisibleCount);
  view.append(records);
  if(relevant.length){
    const paging=E("div","more-parties");
    const status=E("p","note",L("partyPageCount",{shown:Math.min(partyVisibleCount,relevant.length),total:relevant.length}));status.setAttribute("role","status");
    const more=B(L("partyShowMore"),()=>{
      const before=records.children.length,end=Math.min(before+60,relevant.length);
      appendEntries(before,end);partyVisibleCount=end;
      status.textContent=L("partyPageCount",{shown:end,total:relevant.length});
      more.hidden=end>=relevant.length;
      const heading=records.children[before]?.querySelector("h3");if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
    },"btn outline");more.hidden=partyVisibleCount>=relevant.length;
    paging.append(status,more);view.append(paging);
  }
  view.append(headline(L("partyPersonalWatch"),L("partyWatchConsent")));
  const personal=E("details","panel party-watch");personal.append(E("summary","",L("partyWatchTerms",{count:state.watch.length})));
  const form=E("form","inline-form");const field=E("input","field");field.maxLength=90;field.placeholder=L("partyOwnName");field.setAttribute("aria-label",L("partyOwnTerm"));
  form.addEventListener("submit",ev=>{ev.preventDefault();const name=field.value.trim();if(name&&!state.watch.includes(name)&&state.watch.length<30){state.watch.push(name);persist();render()}});
  const add=E("button","btn",L("partyAddTerm"));add.type="submit";append(form,field,add);personal.append(form);
  for(const name of state.watch){const p=E("div","list-row");append(p,E("span","",name),B(L("partyRemoveTerm"),()=>{state.watch=state.watch.filter(v=>v!==name);persist();render()},"btn small"));personal.append(p)}
  view.append(personal);
  view.append(headline(L("partySourcesCoverage")));
  const docs=E("div","links");
  docs.append(A(L("partyCountryCoverageLink"),"https://github.com/chekento/politicsfeed/blob/main/docs/PARTY-COVERAGE.md"));
  docs.append(A(L("partyDataModelLink"),"https://github.com/chekento/politicsfeed/blob/main/docs/PARTIES.md"));
  view.append(docs);
  view.append(createResearch("offizielle Parteienlisten Wahlbehörde "+(state.partyCountry==="ALL"?"weltweit":countryName(state.partyCountry))));
}
function sourceReliabilityPanel(){
  const panel=E("section","reliability-panel");
  append(panel,E("div","eyebrow","SOURCE HEALTH · DATENQUALITÄT"),E("h3","","Verlässlichkeit der Abrufe"));
  const history=Object.entries(sourceHistory.days||{}).sort((a,b)=>a[0].localeCompare(b[0])).slice(-14);
  const active=news.sources.filter(x=>x.state!=="disabled");
  const critical=active.filter(x=>Number(x.consecutive_failures||0)>=3);
  const last=history.length?history[0][0]:"Noch keine gespeicherten Tageswerte";
  panel.append(info("Tatsächlich beobachtete Abrufe seit Einführung des Verlaufs (maximal 180 Tage). Keine nachträglich erfundene Uptime. Server-Ausfälle und 403/429 bleiben sichtbar; die übrigen Quellen werden weiter verarbeitet."));
  const summary=E("div","health-stats");
  for(const [label,value] of [
     ["Aktuell ausgefallene Feeds",active.filter(x=>x.state!=="ok").length],
     ["≥3 Fehlerläufe in Folge",critical.length],
     ["Tage mit Beobachtungen",history.length],
  ]){
    const c=E("div","health-stat");
    append(c,E("span","",label),E("strong","",value));summary.append(c);
  }
  panel.append(summary);
  if(!history.length){panel.append(E("p","empty","Noch keine historische Messreihe vorhanden. Der nächste erfolgreiche RSS-Abruf legt den ersten Datentag an."));return panel}
  const timeline=E("div","health-timeline");
  for(const [day,detail] of history){
    const values=Object.values(detail.sources||{});
    const ok=values.reduce((sum,x)=>sum+Number(x.ok||0),0);
    const errors=values.reduce((sum,x)=>sum+Number(x.failed||0)+Number(x.blocked||0)+Number(x.rate_limited||0)+Number(x.invalid||0),0);
    const total=ok+errors;
    const entry=E("div","health-day");
    append(entry,E("span","health-day-label",day.slice(5)),E("strong","",total?Math.round(100*ok/total)+" %":"–"));
    const bar=E("div","health-track"),fill=E("div","health-fill");
    fill.style.width=total?(100*ok/total)+"%":"0%";
    bar.title=day+": "+ok+" erfolgreiche von "+total+" tatsächlich ausgeführten Feed-Abfragen";
    bar.append(fill);entry.append(bar);timeline.append(entry);
  }
  panel.append(timeline);
  panel.append(E("p","media-note","Die Balken zeigen Feed-Abruf-Erfolg, NICHT die Qualität der Berichterstattung und nicht den Anteil aller verfügbaren politischen Nachrichten."));
  return panel;
}

function confirmSourceAction(name,onConfirm,onCancel=()=>{}){
  const dialog=E("dialog","confirm-source");
  const title=E("h2","","Quelle wirklich entfernen?");title.id="confirm-source-title";dialog.setAttribute("aria-labelledby",title.id);
  const explanation=E("p","",name+" wird ausschließlich aus Ihrer persönlichen Ansicht entfernt. Das zentrale Quellenregister bleibt unverändert.");
  const buttons=E("div","confirm-buttons");
  const dismiss=B("Abbrechen",()=>{dialog.close();onCancel()},"btn outline");
  const approve=B("Ja, Quelle entfernen",()=>{onConfirm();dialog.close()},"btn warn");
  append(buttons,dismiss,approve);append(dialog,title,explanation,buttons);
  dialog.addEventListener("cancel",onCancel);
  dialog.addEventListener("close",()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();dismiss.focus();
}
function sourceToolbox(){
  const box=E("details","source-toolbox");
  box.open=state.sourceToolsOpen;
  box.addEventListener("toggle",()=>{if(box.isConnected)state.sourceToolsOpen=box.open});
  box.append(E("summary","","⚙ Persönliche Quellenwerkzeuge"));
  const content=E("div","source-toolbox-content");
  content.append(info(L("feedToolboxNote")));
  const form=E("form","source-create-form");
  const name=E("input","field");name.type="text";name.maxLength=90;name.required=true;
  name.placeholder="Eigene Quelle · Name";name.setAttribute("aria-label","Eigene Quelle benennen");
  const url=E("input","field");url.type="url";url.maxLength=500;url.required=true;
  url.placeholder="https://beispiel.org/politik.rss";url.setAttribute("aria-label","Eigene Quelle HTTPS URL");
  const msg=E("p","note source-feedback","Nur HTTPS-Domains, keine lokalen Netzwerkadressen oder Zugangsdaten. Maximal 30 persönliche Einträge.");
  const add=E("button","btn primary","Quellenlink hinzufügen");add.type="submit";
  form.addEventListener("submit",ev=>{
    ev.preventDefault();
    const result=window.PoliticsUserSources.add(state.userSources,{name:name.value,url:url.value});
    if(!result.added){msg.textContent="Ungültiger, bereits vorhandener oder überzähliger Quellenlink. Bitte HTTPS-Adresse prüfen.";return}
    state.userSources=result.items;persist();state.sourceToolsOpen=true;render();
  });
  append(form,name,url,add);content.append(form,msg);
  const list=E("div","user-source-list");
  if(!state.userSources.length)list.append(info("Noch keine persönlichen Quellenlinks. Die kuratierten RSS-Feeds bleiben unverändert."));
  for(const item of state.userSources){
    const row=E("div","user-source-item");
    row.dataset.sourceUrl=item.url;
    const description=E("div","user-source-description");
    append(description,E("strong","",item.name),E("small","",new URL(item.url).hostname));
    const actions=E("div","user-source-actions");
    actions.append(A("Website öffnen ↗",item.url,"btn outline"));
    actions.append(B(L("sourceEdit"),()=>editUserSource(item),"btn outline source-edit"));
    actions.append(B(L("feedFetch"),()=>importUserFeed(item,true),"btn primary feed-fetch-button"));
    actions.append(B(L("feedImport"),()=>importUserFeed(item),"btn outline feed-import-button"));
    actions.append(B("Entfernen",()=>confirmSourceAction(item.name,()=>{
      window.PoliticsFeedSubscriptions.remove(item.url);state.userSources=window.PoliticsUserSources.remove(state.userSources,item.url);
      state.sourceToolsOpen=true;persist();render()
    }),"btn warn"));
    const subscription=E("label","feed-subscription-option"),toggle=E("input");toggle.type="checkbox";toggle.className="feed-subscribe";toggle.checked=window.PoliticsFeedSubscriptions.enabled(item.url);toggle.disabled=!state.persist;
    toggle.addEventListener("change",()=>{toggle.checked=window.PoliticsFeedSubscriptions.subscribe(item,toggle.checked);render()});
    subscription.append(toggle,E("span","",L("feedSubscribe")));description.append(subscription);
    const current=window.PoliticsFeedSubscriptions.summary(item.url);if(toggle.checked){const note=E("small","feed-subscription-status",L({waiting:"feedSubWaiting",loading:"feedSubLoading",ok:"feedSubOk",error:"feedSubError"}[current.state]||"feedSubWaiting")+(current.at?" · "+time(current.at):""));note.setAttribute("role","status");description.append(note)}
    append(row,description,actions);list.append(row);
  }
  const cacheLabel=E("label","feed-subscription-option"),cacheToggle=E("input");cacheToggle.type="checkbox";cacheToggle.className="feed-cache-toggle";cacheToggle.checked=window.PoliticsFeedSubscriptions.cache();cacheToggle.disabled=!state.persist;cacheToggle.addEventListener("change",()=>{window.PoliticsFeedSubscriptions.setCache(cacheToggle.checked);render()});cacheLabel.append(cacheToggle,E("span","",L("feedCache")));content.append(cacheLabel,info(L("feedSubscriptionNote")));if(!state.persist)content.append(info(L("feedNeedsStorage")));if(window.PoliticsFeedSubscriptions.storageError())content.append(info(L("feedCacheError")));
  content.append(list);
  const imports=window.PoliticsFeedImport.list();
  if(imports.length){
    const imported=E("section","feed-import-summary");imported.append(E("h3","",L("feedSession")),info(L("feedSessionNote")));
    for(const row of imports){const line=E("div","user-source-item");line.append(E("span","",row.source.name+" · "+row.count+" · "+time(row.imported_at)),B(L("feedRemove"),()=>confirmSourceAction(row.source.name,()=>{window.PoliticsFeedSubscriptions.remove(row.source.url);if(state.newsFeed===row.source.id)state.newsFeed="ALL";render()}),"btn outline"));imported.append(line)}
    content.append(imported);
  }
  content.append(info("Entfernen verlangt immer eine zweite Bestätigung. „Abbrechen“ verändert nichts. Ohne lokale Speicher-Einwilligung gehen die persönlichen Quellenlinks beim Schließen verloren."));
  box.append(content);return box;
}
function importUserFeed(item,online=false){
  window.PoliticsFeedSubscriptions.stop();
  const opener=document.activeElement,dialog=E("dialog","confirm-source feed-import-dialog"),heading=E("h2","",L("feedImportTitle")),form=E("form","feed-import-form"),file=E("input","field feed-import-file"),country=E("select","field"),status=E("p","note"),preview=E("ol","feed-import-preview"),actions=E("div","confirm-buttons");
  if(online)heading.textContent=L("feedFetchTitle");
  heading.id="feed-import-title";dialog.setAttribute("aria-labelledby",heading.id);file.type="file";file.accept=".xml,.rss,.atom,.rdf,application/xml,text/xml,application/rss+xml,application/atom+xml";file.required=true;file.setAttribute("aria-label",L("feedFile"));country.setAttribute("aria-label",L("feedCountry"));country.append(new Option(L("feedUnassigned"),"GLOBAL"));for(const code of ISO)country.append(new Option(countryName(code),code));
  status.setAttribute("role","status");const check=E("button","btn primary",L(online?"feedFetchPreview":"feedPreview"));check.type="submit";const accept=B(L("feedConfirm"),()=>{if(!result)return;try{window.PoliticsFeedImport.commit(result);window.PoliticsFeedSubscriptions.changed(result);state.sourceToolsOpen=true;state.newsVisibleCount=null;render();dialog.close()}catch(e){status.textContent=L(e.message)}},"btn primary");accept.hidden=true;
  let result=null,revision=0,controller=null;
  const invalidate=()=>{controller?.abort();controller=null;result=null;revision++;accept.hidden=true;preview.replaceChildren();status.textContent="";check.disabled=false};file.addEventListener("change",invalidate);country.addEventListener("change",invalidate);
  if(online){file.required=false;file.hidden=true}
  form.append(E("p","note",item.name+" · "+item.url),info(L(online?"feedFetchNote":"feedImportNote")),file,country,check,status,preview);actions.append(B(L("sourceEditCancel"),()=>dialog.close(),"btn outline"),accept);dialog.append(heading,form,actions);
  form.addEventListener("submit",async event=>{
    event.preventDefault();invalidate();const version=revision,selected=file.files?.[0];if(!online&&!selected)return;
    if(selected?.size>window.PoliticsFeedImport.MAX_BYTES){status.textContent=L("feedTooLarge");return}
    controller=new AbortController();const request=controller;check.disabled=true;if(online)status.textContent=L("feedFetching");
    try{
      const xml=online?await window.PoliticsUserFeed.load(item,{signal:request.signal}):await selected.text();
      if(!dialog.isConnected||revision!==version)return;
      result=window.PoliticsFeedImport.parse(xml,item,{country:country.value});
      if(online){result.source.fetched=true;for(const article of result.articles)article.fetched=true}
      status.textContent=L("feedPreviewCount",{count:result.articles.length,skipped:result.skipped});
      for(const article of result.articles.slice(0,12)){const li=E("li");li.append(HeadlineReader.strong(article),E("small","",new URL(article.url).hostname+" · "+newsTime(article)));preview.append(li)}accept.hidden=false;
    }catch(error){if(dialog.isConnected&&revision===version)status.textContent=L(["feedTooLarge","feedEmpty","feedInvalid","feedTimeout","feedRateLimited","feedBlocked","feedFetchFailed","feedBrowserBlocked","feedCancelled","feedBusy"].includes(error.message)?error.message:"feedInvalid")}
    finally{if(dialog.isConnected&&revision===version)check.disabled=false}
  });
  dialog.addEventListener("close",()=>{invalidate();dialog.remove();const row=[...view.querySelectorAll('.user-source-item')].find(el=>el.dataset.sourceUrl===item.url);const target=row?.querySelector(online?'.feed-fetch-button':'.feed-import-button');if(target)target.focus();else if(opener?.isConnected)opener.focus()},{once:true});document.body.append(dialog);dialog.showModal();if(online)check.focus();else file.focus();
}
function editUserSource(item){
  window.PoliticsFeedSubscriptions.stop();
  const dialog=E("dialog","confirm-source source-edit-dialog"),title=E("h2","",L("sourceEdit")),form=E("form","source-create-form");
  title.id="source-edit-title";dialog.setAttribute("aria-labelledby",title.id);
  const name=E("input","field"),url=E("input","field");name.type="text";name.maxLength=90;name.required=true;name.value=item.name;name.setAttribute("aria-label",L("sourceEditName"));
  url.type="url";url.maxLength=500;url.required=true;url.value=item.url;url.setAttribute("aria-label",L("sourceEditUrl"));
  const error=E("p","note source-update-feedback");error.setAttribute("role","alert");
  const actions=E("div","confirm-buttons"),cancel=B(L("sourceEditCancel"),()=>dialog.close(),"btn outline"),save=E("button","btn primary",L("sourceEditSave"));save.type="submit";actions.append(cancel,save);
  let target=item.url;
  form.append(name,url,error,actions);form.addEventListener("submit",ev=>{
    ev.preventDefault();const result=window.PoliticsUserSources.update(state.userSources,item.url,{name:name.value,url:url.value});
    if(!result.updated){error.textContent=L("sourceEditInvalid");return}
    window.PoliticsFeedSubscriptions.remove(item.url);target=window.PoliticsUserSources.validate({name:name.value,url:url.value}).url;state.userSources=result.items;state.sourceToolsOpen=true;persist();render();dialog.close();
  });
  dialog.addEventListener("close",()=>{dialog.remove();const row=[...view.querySelectorAll('.user-source-item')].find(el=>el.dataset.sourceUrl===target);row?.querySelector('.source-edit')?.focus()},{once:true});
  dialog.append(title,info(L("sourceEditNote")),form);document.body.append(dialog);dialog.showModal();name.focus();name.select();
}

function globalCoveragePanel(){
  const data=window.PoliticsSourceAnalytics?.coverageMatrix(ISO,catalog,news,partyCoverage);
  if(!data)return E("div","panel","Länderabdeckung nicht verfügbar.");
  const panel=E("section","panel coverage-workspace");
  panel.append(E("div","eyebrow","GLOBAL COVERAGE · DATENBESTAND"),E("h3","","Weltweite Datenabdeckung"));
  panel.append(info("Die Übersicht zeigt den tatsächlich geladenen Katalog, nicht die politische Vielfalt oder Vollständigkeit eines Landes. Globale Feeds werden nicht als nationale Quellen gezählt."));
  const metrics=E("div","stats");
  metrics.append(stat("Nationale Feeds",data.nationalFeedCountries+"/"+ISO.length,"Länder mit aktiven Quellen"),stat("Erfolgreicher Abruf",data.observedCountries+"/"+ISO.length,"Länder im letzten Snapshot"),stat("Parteibezeichnungen",data.partyCountries+"/"+ISO.length,"Länder mit Einträgen"),stat("Doppelte Datenlücken",data.dualGaps,"Ohne aktive Feeds und Parteieinträge"));
  panel.append(metrics,info("Internationale Feeds: "+data.international+" · Parteien-Abdeckung erfasst: "+data.partyKnownCountries+" von "+ISO.length+" Ländern."));
  const controls=E("div","registry-extra-filters"),filter=E("select","field"),query=E("input","field");filter.setAttribute("aria-label","Länderabdeckung filtern");
  for(const [v,t] of [["all","Alle Länder"],["both","Doppelte Datenlücken"],["news","Ohne aktive nationale Feeds"],["parties","Ohne Parteibezeichnungen"],["unknown","Parteidaten nicht geladen"],["ok","Erfolgreicher Feed-Abruf"]])filter.append(new Option(t,v));
  query.type="search";query.placeholder="Land suchen …";query.setAttribute("aria-label","Länderabdeckung durchsuchen");controls.append(filter,query);panel.append(controls);
  const result=E("p","note");result.setAttribute("role","status");panel.append(result);
  const body=E("div","coverage-list");panel.append(body);
  function paint(){
    const term=query.value.trim().toLocaleLowerCase(uiLocale()),mode=filter.value;
    const rows=data.rows.filter(r=>(mode==="all"||mode==="both"&&r.newsGap&&r.partyGap===true||mode==="news"&&r.newsGap||mode==="parties"&&r.partyGap===true||mode==="unknown"&&r.partyGap===null||mode==="ok"&&r.observedOk>0)&&(!term||[r.country,countryName(r.country)].some(x=>x.toLocaleLowerCase(uiLocale()).includes(term)))).sort((a,b)=>countryName(a.country).localeCompare(countryName(b.country),uiLocale()));
    result.textContent=rows.length+" von "+ISO.length+" Ländern";body.replaceChildren();
    if(!rows.length){body.append(info("Keine Länder für diese Auswahl."));return;}
    for(const r of rows){
      const row=E("article","coverage-country"),head=E("div","coverage-country-heading");
      head.append(E("strong","",countryName(r.country)),E("small","",r.country));row.append(head);
      const counts=E("div","coverage-country-counts");
      for(const [label,value] of [["Aktive Feeds",r.enabled],["Erfolgreiche Abrufe",r.observedOk],["Abrufprobleme",r.observedProblems],["Parteibezeichnungen",r.partyCandidates===null?"–":r.partyCandidates]]){const cell=E("div");cell.append(E("small","",label),E("strong","",value));counts.append(cell);}
      row.append(counts);const buttons=E("div","coverage-country-actions");
      buttons.append(B("Quellen",()=>{state.sourceRegistryCountry=r.country;state.sourceRegistrySearch="";state.sourceRegistryStatus="all";render();document.querySelector(".registry-controls")?.scrollIntoView({block:"start"});},"btn outline"),B("Parteien",()=>{state.partyCountry=r.country;state.partySearch="";state.partyEvidenceKind="all";state.partyReview="all";changeView("parties");},"btn outline"));row.append(buttons);body.append(row);
    }
  }
  filter.addEventListener("change",paint);query.addEventListener("input",paint);paint();return panel;
}

function sources(){
  view.append(hero("SOURCE CONTROL","Quellenanalyse","Eine kuratierte Liste ohne kommerzielle Nachrichten-APIs. Die automatisierte Pipeline ruft ausschließlich explizit konfigurierte öffentliche RSS-/Atom-Feeds ab. Individuelle Ausschlüsse bleiben im Browser."));
  const stats=E("div","stats");append(stats,stat("Registriert",catalog.sources.length,"Quellenkatalog"),stat("Aktiv konfiguriert",catalog.sources.filter(s=>s.enabled).length,"Server-Pipeline"),stat("Aktuell erreichbar",news.sources.filter(s=>s.state==="ok").length,"Letzter Abruf"),stat("Fehlgeschlagen",news.sources.filter(s=>["failed","blocked","rate_limited","invalid"].includes(s.state)).length,"Inkl. Sperren und Rate-Limits"));view.append(stats,sourceReliabilityPanel(),globalCoveragePanel());
  const p=E("div","panel");append(p,E("h3","","Quellen und Abrufstatus"),info("Deaktivieren wirkt nur auf Ihre persönliche Ansicht, nicht auf die serverseitige Aggregation. Die Quellenrechte müssen vor öffentlicher Nutzung im Einzelfall geprüft werden."));
  const controls=E("div","registry-controls"),searchForm=E("form","inline-form"),search=E("input","field");search.type="search";search.value=state.sourceRegistrySearch||"";search.setAttribute("aria-label","Quellenregister durchsuchen");search.placeholder="Quelle oder Land suchen …";
  const submit=E("button","btn outline","Filtern");submit.type="submit";searchForm.append(search,submit);searchForm.addEventListener("submit",event=>{event.preventDefault();state.sourceRegistrySearch=search.value.trim();render()});controls.append(searchForm);
  const statusOf=source=>!source.enabled?"disabled":(news.sources.find(n=>n.id===source.id)?.state||"unknown");
  const isProblem=value=>["failed","blocked","rate_limited","invalid"].includes(value);
  const quick=E("div","registry-status-filters");
  for(const [key,label] of [["all","Alle"],["ok",L("fetchOk")],["problem","Abrufprobleme"],["disabled","Serverseitig aus"]]){
    const count=catalog.sources.filter(s=>key==="all"||(key==="problem"?isProblem(statusOf(s)):statusOf(s)===key)).length;
    const b=B(label+" ("+count+")",()=>{state.sourceRegistryStatus=key;render()},"pill"+(state.sourceRegistryStatus===key?" selected":""));b.setAttribute("aria-pressed",String(state.sourceRegistryStatus===key));b.dataset.sourceStatus=key;quick.append(b);
  }controls.append(quick);p.append(controls);
  const extras=E("div","registry-extra-filters"),countrySelect=E("select","field"),sortSelect=E("select","field");countrySelect.setAttribute("aria-label","Quellen nach Land filtern");countrySelect.append(new Option("Alle Quellengebiete","ALL"),new Option("International","GLOBAL"));for(const code of [...ISO].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))countrySelect.append(new Option(countryName(code),code));countrySelect.value=state.sourceRegistryCountry;countrySelect.addEventListener("change",()=>{state.sourceRegistryCountry=countrySelect.value;render()});sortSelect.setAttribute("aria-label","Quellen sortieren");for(const [value,label] of [["name","Name A–Z"],["volume","Titelanzahl"],["success","Letzter Erfolg"]])sortSelect.append(new Option(label,value));sortSelect.value=state.sourceRegistrySort;sortSelect.addEventListener("change",()=>{state.sourceRegistrySort=sortSelect.value;render()});extras.append(countrySelect,sortSelect,B(L("reset"),()=>{state.sourceRegistrySearch="";state.sourceRegistryStatus="all";state.sourceRegistryCountry="ALL";state.sourceRegistrySort="name";render()},"btn outline"));controls.append(extras);
  const query=(state.sourceRegistrySearch||"").toLocaleLowerCase("de");
  const selected=catalog.sources.filter(source=>{
    const status=statusOf(source),key=state.sourceRegistryStatus||"all";
    return (state.sourceRegistryCountry==="ALL"||source.country===state.sourceRegistryCountry)&&(key==="all"||key==="problem"&&isProblem(status)||status===key)&&(!query||[source.name,source.country,countryName(source.country)].some(t=>String(t).toLocaleLowerCase("de").includes(query)));
  });
  selected.sort((a,b)=>{const x=news.sources.find(s=>s.id===a.id),y=news.sources.find(s=>s.id===b.id);return (state.sourceRegistrySort==="volume"?news.articles.filter(t=>t.source_id===b.id).length-news.articles.filter(t=>t.source_id===a.id).length:state.sourceRegistrySort==="success"?String(y?.last_success_at||"").localeCompare(String(x?.last_success_at||"")):0)||a.name.localeCompare(b.name,"de")});
  p.append(E("p","note registry-result-count",selected.length+" von "+catalog.sources.length+" registrierten Quellen · Status aus dem letzten Snapshot"));
  if(!selected.length)p.append(E("div","empty","Keine Quellen für diese Auswahl. Filter oder Suchbegriff ändern."));
  for(const source of selected){
    const status=news.sources.find(s=>s.id===source.id);
    const row=E("div","source-row compact-source-row");row.dataset.sourceState=statusOf(source);row.dataset.sourceId=source.id;const label=E("div","source-description");append(label,E("strong","",source.name),E("small","",source.url));const tags=E("div","pill-row");append(tags,badge(DeSources.category(source)||(source.type==="official"?"Institution":"Medienquelle"),source.type==="official"?"":"muted"),badge(status?.state==="ok"?L("fetchOk"):status?.state==="blocked"?"Gesperrt":status?.state==="rate_limited"?"Rate-Limit":status?.state==="failed"?"Fehler":!source.enabled?"Rechteprüfung":"Kein Abruf",status&&status.state==="ok"?"":"warn"));if(status?.attempts===2)tags.append(badge("2. Versuch","muted"));if(status?.error)tags.append(badge(status.error,"warn"));if((status?.consecutive_failures||0)>=3)tags.append(badge(status.consecutive_failures+" Fehlerläufe","warn"));if(status?.observed_checks)tags.append(badge(status.observed_success_pct+" % Abrufe · "+status.observed_checks+" Messungen","muted"));if(source.device_only)tags.append(badge("Privatabruf · Rechteprüfung offen","muted"));
    label.append(tags);
    const metrics=E("div","source-measurements");
    const count=news.articles.filter(a=>a.source_id===source.id).length;
    for(const [title,value] of [["Quellengebiet",source.country==="GLOBAL"?"International":countryName(source.country)],["Letzter Erfolg",status?.last_success_at?time(status.last_success_at):"Nicht erfasst"],["RSS-Titel im Snapshot",count]]){const c=E("div");c.append(E("span","",title),E("strong","",value));metrics.append(c)}
    const provenance=E("div","source-provenance");
    provenance.append(A((source.format==="aw-polls"?"JSON · API":L("sourceOpenFeed"))+" ↗",source.url));
    for(const [key,url] of [["sourcePublisherEvidence",source.evidence],["sourceUsageTerms",source.licence_url]]){
      if(url&&url!==source.url){
        const link=A(L(key)+" ↗",url);
        if(link.hasAttribute("href"))provenance.append(link);
      }
    }
    label.append(provenance);
    const wrap=E("label","switch");const check=E("input");check.type="checkbox";check.checked=source.enabled&&!state.disabledSources.has(source.id);check.disabled=!source.enabled;check.addEventListener("change",()=>{
      if(check.checked){state.disabledSources.delete(source.id);persist();render();return}
      confirmSourceAction(source.name,()=>{state.disabledSources.add(source.id);persist();render()},()=>{check.checked=true});
    });append(wrap,check,E("span","",check.disabled?"Serverseitig aus":"Im Feed anzeigen"));append(row,label,metrics,wrap);p.append(row)
  }view.append(p);
  view.append(sourceToolbox());
  view.append(createResearch("site:bundestag.de Politik Parlament Pressemitteilung"));
}
const RSS_AUTO_INTERVAL_MS = 30 * 60 * 1000;
let rssRefreshBusy=false, rssLastAttempt=0, rssRefreshMessage="",pendingNewsSnapshot=null;
function paintPendingRss(){
 const notice=view.querySelector('.rss-update-notice');if(!notice)return;
 notice.replaceChildren();notice.hidden=!pendingNewsSnapshot;if(!pendingNewsSnapshot)return;
 notice.setAttribute("aria-label",L("pendingRssTitle"));notice.setAttribute("role","status");
 notice.append(E("strong","",L("pendingRssTitle")),info(L("pendingRssHelp")),B(L("showNewRss"),applyPendingRss,"btn primary"),B(L("later"),()=>{notice.hidden=true;window.PoliticsRefresh?.paint()},"btn outline"));
}
function useNewsEditions(){
 const current=window.PoliticsSnapshotSync.mergeEdition(localNewsEdition,liveNewsEdition);
 catalog=current.catalog;news=current.snapshot;
 if(state.newsFeed!=="ALL"&&!catalog.sources.some(source=>source.enabled&&source.id===state.newsFeed))state.newsFeed="ALL";
}
function applyPendingRss(){
 if(!pendingNewsSnapshot)return;
 localNewsEdition.snapshot=pendingNewsSnapshot;pendingNewsSnapshot=null;useNewsEditions();
 rssRefreshMessage="Neuer geprüfter Daten-Snapshot übernommen.";
 render();showRssStatus();window.scrollTo(0,0);focusViewHeading();
}

function showRssStatus() {
  sync.setAttribute("aria-busy",String(rssRefreshBusy));
  if(rssRefreshBusy){sync.textContent="RSS-Datenstand wird geprüft …";return}
  const fresh=news.last_success_at?Date.parse(news.last_success_at):NaN;
  const age=Date.now()-fresh;
  if(!Number.isFinite(fresh))sync.textContent="RSS-Snapshot: kein bestätigter Abruf";
  else if(age>=0&&age<90*60*1000)sync.textContent="RSS-Snapshot · "+time(news.last_success_at);
  else sync.textContent="RSS-Daten älter · "+time(news.last_success_at);
  if(pendingNewsSnapshot)sync.textContent+=" · "+L("pendingRssTitle");
  // "Aktuell" refers to the collection timestamp, NEVER to factual truth.
  sync.title="Veröffentlichte RSS-Titelmetadaten; keine verifizierte Live-Berichterstattung. "+rssRefreshMessage;
}

async function refreshNewsSnapshot({automatic=false,nativeStored=false}={}) {
  if((location.hostname==="appassets.androidplatform.net"&&!nativeStored)||!window.PoliticsSnapshotSync||rssRefreshBusy)return;
  if(automatic) {
    if(!state.autoNewsRefresh||document.hidden||navigator.onLine===false)return;
    if(document.activeElement?.matches("input,select,textarea,[contenteditable]"))return;
    if(rssLastAttempt&&Date.now()-rssLastAttempt<RSS_AUTO_INTERVAL_MS)return;
  }
  rssRefreshBusy=true;rssLastAttempt=Date.now();showRssStatus();
  const ui=window.PoliticsRefresh;
  let outcome="failed";
  ui?.begin();
  try{
    const result=await window.PoliticsSnapshotSync.refresh({fetcher:fetch,prior:pendingNewsSnapshot||localNewsEdition.snapshot});
    outcome="success";
    if(result.status==="updated"){
      ui?.updated(localNewsEdition.snapshot,result.snapshot);
      const editing=document.activeElement?.matches("input,select,textarea,[contenteditable]");
      const reading=(state.view==="news"||state.view==="dashboard")&&window.scrollY>=160;
      const unsent=view.querySelector("#news-search");
      if(reading||editing||document.querySelector("dialog[open]")||
          (unsent&&unsent.value!==state.search)||(!automatic&&!["news","dashboard"].includes(state.view))){
        pendingNewsSnapshot=result.snapshot;rssRefreshMessage=L("pendingRssTitle");paintPendingRss();
      }else{
        localNewsEdition.snapshot=result.snapshot;pendingNewsSnapshot=null;useNewsEditions();
        rssRefreshMessage="Neuer geprüfter Daten-Snapshot übernommen.";
        render();
      }
      showRssStatus();
    }else{
      if(!pendingNewsSnapshot)ui?.updated(localNewsEdition.snapshot,localNewsEdition.snapshot);
      rssRefreshMessage="Quellenstand unverändert; bisheriger Snapshot bleibt sichtbar.";
      showRssStatus();
    }
  }catch(error){
    outcome="failed";
    rssRefreshMessage="Abgleich fehlgeschlagen; bisherige Nachrichten bleiben verfügbar.";
    showRssStatus();
    console.warn("PoliticsFeed RSS refresh blocked:",error?.message||"Ungültiger Snapshot");
  }finally{
    rssRefreshBusy=false;
    showRssStatus();
    ui?.finish(outcome);
  }
}

function newsSyncSettings(){
  const section=E("section","panel rss-sync-settings");
  section.append(headline("Web · Aktualität der RSS-Nachrichten"),
    info("Die App prüft die gleichnamige JSON-Datei auf diesem Web-Host. Keine beliebigen Nachrichtenseiten oder Google-API-Aufrufe. Neue Daten stehen nur bereit, wenn der Betreiber seinen Snapshot tatsächlich aktualisiert hat."));
  section.append(B("Jetzt RSS-Datenstand prüfen",()=>refreshNewsSnapshot(),"btn outline"));
  const control=E("label","switch"),check=E("input");
  check.type="checkbox";check.checked=state.autoNewsRefresh;
  check.setAttribute("aria-label","RSS-Aktualisierung bei geöffneter Web-App aktivieren");
  check.addEventListener("change",()=>{
    state.autoNewsRefresh=check.checked;persist();
    if(state.autoNewsRefresh)refreshNewsSnapshot({automatic:true});
    render();
  });
  control.append(check,E("span","","Freiwillig: bei sichtbarer App frühestens alle 30 Minuten prüfen"));
  section.append(control);
  section.append(info(state.persist
    ?"Bei bestehender Speichereinwilligung gilt die Wahl auch bei späteren Starts. Abschaltbar und durch Zurücksetzen löschbar."
    :"Ohne zusätzliche lokale Speichereinwilligung gilt die Auswahl nur in dieser Sitzung."));
  section.append(info("Der Betreiber dieses Hosts erhält bei einem Abruf Ihre IP-Adresse. Standort, Suchbegriffe und ausgewählte Parteien werden nicht übermittelt. Neue Ergebnisse sind Quellenmetadaten, kein Faktencheck und kein Live-Wahlticker."));
  if(rssRefreshMessage)section.append(info(rssRefreshMessage));
  return section;
}

const catalogLabels={elections:"Wahlkalender, Wahlarchive und Parlamentswahlen",parties:"Parteienregister",governments:"Regierungsquellen und Chronik",regions:"Deutschland · Gebietsverzeichnis und Grenzen",news:"Nachrichten und Quellenregister"};
function applyLiveCatalog(dataset,model){
  if(dataset==="news"){
    liveNewsEdition=model;
    useNewsEditions();
    showRssStatus();
  }
  if(dataset==="elections"){
    electionCalendar=model||{checkedOn:null,events:[]};
    internationalElections=electionCalendar.internationalResults||new Map();
    if(state.calendarFilters&&!electionCalendar.events.some(row=>row.country===state.calendarFilters.country))state.calendarFilters.country="ALL";
  }
  if(dataset==="regions"){
    const previous=regionRegistry;
    installRegions(model);
    reconcileRegion(previous);
  }
  if(dataset==="parties"){
    partyRegistry=model?.registry||{parties:[]};
    partyHistoryDirectory=model?.history||null;
    partyRegistrationDirectory=model?.registration||null;
    partyCoverage=model?.coverage||{country_rows:[],countries_with_candidate_entries:0,reviewed_party_entries:0};
    for(const key of ["partyFocus","newsParty"]){
      if(state[key]&&!partyRegistry.parties.some(row=>row.id===state[key]))state[key]="";
    }
  }
  if(dataset==="governments"){
    legislatureDirectory=model?.legislatures||null;
    cabinetDirectory=model?.cabinets||null;
    cabinetHistory=model?.cabinetHistory||null;
    coalitionDirectory=model?.coalitions||null;
    governmentRegistry={entities:model?.registry.entities||[],loaded:Boolean(model?.registry.valid),issues:model?.registry.issues||[]};
    governmentEvents={events:model?.events.events||[],loaded:Boolean(model?.events.valid),issues:model?.events.issues||[]};
  }
  catalogNeedsRender=true;
}
function paintLiveCatalog(){
  const statuses={
    updated:"Aktualisiert",
    session:"Aktualisiert für diese Sitzung. Lokales Speichern war nicht verfügbar.",
    same:"Bereits auf diesem oder einem neueren Stand",
    failed:"Abruf fehlgeschlagen. Der bisherige Stand bleibt verfügbar.",
    unavailable:"Dieser Server bietet kein Nachrichtenpaket an."
  };
  for(const line of view.querySelectorAll("[data-live-catalog-status]")){
    const {record,result,checking}=liveCatalog.status(line.dataset.liveCatalogStatus);
    const date=record?time(record.publishedAt):"Mitgelieferter Stand";
    line.textContent=date+(record?.via==="offline"?" · offline verfügbar":"")+
      (checking?" · wird geprüft …":result?" · "+statuses[result]:"");
  }
  for(const button of view.querySelectorAll("[data-check-live-catalog]"))
    button.disabled=!liveCatalog.endpoint()||liveCatalog.busy();
  for(const button of view.querySelectorAll("[data-show-live-catalog]"))
    button.hidden=!catalogNeedsRender;
}
function liveCatalogControls(){
  const panel=E("section","panel live-catalog-settings");
  panel.append(headline("Live-Datenverbindung"),info("Nachrichten, Wahltermine, Parteien, Regierungsquellen und deutsche Verwaltungsgebiete werden unabhängig von der App-Version aktualisiert. Verbinden Sie den HTTPS-Ordner Ihres Datenservers. Beim Abruf sieht der Anbieter Ihre IP-Adresse. Die geprüften Daten bleiben für Offline-Nutzung auf diesem Gerät."));
  const native=location.hostname==="appassets.androidplatform.net",form=E("form","toolbar");
  const endpoint=E("input","field");endpoint.type="url";endpoint.required=true;endpoint.maxLength=460;
  endpoint.setAttribute("aria-label","HTTPS-Ordner für Live-Daten");
  endpoint.placeholder="https://daten.example.org/live-data/v1/";
  endpoint.value=liveCatalog.endpoint()||(!native&&location.protocol==="https:"?new URL("live-data/v1/",location.href).href:"");
  const connect=E("button","btn primary","Verbinden");connect.type="submit";
  const error=E("p","note");error.setAttribute("role","status");
  form.append(endpoint,connect);
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    error.textContent="";
    let next;
    try{next=window.PoliticsLiveCatalog.directory(endpoint.value.trim());}
    catch{error.textContent="Gib einen öffentlichen HTTPS-Ordner ohne Parameter oder Anmeldedaten ein.";return}
    if(native){location.assign("live-catalog-connect?endpoint="+encodeURIComponent(next));return}
    await liveCatalog.connect(next);
    if(state.view==="settings")render();
    await liveCatalog.refresh();
  });
  panel.append(form,error);
  if(liveCatalog.endpoint()){
    const control=E("label","switch"),automatic=E("input");
    automatic.type="checkbox";automatic.checked=liveCatalog.auto();
    automatic.addEventListener("change",()=>{liveCatalog.setAuto(automatic.checked);if(automatic.checked)liveCatalog.refresh(true)});
    control.append(automatic,E("span","","Automatisch bei geöffneter App prüfen · frühestens alle 30 Minuten"));panel.append(control);
    panel.append(B("Verbindung trennen",async()=>{
      if(native){location.assign("live-catalog-disconnect");return}
      await liveCatalog.connect(null);if(state.view==="settings")render();
    },"btn outline"));
  }
  const check=B("Datenstand prüfen",()=>liveCatalog.refresh(),"btn outline");
  check.dataset.checkLiveCatalog="";panel.append(check);
  for(const [dataset,label] of Object.entries(catalogLabels)){
    const row=E("div","live-catalog-row"),status=E("span","note");
    status.dataset.liveCatalogStatus=dataset;status.setAttribute("role","status");
    row.append(E("strong","",label),status);panel.append(row);
  }
  return panel;
}
function liveCatalogBar(dataset){
  const panel=E("div","live-catalog-bar"),status=E("span","note");
  status.dataset.liveCatalogStatus=dataset;status.setAttribute("role","status");
  const show=B("Neue Daten anzeigen",()=>{render();view.querySelector(".live-catalog-bar button")?.focus()},"btn outline");
  show.dataset.showLiveCatalog="";
  const action=liveCatalog.endpoint()?B("Aktualisieren",async()=>{
    if(await liveCatalog.refresh()){render();view.querySelector("[data-check-live-catalog]")?.focus({preventScroll:true})}
  },"btn outline"):B("Live-Daten verbinden",()=>{changeView("settings");view.querySelector(".live-catalog-settings input")?.focus()},"btn outline");
  if(liveCatalog.endpoint())action.dataset.checkLiveCatalog="";
  panel.append(status,show,action);
  return panel;
}
window.politicsLiveCatalogEndpointChanged=async endpoint=>{
  await liveCatalog.connect(endpoint);
  if(state.view==="settings")render();
  if(endpoint)await liveCatalog.refresh();
};

function dashboardLayoutSettings(){
 const api=window.PoliticsSetup,panel=E("section","panel dashboard-layout-settings");
 const labels={map:L("map"),news:L("news"),activity:L("moduleActivity"),chronicle:L("moduleChronicle")};
 panel.append(headline(L("dashboardModules")),info(L("dashboardModulesHelp")));
 const list=E("ol","dashboard-layout-list"),preview=E("div","dashboard-layout-preview"),status=E("p","note dashboard-layout-status");
 preview.setAttribute("aria-label",L("layoutPreview"));status.setAttribute("role","status");
 function commit(rows,id,action){
  state.dashboardLayout=api.dashboardLayout(rows);persist();paint();status.textContent=L("layoutUpdated");
  const control=list.querySelector('[data-module="'+id+'"] [data-action="'+action+'"]');
  (control&&!control.disabled?control:list.querySelector('[data-module="'+id+'"] input'))?.focus({preventScroll:true});
  const nativeExport=view.querySelector('.profile-transfer a[href^="settings-export"]');
  if(nativeExport)nativeExport.href="settings-export?payload="+encodeURIComponent(window.PoliticsProfiles.encode(preferenceSnapshot(),profileContext()));
 }
 function paint(){
  list.replaceChildren();preview.replaceChildren();
  const rows=api.dashboardLayout(state.dashboardLayout);
  rows.forEach((row,index)=>{
   const item=E("li","dashboard-layout-row");item.dataset.module=row.id;
   const label=E("label","switch"),check=E("input");check.type="checkbox";check.checked=row.visible;check.dataset.action="toggle";
   check.addEventListener("change",()=>{const next=api.dashboardLayout(state.dashboardLayout);next[index].visible=check.checked;commit(next,row.id,"toggle")});
   label.append(check,E("span","",labels[row.id]));item.append(label);
   for(const [delta,action,glyph,key] of [[-1,"up","↑","moveModuleUp"],[1,"down","↓","moveModuleDown"]]){
    const b=B(glyph,()=>{const next=api.dashboardLayout(state.dashboardLayout);[next[index],next[index+delta]]=[next[index+delta],next[index]];commit(next,row.id,action)},"btn outline module-move");
    b.dataset.action=action;b.disabled=index+delta<0||index+delta>=rows.length;b.setAttribute("aria-label",L(key,{module:labels[row.id]}));item.append(b);
   }
   list.append(item);if(row.visible){const tile=E("span","dashboard-preview-tile",labels[row.id]);tile.dataset.module=row.id;preview.append(tile)}
  });
  if(!preview.children.length)preview.append(info(L("modulesEmpty")));
 }
 const reset=B(L("resetLayout"),()=>{state.dashboardLayout=api.dashboardLayout();persist();paint();status.textContent=L("layoutUpdated");const nativeExport=view.querySelector('.profile-transfer a[href^="settings-export"]');if(nativeExport)nativeExport.href="settings-export?payload="+encodeURIComponent(window.PoliticsProfiles.encode(preferenceSnapshot(),profileContext()))},"btn outline reset-dashboard-layout");
 panel.append(list,E("h3","",L("layoutPreview")),preview,reset,status);paint();return panel;
}
function settings(){
  if(location.hostname==="appassets.androidplatform.net"){
    const p=E("section","panel android-sync");
    p.append(headline("Android · Nachrichten-Abgleich"),
      info(L("nativeFeedNote")));
    for(const [path,label] of [
      ["feeds-refresh?lang="+uiLocale(),L("nativeFeedRefresh")],
      ["snapshot-sync","Jetzt online abgleichen"],
      ["snapshot-auto","Automatischen Abgleich aktivieren / einstellen"],
      ["snapshot-opt-out","Automatischen Abgleich deaktivieren"],
      ["snapshot-import","Snapshot-Datei importieren"]
    ]){
      const a=E("a","btn outline",label);a.href=path;p.append(a);
    }
    p.append(info("Quellenprüfung und tatsächlicher Abruf sind nicht mit einer verifizierten politischen Aussage gleichzusetzen. Bei Abbruch, Fehler oder älteren Daten bleibt der letzte gültige Snapshot erhalten."));
    view.append(p);
  }
  view.append(hero("PRIVACY BY DESIGN",L("settingsTitle"),L("settingsPrivacy")));
  if(location.hostname!=="appassets.androidplatform.net")view.append(newsSyncSettings());
  view.append(liveCatalogControls(),profileTransfer(),dashboardLayoutSettings(),locationPanel());
  const layout=E("div","split"),left=E("div","panel"),right=E("div","panel");
  append(left,E("h3","",L("localStorage")),info(L("localStorageNote")));
  const wrap=E("label","switch");const checkbox=E("input");checkbox.type="checkbox";checkbox.checked=state.persist;checkbox.addEventListener("change",()=>{state.persist=checkbox.checked;window.PoliticsFeedSubscriptions.setStorage(state.persist);if(state.persist)persist();else try{localStorage.removeItem(storageKey)}catch{};render()});append(wrap,checkbox,E("span","",L("storageConsent")));left.append(wrap);
  left.append(B(L("openAssistant"),()=>{state.setupComplete=false;state.setupStep=0;state.setupDraft=null;changeView("dashboard")},"btn outline"));
  left.append(B(L("newsPriorities"),()=>{state.priorityOpen=true;changeView("news");window.PoliticsUX.openFilters()},"btn outline"));
  left.append(B(L("myShortcuts"),()=>{state.partySubtab="shortcuts";changeView("parties")},"btn outline"));
  left.append(B(L("personalSourceTools"),()=>{state.sourceToolsOpen=true;changeView("sources")},"btn outline"));
  left.append(E("div","divider"));left.append(B(L("deleteSettings"),()=>{HeadlineReader.reset();PoliticsVideo.clear();liveCatalog.connect(null);window.PoliticsLiveResearch?.clear();window.PoliticsFeedSubscriptions.setStorage(false);window.PoliticsFeedImport?.clear();try{localStorage.removeItem(storageKey)}catch{}state.persist=false;state.partyCountry="ALL";state.partyEvidenceKind="all";state.partyReview="all";state.governmentCountry="ALL";state.partySearch="";state.worldSearch="";state.theme="dark";state.reduceMotion=false;window.PoliticsDesign?.applyTheme();state.disabledSources.clear();state.watch=[];state.countryWatch=[];Object.assign(state,Brief.restore({}));state.atlasQuery=Brief.defaults();sessionReading.clear();state.country="ALL";state.search="";state.newsParty="";state.region="DE";state.land="";state.locationCity="";state.locationMethod="none";state.userSources=[];state.preferredLocale=null;state.locale="de";state.newsHeadlinesOnly=false;sessionReading.clear();state.sourceType="all";state.newsBriefing=true;state.priorityMode="latest";state.priorityTopics=[];state.priorityKeywords=[];state.priorityCountry="ALL";state.priorityWeights={...window.PoliticsRanking.BASE};state.priorityOpen=false;state.youtubeShortcuts=window.PoliticsShortcuts.defaults();state.partySubtab="catalog";state.shortcutEditing=null;state.newsDensity="research";state.newsVisibleCount=null;state.newsPeriod="any";state.newsDateFrom="";state.newsDateTo="";state.newsFeed="ALL";state.newsTopic="ALL";state.newsFreshness="all";state.newsFiltersOpen=false;state.setupComplete=false;state.setupDraft=null;state.setupStep=0;state.dashboardLayout=window.PoliticsSetup.dashboardLayout();state.autoNewsRefresh=false;if(location.hostname==="appassets.androidplatform.net")location.assign("all-local-opt-out");void loadStartingLocale().then(render)},"btn warn"));
  append(right,E("h3","","Rechts- und Transparenzstatus"),info("v0.1.59-lab ist ein Entwicklungsstand, keine rechtsverbindliche Zertifizierung. Vor öffentlichem Betrieb sind vollständiges Impressum, konkrete Datenschutzhinweise und die Rechteprüfung aller Quellen erforderlich."));
  const tags=E("div","pill-row");append(tags,badge("Keine KI-generierten News"),badge("Kein Tracking"),badge("Launch-Gate offen","warn"));right.append(tags);
  append(layout,left,right);view.append(layout);
  const language=E("section","language-panel panel");
  append(language,E("span","eyebrow",L("languageHeading")),
    E("h2","",L("languageTranslation")),
    info(L("languageCoverage")));
  const select=E("select","field");select.setAttribute("aria-label",L("chooseLanguage"));
  select.append(new Option(deskText(0),"auto"));
  for(const {code,name} of window.PoliticsTranslation.localeOptions())select.append(new Option(name,code));
  select.value=state.preferredLocale||"auto";
  const localeError=E("p","note");localeError.setAttribute("role","status");
  select.addEventListener("change",async()=>{
    select.disabled=true;
    const next=select.value;
    const ok=next==="auto"||await window.PoliticsTranslation.loadLocale(next,fetch);
    if(!ok){
      localeError.textContent=L("languageUnavailable");
      select.value=state.preferredLocale||"auto";select.disabled=false;return;
    }
    state.preferredLocale=next==="auto"?null:next;
    if(next==="auto")await loadStartingLocale();else state.locale=window.PoliticsTranslation.normalizeLocale(next);
    persist();render();view.querySelector('.language-panel select')?.focus();
  });
  language.append(select,localeError);
  if(!state.preferredLocale)language.append(info(window.DeskUI.t("system")+" · "+(navigator.language||"—")+" → "+state.locale.toUpperCase()));
  language.append(HeadlineReader.openButton());
  view.append(language,releaseDeskPanel());
  view.append(headline("Dokumentation und Verantwortlichkeit"));
  view.append(sectionCards([
    {title:"Compliance-Freigabe",desc:"EU AI Act, DSGVO, DDG, Medienstaatsvertrag, Urheberrecht und GitHub-Richtlinien.",tag:"AUSSTEHENDE PRÜFUNGEN",url:"https://github.com/chekento/politicsfeed/blob/main/docs/COMPLIANCE.md"},
    {title:"Quellennachweise",desc:"Registrierte Quellen und dokumentierte Abrufprobleme.",tag:"TRANSPARENZ",url:"https://github.com/chekento/politicsfeed/blob/main/config/sources.json"},
    {title:"Entwicklungs-Roadmap",desc:"Offizielle Wahl- und Parteien-Daten als nachfolgende Meilensteine.",tag:"PRODUKTPLAN",url:"https://github.com/chekento/politicsfeed/blob/main/docs/ROADMAP.md"}
  ]));
}
function render(){
  HeadlineReader.sync();
  if(state.view!=="news")window.PoliticsLiveResearch?.cancel();
  // Native details toggles are queued: capture before replacing old nodes.
  for(const [selector,key] of [[".dashboard-configuration","dashboardConfigureOpen"],[".news-filter-panel","newsFiltersOpen"],[".source-toolbox","sourceToolsOpen"],[".hyperlocal-picker .region-picker","hyperlocalPickerOpen"]]){
    const old=view.querySelector(selector);if(old)state[key]=old.open;
  }
  renderNewsCache=null;renderSourceIndex=new Map(newsSourcePool().map(source=>[source.id,source]));
  updateCivicHeader();
  view.replaceChildren();
  switch(state.view){case "dashboard":dashboard();break;case "governments":governments();break;case "chronicle":governmentChronicle();break;case "world":world();break;case "germany":hyperlocal();break;case "elections":elections();break;case "parties":parties();break;case "sources":sources();break;case "settings":settings();break;default:newsroom()}
  window.PoliticsDesign?.enhance();
  window.PoliticsDE.decorate();
  window.PoliticsUX.enhance();
  window.Press.enhance();
  window.PoliticsRefresh?.mount();
  window.DeSources?.mount();
  HeadlineReader.mount();
  catalogNeedsRender=false;paintLiveCatalog();
  renderNewsCache=null;renderSourceIndex=null;
}
async function loadBundledNews(){
  try{
    const responses=await Promise.all([fetch("config/sources.json",{cache:"no-store"}),fetch("data/news.json",{cache:"no-store"})]);
    if(responses.some(r=>!r.ok))throw new Error("Snapshot oder Quellenliste konnte nicht geladen werden");
    const nextCatalog=await responses[0].json();
    const nextNews=await responses[1].json();
    if(!Array.isArray(nextCatalog.sources)||!window.PoliticsSnapshotSync)throw Error("Ungültiger Quellkatalog");
    // Same schema-3 contract for Web boot and future in-place updates.
    window.PoliticsSnapshotSync.validate(nextNews,{allowStale:true});
    localNewsEdition={catalog:nextCatalog,snapshot:nextNews};
    useNewsEditions();
    showRssStatus();
  }catch(err){
    console.warn("PoliticsFeed data load:",err);
    sync.textContent="Daten nicht geladen";
    news.status="not_yet_fetched";
  }
}

async function loadBundledParties(){
  try{
    const responses=await Promise.all([
      fetch("data/parties.json",{cache:"no-store"}),
      fetch("data/party-coverage.json",{cache:"no-store"})
    ]);
    if(responses.some(r=>!r.ok))throw Error("Partei-Katalogdaten nicht erreichbar");
    const [registry,coverage]=await Promise.all(responses.map(response=>response.json()));
    const optional={history:"data/party-history.json",registration:"data/party-registration.json"};
    const supplements=await Promise.allSettled(Object.entries(optional).map(async ([key,path])=>{
      const response=await fetch(path,{cache:"no-store"});
      if(!response.ok)throw Error(path);
      return [key,await response.json()];
    }));
    const payload={registry,coverage};
    let ready=window.PoliticsLiveCatalog.prepare("parties",payload,ISO);
    for(const item of supplements){
      if(item.status!=="fulfilled")continue;
      const [key,value]=item.value;
      try{ready=window.PoliticsLiveCatalog.prepare("parties",{...payload,[key]:value},ISO);payload[key]=value;}
      catch(err){console.warn("Optional party data not loaded:",key,err);}
    }
    applyLiveCatalog("parties",ready.model);
    liveCatalog.setBundled("parties",ready.model,ready.day,ready.revisions);
  }catch(err){console.warn("PoliticsFeed party coverage not loaded:",err);}
}

async function loadMediaLinks(){
  try{
    const responses=await Promise.all([
      fetch("config/media-search.json",{cache:"no-store"}),
      fetch("data/wikipedia-links.json",{cache:"no-store"})
    ]);
    if(responses.some(r=>!r.ok))throw Error("Externe Rechercheinträge nicht erreichbar");
    mediaSearch=await responses[0].json();wikipediaLinks=await responses[1].json();
    try{
      const health=await fetch("data/wiki-link-health.json",{cache:"no-store"});
      if(health.ok){const body=await health.json();if(Array.isArray(body.checks))wikiLinkHealth=body}
    }catch(err){console.warn("Optional wiki link health unavailable:",err)}
    if(!Array.isArray(mediaSearch.terms)||!Array.isArray(mediaSearch.time_scopes)||
       !Array.isArray(wikipediaLinks.direct_article_links))throw Error("Ungültige Medienverknüpfungsdaten");
  }catch(err){console.warn("PoliticsFeed media research config not loaded:",err);}
}

async function loadPartyRegisters(){
  try{
    const response=await fetch("config/party-registers.json",{cache:"no-store"});
    if(response.ok){const data=await response.json();if(Array.isArray(data.registries))partyRegisters=data}
  }catch(err){console.warn("Party registry navigation not loaded:",err)}
}

async function loadSourceHistory(){
  try{
    const result=await fetch("data/source-health-history.json",{cache:"no-store"});
    if(result.ok){const history=await result.json();if(history&&typeof history.days==="object")sourceHistory=history}
  }catch(err){console.warn("Optional RSS source history unavailable:",err)}
}

async function loadNewsHistory(){
  try{
    const response=await fetch("data/news-history.json",{cache:"no-store"});
    if(response.ok){const data=await response.json();if(data&&typeof data.days==="object")newsHistory=data}
  }catch(err){console.warn("Optional first-observed news history unavailable:",err)}
}

async function loadBundledLegislatures(){
  try{
    const response=await fetch("data/legislatures.json",{cache:"no-store"});
    if(!response.ok)throw Error("Missing chamber directory");
    legislatureDirectory=window.PoliticsLiveCatalog.prepareLegislatures(await response.json(),ISO);
  }catch(err){console.warn("PoliticsFeed chamber directory:",err)}
}

async function loadBundledCoalitions(){
  try{const r=await fetch("data/coalitions.json",{cache:"no-store"});if(!r.ok)throw Error("Coalition data missing");coalitionDirectory=window.PoliticsGovernments.loadCoalitions(await r.json(),ISO);}
  catch(err){coalitionDirectory=null;console.warn("PoliticsFeed coalition data:",err);}
}
async function loadBundledCabinetHistory(){
  try{const r=await fetch("data/cabinet-history.json",{cache:"no-store"});if(!r.ok)throw Error("Cabinet history missing");cabinetHistory=window.PoliticsGovernments.loadCabinetHistory(await r.json(),ISO);}
  catch(err){cabinetHistory=null;console.warn("PoliticsFeed cabinet history:",err);}
}
async function loadBundledCabinets(){
  try{const r=await fetch("data/cabinets.json",{cache:"no-store"});if(!r.ok)throw Error("Cabinet data missing");cabinetDirectory=window.PoliticsGovernments.loadCabinets(await r.json(),ISO);}
  catch(err){cabinetDirectory=null;console.warn("PoliticsFeed cabinet data:",err);}
}
async function loadBundledGovernments(){
  try{
    const response=await fetch("data/governments.json",{cache:"no-store"});
    if(!response.ok)throw Error("Registry missing");
    const registry=window.PoliticsGovernments.load(await response.json(),ISO);
    governmentRegistry={entities:registry.entities,loaded:registry.valid,issues:registry.issues};
  }catch(err){governmentRegistry={entities:[],loaded:false,issues:["Government registry data not loaded"]};console.warn("PoliticsFeed government registry:",err)}
  try{
    const response=await fetch("data/government-events.json",{cache:"no-store"});
    if(!response.ok)throw Error("Official government notice data missing");
    const events=window.PoliticsGovernments.loadEvents(await response.json(),governmentRegistry.entities,ISO);
    governmentEvents={events:events.events,loaded:events.valid,issues:events.issues};
  }catch(err){governmentEvents={events:[],loaded:false,issues:["Government notices could not be loaded"]};console.warn("PoliticsFeed government notices:",err)}
}

async function loadBundledRegions(){
  try{
    const [directoryResponse,metadata,municipalMetadata]=await Promise.all([
      fetch("config/regions.json"),
      fetch("data/geo/germany-districts.meta.json").then(r=>r.ok?r.json():null).catch(()=>null),
      fetch("data/geo/germany-municipalities.meta.json").then(r=>r.ok?r.json():null).catch(()=>null)
    ]);
    if(!directoryResponse.ok)throw Error("Regional directory missing");
    const directory=await directoryResponse.json();
    const registry=window.PoliticsRegions.load(directory);
    const districts=window.PoliticsDistricts;
    const municipalityMetadata=districts.validEdition(municipalMetadata)?municipalMetadata:null;
    const bundled={registry,municipalityMetadata,
      loadMunicipalities:state=>districts.loadMunicipalities(state,fetch,municipalityMetadata)};
    let loading;
    bundled.loadGeometry=()=>{
      if(!loading)loading=fetch("data/geo/germany-districts.geojson").then(async response=>{
        if(!response.ok)throw Error("District geometry missing");
        const boundaries=await response.json();
        if(metadata&&["edition","retrieved_on","source_sha256"].some(key=>boundaries[key]!==metadata[key]))
          throw Error("District geometry edition mismatch");
        const ready=districts.prepare({directory,boundaries},registry);
        Object.assign(bundled,ready.model);
        return bundled;
      }).catch(error=>{loading=null;throw error});
      return loading;
    };
    installRegions(bundled);
    const revisions={directory:directory.provenance?.dataset_date};
    if(metadata?.edition)revisions.boundaries=metadata.edition;
    const checked=[directory.defaults?.checked_on,metadata?.retrieved_on].filter(Boolean).sort().at(-1);
    liveCatalog.setBundled("regions",bundled,checked,revisions);
  }catch(err){console.warn("Regional layer unavailable",err)}
}

async function loadBundestagResults(){
  try{const r=await fetch("data/elections/btw2025.json");if(!r.ok)throw Error("Election data missing");electionRegistry=window.PoliticsElections.load(await r.json());if(!electionRegistry.valid)console.warn("Election data invalid",electionRegistry.issues)}catch(err){console.warn("Election results unavailable",err)}
}

window.addEventListener("languagechange",async()=>{
  if(state.preferredLocale)return;
  const previous=state.locale;
  await loadStartingLocale();
  if(!state.preferredLocale&&previous!==state.locale)render();
});
async function loadStartingLocale(){
  if(window.PoliticsTranslation){
    await window.PoliticsTranslation.loadManifest(fetch);
    const choices=window.PoliticsTranslation.localeOptions().map(entry=>entry.code);
    const candidates=releaseDesk.localePreferences([state.preferredLocale,...(navigator.languages||[]),navigator.language].filter(Boolean),choices);
    for(const code of candidates){if(await window.PoliticsTranslation.loadLocale(code,fetch)){state.locale=code;return;}}
    state.locale="de";
  }
}

async function loadBundledElectionArchives(){
  const files={calendar:"data/elections/calendar.json",parliaments:"data/elections/parliaments.json",
    institutions:"data/elections/institutions.json",europe:"data/elections/european-parliament.json",europeSeries:"data/elections/europe-series.json",
    campaign:"data/elections/campaign.json",international:"data/elections/international.json"};
  const entries=await Promise.allSettled(Object.entries(files).map(async ([key,path])=>{
    const response=await fetch(path);
    if(!response.ok)throw Error(path);
    return [key,await response.json()];
  }));
  const loaded=Object.fromEntries(entries.filter(r=>r.status==="fulfilled").map(r=>r.value));
  const payload={};
  let ready;
  for(const key of Object.keys(files)){
    if(!loaded[key])continue;
    try{
      ready=window.PoliticsLiveCatalog.prepare("elections",{...payload,[key]:loaded[key]},ISO);
      payload[key]=loaded[key];
    }catch{ /* Keep other local editions usable if one bundled file fails validation. */ }
  }
  if(ready){
    applyLiveCatalog("elections",ready.model);
    liveCatalog.setBundled("elections",ready.model,ready.day,ready.revisions);
  }else if(loaded.international){
    internationalElections=window.PoliticsElectionArchive.load(loaded.international);
  }
}

async function boot(){
  await Promise.allSettled([
    window.PoliticsDE.load(), loadBundledNews(), loadBundledParties(), loadMediaLinks(),
    loadPartyRegisters(), loadSourceHistory(), loadNewsHistory(),
    loadBundledGovernments(), loadBundledCabinets(), loadBundledCabinetHistory(), loadBundledCoalitions(), loadBundledLegislatures(), loadBundledRegions(), loadBundestagResults(),
    loadStartingLocale(), loadBundledElectionArchives()
  ]);
  window.PoliticsFeedSubscriptions.load(state.userSources,state.persist);
  window.addEventListener("politicsfeed-own-feeds-updated",()=>{if(document.activeElement?.matches("input,select,textarea,[contenteditable]")||(state.view==="news"&&window.scrollY>=250))return;if(!document.querySelector("dialog[open]")&&["news","sources","dashboard"].includes(state.view))render()});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)window.PoliticsFeedSubscriptions.stop();else window.PoliticsFeedSubscriptions.tick()});
  window.addEventListener("offline",()=>window.PoliticsFeedSubscriptions.stop());
  window.addEventListener("online",()=>window.PoliticsFeedSubscriptions.tick());
  window.setInterval(()=>window.PoliticsFeedSubscriptions.tick(),60*1000);
  window.PoliticsFeedSubscriptions.tick();
  const governmentRevisions=window.PoliticsLiveCatalog.governmentRevisions(governmentRegistry.entities,governmentEvents.events);
  if(legislatureDirectory)governmentRevisions.legislatures=legislatureDirectory.checked_on;
  if(cabinetDirectory){governmentRevisions.cabinets=cabinetDirectory.checked_on;for(const s of cabinetDirectory.snapshots)governmentRevisions["cabinet:"+s.country]=s.source_checked_on;}
  if(cabinetHistory){governmentRevisions.cabinetHistory=cabinetHistory.checked_on;for(const e of cabinetHistory.entries)governmentRevisions["cabinet-archive:"+e.archive_id]=e.archived_on;}
  if(coalitionDirectory){governmentRevisions.coalitions=coalitionDirectory.checked_on;for(const r of coalitionDirectory.records)governmentRevisions["coalition:"+r.id]=r.source_checked_on;}
  liveCatalog.setBundled("governments",{
    legislatures:legislatureDirectory,
    ...(cabinetDirectory?{cabinets:cabinetDirectory}:{}),
    ...(cabinetHistory?{cabinetHistory}:{}),
    ...(coalitionDirectory?{coalitions:coalitionDirectory}:{}),
    registry:{entities:governmentRegistry.entities,valid:governmentRegistry.loaded,issues:governmentRegistry.issues},
    events:{events:governmentEvents.events,valid:governmentEvents.loaded,issues:governmentEvents.issues}
  },Object.values(governmentRevisions).sort().at(-1),governmentRevisions);
  await liveCatalog.start();
  reconcileRegion();
  const checkCatalog=()=>liveCatalog.refresh(true);
  document.addEventListener("visibilitychange",checkCatalog);
  window.addEventListener("online",checkCatalog);
  window.setInterval(checkCatalog,5*60*1000);
  checkCatalog();
  const hash=location.hash.replace("#","");
  if(["dashboard","news","world","germany","elections","parties","governments","chronicle","sources","settings"].includes(hash))state.view=hash;
  changeView(state.view);
  if(location.hostname!=="appassets.androidplatform.net"){
    document.addEventListener("visibilitychange",()=>{
      if(!document.hidden)refreshNewsSnapshot({automatic:true});
    });
    window.setInterval(()=>refreshNewsSnapshot({automatic:true}),5*60*1000);
    if(state.autoNewsRefresh)refreshNewsSnapshot({automatic:true});
  }
}
boot();







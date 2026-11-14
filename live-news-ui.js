"use strict";
(function(){
  let client=null,host=null,ui=null,sequence=0;
  const model={query:"",country:"ALL",period:"24h",status:"idle",message:"",result:null,history:[],expanded:false};
  function cancel(){sequence++;client?.cancel();if(model.status==="loading"){model.status="cancelled";model.message="Live-Recherche abgebrochen.";paint()}}
  function clear(){cancel();client?.clear();Object.assign(model,{query:"",country:"ALL",period:"24h",status:"idle",message:"",result:null,history:[],expanded:false});paint()}
  async function run(force=false){
    const id=++sequence;model.status="loading";model.message="GDELT wird nach aktuellen Nachrichten durchsucht …";paint();
    try{
      client ||= window.PoliticsLiveNews.createClient();
      const result=await client.search({query:model.query,country:model.country,period:model.period},{force});
      if(id!==sequence)return;
      model.result=result;model.status="ok";model.message=result.articles.length+" Treffer · "+(result.fromCache?"Sitzungs-Cache":"neuer Live-Abruf")+" · abgerufen "+ui.time(result.fetchedAt);
      model.history=[{query:result.query,country:result.country,period:result.period},...model.history.filter(x=>x.query!==result.query||x.country!==result.country||x.period!==result.period)].slice(0,8);
    }catch(err){if(id!==sequence)return;model.status=err.code||"error";model.message=err.message;if(err.retryAt)model.message+=" Frühester neuer Versuch: "+ui.time(new Date(err.retryAt).toISOString())}
    paint();
  }
  function paint(){
    if(!host?.isConnected||!ui)return;
    const {E,B,A,info,time,countries,countryName}=ui;
    host.replaceChildren();host.open=model.expanded;
    host.append(E("summary","live-research-summary","Live-Recherche · neue Nachrichten zu eigenen Suchbegriffen"));
    host.append(info("Erst der Live-Klick sendet Ihre Suchbegriffe, den Landbezug und Ihre IP-Adresse an GDELT. Treffer bleiben nur in dieser Sitzung."));
    const form=E("form","live-research-form");
    const queryLabel=E("label","live-research-query");queryLabel.append(E("span","","Live-Suchbegriffe"));
    const query=E("input","field");query.type="search";query.required=true;query.minLength=2;query.maxLength=250;query.value=model.query;query.placeholder='z. B. "artificial intelligence" jobs';query.setAttribute("aria-label","Live-Suchbegriffe");query.setAttribute("aria-describedby","live-research-help");query.addEventListener("input",()=>{model.query=query.value});queryLabel.append(query);
    const countryLabel=E("label");countryLabel.append(E("span","","Landbezug im Suchtext"));const country=E("select","field");country.setAttribute("aria-label","Landbezug der Live-Recherche");country.append(new Option("Weltweit","ALL"));
    for(const code of [...countries].sort((a,b)=>countryName(a).localeCompare(countryName(b),"de")))country.append(new Option(countryName(code),code));
    country.value=model.country;country.addEventListener("change",()=>{model.country=country.value});countryLabel.append(country);
    const periodLabel=E("label");periodLabel.append(E("span","","Live-Zeitraum"));const period=E("select","field");period.setAttribute("aria-label","Zeitraum der Live-Recherche");for(const [value,label] of [["24h","Letzte 24 Stunden"],["7d","Letzte 7 Tage"],["30d","Letzte 30 Tage"]])period.append(new Option(label,value));period.value=model.period;period.addEventListener("change",()=>{model.period=period.value});periodLabel.append(period);
    const submit=E("button","btn primary","Live bei GDELT suchen");submit.type="submit";submit.disabled=model.status==="loading";
    form.append(queryLabel,countryLabel,periodLabel,submit);form.addEventListener("submit",event=>{event.preventDefault();model.query=query.value.trim();model.expanded=true;run()});host.append(form);
    const helpBox=E("details","live-research-help");helpBox.append(E("summary","","Suchhilfe und Datenquelle"));
    const help=info('Englische Suchbegriffe sind für die sprachübergreifende Suche empfohlen. GDELT unterstützt "Wortgruppen", OR und -Ausschlüsse. Der Landbezug ergänzt einen englischen Ländernamen im Suchtext; er bestätigt keinen Ereignisort. RSS-Feed-, Quellentyp- und Themenfilter gelten hier nicht.');help.id="live-research-help";helpBox.append(help);host.append(helpBox);
    const actions=E("div","live-research-actions");
    if(model.status==="loading")actions.append(B("Live-Suche abbrechen",cancel,"btn outline"));
    if(model.result&&model.status!=="loading")actions.append(B("Live-Treffer neu abrufen",()=>{Object.assign(model,{query:model.result.query,country:model.result.country,period:model.result.period});run(true)},"btn outline"));
    if(model.query||model.result)actions.append(B("Live-Recherche leeren",clear,"btn outline"));host.append(actions);
    const status=E("p","live-research-status",model.message||"Bereit für eine freiwillige Live-Recherche.");status.setAttribute("role","status");status.setAttribute("aria-live","polite");host.append(status);
    if(model.query.trim())host.append(A("Aktuelle Nachrichten bei Google News öffnen ↗","https://news.google.com/search?q="+encodeURIComponent(model.query+(model.country!=="ALL"?" "+countryName(model.country):"")),"btn outline"));
    if(model.history.length){
      const history=E("div","live-research-history");history.append(E("span","muted","Letzte Suchanfragen dieser Sitzung:"));
      for(const entry of model.history)history.append(B(entry.query+" · "+(entry.country==="ALL"?"Weltweit":countryName(entry.country))+" · "+entry.period,()=>{Object.assign(model,entry);paint();host.querySelector('input')?.focus()},"btn small outline"));host.append(history);
    }
    const result=model.result;if(!result)return;
    const box=E("section","live-research-results");box.setAttribute("aria-label","Live-Rechercheergebnisse");
    box.append(E("h3","",'Treffer für „'+result.query+'“ · '+(result.country==="ALL"?"Weltweit":countryName(result.country))+" · "+result.period));
    box.append(info("Abrufstand: "+time(result.fetchedAt)+". GDELT-Erfassungszeiten sind keine bestätigten Veröffentlichungszeiten. Treffer sind Recherchehinweise; Quellen sind nicht durch das PoliticsFeed-Register freigegeben. Maximal "+window.PoliticsLiveNews.LIMIT+" Ergebnisse, keine Vollständigkeitszusage."));
    if(model.status!=="ok")box.append(E("p","warning","Vorherige Treffer bleiben sichtbar. Für die aktuelle Anfrage liegen noch keine neuen Ergebnisse vor."));
    if(!result.articles.length)box.append(info("Keine Treffer in dieser Antwort. Begriffe, Sprache, Zeitraum oder Landbezug anpassen. Das ist kein Nachweis, dass es keine Nachrichten gibt."));
    const list=E("div","live-research-list");
    for(const article of result.articles){const card=E("article","live-research-item");const title=E("h4");title.append(A(article.title,article.url));card.append(title,E("p","muted",article.domain+(article.language?" · "+article.language:"")+(article.source_country?" · Quellenland laut GDELT: "+article.source_country:"")+" · erfasst: "+(article.seen_at?time(article.seen_at):"unbekannt")));list.append(card)}
    box.append(list);host.append(box);
  }
  function mount(target,context){host=target;ui=context;host.addEventListener("toggle",()=>{if(host===target&&target.isConnected)model.expanded=target.open});paint()}
  function prepare(query,country="ALL"){Object.assign(model,{query:String(query||"").slice(0,250),country,expanded:true});const parent=host?.closest('.news-filter-panel');if(parent)parent.open=true;paint();host?.querySelector('input')?.focus()}
  window.PoliticsLiveResearch=Object.freeze({mount,cancel,clear,prepare});
})();

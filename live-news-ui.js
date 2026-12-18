"use strict";
(function(){
  let client=null,host=null,ui=null,sequence=0;
  const model={query:"",country:"ALL",period:"24h",status:"idle",retryAt:0,result:null,history:[],expanded:false};
  function cancel(){sequence++;client?.cancel();if(model.status==="loading"){model.status="cancelled";model.retryAt=0;paint()}}
  function clear(){cancel();client?.clear();Object.assign(model,{query:"",country:"ALL",period:"24h",status:"idle",retryAt:0,result:null,history:[],expanded:false});paint()}
  function statusMessage(){
    if(model.status==="ok"&&model.result)return LC("liveSuccess",model.result.articles.length,{origin:L(model.result.fromCache?"sessionCache":"liveFetch"),time:ui.time(model.result.fetchedAt)});
    const key={idle:"liveReady",loading:"liveLoading",cancelled:"liveCancelled",query:"liveErrorQuery",rate:"liveErrorRate",format:"liveErrorFormat",network:"liveErrorNetwork",timeout:"liveErrorTimeout",http:"liveErrorHttp",size:"liveErrorSize"}[model.status]||"liveErrorNetwork";
    return L(key)+(model.retryAt?" "+L("liveRetry",{time:ui.time(new Date(model.retryAt).toISOString())}):"");
  }
  async function run(force=false){
    const id=++sequence;model.status="loading";model.retryAt=0;paint();
    try{
      client ||= window.PoliticsLiveNews.createClient();
      const result=await client.search({query:model.query,country:model.country,period:model.period},{force});
      if(id!==sequence)return;
      model.result=result;model.status="ok";
      model.history=[{query:result.query,country:result.country,period:result.period},...model.history.filter(x=>x.query!==result.query||x.country!==result.country||x.period!==result.period)].slice(0,8);
    }catch(err){if(id!==sequence)return;model.status=err.code||"error";model.retryAt=err.retryAt||0}
    paint();
  }
  function paint(){
    if(!host?.isConnected||!ui)return;
    const {E,B,A,info,time,countries,countryName}=ui;
    host.replaceChildren();host.open=model.expanded;
    host.append(E("summary","live-research-summary",L("liveHeading")));
    host.append(info(L("livePrivacy")));
    const form=E("form","live-research-form");
    const queryLabel=E("label","live-research-query");queryLabel.append(E("span","",L("liveTerms")));
    const query=E("input","field");query.type="search";query.required=true;query.minLength=2;query.maxLength=250;query.value=model.query;query.placeholder=L("livePlaceholder");query.setAttribute("aria-label",L("liveTerms"));query.setAttribute("aria-describedby","live-research-help");query.addEventListener("input",()=>{model.query=query.value});queryLabel.append(query);
    const countryLabel=E("label");countryLabel.append(E("span","",L("countryContext")));const country=E("select","field");country.setAttribute("aria-label",L("liveCountry"));country.append(new Option(L("worldwide"),"ALL"));
    for(const code of [...countries].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale())))country.append(new Option(countryName(code),code));
    country.value=model.country;country.addEventListener("change",()=>{model.country=country.value});countryLabel.append(country);
    const periodLabel=E("label");periodLabel.append(E("span","",L("livePeriod")));const period=E("select","field");period.setAttribute("aria-label",L("livePeriodLabel"));for(const [value,label] of [["24h",L("last24h")],["7d",L("last7d")],["30d",L("last30d")]])period.append(new Option(label,value));period.value=model.period;period.addEventListener("change",()=>{model.period=period.value});periodLabel.append(period);
    const submit=E("button","btn primary",L("liveSubmit"));submit.type="submit";submit.disabled=model.status==="loading";
    form.append(queryLabel,countryLabel,periodLabel,submit);form.addEventListener("submit",event=>{event.preventDefault();model.query=query.value.trim();model.expanded=true;run()});host.append(form);
    const helpBox=E("details","live-research-help");helpBox.append(E("summary","",L("liveHelpHeading")));
    const help=info(L("liveHelp"));help.id="live-research-help";helpBox.append(help);host.append(helpBox);
    const actions=E("div","live-research-actions");
    if(model.status==="loading")actions.append(B(L("cancelLive"),cancel,"btn outline"));
    if(model.result&&model.status!=="loading")actions.append(B(L("refreshLive"),()=>{Object.assign(model,{query:model.result.query,country:model.result.country,period:model.result.period});run(true)},"btn outline"));
    if(model.query||model.result)actions.append(B(L("clearLive"),clear,"btn outline"));host.append(actions);
    const status=E("p","live-research-status",statusMessage());status.setAttribute("role","status");status.setAttribute("aria-live","polite");host.append(status);
    if(model.query.trim())host.append(A(L("googleNews"),"https://news.google.com/search?q="+encodeURIComponent(model.query+(model.country!=="ALL"?" "+countryName(model.country):"")),"btn outline"));
    if(model.history.length){
      const history=E("div","live-research-history");history.append(E("span","muted",L("recentQueries")));
      for(const entry of model.history)history.append(B(entry.query+" · "+(entry.country==="ALL"?L("worldwide"):countryName(entry.country))+" · "+entry.period,()=>{Object.assign(model,entry);paint();host.querySelector('input')?.focus()},"btn small outline"));host.append(history);
    }
    const result=model.result;if(!result)return;
    const box=E("section","live-research-results");box.setAttribute("aria-label",L("liveResultsLabel"));
    box.append(E("h3","",L("liveResultHeading",{query:result.query,country:result.country==="ALL"?L("worldwide"):countryName(result.country),period:result.period})));
    box.append(info(L("liveResultNote",{time:time(result.fetchedAt),limit:window.PoliticsLiveNews.LIMIT})));
    if(model.status!=="ok")box.append(E("p","warning",L("previousResults")));
    if(!result.articles.length)box.append(info(L("liveEmpty")));
    const list=E("div","live-research-list");
    for(const article of result.articles){const card=E("article","live-research-item");const title=E("h4");title.append(A(article.title,article.url));card.append(title,E("p","muted",article.domain+(article.language?" · "+article.language:"")+(article.source_country?" · "+L("liveSourceCountry",{country:article.source_country}):"")+" · "+L("liveObserved",{time:article.seen_at?time(article.seen_at):L("unknown")})));list.append(card)}
    box.append(list);host.append(box);
  }
  function mount(target,context){host=target;ui=context;host.addEventListener("toggle",()=>{if(host===target&&target.isConnected)model.expanded=target.open});paint()}
  function prepare(query,country="ALL"){Object.assign(model,{query:String(query||"").slice(0,250),country,expanded:true});const parent=host?.closest('.news-filter-panel');if(parent)window.PoliticsUX.openFilters();paint();host?.querySelector('input')?.focus()}
  window.PoliticsLiveResearch=Object.freeze({mount,cancel,clear,prepare});
})();


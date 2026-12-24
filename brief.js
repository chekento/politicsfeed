/* All filters operate on local, enabled headline metadata. No extra network requests. */
(function(root){
  "use strict";
  const topics=["vote","law","world","money","energy","tech","borders","society"];
  const defaults=()=>({topic:"all",term:"",hours:0,kind:"all"});
  const instant=a=>Date.parse(a.published_at);
  function select(rows,opts,stamp,subject,compile){
    const {term="",hours=0,kind="all",topic="all",countries=[],feeds=[],interests=[]}=opts;
    const search=term?compile(term):null,seen=new Set(),end=Date.parse(stamp);
    const codes=new Set(countries),ids=new Set(feeds),tags=topic==="all"?interests:[topic];
    return rows.filter(a=>{
      if(!a.id||a.stale||seen.has(a.id)||kind!=="all"&&a.type!==kind)return false;
      if(codes.size&&!codes.has(a.country)||ids.size&&!ids.has(a.source_id))return false;
      if(hours){
        const age=end-instant(a);
        if(!Number.isFinite(age)||age<0||age>hours*3600000)return false;
      }
      if(tags.length&&!subject(a).some(t=>tags.includes(t)))return false;
      if(search&&!search(a))return false;
      seen.add(a.id);return true;
    }).sort((a,b)=>(instant(b)||0)-(instant(a)||0));
  }
  // Oldest to newest. Each title can belong to multiple topics.
  function activity(rows,stamp,subject){
    const end=Date.parse(stamp),series=Object.fromEntries(topics.map(k=>[k,Array(6).fill(0)]));
    for(const a of rows){
      const age=end-instant(a);
      if(a.stale||!Number.isFinite(age)||age<0||age>86400000)continue;
      for(const k of subject(a))if(series[k])series[k][Math.max(0,5-Math.floor(age/14400000))]++;
    }
    return Object.entries(series).map(([id,bins])=>({id,bins,total:bins.reduce((a,b)=>a+b,0)})).sort((a,b)=>b.total-a.total);
  }
  const clean=(list,valid,limit)=>Array.isArray(list)?Array.from(new Set(list.filter(v=>typeof v==="string"&&valid(v)))).slice(0,limit):[];
  function restore(o){
    return {myTopics:clean(o?.myTopics,k=>topics.includes(k),8),
      mySources:clean(o?.mySources,id=>/^[a-z0-9._-]{2,90}$/i.test(id),60),compactNews:o?.compactNews===true};
  }
  // Group display rows only. Counts and source links always use the underlying records.
  function groupTitles(rows,article=x=>x){
    const groups=new Map();
    for(const row of rows){
      const a=article(row);
      const key=[a.stale?"old":"current",a.imported?"own":"catalog",String(a.title).trim().replace(/\s+/gu," ")].join("\n");
      if(!groups.has(key))groups.set(key,{first:row,others:[]});
      else groups.get(key).others.push(a);
    }
    return [...groups.values()];
  }
  const api={select,activity,restore,defaults,topics,groupTitles};
  if(typeof module!=="undefined"&&module.exports){module.exports=api;return}
  const i18n={
    copies:["Weitere Fundstellen","More links","Autres liens","Más enlaces"],
    area:["Region","Region","Région","Región"],
    local:["Ortsbezug","Local mentions","Mentions locales","Menciones locales"],
    district:["Kreis","District","District","Distrito"],
    federal:["Bundesland","State","Land","Estado"],
    political:["Nur Politik","Politics only","Politique uniquement","Solo política"],
    placeNote:["Orts- und Kreisnamen sind Texttreffer in Überschriften. Die Landesauswahl zeigt weitere Meldungen aus regionalen Feeds. Der Ereignisort ist ungeprüft.","Local and district matches are names in headlines. State results are other headlines from regional feeds. Event locations are unverified.","Les noms locaux et de districts sont recherchés dans les titres. Le Land présente les autres titres régionaux. Les lieux ne sont pas vérifiés.","Los resultados locales y del distrito buscan nombres en titulares. El estado muestra otros titulares regionales. El lugar del suceso no está verificado."],
    mine:["Mein Feed","My feed","Mon fil","Mi portada"],
    now:["Themen der letzten 24 Stunden","Topics over 24 hours","Thèmes des dernières 24 h","Temas de las últimas 24 h"],
    lens:["Themenkarte","Topic map","Carte thématique","Mapa temático"],
    results:["Treffer","Results","Résultats","Resultados"],
    topics:["Meine Themen","My topics","Mes thèmes","Mis temas"],
    sources:["Meine Quellen","My sources","Mes sources","Mis fuentes"],
    saved:["Merkliste","Saved","Favoris","Guardados"],
    manage:["Anpassen","Customize","Personnaliser","Personalizar"],
    choose:["Thema und Zeit","Topic & time","Thème et période","Tema y periodo"],
    save:["Übernehmen","Apply","Appliquer","Aplicar"],
    reset:["Zurücksetzen","Reset","Réinitialiser","Restablecer"],
    news:["Meldungen","Headlines","Titres","Titulares"],
    follow:["Quelle folgen","Follow source","Suivre la source","Seguir fuente"],
    unfollow:["Quelle entfolgen","Unfollow source","Ne plus suivre","Dejar de seguir"],
    all:["Alle","All","Tous","Todos"],
    more:["Weitere anzeigen","Show more","Afficher plus","Ver más"],
    hint:["Wählen Sie Themen und Länder aus. Ohne Auswahl sehen Sie alle. Der Stern auf der Karte übernimmt dieselben Länder.","Select topics and countries. Leave either empty to include all. Countries sync with your map stars.","Choisissez des thèmes et des pays. Sans sélection, tout est inclus. Les pays sont liés aux favoris sur la carte.","Elija temas y países. Sin selección se incluyen todos. Los países se comparten con los favoritos del mapa."],
    following:["Über ⋯ bei einer Meldung können Sie der Quelle folgen.","Use ⋯ on a headline to follow the source.","Utilisez ⋯ sur un titre pour suivre la source.","Use ⋯ en un titular para seguir la fuente."],
    temporary:["Ihre Auswahl gilt für diese Sitzung.","These choices last for this session.","Sélection valable pour cette session.","La selección dura esta sesión."],
    kept:["Themen, Länder und Quellen werden lokal gespeichert.","Topics, countries and sources are saved locally.","Thèmes, pays et sources sont enregistrés localement.","Los temas, países y fuentes se guardan en este dispositivo."],
    savedHint:["Mit dem Lesezeichen merken Sie Artikel bis zum Neuladen.","Use the bookmark to save articles until reload.","Les favoris sont conservés jusqu’au rechargement.","Guarde titulares hasta volver a cargar la aplicación."],
    noDate:["Ohne Zeitangabe","Undated","Sans date","Sin fecha"],
    filter:["In Titeln suchen","Search headlines","Rechercher les titres","Buscar titulares"],
    onMap:["Treffer auf der Karte","Results on map","Résultats sur la carte","Resultados en el mapa"],
    caption:["Je Balken vier Stunden vor dem letzten Abruf, von links nach rechts. Mehrfachzuordnung möglich.","Four hours per bar, oldest first, ending at last refresh. Topics may overlap.","Chaque barre représente quatre heures avant la mise à jour, de gauche à droite. Les thèmes peuvent se recouper.","Cada barra representa cuatro horas hasta la última actualización, de izquierda a derecha. Los temas pueden coincidir."],
    sample:["Die Zeiträume enden beim letzten Abruf. Die Karte zählt Titel nach Quellenland. Globale Feeds ohne Länderzuordnung bleiben außerhalb der Karte.","Periods end at the last refresh. Map counts use the publisher’s country and exclude global feeds without a country.","Les périodes se terminent à la dernière mise à jour. La carte compte les titres par pays de la source, hors flux sans pays.","Los periodos terminan en la última actualización. Se cuentan titulares por país de la fuente y se excluyen canales sin país."],
    byCountry:["Quellenländer","Source countries","Pays des sources","Países de las fuentes"],
    within:["Auswahl durchsuchen","Search selection","Rechercher dans la sélection","Buscar en la selección"],
    recent:["Letzte 6 Stunden","Last 6 hours","Dernières 6 h","Últimas 6 h"],
    origin:["Herkunft der Quelle","Source country","Pays de la source","País de la fuente"],
    cap:["Bis zu 60 Quellen","Up to 60 sources","60 sources maximum","Hasta 60 fuentes"]
  };
  const t=k=>i18n[k][["de","en","fr","es"].indexOf(state.locale)]||i18n[k][1];
  const fmt=n=>n.toLocaleString(uiLocale());
  const icon=id=>PoliticsDesign.icon(id);
  const titleOf=q=>[q.term,q.topic!=="all"?Press.t(q.topic):"",q.hours?rangeTitle(q.hours):"",q.kind&&q.kind!=="all"?DeskUI.t(q.kind):""].filter(Boolean).join(" · ");
  function rangeTitle(h){return h===6?t("recent"):h===24?L("last24h"):h===168?L("last7d"):Press.t("full")}
  function pool(){
    const active=new Set(newsSourcePool().filter(f=>f.enabled&&!state.disabledSources.has(f.id)).map(f=>f.id));
    return newsArticlePool().filter(a=>!a.stale&&active.has(a.source_id));
  }
  function filter(rows,q){return select(rows,q,news.checked_at,Press.subjects,PoliticsNewsFilters.compileSearch)}
  function score(rows){
    return fmt(rows.length)+" "+Press.t("count")+" · "+fmt(new Set(rows.map(a=>a.source_id)).size)+" "+DeskUI.t("feeds");
  }
  function control(label,action,style,id){
    const b=B("",action,style);b.append(icon(id),E("span","",label));b.title=label;b.setAttribute("aria-label",label);return b;
  }
  function keyword(label,value){
    const f=E("input","field bf-query");f.type="search";f.maxLength=120;f.autocomplete="off";f.value=value;f.placeholder=label;f.setAttribute("aria-label",label);return f;
  }
  function menu(label,options,value,style){
    const b=E("select","field "+style);b.setAttribute("aria-label",label);
    for(const [k,name] of options)b.add(new Option(name,k));
    b.value=String(value);return b;
  }
  function range(value){return menu(Press.t("range"),[0,6,24,168].map(h=>[h,rangeTitle(h)]),value,"bf-range")}
  function also(container,rows){
    if(!rows.length)return;
    const d=E("details","bf-copies");
    d.append(E("summary","",t("copies")+" · "+rows.length));
    for(const a of rows){
      const link=A("",a.url,"bf-link");
      const source=catalogSource(a);
      link.append(E("strong","",a.source_name||a.source_id),E("small","",[source?.attribution_name,a.published_at?newsTime(a):t("noDate")].filter(Boolean).join(" · ")));
      d.append(link);
    }
    container.append(d);
  }
  function groupedArticle({first,others}){
    const box=articleItem(first.article,first);
    also(box.querySelector(".news-item-body")||box,others);
    return box;
  }
  function list(target,articles){
    const items=groupTitles(articles);
    target.replaceChildren();
    if(!items.length){target.append(info(Press.t("empty")));return}
    let cursor=0;
    const more=B(t("more"),()=>batch(),"btn outline bf-more");
    function batch(){
      more.remove();
      for(const {first:a,others} of items.slice(cursor,cursor+10)){
        const row=E("article","bf-row"),link=A("",a.url,"bf-link");
        const meta=[ISO.includes(a.country)?flag(a.country):"",a.source_name||a.source_id,a.published_at?newsTime(a):t("noDate")].filter(Boolean).join(" · ");
        link.append(E("small","",meta),HeadlineReader.strong(a));
        row.append(link,DeskUI.tools(a));also(row,others);target.append(row);
      }
      cursor+=10;if(cursor<items.length)target.append(more);
    }
    batch();
  }
  function toggleGroup(options,selected,onchange,kind){
    const box=E("div","bf-choices "+kind);
    for(const [key,label] of options){
      const button=B(label,()=>{
        if(selected.has(key))selected.delete(key);else selected.add(key);
        button.setAttribute("aria-pressed",String(selected.has(key)));onchange();
      },"bf-pill");
      button.dataset.key=key;button.setAttribute("aria-pressed",String(selected.has(key)));box.append(button);
    }
    return box;
  }
  function editor(update){
    const {d,body}=PoliticsUX.dialog(t("manage"),"bf-edit"),rows=pool();
    const tags=new Set(state.myTopics),codes=new Set(state.countryWatch),preview=E("strong","bf-count");
    const calc=()=>preview.textContent=score(filter(rows,{interests:[...tags],countries:[...codes]}));
    const nations=[...new Set([...state.countryWatch,...releaseDesk.focus,...rows.map(a=>a.country).filter(c=>ISO.includes(c))])];
    const labels=nations.map(c=>[c,flag(c)+" "+countryName(c)]);
    const query=keyword(EuroAtlas.tr("search"),"");
    const countries=toggleGroup(labels,codes,calc,"bf-codes");
    query.oninput=()=>{
      const q=PoliticsDE.fold(query.value.trim());
      for(const b of countries.children)b.hidden=!(PoliticsDE.fold(b.textContent).includes(q)||b.dataset.key.toLowerCase()===q);
    };
    const topicsPanel=toggleGroup(topics.map(tag=>[tag,Press.t(tag)]),tags,calc,"bf-tags");
    const action=B(t("save"),()=>{
      state.myTopics=[...tags];state.countryWatch=[...codes];persist();d.close();update();
      view.querySelector(".ea-atlas")?.dispatchEvent(new Event("watchchange"));
    },"btn primary bf-apply");
    const reset=B(t("reset"),()=>{
      tags.clear();codes.clear();query.value="";query.oninput();for(const b of body.querySelectorAll(".bf-pill"))b.setAttribute("aria-pressed","false");calc();
    },"btn outline bf-reset");
    const foot=E("div","bf-foot");foot.append(preview,reset,action);
    body.append(info(t("hint")),E("h3","",t("topics")),topicsPanel,E("h3","",t("byCountry")),query,countries,info(t(state.persist?"kept":"temporary")),foot);
    calc();d.showModal();
  }
  function follow(a){
    const id=a.source_id,active=state.mySources.includes(id),full=!active&&state.mySources.length>=60;
    const b=control(t(full?"cap":active?"unfollow":"follow"),()=>{
      state.mySources=active?state.mySources.filter(s=>s!==id):[...state.mySources,id];persist();
      view.querySelector(".bf-personal")?.dispatchEvent(new Event("sourceschanged"));
      if(!active)personal("sources");
    },"pf-tool bf-follow","sources");
    b.disabled=full;return b;
  }
  function personal(mode="mine"){
    if(view.querySelector(".bf-personal[open]")){
      view.querySelector(".bf-personal").dispatchEvent(new Event("showsources"));return;
    }
    const {d,body}=PoliticsUX.dialog(t("mine"),"bf-personal"),tabs=E("div","bf-tabs"),head=E("div","bf-top");
    const field=keyword(t("within"),""),timeframe=range(0),browse=E("div","bf-browse"),out=E("section","bf-list"),stat=E("small","bf-stat");
    stat.setAttribute("role","status");
    let timer;
    function switchMode(k){mode=k;field.value="";timeframe.value="0";paint()}
    for(const k of ["mine","sources","saved"]){
      const b=B(t(k),()=>switchMode(k),"bf-tab");b.dataset.key=k;tabs.append(b);
    }
    const manage=control(t("manage"),()=>editor(paint),"btn outline bf-manage","settings");
    const inputs=E("div","bf-inputs");inputs.append(field,timeframe);
    browse.append(inputs,stat,out);body.append(tabs,head,browse);
    function paint(){
      clearTimeout(timer);
      for(const b of tabs.children)b.setAttribute("aria-pressed",String(mode===b.dataset.key));
      head.replaceChildren();out.replaceChildren();inputs.hidden=mode==="saved";
      if(mode==="saved"){
        head.append(info(t("savedHint")));stat.textContent=sessionReading.size+" / 100";
        for(const [id,a] of [...sessionReading].reverse()){
          const r=E("div","bf-row"),link=A("",a.url,"bf-link");
          link.append(E("small","",a.source),HeadlineReader.strong(a));
          const remove=B("×",()=>{sessionReading.delete(id);DeskUI.syncMarks(id);paintReadingList(view.querySelector(".pf-reading-list"));paint()},"pf-x");
          remove.setAttribute("aria-label",DeskUI.t("remove")+" · "+a.title);r.append(link,remove);out.append(r);
        }
        return;
      }
      let opts={hours:Number(timeframe.value),term:field.value.trim()};
      if(mode==="sources"){
        const followList=E("div","bf-following");
        for(const id of state.mySources){
          const label=newsSourcePool().find(f=>f.id===id)?.name||id;
          const remove=B(label+" ×",()=>{state.mySources=state.mySources.filter(x=>x!==id);persist();paint()},"bf-pill");
          remove.setAttribute("aria-label",t("unfollow")+" · "+label);followList.append(remove);
        }
        head.append(info(t("following")),followList);
        opts.feeds=state.mySources;
      }else{
        opts.interests=state.myTopics;opts.countries=state.countryWatch;
        const summary=[state.myTopics.map(x=>Press.t(x)).join(", ")||Press.t("all"),state.countryWatch.map(c=>flag(c)+" "+countryName(c)).join(", ")||EuroAtlas.tr("all")];
        head.append(E("div","bf-summary",summary.join(" · ")),manage);
      }
      const result=mode==="sources"&&!opts.feeds.length?[]:filter(pool(),opts);
      stat.textContent=score(result);list(out,result);
    }
    field.oninput=()=>{clearTimeout(timer);timer=setTimeout(paint,140)};
    timeframe.onchange=paint;
    d.addEventListener("sourceschanged",paint);d.addEventListener("showsources",()=>switchMode("sources"));
    d.addEventListener("close",()=>clearTimeout(timer));
    paint();d.showModal();
  }
  function launcher(){return control(t("mine"),()=>personal(),"ed-short bf-open","news")}
  function mapDialog(apply,eu){
    const {d,body}=PoliticsUX.dialog(t("lens"),"bf-filter");
    const q=state.atlasQuery,form=E("form","bf-map-form"),term=keyword(Press.t("custom"),q.term);
    const category=menu(Press.t("all"),["all",...topics].map(k=>[k,Press.t(k)]),q.topic,"bf-topic");
    const period=range(q.hours);
    const kind=menu(L("sourceType"),[["all",L("allSourceTypes")],["media",L("mediaSources")],["official",L("officialSources")]],q.kind,"bf-kind");
    const result=E("strong","bf-count"),options=()=>({term:term.value.trim(),topic:category.value,kind:kind.value,hours:Number(period.value)});
    const rows=pool().filter(a=>eu?EuroAtlas.isMember(a.country):ISO.includes(a.country));
    const preview=()=>{result.textContent=score(filter(rows,options()))};
    const reset=B(t("reset"),()=>{category.value="all";term.value="";period.value="0";kind.value="all";preview()},"btn outline bf-reset");
    const submit=E("button","btn primary bf-apply",t("save"));submit.type="submit";
    result.setAttribute("role","status");
    const buttons=E("div","bf-foot");buttons.append(result,reset,submit);
    form.append(category,term,period,kind,buttons);form.oninput=preview;
    form.onsubmit=e=>{e.preventDefault();state.atlasQuery=options();d.close();apply()};
    body.append(info(t("sample")),form);preview();d.showModal();
  }
  function mapBar(redraw,isEU){
    const box=E("div","bf-mapbar");
    const b=control(t("choose"),()=>mapDialog(redraw,isEU()),"bf-choose","settings");
    const clear=B("×",()=>{state.atlasQuery=defaults();redraw();b.focus({preventScroll:true})},"pf-x bf-clear");
    clear.setAttribute("aria-label",t("reset"));
    const hits=B("",()=>{
      const q=state.atlasQuery,rows=mapRows().filter(a=>isEU()?EuroAtlas.isMember(a.country):ISO.includes(a.country));
      sheet(rows,titleOf(q)||t("news"));
    },"bf-hits");
    box.append(b,hits,clear);
    function update(key){
      box.hidden=key!=="news";
      if(box.hidden)return;
      const title=titleOf(state.atlasQuery);b.querySelector("span").textContent=title?title.replace(rangeTitle(24),"24 h").replace(rangeTitle(6),"6 h").replace(rangeTitle(168),"168 h"):t("choose");
      b.title=title||t("choose");b.setAttribute("aria-label",t("choose")+" · "+b.title);
      clear.hidden=!title;box.classList.toggle("bf-active",!!title);
      const n=mapRows().filter(a=>isEU()?EuroAtlas.isMember(a.country):ISO.includes(a.country)).length;
      hits.textContent=fmt(n)+" "+t("results")+" ›";
    }
    return {box,update};
  }
  const mapRows=()=>filter(pool(),state.atlasQuery);
  function sheet(rows,title){
    const {d,body}=PoliticsUX.dialog(title,"bf-detail"),out=E("div","bf-list");
    body.append(E("strong","bf-count",score(rows)),out);list(out,rows);d.showModal();
  }
  function region(node){
    const chain=PoliticsRegions.chain(regionRegistry.nodes,node.id);
    const land=chain.find(n=>n.level==="state");
    if(!land)return;
    const district=chain.find(n=>n.level==="district"&&n!==node);
    const {d,body}=PoliticsUX.dialog(PoliticsDE.place(node),"bf-region");
    const notes=E("details","bf-place-notes"),top=E("div","bf-place-top");
    notes.append(E("summary","",chain.filter(n=>n.level!=="country").map(n=>n.name).join(" › ")),info(t("placeNote")));
    const cells=E("div","bf-tabs"),out=E("div","bf-list"),stat=E("small","bf-stat");
    stat.setAttribute("role","status");
    let political=false,chosen=null;
    const toggle=B(t("political"),()=>{political=!political;chosen=null;paint()},"bf-pill bf-political");
    const timebox=range(0);
    const place=target=>{
      const match=PoliticsDE.mentionMatcher(regionRegistry.nodes,target);
      return a=>target&&a.country==="DE"&&(a.region===target.feed_region||match(a));
    };
    const exact=place(node),near=place(district);
    const rows=pool().filter(a=>a.country==="DE");
    function paint(){
      const buckets={local:[],district:[],federal:[]};
      for(const row of filter(rows,{hours:Number(timebox.value)})){
        if(political&&!PoliticsNewsFilters.political(row))continue;
        if(node.level!=="state"&&exact(row))buckets.local.push(row);
        else if(district&&near(row))buckets.district.push(row);
        else if(row.region===land.feed_region)buckets.federal.push(row);
      }
      toggle.setAttribute("aria-pressed",String(political));
      const keys=node.level==="state"?["federal"]:district?["local","district","federal"]:["local","federal"];
      chosen=chosen||keys.find(k=>buckets[k].length)||keys[0];
      cells.replaceChildren();
      for(const k of keys){
        const b=B("",()=>{chosen=k;paint();cells.querySelector('[aria-pressed=true]').focus({preventScroll:true})},"bf-tab");
        b.dataset.key=k;b.setAttribute("aria-pressed",String(chosen===k));
        b.append(E("span","",t(k)),E("b","",fmt(buckets[k].length)));cells.append(b);
      }
      const label=chosen==="local"?node.name:chosen==="district"?district.name:land.name;
      stat.textContent=label+" · "+score(buckets[chosen]);list(out,buckets[chosen]);
    }
    top.append(toggle,timebox);timebox.onchange=()=>{chosen=null;paint()};
    const localFeeds=B(DeSources.regionLabel()+" · "+land.name+" ›",()=>DeSources.show(land.feed_region),"btn outline bf-local-feeds");
    body.append(notes,cells,top,stat,localFeeds,out);paint();d.showModal();
  }
  function regionalButton(node){
    return control(t("area"),()=>region(node),"btn outline bf-region-open","world");
  }
  function trail(){
    const chart=E("section","bf-trail"),cards=E("div","bf-reel");
    const rows=pool(),data=activity(rows,news.checked_at,Press.subjects);
    if(!data[0]?.total)return chart;
    const label=E("div","bf-kicker"),help=B("i",()=>{
      const {d,body}=PoliticsUX.dialog(t("now"),"bf-about");
      body.append(info(t("caption")),info(Press.t("edition")),info(time(news.checked_at)));d.showModal();
    },"bf-help");
    help.setAttribute("aria-label",t("caption"));
    label.append(E("h2","",t("now")),help);
    for(const {id,bins,total} of data){
      if(!total)continue;
      const button=B("",()=>{
        const q={...defaults(),topic:id,hours:24};
        const {d,body}=PoliticsUX.dialog(Press.t(id),"bf-detail"),out=E("div","bf-list"),items=filter(rows,q);
        const map=control(t("onMap"),()=>{d.close();state.atlasQuery=q;state.euMap=false;state.atlasLayer="news";state.flyToCountry=null;changeView("world")},"btn primary bf-go-map","world");
        body.append(E("strong","bf-count",score(items)+" · "+L("last24h")),map,out);list(out,items);d.showModal();
      },"bf-card");
      button.dataset.topic=id;
      const bars=document.createElementNS("http://www.w3.org/2000/svg","svg");
      bars.setAttribute("viewBox","0 0 56 26");bars.classList.add("bf-bars");bars.setAttribute("aria-hidden","true");
      button.title=Press.t(id)+" · "+bins.join(" / ");
      button.setAttribute("aria-label",Press.t(id)+" · "+total+" "+Press.t("count")+" · "+bins.join(", "));
      bins.forEach((n,j)=>{
        const bar=document.createElementNS(bars.namespaceURI,"rect"),height=Math.max(2,Math.round(n/Math.max(...bins)*25));
        for(const [k,v] of Object.entries({x:j*9.5,y:26-height,width:6.5,height,rx:1.6,opacity:n?1:.22}))bar.setAttribute(k,v);
        bars.append(bar);
      });
      button.append(E("span","",Press.t(id)),E("b","",fmt(total)),bars);cards.append(button);
    }
    chart.append(label,cards);return chart;
  }
  root.Brief=Object.freeze({...api,t,groupedArticle,regionalButton,personal,launcher,mapBar,mapRows,trail,follow,sheet,titleOf});
})(globalThis);

/* Transient interface state stays in the current page. No check on startup. */
(function(){
  "use strict";
  const native=location.hostname==="appassets.androidplatform.net";
  function build(){
    return native?(/(?:^|\s)PoliticsFeed\/([^\s]+)/.exec(navigator.userAgent)?.[1]||""):
      (document.querySelector('meta[name="politicsfeed-build"]')?.content||"");
  }
  const translations={
    menu:["Menü","Menu","Menu","Menú"],
    filter:["Filter","Filters","Filtres","Filtros"],
    done:["Treffer anzeigen","Show results","Voir les résultats","Ver resultados"],
    overview:["Politiküberblick","Politics briefing","Aperçu politique","Resumen político"],
    newest:["Neueste zuerst","Newest first","Plus récents","Más recientes"],
    general:["Allgemeine Priorität","General priority","Priorité générale","Prioridad general"],
    personal:["Meine Priorität","My priority","Ma priorité","Mi prioridad"],
    mix:["Zuerst bis zu sechs politische Titel verschiedener Anbieter aus den letzten 24 Stunden der Ausgabe. Danach folgt die zeitliche Reihenfolge. Eine Suche bleibt chronologisch.","Up to six political headlines from distinct sites in the last 24 hours of this edition appear first. The rest and searches are chronological.","D’abord jusqu’à six titres politiques de sites différents des dernières 24 heures de cette édition. La suite et les résultats de recherche sont classés par date.","Primero, hasta seis titulares políticos de sitios diferentes de las últimas 24 horas de esta edición. El resto y las búsquedas se ordenan por fecha."],
    search:["Suche","Search","Recherche","Búsqueda"],
    places:["Thema, Land, Ort oder PLZ","Topic, country, town or postcode","Sujet, pays, ville ou code postal","Tema, país, ciudad o código postal"],
    countries:["Quellenländer","Source countries","Pays des sources","Países de las fuentes"],
    towns:["Orte in Deutschland","Places in Germany","Lieux en Allemagne","Lugares de Alemania"],
    across:["Suche in allen aktiven Quellen. Eine Auswahl ersetzt die bisherigen Nachrichtenfilter.","Search all active sources. A selection replaces existing headline filters.","Toutes les sources actives. Votre sélection remplacera les filtres actuels.","Todas las fuentes activas. La selección sustituirá los filtros actuales."],
    analysis:["Analyse","Analysis","Analyse","Análisis"],
    details:["Auf der Karte anzeigen","Show on map","Afficher sur la carte","Mostrar en el mapa"],
    version:["Version","Version","Version","Versión"],
    download:["APK herunterladen","Download APK","Télécharger l’APK","Descargar APK"],
    manual:["Nur auf Wunsch. Sie laden die APK selbst herunter und starten die Installation in Android.","On request only. Download the APK yourself and start installation in Android.","Sur demande uniquement. Téléchargez l’APK puis lancez son installation dans Android.","Solo bajo petición. Descargue el APK e inicie la instalación en Android."],
    private:["Privates Repository prüfen","Check private repository","Vérifier le dépôt privé","Consultar repositorio privado"],
    inspect:["Heruntergeladene APK prüfen","Check downloaded APK","Vérifier l’APK téléchargé","Comprobar el APK descargado"],
    gesture:["Zwei Finger zum Zoomen · Land antippen","Pinch to zoom · Tap a country","Pincez pour zoomer · Touchez un pays","Pellizque para ampliar · Toque un país"],
    snapshot:["Datenstand","As of","Données du","Datos del"],
    rss:["Nachrichtenquellen","News feeds","Sources d’actualités","Fuentes de noticias"],
    archive:["Wahlarchiv","Election archive","Archives électorales","Archivo electoral"],
    institutions:["Regierungen","Governments","Gouvernements","Gobiernos"],
    feeds:["Aktive Feeds","Active feeds","Flux actifs","Canales activos"],
    more:["Weitere Optionen","More options","Plus d’options","Más opciones"],
    noHits:["Keine lokalen Titel gefunden. Versuchen Sie die Live-Recherche.","No local headlines. Try live research.","Aucun titre local. Essayez la recherche en ligne.","Sin titulares locales. Pruebe la búsqueda en línea."]
  };
  const tr=key=>translations[key][["de","en","fr","es"].indexOf(state.locale)]||translations[key][1];
  function dialog(title,kind,persistent=false){
    const d=E("dialog","pf-sheet "+kind), head=E("header","pf-sheet-head"),body=E("div","pf-sheet-body");
    const x=B("×",()=>d.close(),"pf-x");
    x.title=window.DeskUI.t("close");x.setAttribute("aria-label",x.title);
    head.append(E("h2","",title),x);d.setAttribute("aria-label",title);d.append(head,body);
    d.addEventListener("click",event=>{
      if(event.target!==d)return;
      const r=d.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();
    });
    if(!persistent)d.addEventListener("close",()=>d.remove(),{once:true});
    view.append(d);
    return {d,body};
  }
  function closeTop(){
    const d=Array.from(document.querySelectorAll("dialog[open]")).pop();
    if(!d)return false;
    d.close();return true;
  }
  function showResult(status,result){
    status.replaceChildren();
    if(result.kind==="unavailable"){status.textContent=deskText(19);return}
    const newer=result.kind==="update";
    status.append(newer?deskText(17):deskText(18)+" ",A(result.tag,result.url));
    if(newer){
      status.append(A(tr("download")+" · "+(result.size/1048576).toLocaleString(uiLocale(),{maximumFractionDigits:1})+" MB",result.download,"btn pf-download"));
      if(result.digest)status.append(E("small","","SHA-256 "+result.digest));
    }
  }
  let pending=null;
  function privateResult(value){
    if(!pending?.isConnected)return;
    if(value==="busy"){pending.textContent="…";return}
    let list=null;try{list=JSON.parse(value)}catch{}
    showResult(pending,releaseDesk.releaseInfo(build(),list));pending=null;
  }
  function updates(){
    const panel=E("section","panel pf-release-desk"), status=E("div","note"),version=build();
    status.setAttribute("role","status");
    panel.append(E("h2","",deskText(14)),E("strong","pf-build",tr("version")+" "+version),info(tr("manual")));
    const button=B(deskText(15),async()=>{
      button.disabled=true;status.textContent="…";
      try{
        const catalogEndpoint=liveCatalog.endpoint();
        const result=await releaseDesk.check(version,fetch,releaseDesk.indexTargets({native,catalogEndpoint}));
        showResult(status,native&&catalogEndpoint!==liveCatalog.endpoint()?{kind:"unavailable"}:result);
      }finally{button.disabled=false}
    },"btn primary");
    panel.append(button,status,A(deskText(16)+" ↗",releaseDesk.releases,"btn outline"));
    if(native){
      const inspect=E("a","btn outline",tr("inspect"));inspect.href="check-lab-file";
      const token=E("a","btn outline",tr("private"));token.href="private-release-check";
      token.addEventListener("click",()=>{pending=status});
      panel.append(inspect,token);
    }
    window.DeskUI.verifyLocal(panel,version);
    return panel;
  }
  function menu(){
    const {d,body}=dialog(tr("menu"),"pf-menu");
    const trigger=document.getElementById("menu");
    trigger.setAttribute("aria-expanded","true");
    d.addEventListener("close",()=>trigger.setAttribute("aria-expanded","false"));
    const grid=E("div","pf-destinations");
    for(const id of ["dashboard","news","world","germany","elections","parties","governments","sources","settings"]){
      const key=id==="world"?"map":id;
      const label=id==="germany"?window.DeskUI.t("atlas"):L(key);
      const b=B("",()=>{d.close();changeView(id)},"btn outline");
      b.append(window.PoliticsDesign.icon(id==="germany"?"world":id),E("span","",label));
      b.dataset.destination=id;b.setAttribute("aria-current",id===state.view?"page":"false");grid.append(b);
    }
    body.append(grid,HeadlineReader.openButton(),PoliticsVideo.button(),Press.tools(),updates(),Press.themeTools());d.showModal();
  }
  function newsFor(code,query=""){
    for(const entry of activeNewsFilters())if(entry.id!=="disabled")entry.clear();
    Object.assign(state,{country:code,search:query,region:"DE",land:"",locationCity:"",locationMethod:"none",newsVisibleCount:null,newsFiltersOpen:false});
    persist();changeView("news");
  }
  function search(){
    const {d,body}=dialog(tr("search"),"pf-search");
    const form=E("form","pf-find"), q=E("input","field"),results=E("div","pf-matches"),submit=E("button","btn",L("searchAction"));
    q.type="search";q.autocomplete="off";q.placeholder=tr("places");q.maxLength=500;
    q.setAttribute("aria-label",q.placeholder);q.value=state.search;
    const enabled=new Set(newsSourcePool().filter(s=>s.enabled&&!state.disabledSources.has(s.id)).map(s=>s.id));
    const pool=newsArticlePool().filter(a=>enabled.has(a.source_id));
    const countries=ISO.map(code=>[code,countryName(code)]);
    const status=E("div","pf-count");status.setAttribute("role","status");
    let timer;
    function paint(){
      const value=q.value.trim(),term=window.PoliticsDE.fold(value);
      results.replaceChildren();status.textContent="";
      const found=value?countries.filter(([id,name])=>id.toLowerCase()===term||window.PoliticsDE.fold(name).startsWith(term)).slice(0,5):
        releaseDesk.focus.map(code=>[code,countryName(code)]);
      if(found.length){
        results.append(E("h3","",tr("countries")));
        const row=E("div","pill-row");
        for(const [code,label] of found)row.append(B(flag(code)+" "+label,()=>{d.close();newsFor(code)},"pill"));
        results.append(row);
      }
      if(!value)return;
      const places=window.PoliticsDE.search(regionRegistry.nodes,value,3);
      if(places.length)results.append(E("h3","",tr("towns")));
      for(const {node,path,zip} of places){
        const b=B("",()=>{d.close();window.PoliticsDE.openPlace(node)},"pf-hit");
        b.append(E("strong","",node.name),E("small","",[zip,...path.slice(0,-1).map(n=>n.name)].filter(Boolean).join(" · ")));
        const line=E("div","bf-place");line.append(b);
        if(node.level!=="country")line.append(Brief.regionalButton(node));
        results.append(line);
      }
      const hits=pool.filter(window.PoliticsNewsFilters.compileSearch(value));
      status.textContent=hits.length+" "+window.DeskUI.t("results");
      if(!hits.length){
        results.append(info(tr("noHits")),B(L("prepareLive"),()=>{
          d.close();newsFor("ALL",value);window.PoliticsLiveResearch?.prepare(value,"ALL");
        },"btn outline"));return;
      }
      results.append(E("h3","",L("sourceHeadlines")));
      for(const a of hits.slice(0,5)){
        const link=A(" ",a.url,"pf-hit");
        link.append(HeadlineReader.strong(a),E("small","",a.source_name+" · "+time(a.published_at)));results.append(link);
      }
    }
    form.addEventListener("submit",e=>{e.preventDefault();d.close();newsFor("ALL",q.value.trim())});
    q.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();d.close()}});
    q.addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(paint,130)});
    d.addEventListener("close",()=>clearTimeout(timer));
    form.append(q,submit);body.append(form,info(tr("across")));
    if(HeadlineReader.available()){
      const mt=(de,en,fr,es)=>[de,en,fr,es][({de:0,en:1,fr:2,es:3})[uiLocale()]??1];
      const international=E("details","pf-translate"),row=E("div","pf-translate-row"),lang=E("select","field"),note=E("p","pf-count"),preview=E("div","pf-translate-preview");
      international.append(E("summary","",mt("International suchen","Search internationally","Recherche internationale","Búsqueda internacional")));
      lang.setAttribute("aria-label",mt("Weitere Suchsprache","Additional search language","Langue de recherche supplémentaire","Idioma de búsqueda adicional"));
      const target=HeadlineReader.language();
      for(const code of ["en","de","fr","es","it","pl","nl","pt","cs","sv","da","fi","el","ro","hu","uk"].filter(code=>code!==target))lang.append(new Option(HeadlineReader.languageName(code),code));
      note.setAttribute("role","status");
      const translate=B(mt("Übersetzen","Translate","Traduire","Traducir"),async()=>{
        const raw=q.value.trim();
        if(!PoliticsNewsFilters.expandSearch(raw,raw)){note.textContent=mt("Bitte zuerst einen einfachen Suchbegriff ohne Operatoren eingeben (max. 160 Zeichen).","Enter a simple search term without operators (max 160 characters).","Saisissez un terme simple sans opérateurs (160 caractères max.).","Introduzca un término simple sin operadores (máx. 160 caracteres).");return}
        translate.disabled=true;preview.replaceChildren();note.textContent=mt("Übersetzung läuft …","Translating…","Traduction…","Traduciendo…");
        try{
          const result=await HeadlineReader.query(raw,lang.value,message=>{if(d.open)note.textContent=message});
          if(!d.open)return;
          if(raw!==q.value.trim()){note.textContent=mt("Suchbegriff geändert. Bitte erneut übersetzen.","Search term changed. Translate again.","Terme modifié. Traduisez à nouveau.","Término modificado. Traduzca de nuevo.");return}
          const extended=result.status==="translated"?PoliticsNewsFilters.expandSearch(raw,result.text):"";
          if(extended&&extended!==raw){
            note.textContent="";preview.append(E("strong","",result.text),B(mt("Zur Suche hinzufügen","Add to search","Ajouter à la recherche","Añadir a búsqueda"),()=>{
              if(q.value.trim()!==raw)return;
              q.value=extended;preview.replaceChildren();paint();
            },"btn outline"));
          }else if(result.status==="same"||extended===raw)note.textContent=mt("Keine zusätzliche Übersetzung nötig.","No additional translation needed.","Aucune traduction supplémentaire nécessaire.","No se necesita otra traducción.");
          else note.textContent=HeadlineReader.statusText(result,lang.value);
        }finally{translate.disabled=false}
      },"btn outline pf-translate-action");
      q.addEventListener("input",()=>preview.replaceChildren());
      international.append(E("small","",mt("Ergänzt den Suchbegriff in einer weiteren Sprache. Übersetzung auf dem Gerät; ggf. Sprachpaket über WLAN.","Adds the search term in another language. On-device translation; a model may require Wi-Fi.","Ajoute une langue à la recherche. Traduction locale ; téléchargement éventuel via Wi-Fi.","Añade otro idioma a la búsqueda. Traducción local; el modelo puede requerir Wi-Fi.")),row,note,preview);
      row.append(lang,translate);body.append(international);
    }
    body.append(status,results);
    d.showModal();q.focus();q.select();paint();
  }
  function article(a,actions){
    const {d,body}=dialog(deskText(4),"pf-actions");
    const topic=Press.subjects(a)[0];
    const compare=B(Press.t("compare")+(topic?" · "+Press.t(topic):""),()=>Press.compareDialog(topic||"all","",(releaseDesk.focus.includes(a.country)||EuroAtlas.isMember(a.country))?a.country:null),"pf-tool ed-from-article");
    compare.prepend(window.PoliticsDesign.icon("elections"));
    body.append(E("small","",a.source_name),HeadlineReader.strong(a),PoliticsVideo.button(a),...actions,compare);
    if(!a.imported)body.insertBefore(Brief.follow(a),compare);
    if(ISO.includes(a.country))body.append(EuroAtlas.articleMap(a.country));
    body.addEventListener("click",e=>{if(e.target.closest(".pf-tool"))d.close()},true);
    d.showModal();
  }
  function country(code,select,layer){
    const {d,body}=dialog(flag(code)+" "+countryName(code),"pf-country");
    const enabled=new Set(newsSourcePool().filter(f=>!state.disabledSources.has(f.id)&&f.enabled&&(state.sourceType==="all"||state.sourceType===f.type)).map(f=>f.id));
    const onMap=layer?.key==="news";
    const items=onMap?Brief.mapRows().filter(a=>a.country===code):newsArticlePool().filter(a=>a.country===code&&enabled.has(a.source_id)&&!a.stale);
    EuroAtlas.countryActions(d,body,code,layer);
    const count=new Set(items.map(a=>a.source_id)).size;
    body.append(info(items.length+" "+window.DeskUI.t("results")+" · "+count+" "+window.DeskUI.t("feeds")),
      B(tr("details"),()=>{d.close();select(code)},"btn outline"),
      B(onMap?Brief.t("results")+" · "+items.length:L("news"),()=>{d.close();if(onMap)Brief.sheet(items,countryName(code)+" · "+(Brief.titleOf(state.atlasQuery)||L("news")));else newsFor(code)},"btn primary"),
      B(L("sources"),()=>{d.close();state.sourceRegistryCountry=code;changeView("sources")},"btn outline"));
    if(onMap)body.append(B(Press.t("countryNews"),()=>{d.close();newsFor(code)},"btn outline"));
    if(releaseDesk.focus.includes(code)||EuroAtlas.isMember(code))body.append(B(Press.t("compare"),()=>{d.close();const q=onMap?state.atlasQuery:Brief.defaults();Press.compareDialog(q.topic,q.term,code,Boolean(state.euMap&&EuroAtlas.isMember(code)),q)},"btn outline"));
    for(const a of items.slice(0,3)){
      const link=A("",a.url,"pf-hit");link.append(HeadlineReader.strong(a),E("small","",a.source_name+" · "+time(a.published_at)));body.append(link);
    }
    d.showModal();
  }
  function openFilters(){
    const d=view.querySelector("dialog.pf-filters");
    if(!d)return;
    state.newsFiltersOpen=true;d.querySelector(".news-filter-panel").open=true;
    if(!d.open)d.showModal();
  }
  function newsroom(){
    const panel=view.querySelector(".news-filter-panel");
    if(!panel)return;
    const {d,body}=dialog(window.DeskUI.t("filters"),"pf-filters",true);
    const button=B(tr("filter"),openFilters,"btn outline pf-filter-toggle");
    button.setAttribute("aria-haspopup","dialog");
    view.querySelector("#news-search").parentElement.append(button);
    const field=view.querySelector("#news-search");
    field.placeholder=L("searchAction")+" …";
    const picker=view.querySelector(".filter-suite .region-picker");
    body.append(panel);
    if(state.newsBriefing&&state.priorityMode==="latest")panel.querySelector(".priority-header")?.after(info(tr("mix")));
    if(state.newsBriefing&&state.priorityMode==="latest"&&!state.search&&state.newsFeed==="ALL"){
      const title=view.querySelector(".news-main .heading h2");if(title)title.textContent=tr("overview");
    }
    if(picker)panel.querySelector(".pf-choices").after(picker);
    const done=B(visibleNews().length+" · "+tr("done"),()=>d.close(),"btn primary pf-done");
    d.append(done);
    d.addEventListener("close",()=>{
      if(!d.isConnected)return;
      panel.open=false;state.newsFiltersOpen=false;button.focus({preventScroll:true});
    });
    const data=dialog(tr("analysis"),"pf-analysis",true);
    data.body.append(view.querySelector(".newsroom-feed-status"),view.querySelector(".news-sidebar"));
    const row=view.querySelector(".pf-layout");
    const stats=B(tr("analysis"),()=>data.d.showModal(),"btn outline pf-stats");
    row.append(stats);
    if(state.newsFiltersOpen)openFilters();
  }
  function enhance(){
    const trigger=document.getElementById("menu");
    trigger.removeAttribute("aria-controls");trigger.setAttribute("aria-haspopup","dialog");
    trigger.title=tr("menu")+" · "+build();
    trigger.replaceChildren(E("span","","☰"),E("small","","v"+build().replace(/-lab$/,"")));
    document.querySelector(".topbar-inner").append(trigger);
    const badge=view.querySelector(".page-status");
    if(badge?.lastChild?.nodeType===3)badge.lastChild.textContent=badge.lastChild.textContent.replace(/^Snapshot/,tr("snapshot"));
    if(state.view==="news"&&!state.newsInternational)newsroom();

    if(state.view==="dashboard"){
      const cards=view.querySelectorAll(".dash-card");
      const labels=[tr("rss"),tr("institutions"),L("parties"),tr("archive")];
      cards.forEach((card,i)=>{
        if(!labels[i])return;
        card.querySelector(".dash-card-label").textContent=labels[i];
        card.setAttribute("aria-label",labels[i]+" · "+card.querySelector(".dash-card-value").textContent);
      });
    }
  }
  document.addEventListener("keydown",ev=>{
    if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==="k"&&!document.querySelector("dialog[open]")){
      ev.preventDefault();search();
    }
  });
  window.PoliticsUX=Object.freeze({dialog,newsFor,tr,menu,search,article,country,updates,privateResult,openFilters,closeTop,enhance});
})();

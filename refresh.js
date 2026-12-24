"use strict";
/* A manual foreground command. The page never accepts a URL as a feed target. */
(function(root){
  const featured=["ts-politics","us-npr-politics","gb-bbc-politics","au-abc-politics","ca-cbc-politics","fr-lemonde",
    "bt-topics","us-pbs-politics","uk-government-news","au-parliament-house","ca-government-news","de-zeit-politik",
    "de-spiegel-de","breg","de-sz-politik","de-ext-dlf-0","bt-hib","de-tagesspiegel","de-taz",
    "us-cbs-politics","gb-guardian-politics","ca-globalnews-politics","au-guardian-politics"];
  function choose(sources,ctx){
    const national=ctx.country&&ctx.country!=="ALL",specific=ctx.newsFeed&&ctx.newsFeed!=="ALL";
    const pool=sources.filter(s=>s.enabled&&!ctx.disabledSources?.has(s.id)&&
      (!specific||s.id===ctx.newsFeed)&&(!national||s.country===ctx.country)&&
      (!ctx.sourceType||ctx.sourceType==="all"||s.type===ctx.sourceType));
    const unique=new Map(pool.map(s=>[s.id,s])),out=new Set();
    function take(id){if(out.size<12&&unique.has(id))out.add(id)}
    (ctx.mySources||[]).forEach(take);
    if(ctx.country==="DE"&&ctx.region&&ctx.region!=="DE")
      pool.filter(s=>s.region===ctx.region).forEach(s=>take(s.id));
    if(!national)for(const c of ctx.countryWatch||[]){
      const s=pool.find(x=>x.country===c&&x.type==="media")||pool.find(x=>x.country===c);
      if(s)take(s.id);
    }
    // Prefer working national alternatives for the default mix. An explicit
    // individual, regional or followed feed can always be retried.
    for(const id of featured)if(!ctx.unavailable?.has(id))take(id);
    if(ctx.country==="DE")take("de-aw-votes");
    for(const s of pool)if(s.region===s.country&&!ctx.unavailable?.has(s.id))take(s.id);
    featured.forEach(take);
    for(const s of pool)if(s.region===s.country)take(s.id);
    for(const s of pool)take(s.id);
    return [...out].map(id=>unique.get(id));
  }
  function delta(before,after){
    const seen=new Set(),ids=new Set(),links=new Set();
    for(const a of before){ids.add(a.id);links.add(a.url)}
    for(const a of after){
      if(a.stale||ids.has(a.id)||links.has(a.url))continue;
      links.add(a.url);seen.add(a.id);
    }
    return seen;
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={choose,delta};return}
  const copy={
    refresh:["Aktualisieren","Refresh","Actualiser","Actualizar"],
    choices:["Abrufoptionen","Refresh options","Options d’actualisation","Opciones de actualización"],
    quick:["Schnellabruf","Quick refresh","Actualisation rapide","Actualización rápida"],
    sources:["Quellen","Sources","Sources","Fuentes"],
    explanation:["Die Auswahl richtet sich nach Land, Region, Quellentyp und gefolgten Quellen. Suchbegriffe bleiben auf Ihrem Gerät.",
      "Based on the country, region, source type and publishers you follow. Search terms stay on your device.",
      "Selon le pays, la région, le type et les sources suivies. Vos recherches restent sur cet appareil.",
      "Según país, región, tipo de fuente y fuentes seguidas. Sus búsquedas permanecen en el dispositivo."],
    full:["Gesamten Katalog abrufen","Refresh entire catalog","Actualiser tout le catalogue","Actualizar todo el catálogo"],
    cost:["Alle aktiven Katalogfeeds, auch ausgeblendete. Mehrere Minuten und höherer Datenverbrauch möglich.",
      "All active catalog feeds, including hidden ones. May take several minutes and use more data.",
      "Tous les flux actifs, même masqués. Plusieurs minutes et davantage de données possibles.",
      "Todos los canales activos, incluso ocultos. Puede tardar varios minutos y consumir más datos."],
    none:["Keine Katalogquelle für diesen Filter","No catalog source for this filter","Aucune source pour ce filtre","No hay fuentes para este filtro"],
    web:["Die Webversion prüft die neueste Ausgabe auf diesem Server. Die Android-App kann Quellen direkt abrufen.",
      "The web app checks for a newer edition on this server. Android can also contact publishers directly.",
      "La version web consulte la dernière édition du serveur. Android peut aussi interroger les sources directement.",
      "La versión web consulta la edición del servidor. Android puede contactar directamente con las fuentes."],
    stand:["Stand","As of","Édition","Edición"],
    pending:["Ausgabe anzeigen","Show edition","Voir l’édition","Ver edición"],
    loading:["Lädt …","Loading…","En cours…","Cargando…"],
    check:["Suche nach neuen Meldungen …","Checking for news…","Recherche en cours…","Buscando noticias…"],
    success:["Keine neuen Titel","No new headlines","Aucun nouveau titre","Sin nuevos titulares"],
    failed:["Abruf fehlgeschlagen. Bisherige Meldungen bleiben verfügbar.","Refresh failed. Previous headlines are still available.","Échec de l’actualisation. Les titres précédents restent disponibles.","Error al actualizar. Se conservan los titulares anteriores."],
    busy:["Ein Abruf läuft bereits.","Already refreshing.","Actualisation en cours.","Ya se está actualizando."],
    new:["Neu","New","Nouveau","Nuevo"],
    incoming:["Neu im Feed","New in feed","Nouveaux titres","Nuevos titulares"],
    ready:["Zum Aktualisieren loslassen","Release to refresh","Relâchez pour actualiser","Suelte para actualizar"],
    pull:["Zum Aktualisieren ziehen","Pull to refresh","Tirez pour actualiser","Deslice para actualizar"],
    received:["Quellen erreicht","sources reached","sources consultées","fuentes consultadas"],
    dismiss:["Ausblenden","Dismiss","Masquer","Ocultar"],
    scope:["Letzter Abruf","Last refresh","Dernière actualisation","Última actualización"],
    failedSources:["Nicht erreichbar","Unavailable","Indisponibles","No disponibles"],
    back:["Nach oben","Back to top","Haut de page","Volver arriba"]
  };
  const t=k=>copy[k][({de:0,en:1,fr:2,es:3})[uiLocale()]??1];
  const android=location.hostname==="appassets.androidplatform.net";
  let activity="",done=0,total=0,ok=0,newIds=new Set(),received=[],floating,bar,alertBox,
      timer=0,position=0,drag=null,feedback,armed=false,lastAttempt=0;
  const busy=()=>activity==="loading"||rssRefreshBusy;
  const supported=()=>state.view==="dashboard"||state.view==="news"&&!state.newsInternational;
  const scope=()=>choose(localNewsEdition?.catalog?.sources||[],{...state,unavailable:
    new Set((localNewsEdition?.snapshot?.sources||[]).filter(s=>s.state!=="ok").map(s=>s.id))});
  const localTime=(stamp,date=false)=>{
    if(!stamp||!Number.isFinite(Date.parse(stamp)))return "–";
    const value=new Date(stamp),today=value.toDateString()===new Date().toDateString();
    return value.toLocaleString(uiLocale(),{...(today&&!date?{}:{day:"numeric",month:"short"}),hour:"2-digit",minute:"2-digit"});
  };
  function icon(type="refresh"){
    const ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg"),p=document.createElementNS(ns,"path");
    s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");s.setAttribute("fill","none");
    s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","2");s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");
    p.setAttribute("d",type==="down"?"m7 10 5 5 5-5":type==="clock"?"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2":
      "M20.5 10A8.7 8.7 0 0 0 5 6.8L3.5 9m0-5v5h5m-5 5A8.7 8.7 0 0 0 19 17.2l1.5-2.2m0 5v-5h-5");
    s.append(p);return s;
  }
  function command(cls,full=false,dialog=null,selection=null){
    const feeds=full?[]:(selection||scope()),link=E(android?"a":"button",cls);
    if(android){
      const params=new URLSearchParams({lang:uiLocale()});
      if(!full)params.set("ids",feeds.map(s=>s.id).join(","));
      link.href="feeds-refresh?"+params;
    }else link.type="button";
    link.setAttribute("aria-label",t(full?"full":"refresh"));
    link.title=t(full?"full":"refresh")+(android&&!full?" · "+feeds.length:"");
    link.append(icon(),E("span","",t(full?"full":"refresh")));
    link.addEventListener("click",event=>{
      if(busy()){event.preventDefault();return}
      if(android&&!full&&!(selection||scope()).length){event.preventDefault();options();return}
      if(dialog)dialog.close();
      if(!android){event.preventDefault();void refreshNewsSnapshot()}
    });
    return link;
  }
  function options(){
    const {d,body}=PoliticsUX.dialog(t("choices"),"fr-sheet");
    const feeds=scope(),all=localNewsEdition?.catalog?.sources||[];
    if(!android){
      body.append(info(t("web")),command("fr-action",false,d));
    }else{
      const names=E("div","fr-sources");
      for(const row of feeds)names.append(E("span","",flag(row.country)+" "+row.name));
      const top=E("div","fr-summary");
      top.append(E("h3","",t("quick")),E("b","",feeds.length+" / 12"));
      body.append(top,info(t("explanation")));
      if(feeds.length)body.append(command("fr-action",false,d),names);
      else body.append(info(t("none")));
      body.append(E("h3","",all.filter(s=>s.enabled).length+" "+t("sources")),info(t("cost")),command("fr-all",true,d));
    }
    if(lastAttempt){
      body.append(E("h3","",t("scope")+" · "+localTime(lastAttempt)));
      if(activity==="failed")body.append(info(t("failed")));
      else if(total&&activity==="success"){
        body.append(info(ok+" / "+total+" "+t("received")));
        const rows=(pendingNewsSnapshot||localNewsEdition.snapshot).sources;
        const missed=rows.filter(s=>s.state!=="disabled"&&s.state!=="ok"&&!s.checked_at);
        if(missed.length)body.append(info(t("failedSources")+" · "+missed.map(s=>s.name||s.id).join(", ")));
      }
    }
    d.showModal();
  }
  function newRows(){
    const selected=new Set(newsSourcePool().filter(s=>s.enabled&&!state.disabledSources.has(s.id)).map(s=>s.id));
    return received.filter(a=>selected.has(a.source_id));
  }
  function showNew(){
    const rows=newRows();
    if(rows.length)Brief.sheet(rows,t("incoming")+" · "+rows.length);
  }
  function message(){
    if(busy())return total?done+" / "+total+" "+t("sources"):t("check");
    if(activity==="failed"||activity==="busy")return t(activity);
    if(activity==="success")return [total?ok+" / "+total+" "+t("received"):"",newIds.size?"":t("success")].filter(Boolean).join(" · ");
    return "";
  }
  function paint(){
    const aux=view.querySelector(".android-sync");
    if(aux){
      let note=aux.querySelector(".fr-aux");
      if(!note){note=E("div","fr-aux");note.setAttribute("role","status");aux.querySelector("a")?.after(note)}
      note.replaceChildren(E("span","",message()));
      if(pendingNewsSnapshot)note.append(B(t("pending"),applyPendingRss,"btn outline"));
    }
    if(!bar?.isConnected)return;
    const running=busy(),pending=!!pendingNewsSnapshot,rows=received.length?newRows():[];
    const label=running?t("loading"):t("refresh");
    for(const cmd of [bar.querySelector(".fr-action"),floating]){
      if(android&&!running){
        cmd.href="feeds-refresh?"+new URLSearchParams({lang:uiLocale(),ids:scope().map(s=>s.id).join(",")});
      }
      cmd.classList.toggle("fr-running",running);
      cmd.setAttribute("aria-disabled",String(running));
      cmd.setAttribute("aria-busy",String(running));
      cmd.querySelector("span").textContent=label;
    }
    const timeLabel=bar.querySelector(".fr-time");
    timeLabel.textContent=t("stand")+" "+localTime(localNewsEdition?.snapshot?.checked_at);
    timeLabel.title=news.checked_at||"";
    const progress=bar.querySelector("progress");
    progress.hidden=!running;
    if(total){progress.max=total;progress.value=done}else progress.removeAttribute("value");
    const note=message();
    alertBox.className="fr-result fr-"+activity;
    alertBox.hidden=!(pending||note||rows.length);
    const status=alertBox.querySelector(".fr-status");
    if(status.textContent!==note)status.textContent=note;
    const open=alertBox.querySelector(".fr-open");
    open.hidden=running||(!pending&&!rows.length);
    open.textContent=(pending?t("pending"):t("incoming"))+(rows.length?" · "+rows.length:"")+" ›";
    alertBox.querySelector(".fr-hide").hidden=running||pending;
    const dot=floating.querySelector("b");
    dot.hidden=running||(!pending&&!rows.length&&activity!=="failed");
    dot.textContent=activity==="failed"?"!":rows.length||"↑";
    floating.setAttribute("aria-label",pending&&!running?t("pending"):rows.length&&!running?t("incoming"):t("refresh"));
    onScroll(true);
  }
  function onScroll(fromPaint=false){
    if(!floating?.isConnected)return;
    const y=window.scrollY;
    if(y<160||view.querySelector(".rss-update-notice:not([hidden])"))floating.hidden=true;
    else if(busy()||pendingNewsSnapshot||y<position-2||fromPaint===true)floating.hidden=false;
    else if(y>position+2)floating.hidden=true;
    position=y;
  }
  function clear(){
    clearTimeout(timer);
    activity="";received=[];newIds=new Set();
    view.querySelectorAll(".fr-new").forEach(node=>node.remove());
    paint();
  }
  function begin(){
    clearTimeout(timer);activity="loading";lastAttempt=new Date().toISOString();
    if(!android)done=total=ok=0;
    paint();
  }
  function updated(before,after){
    newIds=delta(before.articles,after.articles);
    received=after.articles.filter(a=>newIds.has(a.id));
  }
  function finish(mode){
    activity=mode;
    if(mode==="success"&&!received.length&&!pendingNewsSnapshot&&total===ok){
      clearTimeout(timer);timer=setTimeout(()=>{if(activity==="success"){activity="";paint()}},9000);
    }
    paint();
  }
  function nativeEvent(code,n,count,reached){
    if(!android)return;
    if(code===4){if(!busy())finish("busy");return}
    if(code===0){
      if(activity!=="loading"){done=total=ok=0;begin()}
      total=count;done=Math.max(done,n);paint();return;
    }
    done=n;total=count;ok=reached;
    if(code===1){void refreshNewsSnapshot({nativeStored:true});return}
    if(code===2&&!pendingNewsSnapshot)updated(news,news);
    finish(code===2?"success":"failed");
  }
  function badge(a,target){
    if(newIds.has(a.id))target.prepend(E("span","fr-new",t("new")));
  }
  function mount(){
    cancel();
    floating?.remove();bar=null;floating=null;
    document.documentElement.classList.toggle("fr-page",supported());
    if(!supported()){paint();return}
    const hero=view.querySelector(".hero");if(!hero)return;
    bar=hero;hero.classList.add("fr-hero");
    hero.querySelector(".page-status")?.remove();
    const controls=E("div","fr-controls"),split=E("div","fr-split"),more=B("",options,"fr-more");
    more.title=t("choices");more.setAttribute("aria-label",t("choices"));more.setAttribute("aria-haspopup","dialog");more.append(icon("down"));
    split.append(command("fr-action"),more);
    const prefs=hero.querySelector(".ed-show");
    if(prefs){prefs.title=prefs.textContent;prefs.setAttribute("aria-label",prefs.title);controls.append(prefs)}
    controls.append(split);
    const line=E("div","fr-stamp");line.append(icon("clock"),E("time","fr-time"));
    const progress=E("progress","fr-progress");progress.setAttribute("aria-label",t("refresh"));
    hero.append(line,controls,progress);
    alertBox=E("div","fr-result");alertBox.hidden=true;
    const status=E("span","fr-status");status.setAttribute("role","status");
    const open=B("",()=>pendingNewsSnapshot?applyPendingRss():showNew(),"fr-open");
    const close=B("×",clear,"fr-hide");
    close.title=t("dismiss");close.setAttribute("aria-label",close.title);
    alertBox.append(status,open,close);hero.after(alertBox);
    floating=command("fr-float");floating.hidden=true;floating.append(E("b"));
    floating.addEventListener("click",event=>{
      if(busy())return;
      if(pendingNewsSnapshot||newRows().length){
        event.preventDefault();event.stopImmediatePropagation();
        if(pendingNewsSnapshot)applyPendingRss();else showNew();
      }
    },true);
    view.append(floating);paint();
  }
  // Start only at the top of a news page. Never intercept a map, a horizontal
  // carousel swipe, a text input, a sheet or a two-finger gesture.
  function cancel(){
    drag=null;armed=false;feedback?.remove();feedback=null;
  }
  document.addEventListener("touchstart",ev=>{
    cancel();
    if(!supported()||!bar?.isConnected||ev.touches.length!==1||scrollY>1||busy()||
      !view.contains(ev.target)||ev.target.closest("dialog,input,textarea,select,.geo-host,.geo-scroller,.atlas-map,[contenteditable]"))return;
    drag={x:ev.touches[0].clientX,y:ev.touches[0].clientY};
  },{passive:true});
  document.addEventListener("touchmove",ev=>{
    if(!drag)return;
    if(ev.touches.length!==1||scrollY>1||!bar?.isConnected){cancel();return}
    const dx=Math.abs(ev.touches[0].clientX-drag.x),dy=ev.touches[0].clientY-drag.y;
    if(dx>20&&dx>dy*.75||dy< -5){cancel();return}
    if(dy>0&&ev.cancelable)ev.preventDefault();
    if(dy<10&&!feedback)return;
    if(!feedback){
      feedback=E("div","fr-pull");feedback.append(icon(),E("span"));view.append(feedback);
    }
    armed=dy>=88;
    feedback.classList.toggle("fr-armed",armed);
    feedback.lastChild.textContent=t(armed?"ready":"pull");
    feedback.firstChild.style.transform="rotate("+Math.min(1,Math.max(0,dy)/88)*300+"deg)";
  },{passive:false});
  document.addEventListener("touchend",ev=>{
    const trigger=armed&&ev.touches.length===0&&bar?.isConnected&&!busy()&&scrollY<=1;
    cancel();
    if(trigger){
      if(ev.cancelable)ev.preventDefault();
      // A WebView swipe is not an Android navigation gesture. Keep the
      // foreground gesture check and offer explicit, trusted tap targets.
      if(android)options();
      else bar.querySelector(".fr-action").click();
    }
  },{passive:false});
  document.addEventListener("touchcancel",cancel,{passive:true});
  root.addEventListener("scroll",onScroll,{passive:true});
  root.PoliticsRefresh=Object.freeze({command,mount,nativeEvent,begin,finish,updated,paint,badge});
})(globalThis);

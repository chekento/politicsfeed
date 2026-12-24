"use strict";
/* New interactions are opt-in. The reading list and related items stay on the device. */
(function(){
  const labels={
    politics:["Politikfokus","Politics focus","Politique","Política"],
    focusNote:["Politische Quellen und Schlüsselwörter in Überschriften. Der Filter kann Meldungen übersehen.","Political feeds and keywords in headlines. Some stories may be missed.","Sources politiques et mots-clés dans les titres. Certains articles peuvent manquer.","Fuentes políticas y palabras clave en titulares. Pueden faltar noticias."],
    share:["Teilen","Share","Partager","Compartir"],
    related:["Ähnliche Titel","Related headlines","Titres similaires","Titulares relacionados"],
    relatedNote:["Gemeinsame Begriffe bei anderen Herausgebern. Die Beiträge können unterschiedliche Ereignisse behandeln.","Shared terms from other publishers. These stories may cover different events.","Termes communs chez d’autres éditeurs. Les événements peuvent différer.","Términos comunes de otros medios. Los hechos pueden ser distintos."],
    noMatch:["Keine weiteren Titel mit denselben Schlüsselwörtern.","No other headlines with matching keywords.","Aucun autre titre avec les mêmes mots-clés.","No hay otros titulares con las mismas palabras clave."],
    close:["Schließen","Close","Fermer","Cerrar"],
    remove:["Aus Merkliste entfernen","Remove from saved","Retirer de la liste","Eliminar de la lista"],
    limit:["Sie können pro Sitzung 100 Titel merken.","You can save 100 headlines per session.","Limite de 100 titres par session.","Límite de 100 titulares por sesión."],
    source:["Quellengebiet","Source region","Région de la source","Región de la fuente"],
    official:["Institution","Institution","Institution","Institución"],
    media:["Redaktion","News outlet","Média","Medio"],
    papers:["Parlamentsdokumente","Parliamentary documents","Documents parlementaires","Documentos parlamentarios"],
    mentions:["Ortsname im Titel","Place name in headline","Lieu cité dans le titre","Lugar citado en el titular"],
    cache:["Älterer Abruf","Cached headline","Titre en cache","Titular en caché"],
    results:["Treffer","Results","Résultats","Resultados"],
    feeds:["Feeds mit Titeln","Feeds with headlines","Flux avec titres","Fuentes con titulares"],
    jump:["Zu den Meldungen","Jump to news","Voir les titres","Ver titulares"],
    updateIntro:["Die Prüfung fragt GitHub nach veröffentlichten Versionen desselben Kanals. Bei einem privaten Repository können Sie den Link zur Version aus Ihrem angemeldeten Browser einfügen.","Check GitHub for releases on the same channel. For a private repository, paste a release link from your signed-in browser.","Consultez GitHub pour ce canal. Pour un dépôt privé, collez le lien de la version depuis votre navigateur connecté.","Consulte las versiones del mismo canal en GitHub. Si el repositorio es privado, pegue el enlace desde su navegador con sesión iniciada."],
    paste:["GitHub-Link oder Versionsnummer vergleichen","Compare a GitHub link or version","Comparer un lien GitHub ou une version","Comparar enlace o versión de GitHub"],
    compare:["Vergleichen","Compare","Comparer","Comparar"],
    bad:["Kein passender Release-Link oder anderer Installationskanal.","Invalid release link or different installation channel.","Lien incorrect ou autre canal de distribution.","Enlace inválido u otro canal."],
    notNewer:["Die eingegebene Version ist gleich oder älter.","The entered version is the same or older.","Version identique ou antérieure.","La versión es igual o anterior."],
    newer:["Neuere Versionsnummer","Newer version number","Numéro de version plus récent","Número de versión más reciente"],
    refresh:["Feeds abrufen","Refresh feeds","Actualiser les flux","Actualizar fuentes"],
    atlas:["Deutschlandatlas","Germany atlas","Atlas de l’Allemagne","Atlas de Alemania"],
    towns:["Gemeinden","Municipalities","Communes","Municipios"],
    parties:["Parteienname","Party name","Parti","Partido"],
    system:["Erkannte Sprache","Detected language","Langue détectée","Idioma detectado"],
    ago:["Datenstand","As of","Données du","Actualizado"],
    noSource:["Für diese Quelle wurden keine Titel geladen.","No headlines loaded for this source.","Aucun titre pour cette source.","No se han cargado titulares para esta fuente."],
    local:["Nur auf dem Gerät verglichen. Die Veröffentlichung wurde nicht geprüft.","Compared on this device only. Publication has not been verified.","Comparaison locale uniquement. Publication non vérifiée.","Comparación local. Publicación sin verificar."],
    filters:["Land, Quelle, Zeitraum und Sortierung","Country, source, dates and sort order","Pays, source, période et tri","País, fuente, periodo y orden"],
    mapNews:["Titel aus Quellen dieses Landes","Headlines from this country’s sources","Titres de sources de ce pays","Titulares de fuentes de este país"],
    mapElection:["Angekündigte Wahltermine","Announced elections","Élections annoncées","Elecciones anunciadas"],
    mapGov:["Amtliche Regierungsquellen","Official government sources","Sources gouvernementales officielles","Fuentes oficiales del gobierno"],
    mapParty:["Parteien im Verzeichnis","Parties in the directory","Partis répertoriés","Partidos registrados"],
    world:["Interaktive Weltkarte","Interactive world map","Carte mondiale interactive","Mapa mundial interactivo"],
    areaCount:["Länder und Gebiete","Countries and territories","Pays et territoires","Países y territorios"],
    nothing:["Kein Eintrag","No entries","Aucune entrée","Sin datos"],
    fewer:["Weniger","Fewer","Moins","Menos"],
    more:["Mehr","More","Plus","Más"],
    enter:["Enter drücken","Press Enter","Appuyez sur Entrée","Pulse Intro"],
    priority:["Warum hier?","Why here?","Pourquoi ici ?","¿Por qué aquí?"],
    full:["Karte im Vollbild öffnen","Open fullscreen map","Carte en plein écran","Abrir mapa a pantalla completa"],
    exitFull:["Vollbild schließen","Exit fullscreen","Quitter le plein écran","Salir de pantalla completa"],
    help:["Mehr Aktionen","More actions","Autres actions","Más acciones"]
  };
  function t(key){return labels[key][["de","en","fr","es"].indexOf(state.locale)]||labels[key][1]}
  function glyph(id){
    const paths={
      link:"M14 4h6v6M20 4 9 15M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5",
      copy:"M8 8h12v13H8zM15 5V3H4v13h1",
      save:"M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z",
      filter:"M3 5h18l-7 8v6l-4 2v-8z",
      share:"M7 12l10-6M7 12l10 6M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
      related:"M4 5h10M4 10h6M4 15h4M19 18l3 3M20 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0"
    };
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),p=document.createElementNS(ns,"path");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");p.setAttribute("d",paths[id]);svg.append(p);return svg;
  }
  function toast(message){
    let el=document.querySelector(".desk-toast");
    if(!el){el=E("div","desk-toast");el.setAttribute("role","status");document.body.append(el)}
    el.textContent=message;el.hidden=false;clearTimeout(el.timer);el.timer=setTimeout(()=>{el.hidden=true},2600);
  }
  function related(a,button){
    const allowed=new Set(newsSourcePool().filter(s=>s.enabled&&!state.disabledSources.has(s.id)).map(s=>s.id));
    const candidates=newsArticlePool().filter(b=>allowed.has(b.source_id));
    const links=window.PoliticsNewsFilters.related(a,candidates),dlg=E("dialog","pf-related"),head=E("div","heading");
    const title=E("h2","",t("related"));title.id="pf-related-title";dlg.setAttribute("aria-labelledby",title.id);
    const close=B(t("close"),()=>dlg.close(),"btn outline");
    head.append(title,close);dlg.append(head,HeadlineReader.strong(a),info(t("relatedNote")));
    if(!links.length)dlg.append(info(t("noMatch")));
    for(const entry of links){
      const row=E("article","pf-related-item");
      row.append(E("small","",entry.article.source_name+" · "+time(entry.article.published_at)),HeadlineReader.link(entry.article),E("small","",entry.words.join(" · ")));
      dlg.append(row);
    }
    dlg.addEventListener("close",()=>{dlg.remove();if(button.isConnected)button.focus({preventScroll:true})},{once:true});
    document.body.append(dlg);dlg.showModal();close.focus();
  }
  function tools(a){
    const bar=E("div","pf-article-tools");
    bar.setAttribute("role","group");bar.setAttribute("aria-label",deskText(4));
    let url=null;try{const u=new URL(a.url);if(u.protocol==="https:"&&!u.username&&!u.password)url=u.href}catch{}
    function add(id,label,fn){
      const item=fn?B("",fn,"pf-tool"):A("",url,"pf-tool");
      item.dataset.tool=id;item.title=label;item.setAttribute("aria-label",label);item.append(glyph(id));bar.append(item);return item;
    }
    if(url)add("link",deskText(5));
    const copy=add("copy",deskText(6),async()=>{
      try{
        if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);
        else{
          const field=E("textarea","sr-only");field.value=url;document.body.append(field);
          try{field.select();if(!document.execCommand("copy"))throw Error()}finally{field.remove();copy.focus({preventScroll:true})}
        }
        toast(deskText(12));
      }catch{toast(deskText(13))}
    });copy.disabled=!url;
    if(url&&navigator.share)add("share",t("share"),async()=>{
      try{await navigator.share({title:a.title,url})}catch(err){if(err.name!=="AbortError")copy.click()}
    });
    add("filter",deskText(7),()=>{
      if(!newsSourcePool().some(row=>row.id===a.source_id))return;
      Object.assign(state,{country:a.country==="GLOBAL"?"ALL":a.country,region:"DE",land:"",locationCity:"",locationMethod:"none",sourceType:"all",newsFeed:a.source_id,newsInternational:false,newsParty:"",search:"",newsVisibleCount:null,newsPeriod:"any",newsDateFrom:"",newsDateTo:"",newsFreshness:"all",newsTopic:"ALL",politicalOnly:false});
      persist();changeView("news");
      view.querySelector(".news-main")?.scrollIntoView({block:"start"});
    });
    const similar=add("related",t("related"),()=>related(a,bar.querySelector(".pf-more")));
    const mark=add("save",deskText(8),()=>{
      if(sessionReading.has(a.id)){sessionReading.delete(a.id);toast(t("remove"))}
      else if(sessionReading.size>=100){toast(t("limit"));return}
      else{sessionReading.set(a.id,{title:a.title,url,source:a.source_name,source_id:a.source_id,country:a.country,imported:a.imported});toast(deskText(9))}
      syncMarks(a.id);paintReadingList(view.querySelector(".pf-reading-list"));
    });
    mark.disabled=!url;mark.dataset.newsId=a.id;
    paintMark(mark);
    const other=Array.from(bar.children).filter(el=>el!==mark);
    for(const action of other){
      action.remove();
      action.append(E("span","",action.title));
    }
    const more=B("•••",()=>window.PoliticsUX.article(a,other),"pf-tool pf-more");
    more.setAttribute("aria-label",deskText(4));more.title=deskText(4);more.setAttribute("aria-haspopup","dialog");
    bar.append(more);
    return bar;
  }
  function paintMark(b){
    const on=sessionReading.has(b.dataset.newsId);b.setAttribute("aria-pressed",String(on));
    b.title=on?t("remove"):deskText(8);b.setAttribute("aria-label",b.title);
  }
  function syncMarks(id){for(const b of view.querySelectorAll("[data-news-id]"))if(b.dataset.newsId===id)paintMark(b)}
  function verifyLocal(panel,version){
    const shell=E("details","pf-local-check"),form=E("form","inline-form"),field=E("input","field");
    field.type="text";field.autocomplete="off";field.maxLength=220;field.placeholder="v0.1.57-lab";field.setAttribute("aria-label",t("paste"));
    const action=E("button","btn outline",t("compare")),message=E("p","note");message.setAttribute("role","status");
    form.addEventListener("submit",ev=>{
      ev.preventDefault();const result=releaseDesk.compareLink(version,field.value);
      message.replaceChildren();
      if(result.kind==="unavailable"){message.textContent=t("bad");return}
      message.append(result.kind==="current"?t("notNewer"):t("newer")+" ",A(result.tag,result.url),info(t("local")));
    });
    form.append(field,action);shell.append(E("summary","",t("paste")),form,message);panel.append(shell);
  }
  window.DeskUI=Object.freeze({t,tools,syncMarks,verifyLocal});
})();

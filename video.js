"use strict";
// Public channel identities. Videos stay on YouTube. No background requests.
(function(root){
  const channels=[["DE","tagesschau","UC5NOEUbkLheQcaaRldYW5GA","de","media"],
    ["DE","phoenix","UCwyiPnNlT8UABRmGmU0T9jg","de","media"],
    ["DE","ZDFheute Nachrichten","UCeqKIgPQfNInOswGRWt48kQ","de","media"],
    ["DE","Deutscher Bundestag","UCbh5D3EdIHP4YQA5X-eK1ug","de","official"],
    ["DE","Bundesregierung","UCcnFmkINMo4Jmkx5mvlCh6g","de","official"],
    ["DE","DW Deutsch","UCMIgOXM2JEQ2Pv2d0_PVfcg","de","media"],
    ["DE","BR24","UCcweJsCV2TUP_kzMX25U-oQ","de","media"],
    ["DE","NDR Info","UCAKB9wGGRccBDrvbbbmgetw","de","media"],
    ["DE","Deutschlandfunk","UCkCab7liRnZSZsN8YqzhuuA","de","media"],
    ["DE","SPIEGEL TV & DER SPIEGEL","UC1w6pNGiiLdZgyNpXUnA4Zw","de","media"],
    ["DE","SWR Aktuell","UC8QedS73bpbCUx751nLGueQ","de","media"],
    ["DE","hessenschau","UCPhsnKyNcH3huafz_wNG_5A","de","media"],
    ["DE","Fridays for Future DE","UCZwF7J5rbyJXBZMJrE_8XCA","de","civil"],
    ["DE","frontal","UCDw0K7K658-ztRuCn2mn0Kw","de","media"],
    ["DE","Monitor","UC1cQzKmbx9x0KipvoCt4NJg","de","media"],
    ["DE","ARD","UCqmQ1b96-PNH4coqgHTuTlA","de","media"],
    ["GB","BBC News","UC16niRr50-MSBwiO3YDb3RA","en","media"],
    ["GB","UK Parliament","UCMasyWuE1P2AaEKw_FkGq9g","en","official"],
    ["GB","Sky News","UCoMdktPbSTixAyNGwb-UYkQ","en","media"],
    ["GB","Channel 4 News","UCTrQ7HXWRRxr7OsOtodr2_w","en","media"],
    ["GB","Guardian News","UCIRYBXDze5krPDzAEOxFGVA","en","media"],
    ["US","C-SPAN","UCb--64Gl51jIEVE-GLDAVTg","en","media"],
    ["US","PBS NewsHour","UC6ZFN9Tx6xh-skXCuRHCDpQ","en","media"],
    ["US","Associated Press","UC52X5wxOL_s5yw0dQk7NtgA","en","media"],
    ["US","CBS News","UC8p1vwvWtl6T73JiExfWs1g","en","media"],
    ["US","NPR","UCJnS2EsPfv46u1JR8cnD0NA","en","media"],
    ["US","NBC News","UCeY0bbntWzzVIaj2z3QigXg","en","media"],
    ["US","ABC News","UCBi2mrWuNuyYy4gbM6fU18Q","en","media"],
    ["US","CNN","UCupvZG-5ko_eiXAupbDfxWw","en","media"],
    ["US","The Hill","UCPWXiRWZ29zrxPFIQT7eHSA","en","media"],
    ["US","POLITICO","UCgjtvMmHXbutALaw9XzRkAg","en","media"],
    ["US","Washington Post","UCHd62-u_v4DvJ8TCFtpi4GA","en","media"],
    ["CA","CBC News","UCuFFtHWoLl5fauMMD5Ww2jA","en","media"],
    ["CA","Global News","UChLtXXpo4Ge1ReTEboVvTDg","en","media"],
    ["CA","CTV News","UCi7Zk9baY1tvdlgxIML8MXg","en","media"],
    ["CA","Radio-Canada Info","UClxaaAzHu1B5EoTtBYea7ig","fr","media"],
    ["AU","ABC News (Australia)","UCVgO39Bk5sMo66-6o6Spn6Q","en","media"],
    ["AU","SBS News","UCuuTCooIMbBFHNbPcSS70uw","en","media"],
    ["EU","European Parliament","UCvU4p_w08osQsrNi_I4ZtDA","en","official"],
    ["EU","European Commission","UCMPaviJxybo1RTdzvYcU91A","en","official"],
    ["EU","Council of the EU","UCLPG_xkgSWeWnOhBsi-jxCA","en","official"],
    ["EU","euronews (deutsch)","UCACdxU3VrJIJc7ujxtHWs1w","de","media"],
    ["EU","ARTEde","UCLLibJTCy3sXjHLVaDimnpQ","de","media"],
    ["EU","euronews (en français)","UCW2QcKZiU8aUGg4yxCIditg","fr","media"],
    ["EU","FRANCE 24 English","UCQfwfsi5VrQ8yKZ-UWmAEFg","en","media"],
    ["EU","FRANCE 24","UCCCPCZNChQdGa9EkATeye4g","fr","media"],
    ["GB","ITV News","UCFQgi22Ht00CpaOQLtvZx2A","en","media"],
    ["EU","euronews (in Italiano)","UC1mX9vuLOYf8fhaXS_KcDRg","it","media"],
    ["EU","euronews (en español)","UCyoGb3SMlTlB8CLGVH4c8Rw","es","media"],
    ["EU","Euronews em Português","UCUmEPYxmnyQDeRUcFkslmQw","pt","media"]];
  const videoUrl=raw=>{
    try{
      const u=new URL(raw);
      if(u.origin!=="https://www.youtube.com"||u.username||u.password)return "";
      const id=u.pathname==="/watch"?u.searchParams.get("v"):u.pathname.match(/^\/(?:shorts|live)\/([a-zA-Z0-9_-]{11})$/)?.[1];
      return id&&/^[\w-]{11}$/.test(id)?"https://www.youtube.com/watch?v="+id:"";
    }catch{return ""}
  };
  const clean=(query,tail="")=>{
    const term=String(query||"").replace(/[\x00-\x1f\x7f]/g," ").replace(/\s+/gu," ").trim();
    if(!term)return "";
    const suffix=tail?" "+tail:"";
    return (term.slice(0,180-suffix.length).replace(/[\ud800-\udbff]$/,"").trim()+suffix).normalize("NFC");
  };
  const normalizePins=value=>Array.isArray(value)?[...new Set(value.filter(id=>channels.some(row=>row[2]===id)))]:[];
  if(typeof module!=="undefined"&&module.exports){module.exports={channels,videoUrl,clean,normalizePins};return}
  const t=(de,en,fr,es)=>[de,en,fr,es][({de:0,en:1,fr:2,es:3})[uiLocale()]??1];
  const channelTitle=()=>t("Kanäle","Channels","Chaînes","Canales");
  const vids=()=>t("Videos","Videos","Vidéos","Vídeos");
  const hubName=()=>t("YouTube · Politik","YouTube · Politics","YouTube · Politique","YouTube · Política");
  const icon=()=>{const s=E("span","yt-play");s.setAttribute("aria-hidden","true");return s};
  const go=(text,link,css="yt-go")=>{const a=A(text+" ↗",link,css);a.rel="noopener noreferrer";a.referrerPolicy="no-referrer";return a};
  function button(article=null){
    const label=article?t("Auf YouTube recherchieren","Research on YouTube","Rechercher sur YouTube","Buscar en YouTube"):"YouTube";
    const b=B("",()=>open(article),article?"pf-tool yt-related":"yt-open");
    b.append(icon(),E("span","",label));b.setAttribute("aria-haspopup","dialog");return b;
  }
  const session=new Map();
  function open(article){
    const {d,body}=PoliticsUX.dialog(hubName(),"yt-sheet"),tabs=E("div","yt-tabs"),content=E("section","yt-pane");
    const android=PoliticsUserFeed.native(),S=PoliticsShortcuts;
    let mode=article||state.search?"search":"channels",controller=null,current=article?.country||state.country;
    let country=channels.some(x=>x[0]===current)?current:uiLocale()==="de"?"DE":"ALL";
    let query=clean(article?(HeadlineReader.lookup(article)||(!HeadlineReader.active()||HeadlineReader.same(article)?article.title:"")):state.search);
    let kind=0,term="",picked=null,dirty=false,onlyPins=false;
    const favoriteLabel=()=>t("Meine Kanäle","My channels","Mes chaînes","Mis canales");
    const isPinned=id=>state.youtubeChannels.includes(id);
    function pinButton(id,repaint){
      const b=B("",()=>{state.youtubeChannels=isPinned(id)?state.youtubeChannels.filter(x=>x!==id):normalizePins([...state.youtubeChannels,id]);persist();repaint()},"yt-pin");
      b.textContent=isPinned(id)?"★":"☆";
      b.setAttribute("aria-label",isPinned(id)?t("Kanal nicht mehr merken","Unpin channel","Retirer la chaîne","Quitar canal"):t("Kanal merken","Pin channel","Épingler la chaîne","Guardar canal"));
      b.title=b.getAttribute("aria-label");b.setAttribute("aria-pressed",String(isPinned(id)));return b;
    }
    const types=[["search",t("Suche","Search","Recherche","Buscar")],["channels",channelTitle()],["saved",t("Kurzbefehle","Shortcuts","Raccourcis","Atajos")]];
    for(const [key,label] of types){
      const b=B(label,()=>{mode=key;picked=null;paint()},"yt-tab");
      b.dataset.yt=key;tabs.append(b);
    }
    function renderSearch(){
      const form=E("form","yt-search"),field=E("textarea","field yt-query"),tags=E("div","yt-tags");
      field.rows=3;field.maxLength=S.MAX_QUERY;field.placeholder=t("Thema oder Schlagzeile","Topic or headline","Sujet ou titre","Tema o titular");
      field.setAttribute("aria-label",field.placeholder);field.value=query;
      const intro=E("div","yt-intro");
      intro.append(E("small","",article?.source_name||t("Videorecherche","Video search","Recherche vidéo","Buscar vídeos")));
      if(article){
        const choices=E("div","yt-choices");
        const use=B("",()=>fill(HeadlineReader.lookup(article)||article.title),"yt-locale");
        const raw=B(t("Original","Original","Original","Original"),()=>fill(article.title),"yt-raw");
        function sync(){
          const title=HeadlineReader.lookup(article);
          use.hidden=!title;use.textContent=HeadlineReader.language().toUpperCase();
          if(!dirty&&title)fill(title,false);
        }
        choices.append(use,raw);intro.append(choices);
        const listener=()=>{if(d.open&&form.isConnected)sync()};
        document.addEventListener("pf-title-ready",listener);
        form.cleanup=()=>document.removeEventListener("pf-title-ready",listener);
        queueMicrotask(sync);
      }
      const variants=[
        [t("Alle","All","Tout","Todo"),""],
        ["Shorts","#Shorts"],
        ["Live","live"],
        [t("Analyse","Analysis","Analyse","Análisis"),t("Analyse","analysis","analyse","análisis")],
        [t("Debatte","Debate","Débat","Debate"),t("Debatte","debate","débat","debate")]
      ];
      for(const [label,suffix] of variants){
        const index=tags.children.length;
        tags.append(B(label,()=>{kind=index;update()},"yt-chip"));
      }
      const link=go(t("YouTube öffnen","Open YouTube","Ouvrir YouTube","Abrir YouTube"),"https://www.youtube.com/","yt-go yt-submit");
      const save=B(t("Suche merken","Save search","Enregistrer","Guardar"),()=>{
        const value=clean(query,variants[kind][1]);if(!value)return;
        const id="video-"+crypto.randomUUID();
        const result=S.add(state.youtubeShortcuts,value.slice(0,60).replace(/[\ud800-\udbff]$/,""),value,id);
        if(!result.ok){note.textContent=state.youtubeShortcuts.length>=S.MAX_ITEMS?t("Alle 24 Plätze sind belegt.","All 24 slots are full.","24 emplacements occupés.","24 espacios ocupados."):t("Schon gespeichert.","Already saved.","Déjà enregistré.","Ya guardado.");return}
        state.youtubeShortcuts=result.items;persist();mode="saved";paint();
      },"yt-save");
      const note=E("p","yt-note"),actions=E("div","yt-actions");
      note.setAttribute("role","status");
      function fill(text,mark=true){dirty=mark;field.value=clean(text);update()}
      function update(){
        query=field.value;
        const value=clean(query,variants[kind][1]),url=S.youtubeUrl(value);
        for(const [i,b] of [...tags.children].entries())b.setAttribute("aria-pressed",String(i===kind));
        if(url)link.href=url;else link.removeAttribute("href");
        link.setAttribute("aria-disabled",String(!url));save.disabled=!url;
        note.textContent=t("Erst beim Öffnen erhält YouTube die Suchbegriffe. Die Auswahl ergänzt den Suchtext.","Only opening YouTube sends the query. Options add search terms.","Seule l’ouverture de YouTube transmet la recherche. Les options ajoutent des mots.","La búsqueda solo se envía al abrir YouTube. Las opciones añaden palabras.");
      }
      field.oninput=()=>{dirty=true;update()};
      form.onsubmit=e=>{e.preventDefault();if(link.hasAttribute("href"))link.click()};
      actions.append(link,save);form.append(intro,field,tags,actions,note);content.append(form);update();
      const quick=E("div","yt-list");
      for(const row of state.youtubeShortcuts.slice(0,4)){
        const b=B(row.label,()=>fill(row.query),"yt-example");b.append(E("span","","↗"));quick.append(b);
      }
      if(quick.children.length)content.append(E("h3","",t("Suchvorlagen","Search templates","Modèles","Plantillas")),quick);
    }
    function saved(){
      content.append(E("p","yt-note",state.persist?t("Auf diesem Gerät gespeichert.","Stored on this device.","Enregistré sur cet appareil.","Guardado en este dispositivo."):
        t("Nur für diese Sitzung. Dauerhaftes Speichern können Sie in den Einstellungen erlauben.","Session only. Allow local storage in Settings to keep searches.","Session uniquement. Autorisez le stockage dans les paramètres.","Solo esta sesión. Active el almacenamiento en ajustes.")));
      const list=E("div","yt-list");content.append(list);
      for(const row of state.youtubeShortcuts){
        const card=E("article","yt-card"),edit=B("",()=>{dirty=true;query=row.query;kind=0;mode="search";paint()},"yt-pick");
        edit.append(E("strong","",row.label));if(row.label!==row.query)edit.append(E("small","",row.query));
        card.append(edit,go(t("Öffnen","Open","Ouvrir","Abrir"),S.youtubeUrl(row.query),"yt-external"));list.append(card);
      }
      content.append(B(t("Kurzbefehle verwalten","Manage shortcuts","Gérer les raccourcis","Gestionar atajos"),()=>{
        d.close();state.partySubtab="shortcuts";state.shortcutEditing=null;changeView("parties");
      },"btn outline yt-manage"));
    }
    function renderChannels(){
      const filters=E("div","yt-filters"),field=E("input","field yt-find"),select=E("select","field yt-market"),list=E("div","yt-list");
      field.type="search";field.value=term;field.placeholder=t("Kanal suchen","Find a channel","Trouver une chaîne","Buscar canal");field.setAttribute("aria-label",field.placeholder);
      select.setAttribute("aria-label",t("Land","Country","Pays","País"));
      for(const c of ["ALL","DE","US","GB","CA","AU","EU"]){
        select.append(new Option(c==="ALL"?t("Alle Länder","All countries","Tous les pays","Todos los países"):c==="EU"?t("Europa","Europe","Europe","Europa"):countryName(c),c));
      }
      select.value=country;
      const total=E("strong","yt-count");
      const favorites=B("",()=>{onlyPins=!onlyPins;results()},"yt-chip yt-favorites");
      filters.append(field,select);content.append(filters,favorites,total,list);
      function results(){
        list.replaceChildren();
        favorites.textContent=favoriteLabel()+" · "+state.youtubeChannels.length;
        favorites.setAttribute("aria-pressed",String(onlyPins));
        select.disabled=onlyPins;
        const rows=channels.filter(([c,n,id])=>(onlyPins?isPinned(id):country==="ALL"||country===c)&&n.toLocaleLowerCase().includes(term.trim().toLocaleLowerCase()))
          .sort((a,b)=>Number(isPinned(b[2]))-Number(isPinned(a[2])));
        total.textContent=channelTitle()+" · "+rows.length+" / "+channels.length;
        if(!rows.length)list.append(B(t("Alle Kanäle anzeigen","All channels","Toutes les chaînes","Todos los canales"),()=>{onlyPins=false;country="ALL";term="";paint()},"btn outline"));
        for(const row of rows){
          const [c,n,id,lang,group]=row;
          const card=E("article","yt-card"),b=B("",()=>{picked=row;paint()},"yt-pick");
          const source=group==="official"?t("Institution","Institution","Institution","Institución"):group==="civil"?t("Initiative","Initiative","Initiative","Iniciativa"):t("Medien","Media","Média","Medios");
          b.append(E("strong","",n),E("small","",c+" · "+source+" · "+lang.toUpperCase()));
          card.append(b,pinButton(id,results),B(vids()+" ›",()=>{picked=row;paint()},"yt-view"));list.append(card);
        }
      }
      field.oninput=()=>{term=field.value;results()};select.onchange=()=>{country=select.value;results()};results();
    }
    function detail(){
      const [c,n,id,lang]=picked;
      const source={name:n,url:"https://www.youtube.com/feeds/videos.xml?channel_id="+id};
      const base="https://www.youtube.com/channel/"+id;
      const head=E("div","yt-intro"),intro=E("section","yt-channel"),actions=E("div","yt-tags");
      head.append(B("‹ "+channelTitle(),()=>{picked=null;paint()},"yt-back"),E("small","",c+" · "+lang.toUpperCase()));
      actions.append(go(vids(),base+"/videos","yt-external"),go("Shorts",base+"/shorts","yt-external"),go("Live",base+"/streams","yt-external"));
      const heading=E("div","yt-intro");
      heading.append(E("h3","",n),pinButton(id,()=>paint()));intro.append(heading,actions);
      // YouTube's standard channel search URL; queries leave the app only when opened.
      const search=E("form","yt-channel-search"),field=E("input","field");
      field.type="search";field.maxLength=180;field.placeholder=t("In diesem Kanal suchen","Search this channel","Chercher dans cette chaîne","Buscar en este canal");
      field.setAttribute("aria-label",field.placeholder);field.value=clean(query);
      const searchLink=go(t("Suchen","Search","Chercher","Buscar"),base+"/search","yt-external");
      const updateSearch=()=>{
        const value=clean(field.value);
        if(value)searchLink.href=base+"/search?query="+encodeURIComponent(value);
        else searchLink.removeAttribute("href");
        searchLink.setAttribute("aria-disabled",String(!value));
      };
      field.oninput=updateSearch;search.onsubmit=e=>{e.preventDefault();if(searchLink.hasAttribute("href"))searchLink.click()};updateSearch();
      search.append(field,searchLink);intro.append(search);
      const note=E("p","yt-note",t("Beim Abruf erhält YouTube Ihre IP-Adresse und die Kanalauswahl. Videos öffnen sich bei YouTube.","Fetching sends your IP and channel selection to YouTube. Videos open there.","Le chargement transmet votre adresse IP et la chaîne à YouTube. Les vidéos s’y ouvrent.","La carga envía su IP y el canal a YouTube. Los vídeos se abren allí."));
      const status=E("small","yt-count"),list=E("section","yt-video-list");status.setAttribute("role","status");
      function display(rows){
        list.replaceChildren();if(!rows)return;
        status.textContent=rows.length+" "+vids()+" · "+n;
        for(const a of rows){
          const card=E("article","yt-video");
          card.append(E("small","",newsTime(a)),HeadlineReader.link(a,"yt-title"));list.append(card);
        }
      }
      const fetchTitles=B(t("Videotitel laden","Load video titles","Charger les titres","Cargar títulos"),async()=>{
        const request=controller=new AbortController();
        fetchTitles.disabled=true;status.textContent=t("Wird geladen …","Loading…","Chargement…","Cargando…");
        try{
          const xml=await PoliticsUserFeed.load(source,{signal:request.signal});
          if(request.signal.aborted)return;
          const rows=PoliticsFeedImport.parse(xml,source,{country:c}).articles.map(a=>({...a,url:videoUrl(a.url),videoLanguage:lang})).filter(a=>a.url).slice(0,15);
          if(!rows.length)throw Error("feedEmpty");
          if(session.size>=10)session.delete(session.keys().next().value);
          session.set(id,rows);display(rows);
        }catch(error){
          if(!request.signal.aborted)status.textContent=t("Abruf nicht möglich. Öffnen Sie oben „Videos“ beim Kanal.","Could not load. Open Videos on the channel.","Chargement impossible. Ouvrez Vidéos sur la chaîne.","No se pudo cargar. Abra Vídeos en el canal.");
        }finally{if(!request.signal.aborted)fetchTitles.disabled=false}
      },"yt-go yt-fetch");
      content.append(head,intro);
      if(android)content.append(note,fetchTitles,status,list);
      else content.append(E("p","yt-note",t("Öffnen Sie die Kanalansicht bei YouTube. Direktabruf in der Android-App.","Open the channel on YouTube. In-app previews on Android.","Ouvrez YouTube. Aperçu intégré sur Android.","Abra YouTube. Vista previa integrada en Android.")));
      display(session.get(id));
    }
    function cleanup(){controller?.abort();controller=null;content.querySelector(".yt-search")?.cleanup?.()}
    function paint(){
      cleanup();content.replaceChildren();
      for(const b of tabs.children)b.setAttribute("aria-pressed",String(b.dataset.yt===mode));
      if(mode==="channels"){if(picked)detail();else renderChannels()}
      else if(mode==="search")renderSearch();else saved();
      d.scrollTop=body.scrollTop=0;
    }
    d.addEventListener("close",cleanup,{once:true});body.append(tabs,content);paint();d.showModal();
  }
  root.PoliticsVideo=Object.freeze({button,open,normalizePins,clear:()=>{session.clear();state.youtubeChannels=[]}});
})(globalThis);

/* Local edition. Indicators measure the available titles, never electorate opinion. */
(function(root){
  "use strict";
  const terms={
    vote:"wahl wahlen wahlkampf bundestagswahl landtagswahl abgeordnete election elections voting vote ballot electoral referendum scrutin élections elecciones",
    law:"gesetz gesetzentwurf bundesrat bundestag recht urteil gericht verfassungsgericht richter parlament parole senate congress bill legislation law justice court supreme commons parliament mp mps parlement loi justicia tribunal",
    money:"haushalt haushaltssperre steuer steuern schulden wirtschaft finanzen sozialstaat wirtschaftspolitik wirtschaftswachstum rente renten budget spending economy economic tax taxes jobs tariff tariffs pensions deficits debt finance finances trésor impôts fiscal economía",
    world:"verteidigung außenpolitik ukraine nato sanktionen bundeswehr sicherheit diplomatie krieg frieden außenminister gaza foreign military defence defense armed security war peace sanctions diplomatie seguridad défense",
    energy:"energie strom klima klimaschutz klimapolitik umwelt emissionen erneuerbare energiewende erdgas gas öl oil climate energy renewables nuclear emissions electricity carbon environment environnement energía climat",
    tech:"ki künstliche digitalisierung technologie digitalpolitik datenschutz internet plattformen digital ai intelligence cyber privacy tech technology data online données numérique inteligencia",
    society:"gesundheit gesundheitspolitik pflege bildung wohnen wohnungen mieten wohnungsbau schule schulen krankenhäuser bildungspolitik kinder health care healthcare nhs schools school education learning housing rent hospitals children disability social santé logement éducation salud vivienda",
    borders:"migration zuwanderung einwanderung flüchtlinge asyl abschiebung asylpolitik migrationspolitik grenze grenzen immigration migrants refugee refugees asylum deportation border migrant visas citizenship frontière migración"
  };
  const sets=Object.fromEntries(Object.entries(terms).map(([id,s])=>[id,new Set(s.split(" "))]));
  const memo=new WeakMap();
  function subjects(a){
    const old=memo.get(a);if(old&&old.title===a.title)return old.ids;
    const tokens=(a.title||"").normalize("NFKC").toLowerCase().replace(/\u00ad/g,"").match(/[\p{L}\p{N}]+/gu)||[];
    const ids=Object.keys(sets).filter(k=>tokens.some(t=>sets[k].has(t)||root.EuroAtlas?.matches(k,t)));memo.set(a,{title:a.title,ids});return ids;
  }
  function compare(items,markets,topic,kind,custom){
    const groups=new Map(markets.map(code=>[code,{code,rows:[],total:0}]));
    const seen=new Set();
    for(const a of items){
      const g=groups.get(a.country);
      if(!g||a.stale||seen.has(a.id)||(kind!=="all"&&a.type!==kind))continue;
      seen.add(a.id);g.total++;
      if(custom?custom(a):topic==="all"||subjects(a).includes(topic))g.rows.push(a);
    }
    return Array.from(groups.values(),g=>({...g,share:g.total?Math.round(g.rows.length*100/g.total):null,
      feeds:new Set(g.rows.map(a=>a.source_id)).size}));
  }
  function pick(rows,limit=5){
    const result=[],sources=new Set(),titles=new Set(),sites=new Set();
    for(const a of rows){
      const title=a.title.trim().toLowerCase();
      let host;
      try{const u=new URL(a.url);if(u.protocol!=="https:"||u.username||u.password)continue;host=u.hostname.replace(/^www\./,"")}catch{continue}
      if(a.stale||titles.has(title)||sources.has(a.source_id)||sites.has(host))continue;
      titles.add(title);sources.add(a.source_id);sites.add(host);result.push(a);
      if(result.length>=limit)break;
    }
    return result;
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={subjects,compare,pick};return}
  const labels={
    options:["Ansicht","View","Affichage","Vista"],
    today:["Überblick","Briefing","À la une","Portada"],
    focus:["Im Fokus","In focus","En vedette","En foco"],
    cover:["Symbolbild","Illustration","Illustration","Ilustración"],
    back:["Vorige Meldung","Previous headline","Titre précédent","Titular anterior"],
    next:["Nächste Meldung","Next headline","Titre suivant","Titular siguiente"],
    compare:["Ländervergleich","Compare countries","Comparer les pays","Comparar países"],
    atGlance:["Politik im Vergleich","Politics across borders","Regards politiques","Actualidad comparada"],
    more:["Alle Meldungen","All headlines","Tous les titres","Todos los titulares"],
    all:["Alle Themen","All topics","Tous les sujets","Todos los temas"],
    vote:["Wahlen","Elections","Élections","Elecciones"],
    law:["Parlament & Recht","Law & parliament","Droit et parlement","Ley y parlamento"],
    world:["Weltpolitik & Sicherheit","World affairs & security","International et sécurité","Mundo y seguridad"],
    money:["Wirtschaft & Haushalt","Economy & budget","Économie et budget","Economía y presupuesto"],
    energy:["Klima & Energie","Climate & energy","Climat et énergie","Clima y energía"],
    tech:["Digitales & KI","Technology & AI","Numérique et IA","Tecnología e IA"],
    borders:["Migration","Migration","Migration","Migración"],
    society:["Soziales & Bildung","Society & education","Société et éducation","Sociedad y educación"],
    regions:["Quellenländer","Source countries","Pays des sources","Países de las fuentes"],
    saved:["Meine Suchen","My searches","Mes recherches","Mis búsquedas"],
    pin:["Suche merken","Save search","Enregistrer la recherche","Guardar búsqueda"],
    undo:["Entfernen","Remove","Retirer","Eliminar"],
    empty:["Keine passenden Titel im Datenbestand.","No matching titles in this edition.","Aucun titre dans cette édition.","No hay titulares en esta edición."],
    custom:["Eigener Begriff","Custom query","Terme au choix","Consulta propia"],
    edition:["Anteil an den Titeln je Quellenland. Die Auswahl der Feeds und die Obergrenze von 1.500 Titeln beeinflussen den Vergleich. Die Zuordnung erfolgt nach Wörtern in Überschriften.","Share of titles from each source country. Feed choice and the 1,500-title limit affect the comparison. Topics use headline keywords.","Part des titres par pays source. La sélection des flux et la limite de 1 500 titres influencent les résultats. Classement par mots-clés du titre.","Proporción de titulares por país de origen. La selección de fuentes y el límite de 1.500 titulares influyen en las cifras. Clasificación por palabras del título."],
    friendly:["Bis zu acht Suchen für diese Sitzung. Ein Tipp zeigt die Treffer aller aktivierten Quellen.","Keep up to eight searches for this session. Tap to see matches across all enabled sources.","Gardez huit recherches pour la session. Touchez pour voir les résultats de toutes les sources actives.","Guarde hasta ocho búsquedas en esta sesión. Toque para ver los resultados de todas las fuentes activas."],
    follow:["Suchbegriff hinzufügen","Add search","Ajouter une recherche","Añadir búsqueda"],
    select:["Land wählen","Select country","Choisir un pays","Elegir país"],
    session:["Für diese Sitzung gemerkt","Saved for this session","Enregistré pour la session","Guardado para esta sesión"],
    limit:["Acht Suchen gemerkt. Entfernen Sie zuerst eine.","Eight searches saved. Remove one first.","Huit recherches enregistrées. Retirez-en une.","Ocho búsquedas guardadas. Elimine una."],
    mode:["Darstellung","Appearance","Affichage","Pantalla"],
    local:["In der Nähe","Local area","Localité","Zona local"],
    explore:["Entdecken","Explore","Explorer","Explorar"],
    countryNews:["Zum Länderfeed","Country headlines","Titres du pays","Titulares del país"],
    count:["Titel","Headlines","Titres","Titulares"],
    headline:["Aus den Quellen","From the sources","Dans les médias","En las fuentes"],
    map:["Weltkarte","World map","Carte mondiale","Mapa mundial"],
    mapInfo:["Tippen Sie auf ein Land für die Quellenansicht.","Tap a country for its sources.","Touchez un pays pour ses sources.","Toque un país para ver las fuentes."],
    newest:["Weitere Titel","More titles","Autres titres","Más titulares"],
    range:["Zeitfenster der Ausgabe","Edition time range","Période de cette édition","Periodo de la edición"],
    full:["Ganze Ausgabe","Full edition","Édition complète","Edición completa"],
    subtitle:["Geben Sie einen Suchbegriff ein oder wählen Sie ein Thema.","Type a query or choose a topic.","Saisissez un mot ou choisissez un sujet.","Escriba una consulta o elija un tema."],
    openCountry:["Land auf der Karte zeigen","Locate country on map","Localiser sur la carte","Mostrar en el mapa"],
    reset:["Zur Weltansicht","World view","Vue mondiale","Vista mundial"],
    insights:["Themen ansehen","Explore topics","Voir les sujets","Ver temas"]
  };
  const t=k=>labels[k][["de","en","fr","es"].indexOf(state.locale)]||labels[k][1];
  const icon=id=>window.PoliticsDesign.icon(id);
  const tool=(name,title,fn)=>{
    const b=B("",fn,"pf-tool ed-icon");b.title=title;b.setAttribute("aria-label",title);
    b.append(icon(name));return b;
  };
  const shortTime=value=>Number.isFinite(Date.parse(value))?new Date(value).toLocaleString(uiLocale(),{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):L("unknownTime");
  const source=a=>a.source_name||a.source_id;
  const searches=[];
  function pool(){
    const active=new Set(newsSourcePool().filter(x=>x.enabled&&!state.disabledSources.has(x.id)).map(x=>x.id));
    return newsArticlePool().filter(a=>active.has(a.source_id));
  }
  function shortcut(label,id,onClick,css="ed-short"){
    const b=B("",onClick,css);b.append(icon(id),E("span","",label));return b;
  }
  function saved(value=""){
    const {d,body}=PoliticsUX.dialog(t("saved"),"ed-saved");
    const form=E("form","pf-find"),field=E("input","field"),go=E("button","btn primary","+");
    field.type="search";field.maxLength=120;field.placeholder=t("follow");field.setAttribute("aria-label",field.placeholder);
    go.type="submit";go.setAttribute("aria-label",t("pin"));
    const list=E("div","ed-queries"),msg=E("small");msg.setAttribute("role","status");
    function paint(){
      list.replaceChildren();const all=pool();
      for(const query of searches){
        const row=E("div","ed-query"),count=all.filter(PoliticsNewsFilters.compileSearch(query)).length;
        const open=B("",()=>{d.close();PoliticsUX.newsFor("ALL",query)},"ed-query-open");
        open.append(E("strong","",query),E("small","",count+" "+t("count")));
        const remove=B("×",()=>{searches.splice(searches.indexOf(query),1);msg.textContent="";paint();field.focus()},"pf-x");
        remove.setAttribute("aria-label",t("undo")+" "+query);row.append(open,remove);list.append(row);
      }
    }
    function add(query){
      const raw=query.trim();if(!raw)return;
      const i=searches.findIndex(x=>x.toLowerCase()===raw.toLowerCase());
      if(i>=0)searches.splice(i,1);
      if(searches.length>=8||raw.length>120){msg.textContent=t("limit");return}
      searches.unshift(raw);field.value="";msg.textContent=t("session");paint();
    }
    form.addEventListener("submit",e=>{e.preventDefault();add(field.value)});
    form.append(field,go);body.append(form,info(t("friendly")),msg,list);paint();if(value)add(value);
    d.showModal();if(!value)field.focus();
  }
  function compareDialog(preset="all",value="",market=null,eu=false,initial={}){
    const {d,body}=PoliticsUX.dialog(t("compare"),"ed-compare");
    const form=E("form","pf-find"),search=E("input","field"),go=E("button","btn",L("searchAction"));
    search.type="search";search.maxLength=120;search.value=value;search.placeholder=t("custom");search.setAttribute("aria-label",t("custom"));
    form.append(search,go);
    const filters=E("div","ed-controls"),category=E("select","field"),type=E("select","field"),range=E("select","field");
    category.setAttribute("aria-label",t("all"));type.setAttribute("aria-label",L("sourceType"));range.setAttribute("aria-label",t("range"));
    for(const id of ["all",...Object.keys(terms)])category.add(new Option(t(id),id));
    category.value=preset;
    for(const [key,label] of [["all",L("allSourceTypes")],["media",L("mediaSources")],["official",L("officialSources")]])type.add(new Option(label,key));
    for(const [hours,label] of [[0,t("full")],[6,Brief.t("recent")],[24,L("last24h")],[168,L("last7d")]])range.add(new Option(label,hours));
    type.value=initial.kind||"all";range.value=String(initial.hours||0);
    const graph=E("div","ed-graph"),output=E("div","ed-output"),title=E("strong","ed-label");
    const all=pool();let query=value,active=market;
    let europe=eu||(EuroAtlas.isMember(market)&&market!=="DE");
    const area=EuroAtlas.scopeSwitch(europe,next=>{europe=next;active=null;draw()});
    const group=E("div","ea-rank");group.append(graph);
    function markets(){return europe?EuroAtlas.members:releaseDesk.focus}
    function draw(){
      const hours=Number(range.value),stamp=Date.parse(news.checked_at);
      const items=hours?all.filter(a=>{const delta=stamp-Date.parse(a.published_at);return delta>=0&&delta<=hours*36e5}):all;
      const accepts=query?PoliticsNewsFilters.compileSearch(query):null;
      const result=compare(items,markets(),category.value,type.value,accepts?a=>accepts(a)&&(category.value==="all"||subjects(a).includes(category.value)):null);
      group.classList.toggle("ea-eu",europe);
      if(europe)result.sort((a,b)=>b.rows.length-a.rows.length||countryName(a.code).localeCompare(countryName(b.code),uiLocale()));
      if(!active)active=result.find(g=>g.rows.length)?.code||"DE";
      title.textContent=(query&&category.value!=="all"?t(category.value)+" · "+query:query||t(category.value))+" · "+result.reduce((sum,g)=>sum+g.rows.length,0)+" "+t("count");
      graph.replaceChildren();
      for(const g of result){
        const b=B("",()=>{active=g.code;const scroll=group.scrollTop;draw();group.scrollTop=scroll;graph.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});if(europe)output.scrollIntoView({block:"nearest"})},"ed-country-bar");
        b.dataset.market=g.code;b.setAttribute("aria-pressed",String(g.code===active));
        const meter=E("meter");meter.min=0;meter.max=100;meter.value=g.share||0;meter.setAttribute("aria-hidden","true");
        const percent=g.share===null?"—":g.share+" %";
        b.append(E("span","",flag(g.code)+" "+countryName(g.code)),E("strong","",g.rows.length+" / "+g.total),E("small","",percent),meter);graph.append(b);
      }
      const g=result.find(x=>x.code===active)||result[0];
      if(europe&&!group.scrollTop){const sel=graph.querySelector("[aria-pressed=true]");if(sel)group.scrollTop=sel.offsetTop-4}
      output.replaceChildren(E("h3","",countryName(g.code)+" · "+g.feeds+" "+window.DeskUI.t("feeds")));
      if(!g.rows.length)output.append(info(t("empty")));
      let index=0;
      const more=B(t("newest"),()=>batch(),"btn outline ed-batch");
      function batch(){
        more.remove();
        for(const a of g.rows.slice(index,index+6)){
          const hit=A("",a.url,"pf-hit");hit.append(HeadlineReader.strong(a),E("small","",source(a)+" · "+newsTime(a,shortTime)));output.append(hit);
        }
        index+=6;if(index<g.rows.length)output.append(more);
      }
      batch();
    }
    category.onchange=()=>{active=null;draw()};
    type.onchange=range.onchange=()=>{active=null;draw()};
    search.oninput=()=>{if(!search.value&&query){query="";draw()}};
    form.onsubmit=e=>{e.preventDefault();query=search.value.trim();active=null;draw()};
    filters.append(category,type,range);body.append(area,form,filters,title,group,info(t("edition")),output);
    draw();d.showModal();
  }
  function leads(){
    const rows=rankedNews(visibleNews()).map(row=>row.article);
    const picked=pick(rows);return picked.length?picked:rows.slice(0,1);
  }
  function feature(rows){
    const hero=E("article","ed-feature");
    let index=0;
    const story=E("div","ed-story"),visual=E("div","ed-art"),tag=E("div","ed-overline");
    const actions=E("div","ed-feature-tools"),pager=E("div","ed-pager"),dots=E("div","ed-dots");
    const prev=B("‹",()=>step(-1),"ed-arrow"),next=B("›",()=>step(1),"ed-arrow");
    prev.setAttribute("aria-label",t("back"));next.setAttribute("aria-label",t("next"));
    function step(by){index=(index+by+rows.length)%rows.length;paint()}
    function paint(){
      const a=rows[index];
      visual.dataset.land=a.country;
      visual.style.backgroundImage='url("'+civicImage(a.country)+'")';
      PoliticsMaps.artwork(visual,a.country);
      const label=E("span","ed-art-label",t("cover"));
      tag.replaceChildren(E("span","ed-kicker",t("focus")));
      if(ISO.includes(a.country)){
        const jump=B("",()=>EuroAtlas.jump(a.country),"fr-locator");
        jump.title=EuroAtlas.tr("source")+" · "+countryName(a.country);
        jump.setAttribute("aria-label",jump.title);
        jump.append(icon("world"),E("span","",countryName(a.country)));
        tag.append(jump);
      }else tag.append(label);
      const link=HeadlineReader.link(a,"ed-title");
      const sourceLine=E("div","ed-origin");
      sourceLine.append(E("b","",flag(a.country)+" "+source(a)),E("time","",newsTime(a,shortTime)));
      const title=E("h2");title.append(link);window.PoliticsRefresh?.badge(a,title);
      story.replaceChildren(sourceLine,title);
      if(a.stale)sourceLine.prepend(E("strong","",window.DeskUI.t("cache")));
      actions.replaceChildren(articleDeskActions(a));
      dots.replaceChildren(...rows.map((row,i)=>E("span",index===i?"ed-current":"")));
      dots.setAttribute("aria-label",(index+1)+" / "+rows.length);
    }
    let start=null;
    hero.addEventListener("touchstart",e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
    hero.addEventListener("touchend",e=>{
      if(!start||!e.changedTouches.length)return;
      const finger=e.changedTouches[0],x=finger.clientX-start.x,y=finger.clientY-start.y;start=null;
      if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5)step(x<0?1:-1);
    },{passive:true});
    hero.addEventListener("touchcancel",()=>{start=null});
    story.setAttribute("aria-live","polite");visual.setAttribute("aria-hidden","true");
    if(rows.length>1)pager.append(prev,dots,next);
    const footer=E("footer","ed-feature-footer");footer.append(pager,actions);
    hero.append(visual,tag,story,footer);paint();return hero;
  }
  function countries(){
    const bar=E("div","ed-countries");bar.setAttribute("role","group");bar.setAttribute("aria-label",t("regions"));
    for(const c of ["ALL",...releaseDesk.focus]){
      const label=c==="ALL"?L("mapWorldFocus"):countryName(c);
      const b=B("",()=>{
        for(const entry of activeNewsFilters())if(entry.id!=="disabled")entry.clear();
        Object.assign(state,{country:c,region:"DE",land:"",locationCity:"",locationMethod:"none",newsVisibleCount:null});persist();render();
        view.querySelector(".ed-countries [aria-pressed=true]")?.focus({preventScroll:true});
      },"ed-country");
      b.dataset.code=c;b.title=label;b.setAttribute("aria-label",label);b.setAttribute("aria-pressed",String(state.country===c));
      b.append(c==="ALL"?icon("world"):E("span","",flag(c)),E("b","",c==="ALL"?label:c));
      bar.append(b);
    }
    return bar;
  }
  function dashboard(){
    const hero=view.querySelector(".hero"),grid=view.querySelector(".dashboard-grid");
    const title=hero?.querySelector(".title");if(title)title.textContent=t("today");
    const quick=view.querySelector(".quick-filters");quick?.remove();
    const stage=E("div","ed-stage"),bar=countries(),block=E("div","ed-lead");
    const hasNews=Boolean(view.querySelector(".overview-news"));
    const rows=hasNews?leads():[];
    if(rows.length)block.append(feature(rows));
    else if(hasNews)block.append(info(t("empty")),B(t("more"),()=>PoliticsUX.newsFor("ALL"),"btn"));
    const panel=E("section","ed-digest"),buttons=E("div","ed-launchers");
    buttons.append(Brief.launcher(),shortcut(t("compare"),"elections",()=>compareDialog(),"ed-short ed-open-compare"),
      shortcut(t("saved"),"news",()=>saved(),"ed-short ed-open-saved"));
    const list=E("div","ed-lines");
    const head=E("div","ed-head");
    head.append(E("h2","",t("headline")),B(t("more")+" ↗",()=>changeView("news"),"ed-text"));
    for(const row of rows.slice(1,4)){
      const line=A("",row.url,"ed-line");
      line.append(E("small","",flag(row.country)+" "+source(row)+"  ·  "+newsTime(row,shortTime)),HeadlineReader.strong(row));list.append(line);
    }
    panel.append(buttons);if(hasNews)panel.append(Brief.trail());
    if(rows.length>1)panel.append(head,list);
    if(hasNews)stage.append(block);
    stage.append(panel);hero.after(bar,stage);
    const route=view.querySelector(".de-launch");if(route)grid.before(route);
    const overview=view.querySelector(".overview-map .heading h2");if(overview)overview.textContent=t("map");
    const mapAction=view.querySelector(".overview-map>.btn");if(mapAction)mapAction.textContent=t("map")+" ↗";
    const titles=view.querySelector(".overview-news");
    if(titles&&rows.length){
      const picked=new Set(rows.slice(0,4).map(x=>x.id));
      const next=rankedNews(visibleNews()).filter(r=>!picked.has(r.article.id)).slice(0,3);
      titles.replaceChildren(E("h2","",t("newest")),...next.map(row=>articleItem(row.article,row)),B(t("more"),()=>changeView("news"),"btn outline"));
    }
  }
  function tools(){
    const box=E("div","ed-launchers");
    box.append(shortcut(t("compare"),"elections",()=>compareDialog("all",state.search.slice(0,120)),"ed-short ed-open-compare"),
      shortcut(state.search&&state.search.length<=120?t("pin"):t("saved"),"news",()=>saved(state.search.length<=120?state.search:""),"ed-short ed-open-saved"));
    return box;
  }
  function themeTools(){
    const bar=E("div","ed-themes");
    for(const [name,label] of [["dark",L("darkTheme")],["light",L("lightTheme")],["system",L("systemTheme")]]){
      const b=B(label,()=>{state.theme=name;PoliticsDesign.applyTheme();persist();for(const el of bar.children)el.setAttribute("aria-pressed",String(el===b))},"pill");
      b.setAttribute("aria-pressed",String((state.theme||"dark")===name));bar.append(b);
    }
    return bar;
  }
  function articleRow(a,box){
    const byline=E("span","ed-byline"),region=ISO.includes(a.country)?countryName(a.country):a.country;
    const label=a.imported?L("feedOwnType"):DeSources.category(catalogSource(a))||(a.type==="official"?DeskUI.t("official"):DeskUI.t("media"));
    const area=source(a).toLowerCase().includes(region?.toLowerCase())?"":region;
    if(ISO.includes(a.country)){
      const place=B(flag(a.country),()=>EuroAtlas.jump(a.country),"ea-origin");
      place.title=EuroAtlas.tr("source")+" · "+region;
      place.setAttribute("aria-label",place.title);byline.append(place);
    }
    byline.append(E("strong","",source(a)),E("small","",[area,label,newsTime(a,shortTime)].filter(Boolean).join(" · ")));
    if(catalogSource(a)?.attribution_name)box.querySelector(".meta>span")?.classList.add("ed-credit");
    byline.title=byline.textContent;box.append(byline);
  }
  function enhance(){
    if(state.view==="dashboard")dashboard();
    if(state.view==="news"&&!state.newsInternational){
      const desk=view.querySelector(".pf-news-desk");
      for(const b of desk.querySelectorAll("[data-pf-focus]")){
        const code=b.dataset.pfFocus;
        b.title=b.textContent;b.setAttribute("aria-label",b.title);
        b.replaceChildren(code==="ALL"?icon("world"):E("span","",flag(code)),E("b","",code==="ALL"?L("mapWorldFocus"):code));
      }
      desk.querySelector(".pill-row").classList.add("ed-countries");
      const extra=tools();extra.prepend(Brief.launcher());desk.after(extra);
      const {d,body}=PoliticsUX.dialog(t("options"),"ed-options",true);
      const layout=desk.querySelector(".pf-layout"),metric=layout.querySelector(".pf-metric");
      const heading=view.querySelector(".news-main .heading .note");
      if(heading){metric.title=heading.textContent;heading.replaceChildren(metric)}
      const open=shortcut(t("options"),"settings",()=>d.showModal(),"ed-short ed-show");
      open.setAttribute("aria-haspopup","dialog");
      const date=view.querySelector(".hero .page-status");
      date.replaceWith(open);
      if(news.checked_at)date.replaceChildren(PoliticsUX.tr("snapshot")+" · "+time(news.checked_at));
      body.append(view.querySelector(".inst-news-tabs"),layout,info(DeskUI.t("focusNote")),date);
      for(const b of layout.querySelectorAll("button"))b.addEventListener("click",()=>d.close(),true);
      if(state.politicalOnly||state.newsHeadlinesOnly)open.classList.add("ed-in-use");

    }
    EuroAtlas.enhance();
  }
  root.Press=Object.freeze({enhance,compareDialog,tools,saved,themeTools,t,articleRow,subjects});
})(globalThis);

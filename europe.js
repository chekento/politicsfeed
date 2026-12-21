/* Country of publisher, never an inferred event location. EU membership as of 2026-12-19.
   https://european-union.europa.eu/principles-countries-history/eu-countries_en */
(function(root){
  "use strict";
  // Interior label anchors, in longitude/latitude. No user coordinates.
  const places={DE:[10,51],FR:[2,46.6],IT:[12.5,42.7],ES:[-3.7,40.5],PL:[19.4,52.2],
    SE:[16,61],FI:[26,65],IE:[-8,53.35],GR:[22,39.4],RO:[25,45.9],PT:[-8,39.4],NL:[5.5,52.3],
    AT:[14,47.6],DK:[9.5,56],EE:[25.5,58.8],LV:[25,56.9],LT:[24,55.25],BG:[25.2,42.8],BE:[4.5,50.7],
    CZ:[15,49.8],HU:[19.4,47],HR:[16.4,45.5],SK:[19.5,48.7],SI:[14.8,46.1],LU:[6.1,49.8],CY:[33.1,34.9],MT:[14.42,35.9]};
  const members=Object.freeze(Object.keys(places)),isMember=code=>members.includes(code);
  const words={
    vote:"wahlen élection élections elección elecciones elezioni voto eleições verkiezingen valg val vaalit wybory volby voľby választás választások alegeri избори εκλογές volitve izbori rinkimai vēlēšanas valimised elezzjoni",
    law:"loi lois assemblée sénat tribunal ley congreso senado parlamento legge senato camera parlamento assembleia parlement kamer riksdag regering folketing eduskunta laki sejm sąd parlament sněmovna parlamentu vláda vlády kormány guvern parlamentul парламент правителство βουλή κυβέρνηση zbor sabor vlada seimas saeima riigikogu valitsus",
    money:"budget économie finances fiscalité economía presupuesto impuestos economia bilancio manovra orçamento begroting economie budgetten skatt talous budżet rozpočet rozpočet költségvetés buget economie бюджет οικονομία proračun biudžetas budžets eelarve",
    world:"défense ukraine guerre defensa ucrania guerra difesa ucraina defesa ucrânia defensie oorlog oekraïne försvar ukraina forsvar puolustus obrona wojna ukrajina obrana háború apărare украйна отбрана ουκρανία άμυνα obramba kaitse",
    energy:"énergie climat clima energía energia klimaat energie energi klimat ilmasto energia klimat klima klíma energie енергетика ενέργεια energija enerģija",
    tech:"numérique ia données inteligencia artificielle digitale dati technologie teknologi tekoäly cyfrowy digital digitalizace tehnologie τεχνολογία digitalizacija",
    borders:"immigration asile migratie migración inmigración asilo immigrazione imigração migranten migration asyl migracja migrace migrácia migráció migrație миграция μετανάστευση migracije migracija",
    society:"santé éducation logement salud educación vivienda sanità salute istruzione scuola saúde educação habitação onderwijs zorg hälsa skole terveys zdrowie školy školství egészségügy sănătate υγεία здраве zdravstvo"
  };
  const sets=Object.fromEntries(Object.entries(words).map(([k,v])=>[k,new Set(v.split(" "))]));
  const matches=(k,w)=>sets[k]?.has(w)===true;
  // At each zoom, keep labels readable and reserve room for the floating controls.
  function labels(points,width,height){
    const used=[];
    for(const p of points){
      if(p.x<0||p.y<0||p.x>width||p.y>height)continue;
      const w=p.w,dx=w/2+8;
      for(const [a,b] of [[0,0],[0,-30],[0,30],[-dx,0],[dx,0],[-dx,28],[dx,-28],[-dx*2,0],[0,59]]){
        const x=p.x+a,y=p.y+b;
        if(x<w/2+5||y<56||x+w/2>width-5||y>height-36)continue;
        if(x+w/2>width-57&&y<317)continue;
        if(used.some(q=>Math.abs(x-q.x)<(q.w+w)/2+4&&Math.abs(y-q.y)<33))continue;
        used.push({...p,x,y,dx:a,dy:b});break;
      }
    }
    return used;
  }
  const api={isMember,members,labels,matches};
  if(typeof module!=="undefined"&&module.exports){module.exports=api;return}
  const copy={
    dense:["Kompakte Liste","Compact list","Liste compacte","Lista compacta"],
    cards:["Kartenansicht","Card view","Vue en fiches","Vista de tarjetas"],
    eu:["EU 27","EU 27","UE 27","UE 27"],world:["Welt","World","Monde","Mundo"],
    focus:["Fünf Fokusländer","Five focus countries","Cinq pays suivis","Cinco países principales"],
    source:["Quellenland auf der Karte","Source country on map","Pays de la source sur la carte","País de la fuente en el mapa"],
    search:["Land suchen","Find a country","Rechercher un pays","Buscar país"],
    watch:["Merken","Follow","Suivre","Seguir"],remove:["Gemerkt","Following","Suivi","Siguiendo"],
    all:["Alle Länder","All countries","Tous les pays","Todos los países"],countries:["Länder","Countries","Pays","Países"],
    coverage:["mit Einträgen","with entries","avec données","con datos"],
    compare:["Vergleichen","Compare","Comparer","Comparar"],
    detail:["Zur Länderansicht","View country","Voir le pays","Ver país"],
    focusList:["Meine Länder","My countries","Mes pays","Mis países"],
    labels:["Kartenbeschriftung","Map labels","Étiquettes de la carte","Etiquetas del mapa"],
    map:["EU-Karte","EU map","Carte UE","Mapa UE"],
    key:["Kartenlegende","Map key","Légende","Leyenda"],
    note:["Gezählt werden Titel nach Herkunft der Quelle. Der Ereignisort kann abweichen.","Titles are counted by the source’s country. Events may occur elsewhere.","Les titres sont classés par pays de la source. Le lieu de l’événement peut différer.","Se cuentan titulares por país de la fuente. El lugar del suceso puede variar."],
    sizes:["Dunkle Flächen haben keine Einträge. Je heller das Türkis, desto mehr Einträge. Gold markiert die Auswahl.","Dark areas have no entries. Brighter teal indicates more entries. Gold marks the selection.","Les zones sombres sont sans données. Plus le turquoise est clair, plus il y a de résultats. L’or indique la sélection.","Las zonas oscuras no tienen datos. Un turquesa más claro indica más resultados. El dorado marca la selección."],
    listed:["Länder im Vergleich","Countries at a glance","Aperçu par pays","Resumen por país"],
    empty:["Kein Land gefunden.","No countries found.","Aucun pays trouvé.","No se encontraron países."],
    how:["Tippen Sie auf ein Land. Zoomen Sie mit zwei Fingern oder mit + und −. Ziehen Sie die Karte zum Verschieben.","Tap a country. Pinch or use + and − to zoom. Drag to pan.","Touchez un pays. Zoomez avec deux doigts ou avec + et −. Faites glisser la carte.","Toque un país. Use dos dedos o + y − para acercar la vista. Arrastre para mover el mapa."],
    resume:["EU-Nachrichten","EU news","Actualités UE","Noticias UE"],
    here:["Land auf der Karte zeigen","Show country on map","Localiser sur la carte","Ver país en el mapa"],
    go:["Öffnen","Open","Ouvrir","Abrir"],
    norm:["Die Zahlen zeigen Einträge der gewählten Ebene. Die Liste enthält auch kleine Länder ohne sichtbare Beschriftung.","Numbers refer to the current layer. The list also includes small countries without visible labels.","Les chiffres concernent la couche active. Les petits pays sans étiquette figurent aussi dans la liste.","Los números corresponden a la capa activa. La lista incluye países pequeños sin etiqueta."],
    onMap:["Auf der Karte","On the map","Sur la carte","En el mapa"],
    compareHint:["Themen in 27 Ländern","Topics across 27 countries","Thèmes dans 27 pays","Temas en 27 países"],
    pinpoint:["Auswahl zentrieren","Center selection","Centrer la sélection","Centrar selección"]
  };
  const tr=k=>copy[k][["de","en","fr","es"].indexOf(state.locale)]||copy[k][1];
  function scopeSwitch(eu,action,compare=true){
    const el=E("div","ea-scope");el.setAttribute("role","group");el.setAttribute("aria-label",tr("countries"));
    for(const active of [false,true]){
      const b=B("",()=>{if(eu===active)return;eu=active;for(const btn of el.children)btn.setAttribute("aria-pressed",String(btn===b));action(active)},"ea-tab");
      b.dataset.scope=active?"eu":"world";b.setAttribute("aria-pressed",String(active===eu));
      if(!compare||active)b.append(active?E("span","ea-flag",flag("EU")):PoliticsDesign.icon("world"));
      b.append(E("span","",tr(active?"eu":compare?"focus":"world")));el.append(b);
    }
    return el;
  }
  const nfmt=n=>n.toLocaleString(uiLocale());
  function watch(code,notify){
    const watched=()=>state.countryWatch.includes(code);
    const b=B("",()=>{
      state.countryWatch=watched()?state.countryWatch.filter(c=>c!==code):[...state.countryWatch,code];
      persist();paint();notify?.();
    },"ea-watch");
    function paint(){
      b.textContent=(watched()?"★ ":"☆ ")+tr(watched()?"remove":"watch");
      b.setAttribute("aria-pressed",String(watched()));b.setAttribute("aria-label",b.textContent+" · "+countryName(code));
    }
    paint();return b;
  }
  function openEU(){state.atlasQuery=Brief.defaults();state.euMap=true;state.flyToCountry=null;state.atlasLayer="news";changeView("world")}
  function jump(code){
    state.atlasQuery=Brief.defaults();state.euMap=isMember(code);state.atlasLayer="news";state.flyToCountry=code;
    state.country=code;state.region="DE";state.land="";state.locationCity="";state.locationMethod="none";persist();changeView("world");
  }
  function articleMap(code){
    const link=B("",()=>jump(code),"pf-tool ea-article-map");
    link.append(PoliticsDesign.icon("world"),E("span","",tr("source")+" · "+countryName(code)));
    return link;
  }
  function countryActions(d,body,code,layer){
    const box=E("div","ea-country-overview");
    box.append(E("strong","",layer?layer.label+" · "+nfmt(layer.count):tr("onMap")),watch(code,()=>view.querySelector(".ea-atlas")?.dispatchEvent(new Event("watchchange"))));
    body.append(box);
    if(layer&&layer.key!=="news"){
      body.append(B(layer.title+" ↗",()=>{
        d.close();
        if(layer.key==="governments"){state.governmentCountry=code;state.governmentSearch="";changeView("governments")}
        else if(layer.key==="parties"){state.partyCountry=code;state.partySearch="";changeView("parties")}
        else{state.electionTab="calendar";changeView("elections")}
      },"btn outline"));
    }
  }
  function scene(atlas,wm,controls,layers,definitions,selectCountry,activate){
    let eu=!!state.euMap,counts=new Map(),mode="news",label="",camera=null,onlyStars=false;
    const selection=()=>eu&&!isMember(state.country)?"ALL":state.country;
    const open=code=>PoliticsUX.country(code,selectCountry,{key:mode,count:counts.get(code)||0,label,title:definitions.find(x=>x[0]===mode)[1]});
    const filter=Brief.mapBar(()=>activate("news"),()=>eu);
    const geo=E("section","ea-surface"),side=E("section","ea-panel");
    atlas.classList.add("ea-atlas");wm.classList.add("ea-card");
    const bar=E("div","ea-bar"),scope=scopeSwitch(eu,active=>{
      eu=state.euMap=active;camera=null;onlyStars=false;query.value="";activate(mode);
    },false);
    const find=B("",()=>picker(),"ea-search");
    find.append(PoliticsDesign.icon("sources"),E("span","",tr("search")));find.setAttribute("aria-haspopup","dialog");
    bar.append(scope,find);
    const actions=E("div","ed-map-actions");
    const country=controls.querySelector("select");
    for(const b of controls.querySelectorAll("[data-atlas-focus]")){
      const c=b.dataset.atlasFocus;b.title=b.textContent;b.setAttribute("aria-label",b.title);
      b.replaceChildren(c==="ALL"?PoliticsDesign.icon("world"):E("span","",flag(c)),E("b","",c==="ALL"?tr("world"):c));
      b.addEventListener("click",()=>{state.euMap=false},true);
    }
    controls.classList.add("ed-countries");
    for(const el of Array.from(controls.children))if(!el.dataset.atlasFocus&&el!==country)actions.append(el);
    const panelHead=E("div","ea-panel-head"),heading=E("h2",""),star=B("",()=>{onlyStars=!onlyStars;paint()},"ea-stars");
    const body=E("div","ea-countries"),query=E("input","field ea-query");query.type="search";query.placeholder=tr("search");query.setAttribute("aria-label",query.placeholder);
    query.addEventListener("input",paint);
    panelHead.append(heading,star);
    const summary=E("div","ea-facts"),compare=B("",()=>{const q=mode==="news"?state.atlasQuery:Brief.defaults();Press.compareDialog(q.topic,q.term,null,eu,q)},"ea-compare");
    compare.append(PoliticsDesign.icon("elections"),E("span","",tr("compare")));
    const line=E("div","ea-line");line.append(summary,compare);
    const infoButton=B("i",()=>legend(),"ea-help");infoButton.title=tr("key");infoButton.setAttribute("aria-label",tr("key"));
    const listTop=E("div","ea-finder");listTop.append(query,infoButton);
    const more=E("details","ea-other");more.append(E("summary","",tr("all")),country,actions);
    side.append(line,panelHead,listTop,body,controls,more);
    // Keep the original country selector and destinations within reach for assistive technology.
    more.open=true;
    geo.append(bar,layers,filter.box,wm);atlas.append(geo,side);
    atlas.addEventListener("watchchange",paint);
    function legend(){
      const {d,body}=PoliticsUX.dialog(tr("key"),"ea-key");
      body.append(E("h3","",label),info(tr("how")),info(tr("sizes")),info(mode==="news"?tr("note"):tr("norm")));
      const credits=wm.querySelector(".geo-footer");if(credits)body.append(credits.cloneNode(true));
      d.showModal();
    }
    function rank(input,host,codes,follow,fromDialog=null){
      const q=input.value.trim().normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
      const names=codes.filter(c=>(!follow||state.countryWatch.includes(c))&&(!q||c.toLowerCase()===q||countryName(c).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().includes(q)));
      names.sort((a,b)=>(counts.get(b)||0)-(counts.get(a)||0)||countryName(a).localeCompare(countryName(b),uiLocale()));
      const peak=Math.max(1,...names.map(c=>counts.get(c)||0));
      host.replaceChildren();
      if(!names.length)host.append(info(tr("empty")));
      for(const code of names){
        const count=counts.get(code)||0;
        const row=B("",()=>{if(fromDialog)fromDialog.close();open(code)},"ea-result");
        row.dataset.code=code;row.classList.toggle("ea-active",code===selection());row.setAttribute("aria-label",countryName(code)+" · "+count+" · "+label);
        const text=E("span","ea-caption",countryName(code));text.style.setProperty("--amount",Math.round(count/peak*100)+"%");
        row.append(E("span","ea-flag",flag(code)),text,E("b","",nfmt(count)),E("span","ea-next","›"));
        host.append(row);
      }
    }
    function picker(){
      const {d,body}=PoliticsUX.dialog(tr("search"),"ea-picker");
      const inp=E("input","field");inp.type="search";inp.placeholder=tr("search");inp.setAttribute("aria-label",tr("search"));
      const list=E("div","ea-options");let useEU=eu;
      const draw=()=>rank(inp,list,useEU?members:ISO,false,d);
      const tabs=scopeSwitch(eu,next=>{useEU=next;draw()},false);
      inp.oninput=draw;inp.addEventListener("keydown",ev=>{if(ev.key==="Enter")list.querySelector("button")?.click()});
      body.append(tabs,inp,E("small","",label),list);draw();d.showModal();inp.focus();
    }
    function paint(){
      const codes=eu?members:ISO,num=codes.filter(c=>counts.get(c)>0).length;
      const total=codes.reduce((n,c)=>n+(counts.get(c)||0),0);
      heading.textContent=onlyStars?tr("focusList"):tr("listed");
      star.setAttribute("aria-pressed",String(onlyStars));star.setAttribute("aria-label",tr("focusList"));star.title=tr("focusList");
      star.textContent=(onlyStars?"★ ":"☆ ")+state.countryWatch.filter(c=>codes.includes(c)).length;
      summary.replaceChildren(E("b","",nfmt(total)+" · "+definitions.find(x=>x[0]===mode)[1]),E("small","",num+" / "+codes.length+" "+tr("countries")+" "+tr("coverage")));
      rank(query,body,codes,onlyStars);
      body.scrollTop=0;
    }
    return {get eu(){return eu},get camera(){return camera},record:pos=>{camera=pos},open,legend,
      update(key,data,caption){
        counts=data;mode=key;label=caption;filter.update(key);wm.dataset.scope=eu?"eu":"world";wm.dataset.layer=key;
        controls.hidden=eu;country.value=selection();paint();return selection();
      }};
  }
  function enhance(){
    if(state.view==="world"){
      const title=view.querySelector(".hero h1");if(title)title.textContent=L("map");
      const date=view.querySelector(".hero .page-status");
      const map=view.querySelector(".ea-atlas");
      if(date&&map)date.title=news.checked_at?time(news.checked_at):"";
      const all=view.querySelectorAll(".country-list");
      for(const list of all){const p=list.closest(".panel");if(p){const wrapper=E("details","ea-secondary");wrapper.append(E("summary","",tr("all")));p.before(wrapper);wrapper.append(p)}}
    }
    view.classList.toggle("ea-compact",state.view==="news"&&!!state.compactNews);
    if(state.view==="news"&&!state.newsInternational){
      const modes=E("div","ea-scope");
      for(const dense of [false,true]){
        const b=B(tr(dense?"dense":"cards"),()=>{
          state.compactNews=dense;persist();view.classList.toggle("ea-compact",dense);
          for(const btn of modes.children)btn.setAttribute("aria-pressed",String(btn===b));
          modes.closest("dialog").close();
        },"ea-tab");
        b.dataset.density=dense?"list":"cards";b.setAttribute("aria-pressed",String(dense===!!state.compactNews));modes.append(b)
      }
      view.querySelector(".ed-options .pf-sheet-body")?.prepend(modes);
    }
    if(state.view==="dashboard"||state.view==="news"&&!state.newsInternational){
      const strip=view.querySelector(".ed-countries");if(!strip)return;
      strip.classList.add("ea-strip");
      const b=B("",openEU,"ed-country ea-launch");
      b.append(E("span","",flag("EU")),E("b","",tr("eu")));b.title=tr("map");b.setAttribute("aria-label",tr("map"));strip.firstElementChild.after(b);
    }
  }
  root.EuroAtlas=Object.freeze({...api,scene,tr,scopeSwitch,enhance,openEU,jump,articleMap,countryActions,places:Object.freeze(places)});
})(globalThis);

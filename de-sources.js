"use strict";
// The publisher directory is packaged locally. Only an explicit Android
// gesture can request news, and only by ID from the bundled catalog.
window.DeSources=(()=>{
  const android=location.hostname==="appassets.androidplatform.net";
  const t=(de,en,fr,es)=>[de,en,fr,es][({de:0,en:1,fr:2,es:3})[uiLocale()]??1];
  const title=()=>t("Quellen","Sources","Sources","Fuentes");
  const feeds=()=>(localNewsEdition?.catalog?.sources||catalog.sources).filter(r=>r.enabled);
  const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/([aou])e/g,"$1").replace(/ß/g,"ss");
  const domain=url=>new URL(url).hostname.replace(/^www\./,"");
  const kinds=()=>({
    media:t("Medien","Media","Médias","Medios"),check:t("Faktenchecks & Medienkritik","Fact checking & media criticism","Vérification et critique des médias","Verificación y crítica de medios"),
    public:t("Amtliche Quellen","Official sources","Sources officielles","Fuentes oficiales"),
    party:t("Parteien & Fraktionen","Political parties","Partis et groupes","Partidos y grupos"),
    research:t("Forschung","Research","Recherche","Investigación"),
    civil:t("Verbände & Initiativen","Civil society","Société civile","Sociedad civil"),
    data:t("Daten & APIs","Data & APIs","Données et API","Datos y API"),
    regional:t("Länder & Kommunen","Regional & local","Régions et communes","Regiones y municipios"),
    forum:t("Foren & Beteiligung","Forums & participation","Forums et participation","Foros y participación"),
    usenet:"Usenet",vote:t("Abstimmungen · CC0","Votes · CC0","Votes · CC0","Votaciones · CC0")
  });
  const group=r=>{
    if(r.format==="aw-polls")return "vote";
    const k=r.category||r.kind;
    if(["media","check","party","research","civil","forum","usenet"].includes(k))return k;
    if(k==="api"||k==="OParl")return "data";
    if(!k)return r.type==="official"?"public":"media";
    if(["civic","law","federal"].includes(k))return "public";
    return "regional";
  };
  let directory=null;
  async function show(preferred){
    const {d,body}=PoliticsUX.dialog(title(),"ds-sheet"),labels=kinds();
    const tabs=E("div","ds-tabs"),controls=E("div","ds-controls"),search=E("input","ds-find"),region=E("select"),type=E("select");
    const top=E("div","ds-bar"),list=E("div","ds-list"),hint=E("p","ds-hint"),nav=E("div","ds-pages");
    const areas=new Map([["DE",t("Bundesweit","Nationwide","National","Nacional")],...regionRegistry.nodes.filter(n=>n.level==="state").map(n=>[n.feed_region,n.name])]);
    let tab="feeds",page=0;
    const batches=12;
    const sections={feeds:"Feeds",links:t("Portale","Sites","Sites","Portales"),forum:t("Foren","Forums","Forums","Foros"),usenet:"Usenet"};
    const items=feeds().map(r=>({...r,mode:"feeds"}));
    const market=E("select","ds-market field"),markets=new Set(items.map(r=>r.country));
    market.setAttribute("aria-label",t("Quellenland","Source country","Pays de la source","País de la fuente"));
    const marketName=c=>c==="ALL"?t("Alle Länder","All countries","Tous les pays","Todos los países"):c==="GLOBAL"?t("International","International","International","Internacional"):countryName(c);
    for(const c of ["ALL","DE","US","GB","CA","AU",...[...markets].filter(x=>!["DE","US","GB","CA","AU"].includes(x)).sort((a,b)=>marketName(a).localeCompare(marketName(b),uiLocale()))]){
      const n=c==="ALL"?items.length:items.filter(i=>i.country===c).length;
      if(n)market.append(new Option(marketName(c)+" · "+n,c));
    }
    market.value=typeof preferred==="string"||!markets.has(state.country)?"DE":state.country;
    market.onchange=()=>{region.value="";search.value="";options();reset()};
    const status=new Map(news.sources.map(r=>[r.id,r.state]));
    const all=t("Alle Regionen","All regions","Toutes les régions","Todas las regiones");
    region.append(new Option(all,""));region.setAttribute("aria-label",all);
    for(const [code,label] of areas)region.append(new Option(label,code));
    const local=state.country==="DE"&&PoliticsDE.current();
    const code=local&&PoliticsRegions.chain(regionRegistry.nodes,local.id).find(n=>n.level==="state")?.feed_region;
    if(typeof preferred==="string"&&areas.has(preferred))region.value=preferred;
    else if(code&&areas.has(code))region.value=code;
    const allTypes=t("Alle Bereiche","All categories","Tous les domaines","Todas las categorías");
    type.setAttribute("aria-label",allTypes);
    search.type="search";search.placeholder=t("Quelle, Thema oder Ort","Source, topic or place","Source, sujet ou lieu","Fuente, tema o lugar");search.setAttribute("aria-label",search.placeholder);
    const count=E("span","ds-count");count.setAttribute("role","status");
    function reset(){page=0;paint()}
    function options(){
      type.replaceChildren(new Option(allTypes,""));
      if(tab==="feeds")type.append(new Option("★ "+t("Meine Quellen","Following","Mes sources","Mis fuentes"),"stars"));
      for(const k of Object.keys(labels))if(items.some(x=>x.mode===tab&&group(x)===k))type.append(new Option(labels[k],k));
      type.hidden=["forum","usenet"].includes(tab);
      region.hidden=tab==="usenet"||(tab==="feeds"&&market.value!=="DE");
      market.hidden=tab!=="feeds";
    }
    const buttons=Object.entries(sections).map(([id,label])=>{
      const b=B(label,()=>{
        if(id===tab)return;
        tab=id;search.value="";region.value="";options();reset();
      },"ds-tab");
      b.dataset.tab=id;tabs.append(b);return b;
    });
    controls.append(search,region,type);region.onchange=type.onchange=search.oninput=reset;
    const scope=E("div","ds-scope");
    scope.append(market,E("small","ds-scope-note",t("Portale, Foren und Usenet für Deutschland","German portals, forums and Usenet","Portails, forums et Usenet allemands","Portales, foros y Usenet de Alemania")));
    body.append(tabs,scope,controls,top,hint,list,nav);
    d.showModal();
    function command(rows,label,cls){
      const a=PoliticsRefresh.command(cls,false,d,rows);
      a.querySelector("span").textContent=label;a.title=label;
      a.setAttribute("aria-label",label+" · "+(rows.length===1?rows[0].name:rows.length));
      return a;
    }
    function pageTo(step){page+=step;paint();d.scrollTop=0}
    function paint(){
      buttons.forEach(b=>b.setAttribute("aria-pressed",String(tab===b.dataset.tab)));
      const terms=norm(search.value.trim()).split(/\s+/);
      const matches=items.filter(r=>r.mode===tab&&(tab!=="feeds"||market.value==="ALL"||r.country===market.value)&&(!region.value||region.hidden||r.region===region.value)
        &&(!type.value||(type.value==="stars"?state.mySources.includes(r.id):type.value===group(r)))
        &&terms.every(w=>norm([r.name,r.url,r.region,r.country?marketName(r.country):"",labels[group(r)],areas.get(r.region),r.kind,r.ags].join(" ")).includes(w)));
      page=Math.min(page,Math.max(0,Math.ceil(matches.length/batches)-1));
      const from=page*batches,rows=matches.slice(from,from+batches);
      const num=matches.length;
      count.textContent=num?(from+1)+"–"+(from+rows.length)+" "+t("von","of","sur","de")+" "+num:t("Keine Treffer","No matches","Aucun résultat","Sin resultados");
      const prev=B("‹",()=>pageTo(-1),"ds-page"),next=B("›",()=>pageTo(1),"ds-page");
      prev.disabled=!page;next.disabled=from+rows.length>=num;
      prev.setAttribute("aria-label",t("Zurück","Back","Retour","Atrás"));next.setAttribute("aria-label",t("Weiter","Next","Suivant","Siguiente"));
      top.replaceChildren(count);
      if(num>batches)top.append(prev,next);
      const active=rows.filter(r=>r.id&&!state.disabledSources.has(r.id));
      const fetch=t("Abrufen","Fetch","Charger","Cargar");
      if(android&&tab==="feeds"&&active.length)top.append(command(active,fetch+" · "+active.length,"ds-batch"));
      const notes={
        feeds:android?t("Nur privat und nichtkommerziell. Der Abruf lädt die aktiven Quellen dieser Seite. ★ priorisiert eine Quelle beim Aktualisieren.","Private, non-commercial use only. Fetch loads the active feeds on this page. ★ prioritises a feed on refresh.","Usage privé non commercial. Charge les flux actifs de cette page. ★ donne la priorité.","Solo uso privado no comercial. Carga los canales activos de esta página. ★ da prioridad."):
          t("Der Direktabruf ist in der Android-App verfügbar. Hier öffnen Sie die Originalquellen.","Direct refresh is available on Android. Open the original sources here.","Actualisation directe sur Android. Ouvrez ici les sources originales.","Actualización directa en Android. Abra las fuentes originales aquí."),
        links:t("Links zu Originalseiten und Datenportalen. Es gelten die Bedingungen der Anbieter.","Original sites and data portals. Provider terms apply.","Sites d’origine et portails de données. Conditions des fournisseurs applicables.","Sitios originales y portales de datos. Rigen las condiciones del proveedor."),
        forum:t("Diskussionen und Bürgerbeteiligung. Beiträge bleiben beim Anbieter und werden nicht als Nachrichten gewertet.","Discussion and participation. Posts stay with their hosts, separate from news.","Débat et participation. Les messages restent sur les sites et hors des actualités.","Debate y participación. Los mensajes quedan en los sitios y fuera de las noticias."),
        usenet:t("Historische Diskussionsgruppen. Die Links führen zu Google Groups. Archive können Lücken haben.","Historical groups on Google Groups. Archives may be incomplete.","Groupes historiques sur Google Groups. Les archives peuvent être incomplètes.","Grupos históricos en Google Groups. Los archivos pueden estar incompletos.")
      };
      hint.textContent=notes[tab];
      if(tab==="usenet")hint.append(" ",A(t("Gruppenliste","Group list","Groupes","Grupos")+" ↗","https://www.dana.de/gruppen.html"));
      list.replaceChildren();nav.replaceChildren();
      if(!num)list.append(B(t("Filter löschen","Clear filters","Effacer les filtres","Borrar filtros"),()=>{search.value=region.value=type.value="";reset()},"ds-clear"));
      for(const r of rows){
        const row=E("article","ds-row"),meta=E("div","ds-meta"),details=E("div","ds-info");
        const isFeed=r.mode==="feeds",kind=group(r),off=state.disabledSources.has(r.id);
        const area=r.country&&r.country!=="DE"?marketName(r.country):areas.get(r.region);
        const origin=r.evidence||r.publisher_feed_index||r.directory_de||r.url;
        const name=A(r.name+" ↗",origin,"ds-name");
        const label=r.kind==="OParl"?"OParl":labels[kind];
        const stamp=status.get(r.id),badge=off?t("Ausgeblendet","Hidden","Masqué","Oculto"):
          stamp==="ok"?t("Erreicht","Reached","Accessible","Accesible"):stamp?t("Abruf prüfen","Retry","Réessayer","Reintentar"):"";
        row.dataset.kind=kind;
        meta.append(E("b","",label));
        if(kind!=="usenet")meta.append(E("span","",area||r.region));
        if(badge)meta.append(E("span","ds-status",badge));
        details.append(meta,name);
        const lower=E("div","ds-links");
        lower.append(E("small","ds-host",domain(origin)));
        if(isFeed&&r.format==="aw-polls")lower.append(A("CC0 ↗",r.licence_url,"ds-link"));
        if(isFeed&&origin!==r.url)lower.append(A(r.format==="aw-polls"?"JSON ↗":"RSS ↗",r.url,"ds-link"));
        const saved=isFeed?news.articles.filter(a=>a.source_id===r.id):[];
        if(saved.length)lower.append(B(saved.length+" "+t("Titel","titles","titres","títulos"),()=>Brief.sheet(saved,r.name),"ds-link"));
        details.append(lower);row.append(details);
        if(isFeed&&!off){
          const actions=E("div","ds-actions"),starred=state.mySources.includes(r.id);
          const star=B(starred?"★":"☆",()=>{
            if(!starred&&state.mySources.length>=60){hint.textContent=t("Maximal 60 Favoriten.","Up to 60 favourites.","60 favoris maximum.","Máximo 60 favoritos.");return}
            state.mySources=starred?state.mySources.filter(x=>x!==r.id):[r.id,...state.mySources];
            persist();PoliticsRefresh.paint();paint();
            list.querySelector('[data-id="'+r.id+'"]')?.focus({preventScroll:true});
          },"ds-star");
          star.dataset.id=r.id;star.setAttribute("aria-pressed",String(starred));star.setAttribute("aria-label",t("Favorit","Favourite","Favori","Favorito")+" · "+r.name);
          actions.append(star);
          if(android)actions.append(command([r],fetch,"ds-single"));
          row.append(actions);
        }
        list.append(row);
      }
      if(!prev.disabled)nav.append(B(t("Zurück","Back","Retour","Atrás"),()=>pageTo(-1),"ds-page"));
      if(!next.disabled)nav.append(B(t("Weiter","Next","Suivant","Siguiente")+" →",()=>pageTo(1),"ds-page"));
    }
    options();paint();
    try{
      if(!directory){
        const res=await fetch("data/de-media.json");
        if(!res.ok)throw Error();
        const data=await res.json();
        if(data.schema!==1||!Array.isArray(data.links))throw Error();
        directory=data.links;
      }
      if(!d.open)return;
      const urls=new Set();
      for(const r of [...directory,...PoliticsDE.portals()]){
        let u;try{u=new URL(r.url)}catch{continue}
        if(u.protocol!=="https:"||u.username||u.password||urls.has(u.href))continue;
        urls.add(u.href);
        items.push({name:r.name,url:r.url,kind:r.kind,region:r.region,ags:r.ags,mode:["forum","usenet"].includes(r.kind)?r.kind:"links"});
      }
      const selected=type.value;options();type.value=selected;paint();
    }catch{hint.textContent=t("Verzeichnis nicht verfügbar.","Directory unavailable.","Répertoire indisponible.","Directorio no disponible.")}
  }
  function mount(){
    if(!["news","dashboard","germany","sources"].includes(state.view)||state.view==="news"&&state.newsInternational)return;
    const anchor=view.querySelector(".ed-countries:not(.atlas-focus)")||view.querySelector(".hero");
    if(!anchor)return;
    const entry=B("",()=>show(),"ds-open");entry.setAttribute("aria-haspopup","dialog");
    entry.append(E("span","ds-stack","≡"),E("strong","",title()),E("span","ds-total",String(feeds().length)));
    anchor.after(entry);
  }
  function category(r){
    if(!r)return "";
    const k=group(r);
    return ["vote","party","research","civil","check"].includes(k)?kinds()[k]:"";
  }
  return Object.freeze({mount,show,category,regionLabel:()=>t("Quellen","Sources","Sources","Fuentes")});
})();

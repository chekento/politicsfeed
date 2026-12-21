"use strict";
/* A place in a headline is a text match. Only a source's own region is origin evidence. */
(function(){
  const fold=s=>String(s||"").toLocaleLowerCase("de").normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const simplified=s=>fold(s).replace(/([aou])e/g,"$1");
  const place=n=>n?.name.split(",")[0]||"";
  let profiles=null,portals=[],oparlUrl="",races=[];
  const regional=new Set(["district","municipality"]);
  const indexCache=new WeakMap(),titles=new WeakMap();
  function profile(code){return profiles?.values?.[code]}
  function index(nodes){
    if(indexCache.has(nodes))return indexCache.get(nodes);
    const lookup=new Map(),names=new Map(),rows=[];
    for(const node of nodes){
      const code=node.official_code;
      if(!code)continue;
      lookup.set(code,node);
      const short=fold(place(node));
      if(node.level==="municipality")names.set(short,(names.get(short)||0)+1);
      const path=window.PoliticsRegions.chain(nodes,node.id).slice(1);
      const text=path.map(n=>n.name).join(" ");
      rows.push({node,short,text:fold(text),alternate:simplified(text),zip:profile(code)?.[2],path});
    }
    const value={lookup,names,rows};indexCache.set(nodes,value);return value;
  }
  function search(nodes,q,limit=12){
    q=fold(q);if(q.length<2)return [];
    const words=q.split(" "),normalized=simplified(q),trans=normalized.split(" ");
    const visited=[];
    for(const row of index(nodes).rows){
      const {node,short,zip}=row,code=node.official_code;
      if(!words.every((term,i)=>row.text.includes(term)||row.alternate.includes(trans[i])||code.startsWith(term)||zip===term))continue;
      const simple=simplified(short);
      const exact=short===q||simple===normalized||(" "+normalized+" ").includes(" "+simple+" ");
      const score=code===q?0:zip===q?1:exact?(node.level==="municipality"?2:3):simple.startsWith(trans[0])?4:simple.includes(trans[0])?5:6;
      visited.push({score,row});
    }
    return visited.sort((a,b)=>a.score-b.score||a.row.path.length-b.row.path.length||a.row.node.name.localeCompare(b.row.node.name,"de")).slice(0,limit).map(x=>x.row);
  }
  function mentionMatcher(nodes,node){
    if(!regional.has(node?.level))return ()=>false;
    const token=fold(place(node));
    const land=window.PoliticsRegions.chain(nodes,node.id).find(n=>n.level==="state");
    const ambiguous=node.level==="municipality"&&index(nodes).names.get(token)>1;
    return a=>{
      if(!token||a.country!=="DE"||!land||a.region===node.feed_region)return false;
      if(a.region!==land.feed_region&&(a.region!=="DE"||ambiguous||token.length<4))return false;
      if(!titles.has(a))titles.set(a," "+fold(a.title)+" ");
      return titles.get(a).includes(" "+token+" ");
    };
  }
  const api={fold,search,mentionMatcher,place};
  if(typeof module!=="undefined")module.exports=api;
  if(typeof window==="undefined")return;
  async function load(){
    const read=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()};
    await Promise.allSettled([
      read("data/elections/de-states.json").then(data=>{
        if(data.schema===1&&data.states?.length===16&&new Set(data.states.map(r=>r.code)).size===16&&
          data.states.every(r=>r.voters<=r.eligible&&r.voters>0&&Math.round(1000*r.voters/r.eligible)===Math.round(10*r.turnout)&&
            r.rows.every(p=>Number.isInteger(p.seats)&&p.seats>0)&&r.rows.reduce((n,p)=>n+p.seats,0)===r.seats))races=data.states;
      }),
      read("data/de-profiles.json").then(data=>{if(data.schema===1&&data.values?.DE?.[0]>0)profiles=data}),
      read("data/de-directory.json").then(data=>{
        if(data.schema===1&&Array.isArray(data.portals)){
          portals=data.portals.filter(row=>/^https:\/\//.test(row.url));oparlUrl=data.oparl;
        }
      })
    ]);
  }
  const number=(n,dec=0)=>n.toLocaleString(uiLocale(),{maximumFractionDigits:dec});
  function current(){return state.country==="DE"?window.PoliticsRegions.byFeed(regionRegistry.nodes,state.region):null}
  function activeProfile(code){
    return profiles?.region_date===regionRegistry.provenance?.dataset_date?profile(code):null;
  }
  const topics='(Stadtrat OR Gemeinderat OR Kreistag OR Haushalt OR Kommunalwahl OR Bürgermeister OR Politik)';
  function launchLive(name){
    if(state.view!=="news"||state.newsInternational)changeView("news");
    window.PoliticsLiveResearch?.prepare('"'+name.replace(/"/g,"")+'" '+topics,"DE");
    view.querySelector(".live-research")?.scrollIntoView({block:"center"});
  }
  function openPlace(node){
    state.country="DE";regionalMapMode=node.level==="municipality"?"municipalities":"districts";
    if(state.view!=="germany"){
      state.region=node.feed_region;state.land=regionLand(node.feed_region);
      state.locationCity=node.level==="municipality"?node.name:"";state.locationMethod="manual";
      state.newsVisibleCount=null;persist();changeView("germany");
    }else applyRegion(node);
    const focus=view.querySelector(".region-banner h2")||view.querySelector(".geo-heading");
    if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true});focus.scrollIntoView({block:"nearest"})}
  }
  function finder(){
    const wrap=E("section","de-finder"),form=E("form","de-find-form");
    const input=E("input","field");input.type="search";input.maxLength=80;input.autocomplete="off";
    input.placeholder="Ort, Kreis, AGS oder PLZ";input.setAttribute("aria-label","Deutschland durchsuchen");
    const list=E("div","de-options"),status=E("div","de-count");
    status.setAttribute("role","status");list.hidden=true;
    const submit=E("button","btn","Finden");submit.type="submit";
    form.append(input,submit);wrap.append(form,status,list);
    let timer;
    function paint(){
      clearTimeout(timer);list.replaceChildren();list.hidden=true;status.textContent="";
      const q=input.value.trim();if(q.length<2){if(q)status.textContent="Bitte mindestens zwei Zeichen eingeben.";return}
      const found=search(regionRegistry.nodes,q);
      if(!found.length){status.textContent="Kein Ort gefunden. Prüfen Sie die Schreibweise oder den Gemeindeschlüssel.";return}
      list.hidden=false;
      for(const {node,path,zip} of found){
        const b=B("",()=>openPlace(node),"de-option");
        const kind={municipality:"Gemeinde",district:"Kreis",state:"Bundesland"}[node.level];
        b.append(E("strong","",node.name),E("small","",[kind,...path.slice(0,-1).map(n=>n.name),node.official_code,zip?"PLZ "+zip:""].filter(Boolean).join(" · ")));list.append(b);
      }
      status.textContent=found.length===12?"Erste 12 Treffer":found.length+" Treffer";
    }
    input.oninput=()=>{clearTimeout(timer);timer=setTimeout(paint,110)};
    form.onsubmit=event=>{event.preventDefault();paint();if(list.childElementCount===1)list.firstChild.click();else list.firstChild?.focus()};
    wrap.onkeydown=e=>{if(e.key==="Escape"){input.value="";paint();input.focus()}};
    return wrap;
  }
  function directory(initial="ALL"){
    const details=E("details","de-directory"),summary=E("summary","","Quellen für Deutschland");
    details.append(summary);
    details.ontoggle=()=>{
      if(!details.open||details.childElementCount>1)return;
      const states=regionRegistry.nodes.filter(n=>n.level==="state"),labels=new Map(states.map(n=>[n.feed_region,n.name]));
      const controls=E("div","de-directory-tools"),search=E("input","field"),region=E("select","field"),type=E("select","field");
      const list=E("div","de-links"),count=E("div","note"),status=new Map(news.sources.map(x=>[x.id,x.state]));
      count.setAttribute("role","status");
      const all=[...portals,...races.map(r=>({name:"Wahlergebnis · "+r.state,kind:"Wahlen",url:r.url,region:regionRegistry.nodes.find(n=>n.official_code===r.code)?.feed_region})),...catalog.sources.filter(x=>x.enabled&&x.country==="DE").map(s=>({...s,kind:"RSS",measured:status.get(s.id)}))];
      region.setAttribute("aria-label","Quellengebiet auswählen");type.setAttribute("aria-label","Angebot auswählen");
      search.type="search";search.placeholder="Quelle, Thema oder Ort";search.setAttribute("aria-label","Quellen in Deutschland durchsuchen");
      region.append(new Option("Alle Gebiete","ALL"),new Option("Bund","DE"));
      for(const n of states)region.append(new Option(n.name,n.feed_region));
      region.value=initial;
      type.append(new Option("Alle Angebote","ALL"));
      for(const k of [...new Set(all.map(x=>x.kind))].sort())type.append(new Option(k,k));
      const more=B("Weitere Quellen",()=>{limit+=30;paint()},"btn outline");
      let limit=15;
      function paint(){
        const terms=simplified(search.value).split(" ");
        const hits=all.filter(x=>(region.value==="ALL"||region.value===x.region)&&(type.value==="ALL"||type.value===x.kind)&&terms.every(w=>simplified([x.name,x.kind,x.ags,labels.get(x.region),x.url].join(" ")).includes(w)));
        list.replaceChildren();count.textContent=number(hits.length)+" Einträge · "+number(new Set(hits.map(x=>x.url)).size)+" verschiedene Links";
        for(const row of hits.slice(0,limit)){
          const card=E("div","de-source");
          const link=A(row.name+" ↗",row.url);
          const extra=row.kind==="OParl"?" · API · Verzeichnis":row.kind==="RSS"?(!row.measured?" · noch nicht gemessen":row.measured==="ok"?" · letzter Abruf erfolgreich":" · letzter Abruf ohne Erfolg"):" · Web";
          const section=row.kind!=="RSS"?row.kind:row.type==="media"?"RSS · Redaktion":"RSS · Institution";
          card.append(link,E("small","",section+" · "+(labels.get(row.region)||"Bund")+extra));
          if(row.directory_de)card.append(A("Feed-Verzeichnis",row.directory_de,"de-reference"));
          list.append(card);
        }
        more.hidden=hits.length<=limit;
      }
      for(const el of [search,region,type])el.addEventListener("input",()=>{limit=15;paint()});
      controls.append(search,region,type);
      details.append(info("Webseiten, RSS-Kanäle und maschinenlesbare Ratsdaten. Externe Links öffnen sich erst auf Ihre Auswahl. Verfügbarkeit und Nutzungsrechte hängen vom Anbieter ab."),controls,count,list,more);
      if(oparlUrl)details.append(A("OParl-Verzeichnis · historische Endpunkte",oparlUrl));
      paint();
    };
    return details;
  }
  function raceCard(record){
    const box=E("section","land-race");
    const office=record.code==="11"?"Abgeordnetenhaus":["02","04"].includes(record.code)?"Bürgerschaft":"Landtag";
    const date=new Date(record.date+"T12:00Z").toLocaleDateString(uiLocale(),{timeZone:"Europe/Berlin"});
    box.append(E("small","",office+" · "+date),E("h3","",record.state));
    const metrics=E("div","land-metrics");
    for(const [name,value] of [["Beteiligung",number(record.turnout,1)+" %"],["Sitze",record.seats],["Mehrheit",Math.floor(record.seats/2)+1]]){
      const metric=E("div");metric.append(E("strong","",value),E("small","",name));metrics.append(metric);
    }
    box.append(metrics,info(number(record.voters)+" von "+number(record.eligible)+" Wahlberechtigten haben gewählt."));
    const sum=E("output","land-sum"),choices=E("fieldset","land-seats");
    choices.append(E("legend","","Sitze addieren"));
    function update(){
      const seats=[...choices.querySelectorAll("input:checked")].reduce((n,c)=>n+Number(c.value),0);
      const left=Math.floor(record.seats/2)+1-seats;
      sum.textContent=seats?seats+" von "+record.seats+" Sitzen · "+(left>0?"Noch "+left+" bis zur Mehrheit":"Absolute Mehrheit erreicht"):"Wählen Sie Parteien für eine rechnerische Mehrheit aus.";
    }
    for(const row of record.rows){
      const line=E("label","land-party"),check=E("input"),bar=E("meter");
      check.type="checkbox";check.value=row.seats;check.setAttribute("aria-label",row.name+" · "+row.seats+" Sitze");
      bar.min=0;bar.max=record.seats;bar.value=row.seats;bar.setAttribute("aria-hidden","true");
      line.append(check,E("span","",row.name),bar,E("strong","",row.seats));choices.append(line);
    }
    choices.onchange=update;update();
    box.append(choices,sum,info("Sitzverteilung am Wahltag. Spätere Fraktionswechsel bleiben unberücksichtigt."),A("Die Bundeswahlleiterin ↗",record.url));
    if(record.crosscheck)box.append(A("Beteiligung laut Landeswahlleitung ↗",record.crosscheck));
    return box;
  }
  function electionPanel(){
    const details=E("details","land-panel");
    details.append(E("summary","","Landeswahlen · alle 16 Bundesländer vergleichen"));
    details.ontoggle=()=>{
      if(!details.open||details.childElementCount>1)return;
      const frame=E("div","land-frame"),left=E("div","land-map atlas-state-panel"),right=E("div","land-compare");
      const map=E("div","geo-host"),pickers=E("div","land-selects"),cards=E("div","land-cards");
      const first=E("select","field"),second=E("select","field");
      for(const [select,label] of [[first,"Land für das Wahlergebnis"],[second,"Vergleichsland"]]){
        select.setAttribute("aria-label",label);select.append(new Option(select===first?"Bundesland wählen":"Zweites Land ergänzen",""));
        for(const r of races)select.append(new Option(r.state,r.code));
        pickers.append(select);select.onchange=()=>paint();
      }
      const node=current(),land=node&&window.PoliticsRegions.chain(regionRegistry.nodes,node.id).find(n=>n.level==="state");
      if(land)first.value=land.official_code;
      const values={},tones=["#294666","#216b90","#138ca1","#21bab0","#8bf3cc"];
      for(const r of races){
        const id=regionRegistry.nodes.find(n=>n.official_code===r.code)?.id;
        if(!id)continue;
        values[id]={label:number(r.turnout,1)+" % · "+r.date.slice(0,4),color:tones[[60,65,70,75].filter(x=>r.turnout>=x).length]};
      }
      const key=E("div","de-scale");
      for(const [i,t] of ["< 60","60+","65+","70+","75+ %"].entries()){
        const chip=E("span","",t);chip.dataset.shade=i;key.append(chip);
      }
      const summary=E("div","land-delta");summary.setAttribute("role","status");
      function paint(){
        if(!first.value&&second.value){first.value=second.value;second.value=""}
        if(second.value===first.value)second.value="";
        for(const opt of second.options)opt.disabled=Boolean(opt.value&&opt.value===first.value);
        const a=races.find(r=>r.code===first.value),b=races.find(r=>r.code===second.value);
        cards.replaceChildren();summary.textContent="";
        if(a)cards.append(raceCard(a));
        if(b){
          cards.append(raceCard(b));
          summary.textContent="Abstand bei der Wahlbeteiligung · "+number(Math.abs(a.turnout-b.turnout),1)+" Prozentpunkte";
        }
        if(!a){
          const ranking=E("div","land-ranking");
          for(const row of [...races].sort((a,b)=>b.turnout-a.turnout)){
            const button=B("",()=>{first.value=row.code;paint();first.focus()},"land-rank");
            button.append(E("span","",row.state),E("small","",row.date.slice(0,4)),E("strong","",number(row.turnout,1)+" %"));ranking.append(button);
          }
          cards.append(ranking);
        }
        paintMapSelection();
      }
      window.PoliticsMaps.mount(map,{mode:"germany",dataKind:"election",heading:"Wahlbeteiligung",selected:races.find(r=>r.code===first.value)?.state,values,
        note:"Jeweils letzte Landeswahl von 2022 bis 2026. Die Wahltermine unterscheiden sich.",onSelect:name=>{
          const choice=races.find(r=>r.state===name);
          if(!choice)return;
          map.closest("dialog.atlas-full")?.close();
          first.value=choice.code;paint();first.focus({preventScroll:true});pickers.scrollIntoView({block:"nearest"});
        }}).then(paintMapSelection);
      function paintMapSelection(){
        const selected=regionRegistry.nodes.find(n=>n.official_code===first.value)?.id;
        for(const shape of map.querySelectorAll(".election-region")){
          shape.classList.toggle("selected",shape.dataset.id===selected);
          shape.setAttribute("aria-pressed",String(shape.dataset.id===selected));
        }
        map.dispatchEvent(new Event("atlasmetric"));
        const status=map.querySelector(".geo-info");
        if(status&&map.querySelector(".election-region"))status.textContent=map.querySelector(".election-region.selected")?.getAttribute("aria-label")||"16 Bundesländer";
      }
      left.append(map,key);right.append(pickers,summary,cards);
      frame.append(left,right);details.append(info("Die Karte zeigt die Wahlbeteiligung bei der jeweils letzten Landeswahl. Tippen Sie auf ein Land, um die Sitzverteilung zu sehen."),frame,A("Quelle · Die Bundeswahlleiterin, Stand 17.12.2026 ↗","https://www.bundeswahlleiterin.de/service/landtagswahlen.html"));
      paint();
    };
    return details;
  }
  function stats(node){
    const block=E("section","de-profiles"),row=activeProfile(node?.official_code||"DE");
    if(!row)return block;
    const [pop,ha,zip]=row;
    const facts=[["Einwohner",number(pop)],["Fläche",number(ha/100,2)+" km²"],["Einw./km²",number(pop*100/ha)]];
    if(zip)facts.push(["Verwaltungs-PLZ",zip]);
    const grid=E("dl","de-facts");
    for(const [name,value] of facts){const cell=E("div");cell.append(E("dt","",name),E("dd","",value));grid.append(cell)}
    const details=E("details","de-credit");
    details.append(E("summary","","Bevölkerung 31.12.2025 · Datenherkunft"),info(profiles.source+". Die Dichte ist berechnet. Die PLZ gehört zum Verwaltungssitz. Summen berücksichtigen gemeindefreie Gebiete. Flächen sind gerundete Registerwerte."),A("CSV-Ausgabe und Herkunft ↗",profiles.url));
    block.append(grid,details);return block;
  }
  function addLinks(node,host,stories){
    const nodes=regionRegistry.nodes,chain=window.PoliticsRegions.chain(nodes,node.id);
    const land=chain.find(n=>n.level==="state");if(!land)return;
    const keys=chain.map(n=>n.official_code);
    const local=E("div","de-actions");
    if(node.level==="municipality"&&/^\d{8}$/.test(node.official_code)){
      local.append(A("Amtliches Gemeindeprofil ↗","https://www.statistikportal.de/de/gemeindeverzeichnis/"+node.official_code,"btn outline"));
    }
    for(const entry of portals.filter(e=>e.kind==="Kommunalpolitik"&&e.region===land.feed_region&&keys.includes(e.ags))){
      local.append(A(entry.name+" ↗",entry.url,"btn outline"));
    }
    if(local.childElementCount)stories.append(local);
    for(const p of portals.filter(p=>p.kind!=="Kommunalpolitik"&&p.region===land.feed_region&&(!p.ags||keys.includes(p.ags)))){
      host.append(A((p.kind==="OParl"?"Ratsdaten · "+p.name+" (API)":p.name)+" ↗",p.url,"btn outline"));
    }
    host.append(directory(land.feed_region));
    const name=place(node);
    const action=E("div","de-actions");
    action.append(B("Politische Live-Suche vorbereiten",()=>launchLive(name),"btn primary"));
    const query='"'+name+'" '+(node===land?"":land.name+" ")+topics;
    action.append(A("Google News ↗","https://news.google.com/search?hl=de&gl=DE&ceid=DE:de&q="+encodeURIComponent(query),"btn outline"));
    if(regional.has(node.level))action.append(A("Sitzungen und Beschlüsse suchen ↗","https://www.google.com/search?q="+encodeURIComponent('"'+name+'" '+land.name+" (Ratsinformationssystem OR Sitzungsdienst OR Kreistag)"),"btn outline"));
    stories.append(action,info("Die Live-Suche übernimmt Ort und politische Themen. Erst beim Start oder Öffnen eines externen Links wird die Anfrage übertragen."));
    const race=races.find(row=>row.code===land.official_code);
    if(race)host.append(raceCard(race));
    const data=electionRegistry.valid&&electionRegistry.data;
    const area=data?.areas?.find(x=>x.id===land.id);
    if(area){
      const title=E("h3","","Bundestagswahl 2025 · "+land.name),top=area.groups.filter(g=>g.votes[1]>0).sort((a,b)=>b.votes[1]-a.votes[1]).slice(0,5);
      const chart=E("section","de-votes");chart.append(title,info("Zweitstimmen im Bundesland · Beteiligung "+number(100*area.voters[0]/area.eligible[0],1)+" %"));
      for(const party of top){
        const pct=party.votes[1]*100/area.valid[1],meter=E("meter");
        meter.min=0;meter.max=100;meter.value=pct;meter.setAttribute("aria-label",party.name);
        const row=E("div","de-bar");row.append(E("span","",party.name),meter,E("strong","",number(pct,1)+" %"));chart.append(row);
      }
      chart.append(A("© Die Bundeswahlleiterin, Wiesbaden 2025",data.source.page_url),A("dl-de/by-2-0",data.source.licence_url));
      chart.append(B("Alle Ergebnisse im Landesvergleich",()=>{state.electionTab="results";Object.assign(electionSelection,{country:"DE",state:land.id,constituency:"",search:"",archiveDate:null,archiveArea:null});changeView("elections")},"btn outline"));
      host.append(chart);
    }
    const event=electionCalendar.events.find(e=>e.country==="DE"&&e.area===land.name&&e.day>=new Date().toISOString().slice(0,10));
    if(event)host.append(A("Landeswahl · "+new Date(event.day+"T12:00Z").toLocaleDateString(uiLocale())+" ↗",event.url,"btn outline"));
    const mentions=mentionMatcher(nodes,node);
    const pool=newsArticlePool().filter(a=>allowedSource(a.source_id)&&a.country==="DE");
    const hits=pool.filter(mentions);
    if(hits.length){
      stories.append(headline("Ortsname im Titel",hits.length+" Nennungen · Ereignisort nicht geprüft"));
      for(const a of hits.slice(0,5))stories.append(articleItem(a));
    }
    if(regional.has(node.level)){
      const surrounding=pool.filter(a=>a.region===land.feed_region&&!mentions(a));
      stories.append(headline("Aus "+land.name,"Separater Landesfeed · "+surrounding.length+" weitere Titel"));
      for(const a of surrounding.slice(0,3))stories.append(articleItem(a));
      stories.append(B("Gesamtes Bundesland öffnen",()=>openPlace(land),"btn outline"));
    }
  }
  function mapData(host,entries){
    const names=index(regionRegistry.nodes).lookup;
    if(!entries.some(path=>activeProfile(path.dataset.id)))return;
    const bar=E("div","de-overlay"),key=E("div","de-scale");
    const layers=[["density","Dichte",[100,250,500,1000]," Einw./km²"],["population","Einwohner",[5000,20000,100000,250000]," Einwohner"],["area","Fläche",[10,50,250,1000]," km²"],["base","Grenzen",[],""]];
    const values=entries.map(shape=>({shape,source:activeProfile(shape.dataset.id),label:shape.getAttribute("aria-label")}));
    const draw=selected=>{
      const [id,,limits,unit]=layers.find(r=>r[0]===selected)||layers[0];
      state.deLayer=id;
      for(const b of bar.children)b.setAttribute("aria-pressed",String(b.dataset.mapMetric===id));
      for(const {shape,source,label} of values){
        let s=label;delete shape.dataset.shade;
        if(source&&limits.length&&names.has(shape.dataset.id)){
          const [pop,area]=source;
          const val=id==="area"?area/100:id==="density"?Math.round(pop*100/area):pop;
          shape.dataset.shade=String(limits.filter(x=>val>=x).length);
          s+=" · "+number(val,2)+unit;
        }
        shape.setAttribute("aria-label",s);shape.querySelector("title").textContent=s;
      }
      key.replaceChildren();
      if(limits.length){
        for(const [i,n] of [0,...limits].entries()){
          const tag=E("span","",number(n)+"+");tag.dataset.shade=String(i);key.append(tag);
        }
        key.append(E("small","",unit.trim()+" · GV-ISys"));
      }
      host.dispatchEvent(new Event("atlasmetric"));
      const active=host.querySelector("path.selected");
      if(active)host.querySelector(".geo-info").textContent=active.getAttribute("aria-label");
    };
    for(const [id,title] of layers){
      const button=B(title,()=>draw(id),"de-mode");button.dataset.mapMetric=id;bar.append(button);
    }
    host.querySelector(".geo-scroller").before(bar);host.querySelector(".geo-scroller").after(key);draw(state.deLayer);
  }
  function decorate(){
    const hero=view.querySelector(".hero");if(!hero)return;
    const selected=current();
    if(state.view==="dashboard"||state.view==="world"||state.view==="news"&&!state.newsInternational){
      const status=hero.querySelector(".page-status");
      const old=Date.now()-Date.parse(news.last_success_at)>90*60*1000;
      if(old&&status){status.classList.add("de-aged");status.lastChild.textContent="Archiv · "+new Date(news.last_success_at).toLocaleDateString(uiLocale())}
      if(state.view!=="world"&&location.hostname==="appassets.androidplatform.net"){
        const refresh=E("a","de-sync",window.DeskUI.t("refresh"));refresh.href="feeds-refresh";hero.append(refresh);
      }
    }
    if(state.view==="dashboard"){
      const row=E("div","de-launch");
      const open=B("",()=>changeView("germany"),"de-explore");
      open.append(window.PoliticsDesign.icon("world"),E("strong","",window.DeskUI.t("atlas")),E("span","",number(regionRegistry.nodes.filter(n=>n.level==="municipality").length)+" "+window.DeskUI.t("towns")));
      row.append(open,B(L("sources"),()=>{changeView("sources");const d=view.querySelector(".de-directory");if(d){d.open=true;d.scrollIntoView({block:"start"})}},"btn outline"));
      view.querySelector(".dashboard-grid")?.after(row);
    }
    if(state.view==="sources")hero.after(directory());
    if(state.view==="elections"&&races.length&&["calendar","results"].includes(state.electionTab||"calendar")){
      view.querySelector(".election-tabs")?.after(electionPanel());
    }
    if(state.view==="germany"){
      hero.after(finder());
      if(races.length)view.querySelector(".hyperlocal-picker")?.after(electionPanel());
      const banner=view.querySelector(".region-banner");if(banner){banner.after(stats(selected));if(selected&&selected.level!=="country")banner.append(Brief.regionalButton(selected))}
      else {const map=view.querySelector(".district-map");map?.after(stats(null),directory())}
    }
    if(state.view==="news"&&!state.newsInternational){
      if(regional.has(selected?.level)){
        const box=E("div","de-local-note");
        box.append(E("strong","",place(selected)),info("Treffer aus dem Quellengebiet und Titeln mit Ortsnamen. Eine Nennung belegt keinen Ereignisort."),B("Region und Landesmeldungen",()=>changeView("germany"),"btn outline"),B("Live-Suche vorbereiten",()=>launchLive(place(selected)),"btn outline"));
        view.querySelector(".news-main")?.prepend(box);
      }
      const q=state.search.trim();
      if(q.length>=3&&(state.country==="ALL"||state.country==="DE")){
        const rows=search(regionRegistry.nodes,q,3);
        if(rows.length){
          const box=E("div","de-suggestions");box.append(E("strong","","Passende Gebiete"));
          for(const row of rows)box.append(B(row.node.name+" · "+row.node.official_code,()=>openPlace(row.node),"btn outline"));
          view.querySelector(".news-search-status")?.after(box);
        }
      }
    }
  }
  window.PoliticsDE=Object.freeze({...api,load,decorate,addLinks,mapData,current,openPlace});
})();

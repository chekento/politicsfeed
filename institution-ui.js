"use strict";
(function(){
  const key = s => "inst"+s[0].toUpperCase()+s.slice(1);
  const name = obj => obj[uiLocale().split("-")[0]] || obj.en;
  const date = d => d ? new Intl.DateTimeFormat(uiLocale(),{dateStyle:"medium",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z")) : L("noData");
  function select(label,options,value,onChange,id){
    const field=E("label","inst-field",label),control=E("select","field");
    control.id=id;
    for(const [v,text] of options) control.append(new Option(text,v));
    control.value=value;
    control.addEventListener("change",()=>{onChange(control.value);render();document.getElementById(id)?.focus({preventScroll:true})});
    field.append(control);
    return field;
  }
  const percent = value => value===null ? L("euMissing") : new Intl.NumberFormat(uiLocale(),{
    style:"percent", maximumFractionDigits:2
  }).format(value/100);
  function tableHead(labels,cls){
    const table=E("table","data-table "+cls),row=table.createTHead().insertRow();
    for(const label of labels){
      const header=E("th","",label);
      header.scope="col";row.append(header);
    }
    return table;
  }
  function groupSeats(box,edition,country){
    const national=country==="ALL"?null:edition.countries[country];
    const rows=edition.groups.map(g=>({names:name(g.names),n:national?(national[g.id]||0):g.seats})).filter(g=>g.n>0).sort((a,b)=>b.n-a.n);
    const total=rows.reduce((sum,r)=>sum+r.n,0);
    box.append(E("p","inst-seat-count",L("instSeatCount",{count:total})),info(L("instSeatScope")));
    const table=tableHead([L("instGroup"),L("archiveSeats")],"inst-table");
    const tbody=table.createTBody();
    for(const r of rows){
      const tr=tbody.insertRow(),label=E("th"),count=E("td");
      label.scope="row";label.append(E("strong","",r.names[0]),E("small","",r.names[1]));
      const bar=E("span","inst-seat-bar");bar.style.width=(100*r.n/rows[0].n)+"%";bar.setAttribute("aria-hidden","true");
      count.append(E("b","",r.n),bar);tr.append(label,count);
    }
    box.append(table);
  }
  function nationalLists(box,series,term,country){
    if(country==="ALL"){box.append(info(L("euChooseCountry")));return}
    const rows=series.terms[term]?.lists[country];
    if(!rows){box.append(info(L("instNoEdition")));return}
    const table=tableHead([L("euList"),L("euVotes"),L("archiveSeats")],"eu-lists"),body=table.createTBody();
    for(const r of [...rows].sort((a,b)=>b.seats-a.seats || (b.votes??-1)-(a.votes??-1) || a.label.localeCompare(b.label,uiLocale()))){
      const tr=body.insertRow(),header=E("th"),votes=E("td");
      header.scope="row";header.append(E("strong","",r.label));
      if(r.name)header.append(E("small","",r.name));
      if(r.coalition)header.append(E("small","eu-coalition",L("euCoalition")));
      votes.textContent=percent(r.votes);
      tr.append(header,votes,E("td","",r.seats));
    }
    box.append(info(L("euListNote")),table);
  }
  function timeline(box,series,scope){
    const metric=state.euMetric||"turnout",national=scope!=="EU";
    const metrics=["turnout","women","men","x"];
    box.append(select(L("euMetric"),metrics.map(m=>[m,L("euMeasure"+m)]),metric,
      value=>{state.euMetric=value},"eu-metric"));
    const country=national?countryName(scope):L("instUnion");
    const headers=[L("euYear"),country];
    if(national)headers.push(L("euUnion"),L("euGap"));
    const rows=window.PoliticsEuropeanSeries.history(series,metric,scope);
    const table=tableHead(headers,"eu-history"),body=table.createTBody();
    let provisional=false;
    for(const r of rows){
      const tr=body.insertRow(),year=E("th","",r.year);
      year.scope="row";tr.append(year);
      function measure(value,preliminary,cls){
        const td=E("td"),line=E("span","eu-bar "+cls);
        td.append(E("span","eu-reading",percent(value)));
        if(value!==null){
          line.style.width=value+"%";line.setAttribute("aria-hidden","true");td.append(line);
        }
        if(preliminary){td.append(E("small","eu-preliminary",L("euProvisional")));provisional=true}
        return td;
      }
      tr.append(measure(r.value,r.provisional,""));
      if(national){
        tr.append(measure(r.eu,r.euProvisional,"eu-baseline"));
        const gap=r.value===null||r.eu===null ? null : Math.round((r.value-r.eu)*100)/100;
        const delta=gap===null?L("euMissing"):new Intl.NumberFormat(uiLocale(),{maximumFractionDigits:2,signDisplay:"exceptZero"}).format(gap||0);
        tr.append(E("td","eu-gap",delta));
      }
    }
    box.append(info(L(metric==="turnout"?"euTurnoutNote":"euMemberNote")),table);
    if(provisional)box.append(info(L("euPreliminarySource")));
  }
  function europe(data){
    const box=E("section","panel inst-europe");
    box.append(E("h3","",L("instEuArchive")));
    if(!data){box.append(info(L("instNoEdition")));return box}
    const series=electionCalendar.europeSeries;
    const editions=[...data.editions].sort((a,b)=>b.term.localeCompare(a.term));
    const edition=editions.find(item=>item.term===state.euTerm)||editions[0];
    const mode=series ? (state.euMode||"seats") : "seats";
    const sourceCountries=mode==="history" ? new Set(editions.flatMap(e=>Object.keys(e.countries))) : new Set(Object.keys(edition.countries));
    const countries=[...sourceCountries].sort((a,b)=>countryName(a).localeCompare(countryName(b),uiLocale()));
    const country=countries.includes(state.euCountry)?state.euCountry:"ALL";
    if(series){
      const nav=E("div","inst-actions eu-modes");
      nav.setAttribute("role","group");nav.setAttribute("aria-label",L("instEuArchive"));
      for(const m of ["seats","lists","history"]){
        const button=B(L("euMode"+m),()=>{state.euMode=m;render();document.getElementById("eu-mode-"+m)?.focus({preventScroll:true})},
          "pill"+(m===mode?" selected":""));
        button.id="eu-mode-"+m;button.setAttribute("aria-pressed",String(m===mode));nav.append(button);
      }
      box.append(nav);
    }
    const controls=E("div","inst-controls");
    if(mode!=="history")controls.append(select(L("instTerm"),editions.map(ed=>[ed.term,ed.term]),edition.term,v=>{
      state.euTerm=v;
      if(!Object.hasOwn(editions.find(ed=>ed.term===v).countries,state.euCountry))state.euCountry="ALL";
    },"inst-term"));
    controls.append(select(mode==="seats"?L("instTerritory"):L("euTerritory"),[["ALL",L("instUnion")],...countries.map(c=>[c,countryName(c)])],
      country,v=>{state.euCountry=v},"inst-eu-country"));
    box.append(controls);
    if(mode==="seats")groupSeats(box,edition,country);
    else if(mode==="lists")nationalLists(box,series,edition.term,country);
    else timeline(box,series,country==="ALL"?"EU":country);
    box.append(info(L("euCredit")),A(L("instOfficialData"),mode==="seats"?data.source:series.source,"external"));
    return box;
  }
  function open(section){
    if(section==="news"){changeView("news",true)}
    else {state.electionTab="institutions";changeView("elections")}
  }
  function workspace(section){
    const area=E("section","inst-workspace");
    const directory=electionCalendar.institutions;
    if(!directory){area.append(info(L("instNoEdition")));return area}
    const sorted=[...directory.bodies].sort((a,b)=>name(a.names).localeCompare(name(b.names),uiLocale()));
    const b=sorted.find(item=>item.id===state.institution);
    const controls=E("div","inst-controls");
    controls.append(select(L("instBody"),[["ALL",L("instAll")],...sorted.map(x=>[x.id,name(x.names)])],b?.id||"ALL",
      value=>{state.institution=value;state.instEventKind="all"},"inst-body"));
    if(section==="events")controls.append(select(L("instEventKind"),["all","election","session","summit"].map(k=>[k,L(k==="all"?"instAllEvents":key(k))]),
      state.instEventKind||"all",v=>state.instEventKind=v,"inst-event-kind"));
    area.append(controls);
    if(b){
      const profile=E("header","panel inst-profile");
      profile.append(E("span","eyebrow",L(key(b.kind))),E("h2","",name(b.names)),info(L(key(b.procedure))));
      const actions=E("div","inst-actions");
      actions.append(A(L("instInstitutionSource"),b.source,"external"),A(L("instPress"),b.news,"external"),
        B(L(section==="news"?"instToEvents":"instToNews"),()=>open(section==="news"?"events":"news"),"btn outline"));
      if(b.votes)actions.append(A(L("instVotes"),b.votes,"external"));
      profile.append(actions);area.append(profile);
    } else {
      area.append(E("h2","",section==="news"?L("instNewsTitle"):L("instEventsTitle")));
      const shortcuts=E("div","inst-actions");
      for(const id of ["ep","un","nato","g7","g20","g77"]){
        const item=sorted.find(x=>x.id===id);
        if(item)shortcuts.append(B(id==="ep"?L("instEP"):id.toUpperCase(),()=>{state.institution=id;state.instEventKind="all";render();document.getElementById("inst-body")?.focus({preventScroll:true})},"pill"));
      }
      area.append(shortcuts);
    }
    if(section==="news"){
      const enabled=new Set(newsSourcePool().filter(s=>s.enabled&&!state.disabledSources.has(s.id)).map(s=>s.id));
      const pool=newsArticlePool();
      const indexed=new Map(pool.map(article=>[article.url,article]));
      const rows=window.PoliticsInstitutions.newsRows(directory,b?.id,pool,enabled);
      area.append(info(L("instNewsScope",{count:rows.length})));
      const list=E("ol","inst-news-list");
      area.append(list);
      if(!rows.length)list.append(E("li","empty",L("instNoNews")));
      let next=0;
      function more(){
        const first=next;
        const old=list.querySelector(".inst-more");old?.remove();
        for(const row of rows.slice(next,next+20)){
          const li=E("li","inst-news-row"),link=HeadlineReader.link({...indexed.get(row.url),title:row.title,url:row.url},"inst-headline");
          const owner=sorted.find(x=>x.id===row.body);
          li.append(link,E("small","",date(row.day)+" · "+(row.publisher||name(owner.names))+" · "+L(key(row.kind))+(row.stale?" · "+L("instCached"):"")));
          list.append(li);next++;
        }
        if(next<rows.length){const item=E("li","inst-more");item.append(B(L("instMore"),more,"btn outline"));list.append(item)}
        if(first)list.children[first]?.querySelector("a")?.focus();
      }
      more();
    } else {
      if(b?.id==="ep")area.append(europe(electionCalendar.europe));
      const events=directory.events.filter(e=>(!b||e.body===b.id)&&(!state.instEventKind||state.instEventKind==="all"||e.kind===state.instEventKind));
      const today=new Date().toISOString().slice(0,10);
      events.sort((a,b)=>a.end>=today && b.end<today?-1:b.end>=today && a.end<today?1:a.end>=today?a.start.localeCompare(b.start):b.start.localeCompare(a.start));
      const list=E("div","inst-events");
      if(!events.length)list.append(E("p","empty",L("instNoEvent")));
      for(const e of events){
        const card=E("article","inst-event");card.dataset.kind=e.kind;
        card.append(E("small","",L(key(e.kind))+" · "+(e.start>today?L("instAnnounced"):e.end>=today?L("instOngoing"):L("instPast"))),
          E("strong","",name(e.title)),E("span","",date(e.start)+(e.end!==e.start?" – "+date(e.end):"")));
        if(e.electedCountries)card.append(info(L("instElected",{countries:e.electedCountries.map(countryName).join(", ")})));
        card.append(A(L("instEventSource"),e.source));list.append(card);
      }
      area.append(list);
    }
    area.append(E("p","note",L("instChecked",{date:date(directory.checked_on)})));
    return area;
  }
  window.PoliticsInstitutionUI={workspace};
})();

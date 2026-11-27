"use strict";
(function(){
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
 const btn=(text,fn,cls="btn outline")=>{const b=el("button",cls,text);b.type="button";b.addEventListener("click",fn);return b;};
 const link=(text,url)=>{const a=el("a","external",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
 const num=n=>n===null?"–":n.toLocaleString("de-DE");
 function field(text,control){const label=el("label","election-field");control.setAttribute("aria-label",text);label.append(el("span","",text),control);return label;}
 function select(options,value){const s=el("select","field");for(const [v,t] of options)s.append(new Option(t,v));s.value=value;return s;}
 function stat(label,value,sub){const n=el("div","stat");n.append(el("span","label",label),el("strong","num",value),el("small","micro",sub));return n;}
 function international(archive, s, context, change) {
  const {t, locale} = context;
  const formatCount = new Intl.NumberFormat(locale);
  const formatShare = new Intl.NumberFormat(locale, {style:"percent", maximumFractionDigits:2});
  const formatDate = new Intl.DateTimeFormat(locale, {dateStyle:"medium", timeZone:"UTC"});
  const editions = archive.editions;
  const record = editions.find(edition => edition.date === s.archiveDate) ?? editions[0];
  const area = record.areas.find(a => a.code === s.archiveArea) || record.areas[0];
  const metric = s.archiveMetric === "seats" ? "seats" : "votes";
  const bySeats = metric === "seats";
  const voteLabel = t(record.vote === "party" ? "archivePartyVotes" : "archiveCandidateVotes");
  const rows = window.PoliticsElectionArchive.results(area, metric);

  const section = el("section", "panel international-election");
  const header = el("header", "election-result-header");
  header.append(el("span", "election-status", t("archiveOfficial")),
    el("h2", "", t("archiveElection", {country:context.countryName(record.country), year:record.date.slice(0,4)})),
    el("p", "note", t("archiveElectionDate", {date:formatDate.format(new Date(record.date))})));
  section.append(header);
  const controls = el("div", "election-controls");
  if (editions.length > 1) {
   const dates = select(editions.map(edition => [edition.date, formatDate.format(new Date(edition.date))]), record.date);
   dates.id = "archive-edition";
   dates.addEventListener("change", () => change({archiveDate:dates.value, archiveArea:null}, dates.id));
   controls.append(field(t("archiveEdition"), dates));
  }
  if (record.areas.length > 1) {
   const regions = select(record.areas.map(a => [a.code, a.code === record.country ? context.countryName(a.code) : a.name]), area.code);
   regions.addEventListener("change", () => change({archiveArea:regions.value}, "archive-area"));
   const areaField = field(t("archiveArea"), regions);
   regions.id = "archive-area";
   controls.append(areaField);
  }
  const sort = select([["votes", voteLabel], ["seats", t("archiveSeats")]], metric);
  sort.id = "archive-sort";
  sort.addEventListener("change", () => change({archiveMetric:sort.value}, "archive-sort"));
  controls.append(field(t("archiveSort"), sort));
  section.append(controls);

  const facts = el("div", "stats archive-metrics");
  facts.append(stat(voteLabel, formatCount.format(area.validVotes), t("archiveValid")),
    stat(t("archiveSeats"), formatCount.format(area.seats), t("archiveAllocated")));
  if (area.turnout !== null) facts.append(stat(t("archiveTurnout"), formatShare.format(area.turnout), t("archiveOfficial")));
  section.append(facts);

  const chart = el("ol", "international-election-chart");
  chart.setAttribute("aria-label", t("archiveTopResults"));
  for (const row of rows.slice(0, 6)) {
   const amount = bySeats ? row.seats : row.votes;
   const share = bySeats ? row.seatShare : row.voteShare;
   const item = el("li");
   const meter = el("meter");
   meter.min = 0;
   meter.max = 1;
   meter.value = share;
   meter.setAttribute("aria-hidden", "true");
   item.append(el("strong", "", row.name), meter,
     el("span", "", formatCount.format(amount) + " · " + formatShare.format(share)));
   chart.append(item);
  }
  section.append(chart);

  const table = el("table", "data-table");
  table.append(el("caption", "", t("archiveAllRows")));
  const head = el("thead"), titles = el("tr");
  for (const title of [t("archiveGroup"), voteLabel, t("archiveShare"), t("archiveSeats")]) {
   const cell = el("th", "", title);
   cell.scope = "col";
   titles.append(cell);
  }
  head.append(titles);
  table.append(head);
  const body = el("tbody");
  for (const row of rows) {
   const tr = el("tr");
   const name = el("th", "", row.name);
   name.scope = "row";
   tr.append(name, el("td", "", formatCount.format(row.votes)),
    el("td", "", formatShare.format(row.voteShare)), el("td", "", formatCount.format(row.seats)));
   body.append(tr);
  }
  table.append(body);
  const scroll = el("div", "election-table-scroll");
  scroll.tabIndex = 0;
  scroll.setAttribute("role", "region");
  scroll.setAttribute("aria-label", t("archiveAllRows"));
  scroll.append(table);
  section.append(scroll);
  const details = el("details", "election-provenance");
  details.append(el("summary", "", t("archiveSources")),
    el("p", "note", t("archiveRetrieved", {date:formatDate.format(new Date(record.retrievedOn))})),
    el("p", "note", t(record.vote === "party" ? "archiveNZNote" : "archiveCANote")));
  const sources = el("ul");
  for (const [index, source] of record.sources.entries()) {
   const item = el("li");
   const topic = record.vote === "party" ? "archivePartyVotes" : ["archiveCandidateVotes","archiveSeats","archiveTurnout"][index];
   item.append(link(source.authority + " · " + (topic ? t(topic) : t("archiveOfficial")), source.url));
   sources.append(item);
  }
  details.append(sources);
  section.append(details);
  return section;
 }
 function render(data,s,context,onChange){
  const api=window.PoliticsElections,root=el("section","election-workspace"),catalog=el("div","election-catalog");
  const change=(patch,focusId)=>{for(const [key,selector] of [["controlsOpen",".election-area-controls"],["countryOpen",".election-country-filter"],["showAll",".election-more"],["statesOpen",".election-state-list"],["tableOpen",".election-table-details"]]){const node=root.querySelector(selector);if(node)s[key]=node.open;}onChange(patch);if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});};
  const t = context.t;
  const archiveOptions = [
   ...(data ? [["DE", data.title, "2025"]] : []),
   ...[...context.archive.values()].map(record => [record.country, context.countryName(record.country), record.date.slice(0,4)])
  ];
  const quick = el("div", "pill-row archive-countries");
  quick.setAttribute("role", "group");
  quick.setAttribute("aria-label", t("archiveDashboard"));
  function pick(code, focusId) {
   change({country:code,state:"DE",constituency:"",search:"",archiveArea:null,archiveDate:null,archiveMetric:"votes"}, focusId);
  }
  if (archiveOptions.length) {
   for (const [code, name, year] of archiveOptions) {
    const item = btn(name.endsWith(year) ? name : name + " " + year,
     () => pick(code, "archive-country-" + code), "pill");
    item.id = "archive-country-" + code;
    item.setAttribute("aria-pressed", String(s.country === code || (s.country === "ALL" && code === archiveOptions[0][0])));
    quick.append(item);
   }
   root.append(quick);
  }
  const country=select([["ALL","Alle verfügbaren Länder"],...context.countries.map(c=>[c,context.countryName(c)])],s.country);
  country.id="archive-country";
  country.addEventListener("change",()=>pick(country.value,"archive-country"));
  catalog.append(field("Land des Wahlarchivs",country));
  const countryFilter=el("details","election-country-filter");countryFilter.open=s.countryOpen===true;countryFilter.addEventListener("toggle",()=>{if(countryFilter.isConnected)s.countryOpen=countryFilter.open});countryFilter.append(el("summary","","Wahlarchiv: "+(s.country==="ALL"?"alle erfassten Länder":context.countryName(s.country))+" · Land wechseln"),catalog);root.append(countryFilter);
  const selected = context.archive.get(s.country);
  if (selected) {
   root.append(international(selected, s, context, change));
   return root;
  }
  if (s.country === "ALL" && !data && archiveOptions.length) {
   root.append(international(context.archive.get(archiveOptions[0][0]), s, context, change));
   return root;
  }
  if(!["ALL","DE"].includes(s.country)||!data){const empty=el("section","panel election-unavailable");empty.append(el("h2","",t("archiveMissing",{country:s.country==="ALL"?t("archiveDashboard"):context.countryName(s.country)})),btn(t("archiveAllElections"),()=>pick("ALL","archive-country-"+(archiveOptions[0]?.[0]||"DE"))));root.append(empty);return root;}
  const states=api.areas(data,"DE"),state=states.find(a=>a.id===s.state),district=data.areas.find(a=>a.id===s.constituency&&a.level==="constituency"&&(!state||a.parent_id===state.id));
  const area=district||state||data.areas.find(a=>a.id==="DE"),parent=state||states.find(a=>a.id===district?.parent_id),vote=s.vote==="first"?"first":"second",i=vote==="first"?0:1,rows=api.results(area,vote);
  root.dataset.area=area.id;root.dataset.vote=vote;
  const header=el("header","election-result-header");header.append(el("div","eyebrow","DEUTSCHLAND · AMTLICHES WAHLARCHIV"),el("h2","",data.title),el("span","election-status","Endgültiges Ergebnis"),el("p","note","Wahltag: 23.02.2025 · Amtlicher Stand: "+data.source_as_of.slice(0,10).split("-").reverse().join(".")+", "+data.source_as_of.slice(11)+" (Europe/Berlin) · Abruf: "+data.retrieved_on.split("-").reverse().join(".")));root.append(header);
  const controls=el("div","election-controls"),stateSelect=select([["DE","Bundesgebiet"],...states.map(a=>[a.id,a.name])],state?.id||"DE");
  stateSelect.addEventListener("change",()=>change({state:stateSelect.value,constituency:"",search:""}));controls.append(field("Ergebnisgebiet: Bundesland",stateSelect));
  const query=(s.search||"").trim().toLocaleLowerCase("de"),candidates=data.areas.filter(a=>a.level==="constituency"&&(!state||a.parent_id===state.id)),matches=candidates.filter(a=>!query||a.name.toLocaleLowerCase("de").includes(query)||a.code.includes(query));
  const options=matches.map(a=>[a.id,a.code+" · "+a.name]);if(district&&!matches.includes(district))options.unshift([district.id,district.code+" · "+district.name]);
  const choice=select([["","Gesamtes ausgewähltes Gebiet"],...options],district?.id||"");choice.addEventListener("change",()=>change({constituency:choice.value}));controls.append(field("Ergebnisgebiet: Wahlkreis",choice));
  const search=el("form","election-search"),input=el("input","field");input.type="search";input.placeholder="Name oder Nummer";input.maxLength=100;input.value=s.search||"";const submit=el("button","btn outline","Suchen");submit.type="submit";search.append(field("Wahlkreis suchen",input),submit);search.addEventListener("submit",e=>{e.preventDefault();change({search:input.value.trim()})});controls.append(search);
  if(query)controls.append(el("p","note election-search-count",matches.length+" von "+candidates.length+" Wahlkreisen passen zur Suche."));
  const areaControls=el("details","election-area-controls");areaControls.open=s.controlsOpen===true;areaControls.addEventListener("toggle",()=>{if(areaControls.isConnected)s.controlsOpen=areaControls.open});areaControls.append(el("summary","","Ergebnisgebiet wählen · "+(area.id==="DE"?"Bundesgebiet":area.name)),controls);root.append(areaControls);
  const path=el("nav","election-breadcrumb");path.setAttribute("aria-label","Wahlgebiets-Auswahl");path.append(btn("Deutschland",()=>change({state:"DE",constituency:"",search:""}),"pill"));
  if(parent)path.append(btn(parent.name,()=>change({state:parent.id,constituency:"",search:""}),"pill"));if(district)path.append(el("strong","",district.code+" · "+district.name));if(area.id!=="DE")root.append(path,el("h3","election-area-title",area.name));
  const metrics=el("div","stats election-metrics");metrics.append(stat("Wahlbeteiligung",api.formatPercent(api.turnout(area)),"Vorperiode: "+api.formatPercent(api.turnout(area,true))),stat("Wählende",num(area.voters[0]),"von "+num(area.eligible[0])+" Berechtigten"),stat("Gültige "+(vote==="first"?"Erststimmen":"Zweitstimmen"),num(area.valid[i]),num(area.invalid[i])+" ungültige Stimmen"),stat("Ergebnisumfang",area.level==="constituency"?"1 Wahlkreis":num(data.areas.filter(a=>a.level==="constituency"&&(area.id==="DE"||a.parent_id===area.id)).length)+" Wahlkreise",rows.filter(p=>p.votes!==null).length+" Gruppen mit Stimmenwerten"));root.append(metrics);
  const modes=el("div","election-modes"),tabs=el("div","pill-row");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Stimmenart");
  for(const [v,t] of [["second","Zweitstimmen"],["first","Erststimmen"]]){const b=btn(t,()=>change({vote:v}),"pill"+(vote===v?" selected":""));b.setAttribute("aria-pressed",String(vote===v));tabs.append(b);}modes.append(tabs);
  const compare=el("input");compare.type="checkbox";compare.setAttribute("aria-label","Vorperiode vergleichen");compare.checked=s.compare!==false;compare.addEventListener("change",()=>change({compare:compare.checked}));const compareLabel=el("label","election-compare");compareLabel.append(compare,el("span","","Vorperiode"));modes.append(compareLabel);root.append(modes);
  const grid=el("div","election-grid"),chart=el("section","panel election-results");chart.append(el("h2","",vote==="first"?"Erststimmen nach Wahlvorschlag":"Zweitstimmen nach Liste"),el("p","note",s.compare!==false?"Farbe: 2025 · schmale graue Balken: amtliche Vorperiode 2021. Änderung in Prozentpunkten (Pp.).":"Anteil an den gültigen Stimmen. CDU und CSU werden getrennt ausgewiesen."));
  const max=Math.ceil(Math.max(1,...rows.map(r=>r.share??0),...(s.compare!==false?rows.map(r=>r.previousShare??0):[]))/5)*5;chart.append(el("p","election-scale","Balkenskala: 0 bis "+max+" %"));
  function bar(row){const item=el("div","election-party-row");item.dataset.party=row.name;const title=el("div","election-party-heading"),mark=el("i","party-swatch");mark.style.backgroundColor=row.color;title.append(mark,el("strong","",row.name),el("b","election-share",api.formatShare(row.share)));item.append(title);
   const tracks=el("div","election-tracks");for(const [value,previous] of [[row.share,false],...(s.compare!==false?[[row.previousShare,true]]:[])]){const track=el("div","election-track"+(previous?" previous":""));if(value!==null){const fill=el("span");fill.style.width=value/max*100+"%";if(!previous)fill.style.backgroundColor=row.color;track.append(fill);}tracks.append(track);}item.append(tracks);
   const meta=el("div","election-party-meta");meta.append(el("span","",row.votes===null?"Kein Stimmenwert 2025":num(row.votes)+" Stimmen"));if(s.compare!==false)meta.append(el("span","election-delta",api.formatDelta(row.delta)));item.append(meta);return item;}
  for(const row of rows.slice(0,8))chart.append(bar(row));
  if(rows.length>8){const more=el("details","election-more");more.open=s.showAll===true;more.addEventListener("toggle",()=>{if(more.isConnected)s.showAll=more.open});more.append(el("summary","","Weitere "+(rows.length-8)+" Wahlvorschläge / Vergleichsgruppen"));for(const row of rows.slice(8))more.append(bar(row));chart.append(more);}grid.append(chart);
  const mapPanel=el("section","panel election-map-panel");mapPanel.append(el("h2","","Bundesländer im Vergleich"));
  const national=data.areas.find(a=>a.id==="DE"),partyOptions=api.results(national,vote).filter(p=>p.votes!==null),selectedParty=partyOptions.some(p=>p.name===s.party)?s.party:partyOptions[0]?.name||null;
  const mapOptions=el("div","election-map-options"),metric=select([["leader",vote==="first"?"Stimmenstärkster Wahlvorschlag":"Stimmenstärkste Liste"],["turnout","Wahlbeteiligung"],["party","Anteil eines Wahlvorschlags"]],s.metric||"leader");metric.addEventListener("change",()=>change({metric:metric.value,party:selectedParty,stateSort:metric.value==="party"?"share":metric.value==="turnout"?"turnout":"name"}));mapOptions.append(field("Darstellung der Wahlkarte",metric));
  if(s.metric==="party"){
   const partySelect=select(partyOptions.map(p=>[p.name,p.name]),selectedParty);partySelect.addEventListener("change",()=>change({party:partySelect.value}));mapOptions.append(field("Wahlvorschlag für Landesvergleich",partySelect));
   const federal=partyOptions.find(p=>p.name===selectedParty);mapOptions.append(el("p","election-party-summary",selectedParty+" · Bundesgebiet: "+api.formatShare(federal?.share??null)+" · "+num(federal?.votes??null)+" Stimmen. Die Landeskarte verwendet überall dieselben absoluten Prozentklassen."));
  }
  mapPanel.append(mapOptions);
  const map=el("div","election-map"),values=api.mapValues(data,vote,s.metric,selectedParty),legend=el("div","election-map-legend");legend.setAttribute("aria-label","Legende zur Wahlkarte");
  const colors=s.metric==="party"?[["#72e9b7","ab 30 %"],["#36bfaa","15–unter 30 %"],["#1a8d93","5–unter 15 %"],["#115d70","unter 5 %"],["#697c88","kein Stimmenwert"]]:s.metric==="turnout"?[["#33edbb","ab 85 %"],["#18af9a","80–unter 85 %"],["#368281","75–unter 80 %"],["#486071","unter 75 %"]]:[...new Map(Object.values(values).map(v=>[v.color,v.label.split(" · ")[0].replace(/^Stimmenstärkst(?:e Liste|er Wahlvorschlag): /,"")])).entries()];
  for(const [color,text] of colors){const item=el("span"),dot=el("i","party-swatch");dot.style.backgroundColor=color;item.append(dot,el("span","",text));legend.append(item);}mapPanel.append(map,legend,el("p","note","Landesergebnisse der Bundestagswahl 2025. Keine Landtagswahl, keine Sitzverteilung, keine Wahlkreisgrenzen. Bundesland anklicken oder oben auswählen. Fehlende Stimmenwerte bleiben unbekannt."));
  const statesList=el("details","election-state-list");statesList.open=s.statesOpen===true;statesList.addEventListener("toggle",()=>{if(statesList.isConnected)s.statesOpen=statesList.open});statesList.append(el("summary","","Alle 16 Landesergebnisse als Liste"));
  const stateSort=select([["name","Bundesland A–Z"],["share",s.metric==="party"?"Anteil des Wahlvorschlags absteigend":"Anteil des führenden Wahlvorschlags"],["turnout","Wahlbeteiligung absteigend"]],s.stateSort||"name");stateSort.addEventListener("change",()=>change({stateSort:stateSort.value}));const sortField=field("Landesvergleich sortieren",stateSort);sortField.classList.add("election-state-sort");statesList.append(sortField);
  for(const row of api.stateResults(data,vote,s.metric==="party"?selectedParty:null,s.stateSort||"name")){
   const b=btn("",()=>change({state:row.id,constituency:"",search:""}),"election-state-button");b.dataset.state=row.id;
   b.append(el("strong","election-state-name",row.name),el("span","election-state-value"+(row.share===null?" election-state-missing":""),(row.party||"–")+" · "+api.formatShare(row.share)),el("small","",(row.votes===null?"Kein Stimmenwert":num(row.votes)+" Stimmen")+" · Wahlbeteiligung "+api.formatPercent(row.turnout)));statesList.append(b);
  }
  mapPanel.append(statesList);grid.append(mapPanel);root.append(grid);
  const tableDetails=el("details","panel election-table-details");tableDetails.open=s.tableOpen===true;tableDetails.addEventListener("toggle",()=>{if(tableDetails.isConnected)s.tableOpen=tableDetails.open});tableDetails.append(el("summary","","Vollständige Datentabelle · "+area.name));const scroll=el("div","election-table-scroll");scroll.tabIndex=0;scroll.setAttribute("role","region");scroll.setAttribute("aria-label","Ergebnistabelle horizontal scrollen");const table=el("table","data-table");table.append(el("caption","",(vote==="first"?"Erststimmen":"Zweitstimmen")+" · "+area.name+" · Endgültiges Ergebnis 2025"));const head=el("thead"),tr=el("tr");for(const text of ["Wahlvorschlag","Stimmen 2025","Anteil 2025","Stimmen Vorperiode","Anteil Vorperiode","Änderung"]){const th=el("th","",text);th.scope="col";tr.append(th);}head.append(tr);table.append(head);const body=el("tbody");
  for(const row of rows){const tr=el("tr"),name=el("th","",row.name);name.scope="row";tr.append(name);for(const v of [num(row.votes),api.formatShare(row.share),num(row.previousVotes),api.formatShare(row.previousShare),api.formatDelta(row.delta)])tr.append(el("td","",v));body.append(tr);}table.append(body);scroll.append(table);tableDetails.append(scroll);root.append(tableDetails);
  const source=el("details","panel election-provenance");source.append(el("summary","","Quelle, Datenstand und Vergleichsmethode"),el("p","note",data.source.attribution+" · "+data.source.licence),link("Amtliches Gebietsergebnis ↗",api.sourceUrl(area)),link("Originale CSV-Datei ↗",data.source.url),link("Datenlizenz ↗",data.source.licence_url),el("p","note",data.comparison_note),el("p","note","Prozentwerte werden aus absoluten amtlichen Zahlen berechnet. Fehlende Werte bleiben unbekannt. Historische Wahlteilnahme bestätigt keinen heutigen Parteienstatus. Datierter Offline-Import; kein Live-Ticker."),el("p","election-source-hash","SHA-256 der CSV: "+data.source.sha256));root.append(source);
  queueMicrotask(()=>{if(map.isConnected)window.PoliticsMaps.mount(map,{mode:"germany",dataKind:"election",selected:parent?.name,values,heading:s.metric==="party"?selectedParty+" · "+(vote==="first"?"Erststimmen":"Zweitstimmen"):s.metric==="turnout"?"Wahlbeteiligung 2025":(vote==="first"?"Stimmenstärkster Wahlvorschlag · ":"Stimmenstärkste Liste · ")+(vote==="first"?"Erststimmen":"Zweitstimmen"),note:"Generalisierte Bundesländerflächen · Wahlergebnisse: Die Bundeswahlleiterin, 2025.",onSelect:name=>{const a=states.find(a=>a.name===name);if(a)change({state:a.id,constituency:"",search:""});}});});
  return root;
 }
 window.PoliticsElectionUI=Object.freeze({render});
})();

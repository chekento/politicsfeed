"use strict";
/* Shared responsive presentation layer. Data contracts remain in existing modules. */
(function(){
 const icons={dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',news:'M3 4h18v16H3z M7 8h10 M7 12h4 M7 16h10 M15 12h2',world:'M3 4l6 3 6-3 6 3v14l-6-3-6 3-6-3z M9 7v14 M15 4v14',governments:'M2 8l10-6 10 6z M3 22h18 M5 11v7 M10 11v7 M15 11v7 M20 11v7 M3 19h18',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 22v-2c0-7 16-7 16 0v2z',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 2h6l1 4 4 1 2 5-3 3 1 4-5 3-3-3-4 1-3-5 3-3-1-4z',parties:'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M16 10a3 3 0 1 0 0-6 M2 21v-3c0-6 12-6 12 0v3z M17 14c5 0 5 4 5 7',elections:'M5 10H2v12h20V10h-4 M7 10l4 4 7-9-4-3z M7 18h10',sources:'M2 6l10-4 10 4-10 4z M2 12l10 4 10-4 M2 18l10 4 10-4',germany:'M12 22s8-8 8-13A8 8 0 0 0 4 9c0 5 8 13 8 13z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6'};
 function icon(id){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('ui-icon');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',icons[id]||icons.sources);s.append(p);return s}
 function sectionNavigation(){const root=document.getElementById('section-nav');root.replaceChildren();
  for(const [id,label,token] of [['dashboard',L("overview"),'dashboard'],['news',L("topics"),'sources'],['world',L("countries"),'world'],['parties',L("parties"),'parties'],['elections',L("elections"),'elections'],['sources',L("trends"),'sources']]){
   const b=B('',()=>changeView(id),'section-link'+(state.view===id?' active':''));b.append(icon(token),E('span','',label));b.setAttribute('aria-current',state.view===id?'page':'false');b.dataset.destination=id;root.append(b);
  }
  const dashboard=nav.querySelector('[data-view=dashboard]');if(dashboard)nav.prepend(dashboard);
  const dockPage={chronicle:'governments',germany:'world'}[state.view]||state.view;
  for(const b of nav.querySelectorAll('[data-view]')){const span=b.querySelector('span');if(span){span.replaceChildren(icon(b.dataset.view));}b.classList.toggle('active',b.dataset.view===dockPage);b.setAttribute('aria-current',b.dataset.view===dockPage?'page':'false')}
 }
 function lineChart(items){const rows=window.PoliticsCharts.days(items),p=E('div','activity-chart');
  p.append(E('strong','activity-total',items.length.toLocaleString(uiLocale())),E('span','note','RSS-Titel im gewählten Snapshot'));
  if(!rows.length){p.append(info('Keine datierten Titel vorhanden.'));return p}
  const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 600 220');s.setAttribute('role','img');s.setAttribute('aria-label','RSS-Titel pro Veröffentlichungstag');
  const max=Math.max(...rows.map(r=>r[1]),1),pts=rows.map((r,i)=>[40+i*520/Math.max(1,rows.length-1),180-r[1]/max*145]);
  function el(tag,attrs){const x=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x}
  for(let i=0;i<5;i++){const y=25+i*39;s.append(el('line',{x1:40,x2:570,y1:y,y2:y,stroke:'#315367','stroke-width':1}));}
  const d=pts.map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' ');s.append(el('path',{d:d+' L560,180 L40,180 Z',fill:'#04d6ad',opacity:'.18'}),el('path',{d,fill:'none',stroke:'#26f0ca','stroke-width':4}));
  rows.forEach(([date,count],i)=>{const [x,y]=pts[i];s.append(el('circle',{cx:x,cy:y,r:4,fill:'#83ffe4'}));if(i%Math.max(1,Math.ceil(rows.length/5))===0){const t=el('text',{x,y:208,fill:'#b9d1dc','font-size':13,'text-anchor':'middle'});t.textContent=date.slice(5);s.append(t)}});p.append(s);
  const details=E('details','chart-data-list');details.append(E('summary','',L("tableData")));for(const [d,n] of rows)details.append(E('p','note',d+': '+n));p.append(details);return p;
 }
 function enhance(){
  applyTheme();sectionNavigation();view.dataset.page=state.view;
  if(!document.getElementById('profile-settings')){const button=B('',()=>changeView('settings'),'profile-settings');button.id='profile-settings';button.setAttribute('aria-label',L("openSettings"));button.append(icon('profile'));document.querySelector('.topbar-toolbar')?.append(button)}
  view.querySelectorAll('.dash-card-icon').forEach((slot,i)=>slot.replaceChildren(icon(['news','governments','parties','elections'][i])));
  const officialRegisters=state.view==='parties'&&state.partySubtab==='registration';
  const titles={dashboard:L("dashboardLead"),news:L("newsLead"),world:L("worldLead"),chronicle:L("chronicleLead"),governments:L("governmentLead"),parties:L(officialRegisters?"partyRegistrationLead":"partiesLead"),elections:L("electionsLead"),sources:L("sourcesLead"),settings:L("settingsLead"),germany:L("regionLead")};
  const hero=view.querySelector('.hero');if(hero){const lead=hero.querySelector('.lead');if(lead)lead.textContent=titles[state.view]||lead.textContent;
   const regionDate=regionRegistry.provenance?.dataset_date;
   const badge=state.view==='germany'&&regionDate?L("regionDataDate",{date:new Intl.DateTimeFormat(uiLocale(),{timeZone:"UTC"}).format(new Date(regionDate+"T00:00:00Z"))}):
     officialRegisters?L("partyAuthorities",{count:partyRegistrationDirectory?.registers.length||0}):
     state.view==='parties'&&partyRegistry.generated_on?L("parlCatalogDate",{date:new Intl.DateTimeFormat(uiLocale(),{timeZone:"UTC"}).format(new Date(partyRegistry.generated_on+"T00:00:00Z"))}):
     news.last_success_at?'Snapshot · '+new Date(news.last_success_at).toLocaleDateString(uiLocale()):L("noData");
   const status=E('span','page-status',badge);status.prepend(E('span','state-dot'));hero.append(status);
  }
  if(state.view==='news'&&!state.newsInternational){
   const list=view.querySelector('.articles'),side=E('aside','news-sidebar'),grid=E('div','newsroom-grid'),main=E('div','news-main');
   side.setAttribute('aria-label','Quellenstatus und Nachrichtenanalyse');
   const status=newsFeedStatus();
   // Preserve every analysis panel, while putting the actual headlines first.
   for(const sel of ['.topic-overview','.signals-panel','.insights-section','.news-history-panel']){const n=view.querySelector(sel);if(n)side.append(n)}
   const stats=view.querySelector(':scope>.stats');if(stats){const d=E('details','news-evidence');d.append(E('summary','',L("snapshotMetrics")),stats);side.append(d)}
   const brief=view.querySelector('.country-brief');if(brief){const d=E('details','news-evidence');d.append(E('summary','',L("coverageResearch")),brief);side.append(d)}
   for(const h of view.querySelectorAll(':scope>.heading')){if(h.textContent.includes(L("sourceHeadlines")))main.append(h);else if(h.textContent.includes(L("newsStatistics")))h.remove()}
   const warning=view.querySelector(':scope>.warning');if(warning)side.append(warning);
   if(list){main.append(list);const more=view.querySelector('.more-news');if(more)main.append(more);grid.append(main,status,side);view.querySelector('.filter-suite')?.after(grid)}
   const notes=E('p','news-image-note',L("newsImagesNote"));main.append(notes);
  }
  if(state.view==='governments'){
   const timeline=view.querySelector('.gov-timeline');if(timeline){const link=B('Regierungs-Chronik ansehen',()=>changeView('chronicle'),'btn outline chronicle-jump');hero?.after(link)}
  }
  if(state.view==='elections'&&state.electionTab!=='news'){
   const status=hero?.querySelector('.page-status');
   if(status && state.electionTab==='campaign')status.textContent=L('campTab');
   else if(status && state.electionTab==='institutions')status.textContent=L("instTab");
   else if(status && state.electionTab==='parliaments')status.textContent='IPU · Parline';
   else if(status)status.textContent=state.electionTab==='results'
     ?electionRegistry.valid?'Wahlarchiv · Amtliche Endergebnisse':'Wahlarchiv · Daten nicht verfügbar'
     :'Wahlkalender · Amtliche Termine';
  }
  if(state.view==='sources')sourceDesign();
  if(state.view==='parties'&&state.partySubtab!=='shortcuts')partyDesign();
  if(state.view==='settings')settingsDesign();
 }
 function newsFeedStatus(){
  const panel=E('section','panel newsroom-feed-status');panel.append(headline(L("feedStatus"),L("measuredSnapshot")));
  const enabled=catalog.sources.filter(s=>s.enabled),measured=new Map(news.sources.map(s=>[s.id,s]));
  const available=enabled.filter(s=>measured.get(s.id)?.state==='ok');
  const countries=new Set(enabled.map(s=>s.country).filter(code=>ISO.includes(code)));
  const rows=[[L("fetchOk"),available.length+' / '+enabled.length,L("lastRun")],[L("countrySources"),countries.size+' / '+ISO.length,L("internationalSeparate")],[L("filteredTitles"),visibleNews().length.toLocaleString(uiLocale()),L("notEventCount")]];
  for(const [label,value,detail] of rows){const row=E('div','feed-status-row');row.append(E('span','',label),E('strong','',value),E('small','',detail));panel.append(row)}
  panel.append(B(L("checkSources"),()=>changeView('sources'),'btn outline'));return panel;
 }
 function sourceDesign(){
  const model=window.PoliticsSourceAnalytics.summarize(catalog,news,ISO),stats=view.querySelector(':scope>.stats');
  stats.classList.add('source-metrics');stats.replaceChildren();
  for(const [label,value,detail] of [['Aktive Feeds',model.enabled,'von '+model.total+' Quellen'],['Erfolgreiche Abrufe',model.success===null?'–':model.success.toLocaleString(uiLocale(),{maximumFractionDigits:1})+' %',model.counts.ok+' von '+model.checked+' gemessenen Feeds'],['Nationale Abdeckung',model.coverage.length+' / '+ISO.length,'Länder mit eigenen Feeds'],['RSS-Titel',model.articles.toLocaleString(uiLocale()),'Im geladenen Snapshot'],['Erfasste Tage',Object.keys(newsHistory.days||{}).length,'Tatsächliche Beobachtungen']])stats.append(stat(label,value,detail));
  const oldHealth=view.querySelector('.reliability-panel'),grid=E('div','source-analytics-grid');stats.after(grid);
  const activity=E('section','panel source-volume'),period=E('select','field');period.setAttribute('aria-label','Zeitraum der Feed-Aktivität');for(const [v,l] of [[7,'7 Tage'],[30,'30 Tage'],[365,'365 Tage']])period.append(new Option(l,v));period.value=state.sourceChartPeriod;period.addEventListener('change',()=>{state.sourceChartPeriod=Number(period.value);render()});const heading=headline('Erstmals erfasste Titel');heading.lastChild.replaceWith(period);activity.append(heading);
  const days=window.PoliticsSourceAnalytics.history(newsHistory,state.sourceChartPeriod);activity.append(historyChart(days),info(days.length+' belegte Tage bis '+(days.at(-1)?.day||'–')+' · neue URL-Hashes je Erfassungstag, keine Ereigniszahl. Fehlende Tage werden nicht ergänzt.'));grid.append(activity);
  const health=E('section','panel source-status-panel');health.append(headline('Abrufstatus','Letzter Snapshot'));
  const labels={ok:L("fetchOk"),failed:'Fehler',blocked:'Gesperrt',rate_limited:'Rate-Limit',invalid:'Ungültig',unknown:'Nicht gemessen',disabled:'Serverseitig aus'},colors={ok:'#00e6b6',failed:'#ff757d',blocked:'#f4b75b',rate_limited:'#e2d166',invalid:'#ce8fff',unknown:'#8398ac',disabled:'#355e73'};
  const donut=E('div','source-donut-layout'),svg=svgNode('svg',{viewBox:'0 0 180 180',role:'img','aria-label':'Abrufstatus: '+Object.entries(model.counts).map(([key,count])=>labels[key]+': '+count).join(', ')});let offset=0;
  svg.append(svgNode('circle',{cx:90,cy:90,r:68,fill:'none',stroke:'#234b60','stroke-width':17}));
  for(const [key,count] of Object.entries(model.counts)){if(!count||!model.total)continue;const share=count/model.total*100;svg.append(svgNode('circle',{cx:90,cy:90,r:68,fill:'none',stroke:colors[key],'stroke-width':17,pathLength:100,'stroke-dasharray':share+' '+(100-share),'stroke-dashoffset':-offset,transform:'rotate(-90 90 90)'}));offset+=share;}
  svg.append(svgNode('text',{x:90,y:87,'text-anchor':'middle',class:'donut-value'},String(model.counts.ok)),svgNode('text',{x:90,y:110,'text-anchor':'middle',class:'donut-caption'},L("fetchOk")));
  const legend=E('div','source-status-legend');for(const [key,count] of Object.entries(model.counts)){if(!count)continue;const line=E('div'),dot=E('i');dot.style.backgroundColor=colors[key];line.append(dot,E('span','',labels[key]),E('strong','',count));legend.append(line)}donut.append(svg,legend);health.append(donut,info('Technischer Abrufstatus, keine Bewertung der journalistischen Verlässlichkeit.'));grid.append(health);
  const geography=E('section','panel source-coverage');geography.append(headline('Geografische Abdeckung',model.coverage.length+' / '+ISO.length+' Staaten'));const map=E('div','source-coverage-map');geography.append(map,info('Eigene nationale Feeds: '+(model.coverage.map(countryName).join(', ')||'noch keine')+'. Internationale Feeds zählen nicht als nationale Abdeckung.'));grid.append(geography);
  window.PoliticsMaps.mount(map,{mode:'world',codes:ISO,selected:state.sourceRegistryCountry,onSelect:code=>{state.sourceRegistryCountry=code;render()}}).then(()=>{for(const region of map.querySelectorAll('.geo-region'))if(model.coverage.includes(region.dataset.id))region.classList.add('has-source')});
  const history=E('section','panel source-history-summary');history.append(headline('Erfassungsverlauf','Belegte Messreihe'),E('strong','source-history-total',days.reduce((sum,d)=>sum+d.count,0).toLocaleString(uiLocale())),info('Neue Titel im ausgewählten Zeitraum'),historyChart(days,true));const details=E('details','source-method');details.append(E('summary','','Abrufhistorie und Methodik'));if(oldHealth)details.append(oldHealth);history.append(details);grid.append(history);
  const register=view.querySelector('.registry-controls')?.parentElement;if(register){register.classList.add('source-register-panel');const header=E('div','source-register-header');for(const label of ['Quelle / Feed','Gebiet · Titel im Snapshot','Anzeige'])header.append(E('span','',label));register.querySelector('.registry-result-count')?.after(header);}
  for(const row of view.querySelectorAll('.compact-source-row')){
   const id=row.dataset.sourceId,source=catalog.sources.find(s=>s.id===id),name=row.querySelector('.source-description strong');if(name){const mark=E('span','source-avatar',source.type==='official'?'▥':source.name.slice(0,1));name.before(mark);}
   const trend=window.PoliticsSourceAnalytics.healthDays(sourceHistory,id,7),metrics=row.querySelector('.source-measurements');if(metrics){const spark=E('div','source-sparkline');spark.append(E('span','','Abruf-Erfolg je Messtag'),miniTrend(trend));metrics.append(spark);}
  }
 }
 function svgNode(tag,attrs={},text){const element=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))element.setAttribute(k,v);if(text!==undefined)element.textContent=text;return element;}
 function miniTrend(rows){const svg=svgNode('svg',{viewBox:'0 0 110 28',role:'img','aria-label':rows.length?rows.map(r=>r.day+': '+(r.success===null?'nicht gemessen':Math.round(r.success)+' Prozent')).join(', '):'Keine Abrufhistorie'});let previous=null;for(let i=0;i<rows.length;i++){const r=rows[i];if(i&&Date.parse(r.day)-Date.parse(rows[i-1].day)!==86400000)previous=null;if(r.success===null){previous=null;continue;}const point=[6+i*98/Math.max(rows.length-1,1),23-r.success/100*18];if(previous)svg.append(svgNode('line',{x1:previous[0],y1:previous[1],x2:point[0],y2:point[1],stroke:'#36efc6','stroke-width':2}));svg.append(svgNode('circle',{cx:point[0],cy:point[1],r:2.3,fill:'#36efc6'}));previous=point;}return svg;}
 function historyChart(rows,bars=false){
  const wrapper=E('div','source-history-chart');if(!rows.length){wrapper.append(E('p','empty','Noch keine Erfassungstage vorhanden.'));return wrapper;}
  const max=Math.max(1,...rows.map(r=>r.count)),svg=svgNode('svg',{viewBox:'0 0 540 190',role:'img','aria-label':'Erstmals erfasste RSS-Titel je belegtem Tag'});
  for(let i=0;i<4;i++){const y=20+i*43;svg.append(svgNode('line',{x1:42,y1:y,x2:520,y2:y,stroke:'#275064','stroke-width':1}),svgNode('text',{x:35,y:y+4,'text-anchor':'end',class:'source-axis'},Math.round(max*(1-i/3)).toLocaleString(uiLocale())));}
  const first=Date.parse(rows[0].day),span=Date.parse(rows.at(-1).day)-first;
  const points=rows.map(row=>[span?55+(Date.parse(row.day)-first)*450/span:280,149-row.count/max*129]);
  if(!bars){if(points.length>1){const d=points.map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' ');svg.append(svgNode('path',{d:d+' L'+points.at(-1)[0]+',149 L'+points[0][0]+',149 Z',fill:'#00d9b2','fill-opacity':'.15'}),svgNode('path',{d,stroke:'#2ce9bd','stroke-width':3,fill:'none'}));}}
  rows.forEach((row,i)=>{const [x,y]=points[i],node=bars?svgNode('rect',{x:x-9,y,width:18,height:Math.max(1,149-y),rx:3,fill:'#14d5ad'}):svgNode('circle',{cx:x,cy:y,r:4,fill:'#81ffe0'});node.append(svgNode('title',{},row.day+': '+row.count));svg.append(node);if(i%Math.max(1,Math.ceil(rows.length/6))===0)svg.append(svgNode('text',{x,y:174,'text-anchor':'middle',class:'source-axis'},row.day.slice(5)));});wrapper.append(svg);
  const table=E('details','chart-data-list');table.append(E('summary','',L("tableData")));const t=E('table'),caption=E('caption','','Tatsächlich beobachtete Erfassungstage');t.append(caption);const head=E('tr');for(const title of ['Tag (UTC)','Neue Titel','Amtliche Titel','Medientitel'])head.append(E('th','',title));const thead=E('thead');thead.append(head);t.append(thead);const body=E('tbody');for(const row of rows){const tr=E('tr');for(const value of [row.day,row.count,row.official,row.media])tr.append(E('td','',value));body.append(tr)}t.append(body);table.append(t);wrapper.append(table);return wrapper;
 }
 function disclosure(node,label,cls){if(!node)return null;const d=E('details',cls||'evidence-disclosure');const summary=E('summary','',label);node.before(d);d.append(summary,node);return d}
 function governmentDesign(){
  const country=view.querySelector('.compact-gov-entry')?.parentElement;
  if(country){country.classList.add('government-register');const grid=E('div','government-list');const entries=[...country.querySelectorAll(':scope>.gov-entry')];if(entries.length){entries[0].before(grid);grid.append(...entries)}
   for(const row of entries){const notes=[...row.querySelectorAll(':scope>p.note')];if(notes[1])disclosure(notes[1],'Umfang und Grenzen','gov-scope-details');}
  }
  const jump=view.querySelector('.gov-jump-panel');if(jump){disclosure(jump,'Quellen-Länder ('+new Set(governmentRegistry.entities.map(g=>g.country_iso2)).size+')','gov-country-picker');jump.querySelector('h2').textContent='Länder mit Quellen';const notes=jump.querySelector('.note');if(notes)notes.textContent='Amtliche Einstiegsquellen für '+new Set(governmentRegistry.entities.map(g=>g.country_iso2)).size+' von '+ISO.length+' Staaten. Keine vollständigen Kabinette.';}
 }
 function partyDesign(){
  const hero=view.querySelector('.hero'),tabs=view.querySelector('.party-subtabs');if(hero&&tabs)hero.after(tabs);
  const primary=view.querySelector('.registry-panel');primary?.classList.add('party-register-method');
  const catalogue=view.querySelector('.party-catalog'),coverage=view.querySelector('.country-brief');if(catalogue&&coverage){const wrap=E('div','party-overview');coverage.before(wrap);wrap.append(coverage);const chart=E('section','panel party-country-chart');chart.append(headline(L('partyNamesByCountry')),info(L('partyCountryChartNote')));
   const counted=new Map();for(const p of partyRegistry.parties)if(state.partyCountry==='ALL'||p.country===state.partyCountry)counted.set(p.country,(counted.get(p.country)||0)+1);const max=Math.max(...counted.values(),1);
   for(const [code,count] of [...counted].sort((a,b)=>b[1]-a[1]||countryName(a[0]).localeCompare(countryName(b[0]),uiLocale())).slice(0,5)){const row=E('div','party-country-count'),track=E('div','count-track'),fill=E('span','count-fill');fill.style.width=count/max*100+'%';track.append(fill);row.append(E('span','',countryName(code)),track,E('strong','',count));chart.append(row)}
   const chartPanel=E('details','party-chart-preview');chartPanel.append(E('summary','',L('partyNamesByCountry')),chart);
   view.querySelector(':scope>.stats')?.after(chartPanel);
   const details=E('details','party-evidence');details.open=state.partyCountry!=='ALL';details.append(E('summary','',L('partyMethod')));const method=view.querySelector('.party-register-method');if(method)method.before(details);else wrap.before(details);details.append(wrap);if(method)details.append(method);
  }
 }
 function settingsDesign(){
  if(view.querySelector('.theme-panel'))return;
  const p=E('section','panel theme-panel');p.append(headline(L("themeHeading")),info(L("systemDisplay")));
  const opts=E('div','theme-options');for(const [id,label] of [['light',L("lightTheme")],['dark',L("darkTheme")],['system',L("systemTheme")]]){const b=B(label,()=>{state.theme=id;applyTheme();persist();render()},'theme-option'+((state.theme||'dark')===id?' selected':''));b.setAttribute('aria-pressed',String((state.theme||'dark')===id));opts.append(b)}p.append(opts);
  const reduce=E('label','switch'),input=E('input');input.type='checkbox';input.checked=Boolean(state.reduceMotion);input.addEventListener('change',()=>{state.reduceMotion=input.checked;applyTheme();persist()});reduce.append(input,E('span','',L("reduceMotion")));p.append(reduce);
  const sources=E('section','panel settings-shortcuts');sources.append(headline('YouTube-Shortcuts'),info(L("yourShortcuts")));for(const item of state.youtubeShortcuts.filter(x=>x.query).slice(0,3))sources.append(A(item.query,'https://www.youtube.com/results?search_query='+encodeURIComponent(item.query),'shortcut-link'));sources.append(B(L("editShortcuts"),()=>{state.partySubtab='shortcuts';changeView('parties')},'btn outline'));
  const row=E('div','settings-design-grid');row.append(p,sources);view.querySelector('.hero')?.after(row);const transfer=view.querySelector('.profile-transfer');if(transfer)row.after(transfer);
 }
 function applyTheme(){const theme=state.theme||'dark';document.documentElement.dataset.theme=theme==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):theme;document.documentElement.classList.toggle('reduce-motion',Boolean(state.reduceMotion));}
 const systemTheme=matchMedia('(prefers-color-scheme: light)');systemTheme.addEventListener?.('change',()=>{if(state.theme==='system')applyTheme()});
 window.PoliticsDesign=Object.freeze({enhance,lineChart,applyTheme,icon});
})();






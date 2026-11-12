"use strict";
/* Shared responsive presentation layer. Data contracts remain in existing modules. */
(function(){
 const icons={dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',news:'M3 4h18v16H3z M7 8h10 M7 12h4 M7 16h10 M15 12h2',world:'M3 4l6 3 6-3 6 3v14l-6-3-6 3-6-3z M9 7v14 M15 4v14',governments:'M2 8l10-6 10 6z M3 22h18 M5 11v7 M10 11v7 M15 11v7 M20 11v7 M3 19h18',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 22v-2c0-7 16-7 16 0v2z',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 2h6l1 4 4 1 2 5-3 3 1 4-5 3-3-3-4 1-3-5 3-3-1-4z',parties:'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M16 10a3 3 0 1 0 0-6 M2 21v-3c0-6 12-6 12 0v3z M17 14c5 0 5 4 5 7',elections:'M5 10H2v12h20V10h-4 M7 10l4 4 7-9-4-3z M7 18h10',sources:'M2 6l10-4 10 4-10 4z M2 12l10 4 10-4 M2 18l10 4 10-4',germany:'M12 22s8-8 8-13A8 8 0 0 0 4 9c0 5 8 13 8 13z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6'};
 function icon(id){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('ui-icon');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',icons[id]||icons.sources);s.append(p);return s}
 function sectionNavigation(){const root=document.getElementById('section-nav');root.replaceChildren();
  for(const [id,label,token] of [['dashboard','Übersicht','dashboard'],['news','Themen','sources'],['world','Länder','world'],['parties','Parteien','parties'],['elections','Wahlen','elections'],['sources','Trends','sources']]){
   const b=B('',()=>changeView(id),'section-link'+(state.view===id?' active':''));b.append(icon(token),E('span','',label));b.setAttribute('aria-current',state.view===id?'page':'false');b.dataset.destination=id;root.append(b);
  }
  const dashboard=nav.querySelector('[data-view=dashboard]');if(dashboard)nav.prepend(dashboard);
  for(const b of nav.querySelectorAll('[data-view]')){const span=b.querySelector('span');if(span){span.replaceChildren(icon(b.dataset.view));}b.setAttribute('aria-current',b.dataset.view===(state.view==='chronicle'?'governments':state.view)?'page':'false')}
 }
 function lineChart(items){const rows=window.PoliticsCharts.days(items),p=E('div','activity-chart');
  p.append(E('strong','activity-total',items.length.toLocaleString('de-DE')),E('span','note','RSS-Titel im gewählten Snapshot'));
  if(!rows.length){p.append(info('Keine datierten Titel vorhanden.'));return p}
  const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 600 220');s.setAttribute('role','img');s.setAttribute('aria-label','RSS-Titel pro Veröffentlichungstag');
  const max=Math.max(...rows.map(r=>r[1]),1),pts=rows.map((r,i)=>[40+i*520/Math.max(1,rows.length-1),180-r[1]/max*145]);
  function el(tag,attrs){const x=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x}
  for(let i=0;i<5;i++){const y=25+i*39;s.append(el('line',{x1:40,x2:570,y1:y,y2:y,stroke:'#315367','stroke-width':1}));}
  const d=pts.map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' ');s.append(el('path',{d:d+' L560,180 L40,180 Z',fill:'#04d6ad',opacity:'.18'}),el('path',{d,fill:'none',stroke:'#26f0ca','stroke-width':4}));
  rows.forEach(([date,count],i)=>{const [x,y]=pts[i];s.append(el('circle',{cx:x,cy:y,r:4,fill:'#83ffe4'}));if(i%Math.max(1,Math.ceil(rows.length/5))===0){const t=el('text',{x,y:208,fill:'#b9d1dc','font-size':13,'text-anchor':'middle'});t.textContent=date.slice(5);s.append(t)}});p.append(s);
  const details=E('details','chart-data-list');details.append(E('summary','','Datentabelle'));for(const [d,n] of rows)details.append(E('p','note',d+': '+n));p.append(details);return p;
 }
 function enhance(){
  applyTheme();sectionNavigation();view.dataset.page=state.view;
  if(!document.getElementById('profile-settings')){const button=B('',()=>changeView('settings'),'profile-settings');button.id='profile-settings';button.setAttribute('aria-label','Einstellungen öffnen');button.append(icon('profile'));document.querySelector('.topbar-toolbar')?.append(button)}
  view.querySelectorAll('.dash-card-icon').forEach((slot,i)=>slot.replaceChildren(icon(['news','governments','parties','elections'][i])));
  const titles={dashboard:'Politische Lage, Quellen und Entwicklungen auf einen Blick.',news:'Aktuelle politische Nachrichten, Analysen und Entwicklungen.',world:'Interaktive politische Weltkarte – Länder, Quellen und Aktivitäten.',chronicle:'Amtlich datierte Mitteilungen von Regierungen weltweit.',governments:'Amtliche Quellen von Regierungen und staatlichen Institutionen.',parties:'Recherchierte Parteien, Namenskandidaten und Metadaten weltweit.',elections:'Wahlen weltweit – Nachrichten, Analysen und verlässliche Quellen.',sources:'Quellen- und Feed-Analyse',settings:'PoliticsFeed an deine Interessen, Quellen und Arbeitsweise anpassen.',germany:'Politik, Verwaltung und Entwicklungen in deiner Region.'};
  const hero=view.querySelector('.hero');if(hero){const lead=hero.querySelector('.lead');if(lead)lead.textContent=titles[state.view]||lead.textContent;
   const status=E('span','page-status',news.last_success_at?'Snapshot · '+new Date(news.last_success_at).toLocaleDateString('de-DE'):'Keine Daten geladen');status.prepend(E('span','state-dot'));hero.append(status);
  }
  if(state.view==='news'){
   const list=view.querySelector('.articles'),side=E('aside','news-sidebar'),grid=E('div','newsroom-grid');
   for(const sel of ['.topic-overview','.signals-panel','.insights-section','.news-history-panel']){const n=view.querySelector(sel);if(n)side.append(n)}
   if(list){list.before(grid);grid.append(list,side);view.querySelector('.filter-suite')?.after(grid)}
   const stats=view.querySelector('.stats');if(stats)side.prepend(stats);const brief=view.querySelector('.country-brief');if(brief)side.append(brief);
  }
  if(state.view==='governments'){
   const timeline=view.querySelector('.gov-timeline');if(timeline){const link=B('Regierungs-Chronik ansehen',()=>changeView('chronicle'),'btn outline chronicle-jump');hero?.after(link)}
  }
  if(state.view==='governments')governmentDesign();
  if(state.view==='parties'&&state.partySubtab!=='shortcuts')partyDesign();
  if(state.view==='settings')settingsDesign();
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
  const primary=view.querySelector('.registry-panel');disclosure(primary,'Amtliche Register und Quellenmethodik','party-register-method');
  const catalogue=view.querySelector('.party-catalog'),coverage=view.querySelector('.country-brief');if(catalogue&&coverage){const wrap=E('div','party-overview');coverage.before(wrap);wrap.append(coverage);const chart=E('section','panel party-country-chart');chart.append(headline('Dokumentierte Namen nach Land'),info('Teilbestand des Katalogs; keine Parteistärke oder Vollständigkeit.'));
   const counted=new Map();for(const p of partyRegistry.parties)counted.set(p.country,(counted.get(p.country)||0)+1);const max=Math.max(...counted.values(),1);
   for(const [code,count] of [...counted].sort((a,b)=>b[1]-a[1])){const row=E('div','party-country-count'),track=E('div','count-track'),fill=E('span','count-fill');fill.style.width=count/max*100+'%';track.append(fill);row.append(E('span','',countryName(code)),track,E('strong','',count));chart.append(row)}wrap.append(chart);
   const details=E('details','party-evidence');details.append(E('summary','','Quellen, Länderabdeckung und Methodik'));const method=view.querySelector('.party-register-method');if(method)method.before(details);else wrap.before(details);details.append(wrap);if(method)details.append(method);
  }
 }
 function settingsDesign(){
  if(view.querySelector('.theme-panel'))return;
  const p=E('section','panel theme-panel');p.append(headline('Design & Theme'),info('Darstellung und Systemverhalten'));
  const opts=E('div','theme-options');for(const [id,label] of [['light','☀ Hell'],['dark','☾ Dunkel'],['system','▣ System']]){const b=B(label,()=>{state.theme=id;applyTheme();persist();render()},'theme-option'+((state.theme||'dark')===id?' selected':''));b.setAttribute('aria-pressed',String((state.theme||'dark')===id));opts.append(b)}p.append(opts);
  const reduce=E('label','switch'),input=E('input');input.type='checkbox';input.checked=Boolean(state.reduceMotion);input.addEventListener('change',()=>{state.reduceMotion=input.checked;applyTheme();persist()});reduce.append(input,E('span','','Reduzierte Animationen'));p.append(reduce);
  const sources=E('section','panel settings-shortcuts');sources.append(headline('YouTube-Shortcuts'),info('Schnellzugriffe auf deine politischen Suchbegriffe.'));for(const item of state.youtubeShortcuts.filter(x=>x.query).slice(0,3))sources.append(A(item.query,'https://www.youtube.com/results?search_query='+encodeURIComponent(item.query),'shortcut-link'));sources.append(B('Shortcuts bearbeiten',()=>{state.partySubtab='shortcuts';changeView('parties')},'btn outline'));
  const row=E('div','settings-design-grid');row.append(p,sources);view.querySelector('.hero')?.after(row);const transfer=view.querySelector('.profile-transfer');if(transfer)row.after(transfer);
 }
 function applyTheme(){const theme=state.theme||'dark';document.documentElement.dataset.theme=theme==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):theme;document.documentElement.classList.toggle('reduce-motion',Boolean(state.reduceMotion));}
 const systemTheme=matchMedia('(prefers-color-scheme: light)');systemTheme.addEventListener?.('change',()=>{if(state.theme==='system')applyTheme()});
 window.PoliticsDesign=Object.freeze({enhance,lineChart,applyTheme,icon});
})();

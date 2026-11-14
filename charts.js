"use strict";
/* PoliticsFeed 0.1.2-alpha charts.
 * ONLY source-title metadata: no opinion polling, vote predictions or political rankings.
 * Multiple keyword matches per title are possible. No ML or sentiment profiling.
 */
(function(){
 const SVG="http://www.w3.org/2000/svg";
 const RULES=[
   {id:"election",name:"Wahlen",terms:["wahl","wahlen","wahlkampf","wahlergebnis","landtagswahl","bundestagswahl","europawahl","kommunalwahl","bürgermeisterwahl","parlamentswahl","kreiswahl","gemeinderatswahl","präsidentschaftswahl","präsidentenwahl","stichwahl","votum","election","electoral","elections","ballot","polling","elección","elecciones","élection","élections","elezioni","elezione","eleição","eleições"]},
   {id:"parliament",name:"Parlament & Recht",terms:["parlament","parliament","bundestag","landtag","bundesrat","legislation","legislative","gesetzentwurf","gesetz","gesetze","verordnung","bill","lawmaker","congreso","parlamento","assemblée"]},
   {id:"economy",name:"Haushalt & Wirtschaft",terms:["haushalt","budget","steuer","steuern","tax","taxes","wirtschaft","economy","economic","inflation","finanzminister","finances","presupuesto","economía"]},
   {id:"foreign",name:"Außenpolitik",terms:["außenpolitik","diplomatie","diplomacy","diplomatic","foreign","nato","united nations","vereinte nationen","sanction","sanktion","geopolitik","international","diplomacia"]},
   {id:"climate",name:"Klima & Energie",terms:["klima","climate","energie","energy","emission","erneuerbar","renewable","umwelt","environment","ambiente","environnement"]},
   {id:"local",name:"Kommunales",terms:["kreistag","stadtrat","gemeinderat","bürgermeister","rathaus","kommunal","stadtrat","city council","county council","municipal","maire","alcalde","ayuntamiento"]}
 ];
 const normalized=str=>String(str||"").toLocaleLowerCase("und").normalize("NFKC");
 const topicCache=new WeakMap();
 const normalizedRules=RULES.map(rule=>({id:rule.id,terms:rule.terms.map(normalized)}));
 function matchesNormalized(value,word){
   let start=0;
   while((start=value.indexOf(word,start))>=0){
     const before=start===0?" ":value[start-1],after=value[start+word.length]||" ";
     if(!/[\p{L}\p{N}]/u.test(before)&&!/[\p{L}\p{N}]/u.test(after))return true;
     start+=word.length;
   }
   return false;
 }
 function matchesTerm(text,term){return matchesNormalized(normalized(text),normalized(term))}
 function matchedTopics(article){
   const title=article?.title||"",cacheable=article!==null&&typeof article==="object";
   const cached=cacheable?topicCache.get(article):null;
   if(cached&&cached.title===title)return cached.topics.slice();
   const value=normalized(title);
   const topics=normalizedRules.filter(rule=>rule.terms.some(term=>matchesNormalized(value,term))).map(rule=>rule.id);
   if(cacheable)topicCache.set(article,{title,topics});
   return topics.slice();
 }
 function electionMatches(items){return items.filter(a=>matchedTopics(a).includes("election"))}
 function topicCounts(items){return RULES.map(r=>({id:r.id,name:r.name,count:items.filter(a=>matchedTopics(a).includes(r.id)).length}))}
 function sourceCounts(items){
   const m=new Map();for(const a of items)m.set(a.source_name||"Unbekannt",(m.get(a.source_name||"Unbekannt")||0)+1);
   return [...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"de")).slice(0,8);
 }
 function days(items){
   const tally=new Map();
   for(const a of items){
     if(!a.published_at)continue;
     const date=new Date(a.published_at);
     if(Number.isNaN(date.getTime()))continue;
     const day=date.toISOString().slice(0,10);
     tally.set(day,(tally.get(day)||0)+1);
   }
   return [...tally].sort((a,b)=>a[0].localeCompare(b[0])).slice(-10);
 }
 function metrics(items){
   return {total:items.length,official:items.filter(a=>a.type==="official").length,media:items.filter(a=>a.type==="media").length,
           publishers:new Set(items.map(a=>a.source_id)).size,elections:electionMatches(items).length,
           unclassified:items.filter(a=>matchedTopics(a).length===0).length};
 }
 const element=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e};
 const svg=(tag,attrs={},value)=>{const e=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(value!==undefined)e.textContent=String(value);return e};
 function panel(title,subtitle){
   const card=element("section","chart-card");
   card.append(element("h3","chart-title",title),element("p","chart-subtitle",subtitle));return card;
 }
 function table(card,columns,rows){
   const details=element("details","chart-data-list");
   details.append(element("summary","", "Barrierefreie Datentabelle öffnen"));
   const tbl=element("table","data-table"),head=element("thead"),header=element("tr");
   for(const col of columns)header.append(element("th","",col));head.append(header);tbl.append(head);
   const body=element("tbody");
   for(const row of rows){const tr=element("tr");for(const field of row)tr.append(element("td","",field));body.append(tr)}
   tbl.append(body);details.append(tbl);card.append(details);
 }
 function horizontal(title,subtitle,data,emptyMsg){
   const card=panel(title,subtitle);
   if(!data.length||data.every(x=>x[1]===0)){card.append(element("div","empty",emptyMsg||"Keine Werte verfügbar."));return card}
   const h=data.length*37+24,graph=svg("svg",{viewBox:"0 0 680 "+h,class:"chart-svg",role:"img","aria-label":title+" – Anzahl erfasster Nachrichten-Metadaten"});
   const max=Math.max(1,...data.map(r=>r[1]));
   data.forEach(([name,count],i)=>{
     const y=10+i*37,short=String(name).length>27?String(name).slice(0,26)+"…":String(name);
     graph.append(svg("text",{x:0,y:y+14,class:"chart-label"},short),svg("rect",{x:220,y:y+2,width:388,height:16,rx:6,class:"chart-track"}),svg("rect",{x:220,y:y+2,width:388*count/max,height:16,rx:6,class:"chart-bar"}),svg("text",{x:624,y:y+15,class:"chart-value"},count));
   });
   graph.classList.add("chart-desktop");card.append(graph);
   const mobile=element("div","chart-mobile-list");
   for(const [name,count] of data){const row=element("div","chart-mobile-row"),line=element("div","chart-mobile-line");line.append(element("span","",name),element("strong","",count));const track=element("div","chart-mobile-track"),fill=element("div","chart-mobile-fill");fill.style.width=(count/max*100)+"%";track.append(fill);row.append(line,track);mobile.append(row)}
   card.append(mobile);table(card,["Bereich","Titel"],data.map(row=>[row[0],row[1]]));return card;
 }
 function timeline(title,subtitle,data){
   const card=panel(title,subtitle);
   if(!data.length){card.append(element("div","empty","Keine verlässlichen Publikationszeiten im Snapshot."));return card}
   const graph=svg("svg",{viewBox:"0 0 680 255",class:"chart-svg",role:"img","aria-label":title+" – Datum und RSS-Titelzählung"});
   graph.append(svg("line",{x1:33,x2:660,y1:210,y2:210,class:"chart-axis"}));
   const max=Math.max(1,...data.map(d=>d[1]));
   data.forEach(([date,count],i)=>{
     const x=45+i*610/data.length,w=Math.min(52,610/data.length-9),height=count/max*165;
     graph.append(svg("rect",{x,y:210-height,width:w,height,rx:5,class:"chart-bar alternate"}));
     graph.append(svg("text",{x:x+w/2,y:204-height,class:"chart-value centered"},count));
     graph.append(svg("text",{x:x+w/2,y:235,class:"chart-tick"},date.slice(5)));
   });
   graph.classList.add("chart-desktop");card.append(graph);
   const mobile=element("div","chart-mobile-list");
   for(const [date,count] of data){const row=element("div","chart-mobile-row"),line=element("div","chart-mobile-line");line.append(element("span","",date),element("strong","",count));const track=element("div","chart-mobile-track"),fill=element("div","chart-mobile-fill alternate");fill.style.width=(count/max*100)+"%";track.append(fill);row.append(line,track);mobile.append(row)}
   card.append(mobile);table(card,["Veröffentlichungstag (UTC)","RSS-Titel"],data);return card;
 }
 function metricStrip(data){
   const m=metrics(data),grid=element("div","insights-grid");
   const cells=[["Titel",m.total],["Quellen",m.publishers],["Primärquellen",m.official],["Wahl-Stichwörter",m.elections]];
   for(const [label,value] of cells){
     const c=element("div","insight");
     c.append(element("span","insight-label",label),element("strong","insight-num",value));grid.append(c);
   }
   return grid;
 }
 function render(items,opts={}){
   const list=Array.isArray(items)?items.filter(a=>!a.stale):[];
   const mode=opts.mode==="elections"?"elections":"news";
   const chosen=mode==="elections"?electionMatches(list):list;
   const root=element("section","insights-section");
   root.append(metricStrip(list));
   const header=element("div","insight-disclaimer",mode==="elections"
     ?"Wahlradar: rein textbasierte Stichworttreffer. Keine amtlichen Wahldaten, Hochrechnungen, Prognosen oder Umfragen."
     :"Die Diagramme zählen ausgewählte Feed-Titel, nicht Ereignisse, Wählermeinungen, Parteistärken oder Beliebtheit. Mehrfachzuordnung zu Themen ist möglich.");
   root.append(header);
   const cards=element("div","chart-grid");
   if(mode==="news"){
     cards.append(
       horizontal("Themen im Nachrichtenstrom","Mehrfach-Zählung nach sichtbaren Wörtern in Überschriften",topicCounts(chosen).map(x=>[x.name,x.count]),"Keine Stichworttreffer in den aktuellen Überschriften."),
       timeline("Zeitlicher Verlauf","Veröffentlichte Titel nach UTC-Kalendertag (nicht Ereignisdatum)",days(chosen)),
       horizontal("Quellenabdeckung","Titel je Publisher – ohne Wertung oder Medien-Ranking",sourceCounts(chosen),"Keine Quellen mit Daten.")
     );
   }else{
     cards.append(
       timeline("Wahl-Nachrichten im Zeitverlauf","Nur Titel mit Wahlstichwort; keine amtlichen Auszählungsdaten",days(chosen)),
       horizontal("Quellen im Wahlradar","Anzahl Wahl-Schlagworttreffer nach Quelle",sourceCounts(chosen),"Keine Wahl-Schlagworttreffer vorhanden.")
     );
   }
   root.append(cards);return root;
 }
 window.PoliticsCharts=Object.freeze({render,sourceCounts,days,metrics,topicCounts,matchedTopics,electionMatches});
})();


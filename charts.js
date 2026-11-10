"use strict";
/* Charts show counts of RSS metadata, never election values or opinion polls. */
(function(){
 const SVG="http://www.w3.org/2000/svg";
 function svg(tag,attrs={},txt){const e=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt!==undefined)e.textContent=String(txt);return e}
 function div(cls,txt){const e=document.createElement("div");e.className=cls;if(txt!==undefined)e.textContent=String(txt);return e}
 function sourceCounts(articles){const m=new Map();for(const a of articles)m.set(a.source_name,(m.get(a.source_name)||0)+1);return [...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"de")).slice(0,7)}
 function days(articles){const m=new Map();for(const a of articles){const d=new Date(a.published_at);if(!a.published_at||Number.isNaN(d.getTime()))continue;const key=d.toISOString().slice(0,10);m.set(key,(m.get(key)||0)+1)}return [...m].sort((a,b)=>a[0].localeCompare(b[0])).slice(-8)}
 function panel(title,desc){const c=div("chart-card");c.append(div("chart-title",title),div("chart-subtitle",desc));return c}
 function sources(items){const out=panel("Quellen-Mix","Erfasste Feed-Titel nach Publisher · keine politischen Wertungen");const values=sourceCounts(items);
   if(!values.length){out.append(div("empty","Keine passenden Daten zum Darstellen."));return out}
   const box=svg("svg",{viewBox:"0 0 680 "+(values.length*38+24),role:"img","aria-label":"Balkendiagramm der News-Einträge nach Quelle",class:"chart-svg"});
   const max=Math.max(...values.map(v=>v[1]),1);
   values.forEach(([name,value],i)=>{const y=10+i*38;box.append(svg("text",{x:0,y:y+14,class:"chart-label"},name.length>28?name.slice(0,27)+"…":name));box.append(svg("rect",{x:220,y:y+2,width:390,height:15,rx:7,class:"chart-track"}));box.append(svg("rect",{x:220,y:y+2,width:390*value/max,height:15,rx:7,class:"chart-bar"}));box.append(svg("text",{x:624,y:y+14,class:"chart-value"},value))});
   out.append(box);
   const details=document.createElement("details");details.className="chart-data-list";const summary=document.createElement("summary");summary.textContent="Werte als Tabelle";details.append(summary);
   const table=document.createElement("table");table.className="data-table";const head=document.createElement("thead");head.innerHTML="<tr><th>Quelle</th><th>Titel</th></tr>";table.append(head);
   const body=document.createElement("tbody");for(const [name,v] of values){const tr=document.createElement("tr");for(const val of [name,String(v)]){const td=document.createElement("td");td.textContent=val;tr.append(td)}body.append(tr)}table.append(body);details.append(table);out.append(details);return out
 }
 function timeline(items){const out=panel("Veröffentlichungsverlauf","Datierte Titel aus dem aktuellen RSS-Snapshot · keine Wahlprognose");const values=days(items);
   if(!values.length){out.append(div("empty","Kein verwertbares Publikationsdatum vorhanden."));return out}
   const box=svg("svg",{viewBox:"0 0 680 260",role:"img","aria-label":"Säulendiagramm datierter Meldungen",class:"chart-svg"}),max=Math.max(1,...values.map(v=>v[1]));box.append(svg("line",{x1:34,y1:220,x2:664,y2:220,class:"chart-axis"}));
   values.forEach(([key,val],i)=>{const x=42+i*620/values.length,w=Math.min(52,620/values.length-12),h=175*val/max;box.append(svg("rect",{x,y:220-h,width:w,height:h,rx:5,class:"chart-bar alternate"}));box.append(svg("text",{x:x+w/2,y:220-h-8,class:"chart-value centered"},val));box.append(svg("text",{x:x+w/2,y:240,class:"chart-tick"},key.slice(5)))});out.append(box);
   out.append(div("chart-subtitle","Abhängig von Feed-Zeiträumen und Abruflimits; keine tatsächliche Ereignishäufigkeit."));return out}
 function render(items){const grid=div("chart-grid");grid.append(sources(items),timeline(items));return grid}
 window.PoliticsCharts=Object.freeze({render,sourceCounts,days});
})();

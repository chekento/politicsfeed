"use strict";
(function(){
 const SVG="http://www.w3.org/2000/svg",cache=new Map();
 function el(tag,attrs={},text){const x=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(text!==undefined)x.textContent=text;return x}
 function div(cls,s){const e=document.createElement("div");e.className=cls;if(s)e.textContent=s;return e}
 function proj(lon,lat,de){return de?[(lon-5.2)*73,(55.7-lat)*90]:[(lon+180)*1000/360,(89-lat)*520/180]}
 function path(g,de){if(!g)return "";const polygons=g.type==="Polygon"?[g.coordinates]:g.coordinates;const parts=[];
   for(const poly of polygons)for(const ring of poly){let d="",lastX=null;for(const coord of ring){
      const [x,y]=proj(Number(coord[0]),Number(coord[1]),de);
      if(!Number.isFinite(x)||!Number.isFinite(y))continue;
      const jump=lastX!==null&&Math.abs(x-lastX)>(de?450:350);
      d+=(d===""||jump?"M":"L")+x.toFixed(1)+" "+y.toFixed(1)+" ";lastX=x;
   }if(d)parts.push(d+"Z")}return parts.join(" ")}
 function grid(svg,de){if(de)return;const g=el("g",{class:"geo-grid"});
   for(let lon=-150;lon<=150;lon+=30)g.append(el("line",{x1:proj(lon,-80,false)[0],x2:proj(lon,80,false)[0],y1:25,y2:495}));
   for(let lat=-60;lat<=60;lat+=30)g.append(el("line",{x1:0,x2:1000,y1:proj(0,lat,false)[1],y2:proj(0,lat,false)[1]}));svg.append(g)}
 async function getData(de){const key=de?"de":"world";if(cache.has(key))return cache.get(key);
   const request=fetch(de?"data/geo/germany-states.geojson":"data/geo/world-110m.geojson").then(r=>{if(!r.ok)throw Error("GeoJSON HTTP "+r.status);return r.json()}).then(j=>{if(!Array.isArray(j.features))throw Error("GeoJSON invalid");return j}).catch(e=>{cache.delete(key);throw e});cache.set(key,request);return request}
 function link(label,url){const a=document.createElement("a");a.textContent=label;a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a}
 async function mount(host,opts){
   const de=opts.mode==="germany",election=de&&opts.dataKind==="election";host.classList.add("geo-card");host.replaceChildren();
   const header=div("geo-card-header"),status=div("geo-info","Karte wird geladen …");
   header.append(div("geo-heading",opts.heading||(de?"Deutschland · Bundesländer":"Interaktive Weltkarte")),status);host.append(header);
   const scroller=div("geo-scroller");scroller.setAttribute("role","region");scroller.setAttribute("aria-label",de?"Deutschlandkarte":"Weltkarte");host.append(scroller);
   const footer=div("geo-footer");
   footer.append(link("Natural Earth · Public Domain ↗","https://www.naturalearthdata.com/about/terms-of-use/"));
   footer.append(div("geo-note",opts.note||(de?"Titel-Ortsnennungen in regionalen Schlagzeilen; keine tatsächlichen Ereignisorte, keine Wahlwerte.":"177 generalisierte Länder-/Gebietspolygone; Grenzdarstellungen können umstritten sein. Keine Wahldaten.")));
   if(de&&!election){
     const legend=div("geo-mention-legend");
     for(const [key,label] of [["none","0"],["low","1–3"],["mid","4–9"],["high","10+"]]){
       const element=div("legend-item"),swatch=div("legend-swatch "+key);
       element.append(swatch,div("",label));legend.append(element);
     }
     header.append(legend);
   }
   host.append(footer);
   try{
     const geo=await getData(de);if(!host.isConnected)return;
     const svg=el("svg",{viewBox:de?"0 0 750 790":"0 0 1000 520",role:"img","aria-label":de?"Interaktive Karte der Bundesländer":"Interaktive politische Weltkarte",preserveAspectRatio:"xMidYMid meet",class:"geo-map"});
     svg.append(el("desc",{},"Die fokussierbaren Flächen lassen sich mit Enter auswählen. Alternativ steht die Textauswahl bereit."));
     grid(svg,de);
     let count=0;
     for(const feature of geo.features){const props=feature.properties||{},code=de?props.iso_3166_2:props.iso_a2,name=props.name||code||"Gebiet";const d=path(feature.geometry,de);if(!d)continue;
       const valid=de?Boolean(code):opts.codes.includes(code);
       const selected=opts.selected===(de?name:code);
       const n=de?Math.max(0,Math.floor(Number(opts.mentionCounts?.[code]||0))):0;
       const intensity=de&&!election?(n>=10?" high":n>=4?" mid":n>0?" low":" none"):"";
       const mapLabel=election?name+" · "+(opts.values?.[code]?.label||"keine Ergebnisdaten"):de?name+" · "+n+" Titel nennen diesen Ortsnamen (kein Ereignisort)":name;
       const p=el("path",{d,class:"geo-region"+intensity+(selected?" selected":"")+(valid?" interactive":""),"data-id":code||"", "aria-label":mapLabel,"fill-rule":"evenodd"});p.append(el("title",{},mapLabel));
       if(election){p.classList.add("election-region");const color=opts.values?.[code]?.color;if(/^#[a-fA-F0-9]{6}$/.test(color||""))p.style.fill=color;}
       if(valid){p.setAttribute("tabindex","0");p.setAttribute("role","button");
         p.addEventListener("click",()=>opts.onSelect?.(de?name:code));
         p.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();opts.onSelect?.(de?name:code)}});
         p.addEventListener("focus",()=>{status.textContent=mapLabel+" · Enter drücken"});
         p.addEventListener("mouseenter",()=>{status.textContent=mapLabel});count++}
       svg.append(p);
     }
     // Do not mark Ahrensburg (or any other city) as a default "current location".
     // A future municipal geometry layer must resolve consented user locations to verified coordinates.
     scroller.append(svg);status.textContent=String(count)+(de?" Bundesländer":" Länder-/Gebietsflächen")+" auswählbar";
   }catch(err){status.textContent="Karte nicht verfügbar";scroller.append(div("empty","Lokale GeoJSON-Datei konnte nicht geladen werden. Die Gebietslisten bleiben verfügbar."));console.warn("Map load:",err)}
 }
 window.PoliticsMaps=Object.freeze({mount});
})();


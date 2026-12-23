"use strict";
(function(){
 const SVG="http://www.w3.org/2000/svg",cache=new Map(),latestMount=new WeakMap();
 function el(tag,attrs={},text){const x=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(text!==undefined)x.textContent=text;return x}
 function div(cls,s){const e=document.createElement("div");e.className=cls;if(s)e.textContent=s;return e}
 function proj(lon,lat,de){return de?[(lon-5.2)*73,(55.7-lat)*90]:[(lon+180)*1000/360,(89-lat)*520/180]}
 function path(g,de,project=proj,precision=1){if(!g)return "";const polygons=g.type==="Polygon"?[g.coordinates]:g.coordinates;const parts=[];
   for(const poly of polygons)for(const ring of poly){let d="",lastX=null;for(const coord of ring){
      const [x,y]=project(Number(coord[0]),Number(coord[1]),de);
      if(!Number.isFinite(x)||!Number.isFinite(y))continue;
      const jump=lastX!==null&&Math.abs(x-lastX)>(de?450:350);
      d+=(d===""||jump?"M":"L")+x.toFixed(precision)+" "+y.toFixed(precision)+" ";lastX=x;
   }if(d)parts.push(d+"Z")}return parts.join(" ")}
 function europe(lon,lat){return [500+(lon-12)*2,(89-lat)*520/180]}
 function grid(svg,de,project=proj){if(de)return;const g=el("g",{class:"geo-grid"});
   for(let lon=-150;lon<=150;lon+=project===europe?10:30)g.append(el("line",{x1:project(lon,-80,false)[0],x2:project(lon,80,false)[0],y1:25,y2:495}));
   for(let lat=-60;lat<=60;lat+=project===europe?10:30)g.append(el("line",{x1:0,x2:1000,y1:project(0,lat,false)[1],y2:project(0,lat,false)[1]}));svg.append(g)}
 function collection(file){
   if(cache.has(file))return cache.get(file);
   const request=fetch(file).then(response=>{
     if(!response.ok)throw Error("GeoJSON HTTP "+response.status);
     return response.json();
   }).then(data=>{
     if(!Array.isArray(data.features))throw Error("Invalid GeoJSON collection");
     return data;
   }).catch(error=>{cache.delete(file);throw error});
   cache.set(file,request);
   return request;
 }
 async function worldData(){
   const [base,detail]=await Promise.all([
     collection("data/geo/world-110m.geojson"),
     collection("data/geo/world-details.geojson").catch(()=>null)
   ]);
   // More detailed outlines win local point-in-polygon lookups at enclaves.
   return {type:"FeatureCollection",detailMissing:!detail,features:[...(detail?.features||[]),...base.features]};
 }
 function link(label,url){const a=document.createElement("a");a.textContent=label;a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a}
 function navigation(svg,scroller,header,de,bounds,translate,focusBox,onFit,opts={}){
   const width=bounds?.width||(de?750:1000),height=bounds?.height||(de?790:520);
   const left=bounds?.x||0,top=bounds?.y||0;
   const t=(key,fallback)=>translate?translate(key):fallback;
   const scene=opts.scene,eu=!!scene?.eu,project=eu?europe:proj;
   const minimum=eu?2:1,ceiling=scene?80:8;
   let zoom=1,maxZoom=ceiling,x=0,y=0,dragging=false,gesture=null,frame=0;
   let annotate=null;
   function frameBox(box,padding){
     const [w,s,e,n]=box,[x0,y0]=project(w,n,false),[x1,y1]=project(e,s,false);
     const sw=svg.clientWidth||width,sh=svg.clientHeight||height;
     const fit=scene?Math.min(sw/Math.max(.001,x1-x0),sh/Math.max(.001,y1-y0))/Math.min(sw/width,sh/height)
       :Math.min(width/Math.max(.001,x1-x0),height/Math.max(.001,y1-y0));
     zoom=Math.min(24000,Math.max(minimum,padding*fit));maxZoom=Math.max(ceiling,zoom);
     x=(x0+x1-width/zoom)/2;y=(y0+y1-height/zoom)/2;
   }
   function home(){
     zoom=1;maxZoom=ceiling;x=y=0;
     if(eu)frameBox([-12,33.7,40,71.5],.87);
     draw();
   }
   const controls=div("geo-controls"),level=div("geo-zoom-level","100 %");
   controls.setAttribute("role","group");controls.setAttribute("aria-label",t("mapNav","Kartenausschnitt steuern"));
   function button(label,text,action){const b=document.createElement("button");b.type="button";b.className="geo-control";b.textContent=text;b.setAttribute("aria-label",label);b.addEventListener("click",action);controls.append(b);return b}
   function draw(){x=Math.max(0,Math.min(width-width/zoom,x));y=Math.max(0,Math.min(height-height/zoom,y));svg.setAttribute("viewBox",[left+x,top+y,width/zoom,height/zoom].join(" "));svg.classList.toggle("geo-detail-focus",zoom>8);scroller.classList.toggle("pf-zoomed",zoom>1);
     svg.classList.toggle("pf-hide-pins",zoom>1.85);level.textContent=zoom>100?new Intl.NumberFormat(document.documentElement.lang||"de").format(Math.round(zoom))+"×":Math.round(zoom*100)+" %";plus.disabled=zoom>=maxZoom;minus.disabled=zoom<=minimum;
     if(scene){scene.record({x,y,zoom,maxZoom});annotate?.()}
   }
   function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
   function scale(factor){const next=Math.min(maxZoom,Math.max(minimum,zoom*factor));x+=width/zoom/2-width/next/2;y+=height/zoom/2-height/next/2;zoom=next;draw()}
   const plus=button(t("mapZoomIn","Karte vergrößern"),"+",()=>scale(1.5));
   const minus=button(t("mapZoomOut","Karte verkleinern"),"−",()=>scale(1/1.5));
   button(t("mapReset","Kartenausschnitt zurücksetzen"),"↺",()=>{gesture=null;dragging=false;drag.setAttribute("aria-pressed","false");scroller.classList.remove("geo-drag-enabled");home()});
   const drag=button(t("mapPanEnable","Karte verschieben aktivieren"),t("mapPan","Verschieben"),()=>{dragging=!dragging;drag.setAttribute("aria-pressed",String(dragging));scroller.classList.toggle("geo-drag-enabled",dragging)});drag.setAttribute("aria-pressed","false");
   let fitCountry;
   if(focusBox){
     const fitLabel=t("mapCountryFit","Größte Landesfläche zeigen");
     fitCountry=()=>{
       frameBox(focusBox,eu ? .64 : .72);
       draw();
       onFit?.();
     };
     button(fitLabel,fitLabel,fitCountry);
   }
   level.setAttribute("aria-live","polite");controls.append(level);header.append(controls);
   scroller.tabIndex=0;scroller.setAttribute("aria-description",t("mapNavHelp","Plus und Minus zoomen. Pfeiltasten verschieben bei Vergrößerung. Escape setzt zurück. Verschieben aktiviert das Ziehen auf Touchscreens."));
   scroller.addEventListener("keydown",event=>{if(event.target!==scroller)return;const steps={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(event.key==='+'||event.key==='='){event.preventDefault();scale(1.5)}else if(event.key==='-'){event.preventDefault();scale(1/1.5)}else if(event.key==='Escape'&&!host.closest('dialog.atlas-full')){event.preventDefault();controls.children[2].click()}else if(steps[event.key]&&zoom>1){event.preventDefault();const [dx,dy]=steps[event.key];x+=dx*width/zoom*.15;y+=dy*height/zoom*.15;draw()}});
   const host=header.parentElement;
   const isAtlas=host.closest(".atlas-workspace,.district-map,.atlas-state-panel");
   const osd=div("atlas-osd"),readout=div("atlas-probe");
   if(isAtlas){
     // Atlas maps pan directly at any zoom above 1. Keep the optional switch for embedded maps.
     drag.hidden=true;
     if(fitCountry){
       const fit=controls.children[4];fit.title=fit.getAttribute("aria-label");fit.textContent="◎";fit.classList.add("pf-fit");
     }
     osd.append(readout);scroller.append(osd);
     const update=shape=>{
       const name=shape?.getAttribute("aria-label")||"";
       if(readout.textContent!==name)readout.textContent=name;
       osd.hidden=!name;
     };
     update(svg.querySelector("path.selected"));
     // Keep the selected readout at the window edge and below the floating header.
     let hover=null;
     const probe=e=>{
       if(e.pointerType!=="mouse"||gesture)return;
       const r=scroller.getBoundingClientRect();
       const inside=e.clientX>r.left+12&&e.clientX<r.right-12&&e.clientY>r.top+44&&e.clientY<r.bottom-12;
       const shape=inside&&e.target.matches("path.interactive")?e.target:null;
       if(shape===hover)return;
       hover=shape;update(shape||svg.querySelector("path.selected"));
     };
     scroller.addEventListener("pointermove",probe);
     scroller.addEventListener("pointerleave",()=>{hover=null;update(svg.querySelector("path.selected"))});
     scroller.addEventListener("focusin",e=>{if(e.target.matches("path.interactive"))update(e.target)});
     host.addEventListener("atlasmetric",()=>update(svg.querySelector("path.selected")));
     const full=button(window.DeskUI?.t("full")||"Karte im Vollbild öffnen","",()=>{
       if(host.closest("dialog.atlas-full")){host.closest("dialog.atlas-full").close();return}
       const dialog=document.createElement("dialog"),anchor=document.createComment("map");
       dialog.className="atlas-full";dialog.setAttribute("aria-label",scroller.getAttribute("aria-label"));
       host.before(anchor);anchor.after(dialog);dialog.append(host);
       full.setAttribute("aria-label",window.DeskUI?.t("exitFull")||"Vollbild schließen");
       full.classList.add("is-close");full.title=full.getAttribute("aria-label");
       dialog.addEventListener("close",()=>{
         if(anchor.isConnected)anchor.replaceWith(host);
         full.classList.remove("is-close");full.setAttribute("aria-label",window.DeskUI?.t("full")||"Karte im Vollbild öffnen");
         full.title=full.getAttribute("aria-label");dialog.remove();if(full.isConnected)full.focus({preventScroll:true});
       },{once:true});
       dialog.showModal();
       if(zoom===1&&fitCountry)fitCountry();
       scroller.focus({preventScroll:true});
     });
     full.classList.add("atlas-max");full.title=window.DeskUI?.t("full")||"Vollbild";
     full.append(div("atlas-max-symbol"));
     if(scene){
       const overlay=div("ea-labels");scroller.append(overlay);
       const labels=button(EuroAtlas.tr("labels"),"Aa",()=>{
         overlay.hidden=!overlay.hidden;labels.setAttribute("aria-pressed",String(!overlay.hidden));annotate();
       });
       labels.classList.add("ea-toggle-labels");labels.setAttribute("aria-pressed","true");labels.title=labels.getAttribute("aria-label");
       const note=button(EuroAtlas.tr("key"),"i",()=>scene.legend());note.classList.add("ea-open-key");
       for(const item of controls.children)if(item.getAttribute("aria-label"))item.title=item.getAttribute("aria-label");
       const anchors=eu?EuroAtlas.places:{US:[-101,38],CA:[-108,61],DE:[11,50],GB:[-4,56],AU:[133,-25]};
       const entries=Object.entries(anchors).sort(([a],[b])=>Number(b===opts.selected)-Number(a===opts.selected));
       const markers=entries.map(([code,pos])=>{
         const value=opts.coverage.counts.get(code)||0,[px,py]=project(...pos);
         const marker=document.createElement("button");marker.type="button";marker.className="ea-pin"+(eu?" ea-eupin":" pf-pin");
         marker.dataset.code=code;marker.setAttribute("aria-label",opts.nameCountry(code)+" · "+value+" · "+opts.coverage.label);
         marker.title=marker.getAttribute("aria-label");marker.classList.toggle("ea-current",code===opts.selected);
         const key=document.createElement("b");key.textContent=code;
         marker.append(key,document.createTextNode(String(value)));
         marker.addEventListener("click",()=>opts.onSelect(code));overlay.append(marker);
         return {code,px,py,marker,w:31+String(value).length*7};
       });
       annotate=()=>{
         if(!host.isConnected||overlay.hidden)return;
         const matrix=svg.getScreenCTM();if(!matrix)return;
         const rect=scroller.getBoundingClientRect();
         const points=markers.map(m=>({...m,x:m.px*matrix.a+matrix.e-rect.left,y:m.py*matrix.d+matrix.f-rect.top}));
         const display=EuroAtlas.labels(points,rect.width,rect.height),ids=new Set(display.map(m=>m.code));
         for(const m of markers)m.marker.hidden=!ids.has(m.code);
         for(const {marker,x,y,dx,dy,w} of display){
           marker.style.cssText="left:"+x+"px;top:"+y+"px;width:"+w+"px;--len:"+Math.hypot(dx,dy)+"px;--gap:"+Math.min(dx?w/2:Infinity,dy?13*Math.hypot(dx,dy)/Math.abs(dy):Infinity,Math.hypot(dx,dy))+"px;--angle:"+Math.atan2(-dy,-dx)+"rad";
         }
       };
       if(typeof ResizeObserver==="function"){
         const observer=new ResizeObserver(()=>{if(!host.isConnected||!svg.isConnected){observer.disconnect();return}annotate()});
         observer.observe(scroller);
       }
       scroller.addEventListener("dblclick",e=>{if(e.target===svg||e.target===scroller)scaleAt(1.7,e.clientX,e.clientY)});
     }
   }
   function scaleAt(factor,cx,cy,origin){
     const matrix=svg.getScreenCTM();if(!matrix)return;
     const point=new DOMPoint(cx,cy).matrixTransform(matrix.inverse());
     const next=Math.min(maxZoom,Math.max(minimum,zoom*factor)),target=origin||point;
     x=target.x-left-(point.x-left-x)*zoom/next;
     y=target.y-top-(point.y-top-y)*zoom/next;
     zoom=next;draw();
   }
   scroller.addEventListener("wheel",e=>{
     if(!e.ctrlKey&&!host.closest("dialog.atlas-full"))return;
     e.preventDefault();scaleAt(e.deltaY<0?1.22:1/1.22,e.clientX,e.clientY);
   },{passive:false});
   let pinch=null,suppressClick=false;
   const points=new Map();
   function pair(){
     const [a,b]=points.values();
     return {cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
   }
   scroller.addEventListener("pointerdown",e=>{
     if(e.pointerType!=="touch")return;
     points.set(e.pointerId,{x:e.clientX,y:e.clientY});
     if(points.size!==2)return;
     const info=pair(),matrix=svg.getScreenCTM();if(!matrix)return;
     gesture=null;pinch={...info,zoom,anchor:new DOMPoint(info.cx,info.cy).matrixTransform(matrix.inverse())};
     for(const id of points.keys())scroller.setPointerCapture(id);
   });
   scroller.addEventListener("pointermove",e=>{
     if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
     if(!pinch||points.size!==2)return;
     const {cx,cy,d}=pair();scaleAt(pinch.zoom*d/pinch.d/zoom,cx,cy,pinch.anchor);suppressClick=true;
   });
   for(const name of ["pointerup","pointercancel","lostpointercapture"])scroller.addEventListener(name,e=>{
     if(name==="lostpointercapture"&&e.target!==scroller)return;
     points.delete(e.pointerId);
     if(pinch&&points.size<2){pinch=null;suppressClick=true;}
   });
   scroller.addEventListener("pointerdown",event=>{suppressClick=false;if(pinch||(!dragging&&!isAtlas&&!host.closest("dialog.atlas-full"))||zoom<=1||event.button!==0)return;if(gesture)return;const matrix=svg.getScreenCTM();if(!matrix)return;gesture={id:event.pointerId,clientX:event.clientX,clientY:event.clientY,x,y,matrix:matrix.inverse(),moved:false}});
   scroller.addEventListener("pointermove",event=>{if(!gesture||gesture.id!==event.pointerId)return;const distance=Math.hypot(event.clientX-gesture.clientX,event.clientY-gesture.clientY);if(distance<6&&!gesture.moved)return;if(!gesture.moved)scroller.setPointerCapture(event.pointerId);gesture.moved=true;const start=new DOMPoint(gesture.clientX,gesture.clientY).matrixTransform(gesture.matrix),now=new DOMPoint(event.clientX,event.clientY).matrixTransform(gesture.matrix);x=gesture.x+start.x-now.x;y=gesture.y+start.y-now.y;schedule()});
   function end(event){if(!gesture||event.pointerId!==gesture.id)return;suppressClick=gesture.moved;gesture=null;if(scroller.hasPointerCapture(event.pointerId))scroller.releasePointerCapture(event.pointerId);}
   scroller.addEventListener("lostpointercapture",event=>{if(event.target===scroller)end(event)});
   scroller.addEventListener("pointerup",end);scroller.addEventListener("pointercancel",end);
   scroller.addEventListener("click",event=>{if(suppressClick){event.stopPropagation();event.preventDefault();suppressClick=false}},true);
   if(scene?.camera){({x,y,zoom,maxZoom}=scene.camera);draw()}else home();
 }
 async function mount(host,opts){
   const de=opts.mode==="germany",election=de&&opts.dataKind==="election";host.classList.add("geo-card");host.replaceChildren();
   const request={};latestMount.set(host,request);
   function offerRetry(key,german) {
     if(!opts.allowCountryFit)return;
     const notice=div("geo-recovery"),note=div("geo-note",opts.t?opts.t(key):german);
     note.setAttribute("role","status");
     const retry=document.createElement("button");
     retry.className="geo-control geo-retry";retry.type="button";
     retry.textContent=opts.t?opts.t("atlasRetry"):"Karte erneut laden";
     retry.addEventListener("click",async()=>{
       await mount(host,opts);
       if(host.isConnected&&document.activeElement===document.body){
         host.querySelector(".geo-retry,.geo-scroller")?.focus({preventScroll:true});
       }
     });
     notice.append(note,retry);header.append(notice);
   }
   const coverage=opts.coverage,peak=coverage?Math.max(1,...coverage.counts.values()):1;
   const header=div("geo-card-header"),status=div("geo-info","Karte wird geladen …");
   header.append(div("geo-heading",opts.heading||(de?"Deutschland · Bundesländer":window.DeskUI?.t("world")||"Interaktive Weltkarte")),status);host.append(header);
   const scroller=div("geo-scroller");scroller.setAttribute("role","region");scroller.setAttribute("aria-label",de?"Deutschlandkarte":"Weltkarte");host.append(scroller);
   const footer=div("geo-footer");
   footer.append(link("Natural Earth · Public Domain ↗","https://www.naturalearthdata.com/about/terms-of-use/"));
   if(!de)footer.append(link("Vatikan · geoBoundaries / Wikimedia Commons ↗","https://www.geoboundaries.org/api/current/gbOpen/VAT/ADM0/"));
   footer.append(div("geo-note",opts.note||(de?"Titel-Ortsnennungen in regionalen Schlagzeilen; keine tatsächlichen Ereignisorte, keine Wahlwerte.":"Generalisierte Länder- und Gebietsflächen. Grenzen und Küsten sind maßstabsabhängig.")));
   if(de&&!election){
     const legend=div("geo-mention-legend");
     for(const [key,label] of [["none","0"],["low","1–3"],["mid","4–9"],["high","10+"]]){
       const element=div("legend-item"),swatch=div("legend-swatch "+key);
       element.append(swatch,div("",label));legend.append(element);
     }
     header.append(legend);
   }
   if(coverage){
     const legend=div("coverage-map-legend");
     legend.append(div("",""+coverage.label));
     const scale=div("coverage-map-scale");
     for(const [name,label] of [["none",window.DeskUI?.t("nothing")||"Kein Eintrag"],["low",window.DeskUI?.t("fewer")||"Weniger"],["high",window.DeskUI?.t("more")||"Mehr"]]){const item=div("legend-item");item.append(div("legend-swatch "+name),div("",label));scale.append(item)}
     legend.append(scale);host.append(legend);
   }
   host.append(footer);
   try{
     const geo=de?await collection("data/geo/germany-states.geojson"):(opts.worldGeometry||await worldData());if(!host.isConnected||latestMount.get(host)!==request)return;
     const svg=el("svg",{viewBox:de?"0 0 750 790":"0 0 1000 520",role:"group","aria-label":de?"Interaktive Karte der Bundesländer":"Interaktive politische Weltkarte",preserveAspectRatio:"xMidYMid meet",class:"geo-map"});
     svg.append(el("desc",{},"Die fokussierbaren Flächen lassen sich mit Enter auswählen. Alternativ steht die Textauswahl bereit."));
     const project=opts.scene?.eu?europe:proj;grid(svg,de,project);
     let count=0,focusBox=null,selectedLabel="";
     const details=document.createDocumentFragment();
     for(const feature of geo.features){const props=feature.properties||{},code=de?props.iso_3166_2:props.iso_a2,name=(!de && opts.nameCountry && opts.codes.includes(code) && opts.nameCountry(code))||props.name||code||"Gebiet";const d=path(feature.geometry,de,project,props.detail_scale?5:opts.scene?3:1);if(!d)continue;
       const valid=de?Boolean(code):opts.codes.includes(code);
       const selected=opts.selected===(de?name:code);
       if(selected && opts.allowCountryFit){focusBox=window.PoliticsOSM.bounds(feature);selectedLabel=name;}
       const n=de?Math.max(0,Math.floor(Number(opts.mentionCounts?.[code]||0))):0;
       const intensity=de&&!election?(n>=10?" high":n>=4?" mid":n>0?" low":" none"):"";
       const observed=coverage?.counts.get(code)||0;
       const mapLabel=election?name+" · "+(opts.values?.[code]?.label||"keine Ergebnisdaten"):de?name+" · "+n+" Titel nennen diesen Ortsnamen (kein Ereignisort)":coverage?name+" · "+observed+" · "+coverage.label:name;
       const p=el("path",{d,class:"geo-region"+intensity+(selected?" selected":"")+(valid?" interactive":""),"data-id":code||"", "aria-label":mapLabel,"fill-rule":"evenodd"});p.append(el("title",{},mapLabel));
       if(coverage){
         if(opts.scene?.eu&&!EuroAtlas.isMember(code))p.classList.add("ea-outside");
         const band=opts.scene?(observed>=50?"high":observed>=10?"mid":observed>0?"low":"none"):!observed?"none":observed/peak>=.5?"high":observed/peak>=.15?"mid":"low";
         p.dataset.coverageBand=band;p.dataset.coverageCount=String(observed);
       }
       if(election){p.classList.add("election-region");const color=opts.values?.[code]?.color;if(/^#[a-fA-F0-9]{6}$/.test(color||""))p.style.fill=color;}
       if(valid){p.setAttribute("tabindex","0");p.setAttribute("role","button");
         p.addEventListener("click",()=>opts.onSelect?.(de?name:code));
         p.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();opts.onSelect?.(de?name:code)}});
         if(!election&&!opts.allowCountryFit)p.addEventListener("focus",()=>{status.textContent=mapLabel+" · "+(window.DeskUI?.t("enter")||"Enter drücken")});
         if(!election&&!opts.allowCountryFit)p.addEventListener("pointerenter",ev=>{if(ev.pointerType==="mouse"&&!svg.classList.contains("geo-detail-focus"))status.textContent=mapLabel});count++}
       (props.detail_scale?details:svg).append(p);
     }
     // Do not mark Ahrensburg (or any other city) as a default "current location".
     // Only verified coordinates may place a consented user location on the map.
     // Keep the header on the selected country. The map probe follows hover or
     // keyboard focus independently and returns to the selection on exit.
     svg.append(details);
     if(coverage&&opts.allowCountryFit&&!opts.scene){
       // Coverage labels count the current layer. Geographic anchors are not event locations.
       const pins=el("g",{class:"pf-pins"});
       for(const [code,lon,lat,dx,dy] of [["US",-101,38,-55,40],["CA",-106,58,-67,-38],
          ["DE",10,51,60,21],["GB",-3,54,-58,-29],["AU",133,-25,0,45]]){
         const [x,y]=proj(lon,lat,false),value=coverage.counts.get(code)||0;
         const g=el("g",{class:"pf-pin",role:"button",tabindex:"0","aria-label":opts.nameCountry(code)+" · "+value+" · "+coverage.label,transform:"translate("+x+" "+y+")"});
         g.append(el("path",{d:"M0 0 L"+dx+" "+dy}),el("circle",{r:13,class:"ed-halo"}),el("circle",{r:7}),
           el("rect",{x:dx-54,y:dy-20,width:108,height:40,rx:14}),
           el("text",{x:dx,y:dy+8,"text-anchor":"middle"},code+" "+value));
         g.addEventListener("click",()=>opts.onSelect(code));
         g.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();opts.onSelect(code)}});
         pins.append(g);
       }
       svg.append(pins);
     }
     scroller.append(svg);
     navigation(svg,scroller,header,de,null,opts.t,focusBox,()=>{status.textContent=selectedLabel},opts);
     if(opts.autoFit&&focusBox)host.querySelector(".pf-fit")?.click();
     if(opts.scene){
       const scale=host.querySelector(".coverage-map-scale");scale.replaceChildren();
       for(const [name,label] of [["none","0"],["low","1–9"],["mid","10–49"],["high","50+"]]){
         const item=div("legend-item");item.append(div("legend-swatch "+name),div("",label));scale.append(item)
       }
     }
     status.textContent=selectedLabel||String(count)+" "+(de?"Bundesländer":window.DeskUI?.t("areaCount")||"Länder und Gebiete");
     if(geo.detailMissing)offerRetry("atlasDetailMissing","Die Übersicht ist verfügbar. Die Detailflächen für kleine Staaten und Inseln fehlen.");
   }catch(err){
     if(!host.isConnected||latestMount.get(host)!==request)return;
     status.textContent="Karte nicht verfügbar";
     if(opts.allowCountryFit)offerRetry("atlasBaseMissing","Die Karte konnte nicht geladen werden. Die Länderauswahl bleibt verfügbar.");
     else scroller.append(div("empty","Lokale GeoJSON-Datei konnte nicht geladen werden. Die Gebietslisten bleiben verfügbar."));
     console.warn("Map load:",err);
   }
 }
 const regionalPaths=new WeakMap();
 // Local equirectangular projection with a standard parallel of 51 degrees north.
 const districtProjection=(lon,lat)=>[(lon-5)*100*Math.cos(51*Math.PI/180),(56-lat)*100];
 function mountRegions(host,layer,{title,entries,selected,municipal=false},choose,t){
   const header=div("geo-card-header"),status=div("geo-info");
   header.append(div("geo-heading",title),status);
   const scroller=div("geo-scroller");
   scroller.setAttribute("role","region");
   scroller.setAttribute("aria-label",title);
   const svg=el("svg",{role:"group","aria-label":title,class:"geo-map",preserveAspectRatio:"xMidYMid meet"});
   const group=el("g");
   svg.append(el("desc",{},t(municipal?"municipalityKeys":"districtKeys")),group);
   scroller.append(svg);
   host.append(header,scroller);
   entries.sort((a,b)=>a.name.localeCompare(b.name,"de"));
   const active=selected||entries[0];
   let tabStop;
   for(const [index,node] of entries.entries()){
     const feature=layer.features.get(node.official_code);
     if(!regionalPaths.has(feature))regionalPaths.set(feature,path(feature.geometry,true,districtProjection,municipal?2:1));
     const label=node.name+" · "+node.official_code;
     const pressed=node===selected;
     const shape=el("path",{d:regionalPaths.get(feature),"fill-rule":"evenodd",
       class:"geo-region interactive"+(pressed?" selected":""),"data-id":node.official_code,
       role:"button","aria-label":label,"aria-pressed":pressed,tabindex:node===active?0:-1});
     shape.dataset.stateTone=(municipal?index:Number(node.official_code.slice(0,2)))%4;
     shape.append(el("title",{},label));
     shape.addEventListener("click",()=>choose(node));
     shape.addEventListener("focus",()=>{
       tabStop?.setAttribute("tabindex","-1");
       tabStop=shape;shape.setAttribute("tabindex","0");status.textContent=shape.getAttribute("aria-label");
     });
     shape.addEventListener("mouseenter",()=>{status.textContent=shape.getAttribute("aria-label")});
     shape.addEventListener("keydown",event=>{
       const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}[event.key];
       if(delta){
         event.preventDefault();
         group.children[(index+delta+entries.length)%entries.length].focus({preventScroll:true});
       }else if(event.key==="Enter"||event.key===" "){
         event.preventDefault();choose(node);
       }
     });
     group.append(shape);
     if(node===active)tabStop=shape;
   }
   const box=group.getBBox(),padding=Math.max(box.width,box.height)*.045;
   const bounds={x:box.x-padding,y:box.y-padding,width:box.width+2*padding,height:box.height+2*padding};
   navigation(svg,scroller,header,true,bounds,t);
   status.textContent=selected?selected.name+" · "+selected.official_code:t(municipal?"municipalityCount":"districtCount",{count:entries.length});
   const footer=div("geo-footer district-credit");
   const credit=div("district-credit-links");
   credit.append("© ",link("BKG","https://www.bkg.bund.de")," ("+layer.year+") · ",
     link("dl-de/by-2-0","https://www.govdata.de/dl-de/by-2-0")," · "+t("regionGeometryModified")+" · ",
     link(t("districtSources"),"https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf"));
   footer.append(div("geo-note",t(municipal?"municipalityEdition":"districtEdition",{date:layer.edition})),credit);
   host.append(footer);
   window.PoliticsDE?.mapData(host,[...group.children]);
 }
 function mountDistricts(host,layer,chain,choose,t){
   const state=chain.find(node=>node.level==="state"),district=chain.find(node=>node.level==="district");
   const entries=[...layer.districts.values()].filter(node=>!state||node.parent_id===state.id);
   mountRegions(host,layer,{title:state?t("districtState",{name:state.name}):t("districtTitle"),
     entries,selected:entries.find(node=>node.id===district?.id)},choose,t);
 }
 function mountMunicipalities(host,layer,nodes,district,selected,choose,t){
   const entries=nodes.filter(node=>layer.features.has(node.official_code));
   if(!entries.length){host.append(div("geo-note",t("municipalityUnavailable")));return;}
   mountRegions(host,layer,{title:t("municipalityDistrict",{name:district.name}),entries,
     selected:entries.find(node=>node.id===selected?.id),municipal:true},choose,t);
   if(entries.length<nodes.length)host.append(div("geo-note region-coverage-note",t("municipalityPartial",{count:nodes.length-entries.length})));
 }
 // The headline card illustrates publisher location, not the event. Reuse local geometry.
 const outlines=new Map();
 async function artwork(container,code){
   container.replaceChildren();container.dataset.place=code;
   if(!/^[A-Z]{2}$/.test(code))return;
   const data=await worldData().catch(()=>null);
   if(!data||!container.isConnected||container.dataset.place!==code)return;
   if(!outlines.has(code)){
     const feature=data.features.find(f=>f.properties.iso_a2===code),box=window.PoliticsOSM.bounds(feature);
     if(!box)return;
     const [w,s,e,n]=box,mid=(w+e)/2,lat=(n+s)/2,squash=Math.max(.31,Math.cos(lat*Math.PI/180));
     const k=Math.min(174/Math.max(.001,(e-w)*squash),90/Math.max(.001,n-s));
     const project=(x,y)=>[(x-mid)*k*squash+214,(lat-y)*k+55];
     const art=el("svg",{viewBox:"0 0 390 120",preserveAspectRatio:"xMidYMid slice",class:"ea-cover-map","aria-hidden":"true"});
     const grid=el("g",{class:"fr-locator-grid","aria-hidden":"true"});
     for(let i=0;i<390;i+=22)grid.append(el("line",{x1:i,x2:i,y1:0,y2:120}));
     for(let i=0;i<120;i+=22)grid.append(el("line",{x1:0,x2:390,y1:i,y2:i}));
     art.append(grid);
     // Only draw nearby neighbours. Bound complexity when zooming to small island states.
     for(const f of data.features){
       const g=f.geometry;if(!g||f===feature||f.properties.iso_a2===code)continue;
       const bounds=window.PoliticsOSM.bounds(f);if(!bounds)continue;
       if(bounds[0]>mid+215/(k*squash)||bounds[2]<mid-215/(k*squash)||bounds[1]>lat+64/k||bounds[3]<lat-64/k)continue;
       art.append(el("path",{d:path(g,false,project,2),"fill-rule":"evenodd"}));
     }
     art.append(el("path",{d:path(feature.geometry,false,project,2),class:"ea-highlight","fill-rule":"evenodd"}));
     if(outlines.size>=16)outlines.delete(outlines.keys().next().value);
     outlines.set(code,art);
   }
   container.append(outlines.get(code).cloneNode(true));
 }
 window.PoliticsMaps=Object.freeze({artwork,mount,mountDistricts,mountMunicipalities,worldData});
})();


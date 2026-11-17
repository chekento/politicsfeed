"use strict";
/* Viewport-only OSM raster layer. No location lookup, prefetch or offline tile archive. */
(function(){
 const TILE=256,MAX_LAT=85.05112878;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function project(lon,lat,zoom){const n=TILE*2**zoom,s=Math.sin(clamp(lat,-MAX_LAT,MAX_LAT)*Math.PI/180);return [(lon+180)/360*n,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]}
 function unproject(x,y,zoom){const n=TILE*2**zoom;return [x/n*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI]}
 function tiles(x,y,z,width,height){
  const n=2**z,out=[],left=x-width/2,top=y-height/2;
  for(let ty=Math.floor(top/TILE);ty<Math.ceil((top+height)/TILE);ty++)for(let tx=Math.floor(left/TILE);tx<Math.ceil((left+width)/TILE);tx++){
   if(ty<0||ty>=n)continue;
   const wrapped=((tx%n)+n)%n;out.push({key:`${z}/${tx}/${ty}`,url:`https://tile.openstreetmap.org/${z}/${wrapped}/${ty}.png`,left:tx*TILE-left,top:ty*TILE-top});
  }return out;
 }
 function bounds(feature){
  const g=feature?.geometry;if(!g||!["Polygon","MultiPolygon"].includes(g.type))return null;
  const polygons=g.type==="Polygon"?[g.coordinates]:g.coordinates;
  // Largest exterior avoids overseas islands moving the national initial viewport.
  let best=null,area=0;
  for(const polygon of polygons){const ring=polygon[0]||[];let a=0;for(let i=0;i<ring.length-1;i++)a+=ring[i][0]*ring[i+1][1]-ring[i+1][0]*ring[i][1];
   if(Math.abs(a)>area){area=Math.abs(a);best=ring}}
  if(!best?.length)return null;
  const xs=best.map(p=>p[0]),ys=best.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
 }
 function fit(box,width,height){
  if(!box)return {lon:0,lat:20,zoom:2};
  const a=project(box[0],box[3],0),b=project(box[2],box[1],0);
  const zoom=clamp(Math.floor(Math.log2(Math.min(Math.max(100,width-48)/Math.max(1,Math.abs(b[0]-a[0])),Math.max(100,height-48)/Math.max(1,Math.abs(b[1]-a[1]))))),2,12);
  const [lon,lat]=unproject((a[0]+b[0])/2,(a[1]+b[1])/2,0);return {lon,lat,zoom};
 }
 function mount(host,options={}){
  const t=(key,values)=>window.PoliticsTranslation.label(key,options.locale||"de",values);
  const make=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls||"";if(text)n.textContent=text;return n};
  const button=(text,fn)=>{const b=make("button","btn outline",text);b.type="button";b.addEventListener("click",fn);return b};
  const panel=make("section","panel osm-panel"),title=make("h2","",t("osmTitle")),note=make("p","note",t("osmPrivacy")),controls=make("div","osm-controls"),status=make("p","note osm-status");status.setAttribute("role","status");
  const stage=make("div","osm-stage"),layer=make("div","osm-tiles"),attribution=make("a","osm-attribution","© OpenStreetMap contributors");
  attribution.href="https://www.openstreetmap.org/copyright";attribution.target="_blank";attribution.rel="noopener noreferrer";
  stage.setAttribute("role","region");stage.setAttribute("aria-label",t("osmTitle"));stage.setAttribute("aria-description",t("osmKeys"));stage.tabIndex=0;stage.hidden=true;stage.append(layer,attribution);
  const placeholder=make("p","osm-placeholder",t("osmOff"));
  let active=false,z=2,x=0,y=0,drag=null,frame=0,observer=null,initial=null,loaded=0,failed=0;
  const images=new Map();
  function report(){const rows=[...images.values()];failed=rows.some(img=>img.dataset.state==="failed");loaded=rows.some(img=>img.dataset.state==="ok");status.textContent=failed?t("osmFailed"):loaded?t("osmReady",{zoom:z}):t("osmLoading")}
  function draw(){
   if(!active||!panel.isConnected)return;
   const w=Math.min(stage.clientWidth,1600),h=stage.clientHeight,n=TILE*2**z;x=((x%n)+n)%n;y=clamp(y,0,n);
   const current=tiles(x,y,z,w,h),wanted=new Set(current.map(tile=>tile.key));
   for(const [key,img] of images)if(!wanted.has(key)){img.remove();images.delete(key)}
   for(const tile of current){let img=images.get(tile.key);if(!img){img=make("img","osm-tile");img.alt="";img.width=TILE;img.height=TILE;img.draggable=false;img.decoding="async";img.dataset.state="loading";img.referrerPolicy="strict-origin-when-cross-origin";img.addEventListener("load",()=>{img.dataset.state="ok";if(active)report()});img.addEventListener("error",()=>{img.dataset.state="failed";if(active)report()});images.set(tile.key,img);layer.append(img);img.src=tile.url}img.style.transform=`translate(${tile.left}px,${tile.top}px)`;}
   plus.disabled=z>=18;minus.disabled=z<=2;external.href="https://www.openstreetmap.org/#map="+z+"/"+unproject(x,y,z)[1].toFixed(5)+"/"+unproject(x,y,z)[0].toFixed(5);report();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
  function zoom(delta){const next=clamp(z+delta,2,18);if(next===z)return;const factor=2**(next-z);x*=factor;y*=factor;z=next;loaded=0;failed=0;draw()}
  function reset(){const f=initial||fit(options.bounds,stage.clientWidth,stage.clientHeight);z=f.zoom;[x,y]=project(f.lon,f.lat,z);loaded=0;failed=0;draw()}
  function stop(){active=false;drag=null;observer?.disconnect();if(frame)cancelAnimationFrame(frame);frame=0;for(const img of images.values()){img.removeAttribute("src");img.remove()}images.clear();stage.hidden=true;placeholder.hidden=false;controls.hidden=true;status.textContent="";toggle.textContent=t("osmEnable");toggle.setAttribute("aria-expanded","false")}
  const toggle=button(t("osmEnable"),()=>{
   if(active){stop();return}active=true;stage.hidden=false;placeholder.hidden=true;controls.hidden=false;toggle.textContent=t("osmDisable");toggle.setAttribute("aria-expanded","true");initial=fit(options.bounds,stage.clientWidth,stage.clientHeight);reset();observer=new ResizeObserver(schedule);observer.observe(stage);
  });toggle.setAttribute("aria-expanded","false");
  const plus=button("+",()=>zoom(1)),minus=button("−",()=>zoom(-1));plus.setAttribute("aria-label",t("osmZoomIn"));minus.setAttribute("aria-label",t("osmZoomOut"));
  const resetButton=button(t("osmReset"),reset),external=make("a","btn outline",t("osmOpen"));external.target="_blank";external.rel="noopener noreferrer";
  controls.append(plus,minus,resetButton,external);controls.hidden=true;
  stage.addEventListener("keydown",e=>{if(e.target!==stage||!active)return;const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(arrows[e.key]){e.preventDefault();x+=arrows[e.key][0]*128;y+=arrows[e.key][1]*128;draw()}else if(["+","=","-","Escape"].includes(e.key)){e.preventDefault();if(e.key==="Escape")reset();else zoom(e.key==="-"?-1:1)}});
  stage.addEventListener("pointerdown",e=>{if(!active||e.button!==0||e.target.closest("a,button"))return;if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:x,startY:y};stage.setPointerCapture(e.pointerId)});
  stage.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;x=drag.startX+drag.x-e.clientX;y=drag.startY+drag.y-e.clientY;schedule()});
  function end(e){if(drag?.id===e.pointerId){drag=null;if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId)}}stage.addEventListener("pointerup",end);stage.addEventListener("pointercancel",end);
  panel.append(title,note,toggle,controls,placeholder,stage,status,make("p","note",t("osmScope")));host.append(panel);
  // Clean up observers/requests when navigation removes this panel.
  const removal=new MutationObserver(()=>{if(!panel.isConnected){stop();removal.disconnect()}});removal.observe(host.parentNode||host,{childList:true});
  return {stop};
 }
 const api=Object.freeze({project,unproject,tiles,bounds,fit,mount});if(typeof window!=="undefined")window.PoliticsOSM=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

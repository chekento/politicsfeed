"use strict";
(function(){
  const choices=["design","navigation","news","atlas","elections","parties","governments","local","speed","privacy"];
  function payload(rating,selected,feedback){
    const score=Number(rating);
    if(!Number.isInteger(score)||score<1||score>50)throw Error("rating");
    if(!Array.isArray(selected)||new Set(selected).size!==selected.length||selected.some(x=>!choices.includes(x)))throw Error("choices");
    if(typeof feedback!=="string"||Array.from(feedback).length>1500)throw Error("feedback");
    return {schema:1,rating_tenths:score,liked:selected,feedback:feedback.trim()};
  }
  function validateResults(d, choices) {
  const integer=x=>Number.isSafeInteger(x)&&x>=0;
  if(!d||d.schema!==1||!integer(d.count)||!Array.isArray(d.scores)||d.scores.length!==50||!d.scores.every(integer)||d.scores.reduce((a,b)=>a+b,0)!==d.count||!d.liked||Object.keys(d.liked).length!==choices.length||!choices.every(k=>integer(d.liked[k])&&d.liked[k]<=d.count)||typeof d.as_of!=="string"||!Number.isFinite(Date.parse(d.as_of)))throw Error("results");
  const average=d.count?d.scores.reduce((a,b,i)=>a+b*(i+1),0)/d.count/10:null;
  if(average===null?d.average!==null:typeof d.average!=="string"||!/^\d\.\d{2}$/.test(d.average)||Math.abs(Number(d.average)-average)>.005000001)throw Error("average");
  return {count:d.count,average:d.average,scores:d.scores.slice(),liked:Object.fromEntries(choices.map(k=>[k,d.liked[k]])),as_of:d.as_of};
}
  if(typeof module!=="undefined"&&module.exports){module.exports={payload,choices,validateResults};return;}
  const trigger=document.getElementById("pf-feedback-open"),dialog=document.getElementById("pf-feedback-dialog");
  if(!trigger||!dialog)return;
  const form=dialog.querySelector("form"),slider=form.elements.rating,output=document.getElementById("pf-feedback-value"),status=document.getElementById("pf-feedback-status"),submit=form.querySelector("[type=submit]"),copy=document.getElementById("pf-feedback-copy");
  const decrease=document.getElementById("pf-feedback-decrease"),increase=document.getElementById("pf-feedback-increase");
  const resultsTitle=document.getElementById("pf-feedback-results-title");
  function refresh(){
    const score=num(Number(slider.value)/10,1);
    output.textContent=score+" / 5,0";
    slider.setAttribute("aria-valuetext",score+" von 5");
    decrease.setAttribute("aria-disabled",String(slider.value===slider.min));
    increase.setAttribute("aria-disabled",String(slider.value===slider.max));
  }
  decrease.addEventListener("click",()=>{slider.stepDown();refresh();});
  increase.addEventListener("click",()=>{slider.stepUp();refresh();});
  slider.addEventListener("input",refresh);
  document.getElementById("pf-feedback-show-results").addEventListener("click",()=>resultsTitle.focus());
  let endpoint=null,busy=false,resultsBusy=false,resultsQueued=false;
  const android=location.origin==="https://appassets.androidplatform.net";
  const apiPath="/api/feedback";
  async function readConfig(path){
    try{
      const response=await fetch(path,{cache:"no-store",credentials:"omit",redirect:"error"});
      if(response.ok)return await response.json();
    }catch{}
    return null;
  }
  async function config(){
    if(android){
      const nativeConfig=await readConfig("feedback-endpoint.json");
      const origin=nativeConfig?.origin;
      try{
        if(typeof origin==="string"&&origin){
          const url=new URL(origin);
          if(url.protocol==="https:"&&url.origin===origin&&origin!==location.origin){
            connectFeedback(origin+apiPath);
            return;
          }
        }
      }catch{}
    }
    const webConfig=await readConfig("config/feedback.json");
    if(webConfig?.enabled!==true)return;
    if(!android&&webConfig.endpoint===apiPath&&location.protocol==="https:")connectFeedback(apiPath);
    try{
      if(typeof webConfig.hosted_url!=="string")return;
      const url=new URL(webConfig.hosted_url);
      if(url.protocol==="https:"&&!url.username&&!url.password&&!url.search&&!url.hash){
        const link=document.getElementById("pf-feedback-hosted");
        link.href=url.href;
        link.hidden=false;
      }
    }catch{}
  }

  const resultsStatus=document.getElementById("pf-feedback-results-status"),resultsContent=document.getElementById("pf-feedback-results-content"),refreshResults=document.getElementById("pf-feedback-refresh");
  function connectFeedback(url){
    endpoint=url;
    submit.disabled=busy;
    if(!busy)status.textContent="Bereit zum freiwilligen Absenden.";
    loadResults();
  }
  const labels=Object.fromEntries([...form.querySelectorAll("input[name=liked]")].map(el=>[el.value,el.closest("label").textContent.trim()]));
  function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
  function num(n,minimumFractionDigits=0){
    return new Intl.NumberFormat("de-DE",{minimumFractionDigits,maximumFractionDigits:1}).format(n);
  }
  refresh();
  function bar(label,count,total){
    const row=node("div","pf-result-bar");
    const heading=node("div","pf-result-label");heading.append(node("span","",label),node("strong","",num(count)+" · "+(total?num(100*count/total)+" %":"–")));
    const p=node("progress","");p.max=total||1;p.value=count;p.setAttribute("aria-label",label);row.append(heading,p);return row;
  }
  function renderResults(d){
    resultsContent.replaceChildren();resultsContent.hidden=false;
    const cards=node("div","pf-result-metrics");
    for(const [name,value] of [["Antworten",num(d.count)],["Durchschnitt",d.average===null?"–":d.average.replace(".",",")+" / 5,0"],["Funktionsstimmen",num(Object.values(d.liked).reduce((a,b)=>a+b,0))]]){
      const card=node("div","stat");card.append(node("div","label",name),node("strong","num",value));cards.append(card);
    }
    resultsContent.append(cards);
    if(!d.count){resultsContent.append(node("p","note","Es liegen noch keine Bewertungen vor."));return;}
    const distribution=node("section","panel pf-result-panel");distribution.append(node("h3","","Bewertungsverteilung"));
    for(let i=0;i<5;i++){const count=d.scores.slice(i*10,i*10+10).reduce((a,b)=>a+b,0);distribution.append(bar(num(i+.1)+"–"+(i+1)+",0 Punkte",count,d.count));}
    const detail=node("details","pf-result-detail");detail.append(node("summary","","Alle 50 Bewertungsstufen anzeigen"));
    for(let i=0;i<50;i++)detail.append(bar(((i+1)/10).toFixed(1).replace(".",",")+" Punkte",d.scores[i],d.count));
    distribution.append(detail);resultsContent.append(distribution);
    const features=node("section","panel pf-result-panel");features.append(node("h3","","Beliebte Funktionen"));
    for(const k of [...choices].sort((a,b)=>d.liked[b]-d.liked[a]||choices.indexOf(a)-choices.indexOf(b)))features.append(bar(labels[k],d.liked[k],d.count));
    resultsContent.append(features);
  }
  async function loadResults(force=false){
    if(!endpoint)return;
    if(resultsBusy){if(force===true)resultsQueued=true;return;}
    resultsBusy=true;refreshResults.disabled=true;
    resultsStatus.textContent="Gesamtergebnis wird abgerufen …";
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
    try{
      const response=await fetch(endpoint+"/results",{cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:controller.signal});
      if(!response.ok)throw Error("unavailable");
      const d=validateResults(await response.json(),choices);
      if(!resultsQueued){
        renderResults(d);resultsStatus.textContent="Datenstand: "+new Date(d.as_of).toLocaleString("de-DE");
      }
    }catch{resultsStatus.textContent=resultsContent.hidden?"Gesamtergebnis derzeit nicht verfügbar.":"Aktualisierung fehlgeschlagen. Die zuletzt angezeigten Ergebnisse bleiben sichtbar.";}
    finally{clearTimeout(timer);resultsBusy=false;refreshResults.disabled=!endpoint;if(resultsQueued){resultsQueued=false;loadResults();}}
  }
  refreshResults.addEventListener("click",loadResults);
  function open(){if(!dialog.open)dialog.showModal();config();}
  trigger.addEventListener("click",open);
  if(location.protocol==="https:"&&location.pathname.endsWith("/feedback"))open();
  document.getElementById("pf-feedback-close").addEventListener("click",()=>dialog.close());
  function collect(){return payload(slider.value,[...form.querySelectorAll("input[name=liked]:checked")].map(x=>x.value),form.elements.feedback.value);}
  copy.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(JSON.stringify(collect(),null,2));status.textContent="Feedback kopiert – noch nicht gesendet.";}
    catch{status.textContent="Kopieren nicht verfügbar. Ihre Eingaben bleiben erhalten.";}
  });
  form.addEventListener("submit",async e=>{
    e.preventDefault();if(!endpoint||busy)return;
    busy=true;submit.disabled=true;status.textContent="Feedback wird übertragen …";
    try{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),22000);
      try{
        const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(collect()),credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:controller.signal});
        if(!response.ok||(await response.json()).accepted!==true)throw Error("not confirmed");
      }finally{clearTimeout(timer);}
      form.reset();refresh();status.textContent="Vielen Dank! Ihre Rückmeldung wurde gespeichert.";resultsTitle.focus();loadResults(true);
    }catch{status.textContent="Speicherung nicht bestätigt. Ihre Eingaben bleiben erhalten. Bitte nicht sofort erneut senden.";}
    finally{busy=false;submit.disabled=!endpoint;}
  });
})();

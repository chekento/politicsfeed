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
  if(typeof module!=="undefined"&&module.exports){module.exports={payload,choices};return;}
  const trigger=document.getElementById("pf-feedback-open"),dialog=document.getElementById("pf-feedback-dialog");
  if(!trigger||!dialog)return;
  const form=dialog.querySelector("form"),slider=form.elements.rating,output=document.getElementById("pf-feedback-value"),status=document.getElementById("pf-feedback-status"),submit=form.querySelector("[type=submit]"),copy=document.getElementById("pf-feedback-copy");
  const score=()=>new Intl.NumberFormat(document.documentElement.lang||"de",{minimumFractionDigits:1,maximumFractionDigits:1}).format(Number(slider.value)/10);
  const refresh=()=>{output.textContent=score()+" / 5,0";slider.setAttribute("aria-valuetext",score()+" von 5");};
  slider.addEventListener("input",refresh);refresh();
  let endpoint=null,busy=false;
  async function config(){
    try{
      const r=await fetch("config/feedback.json",{cache:"no-store",credentials:"omit",redirect:"error"});
      if(!r.ok)return;
      const c=await r.json();
      if(c.enabled===true&&c.endpoint==="/api/feedback"&&location.protocol==="https:"&&location.hostname!=="appassets.androidplatform.net"){endpoint=c.endpoint;submit.disabled=false;status.textContent="Bereit zum freiwilligen Absenden.";}
      if(c.enabled===true&&typeof c.hosted_url==="string"){
        const u=new URL(c.hosted_url);
        if(u.protocol==="https:"&&!u.username&&!u.password&&!u.search&&!u.hash){const link=document.getElementById("pf-feedback-hosted");link.href=u.href;link.hidden=false;}
      }
    }catch{}
  }
  function open(){if(!dialog.open)dialog.showModal();config();}
  trigger.addEventListener("click",open);
  if(location.protocol==="https:"&&location.pathname.endsWith("/feedback"))open();
  document.getElementById("pf-feedback-close").addEventListener("click",()=>dialog.close());
  function collect(){return payload(slider.value,[...form.querySelectorAll("input[name=liked]:checked")].map(x=>x.value),form.elements.feedback.value);}
  copy.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(JSON.stringify(collect(),null,2));status.textContent="Feedback kopiert – noch nicht gesendet.";}
    catch{status.textContent="Kopieren nicht verfügbar. Deine Eingaben bleiben erhalten.";}
  });
  form.addEventListener("submit",async e=>{
    e.preventDefault();if(!endpoint||busy)return;
    busy=true;submit.disabled=true;status.textContent="Feedback wird übertragen …";
    try{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),22000);
      let response;
      try{response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(collect()),credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:controller.signal});}finally{clearTimeout(timer);}
      if(!response.ok)throw Error("not accepted");
      const result=await response.json();
      if(result.accepted!==true)throw Error("not confirmed");
      form.reset();refresh();status.textContent="Danke! Dein Feedback wurde gespeichert.";
    }catch{status.textContent="Speicherung nicht bestätigt. Deine Eingaben bleiben erhalten. Bitte nicht sofort erneut senden.";}
    finally{busy=false;submit.disabled=!endpoint;}
  });
})();

"use strict";
/* The news objects, dates, source attribution and links are immutable here.
   Only visible titles enter the local device queue. Results never leave RAM. */
(function(root){
  const base=code=>typeof code==="string"&&/^[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*$/i.test(code)?code.slice(0,code.split(/[-_]/)[0].length).toLowerCase():"";
  const languages="af ar be bg bn ca cs cy da de el en eo es et fa fi fr ga gl gu he hi hr ht hu id is it ja ka kn ko lt lv mk mr ms mt nl no pl pt ro ru sk sl sq sv sw ta te th tl tr uk ur vi zh".split(" ");
  function target(setting,preferred,available,ui){
    for(let raw of [setting,preferred,...available,ui,"de"]){
      let lang=base(raw);
      if(["nb","nn"].includes(lang))lang="no";
      if(languages.includes(lang))return lang;
    }
  }
  const countries={DE:"de",AT:"de",GB:"en",IE:"en",US:"en",AU:"en",CA:"en",ZA:"en",IN:"en",MT:"en",IT:"it",ES:"es",PT:"pt",BR:"pt",FR:"fr",BE:"fr",FI:"fi",GR:"el",HU:"hu",RO:"ro",EE:"et",LT:"lt",LV:"lv",PL:"pl",BG:"bg",NL:"nl",HR:"hr",ID:"id",JP:"ja",DK:"da",CZ:"cs",SK:"sk",SI:"sl",NO:"no",SE:"sv",GLOBAL:"en"};
  function hint(a){
    if(a.videoLanguage&&languages.includes(a.videoLanguage))return a.videoLanguage;
    const id=a.source_id||"";
    if(/^(ts-|eu-rat-de-|lu-gouv-de|de-aw-votes)/.test(id))return "de";
    if(id==="be-rss-ed87f3ca57cbc2")return "nl";
    if(/^(ca-ircc-fr|be-lalibre|be-vif|lu-government-news)$/.test(id))return "fr";
    if(/^(parlatino-news|es-cabinet-news)$/.test(id))return "es";
    if(/^(be-politico|nl-dutch|sk-spectator|pl-notes|hu-today|hr-total|bg-novinite|cy-mail|fi-yle|lt-gov|ee-parl|ee-err|lu-rtl|fi-government-releases|be-federal-news|jp-digital-agency-en)$/.test(id))return "en";
    if(a.imported||!id)return "";
    return countries[a.country]||"";
  }
  const key=(a,to)=>JSON.stringify([to,a.source_id||"",a.url||a.id||"",a.title]);
  // Expand unambiguous English legislative shorthand before translation.
  // Never rewrite the displayed original, quotes or a standalone "bill".
  function translationInput(text,source,target){
    if(source!=="en"||target==="en"||/["“”«»]/.test(text))return text;
    return text
      .replace(/\b(sign(?:ed|s|ing)?)\s+(?:(?:the|a)\s+)?((?:[\w-]+\s+){0,6})bill into law\b/gi,
        (_,verb,subject)=>verb+" the new law"+(subject.trim()?" on "+subject.trim():""))
      .replace(/\b(farm|export controls?|climate|defense|defence|immigration|health care|tax reform|spending|voting rights|border security) bill\b/gi,
        (_,subject)=>"legislation on "+subject.toLowerCase())
      .replace(/\b(veto(?:ed|es|ing)?|filibuster(?:ed|s|ing)?) (?:the |a )?bill\b/gi,
        (_,verb)=>verb+" the proposed legislation");
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={target,hint,key,translationInput};return}
  const android=location.hostname==="appassets.androidplatform.net";
  const bridge=android?root.PoliticsReader:null;
  const web=!android&&typeof root.Translator?.create==="function";
  const storeKey="politicsfeed.headlines.v1";
  let opts={mode:"ready",language:"auto",remember:false};
  try{
    const saved=JSON.parse(localStorage.getItem(storeKey));
    if(saved?.remember===true&&["ready","auto","original","local"].includes(saved.mode)&&
      ["auto",...languages].includes(saved.language))opts={mode:saved.mode,language:saved.language,remember:true,dual:saved.dual===true};
  }catch{}
  const to=()=>target(opts.language,state.preferredLocale,navigator.languages||[navigator.language],uiLocale());
  const t=(de,en,fr,es)=>[de,en,fr,es][({de:0,en:1,fr:2,es:3})[uiLocale()]??1];
  const name=code=>{try{return new Intl.DisplayNames([uiLocale()],{type:"language"}).of(code)||code}catch{return code.toUpperCase()}};
  const label=()=>t("Sprache der Schlagzeilen","Headline language","Langue des titres","Idioma de los titulares");
  const original=()=>t("Original","Original","Original","Original");
  const action=()=>android?t("Mit Google übersetzen","Translate with Google","Traduire avec Google","Traducir con Google"):
    t("Im Browser übersetzen","Translate in browser","Traduire dans le navigateur","Traducir en el navegador");
  const readyLabel=()=>t("Übersetzen","Translate","Traduire","Traducir");
  const waiting=()=>t("Übersetzung läuft …","Translating…","Traduction…","Traduciendo…");
  const retry=()=>t("Erneut versuchen","Try again","Réessayer","Reintentar");
  const cache=new Map(),pending=new Map(),requests=new Map(),nodes=new WeakMap(),failures=new Map();
  let active=0,epoch=0,serial=0,language="",detector=null,queryJob=null;
  const webPairs=new Map();
  function save(){
    try{
      if(opts.remember)localStorage.setItem(storeKey,JSON.stringify(opts));else localStorage.removeItem(storeKey);
    }catch{opts.remember=false}
  }
  function stop(){
    epoch++;active=0;if(queryJob){queryJob.resolve({status:"paused"});queryJob=null}pending.clear();failures.clear();cache.clear();observer.disconnect();
    for(const entry of requests.values()){clearTimeout(entry.timer);entry.resolve({status:"paused"})}
    requests.clear();
    if(bridge)try{bridge.postMessage(JSON.stringify({op:"reset",id:++serial}))}catch{}
    for(const item of webPairs.values())item.then(x=>x.destroy?.()).catch(()=>{});
    webPairs.clear();detector?.then(x=>x?.destroy?.()).catch(()=>{});detector=null;
  }
  function reset(){stop();opts={mode:"ready",language:"auto",remember:false};save()}
  function sync(){
    observer.disconnect();
    const next=to();if(language&&language!==next)stop();language=next;
  }
  function local(msg,onProgress){
    return new Promise(resolve=>{
      const id=++serial;
      const timer=setTimeout(()=>{
        requests.delete(id);resolve({status:"failed"});
        if(msg.op==="translate")try{bridge.postMessage(JSON.stringify({id:++serial,op:"reset"}))}catch{}
      },msg.op==="translate"?125000:12000);
      requests.set(id,{resolve,timer,onProgress});
      try{bridge.postMessage(JSON.stringify({...msg,id}))}
      catch{clearTimeout(timer);requests.delete(id);resolve({status:"failed"})}
    });
  }
  if(bridge)bridge.onmessage=e=>{
    let msg;try{msg=JSON.parse(e.data)}catch{return}
    const req=requests.get(msg?.id);if(!req)return;
    if(msg.status==="download"){req.onProgress?.(msg.source);return}
    clearTimeout(req.timer);requests.delete(msg.id);req.resolve(msg);
  };
  function browserPair(source,target,onProgress){
    const code=source+"-"+target;
    if(!webPairs.has(code)){
      while(webPairs.size>=3){
        const id=webPairs.keys().next().value;
        webPairs.get(id).then(x=>x.destroy?.()).catch(()=>{});webPairs.delete(id);
      }
      const cfg={sourceLanguage:source,targetLanguage:target,monitor(m){
        m.addEventListener("downloadprogress",e=>onProgress?.(source,Math.round(100*e.loaded)));
      }};
      const task=root.Translator.create(cfg);
      webPairs.set(code,task);
      task.catch(()=>{if(webPairs.get(code)===task)webPairs.delete(code)});
    }
    return webPairs.get(code);
  }
  function activateWeb(source,target){
    if(!web)return;
    if(source&&source!==target)try{browserPair(source,target).catch(()=>{})}catch{}
    if(!detector&&root.LanguageDetector?.create){
      try{detector=root.LanguageDetector.create().catch(()=>null)}catch{}
    }
  }
  async function translate(a,target,progress){
    const text=String(a.title).trim();
    if(!text||text.length>600)return {status:"unsupported"};
    let source=hint(a);
    if(bridge)return local({op:"translate",text:translationInput(text,source,target),hint:source,target},progress);
    if(!web)return {status:"unsupported"};
    if(!detector&&root.LanguageDetector?.availability){
      try{if(await root.LanguageDetector.availability()==="available")detector=root.LanguageDetector.create().catch(()=>null)}catch{}
    }
    if(detector){
      try{
        const model=await detector,top=(await model?.detect(text))?.[0];
        if(top&&top.confidence>=0.55&&top.detectedLanguage!=="und")source=base(top.detectedLanguage)||source;
      }catch{}
    }
    if(!source)return {status:"unsupported"};
    if(source===target)return {status:"same",source};
    try{
      if(root.Translator.availability&&await root.Translator.availability({sourceLanguage:source,targetLanguage:target})==="unavailable")return {status:"unsupported",source};
      const pair=await browserPair(source,target,progress),out=await pair.translate(translationInput(text,source,target));
      if(!out?.trim())throw Error();
      return {status:"translated",source,text:out};
    }catch(e){return {status:e.name==="NotAllowedError"?"activate":e.name==="NotSupportedError"?"unsupported":"failed",source}}
  }
  function statusText(r,target){
    switch(r.status){
      case "wifi":return t("WLAN für Sprachpaket nötig","Wi-Fi needed for language pack","Wi-Fi requis pour le modèle","Se necesita Wi-Fi");
      case "download":return t("Sprachpaket lädt","Downloading language pack","Téléchargement de la langue","Descargando idioma")+(Number.isFinite(r.pct)?" · "+r.pct+" %":" …");
      case "model":return t("Sprachpaket nicht geladen","Language pack unavailable","Modèle indisponible","Paquete no disponible");
      case "activate":return t("Sprache aktivieren","Enable language","Activer la langue","Activar idioma");
      case "paused":return t("Übersetzung pausiert","Translation paused","Traduction suspendue","Traducción en pausa");
      case "unsupported":return t("Keine Übersetzung verfügbar","Translation unavailable","Traduction indisponible","Traducción no disponible");
      case "failed":return t("Übersetzung fehlgeschlagen","Translation failed","Échec de la traduction","Error de traducción");
      default:return waiting();
    }
  }
  function controls(el){
    const rec=nodes.get(el);
    if(rec.tools?.isConnected)return rec.tools;
    const tools=E("span","hr-credits");
    const line=el.closest("a")||el;
    line.after(tools);rec.tools=tools;return tools;
  }
  function draw(el,r){
    const rec=nodes.get(el);if(!rec||!el.isConnected||rec.epoch!==epoch)return;
    const {a,prefix,target}=rec;
    rec.tools?.remove();rec.tools=null;
    const done=r.status==="translated"&&typeof r.text==="string"&&r.text.trim()&&r.text.length<=3000;
    const plain=r.status==="same"||opts.mode==="original";
    const text=plain?a.title:done?r.text:statusText(r,target);
    el.textContent=prefix+text;
    el.setAttribute("dir","auto");
    el.lang=done?target+"-x-mtfrom-"+(r.source||"und"):plain?(r.source||hint(a)||"und"):uiLocale();
    el.dataset.read=done?"translated":plain?"original":r.status;
    rec.second?.remove();rec.second=null;
    if(plain)return;
    const tools=controls(el);
    if(done){
      if(android){
        const link=A("","https://translate.google.com/","hr-brand"),img=E("img");
        img.alt="Powered by Google Translate";img.width=176;img.height=16;
        img.src="assets/translate-"+(document.documentElement.dataset.theme==="light"&&!el.closest(".ed-story")?"color":"white")+".png";
        link.append(img);tools.append(link);
      }else tools.append(E("span","hr-source",t("Browserübersetzung","Browser translation","Traduction du navigateur","Traducción del navegador")));
    }else if(!["loading","download"].includes(r.status)){
      const again=B(r.status==="unsupported"?label():r.status==="activate"?readyLabel():retry(),()=>{
        if(r.status==="unsupported"){panel();return}
        if(web)activateWeb(r.source||hint(a),target);
        failures.clear();enqueue(el);
      },"hr-text");
      tools.append(again);
    }else if(r.status==="download"&&r.source)tools.append(E("span","hr-source",name(r.source)+" → "+name(target)));
    const toggle=B(original(),()=>{
      if(rec.raw){rec.raw=false;draw(el,rec.last||r);return}
      rec.raw=true;el.lang=r.source||hint(a)||"und";el.textContent=prefix+a.title;
      toggle.textContent=name(target);el.dataset.read="original";toggle.setAttribute("aria-pressed","true");
    },"hr-text hr-toggle");
    toggle.setAttribute("aria-pressed","false");
    if(done&&opts.dual){
      const second=rec.second=E("span","hr-second",a.title);
      second.dir="auto";second.lang=r.source||"und";tools.before(second);
    }else tools.append(toggle);
  }
  function deliver(el,r){
    const rec=nodes.get(el);if(!rec)return;
    rec.last=r;if(!rec.raw)draw(el,r);
  }
  function enqueue(el){
    const rec=nodes.get(el);if(!rec||rec.epoch!==epoch||!el.isConnected||opts.mode!=="auto")return;
    if(cache.has(rec.key)){deliver(el,cache.get(rec.key));return}
    let group=pending.get(rec.key);
    if(!group){group=new Set();pending.set(rec.key,group)}
    group.add(el);
    if(hint(rec.a)!==rec.target)deliver(el,{status:"loading"});
    else{rec.last={status:"loading"};el.dataset.read="original"}
    pump();
  }
  async function pump(){
    if(active||document.hidden||(!queryJob&&opts.mode!=="auto"))return;
    const token=epoch;active=1;
    try{
      while(token===epoch&&(queryJob||(opts.mode==="auto"&&pending.size))&&!document.hidden){
        if(queryJob){
          const job=queryJob;
          let result;
          try{result=await translate({title:job.text,videoLanguage:job.source,source_id:"local-query"},job.target,(source,pct)=>{
            if(token===epoch&&queryJob===job)job.progress?.(statusText({status:"download",source,pct},job.target));
          })}catch{result={status:"failed"}}
          if(token!==epoch)return;
          if(queryJob===job){queryJob=null;job.resolve(result||{status:"failed"})}
          continue;
        }
        const [id,group]=pending.entries().next().value;
        const el=[...group].find(e=>e.isConnected&&e.getClientRects().length);
        if(!el){pending.delete(id);continue}
        const {a,target}=nodes.get(el),from=hint(a);
        const notify=r=>{if(token===epoch)for(const e of group)deliver(e,r)};
        let res=cache.get(id)||failures.get(from);
        try{
          if(!res)res=await translate(a,target,(source,pct)=>notify({status:"download",source,pct}));
        }catch{res={status:"failed"}}
        if(token!==epoch)return;
        if(!res||res.status==="busy")res={status:"failed"};
        if(res.status==="translated"||res.status==="same"){
          if(cache.size>=2000)cache.delete(cache.keys().next().value);
          cache.set(id,res);
          if(res.status==="translated")document.dispatchEvent(new Event("pf-title-ready"));
        }else if(from&&["model","wifi","activate"].includes(res.status))failures.set(from,res);
        notify(res);pending.delete(id);
      }
    }finally{if(token===epoch)active=0}
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target:el,isIntersecting} of entries){
      if(!isIntersecting)continue;
      observer.unobserve(el);enqueue(el);
    }
  },{rootMargin:"90px 0px"});
  function bind(el,a,prefix=""){
    const target=to(),source=hint(a),id=key(a,target),pass=opts.mode!=="auto";
    el.dir="auto";
    if(pass){el.textContent=prefix+a.title;return el}
    const known=cache.get(id);
    const rec={a,key:id,target,prefix,epoch,raw:false};
    nodes.set(el,rec);
    el.textContent=prefix+(known?.text||(source===target||known?.status==="same"?a.title:waiting()));
    el.dataset.read="loading";
    queueMicrotask(()=>{
      if(rec.epoch!==epoch||!el.isConnected)return;
      if(known)deliver(el,known);
      else{
        observer.observe(el);
        // Some Android WebViews delay observer delivery on cold start.
        requestAnimationFrame(()=>{
          if(rec.last||rec.epoch!==epoch||!el.isConnected||document.hidden)return;
          const box=el.getBoundingClientRect();
          if(box.width&&box.height&&box.bottom>0&&box.top<innerHeight&&box.left<innerWidth&&box.right>0){
            observer.unobserve(el);enqueue(el);
          }
        });
      }
    });
    return el;
  }
  function prefer(rows){
    if(opts.mode!=="ready"||state.country!=="ALL"||state.search||!state.newsBriefing||state.priorityMode!=="latest")return rows;
    const lang=to();
    const bucket=r=>hint(r.article)===lang?(r.article.country==="GLOBAL"?1:0):2;
    return rows.slice().sort((a,b)=>bucket(a)-bucket(b));
  }
  function lookup(a){return opts.mode==="auto"?cache.get(key(a,to()))?.text||"":""}
  // Explicit search translation uses the same serial queue as visible titles.
  // Never send a search phrase to a remote translation service.
  function query(text,dest,progress){
    const source=to();text=String(text).trim();
    if(!text||text.length>160||!languages.includes(dest)||(!bridge&&!web))return Promise.resolve({status:"unsupported"});
    if(dest===source)return Promise.resolve({status:"same",source});
    if(queryJob||document.hidden)return Promise.resolve({status:"paused"});
    if(web)activateWeb(source,dest);
    return new Promise(resolve=>{queryJob={text,source,target:dest,resolve,progress};pump()});
  }
  function retryWaiting(){
    if(document.hidden)return;
    if(queryJob)pump();
    if(opts.mode!=="auto")return;
    failures.clear();document.querySelectorAll('[data-read="wifi"],[data-read="paused"],[data-read="model"]').forEach(enqueue);pump();
  }
  document.addEventListener("visibilitychange",retryWaiting);
  root.addEventListener("online",retryWaiting);
  function glyph(){
    const holder=E("span","hr-glyph");
    holder.setAttribute("aria-hidden","true");
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");
    for(const [k,v] of Object.entries({fill:"none",stroke:"currentColor","stroke-linecap":"round","stroke-linejoin":"round","stroke-width":1.8,width:22,height:22}))svg.setAttribute(k,v);
    const path=document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d","M2 5h12M8 2v3M12 5c-1 5-4.1 8.6-9 11M5 8c1.4 2.8 3.4 5 6 6.3M12 21l5-12 5 12M14 17h6");
    svg.append(path);holder.append(svg);return holder;
  }
  function openButton(){
    const b=B("",()=>panel(),"hr-open");
    const text=opts.mode==="auto"?name(to()):opts.mode==="local"?name(to()):opts.mode==="original"?original():readyLabel();
    b.append(glyph(),E("span","",text));
    b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-label",label()+" · "+text);
    b.classList.toggle("hr-enabled",opts.mode==="auto");return b;
  }
  function mount(){
    const entry=view.querySelector(".ds-open");
    if(!entry){
      if(state.view==="news"&&state.newsInternational)view.querySelector(".inst-news-tabs")?.after(openButton());
      return;
    }
    const holder=E("div","hr-row");
    entry.before(holder);holder.append(entry,openButton(),PoliticsVideo.button());
    if(opts.mode==="local"){
      const note=E("div","hr-filter");
      note.append(E("span","",t("Quellensprache","Source language","Langue des sources","Idioma de origen")+" · "+name(to())),
        B(t("Alle zeigen","Show all","Tout afficher","Mostrar todo"),()=>{opts.mode="original";save();render()},"hr-all"));
      holder.after(note);
    }
  }
  function panel(){
    const {d,body}=PoliticsUX.dialog(label(),"hr-dialog");
    const intro=E("div","hr-intro"),select=E("select","field hr-language"),check=E("input"),remember=E("label","hr-remember");
    const automatic=t("Geräte- oder App-Sprache","Device or app language","Langue de l’appareil ou de l’appli","Idioma del dispositivo o la aplicación");
    select.setAttribute("aria-label",label());
    select.append(new Option(automatic+" · "+name(target("auto",state.preferredLocale,navigator.languages||[],uiLocale())),"auto"));
    for(const code of languages.slice().sort((a,b)=>name(a).localeCompare(name(b),uiLocale())))select.append(new Option(name(code),code));
    select.value=opts.language;
    check.type="checkbox";check.checked=opts.remember||state.persist;
    remember.append(check,E("span","",t("Sprachwahl auf diesem Gerät speichern","Remember on this device","Mémoriser sur cet appareil","Recordar en este dispositivo")));
    const dest=()=>target(select.value,state.preferredLocale,navigator.languages||[],uiLocale());
    const refresh=()=>{
      intro.replaceChildren(glyph(),E("strong","",name(dest())));
    };
    select.onchange=refresh;refresh();
    const ask=E("p","hr-copy",t("Sichtbare Schlagzeilen werden beim Lesen übersetzt. Das Original bleibt zum Vergleich verfügbar. Artikel öffnen sich beim Anbieter.",
      "Visible headlines are translated as you read. Compare the original at any time. Articles open at the publisher.",
      "Les titres visibles sont traduits pendant la lecture. Comparez les originaux à tout moment. Les articles s’ouvrent chez l’éditeur.",
      "Los titulares visibles se traducen al leer. Puede consultar el original. Los artículos se abren en el sitio del editor."));
    const dual=E("input"),compare=E("label","hr-remember hr-dual");
    dual.type="checkbox";dual.checked=Boolean(opts.dual);
    compare.append(dual,E("span","",t("Original unter der Übersetzung anzeigen","Show original below translation","Afficher l’original sous la traduction","Mostrar original debajo de la traducción")));
    function change(mode){
      const lang=dest();stop();
      opts={mode,language:select.value,remember:check.checked,dual:dual.checked};save();
      if(web&&mode==="auto"){
        const a=rankedNews(visibleNews()).map(row=>row.article).find(x=>hint(x)&&hint(x)!==lang);
        activateWeb(a?hint(a):lang==="en"?"de":"en",lang);
      }
      d.close();render();
    }
    const start=B(action(),()=>change("auto"),"btn primary hr-enable");
    const off=B(t("Originaltitel anzeigen","Show original titles","Afficher les originaux","Ver originales"),()=>change("original"),"btn outline hr-disable");
    const details=E("details","hr-details");
    details.append(E("summary","",t("Sprachpakete und Datenschutz","Models and privacy","Modèles et confidentialité","Modelos y privacidad")));
    const infoText=android?t(
      "Die Übersetzung mit Google Translate läuft auf dem Gerät. Google ML Kit kann Nutzungs- und Leistungsdaten an Google senden. Übersetzungen können Fehler enthalten.",
      "Google Translate processes text on this device. Google ML Kit may send usage and performance metrics to Google. Translations can contain errors.",
      "Google Translate traite le texte sur cet appareil. Google ML Kit peut envoyer des mesures d’utilisation et de performance à Google. Des erreurs sont possibles.",
      "Google Translate procesa el texto en el dispositivo. Google ML Kit puede enviar métricas de rendimiento y uso a Google. Puede haber errores."):
      t("Der Browser verwaltet die Sprachpakete. Übersetzungen können Fehler enthalten.","Your browser manages language packs. Translations can contain errors.","Le navigateur gère les langues. Des erreurs sont possibles.","El navegador administra los idiomas. Puede haber errores.");
    const note=E("p","hr-copy",android?t(
      "Nur im WLAN · ca. 30 MB pro Sprachpaket. Beim Scrollen können weitere Pakete hinzukommen. Geladene Sprachen funktionieren auch offline.",
      "Wi-Fi only · about 30 MB per language pack. Scrolling may add more packs. Downloaded languages work offline.",
      "Wi-Fi uniquement · environ 30 Mo par langue. D’autres langues peuvent s’ajouter pendant la lecture. Ensuite, elles fonctionnent hors ligne.",
      "Solo wifi · unos 30 MB por idioma. Al desplazarse pueden descargarse más paquetes. Funcionan sin conexión."):
      t("Der Browser kann für jedes Sprachpaar einen Download und eine Bestätigung verlangen.","Your browser may request a download and a click for each language pair.","Le navigateur peut demander un téléchargement et un clic pour chaque combinaison.","El navegador puede pedir una descarga y confirmación por combinación."));
    body.append(intro,select,ask);
    if(bridge||web)body.append(note,remember,compare,start);
    else body.append(info(t("Hier ist keine lokale Übersetzung verfügbar. Nutzen Sie die aktuelle Android-App oder einen Browser mit integrierter Translator-API.","Local translation is unavailable. Use the Android app or a browser with the Translator API.","La traduction locale est indisponible. Utilisez l’application Android ou un navigateur compatible.","La traducción local no está disponible. Use Android o un navegador compatible.")));
    if(!bridge&&!web)body.append(remember);
    const filter=B(t("Feed nach Quellensprache filtern","Filter feed by source language","Filtrer le fil par langue","Filtrar por idioma de origen"),()=>change("local"),"btn outline hr-local");
    const help=E("small","hr-privacy",t("Ohne Übersetzung. Die übliche Sprache der Quelle entscheidet. Einzelne Titel können abweichen.","Without translation. Based on usual source language. Some titles may differ.","Sans traduction, selon la langue habituelle de la source. Des écarts sont possibles.","Sin traducción, según el idioma habitual de la fuente. Algunos títulos pueden variar."));
    body.append(off,filter,help);
    if(android){
      body.append(E("small","hr-privacy",infoText));
      details.append(A("Google Translate ↗","https://cloud.google.com/translate"),A(t("Datenschutz","Privacy","Confidentialité","Privacidad")+" ↗","https://developers.google.com/ml-kit/terms"));
    }else details.append(info(infoText));
    if(bridge){
      const packs=E("div","hr-packs");
      details.append(packs);
      async function models(){
        const data=await local({op:"status"});
        if(!d.open)return;
        if(data.status!=="models"){packs.textContent=retry();return}
        const installed=JSON.parse(data.text);
        packs.replaceChildren();
        if(!installed.length)packs.append(info(t("Noch keine Sprachpakete.","No language packs yet.","Aucune langue téléchargée.","No hay paquetes.")));
        for(const code of installed){
          const line=E("div","hr-pack"),remove=B(t("Löschen","Delete","Supprimer","Eliminar"),async()=>{
            if(!confirm(name(code)+" · "+remove.textContent+"?"))return;
            stop();opts.mode="original";save();remove.disabled=true;
            const result=await local({op:"remove",target:code});
            if(result.status!=="removed")alert(retry());
            d.close();render();panel();
          },"btn outline");
          line.append(E("span","",name(code)),remove);packs.append(line);
        }
      }
      details.addEventListener("toggle",()=>{if(details.open)models()});
    }
    body.append(details);d.showModal();
  }
  root.HeadlineReader=Object.freeze({bind,openButton,mount,reset,sync,prefer,lookup,panel,language:to,query,statusText,available:()=>Boolean(bridge||web),languageName:name,
    active:()=>opts.mode==="auto",same:a=>cache.get(key(a,to()))?.status==="same"||hint(a)===to(),
    filter:rows=>{if(opts.mode!=="local")return rows;const lang=to();return rows.filter(a=>hint(a)===lang)},
    link:(a,cls="external",prefix="")=>bind(A("",a.url,cls),a,prefix),
    strong:a=>bind(E("strong"),a)});
})(globalThis);

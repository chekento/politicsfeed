"use strict";
(function () {
  const langs = ["de","en","fr","es"];
  const word = (v,max=250) => typeof v === "string" && v.trim() && v.length <= max;
  const id = v => typeof v === "string" && /^[a-z][a-z0-9-]{0,59}$/.test(v);
  const localized = v => v && langs.every(lang=>word(v[lang]));
  const list = (a,max) => Array.isArray(a) && a.length<=max;
  const types = ["parliament","assembly","organization","forum"];
  const procedures = ["directEU","unElection","consensus","autonomous","delegation","ipuElection","summits","coordination","indirect","memberParliaments","nationalRules","directRegional"];
  function validateDirectory(d,countries,{day,https}) {
    if(d?.schema!==1 || !day(d.checked_on) || !list(d.bodies,300) || !d.bodies.length ||
       !list(d.events,3000) || !list(d.bulletins,3000)) throw Error("institution directory");
    const ids=new Set();
    for(const b of d.bodies){
      if(!b || !id(b.id) || ids.has(b.id) || !localized(b.names) || !types.includes(b.kind) ||
         !procedures.includes(b.procedure) || !https(b.source) || !https(b.news) || (b.votes!==undefined && !https(b.votes)) ||
         !list(b.terms,50) || !b.terms.length || !b.terms.every(s=>word(s,100)) ||
         !list(b.feeds,50) || !b.feeds.every(id)) throw Error("institution entry");
      ids.add(b.id);
    }
    for(const e of d.events){
      if(!e || !ids.has(e.body) || !["election","session","summit"].includes(e.kind) ||
         !day(e.start) || !day(e.end) || e.end<e.start || !localized(e.title) || !https(e.source) ||
         e.electedCountries && (e.kind!=="election" || !list(e.electedCountries,195) ||
         !e.electedCountries.every(c=>countries.includes(c)))) throw Error("institution event");
    }
    if(!d.bulletins.every(s=>s && ids.has(s.body) && word(s.title,350) && day(s.date) &&
       s.date<=d.checked_on && https(s.url))) throw Error("institution bulletin");
    return d;
  }
  function validateEurope(data,countries,{day,https}){
    if(data?.schema!==1 || !day(data.checked_on) || !https(data.source) || !list(data.editions,50) || !data.editions.length)throw Error("EU editions");
    const terms=new Set();
    for(const e of data.editions){
      if(!e || !/^\d{4}-\d{4}$/.test(e.term) || terms.has(e.term) || !Number.isInteger(e.total) || e.total<1 || e.total>5000 ||
         !list(e.groups,100) || !e.groups.length || !e.countries || typeof e.countries!=="object" || Array.isArray(e.countries))throw Error("EU term");
      terms.add(e.term);
      const sums=new Map();
      for(const g of e.groups){
        if(!g || !word(g.id,50) || sums.has(g.id) || !Number.isInteger(g.seats) || g.seats<0 ||
           !langs.every(lang=>Array.isArray(g.names?.[lang])&&g.names[lang].length===2&&g.names[lang].every(n=>word(n,300))))throw Error("EU group");
        sums.set(g.id,0);
      }
      const national=Object.entries(e.countries);
      if(!national.length||national.length>countries.length)throw Error("EU countries");
      for(const [code,seats] of national){
        if(!countries.includes(code) || !seats || typeof seats!=="object" || Array.isArray(seats))throw Error("EU country");
        for(const [key,value] of Object.entries(seats)){
          if(!sums.has(key) || !Number.isInteger(value) || value<0 || value>e.total)throw Error("EU seats");
          sums.set(key,sums.get(key)+value);
        }
      }
      if(e.groups.some(g=>sums.get(g.id)!==g.seats) || e.groups.reduce((n,g)=>n+g.seats,0)!==e.total)throw Error("EU reconciliation");
    }
    return data;
  }
  const compiled=new WeakMap();
  function expressions(body){
    if(compiled.has(body))return compiled.get(body);
    const res=body.terms.map(term=>{
      // Short ambiguous acronyms keep their source case, including UN and PACE.
      const flags=["UN","PACE","ONU","UNO"].includes(term)?"u":"iu";
      const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/[-‐‑–]/g,"[-‐‑– ]?");
      return new RegExp("(?<![\\p{L}\\p{N}])"+escaped+"(?![\\p{L}\\p{N}])",flags);
    });
    compiled.set(body,res);
    return res;
  }
  function newsRows(directory,bodyId,articles,enabled){
    const bodies=directory.bodies.filter(b=>!bodyId||b.id===bodyId);
    const byUrl=new Map();
    for(const a of articles){
      if(!enabled.has(a.source_id))continue;
      for(const b of bodies){
        const official=b.feeds.includes(a.source_id);
        let title=a.title||"";
        if(!official && b.id==="nato")title=title.replace(/NATO[-‐‑– ](?:PA\b|Parliamentary Assembly|lawmakers)|Parlamentarische Versammlung der NATO|Assemblée parlementaire de l[’']OTAN|Asamblea Parlamentaria de la OTAN/giu,"");
        if(!official && !expressions(b).some(re=>re.test(title)))continue;
        const existing=byUrl.get(a.url);
        if(!existing || official && existing.kind==="mention")byUrl.set(a.url,{
          title:a.title,url:a.url,day:a.published_at?.slice(0,10)||"",publisher:a.source_name,
          body:b.id,kind:official?"feed":"mention",stale:a.stale===true
        });
      }
    }
    for(const s of directory.bulletins){
      if(bodyId && s.body!==bodyId || byUrl.has(s.url))continue;
      byUrl.set(s.url,{title:s.title,url:s.url,day:s.date,body:s.body,kind:"bulletin"});
    }
    return [...byUrl.values()].sort((a,b)=>b.day.localeCompare(a.day)||a.title.localeCompare(b.title));
  }
  const api={validateDirectory,validateEurope,newsRows};
  if(typeof module==="object"&&module.exports)module.exports=api;
  else window.PoliticsInstitutions=api;
})();

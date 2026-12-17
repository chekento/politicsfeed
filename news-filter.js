"use strict";
/* Explicit, local-only RSS metadata filters. No full-text scraping, tracking or political inference. */
(function(){
  const PERIODS=Object.freeze(["any","24h","7d","30d"]);
  const FRESHNESS=Object.freeze(["all","fresh","stale"]);
  const PERIOD_MS=Object.freeze({"24h":24*3600_000,"7d":7*24*3600_000,"30d":30*24*3600_000});
  function forms(value){
    const text=String(value??"").toLocaleLowerCase("de");
    const plain=x=>x.normalize("NFKD").replace(/\p{M}/gu,"").replace(/ß/g,"ss")
      .replace(/[\p{Pd}\u2212]/gu," ").replace(/\s+/g," ").trim();
    return [...new Set([plain(text),plain(text.replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue"))])];
  }
  // Compile once per search, never once per headline. User input is never a regex.
  function compileSearch(query=""){
    const tokens=String(query).slice(0,500).match(/-?"[^"]*"|-?[^\s"|]+|\|/gu)||[];
    const groups=[[]];
    for(const token of tokens){
      if(token==="OR"||token==="|"){
        if(groups[groups.length-1].length)groups.push([]);
        continue;
      }
      const exclude=token.startsWith("-");
      const terms=forms((exclude?token.slice(1):token).replace(/^"|"$/g,"")).filter(Boolean);
      if(terms.length)groups[groups.length-1].push({terms,exclude});
    }
    const clauses=groups.filter(group=>group.length);
    return article=>{
      if(!clauses.length)return true;
      const mentions=Array.isArray(article.geo_mentions)?article.geo_mentions.slice(0,12)
        .filter(row=>typeof row?.name==="string").map(row=>row.name):[];
      const fields=[article.title,article.source_name,...mentions].flatMap(forms);
      return clauses.some(group=>group.every(({terms,exclude})=>fields.some(field=>terms.some(term=>field.includes(term)))!==exclude));
    };
  }
  function normalize(input={},allowedSourceIds=[],topicIds=[]){
    const source=typeof input.source==="string"&&allowedSourceIds.includes(input.source)?input.source:"ALL";
    const period=PERIODS.includes(input.period)?input.period:"any";
    const freshness=FRESHNESS.includes(input.freshness)?input.freshness:"all";
    const topic=typeof input.topic==="string"&&topicIds.includes(input.topic)?input.topic:"ALL";
    return {source,period,freshness,topic};
  }
  function dateRange(from="",to=""){
    for(const day of [from,to]){
      if(day==="")continue;
      if(typeof day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;
      const parsed=new Date(day+"T00:00:00Z");
      if(!Number.isFinite(+parsed)||parsed.toISOString().slice(0,10)!==day)return null;
    }
    if(from&&to&&from>to)return null;
    return {from,to};
  }
  function matches(article,opts={}){
    const f=opts.filters||{};
    if(f.source&&f.source!=="ALL"&&article.source_id!==f.source)return false;
    if(f.freshness==="fresh"&&article.stale)return false;
    if(f.freshness==="stale"&&!article.stale)return false;
    if(f.topic&&f.topic!=="ALL"){
      if(typeof opts.topicFn!=="function"||!opts.topicFn(article).includes(f.topic))return false;
    }
    if(f.from||f.to){
      const range=dateRange(f.from,f.to),published=Date.parse(article.published_at||"");
      const now=Number.isFinite(opts.nowMs)?opts.nowMs:Date.now();
      if(!range||!Number.isFinite(published)||published>now)return false;
      const day=new Date(published).toISOString().slice(0,10);
      if((range.from&&day<range.from)||(range.to&&day>range.to))return false;
    }
    if(f.period&&f.period!=="any"){
      const span=PERIOD_MS[f.period];
      if(!span)return false;
      const published=Date.parse(article.published_at||"");
      const now=Number.isFinite(opts.nowMs)?opts.nowMs:Date.now();
      if(!Number.isFinite(published)||published>now||now-published>span)return false;
    }
    return true;
  }
  function filter(items,opts){return items.filter(x=>matches(x,opts))}
  const api=Object.freeze({PERIODS,FRESHNESS,normalize,dateRange,matches,filter,compileSearch});
  if(typeof window!=="undefined")window.PoliticsNewsFilters=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


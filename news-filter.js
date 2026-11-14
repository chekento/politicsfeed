"use strict";
/* Explicit, local-only RSS metadata filters. No full-text scraping, tracking or political inference. */
(function(){
  const PERIODS=Object.freeze(["any","24h","7d","30d"]);
  const FRESHNESS=Object.freeze(["all","fresh","stale"]);
  const PERIOD_MS=Object.freeze({"24h":24*3600_000,"7d":7*24*3600_000,"30d":30*24*3600_000});
  const fold=value=>String(value??"").normalize("NFKD").replace(/\p{M}/gu,"").toLocaleLowerCase("de");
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
      const term=fold((exclude?token.slice(1):token).replace(/^"|"$/g,"")).replace(/\s+/g," ").trim();
      if(term)groups[groups.length-1].push({term,exclude});
    }
    const clauses=groups.filter(group=>group.length);
    return article=>{
      if(!clauses.length)return true;
      const fields=[article.title,article.source_name].map(v=>fold(v).replace(/\s+/g," "));
      return clauses.some(group=>group.every(({term,exclude})=>fields.some(field=>field.includes(term))!==exclude));
    };
  }
  function normalize(input={},allowedSourceIds=[],topicIds=[]){
    const source=typeof input.source==="string"&&allowedSourceIds.includes(input.source)?input.source:"ALL";
    const period=PERIODS.includes(input.period)?input.period:"any";
    const freshness=FRESHNESS.includes(input.freshness)?input.freshness:"all";
    const topic=typeof input.topic==="string"&&topicIds.includes(input.topic)?input.topic:"ALL";
    return {source,period,freshness,topic};
  }
  function matches(article,opts={}){
    const f=opts.filters||{};
    if(f.source&&f.source!=="ALL"&&article.source_id!==f.source)return false;
    if(f.freshness==="fresh"&&article.stale)return false;
    if(f.freshness==="stale"&&!article.stale)return false;
    if(f.topic&&f.topic!=="ALL"){
      if(typeof opts.topicFn!=="function"||!opts.topicFn(article).includes(f.topic))return false;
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
  const api=Object.freeze({PERIODS,FRESHNESS,normalize,matches,filter,compileSearch});
  if(typeof window!=="undefined")window.PoliticsNewsFilters=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


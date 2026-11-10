"use strict";
/* PoliticsFeed party knowledge 0.1.4.
 * Text-only entity signals, never vote or party-support evidence.
 * No external APIs, no social scraping, no unverified accounts.
 */
(function(){
  const fold=(v)=>String(v??"").normalize("NFKC").toLocaleLowerCase("de").trim();
  const escaped=(text)=>text.replace(/[.*+?^$()|[\]{}\\]/g,"\\  const escaped=(text)=>text.replace(/[-/\\^$*+?.()|[\]{}]/g,"\\$&");");
  function exact(title,term){
    const query=fold(term);
    if(query.length<3)return false;
    const pattern=query.split(/\s+/).map(escaped).join("\\s+");
    return new RegExp("(?<![\\p{L}\\p{N}_-])"+pattern+"(?![\\p{L}\\p{N}_-])","u").test(fold(title));
  }
  function aliases(party){
    const all=Array.isArray(party.search_tags)?party.search_tags:[];
    return [...new Set(all.filter(t=>t.match_mode==="exact_phrase"&&t.origin&&t.term).map(t=>fold(t.term)))];
  }
  function aliasOwners(parties){
    const owners=new Map();
    for(const party of parties){
      for(const alias of aliases(party)){
        if(!owners.has(alias))owners.set(alias,new Set());
        owners.get(alias).add(party.id);
      }
    }
    return owners;
  }
  function isGeneric(name){
    return ["die partei","partei","party","bp"].includes(fold(name));
  }
  function find(title,parties,options={}){
    const owners=aliasOwners(parties),results=[];
    for(const p of parties){
      const hit=aliases(p).filter(term=>!isGeneric(term)&&owners.get(term)?.size===1&&exact(title,term));
      if(!hit.length)continue;
      results.push({
        id:p.id,name:p.official_name,country:p.country,
        matched_terms:hit,basis:"explicit_party_name_or_acronym_in_headline",
        event_verified:false,party_status_verified:p.party_status!=="not_verified",
      });
    }
    return results.slice(0,options.limit??40);
  }
  function counts(articles,parties){
    const tally=new Map();
    for(const article of articles){
      if(article.stale)continue;
      for(const hit of find(article.title,parties))
        tally.set(hit.id,(tally.get(hit.id)||0)+1);
    }
    return [...tally.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  }
  function query(party,focus="news"){
    const name=party.official_name;
    const short=party.short_name&&fold(party.short_name)!==fold(name)?" OR "+'"'+party.short_name+'"':"";
    const tail=focus==="social"?" (offizielle Social Media Kanäle OR official account)":" (Partei OR Wahl OR Parlament OR party OR election)";
    return '"'+name+'"'+short+tail+" "+(party.country==="DE"?"Deutschland":party.country);
  }
  window.PoliticsParties=Object.freeze({find,counts,aliases,query,exact});
})();

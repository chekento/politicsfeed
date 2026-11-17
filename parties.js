"use strict";
/* PoliticsFeed party knowledge 0.1.4.
 * Text-only entity signals, never vote or party-support evidence.
 * No external APIs, no social scraping, no unverified accounts.
 */
(function(){
  const fold=(v,country="")=>String(v??"").normalize("NFKC").toLocaleLowerCase(country==="TR"?"tr":"de").trim();
  const escaped=(text)=>text.replace(/[.*+?^$()|[\]{}\\]/g,(char)=>"\\"+char);
  function exact(title,term,country=""){
    const query=fold(term,country);
    if(query.length<3)return false;
    const pattern=query.split(/\s+/).map(escaped).join("\\s+");
    return new RegExp("(?<![\\p{L}\\p{N}_-])"+pattern+"(?![\\p{L}\\p{N}_-])","u").test(fold(title,country));
  }
  function aliases(party){
    const all=Array.isArray(party.search_tags)?party.search_tags:[];
    return [...new Set(all.filter(t=>t.match_mode==="exact_phrase"&&t.origin&&t.term).map(t=>fold(t.term,party.country)))];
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
    if(options.country&&options.country!=="ALL")parties=parties.filter(p=>p.country===options.country);
    const owners=aliasOwners(parties),results=[];
    for(const p of parties){
      const hit=aliases(p).filter(term=>!isGeneric(term)&&owners.get(term)?.size===1&&exact(title,term,p.country));
      if(!hit.length)continue;
      results.push({
        id:p.id,name:p.official_name,country:p.country,
        matched_terms:hit,basis:"explicit_party_name_or_acronym_in_headline",
        event_verified:false,party_status_verified:["active_verified","inactive_verified","dissolved_verified","banned_verified"].includes(p.party_status),
      });
    }
    return results.slice(0,options.limit??40);
  }
  function counts(articles,parties){
    return createMatcher(parties).counts(articles);
  }
  // Explicit immutable registry snapshot: compile once per loaded registry,
  // normalize each title once, and keep only a bounded session cache.
  function createMatcher(parties){
    const owners=aliasOwners(parties),compiled=[];
    const countryOwners=new Map();
    for(const p of parties)for(const term of aliases(p)){
      const key=p.country+"\0"+term;
      if(!countryOwners.has(key))countryOwners.set(key,new Set());
      countryOwners.get(key).add(p.id);
    }
    const normalize=(value,country="")=>fold(value,country).replace(/\s+/gu," ");
    for(const p of parties){
      const terms=aliases(p).filter(term=>term.length>=3&&!isGeneric(term))
        .map(term=>({term,value:normalize(term,p.country),globalUnique:owners.get(term)?.size===1,countryUnique:countryOwners.get(p.country+"\0"+term)?.size===1,pattern:new RegExp("(?<![\\p{L}\\p{N}_-])"+normalize(term,p.country).split(" ").map(escaped).join("\\s+")+"(?![\\p{L}\\p{N}_-])","u")}));
      if(terms.length)compiled.push({id:p.id,name:p.official_name,country:p.country,
        party_status_verified:["active_verified","inactive_verified","dissolved_verified","banned_verified"].includes(p.party_status),terms});
    }
    const cache=new Map();
    function match(title,options={}){
      const titleKey=normalize(title),turkishTitle=normalize(title,"TR"),country=options.country&&options.country!=="ALL"?options.country:"";
      const key=country+"\0"+titleKey+"\0"+turkishTitle;
      let rows=cache.get(key);
      if(!rows){
        rows=[];
        for(const p of compiled){
          if(country&&p.country!==country)continue;
          const text=p.country==="TR"?turkishTitle:titleKey;
          const hits=p.terms.filter(t=>(country?t.countryUnique:t.globalUnique)&&text.includes(t.value)&&t.pattern.test(text)).map(t=>t.term);
          if(hits.length)rows.push({id:p.id,name:p.name,country:p.country,matched_terms:hits,
            basis:"explicit_party_name_or_acronym_in_headline",event_verified:false,
            party_status_verified:p.party_status_verified});
        }
        cache.set(key,rows);if(cache.size>512)cache.delete(cache.keys().next().value);
      }
      const limit=Number.isInteger(options.limit)?Math.max(0,Math.min(200,options.limit)):40;
      return rows.slice(0,limit).map(row=>({...row,matched_terms:[...row.matched_terms]}));
    }
    function tally(articles){
    const tally=new Map();
    for(const article of articles){
      if(article.stale)continue;
      for(const hit of match(article.title))
        tally.set(hit.id,(tally.get(hit.id)||0)+1);
    }
    return [...tally.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    }
    return Object.freeze({find:match,counts:tally});
  }
  function reviewState(party,today=new Date().toISOString().slice(0,10)){
    const valid=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+"T00:00:00Z"))&&new Date(value+"T00:00:00Z").toISOString().slice(0,10)===value;
    const review=party.review||{};
    if(!valid(today)||!valid(review.last_checked_on)||!valid(review.next_check_on)||review.next_check_on<review.last_checked_on)return "unknown";
    return review.next_check_on<=today?"due":"scheduled";
  }
  function search(parties,query="",country="ALL",countryName=code=>code,options={}){
    // Latin accents are optional in lookup; Thai vowel/tone marks are letters'
    // meaningful components and must survive normalization.
    const normalize=value=>String(value??"").normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu,"$1").toLocaleLowerCase("de").replace(/ı/g,"i").trim();
    const terms=normalize(query).slice(0,500).split(/\s+/u).filter(Boolean);
    return parties.filter(p=>{
      if(country!=="ALL"&&p.country!==country)return false;
      if(options.kind&&options.kind!=="all"&&p.entity_kind!==options.kind)return false;
      if(options.review&&options.review!=="all"&&reviewState(p,options.today)!==options.review)return false;
      const fields=[p.official_name,p.short_name,...(p.aliases||[]),...(p.search_tags||[]).map(x=>x.term),p.country,countryName(p.country)].map(normalize);
      return terms.every(term=>fields.some(value=>value.includes(term)));
    });
  }
  function query(party,focus="news"){
    const name=party.official_name;
    const short=party.short_name&&fold(party.short_name)!==fold(name)?" OR "+'"'+party.short_name+'"':"";
    const tail=focus==="social"?" (offizielle Social Media Kanäle OR official account)":" (Partei OR Wahl OR Parlament OR party OR election)";
    return '"'+name+'"'+short+tail+" "+(party.country==="DE"?"Deutschland":party.country);
  }
  window.PoliticsParties=Object.freeze({find,counts,aliases,query,exact,createMatcher,search,reviewState});
})();



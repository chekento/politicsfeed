"use strict";
/* Explicit, local-only RSS metadata filters. No full-text scraping, tracking or political inference. */
(function(){
  const PERIODS=Object.freeze(["any","24h","7d","30d"]);
  const FRESHNESS=Object.freeze(["all","fresh","stale"]);
  const PERIOD_MS=Object.freeze({"24h":24*3600_000,"7d":7*24*3600_000,"30d":30*24*3600_000});
  function forms(value){
    const text=String(value??"").replace(/[\u00ad\u200b\u200c\u200d]/g,"").toLocaleLowerCase("de");
    const plain=x=>x.normalize("NFKD").replace(/\p{M}/gu,"").replace(/ß/g,"ss")
      .replace(/[\p{Pd}\u2212]/gu," ").replace(/\s+/g," ").trim();
    return [...new Set([plain(text),plain(text.replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue"))])];
  }
  // Compile once per search, never once per headline. User input is never a regex.
  function compileSearch(query=""){
    const tokens=String(query).slice(0,500).match(/-?"[^"]*"|-?[^\s"|]+|\|/gu)||[];
    const groups=[[]];
    for(const token of tokens){
      if(token==="OR"||token==="ODER"||token==="|"){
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
      const fields=[article.title,article.source_name,globalThis.HeadlineReader?.lookup(article),...mentions].flatMap(forms);
      return clauses.some(group=>group.every(({terms,exclude})=>fields.some(field=>terms.some(term=>acronyms.has(term)?field.split(/[^\p{L}\p{N}]+/u).includes(term):field.includes(term)))!==exclude));
    };
  }
  // Keep the original search and join each safe literal translation word with AND.
  // Advanced queries are intentionally excluded: rewriting their logic would be ambiguous.
  function expandSearch(query,translation){
    const q=String(query??"").trim(),t=String(translation??"").trim();
    if(!q||q.length>160||/["|]|(?:^|\s)-|(?:^|\s)(?:OR|ODER)(?:$|\s)/u.test(q)||!t||t.length>240)return "";
    if(forms(q)[0]===forms(t)[0])return q;
    const words=t.replace(/["|]/g," ").split(/\s+/u).filter(Boolean).map(w=>'"'+w+'"');
    const out=q+" ODER "+words.join(" ");
    return words.length&&out.length<=500?out:"";
  }
  const acronyms=new Set(["ki","ai","eu","uk","us","usa","un","uno","afd","spd","cdu","csu","fdp","bsw","gop","nato"]);
  const officialPolitics=/^(?:bt-|parl-de-|breg(?:-|$)|us-(?:congress-|govinfo-|(?:npr|pbs|cbs)-politics)|gb-(?:parliament-|uk-legislation|uk-parliament|bbc-politics)|(?:gb|us|au)-guardian-politics|ca-cbc-politics|ts-politics)/;
  const policyWords=/\b(?:politik\w*|politic\w*|politique\w*|bundestag\w*|bundesrat\w*|kanzler\w*|[a-z]*regierung\w*|[a-z]*minister\w*|[a-z]*gesetz\w*|[a-z]*parlament\w*|[a-z]*wahl(?:en|kampf|recht)?|landtag\w*|abgeordnet\w*|koalition\w*|stadtrat\w*|gemeinderat\w*|haushalt\w*|opposition|demokrati\w*|geopolit\w*|prasident\w*|gouvernement|gobierno|government\w*|president\w*|congress\w*|congres\w*|parliament\w*|senat\w*|election\w*|electoral|elecciones|legislat\w*|governor\w*|cabinet|white house|house of commons|policy|diploma[ct]\w*|coalition|referendum|nato|eu|spd|cdu|csu|afd|fdp|bsw|grunen?|labour|republicans?|democrats?)\b/;
  const euPolitics=new Set("at-standard at-presse dk-dr es-diario fi-hs fr-lemonde fr-figaro gr-reporter hr-total hu-today ie-rte it-ansa it-repubblica nl-nos nl-dutch nl-nu pt-observador ro-digi ro-hotnews si-gov ee-parl lt-gov it-gov se-riksdag-news".split(" "));
  const institutions=new Set("governo legge elezioni deputati manovra parlamento kabinet regering verkiezingen kamer valdagen folketinget riksdagen riksdag regeringens eduskunta hallitus sejm sejmu rzad wybory parlamentarnych vlada snemovna volby kormany orszaggyules valasztas guvern guvernul alegeri presedinte правителство парламент избори κυβερνηση βουλη εκλογες πρωθυπουργος vlade sabor saboru volitve izbori seimas seimo vyriausybe rinkimai saeima velesanas valitsus riigikogu valimised parlament elezzjoni".split(" "));
  function political(article){
    const normalized=forms(article.title)[0];
    return (!article.imported&&(officialPolitics.test(article.source_id||"")||euPolitics.has(article.source_id)))
      ||policyWords.test(normalized)||normalized.split(/[^\p{L}]+/u).some(word=>institutions.has(word));
  }
  const stop=new Set(("nach oder aber eine einer einen einem eines sein seine mehr sind wird werden wurde unter auch gegen uber durch uberblick hier diese dieser diesen dieses ihre ihren ihrer beim soll wollen jetzt schon erste neuen neue heute kann warum dass sich geht gibt sagt noch zwei drei viele immer weiter damit from that with this their into have will says over about what after when more than news other year pour dans avec cette plus sont para desde como sobre").split(" "));
  const words=title=>new Set((forms(title)[0].match(/\p{L}{4,}/gu)||[]).filter(w=>!stop.has(w)));
  function host(a){try{const u=new URL(a.url);return u.protocol==="https:"&&!u.username&&!u.password?u.hostname.replace(/^www\./,""):""}catch{return ""}}
  function related(article,pool){
    const source=host(article),keys=words(article.title),title=forms(article.title)[0];
    const seen=new Set([title]),rows=[];
    for(const a of pool){
      if(a.imported||a.stale||article.id===a.id||a.source_id===article.source_id||a.source_name&&article.source_name===a.source_name)continue;
      const site=host(a);
      if(!site||site===source||site.endsWith("."+source)||source.endsWith("."+site))continue;
      const other=forms(a.title)[0];if(seen.has(other))continue;
      const shared=[...words(other)].filter(w=>keys.has(w));
      if(shared.length<2&&!shared.some(w=>w.length>=12))continue;
      rows.push({article:a,words:shared});seen.add(other);
    }
    return rows.sort((a,b)=>b.words.length-a.words.length||String(b.article.published_at||"").localeCompare(a.article.published_at||"")).slice(0,6);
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
  // Keep the remaining chronological list intact. Never elevate stale, undated
  // or informational directory items simply because a feed regenerated today.
  function briefing(rows,checkedAt){
    const snapshot=Date.parse(checkedAt);
    if(!Number.isFinite(snapshot))return rows;
    const featured=[],publishers=new Set(),titles=new Set(),domains=new Set();
    for(const row of rows){
      const a=row.article,stamp=Date.parse(a.published_at),site=host(a);
      if(!site||a.stale||!Number.isFinite(stamp)||stamp>snapshot+300000||snapshot-stamp>86400000)continue;
      if(/^be-fin-(haushalt|steuern|vermoegen|personal)$/.test(a.source_id)||!political(a))continue;
      const title=forms(a.title)[0];
      if(titles.has(title)||publishers.has(a.source_id)||domains.has(site))continue;
      featured.push(row);domains.add(site);titles.add(title);publishers.add(a.source_id);
      if(featured.length===6)break;
    }
    return featured.concat(rows.filter(r=>!featured.includes(r)));
  }
  const api=Object.freeze({briefing,PERIODS,FRESHNESS,normalize,dateRange,matches,filter,compileSearch,expandSearch,related,political});
  if(typeof window!=="undefined")window.PoliticsNewsFilters=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();


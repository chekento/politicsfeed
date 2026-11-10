"use strict";
/* PoliticsFeed 0.1.8-alpha · explainable user-controlled priority ordering.
 * This is an order of SOURCE HEADLINES, never a finding of importance,
 * truth, voter support, party popularity or event identity.
 * No profiles, click histories, tracking, paid APIs or external requests.
 */
(function(){
  const MODES=Object.freeze(["latest","general","personal"]);
  const TOPICS=Object.freeze([
    {id:"election",name:"Wahlen"},
    {id:"parliament",name:"Parlament & Recht"},
    {id:"economy",name:"Haushalt & Wirtschaft"},
    {id:"foreign",name:"Außenpolitik"},
    {id:"climate",name:"Klima & Energie"},
    {id:"local",name:"Kommunalpolitik"}
  ]);
  const BASE=Object.freeze({freshness:4,breadth:2,official:1,topics:4,locality:2});
  const GENERAL=Object.freeze({freshness:5,breadth:3,official:1,topics:0,locality:0});
  const clamp=(value,max=5)=>Math.min(max,Math.max(0,Number.isFinite(Number(value))?Math.round(Number(value)):0));
  const normalized=(value)=>String(value??"").normalize("NFKC").toLocaleLowerCase("de").trim();
  function terms(value){
    const input=Array.isArray(value)?value:String(value||"").split(/[,;\n]/);
    return [...new Set(input.map(x=>String(x).normalize("NFKC").trim().slice(0,50))
      .filter(x=>x.length>=3&&x.length<=50).map(x=>x.toLocaleLowerCase("de")))].slice(0,8);
  }
  function preferences(input={}){
    const weights={};
    for(const key of Object.keys(BASE))weights[key]=clamp(input.weights?.[key]??BASE[key]);
    const topics=[...new Set((Array.isArray(input.topics)?input.topics:[])
      .filter(id=>TOPICS.some(item=>item.id===id)))].slice(0,TOPICS.length);
    return {mode:MODES.includes(input.mode)?input.mode:"latest",weights,topics,
      keywords:terms(input.keywords),focusCountries:[...new Set((Array.isArray(input.focusCountries)?input.focusCountries:[])
      .filter(c=>typeof c==="string"&&/^[A-Z]{2}$/.test(c)))].slice(0,8)};
  }
  function published(value){
    const stamp=Date.parse(value||"");
    return Number.isFinite(stamp)?stamp:0;
  }
  // A missing, future-dated or old timestamp never becomes a "new" claim.
  function freshness(ageHours){
    if(!Number.isFinite(ageHours)||ageHours<0||ageHours>96)return 0;
    return Math.round(10*(1-ageHours/96)*10)/10;
  }
  function contains(title,term){
    const t=normalized(title),q=normalized(term);
    if(q.length<3)return false;
    let start=0;
    while((start=t.indexOf(q,start))!==-1){
      const before=start===0?" ":t[start-1],after=t[start+q.length]||" ";
      if(!/[\p{L}\p{N}_-]/u.test(before)&&!/[\p{L}\p{N}_-]/u.test(after))return true;
      start+=q.length;
    }
    return false;
  }
  function buildTopicBreadth(items,topicFn,sourceHosts,referenceMs){
    const publishers=new Map();
    for(const article of items){
      if(article.stale)continue;
      const when=published(article.published_at);
      if(!when||referenceMs-when<0||referenceMs-when>96*3600_000)continue;
      // Count one publisher host once, regardless of the number of feeds it offers.
      const host=sourceHosts.get(article.source_id);
      if(!host)continue;
      for(const topic of topicFn(article)){
        if(!publishers.has(topic))publishers.set(topic,new Set());
        publishers.get(topic).add(host);
      }
    }
    return publishers;
  }
  function rank(items,opts={}){
    const prefs=preferences(opts);
    const topicFn=typeof opts.topicFn==="function"?opts.topicFn:()=>[];
    const ref=published(opts.checkedAt)||Date.now();
    const sourceHosts=new Map((opts.sources||[]).map(s=>[s.id,s.site||s.id]));
    const counts=buildTopicBreadth(items,topicFn,sourceHosts,ref);
    const weights=prefs.mode==="general"?GENERAL:prefs.weights;
    const scored=items.map((article,index)=>{
      const time=published(article.published_at);
      if(prefs.mode==="latest")return {article,score:null,reasons:[],index};
      const topics=topicFn(article);
      const parts=[];
      const recency=time?freshness((ref-time)/3_600_000):0;
      const freshnessPoints=recency*weights.freshness;
      if(freshnessPoints)parts.push({factor:"Aktualität",points:freshnessPoints,
        detail:Math.max(0,Math.floor((ref-time)/3_600_000))+" Stunden seit Veröffentlichungszeit"});
      const hosts=Math.max(0,...topics.map(t=>counts.get(t)?.size||0));
      const breadthPoints=Math.min(3,Math.max(0,hosts-1))*weights.breadth;
      if(breadthPoints)parts.push({factor:"Themenbreite",points:breadthPoints,
        detail:hosts+" unterschiedliche Publisher mit thematisch verwandten Stichworten (keine Ereignisbestätigung)"});
      const officialPoints=article.type==="official"?weights.official:0;
      if(officialPoints)parts.push({factor:"Amtliche Quelle",points:officialPoints,
        detail:"Quellentyp: Institution; kein Qualitäts- oder Wahrheitsurteil"});
      if(prefs.mode==="personal"){
        const topicHits=topics.filter(t=>prefs.topics.includes(t));
        const keywordHits=prefs.keywords.filter(term=>contains(article.title,term));
        const interestPoints=(topicHits.length?Math.min(2,topicHits.length):0)*weights.topics
          +(keywordHits.length?Math.min(2,keywordHits.length):0)*weights.topics;
        if(interestPoints)parts.push({factor:"Meine Themen",points:interestPoints,
          detail:[...topicHits,...keywordHits].join(", ")+" · ausschließlich selbst gewählte Stichwörter"});
        const local=prefs.focusCountries.includes(article.country)?weights.locality*2:0;
        if(local)parts.push({factor:"Mein Länderfokus",points:local,detail:article.country+" · selbst ausgewähltes Land"});
      }
      const score=Math.round(parts.reduce((sum,p)=>sum+p.points,0)*10)/10;
      return {article,score,reasons:parts,index};
    });
    scored.sort((a,b)=>{
      if(Boolean(a.article.stale)!==Boolean(b.article.stale))return a.article.stale?1:-1;
      if(prefs.mode!=="latest"&&b.score!==a.score)return b.score-a.score;
      const delta=published(b.article.published_at)-published(a.article.published_at);
      if(delta)return delta;
      return a.index-b.index;
    });
    return scored;
  }
  function topicDigest(rows,topicFn){
    // Ranked headline order drives the first/top match for each topic.
    // Counts are visible headline mentions, NOT confirmed separate events.
    const buckets=new Map();
    for(const row of rows){
      if(row.article.stale)continue;
      for(const id of topicFn(row.article)){
        if(!TOPICS.some(t=>t.id===id))continue;
        if(!buckets.has(id))buckets.set(id,{
          id,name:TOPICS.find(t=>t.id===id).name,
          title_count:0,leading_article:row.article,leading_score:row.score
        });
        buckets.get(id).title_count++;
      }
    }
    return [...buckets.values()];
  }
  window.PoliticsRanking=Object.freeze({MODES,TOPICS,BASE,GENERAL,preferences,rank,topicDigest,contains,freshness,terms});
})();

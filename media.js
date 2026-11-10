"use strict";
/* PoliticsFeed media discovery: outbound search hyperlinks only, no SDK/API.
 * Direct Wikipedia article links MUST come from independently checked records.
 */
(function(){
  const clean=(value)=>String(value??"").normalize("NFKC").replace(/\s+/g," ").trim();
  const allowedWiki=(value)=>{
    try{
      const url=new URL(value);
      return url.protocol==="https:"&&
        /^([a-z-]{2,12})\.wikipedia\.org$/i.test(url.hostname)&&
        url.pathname.startsWith("/wiki/")&&!url.username&&!url.password;
    }catch{return false;}
  };
  function wikiArticle(party,registry){
    const links=Array.isArray(registry?.direct_article_links)?registry.direct_article_links:[];
    const found=links.find(link=>link.party_id===party.id&&link.status==="verified_article_link"&&
      typeof link.verified_on==="string"&&link.verification==="public_wikipedia_article_page_checked"&&allowedWiki(link.url));
    return found?{url:found.url,article_title:found.article_title,language:found.language,verified_on:found.verified_on}:null;
  }
  function wikiSearch(party,language="de"){
    const lang=/^[a-z]{2,3}$/.test(language)?language:"de";
    const query=[clean(party.official_name),party.country||""].filter(Boolean).join(" ");
    return "https://"+lang+".wikipedia.org/w/index.php?search="+encodeURIComponent(query);
  }
  function youtubeQuery(party,topic,time,custom="",year=new Date().getFullYear()){
    if(!party||!party.official_name)throw Error("Party name missing");
    const lang=party.country==="DE"?"de":"en";
    const field="terms_"+lang,context=clean(topic?.[field]||"");
    const scoped=clean(time?.["suffix_"+lang]||"").replaceAll("{year}",String(year));
    const additional=clean(custom).slice(0,70);
    // Full name is quoted to prevent accidental conflation of short acronyms.
    const basic='"'+clean(party.official_name).replace(/"/g,"")+'"';
    const geography=clean(party.country||"");
    return [basic,context,scoped,geography,additional].filter(Boolean).join(" ").slice(0,340);
  }
  function youtubeSearch(party,topic,time,custom="",year){
    const q=youtubeQuery(party,topic,time,custom,year);
    return "https://www.youtube.com/results?search_query="+encodeURIComponent(q);
  }
  function directWikiCounts(parties,registry){
    return parties.filter(p=>Boolean(wikiArticle(p,registry))).length;
  }
  window.PoliticsMedia=Object.freeze({wikiArticle,wikiSearch,youtubeSearch,youtubeQuery,directWikiCounts,allowedWiki});
})();

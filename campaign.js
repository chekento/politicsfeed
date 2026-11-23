"use strict";
(function(){
  const kinds=["programme","short","statement","principles","profile","debate"];
  const text=(s,max)=>typeof s==="string"&&s.trim().length>0&&s.length<=max;
  function validate(data,countries,{day,https}){
    if(data?.schema!==1 || !day(data.checked_on) || !Array.isArray(data.elections) ||
       !data.elections.length || data.elections.length>500)throw Error("campaign archive");
    const ids=new Set();
    for(const e of data.elections){
      if(!e || !/^[a-z0-9-]{1,70}$/.test(e.id) || ids.has(e.id) || !(e.country==="EU"||countries.includes(e.country)) ||
         !day(e.start)||!day(e.end)||e.start>e.end || !["de","en","fr","es"].every(l=>text(e.name?.[l],140)) ||
         !https(e.source)||!https(e.roster)||!Array.isArray(e.entries)||e.entries.length>1000)throw Error("campaign election");
      ids.add(e.id);
      const urls=new Set();
      for(const entry of e.entries){
        if(!entry || !kinds.includes(entry.kind) || !text(entry.label,250) || (entry.name!==undefined && !text(entry.name,350)) || !https(entry.url) || urls.has(entry.url) ||
           (entry.kind==="debate" && !day(entry.date)) || (entry.date!==undefined && !day(entry.date)) ||
           (entry.format!==undefined && entry.format!=="pdf"))throw Error("campaign material");
        urls.add(entry.url);
      }
    }
    return data;
  }

  function render(data){
    const panel=E("section","panel campaign-panel");
    panel.append(E("h2","",L("campTab")));
    if(!data){panel.append(info(L("instNoEdition")));return panel}
    const elections=[...data.elections].sort((a,b)=>b.start.localeCompare(a.start));
    const lang=uiLocale().split("-")[0];
    const title=e=>e.name[lang]||e.name.en;
    function selector(label,id){
      const field=E("label","inst-field",label),input=E("select","field");
      input.id=id;field.append(input);controls.append(field);return input;
    }
    const controls=E("div","inst-controls");
    const pick=selector(L("campElection"),"camp-election"),filter=selector(L("campType"),"camp-type");
    for(const e of elections)pick.append(new Option(title(e),e.id));
    const initial=elections.find(e=>e.id===state.campaignElection)||elections[0];
    pick.value=initial.id;
    const field=E("label","inst-field",L("campSearch")),search=E("input","field");
    search.type="search";search.value=state.campaignSearch||"";field.append(search);controls.append(field);
    const results=E("ul","campaign-entries"),count=E("p","note");
    count.setAttribute("role","status");
    const sources=E("div","inst-actions"),edition=E("p","note");
    panel.append(controls,count,results,sources,edition);
    function normalize(s){return s.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase(uiLocale())}
    function paint(){
      const e=elections.find(item=>item.id===pick.value),query=normalize(search.value.trim());
      const rows=e.entries.filter(r=>(filter.value==="all"||filter.value===r.kind)&&normalize(r.label+" "+(r.name||"")).includes(query))
        .sort((a,b)=>a.label.localeCompare(b.label,uiLocale()) || a.kind.localeCompare(b.kind));
      count.textContent=L("campCount",{count:rows.length});results.replaceChildren();
      for(const row of rows){
        const li=E("li"),link=A(row.label,row.url,"inst-headline");
        const publisher=new URL(row.url).hostname.replace(/^www\./,"");
        const metadata=[L("campKind"+row.kind),publisher];
        if(row.format)metadata.push("PDF");
        if(row.date)metadata.push(new Intl.DateTimeFormat(uiLocale(),{dateStyle:"medium",timeZone:"UTC"}).format(new Date(row.date+"T00:00:00Z")));
        li.append(link);
        if(row.name)li.append(E("span","campaign-name",row.name));
        li.append(E("small","",metadata.join(" · ")));results.append(li);
      }
      if(!rows.length)results.append(E("li","empty",L("campEmpty")));
      sources.replaceChildren(A(L("campSources"),e.source,"external"),A(L("campElectionSource"),e.roster,"external"));
      edition.textContent=L("campEdition",{date:new Intl.DateTimeFormat(uiLocale(),{dateStyle:"medium",timeZone:"UTC"}).format(new Date(data.checked_on+"T00:00:00Z"))});
    }
    function setFilters(){
      const e=elections.find(item=>item.id===pick.value);
      filter.replaceChildren(new Option(L("campAll"),"all"));
      for(const k of kinds)if(e.entries.some(r=>r.kind===k))filter.append(new Option(L("campKind"+k),k));
      filter.value=Array.from(filter.options).some(o=>o.value===state.campaignType)?state.campaignType:"all";
    }
    pick.onchange=()=>{state.campaignElection=pick.value;state.campaignType="all";state.campaignSearch=search.value="";setFilters();paint()};
    filter.onchange=()=>{state.campaignType=filter.value;paint()};
    search.oninput=()=>{state.campaignSearch=search.value;paint()};
    setFilters();paint();
    return panel;
  }
  const api=Object.freeze({validate,render});
  if(typeof module==="object"&&module.exports)module.exports=api;
  else window.PoliticsCampaign=api;
})();

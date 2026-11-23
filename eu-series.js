"use strict";
(function(){
  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const percentage = value => Number.isFinite(value) && value >= 0 && value <= 100;
  const text = (value, limit) => typeof value === "string" && value.trim().length > 0 && value.length <= limit;
  const sameKeys = (left, right) => Object.keys(left).length === right.length && right.every(k=>Object.hasOwn(left,k));

  function validate(data, europe, countries, {day, https}){
    if(!europe || data?.schema !== 1 || !day(data.checked_on) || !https(data.source) ||
       !object(data.terms) || !object(data.turnout) || !object(data.provisional) ||
       !Object.keys(data.terms).length || Object.keys(data.terms).some(t=>!europe.editions.some(e=>e.term===t))) throw Error("EU series");
    const years=Object.keys(data.turnout);
    if(years.length>100 || years.some(year=>!/^\d{4}$/.test(year))) throw Error("EU turnout years");
    for(const values of Object.values(data.turnout)){
      if(!object(values) || !Object.keys(values).length || Object.entries(values).some(([code,value])=>
        (code!=="EU" && !countries.includes(code)) || !percentage(value))) throw Error("EU turnout");
    }
    for(const [year,codes] of Object.entries(data.provisional)){
      if(!Object.hasOwn(data.turnout,year) || !Array.isArray(codes) || new Set(codes).size!==codes.length ||
         codes.some(code=>!Object.hasOwn(data.turnout[year],code))) throw Error("EU provisional turnout");
    }
    for(const period of europe.editions){
      if(!Object.hasOwn(data.terms,period.term)){
        if(period.term.slice(0,4)<=data.checked_on.slice(0,4))throw Error("EU series missing term");
        continue;
      }
      const detail=data.terms[period.term], members=Object.keys(period.countries), scopes=["EU",...members];
      const turnout=data.turnout[period.term.slice(0,4)];
      if(!object(detail?.lists) || !sameKeys(detail.lists,members) || !object(detail.representation) ||
         !sameKeys(detail.representation,scopes) || !object(turnout) || !sameKeys(turnout,scopes)) throw Error("EU series coverage");
      for(const parts of Object.values(detail.representation)){
        if(!object(parts) || !sameKeys(parts,["men","women","x"])) throw Error("EU representation");
        const values=Object.values(parts);
        if(values.some(v=>v!==null&&!percentage(v)) || Math.abs(values.reduce((a,v)=>a+(v??0),0)-100)>1.001) throw Error("EU representation");
      }
      for(const [code,rows] of Object.entries(detail.lists)){
        if(!Array.isArray(rows) || !rows.length || rows.length>500) throw Error("EU national lists");
        const ids=new Set();
        let total=0;
        for(const row of rows){
          if(!row || !text(row.id,32) || ids.has(row.id) || !text(row.label,600) ||
             (row.name!==undefined && !text(row.name,600)) || (row.coalition!==undefined && typeof row.coalition!=="boolean") ||
             !Number.isInteger(row.seats) || row.seats<0 || (row.votes!==null && !percentage(row.votes))) throw Error("EU list result");
          total+=row.seats;ids.add(row.id);
        }
        if(total!==Object.values(period.countries[code]).reduce((a,v)=>a+v,0))throw Error("EU national seat total");
      }
    }
    return data;
  }

  function history(data,metric,scope){
    const rows=[];
    if(metric==="turnout"){
      for(const [year,values] of Object.entries(data.turnout)){
        if(!Object.hasOwn(values,scope))continue;
        rows.push({year,value:values[scope],eu:values.EU??null,provisional:data.provisional[year]?.includes(scope)===true,
          euProvisional:data.provisional[year]?.includes("EU")===true});
      }
    }else if(["women","men","x"].includes(metric)){
      for(const [term,values] of Object.entries(data.terms)){
        if(!Object.hasOwn(values.representation,scope))continue;
        rows.push({year:term.slice(0,4),value:values.representation[scope][metric],eu:values.representation.EU[metric]});
      }
    }
    return rows.sort((a,b)=>b.year.localeCompare(a.year));
  }
  const api=Object.freeze({validate,history});
  if(typeof module==="object" && module.exports)module.exports=api;
  else window.PoliticsEuropeanSeries=api;
})();

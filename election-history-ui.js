"use strict";
(function(){
  function render(code,current,context){
    const p=E("details","panel election-history-panel");
    p.append(E("summary","","Historische Wahlergebnisse"),E("p","note","Archivstände der unteren oder einzigen Parlamentskammer. Abweichende Wahlbezeichnungen sind keine bestätigte Parteiidentität. Sitzverteilungen belegen keine Regierungskoalition."));
    const status=E("p","note");status.setAttribute("role","status");
    const output=E("div","election-history-content");
    const endpoint=context.historyEndpoint?.();
    const native=location.hostname==="appassets.androidplatform.net";
    const load=B("Historische Daten abrufen",async()=>{
      const host=context.historyEndpoint?.();
      if(!host||native)return;
      load.disabled=true;status.textContent="Archiv wird geprüft und geladen …";
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
      try{
        const data=await window.PoliticsElectionHistory.fetchCountry(host,code,context.countries,{signal:controller.signal});
        if(!p.isConnected)return;
        if(!data){output.replaceChildren();status.textContent="Für dieses Land liegt im bereitgestellten Archiv kein Eintrag vor.";return;}
        show(data);status.textContent="Archivpaket validiert. Quellenstände können historisch oder vorläufig sein.";
      }catch(error){
        if(p.isConnected)status.textContent="Archivabruf fehlgeschlagen oder Paket nicht freigegeben. Der bisherige Datenstand bleibt erhalten.";
      }finally{clearTimeout(timeout);load.disabled=false;}
    },"btn outline");
    load.disabled=!endpoint||native;
    if(native)status.textContent="Der separate Archivabruf ist in dieser Android-Version noch nicht freigeschaltet.";
    else if(!endpoint)status.textContent="Für den Archivabruf muss ein Live-Datenserver eingerichtet sein.";
    p.append(load,status,output);
    const number=n=>n===null?"Unbekannt":n.toLocaleString(context.locale);
    function show(data){
      output.replaceChildren();
      const heading=E("h3","","Wahl- und Quellenstände");
      const dates=E("p","note",data.revisions.length+" Fassungen · "+new Set(data.revisions.map(e=>e.record.id)).size+" Wahlen");
      output.append(heading,dates);
      const rows=[...data.revisions].sort((a,b)=>b.record.start.localeCompare(a.record.start)||b.observed_on.at(-1).localeCompare(a.observed_on.at(-1)));
      const from=E("select","field"),to=E("select","field");
      from.setAttribute("aria-label","Historischen Ausgangsstand auswählen");to.setAttribute("aria-label","Vergleichsstand auswählen");
      rows.forEach((e,i)=>{
        const label=e.record.start+" · Quelle "+e.observed_on.at(-1)+(e.record.provisional?" · vorläufig":"")+" · Fassung "+(i+1);
        from.append(new Option(label,String(i)));to.append(new Option(label,String(i)));
      });
      if(current){to.append(new Option("Derzeit geladener Wahlbericht · "+current.start,"current"));to.value="current";}
      else if(rows.length>1)from.value=String(rows.length-1);
      const controls=E("div","election-history-controls");
      const left=E("label","","Ausgangsstand"),right=E("label","","Vergleichsstand");left.append(from);right.append(to);controls.append(left,right);
      output.append(controls);
      const body=E("div","election-history-diff");output.append(body);
      function paint(){
        body.replaceChildren();
        const a=rows[Number(from.value)]?.record,b=to.value==="current"?current:rows[Number(to.value)]?.record;
        if(!a||!b)return;
        const result=window.PoliticsElectionHistory.compareResults(a,b);
        body.append(E("p","note",result.kind==="same_election_revision"?"Vergleich von Fassungen derselben Wahl; Unterschiede sind nicht automatisch eine amtlich bestätigte Korrektur.":"Vergleich verschiedener Wahlen anhand exakt gleicher Quellbezeichnungen; keine automatische Parteienidentifikation."));
        if(a.provisional||b.provisional)body.append(E("p","warning","Mindestens ein Ergebnisstand ist als vorläufig gekennzeichnet."));
        const table=E("table","data-table election-history-table");table.append(E("caption","","Sitzangaben laut Quelle"));
        const head=table.createTHead().insertRow();
        for(const label of ["Quellbezeichnung","Ausgang","Vergleich","Differenz"]){const th=E("th","",label);th.scope="col";head.append(th);}
        const tb=table.createTBody();
        for(const row of result.rows){
          const tr=tb.insertRow(),th=E("th","",row.name);th.scope="row";tr.append(th);
          tr.append(E("td","",row.before_listed?number(row.before):"Nicht erfasst"),E("td","",row.after_listed?number(row.after):"Nicht erfasst"),E("td","",row.delta===null?"—":(row.delta>0?"+":"")+number(row.delta)));
        }
        body.append(table);
        const graph=E("div","election-history-bars");graph.append(E("h4","","Sitzverteilung des Vergleichsstands"));
        const max=Math.max(1,...b.rows.map(r=>r.seats??0));
        for(const row of [...b.rows].sort((x,y)=>(y.seats??-1)-(x.seats??-1)).slice(0,20)){
          const line=E("div","election-history-bar");line.append(E("span","",row.name));
          if(row.seats!==null){const bar=E("progress");bar.max=max;bar.value=row.seats;bar.setAttribute("aria-label",row.name+" · "+number(row.seats));line.append(bar);}
          line.append(E("strong","",number(row.seats)));graph.append(line);
        }
        if(b.rows.length>20)graph.append(E("p","note","Diagramm zeigt die ersten 20 Gruppen nach Sitzanzahl; Tabelle enthält alle."));
        body.append(graph);
        const source=r=>{const chamber=r.id.split("-").slice(0,2).join("-");return "https://data.ipu.org/parliament/"+r.country+"/"+chamber+"/election/"+r.id+"/";};
        body.append(A("Quelle des Ausgangsstands ↗",source(a),"btn outline"),A("Quelle des Vergleichsstands ↗",source(b),"btn outline"));
      }
      from.addEventListener("change",paint);to.addEventListener("change",paint);paint();
      output.append(E("p","note","Inter-Parliamentary Union · Parline"),A("CC BY-NC-SA 4.0",data.licence,"external"));
    }
    return p;
  }
  window.PoliticsElectionHistoryUI=Object.freeze({render});
})();

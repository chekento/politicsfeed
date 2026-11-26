"use strict";
// Append-only archive preview. No production writes or inferred political events.
function appendCabinetHistory(history,current,archivedOn){
 const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==="object"?Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])])):value;
 const fingerprint=s=>JSON.stringify(canonical({...s,members:[...s.members].sort((a,b)=>a.office_id.localeCompare(b.office_id))}));
 if(archivedOn<history.checked_on||current.checked_on>archivedOn)throw Error("Archive observation chronology");
 const entries=[...history.entries],added=[];
 for(const s of current.snapshots){
  const prior=entries.filter(e=>e.snapshot.country===s.country);
  if(prior.some(e=>e.snapshot.source_checked_on>s.source_checked_on))throw Error("Older country snapshot: "+s.country);
  if(prior.some(e=>fingerprint(e.snapshot)===fingerprint(s)))continue;
  const prefix=s.country.toLowerCase()+"-"+s.source_checked_on+"-r";
  const revision=Math.max(0,...prior.filter(e=>e.archive_id.startsWith(prefix)).map(e=>Number(e.archive_id.slice(prefix.length))))+1;
  const entry={archive_id:prefix+revision,archived_on:archivedOn,snapshot:s};
  entries.push(entry);added.push(entry.archive_id);
 }
 return {history:{...history,checked_on:added.length?archivedOn:history.checked_on,entries:entries.sort((a,b)=>a.archive_id.localeCompare(b.archive_id))},added};
}
module.exports={appendCabinetHistory};
if(require.main===module){
 const fs=require("node:fs"),g=require("../governments.js"),{codes}=require("../config/countries.json");
 const [historyFile,currentFile,archivedOn]=process.argv.slice(2);
 if(!historyFile||!currentFile||!/^\d{4}-\d{2}-\d{2}$/.test(archivedOn||""))throw Error("Usage: node scripts/archive_cabinet_snapshots.cjs HISTORY.json CURRENT.json YYYY-MM-DD");
 const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
 const result=appendCabinetHistory(g.loadCabinetHistory(read(historyFile),codes),g.loadCabinets(read(currentFile),codes),archivedOn);
 g.loadCabinetHistory(result.history,codes);
 console.error(result.added.length+" new archival observations; no events inferred");
 process.stdout.write(JSON.stringify(result.history,null,2)+"\n");
}

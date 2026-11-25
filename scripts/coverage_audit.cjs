"use strict";
// Offline deterministic coverage audit. Never activates feeds or contacts providers.
function buildCoverage(countries, sources, parties, discovery) {
  const fail = m => {throw new Error(m)};
  if (!Array.isArray(countries.codes) || !countries.codes.length) fail("Invalid country catalogue");
  const codes = new Set(countries.codes);
  if (codes.size !== countries.codes.length || [...codes].some(x=>typeof x!=="string" || !/^[A-Z]{2}$/.test(x))) fail("Invalid or duplicate country code");
  if (!Array.isArray(sources.sources) || !Array.isArray(parties.country_rows) || !Array.isArray(discovery.candidates)) fail("Invalid input catalogue");
  const rows = new Map([...codes].sort().map(country=>[country,{country,active_feeds:0,disabled_feeds:0,party_candidates:0,party_register_audited:false,discovery_ids:[]}]));
  const sourceIds=new Set(), partyCodes=new Set(), discoveryIds=new Set();
  let globalActive=0, globalDiscovery=0;
  for (const s of sources.sources) {
    if (typeof s.id!=="string" || !s.id.trim() || sourceIds.has(s.id) || typeof s.enabled!=="boolean") fail("Invalid or duplicate feed: "+s.id);
    sourceIds.add(s.id);
    if (s.country==="GLOBAL"){if(s.enabled)globalActive++;continue;}
    const row=rows.get(s.country); if(!row) fail("Unknown feed country: "+s.country);
    row[s.enabled?"active_feeds":"disabled_feeds"]++;
  }
  for(const p of parties.country_rows){
    const row=rows.get(p.country);
    if(!row || partyCodes.has(p.country) || !Number.isSafeInteger(p.candidate_records) || p.candidate_records<0)fail("Invalid party coverage: "+p.country);
    partyCodes.add(p.country);
    row.party_candidates=p.candidate_records;
    row.party_register_audited=p.coverage_status==="fully_covered";
  }
  if(partyCodes.size!==codes.size)fail("Incomplete party coverage matrix");
  for(const c of discovery.candidates){
    if(typeof c.id!=="string"||!c.id.trim()||discoveryIds.has(c.id)||c.enabled!==false||c.status!=="discovery"||c.rights_status!=="review_required"||typeof c.documentation!=="string"||!/^https:\/\/[^/\s]+/.test(c.documentation))fail("Invalid discovery entry: "+c.id);
    discoveryIds.add(c.id);
    if(c.country==="GLOBAL"){globalDiscovery++;continue;}
    const row=rows.get(c.country);if(!row)fail("Unknown discovery country: "+c.country);
    row.discovery_ids.push(c.id);
  }
  const country_rows=[...rows.values()].map(row=>({...row,discovery_ids:row.discovery_ids.sort(),news_gap:row.active_feeds===0,party_gap:row.party_candidates===0}));
  return {schema:1,scope:"Configured national sources and party names only; not actual reachability, completeness or rights approval. Global sources and discovery entries are not national active feeds.",summary:{countries:codes.size,national_feed_countries:country_rows.filter(x=>!x.news_gap).length,party_candidate_countries:country_rows.filter(x=>!x.party_gap).length,missing_both:country_rows.filter(x=>x.news_gap&&x.party_gap).length,discovery_countries:country_rows.filter(x=>x.discovery_ids.length>0).length,global_active_feeds:globalActive,global_discovery_candidates:globalDiscovery,fully_audited_party_countries:country_rows.filter(x=>x.party_register_audited).length},country_rows};
}
module.exports={buildCoverage};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path");
 const root=path.resolve(__dirname,"..");
 const files=["config/countries.json","config/sources.json","data/party-coverage.json","config/source-discovery-20261125.json"];
 const report=buildCoverage(...files.map(p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"))));
 process.stdout.write(JSON.stringify(report,null,2)+"\n");
}

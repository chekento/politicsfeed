"use strict";
const {buildCoverage}=require("../scripts/coverage_audit.cjs");
const assert=require("node:assert/strict");
function runTests(buildCoverage,assert){
const countries={codes:["AA","BB","CC"]};
const sources={sources:[{id:"1",country:"AA",enabled:true},{id:"2",country:"BB",enabled:false},{id:"3",country:"GLOBAL",enabled:true}]};
const parties={country_rows:[{country:"AA",candidate_records:2,coverage_status:"seeded_incomplete"},{country:"BB",candidate_records:0,coverage_status:"not_started"},{country:"CC",candidate_records:1,coverage_status:"seeded_incomplete"}]};
const candidate={id:"d1",country:"BB",enabled:false,status:"discovery",rights_status:"review_required",documentation:"https://example.org/rss"};
const d={candidates:[candidate]};
let r=buildCoverage(countries,sources,parties,d);
assert(r.summary.national_feed_countries===1,"global and disabled feeds excluded");
assert(r.summary.party_candidate_countries===2,"party coverage counted separately");
assert(r.summary.missing_both===1,"joint gap");
assert(r.summary.discovery_countries===1,"discovery count");
assert(r.country_rows[1].active_feeds===0&&r.country_rows[1].discovery_ids[0]==="d1","candidate never active");
assert(r.summary.fully_audited_party_countries===0,"seeded not audited");
for(const [label,fn] of [
 ["enabled discovery",()=>buildCoverage(countries,sources,parties,{candidates:[{...candidate,enabled:true}]})],
 ["duplicate discovery",()=>buildCoverage(countries,sources,parties,{candidates:[candidate,candidate]})],
 ["unknown country",()=>buildCoverage(countries,{sources:[{id:"x",country:"ZZ",enabled:true}]},parties,d)],
 ["missing party row",()=>buildCoverage(countries,sources,{country_rows:parties.country_rows.slice(0,2)},d)],
 ["duplicate country",()=>buildCoverage({codes:["AA","AA"]},sources,parties,d)],
 ["invalid URL",()=>buildCoverage(countries,sources,parties,{candidates:[{...candidate,documentation:"http://example.org"}]})]
]){let failed=false;try{fn()}catch{failed=true}assert(failed,label);}
}
runTests(buildCoverage,(value,message)=>assert.ok(value,message));
console.log("coverage audit: 12 assertions passed");

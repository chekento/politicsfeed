"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),crypto=require("node:crypto");
const {collectHistory}=require("../scripts/collect_election_history.cjs");
const {exportHistory}=require("../scripts/export_election_history.cjs");
const {codes}=require("../config/countries.json");
const raw=require("../data/elections/history/parliaments-2026-11-22.json");
const clone=x=>JSON.parse(JSON.stringify(x));
const history=collectHistory([raw],codes);
assert.equal(history.countries.length,193);
assert.equal(history.countries.reduce((n,c)=>n+c.revisions.length,0),193);
assert.deepEqual(collectHistory([raw,raw],codes),history);
const reordered=clone(raw);reordered.records.reverse();reordered.records.forEach(r=>r.rows.reverse());
assert.deepEqual(collectHistory([raw,reordered],codes),history);
const edited=clone(raw),record=edited.records.find(r=>r.rows.some(row=>row.seats!==null));
record.rows.find(row=>row.seats!==null).seats++;
assert.equal(collectHistory([raw,edited],codes).countries.find(c=>c.country===record.country).revisions.length,2);
assert.deepEqual(collectHistory([raw,edited],codes),collectHistory([edited,raw],codes));
for(const mutate of [d=>d.licence="unknown",d=>d.records.push(d.records[0]),d=>d.records[0].start="2026-02-30",d=>d.records[0].rows[0].seats=-1,d=>d.records[0].country="XX",d=>d.records[0].rows.push(d.records[0].rows[0])]){const d=clone(raw);mutate(d);assert.throws(()=>collectHistory([d],codes));}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"politicsfeed-history-"));
try{
 const out=path.join(temp,"archive"),manifest=exportHistory(history,out);
 assert.equal(manifest.countries.length,193);
 assert.equal(fs.readdirSync(out).length,194);
 for(const row of manifest.countries){const bytes=fs.readFileSync(path.join(out,row.file));assert.equal(bytes.length,row.bytes);assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"),row.sha256);assert.equal(JSON.parse(bytes).country,row.country);}
 assert.throws(()=>exportHistory(history,out));
}finally{fs.rmSync(temp,{recursive:true,force:true});}
console.log("Historical election observation and static export regression checks passed");

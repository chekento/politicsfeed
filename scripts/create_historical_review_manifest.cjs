"use strict";
// Emit a pending review manifest bound to exact staging bytes. Never grants approval.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"..");
const use=process.argv[2];
if(!["noncommercial","commercial"].includes(use))throw Error("Specify intended use: noncommercial or commercial");
const raw=fs.readFileSync(path.join(root,"data/staging/historical-party-delta-20261125.json"));
const delta=JSON.parse(raw);
if(delta.schema!==1||delta.status!=="staging_only_not_verified"||delta.record_count!==delta.records.length)throw Error("Invalid delta");
const result={schema:1,delta_sha256:crypto.createHash("sha256").update(raw).digest("hex"),reviewed_on:null,intended_use:use,reviewer:null,records:delta.records.map(p=>({id:p.id,decision:"pending",source_url:p.source.url,source_checked:false,rights_checked:false,rights_evidence:null,licence_basis:null,separate_commercial_permission:false}))};
process.stdout.write(JSON.stringify(result,null,2)+"\n");

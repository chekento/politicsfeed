"use strict";
// No automatic publication; output only a local review preview.
function mergeReviewedDelta(registry,delta,approval,context){
 const normalize=s=>s.normalize("NFKC").trim().toLowerCase().replace(/\s+/gu," ");
 const validDay=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 if(!Array.isArray(registry.parties)||delta.schema!==1||delta.status!=="staging_only_not_verified"||!Array.isArray(delta.records)||delta.record_count!==delta.records.length||approval.schema!==1||approval.delta_sha256!==context.deltaSha||!validDay(approval.reviewed_on)||!validDay(context.asOf)||approval.reviewed_on>context.asOf||approval.reviewed_on<delta.created_on||!["noncommercial","commercial"].includes(context.use)||approval.intended_use!==context.use||typeof approval.reviewer!=="string"||!approval.reviewer.trim()||!Array.isArray(approval.records))throw Error("invalid approval");
 const decisions=new Map();
 for(const a of approval.records){if(decisions.has(a.id)||!["approved","rejected","pending"].includes(a.decision))throw Error("duplicate or invalid decision");decisions.set(a.id,a);}
 const existingIds=new Set(registry.parties.map(p=>p.id)),existingNames=new Set(registry.parties.flatMap(p=>[p.official_name,...(p.aliases||[])].map(n=>p.country+":"+normalize(n))));
 if(existingIds.size!==registry.parties.length)throw Error("duplicate existing ID");
 const allIds=new Set(delta.records.map(r=>r.id));if(allIds.size!==delta.records.length||[...decisions.keys()].some(id=>!allIds.has(id)))throw Error("invalid delta or review reference");
 const added=[],skipped=[];
 for(const p of delta.records){
  const a=decisions.get(p.id);
  if(!a||a.decision!=="approved"){skipped.push({id:p.id,reason:"not_approved"});continue}
  if(a.source_url!==p.source.url||a.source_checked!==true||a.rights_checked!==true||typeof a.rights_evidence!=="string"||!a.rights_evidence.trim()||typeof a.licence_basis!=="string"||!a.licence_basis.trim()||a.licence_basis==="review_required")throw Error("incomplete rights review "+p.id);
  if(context.use==="commercial"&&/NC-SA|noncommercial|non-commercial/i.test(p.source.licence_basis)&&a.separate_commercial_permission!==true)throw Error("commercial rights unavailable "+p.id);
  const key=p.country+":"+normalize(p.official_name);
  if(existingIds.has(p.id)||existingNames.has(key))throw Error("duplicate catalogue identity "+p.id);
  if(p.entity_kind!=="electoral_label"||p.party_status!=="not_verified"||p.record_status!=="candidate_unverified"||p.valid_from!==null||p.valid_to!==null||p.social_accounts.length!==0)throw Error("unexpected historical record");
  existingIds.add(p.id);existingNames.add(key);
  // Editorial source review is not confirmation of current legal party status.
  added.push({...p,source:{...p.source,licence_basis:a.licence_basis,original_licence_basis:p.source.licence_basis,rights_evidence:a.rights_evidence,editorial_reviewed_on:approval.reviewed_on},review:{...p.review,method:"historical_source_review_completed_current_status_unverified"}});
 }
 return {registry:{...registry,generated_on:added.length?context.asOf:registry.generated_on,parties:[...registry.parties,...added]},added:added.map(p=>p.id),skipped};
}
module.exports={mergeReviewedDelta};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),root=path.resolve(__dirname,"..");
 const [approvalFile,asOf,use]=process.argv.slice(2);
 if(!approvalFile||!asOf||!use)throw Error("Usage: node scripts/preview_reviewed_party_merge.cjs APPROVAL.json YYYY-MM-DD noncommercial|commercial");
 const raw=fs.readFileSync(path.join(root,"data/staging/historical-party-delta-20261125.json"));
 const delta=JSON.parse(raw),deltaSha=crypto.createHash("sha256").update(raw).digest("hex");
 const registry=JSON.parse(fs.readFileSync(path.join(root,"data/parties.json"),"utf8"));
 const approval=JSON.parse(fs.readFileSync(approvalFile,"utf8"));
 const result=mergeReviewedDelta(registry,delta,approval,{deltaSha,asOf,use});
 process.stdout.write(JSON.stringify(result,null,2)+"\n");
}

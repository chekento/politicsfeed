"use strict";
const assert=require("node:assert/strict");
const s=require("../user-sources.js");
const good=s.validate({name:"  Regionalblatt ",url:"https://example.org/politik.rss#latest"});
assert.deepEqual(good,{name:"Regionalblatt",url:"https://example.org/politik.rss"});
for(const url of ["http://example.org/rss","https://localhost/rss","https://127.0.0.1/rss","https://192.168.1.2/rss",
"https://10.0.0.3/rss","https://[::1]/rss","https://user:pass@example.org/rss","file:///etc/passwd",
"javascript:alert(1)","https://example.local/rss","https://10.20.1.1/rss"]){
 assert.equal(s.validate({name:"Test",url}),null,"Unsafe user RSS URL accepted: "+url);
}
assert.equal(s.validate({name:"",url:"https://example.org"}),null);
const a=s.add([],{name:"Example",url:"https://example.org/rss"});
assert.equal(a.added,true);
const b=s.add(a.items,{name:"Duplicate",url:"https://example.org/rss"});
assert.equal(b.added,false);
assert.equal(s.normalize([{name:"Source A",url:"https://example.org/a"},{name:"Source A",url:"https://example.org/a"}]).length,1);
assert.equal(s.remove(a.items,"https://example.org/rss").length,0);
assert.equal(s.normalize(Array.from({length:45},(_,i)=>({name:"RSS "+i,url:"https://example.org/"+i}))).length,30);
console.log("Local HTTPS source-link validation, add/dedupe/cap and explicit deletion primitives passed.");

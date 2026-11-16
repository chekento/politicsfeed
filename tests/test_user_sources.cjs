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
const original=[{name:'Original',url:'https://example.org/one'},{name:'Second',url:'https://example.org/two'}];
const edited=s.update(original,original[0].url,{name:'Changed',url:'https://example.net/new#fragment'});
assert.equal(edited.updated,true);assert.equal(edited.items.length,2);assert.deepEqual(edited.items[0],{name:'Changed',url:'https://example.net/new'});assert.deepEqual(original[0],{name:'Original',url:'https://example.org/one'});
for(const replacement of [{name:'Duplicate',url:original[1].url},{name:'Unsafe',url:'http://example.org/new'},{name:'',url:'https://example.org/new'}]){
 const result=s.update(original,original[0].url,replacement);assert.equal(result.updated,false);assert.deepEqual(result.items,original);
}
assert.equal(s.update(original,'https://example.org/missing',{name:'Safe',url:'https://example.org/new'}).updated,false);
const full=Array.from({length:30},(_,i)=>({name:'Source '+i,url:'https://example.org/'+i}));
assert.equal(s.update(full,full[0].url,{name:'Renamed',url:full[0].url}).updated,true,'A full list must remain editable');
console.log('Transactional source editing, duplicate/invalid rejection, stable order and full-list editing passed.');


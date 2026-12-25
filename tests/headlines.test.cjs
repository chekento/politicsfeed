const {test}=require("node:test");
const assert=require("node:assert/strict");
const {target,hint,key}=require("../headlines.js");
test("manual headline choice wins, then app setting, then OS preference",()=>{
  assert.equal(target("auto",null,["de-CH","en-US"],"en"),"de");
  assert.equal(target("auto","fr",["de-DE"],"en"),"fr");
  assert.equal(target("de","es",["en"],"es"),"de");
  assert.equal(target("auto","auto",["xx","PT_br"],"de"),"pt");
  assert.equal(target("auto","auto",["nb-NO"],"de"),"no");
  assert.equal(target("auto",null,["xss<script>"],"de"),"de");
});
test("source-specific fallbacks respect alternate publishing languages",()=>{
  assert.equal(hint({country:"CA",source_id:"ca-ircc-fr"}),"fr");
  assert.equal(hint({country:"US",source_id:"us-state"}),"en");
  assert.equal(hint({country:"DE",source_id:"x",imported:true}),"");
});
test("translation invalidated for edited syndicated headlines and language changes",()=>{
  const a={title:"One",url:"https://example.test/a",source_id:"wire"};
  for(const [b,to] of [[{...a,title:"Two"},"de"],[a,"en"],[{...a,source_id:"local"},"de"]])
    assert.notEqual(key(a,"de"),key(b,to));
});

test("legislative language is disambiguated without changing unrelated or quoted text",()=>{
  const {translationInput}=require("../headlines.js");
  const input="President signs climate bill into law";
  assert.equal(translationInput(input,"en","de"),"President signs the new law on climate");
  assert.equal(translationInput(input,"en","en"),input);
  assert.equal(translationInput(input,"fr","de"),input);
  for(const raw of ['Bill Smith speaks on trade','Unpaid electricity bill','Senator says “veto the bill”'])
    assert.equal(translationInput(raw,"en","de"),raw);
});

test("international query expansion preserves original query and adds literal translated words",()=>{
 const {compileSearch,expandSearch}=require("../news-filter.js");
 const q=expandSearch("Klimapolitik","climate policy");
 assert.equal(q,'Klimapolitik ODER "climate" "policy"');
 assert.ok(compileSearch(q)({title:"Climate and energy policy"}));
 assert.ok(compileSearch(q)({title:"Die Klimapolitik"}));
 assert.ok(!compileSearch(q)({title:"Climate conference"}));
 for(const q of ['A OR B','-tax','"tax policy"','a|b',''])assert.equal(expandSearch(q,"test"),"");
 assert.equal(expandSearch("Klima","Klima"),"Klima");
});

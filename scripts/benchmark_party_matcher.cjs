"use strict";
/* Local computation only. Measures this component, not end-device app speed. */
const fs=require('node:fs'),{performance}=require('node:perf_hooks');
global.window={};require('../parties.js');
const api=window.PoliticsParties;
const parties=JSON.parse(fs.readFileSync('data/parties.json','utf8')).parties;
const rows=JSON.parse(fs.readFileSync('data/news.json','utf8')).articles;
let start=performance.now();
const legacy=rows.map(a=>api.find(a.title,parties));
const legacyMs=performance.now()-start;
start=performance.now();const matcher=api.createMatcher(parties);
const compiled=rows.map(a=>matcher.find(a.title));
const compiledMs=performance.now()-start;
if(JSON.stringify(legacy)!==JSON.stringify(compiled))throw Error('Party-match parity failed');
console.log(JSON.stringify({method:'Single local/CI component observation; not whole-app or physical device speed',partyRecords:parties.length,headlines:rows.length,legacyMs:Number(legacyMs.toFixed(2)),compiledIncludingBuildMs:Number(compiledMs.toFixed(2)),identicalResults:true}));

"use strict";
const fs=require("node:fs");
const g=require("../governments.js");
const {codes}=require("../config/countries.json");
const [prior,next]=process.argv.slice(2);
if(!prior||!next)throw Error("Usage: node scripts/compare_cabinet_snapshots.cjs PREVIOUS.json NEXT.json");
const read=p=>g.loadCabinets(JSON.parse(fs.readFileSync(p,"utf8")),codes);
process.stdout.write(JSON.stringify(g.compareCabinets(read(prior),read(next)),null,2)+"\n");

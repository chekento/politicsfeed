"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {prepareMunicipalities, loadMunicipalities} = require("../district-boundaries.js");
const {nodes} = require("../config/regions.json");
const metadata = require("../data/geo/germany-municipalities.meta.json");

async function check(){
  const directory = path.join(__dirname, "../data/geo/germany-municipalities");
  const files = fs.readdirSync(directory).sort();
  const states = nodes.filter(node => node.level === "state").map(node => node.official_code).sort();
  assert.deepEqual(files, states.map(state => state + ".json"));

  const municipalitiesByState = new Map(states.map(state => [state, []]));
  for(const node of nodes){
    if(node.level === "municipality") municipalitiesByState.get(node.official_code.slice(0, 2)).push(node.official_code);
  }

  let count = 0;
  for(const state of states){
    const source = require(path.join(directory, state + ".json"));
    for(const key of Object.keys(metadata)) assert.equal(source[key], metadata[key]);
    const model = prepareMunicipalities(source, state);
    assert.equal(model.edition, "2026-01-01");
    assert.deepEqual([...model.features.keys()].sort(), municipalitiesByState.get(state).sort());
    count += model.features.size;
  }
  assert.equal(count, 10747);

  const berlin = require(path.join(directory, "11.json"));
  const invalidRing = {...berlin, geometries: {"11000000": [["~~~"]]}};
  assert.throws(() => prepareMunicipalities(invalidRing, "11"), /truncated/);
  assert.throws(() => prepareMunicipalities(berlin, "12"), /edition/);
  assert.throws(() => prepareMunicipalities({...berlin, geometries: {"01062001": []}}, "11"), /join/);
  await assert.rejects(loadMunicipalities("99"), /state/);
  await assert.rejects(loadMunicipalities("11", async () => ({ok: false})), /unavailable/);
  await assert.rejects(loadMunicipalities("11", async () => ({
    ok: true, json: async () => ({...berlin, source_sha256:"f".repeat(64)})
  }), metadata), /edition mismatch/);

  let requests = 0;
  const fetcher = async url => {
    requests++;
    assert.equal(url, "data/geo/germany-municipalities/11.json");
    return {ok: true, json: async () => berlin};
  };
  const [first, second] = await Promise.all([
    loadMunicipalities("11", fetcher, metadata), loadMunicipalities("11", fetcher, metadata)
  ]);
  assert.equal(requests, 1);
  assert.equal(first, second);
  assert.ok(first.features.has("11000000"));
  console.log("10,747 municipality joins, geometry validation, retry and shared loads passed");
}

check().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

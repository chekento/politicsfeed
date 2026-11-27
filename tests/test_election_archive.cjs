"use strict";
const assert = require("node:assert/strict");
const archive = require("../election-archive.js");
const fixture = require("../data/elections/international.json");
const data = archive.load(fixture);
const [canada, nz] = [data.get("CA"), data.get("NZ")];
assert.equal(data.size, 2);
assert.equal(canada.areas.length, 14);
assert.equal(canada.areas[0].validVotes, 19641663);
assert.equal(canada.areas[0].seats, 343);
assert.equal(canada.areas[0].turnout, 0.69);
for (const key of ["validVotes", "seats"]) {
  assert.equal(canada.areas.slice(1).reduce((sum, area) => sum + area[key], 0), canada.areas[0][key]);
}
assert.equal(archive.results(canada.areas.find(area => area.code === "QC"), "votes")[0].name, "Liberal Party of Canada");
assert.deepEqual(nz.editions.map(result => result.date), ["2026-11-07", "2023-10-14"]);
assert.equal(nz.date, "2026-11-07");
assert.equal(nz.retrievedOn, "2026-11-27");
assert.equal(nz.areas[0].validVotes, 2888890);
assert.equal(nz.areas[0].seats, 130);
assert.equal(archive.results(nz.areas[0], "votes")[0].name, "Labour Party");
assert.equal(archive.results(nz.areas[0], "seats")[0].name, "National Party");
const oldNZ = nz.editions[1];
assert.equal(oldNZ.retrievedOn, "2026-11-18");
assert.equal(archive.results(oldNZ.areas[0], "seats")[0].seats, 48);
assert.equal(oldNZ.areas[0].validVotes, 2851211);
assert.equal(oldNZ.areas[0].seats, 122);
for (const invalidate of [
  e => {e.areas[0].rows[0].votes++;},
  e => {e.sources[0].url = "javascript:alert(1)";},
  e => {e.date = "2025-02-31";},
  e => {e.retrievedOn = "2025-04-27";},
  e => {e.areas[0].turnout = 69;},
]) {
  const broken = structuredClone(fixture);
  invalidate(broken.elections[0]);
  assert.deepEqual([...archive.load(broken).keys()], ["NZ"]);
}
assert.deepEqual([...archive.load({...fixture,elections:[...fixture.elections,canada]}).keys()], ["NZ"]);
console.log("International archives: vote and seat totals, region reconciliation, ranking and invalid dataset rejection");

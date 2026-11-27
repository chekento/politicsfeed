"use strict";

(function () {
  const count = value => Number.isSafeInteger(value) && value >= 0;
  const label = value => typeof value === "string" && value.trim().length > 0 && value.length <= 180;
  function date(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const day = new Date(value);
    return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
  }

  function source(item) {
    if (!label(item?.authority) || !/^[a-f0-9]{64}$/.test(item.sha256)) return false;
    try {
      const url = new URL(item.url);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }

  function area(item) {
    if (!/^[A-Z0-9]{2,10}$/.test(item?.code) || !label(item.name) ||
        !count(item.validVotes) || item.validVotes === 0 || !count(item.seats) || item.seats === 0 ||
        !(item.turnout === null || (Number.isFinite(item.turnout) && item.turnout >= 0 && item.turnout <= 1)) ||
        !Array.isArray(item.rows) || !item.rows.length || item.rows.length > 300) return false;
    const names = new Set();
    let votes = 0, seats = 0;
    for (const row of item.rows) {
      if (!label(row?.name) || names.has(row.name) || !count(row.votes) || !count(row.seats)) return false;
      names.add(row.name);
      votes += row.votes;
      seats += row.seats;
    }
    return votes === item.validVotes && seats === item.seats;
  }

  function load(raw) {
    const elections = new Map();
    if (raw?.schema !== 1 || !date(raw.retrievedOn) || !Array.isArray(raw.elections) || raw.elections.length > 1000) return elections;
    const editionsByCountry = new Map();
    for (const record of raw.elections) {
      if (typeof record?.country !== "string" || !/^[A-Z]{2}$/.test(record.country) ||
          !date(record.date) || record.date > raw.retrievedOn ||
          (record.retrievedOn !== undefined && (!date(record.retrievedOn) || record.retrievedOn < record.date || record.retrievedOn > raw.retrievedOn)) ||
          !["candidate", "party"].includes(record.vote) || !Array.isArray(record.sources) ||
          !record.sources.length || !record.sources.every(source) || !Array.isArray(record.areas) ||
          record.areas[0]?.code !== record.country || !record.areas.every(area) ||
          new Set(record.areas.map(a => a.code)).size !== record.areas.length) continue;
      if (!editionsByCountry.has(record.country)) editionsByCountry.set(record.country, []);
      editionsByCountry.get(record.country).push({...record, retrievedOn: record.retrievedOn ?? raw.retrievedOn});
    }
    for (const [country, editions] of editionsByCountry) {
      if (new Set(editions.map(edition => edition.date)).size !== editions.length) continue;
      editions.sort((a, b) => b.date.localeCompare(a.date));
      elections.set(country, {...editions[0], editions});
    }
    return elections;
  }

  function results(area, metric) {
    const bySeats = metric === "seats";
    return area.rows.map(row => ({...row, voteShare: row.votes / area.validVotes, seatShare: row.seats / area.seats}))
      .sort((a, b) => bySeats ? b.seats - a.seats || b.votes - a.votes : b.votes - a.votes || b.seats - a.seats);
  }

  const api = Object.freeze({load, results});
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.PoliticsElectionArchive = api;
})();

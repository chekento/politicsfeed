"use strict";

(function () {
  const scopes = new Set(["national", "federal", "federal_with_branches"]);
  const idPattern = /^[a-z]{2}:[a-z0-9-]{1,100}$/;
  const text = (value, max) => typeof value === "string" && value === value.trim() && value.length > 0 && value.length <= max;
  const fold = value => String(value ?? "").normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .toLocaleLowerCase("de").replace(/[’‘]/gu, "'").replace(/\s+/gu, " ").trim();
  const identity = value => String(value ?? "").normalize("NFC").toLowerCase()
    .replace(/[’‘]/gu, "'").replace(/\s+/gu, " ").trim();
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function validate(data, countries, {day, https}) {
    if (data?.schema !== 1 || !day(data.checked_on) || !Array.isArray(data.registers) ||
        !data.registers.length || data.registers.length > countries.length) throw Error("party registration directory");
    const known = new Set();
    for (const register of data.registers) {
      const source = register?.source;
      if (!register || !countries.includes(register.country) || known.has(register.country) ||
          !scopes.has(register.scope) || !day(register.checked_on) || register.checked_on > data.checked_on ||
          !text(source?.authority, 180) || !https(source.url) || (source.terms_url !== null && !https(source.terms_url)) ||
          (source.edition_on !== null && (!day(source.edition_on) || source.edition_on > register.checked_on)) ||
          (source.sha256 !== null && !/^[0-9a-f]{64}$/.test(source.sha256 || "")) ||
          !Array.isArray(register.entries) || !register.entries.length || register.entries.length > 2000) {
        throw Error("party registration source");
      }
      known.add(register.country);
      const ids = new Set(), names = new Set(), parties = new Set();
      for (const entry of register.entries) {
        if (!entry || !idPattern.test(entry.id || "") || !entry.id.startsWith(register.country.toLowerCase() + ":") ||
            ids.has(entry.id) || !text(entry.name, 250) || names.has(fold(entry.name)) ||
            (entry.short_name !== null && !text(entry.short_name, 250)) ||
            (entry.registered_on !== null && (!day(entry.registered_on) || entry.registered_on > (source.edition_on || register.checked_on))) ||
            (entry.parent_id !== null && (register.scope !== "federal_with_branches" || !idPattern.test(entry.parent_id || "")))) {
          throw Error("party registration entry");
        }
        ids.add(entry.id);
        names.add(fold(entry.name));
        if (entry.parent_id === null) parties.add(entry.id);
      }
      if (register.entries.some(entry => entry.parent_id !== null && !parties.has(entry.parent_id))) {
        throw Error("party registration branch has no parent party");
      }
    }
    return data;
  }

  function search(registers, {query, country, kind}, countryName) {
    const terms = fold(query).slice(0, 500).split(/\s+/u).filter(Boolean);
    const results = [];
    for (const register of registers) {
      if (country !== "ALL" && register.country !== country) continue;
      const parents = new Map(register.entries.filter(entry => entry.parent_id === null).map(entry => [entry.id, entry.name]));
      for (const entry of register.entries) {
        const entryKind = entry.parent_id === null ? "party" : "branch";
        if (kind !== "all" && kind !== entryKind) continue;
        const parentName = parents.get(entry.parent_id);
        const haystack = fold([entry.name, entry.short_name, parentName, register.country, countryName(register.country)].join(" "));
        if (terms.every(term => haystack.includes(term))) results.push({entry, register, parentName});
      }
    }
    return results;
  }

  function research(register, history) {
    const owners = new Map();
    for (const entry of register.entries) {
      for (const name of [entry.name, entry.short_name].filter(Boolean)) {
        const key = identity(name);
        if (!owners.has(key)) owners.set(key, new Set());
        owners.get(key).add(entry.id);
      }
    }
    const renames = (history?.records || []).filter(event => event.kind === "rename" && event.precision === "day" &&
      event.source.kind === "electoral_authority" && event.country === register.country);
    const currentNames = entry => [
      {name:entry.name, basis:"full_name"},
      {name:entry.short_name, basis:"short_name"},
    ].filter(({name, basis}) => name && owners.get(identity(name))?.size === 1 &&
      (basis === "full_name" || identity(name) !== identity(entry.name)));

    function match(entry, date, rows) {
      if (entry.parent_id !== null || !entry.registered_on || date < entry.registered_on) return null;
      const previous = renames.filter(event => event.event_on > date && event.event_on >= entry.registered_on &&
        identity(event.after[0]) === identity(entry.name));
      if (previous.length > 1) return null;
      const rename = previous[0];
      const priorName = rename?.before[0];
      const priorOwners = owners.get(identity(priorName));
      if (rename && priorOwners && (priorOwners.size !== 1 || !priorOwners.has(entry.id))) return null;
      if (rename && renames.some(other => other !== rename && other.event_on > date &&
        identity(other.before[0]) === identity(priorName))) return null;
      const labels = rename ? [{name:priorName, basis:"former_name"}] : currentNames(entry);
      const found = rows.flatMap(row => {
        const matched = labels.find(label => identity(label.name) === identity(row.name));
        return matched ? [{row, basis:matched.basis, rename}] : [];
      });
      return found.length === 1 ? found[0] : null;
    }

    function elections(entry, archives, parliaments) {
      const editions = archives.get(register.country)?.editions || [];
      const records = [];
      for (const record of editions) {
        const area = record.areas[0];
        const evidence = match(entry, record.date, area.rows);
        if (evidence) records.push({...evidence, date:record.date, kind:"archive", vote:record.vote,
          share:evidence.row.votes / area.validVotes, source:record.sources[0]});
      }
      const report = parliaments?.records.find(record => record.country === register.country);
      if (report && !report.provisional && !editions.some(record => record.date === report.end)) {
        const evidence = match(entry, report.end, report.rows);
        if (evidence && evidence.row.seats !== null) {
          const chamber = report.id.split("-").slice(0, 2).join("-");
          records.push({...evidence, date:report.end, kind:"parline", share:null,
            source:{authority:"Inter-Parliamentary Union · Parline", url:`https://data.ipu.org/parliament/${register.country}/${chamber}/election/${report.id}/`}});
        }
      }
      return records.sort((a, b) => b.date.localeCompare(a.date));
    }

    function headlines(entry, articles) {
      const labels = currentNames(entry).flatMap(({name}) => {
        const literal = identity(name);
        if ((literal.match(/\p{L}+/gu) || []).length < 2) return [];
        return [{name, pattern:new RegExp(`(?<![\\p{L}\\p{N}_-])${escape(literal)}(?![\\p{L}\\p{N}_-])`, "u")}];
      });
      const matches = articles.filter(article => article.country === register.country && !article.stale)
        .flatMap(article => {
          const hit = labels.find(({pattern}) => pattern.test(identity(article.title)));
          return hit ? [{article, name:hit.name}] : [];
        }).sort((a, b) => Date.parse(b.article.published_at || "1970-01-01") - Date.parse(a.article.published_at || "1970-01-01"));
      const seen = new Set();
      return matches.filter(({article}) => {
        if (seen.has(article.url)) return false;
        seen.add(article.url);
        return true;
      });
    }
    return {elections, headlines};
  }

  const api = Object.freeze({validate, search, research});
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.PoliticsPartyRegistration = api;
})();

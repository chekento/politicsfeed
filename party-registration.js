"use strict";

(function () {
  const scopes = new Set(["national", "federal", "federal_with_branches"]);
  const idPattern = /^[a-z]{2}:[a-z0-9-]{1,100}$/;
  const text = (value, max) => typeof value === "string" && value === value.trim() && value.length > 0 && value.length <= max;
  const fold = value => String(value ?? "").normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .toLocaleLowerCase("de").replace(/[’‘]/gu, "'").replace(/\s+/gu, " ").trim();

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

  const api = Object.freeze({validate, search});
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.PoliticsPartyRegistration = api;
})();

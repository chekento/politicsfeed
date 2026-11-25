"use strict";
(function () {
  const licence = "https://creativecommons.org/licenses/by-nc-sa/4.0/";
  function validate(data, countries, {day, https}) {
    const profiles = data?.profiles;
    if (data?.schema !== 1 || data.publisher !== "Inter-Parliamentary Union" ||
        data.licence !== licence || !day(data.checked_on) || !profiles ||
        typeof profiles !== "object" || Array.isArray(profiles) || !Object.keys(profiles).length) throw Error("legislatures");
    for (const [country, profile] of Object.entries(profiles)) {
      if (!countries.includes(country) || !profile || typeof profile.suspended !== "boolean" ||
          !["unicameral","bicameral"].includes(profile.structure)) throw Error("legislature profile");
      const expected = profile.structure === "unicameral" ? ["LC"] : ["LC","UC"];
      if (!Array.isArray(profile.chambers) || profile.chambers.length !== expected.length) throw Error("chamber count");
      const types = new Set();
      for (const chamber of profile.chambers) {
        const kind = typeof chamber?.id === "string" && chamber.id.slice(3,5);
        if (!kind || !/^[A-Z]{2}-(LC|UC)\d{2}$/.test(chamber.id) || chamber.id.slice(0,2) !== country ||
            !expected.includes(kind) || types.has(kind) || typeof chamber.suspended !== "boolean" ||
            typeof chamber.name?.en !== "string" || !chamber.name.en.trim() ||
            !Object.values(chamber.name).every(value => typeof value === "string" && value.trim() && value.length <= 300) ||
            !(chamber.members === null || Number.isSafeInteger(chamber.members) && chamber.members >= 0) ||
            !(chamber.members_from === null || day(chamber.members_from) && chamber.members_from <= data.checked_on)) throw Error("chamber");
        for (const links of [chamber.websites,chamber.directories]) {
          if (!Array.isArray(links) || links.length > 50 || !links.every(https)) throw Error("chamber links");
        }
        types.add(kind);
      }
    }
    return data;
  }

  function render(data, country, {t,locale,countryName}) {
    const section = E("section","legislature-profile");
    section.append(E("h4","",t("legTitle")+" · "+countryName(country)));
    const profile = data?.profiles[country];
    if (!profile) {
      section.append(E("p","note",t(data ? "legMissing" : "legUnavailable")));
      return section;
    }
    const dates = new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:"UTC"});
    const format = iso => dates.format(new Date(iso + "T00:00:00Z"));
    const bilingual = locale.split("-")[0] === "fr" ? "fr" : "en";
    const meta = E("p","note",t(profile.structure === "bicameral" ? "legTwo" : "legOne"));
    meta.append(" · ",t("legEdition",{date:format(data.checked_on)}));
    section.append(meta);
    if (profile.suspended) section.append(E("p","warning",t("legSuspended")));
    const list = E("div","legislature-chambers");
    for (const chamber of profile.chambers) {
      const card = E("article","legislature-chamber");
      const name = E("h5","",chamber.name[bilingual] || chamber.name.en);
      name.lang = chamber.name[bilingual] ? bilingual : "en";
      const label = profile.structure === "unicameral" ? "legSingle" : chamber.id.slice(3,5) === "UC" ? "legUpper" : "legLower";
      card.append(E("span","legislature-label",t(label)),name);
      if (chamber.suspended && !profile.suspended) card.append(E("p","warning",t("legChamberSuspended")));
      card.append(E("p","legislature-members",chamber.members === null ? t("legUnknown") :
        t("legMembers",{count:chamber.members.toLocaleString(locale)})));
      if (chamber.members !== null && chamber.members_from) card.append(E("p","note",t("legSince",{date:format(chamber.members_from)})));
      const links = E("div","legislature-links");
      links.append(A("IPU Parline","https://data.ipu.org/parliament/"+country+"/"+chamber.id+"/","external"));
      if (chamber.websites.length) links.append(A(t("legWebsite"),chamber.websites[0],"external"));
      if (chamber.directories.length) links.append(A(t("legDirectory"),chamber.directories[0],"external"));
      card.append(links);
      list.append(card);
    }
    const credit = E("p","note");
    credit.append("Inter-Parliamentary Union · ",A("CC BY-NC-SA 4.0",data.licence,"external"));
    section.append(list,credit);
    return section;
  }
  const api = {validate,render};
  if (typeof module === "object") module.exports = api;
  else window.PoliticsLegislatures = api;
})();

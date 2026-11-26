"use strict";
(function () {
  function sourceUrl(record) {
    const chamber = record.id.split("-").slice(0, 2).join("-");
    return "https://data.ipu.org/parliament/" + record.country + "/" + chamber + "/election/" + record.id + "/";
  }

  function render(archive, selected, context) {
    const {countries, countryName, t, locale, openParty} = context;
    const root = E("section", "parliament-workspace");
    if (!archive && !context.legislatureDirectory) {
      root.append(E("p", "empty", t("parlUnavailable")));
      return root;
    }
    const records = archive?.records || [];
    const byCountry = new Map(records.map(record => [record.country, record]));
    const numeric = records.filter(record => record.rows.some(row => row.seats !== null)).length;
    const dateFormat = new Intl.DateTimeFormat(locale, {dateStyle:"medium", timeZone:"UTC"});
    const dated = day => dateFormat.format(new Date(day + "T00:00:00Z"));
    const heading = E("header", "parliament-heading");
    heading.append(E("h2", "", t("parlTitle")), E("p", "note", archive ? t("parlCoverage", {
      count:byCountry.size, total:countries.length, seats:numeric, date:dated(archive.checked_on)
    }) : t("parlUnavailable")));
    root.append(heading);
    const picker = E("details", "panel parliament-picker");
    const wide = window.matchMedia("(min-width: 1000px)").matches;
    picker.open = !selected || wide;
    const summary = E("summary", "", t("parlChoose"));
    const label = E("label", "parliament-search-label", t("parlFind"));
    const input = E("input", "search-field");
    input.type = "search";
    label.append(input);
    const results = E("div", "parliament-country-list");
    const status = E("p", "note");
    status.setAttribute("role","status");
    picker.append(summary, label, status, results);
    const detail = E("section", "panel parliament-detail");
    detail.hidden = !selected;
    root.append(picker, detail);

    function showCountry(code, focus) {
      root.classList.add("has-selection");
      detail.hidden = false;
      detail.replaceChildren();
      const record = byCountry.get(code);
      const title = E("h3", "", countryName(code));
      title.tabIndex = -1;
      detail.append(title);
      const profile = window.PoliticsLegislatures.render(context.legislatureDirectory,code,{t,locale,countryName});
      if (record && context.legislatureDirectory?.profiles[code]) {
        const chamberHeading = profile.querySelector("h4");
        chamberHeading.tabIndex = -1;
        const jump = B(t("legTitle"),()=>{
          chamberHeading.focus({preventScroll:true});
          chamberHeading.scrollIntoView({block:"start",behavior:"instant"});
        },"btn outline jump-to-chambers");
        detail.append(jump);
      }
      if (record) {
        const range = record.start === record.end ? dated(record.start) : dated(record.start) + " – " + dated(record.end);
        detail.append(E("p", "parliament-date", range));
        if (record.provisional) detail.append(E("p", "warning", t("parlProvisional")));
        const method = E("details","parliament-method");
        method.append(E("summary","",t("parlMethod")),E("p","note",t("parlScope")));
        const ordered = [...record.rows].sort((a,b) => (b.seats ?? -1) - (a.seats ?? -1));
        if (ordered.length) {
          const table = E("table", "data-table parliament-seats");
          const caption = E("caption", "", t("parlTable"));
          const head = table.createTHead().insertRow();
          for (const text of [t("archiveGroup"),t("archiveSeats")]) {
            const th = E("th","",text);
            th.scope = "col";
            head.append(th);
          }
          table.prepend(caption);
          const body = table.createTBody();
          for (const row of ordered) {
            const tr = body.insertRow();
            const name = E("th","",row.name);
            name.scope = "row";
            const amount = E("td");
            if (row.seats === null) {
              amount.textContent = t("parlUnknown");
            } else {
              const bar = E("span","parliament-bar");
              bar.style.width = (100 * row.seats / Math.max(1,ordered[0].seats)) + "%";
              bar.setAttribute("aria-hidden","true");
              amount.append(bar,E("strong","",row.seats.toLocaleString(locale)));
            }
            tr.append(name,amount);
          }
          detail.append(table);
        } else detail.append(E("p","empty",t("parlNoSeats")));
        detail.append(method);
        detail.append(A(t("parlSource"),sourceUrl(record),"btn outline"));
      } else detail.append(E("p","empty",t("parlNoReport")));
      detail.append(window.PoliticsElectionHistoryUI.render(code,record,context));
      if(context.coalitionPanel)detail.append(context.coalitionPanel(code));
      detail.append(B(t("parlPartyLink"),()=>openParty(code),"btn outline party-from-election"));
      detail.append(profile);
      detail.append(B(t("legGovernment"),()=>context.openGovernment(code),"btn outline government-from-election"));
      if (focus) title.focus();
    }

    const fold = value => value.toLocaleLowerCase(locale).normalize("NFD").replace(/(\p{Script=Latin})\p{M}+/gu,"$1");
    const sorted = [...countries].sort((a,b) => {
      const newer = (byCountry.get(b)?.start || "").localeCompare(byCountry.get(a)?.start || "");
      return newer || countryName(a).localeCompare(countryName(b),locale);
    });
    let limit = 8;
    function list() {
      const query = fold(input.value.trim());
      const matches = sorted.filter(code => fold(countryName(code)).includes(query) || code.toLowerCase() === query);
      status.textContent = t("parlMatches",{count:matches.length});
      results.replaceChildren();
      for (const code of matches.slice(0,limit)) {
        const record = byCountry.get(code);
        const button = B("", () => {
          context.select(code);
          for (const item of results.querySelectorAll("[data-country]")) item.setAttribute("aria-pressed",String(item.dataset.country===code));
          selected = code;
          picker.open = wide;
          showCountry(code,true);
        }, "parliament-country");
        button.dataset.country = code;
        button.setAttribute("aria-pressed",String(code===selected));
        button.append(E("strong","",countryName(code)), E("small","",record ? dated(record.start) : t("parlNoReportShort")));
        results.append(button);
      }
      if (matches.length > limit) results.append(B(t("parlMore"), () => {
        const firstNew = matches[limit];
        limit += 20;
        list();
        results.querySelector('[data-country="'+firstNew+'"]').focus();
      },"btn outline"));
    }
    input.addEventListener("input", () => {limit=8;list()});
    list();
    if (selected) showCountry(selected,false);
    if (archive) {
      const attribution = E("p","note parliament-credit");
      attribution.append("Inter-Parliamentary Union · Parline · ",A("CC BY-NC-SA 4.0",archive.licence,"external"));
      heading.append(attribution);
    }
    return root;
  }
  window.PoliticsParliamentResults = {render};
})();

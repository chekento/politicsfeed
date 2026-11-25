"use strict";
// The exported project page uses the app's renderer and the same local map edition.
(() => {
  const preview = document.getElementById("atlas-preview");
  const data = JSON.parse(document.getElementById("atlas-data").textContent);
  const picker = preview.querySelector("select");
  const map = preview.querySelector(".preview-map");
  const sources = preview.querySelector(".preview-sources");
  const names = new Intl.DisplayNames(["de"], {type: "region"});
  const countryName = code => names.of(code);
  const codes = data.codes.sort((a,b) => countryName(a).localeCompare(countryName(b),"de"));
  picker.append(new Option("Weltweit", "ALL"));
  for (const code of codes) picker.append(new Option(countryName(code),code));
  function select(code) {
    picker.value = code;
    window.PoliticsMaps.mount(map, {
      mode: "world", codes, selected: code, nameCountry: countryName, allowCountryFit: true,
      worldGeometry: data.world,
      onSelect: next => { select(next); picker.focus({preventScroll:true}); }
    });
    sources.replaceChildren();
    if (code === "ALL") return;
    const heading = document.createElement("h3");
    heading.textContent = "Regierungsquellen für " + countryName(code);
    const list = document.createElement("ul");
    for (const record of data.sources.filter(record => record.country === code)) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = record.url;
      link.textContent = record.name;
      li.append(link, " · geprüft am " + new Intl.DateTimeFormat("de", {dateStyle:"medium", timeZone:"UTC"})
        .format(new Date(record.date + "T00:00:00Z")));
      list.append(li);
    }
    sources.append(heading,list);
  }
  picker.addEventListener("change", () => select(picker.value));
  preview.querySelector(".atlas-interactive").hidden = false;
  select("ALL");
})();

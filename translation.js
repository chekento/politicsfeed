"use strict";
/* UI-localized text only; server-side Google Cloud translation is NOT configured in this static PWA. */
(function(){
  const UI={
    de:{dashboard:"Dashboard",news:"Nachrichten",map:"Karte",governments:"Regierungen",settings:"Einstellungen",parties:"Parteien",sources:"Quellen",elections:"Wahlen",search:"Politik, Länder, Parteien und Themen",locale:"Sprache",translateDisclaimer:"Maschinelle Übersetzung nur nach Rechteprüfung"},
    en:{dashboard:"Dashboard",news:"Newsroom",map:"World Map",governments:"Governments",settings:"Settings",parties:"Parties",sources:"Sources",elections:"Elections",search:"Politics, countries, parties and topics",locale:"Language",translateDisclaimer:"Machine translation requires rights clearance"},
    fr:{dashboard:"Tableau de bord",news:"Actualités",map:"Carte",governments:"Gouvernements",settings:"Paramètres",parties:"Partis",sources:"Sources",elections:"Élections",search:"Politique, pays, partis et sujets",locale:"Langue",translateDisclaimer:"Traduction sous réserve des droits"},
    es:{dashboard:"Panel",news:"Noticias",map:"Mapa",governments:"Gobiernos",settings:"Ajustes",parties:"Partidos",sources:"Fuentes",elections:"Elecciones",search:"Política, países, partidos y temas",locale:"Idioma",translateDisclaimer:"La traducción requiere permiso"}
  };
  function normalizeLocale(value){const lang=String(value||"").toLowerCase().split(/[-_]/)[0];return Object.hasOwn(UI,lang)?lang:"de"}
  function label(key,lang="de"){return UI[normalizeLocale(lang)][key]||UI.de[key]||key}
  // Backend contract only, not a browser API key or uncontrolled news translation.
  function requestPolicy({userRequested=false,contentType="",rights="",targetLocale=""}={}){
    const allowed=["app_ui","licensed_excerpt","permitted_full_text","official_open_text"];
    if(!userRequested||!allowed.includes(contentType)||!["licensed","public_domain","explicit_permission","app_owned"].includes(rights)||!targetLocale)return false;
    return true;
  }
  const api=Object.freeze({SUPPORTED:Object.freeze(Object.keys(UI)),normalizeLocale,label,requestPolicy});
  if(typeof window!=="undefined")window.PoliticsTranslation=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

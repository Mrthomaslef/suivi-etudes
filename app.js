"use strict";
if (top !== self) { document.documentElement.replaceChildren(); throw new Error("cadre refusé"); }
const API = "https://script.google.com/macros/s/AKfycbw_5C9iQ014lVIv5bEqz90S_lZgR4FOwgvJrZYdZMqXibzKFx_DekRDju5gzs5k7zhy4w/exec";
const $ = s => document.querySelector(s);
/* Tout texte passe par des nœuds texte : jamais de HTML venu des données. */
function h(tag, a, ...enf) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(a || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else if (["value", "checked", "disabled", "open", "selected"].includes(k)) e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...enf.flat(3).filter(x => x != null && x !== false).map(x => typeof x === "string" ? x.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0") : x)); return e;
}
const TRACES = { // Lucide (ISC)
  accueil: ["m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M9 22V12h6v10"], projets: ["M9 18h6", "M10 22h4", "M15.1 14c.2-1 .7-1.700 1.400-2.500A6 6 0 1 0 7.500 11.500c.7.8 1.200 1.500 1.400 2.500"],
  temps: ["M3 12a9 9 0 1 0 9-9 9.750 9.750 0 0 0-6.740 2.740L3 8", "M3 3v5h5", "M12 7v5l4 2"], avis: ["M7.900 20A9 9 0 1 0 4 16.100L2 22Z"], ok: ["M20 6 9 17l-5-5"], bas: ["m6 9 6 6 6-6"], droite: ["m9 18 6-6-6-6"], gauche: ["m15 18-6-6 6-6"],
  alerte: ["M12 9v4", "M12 17h.01", "m21.730 18-8-14a2 2 0 0 0-3.480 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.730-3Z"], cadenas: ["M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z", "M7 11V7a5 5 0 0 1 10 0v4"],
  sortie: ["M15 3h6v6", "M10 14 21 3", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"], rond: ["M21 12a9 9 0 1 1-9-9c2.520 0 4.930 1 6.740 2.740L21 8", "M21 3v5h-5"],
  route: ["M9 6h12", "M9 12h12", "M9 18h12", "M4 6h.01", "M4 12h.01", "M4 18h.01"], choix: ["M6 3v12", "M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M18 9a9 9 0 0 1-9 9"], livre: ["M4 19.500v-15A2.500 2.500 0 0 1 6.500 2H20v20H6.500a2.500 2.500 0 0 1 0-5H20"] };
function ic(n) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "i"); s.setAttribute("aria-hidden", "true");
  for (const d of TRACES[n]) { const p = document.createElementNS(s.namespaceURI, "path"); p.setAttribute("d", d); s.append(p); } return s; }

/* Dessins maison. Quatre teintes, réglées par la feuille de style : p (plein), q (clair), l (trait), s (accent). */
const DESSINS = {
  os: [["g", "rotate(24 80 80)", [["p", "M67 72V46c-13 1-21-8-18-18 3-9 14-12 21-6 2 3 5 6 10 6s8-3 10-6c7-6 18-3 21 6 3 10-5 19-18 18v29l-7-6-6 9-7-8z"], ["p", "M70 88l6-7 7 8 6-8 8 6v28c13-1 21 8 18 18-3 9-14 12-21 6-2-3-5-6-10-6s-8 3-10 6c-7 6-18 3-21-6-3-10 5-19 17-18z"], ["l", "M77 40v18M84 104v18"], ["s", "M50 74l-13-5M50 86l-14 4M113 71l13-6M114 84l14 3"]]]],
  vertebre: [["g", "translate(11 13) scale(.86)", [["p","M80 10c26 0 42 14 42 33 0 12-6 20-13 26l3 11c8-1 18-6 27-9 9-2 14 8 6 14-10.5 7-24 11-34 17-8 5-16 9-19 17l-3 22c-1 12-17 12-18 0l-3-22c-3-8-11-12-19-17-10-6-24-10-34-17-8-6-3-16 6-14 9 3 19 8 27 9l3-11c-7-6-13-14-13-26 0-19 16-33 42-33zM80 73c-9 0-17-1-20 4-4 8 8 27 20 27s24-19 20-27c-3-5-11-4-20-4z"],["s","M94 12l-8 15 8 10-10 13 5 16"]]]],
  epaule: [["q", "M92 42l44 16-22 82c-3 8-10 7-13 0L88 92c-6-6-6-18 1-24z"], ["p", "M64 56c17 0 29 12 29 28 0 12-7 20-17 25l-4 37H42l2-46c-8-6-12-13-11-22 2-13 14-22 31-22z"], ["p", "M42 34c20-14 48-16 76-8l24 4c6 2 5 10-1 10l-28-1c-24-3-42-2-62 8-9 4-16-7-9-13z"], ["s2", "M98 64v44M98 108L42 40"], ["dot", "98 64 5"], ["dot", "98 108 5"], ["dot", "42 40 5"]],
  bulle: [["q", "M30 38h66q8 0 8 8v88q0 8-8 8H30q-8 0-8-8V46q0-8 8-8z"], ["g", "translate(-6 34) scale(.66)", [["p", "M84 62V42c-11 1-18-7-15-16 2-8 12-10 18-5 2 3 4 5 9 5s7-2 9-5c6-5 16-3 18 5 3 9-4 17-15 16v72c11-1 18 7 15 16-2 8-12 10-18 5-2-3-4-5-9-5s-7 2-9 5c-6 5-16 3-18-5-3-9 4-17 15-16z"]]], ["bulle", "M84 16h48q12 0 12 12v28q0 12-12 12h-22l-16 15 2-15H84q-12 0-12-12V28q0-12 12-12z"], ["lb", "M86 35h44M86 49h28"]],
  interne: [["q", "M80 10a62 62 0 0 1 62 62v66q0 6-6 6H24q-6 0-6-6V72a62 62 0 0 1 62-62z"], ["p", "M28 144c0-30 16-46 38-48l14 14 14-14c22 2 38 18 38 48z"], ["peau", "M68 82h24v18L80 112 68 100z"], ["peau", "M56 54q0-26 24-26t24 26q0 34-24 36-24-2-24-36z"], ["s0", "M54 58q-4-36 28-36 30 0 24 36-6-4-8-16-18 4-34-2-6 8-10 18z"], ["l", "M58 100c-4 16 0 24 8 26M102 100c4 12 2 18-2 22"], ["dot", "100 127 6"], ["l", "M66 126v8"]],
  pied: [["p", "M60 62c14-10 40-12 52 0 10 12 4 28-2 40-5 12-4 20-6 30-3 14-28 16-34 2-4-10 0-20-4-32-4-14-16-30-6-40z"], ["p", "M50 26c9-3 16 4 17 13s-3 16-10 17-14-6-15-14 2-14 8-16z"], ["pt", "78 32 7 10"], ["pt", "94 33 6.500 9"], ["pt", "108 40 6 8"], ["pt", "119 52 5.500 7"], ["q2", "M70 66l4 34M82 62l0 36M94 63l-3 35M104 69l-6 30"], ["dot", "98 60 6"], ["s2", "M98 45a15 15 0 1 1-.1 0"]],
  sein: [["q", "M28 14h20c4 26 2 34 22 48 28 18 42 30 42 46 0 22-28 30-52 28l-4 10H28z"], ["p", "M50 62c30 10 58 30 60 46 0 16-26 22-50 20-10-20-14-44-10-66z"], ["l", "M108 108C92 104 78 94 66 78M108 108c-16 0-30-4-44-12M108 108c-14 6-26 8-40 6"], ["dot", "72 98 6"], ["s2", "M72 83a15 15 0 1 1-.1 0"], ["pt", "112 108 5 6"]],
  foie: [["p", "M16 62c4-24 30-36 62-34 32 1 58 8 66 18 6 8-6 20-24 28-22 10-34 18-46 36-10 16-28 28-44 18-16-12-18-42-14-66z"], ["q2", "M78 30c2 16 0 30-8 44M70 74c-12 4-24 4-36-2M70 74c0 14-6 24-16 34M76 56c16 2 30 0 44-8"], ["pl", "M84 96c10-4 20 4 18 16s-12 22-20 18-8-28 2-34z"], ["s", "M94 96c8-8 18-8 24 2v36"]],
};
function dessin(n) {
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 160 160"); s.setAttribute("class", "dessin"); s.setAttribute("aria-hidden", "true");
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const poser = (dans, l) => l.forEach(([c, d, f]) => { if (c === "g") { const g = el("g", { transform: d }); poser(g, f); dans.append(g); } else if (c === "dot" || c === "pt") { const [x, y, a, b] = d.split(" "); dans.append(el("ellipse", { cx: x, cy: y, rx: a, ry: b || a, class: "d-" + (c === "dot" ? "dot" : "p") })); } else if (d) dans.append(el("path", { d, class: "d-" + c })); });
  poser(s, DESSINS[n] || DESSINS.os); return s;
}

/* ---------- état ---------- */
let jeton = null, D = null, vue = { page: "accueil" }, filtre = "", cherche = "", brouillons = {}, ouverts = {}, occupe = false, histo = { etude: "", jour: "", type: "" };
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } } };
jeton = mem.get("suivi_jeton");
const theme = t => { t ? document.documentElement.dataset.theme = t : delete document.documentElement.dataset.theme; }; theme(mem.get("suivi_theme"));
const alea = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, "0")).join("");
const jour = iso => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
const cleJour = iso => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
const heure = iso => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
const nomDe = id => (D.personnes.find(p => p.id === id) || { court: "Suivi automatique" }).court;
const chose = id => D.etudes.find(e => e.id === id) || D.projets.find(p => p.id === id);
const titre = id => { const x = chose(id); return !x ? "" : x.question ? "Idée : " + x.titre : x.titre; };
const neuf = x => D.derniereVisite && x.le > D.derniereVisite && !x.moi;
const ERR = { session: "Votre session a expiré. Entrez le code.", code: "Code inconnu. Vérifiez-le et réessayez.", attendre: "Trop d'essais. Réessayez dans 10 minutes.", vide: "Écrivez un texte d'abord.", long: "Texte trop long : 2 000 caractères au plus.", deja: "Cette remarque est déjà prise en compte.", introuvable: "Élément introuvable. Actualisez la page.", reseau: "Pas de connexion. Votre texte est gardé, réessayez." };
function annoncer(t) { const z = $("#annonce"), d = h("div", null, t); z.replaceChildren(d); setTimeout(() => d.remove(), 4500); }

async function api(op, corps) {
  let o; try { const r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain" }, credentials: "omit", referrerPolicy: "no-referrer", body: JSON.stringify({ op, jeton, ...corps }) }); o = await r.json(); } catch { throw new Error("reseau"); }
  if (!o.ok) { if (o.err === "session" && op !== "connexion") { jeton = null; D = null; docs = {}; mem.set("suivi_jeton", null); entree(ERR.session); } throw new Error(o.err); } return o;
}
async function charger(silence) {
  if (occupe) return; occupe = true; const avant = JSON.stringify(D);
  try { const n = await api("charger"); n.ok = undefined; const dif = JSON.stringify(n) !== avant; D = n; if (dif || !silence) { if (!silence || !/TEXTAREA|INPUT|SELECT/.test((document.activeElement || {}).tagName || "")) dessiner(); } }
  catch (e) { if (e.message !== "session") { if (!D) erreurPage(); else if (!silence) annoncer(ERR[e.message] || ERR.reseau); } } finally { occupe = false; }
}
function erreurPage() { $("#app").replaceChildren(h("main", { class: "etroit" }, h("div", { class: "carte form" }, h("h1", null, "Le suivi ne répond pas"), h("p", null, "Vérifiez votre connexion, puis réessayez."), h("button", { class: "b", onclick: () => { attente(); charger(); } }, "Réessayer")))); }
function attente() { $("#app").replaceChildren(h("main", null, h("div", { class: "attente", role: "status", "aria-label": "Chargement" }, ic("rond")))); }

/* ---------- entrée ---------- */
function entree(msg) {
  const code = h("input", { id: "code", autocomplete: "current-password", autocapitalize: "none", autocorrect: "off", spellcheck: "false", "aria-describedby": "ce" }), er = h("p", { class: "err petit", id: "ce", role: "alert" }, msg || ""), b = h("button", { class: "b" }, "Entrer");
  $("#app").replaceChildren(h("div", { class: "entree" }, h("form", { onsubmit: async ev => { ev.preventDefault(); if (b.disabled) return; b.disabled = true; b.textContent = "Vérification…"; er.textContent = "";
    try { const r = await api("connexion", { code: code.value }); if (r.choisir) { quiEtesVous(r.choisir, code.value); return; } jeton = r.jeton; mem.set("suivi_jeton", jeton); attente(); charger(); } catch (e) { er.textContent = ERR[e.message] || ERR.reseau; b.disabled = false; b.textContent = "Entrer"; } } },
    h("img", { src: "icon.svg", alt: "" }), h("h1", null, "Suivi"), h("label", null, "Code", code), er, b)));
}

function quiEtesVous(l, code) {
  const er = h("p", { class: "err petit", role: "alert" });
  $("#app").replaceChildren(h("div", { class: "entree" }, h("div", { class: "form", id: "qui" }, h("h1", null, "Qui êtes-vous ?"), l.map(x => h("button", { class: "b", onclick: async e => { const bs = document.querySelectorAll("#qui button"); bs.forEach(b => b.disabled = true);
    try { const r = await api("connexion", { code, qui: x.id }); jeton = r.jeton; mem.set("suivi_jeton", jeton); attente(); charger(); } catch (e) { er.textContent = ERR[e.message] || ERR.reseau; bs.forEach(b => b.disabled = false); } } }, x.nom)), er)));
}

/* ---------- navigation ---------- */
function aller(v, remplace) { vue = v; const u = "#" + [v.page, v.id, v.doc].filter(Boolean).join("/"); remplace ? history.replaceState(null, "", u) : history.pushState(null, "", u); dessiner(); scrollTo(0, 0); if (v.vers) { const c = document.getElementById(v.vers); if (c) { c.open = true; c.scrollIntoView(); } } }
function lireAdresse() { const [p, id, doc] = location.hash.slice(1).split("/"); vue = ["accueil", "etude", "doc", "projets", "historique", "avis"].includes(p) ? { page: p, id, doc } : { page: "accueil" }; }
addEventListener("popstate", () => { lireAdresse(); if (D) dessiner(); });
const ouvrir = (id, vers) => { const x = chose(id); if (!x) return; x.question ? (ouverts["p-" + id] = true, aller({ page: "projets", vers: "p-" + id })) : (vers && (ouverts[id + vers] = true), aller({ page: "etude", id, vers: vers ? id + vers : null })); };
function pli(cle, icone, nom, droite, corps, ouvert) {
  const d = h("details", { id: cle, open: ouverts[cle] ?? !!ouvert }, h("summary", null, icone && ic(icone), h("span", null, nom), h("span", { class: "n" }, droite || ""), ic("bas")), h("div", { class: "corps" }, corps));
  d.addEventListener("toggle", () => { ouverts[cle] = d.open; }); return d;
}
function dessiner() {
  if (!D) return; const y = scrollY;
  const page = { accueil: pAccueil, etude: pEtude, doc: pDoc, projets: pProjets, historique: pHistorique, avis: pAvis }[vue.page]();
  const o = (p, i, n) => h("button", { onclick: () => aller({ page: p }), "aria-current": vue.page === p || (p === "accueil" && ["etude", "doc"].includes(vue.page)) ? "page" : null }, ic(i), h("span", null, n));
  $("#app").replaceChildren(h("main", null, page), h("nav", { "aria-label": "Menu" }, o("accueil", "accueil", "Accueil"), D.projets.length ? o("projets", "projets", "Idées") : null, o("historique", "temps", "Journal"), o("avis", "avis", "Votre avis")));
  document.title = ["etude", "doc"].includes(vue.page) && chose(vue.id) ? chose(vue.id).titre : "Suivi des études"; scrollTo(0, y);
}

/* ---------- accueil ---------- */
const visibles = l => (l || []).filter(x => !x.masque);
function nouveautes() { return [...D.historique.map(x => ({ ...x, type: "h" })), ...D.commentaires.map(x => ({ ...x, type: "c" })), ...D.commentaires.filter(x => x.reponse && D.derniereVisite && x.reponse.le > D.derniereVisite && x.reponse.par !== D.moi.id).map(x => ({ ...x, type: "r", le: x.reponse.le, moi: false, id: x.id + "r" }))].filter(neuf).sort((a, b) => a.le < b.le ? 1 : -1); }
const phrase = x => x.masque ? `Remarque réservée de ${x.nom}` : x.type === "r" ? `Remarque prise en compte : ${x.texte}` : x.type === "c" ? `${x.nom} : ${x.texte}` : x.texte;
function lien(x, vers) { return h("li", null, h("button", { class: "ligne", onclick: () => ouvrir(x.etude, vers) }, h("span", null, h("span", { class: "doux petit" }, titre(x.etude)), h("br"), x.quoi || phrase(x)), ic("droite"))); }
function attendus(e) { // actions, plus une ligne qui compte les décisions à prendre
  const n = {}; visibles(e.decisions).forEach(d => n[d.qui] = (n[d.qui] || 0) + 1);
  return [...Object.entries(n).map(([qui, k]) => ({ etude: e.id, qui, quoi: k > 1 ? `${k} décisions à prendre` : "1 décision à prendre", date: e.echeance, vers: "-dec" })), ...visibles(e.actions).map(a => ({ ...a, etude: e.id }))];
}
function abrege(cle, l) { // trois lignes, le reste au toucher : les études restent visibles
  const tout = ouverts["tout-" + cle] || l.length <= 4;
  return [h("ul", { class: "liste" }, tout ? l : l.slice(0, 3)), tout ? null : h("button", { class: "retour", onclick: () => { ouverts["tout-" + cle] = true; dessiner(); } }, `Voir les ${l.length - 3} autres`)];
}
const teinte = e => "t-" + (e && e.teinte || "ardoise");
const salut = () => (new Date().getHours() < 18 ? "Bonjour " : "Bonsoir ") + D.moi.nom.split(" ")[0];
function accueilli(act, p) { // en tête : ce qui attend la personne, étude par étude
  const l = act.map(a => { const e = D.etudes.find(x => x.id === a.etude); return h("li", null, h("button", { class: "tache " + teinte(e), onclick: () => ouvrir(a.etude, a.vers) }, h("span", { class: "vignette" }, dessin(e.dessin)), h("span", { class: "quoi" }, h("span", { class: "ou" }, e.titre), h("b", null, a.quoi), a.date ? h("span", { class: "ou" }, "avant le " + a.date) : null), ic("droite"))); });
  const tout = ouverts["tout-attend"] || l.length <= 4;
  return h("section", { class: "attend", "aria-label": "Ce qui vous attend" }, h("div", { class: "bonjour" }, h("h1", null, filtre ? "Avec " + nomDe(filtre) : salut()), h("p", null, !l.length ? (filtre ? "Rien ne l'attend pour le moment." : "Rien ne vous attend pour le moment.") : `${l.length} ${l.length > 1 ? "actions" : "action"} ${filtre ? (l.length > 1 ? "attendent " : "attend ") + nomDe(filtre) : l.length > 1 ? "vous attendent" : "vous attend"}.`)),
    l.length ? h("ul", { class: "taches" }, tout ? l : l.slice(0, 3), tout ? null : h("li", null, h("button", { class: "tache plus", onclick: () => { ouverts["tout-attend"] = true; dessiner(); } }, `Voir les ${l.length - 3} autres`, ic("bas")))) : null);
}
function pAccueil() {
  const n = nouveautes(), p = filtre || D.moi.id, es = D.etudes.filter(e => !filtre || e.participants.includes(filtre));
  const act = es.flatMap(e => attendus(e).filter(a => a.qui === p));
  const champ = h("input", { type: "search", value: cherche, placeholder: "Chercher une étude, une remarque…", "aria-label": "Chercher", oninput: e => { cherche = e.target.value; zone.replaceChildren(...contenu()); } });
  const zone = h("div");
  const contenu = () => {
    if (cherche.trim().length > 1) return resultats();
    return [ accueilli(act, p),
      D.derniereVisite ? pli("neuf", "temps", "Nouveau depuis votre visite", `${jour(D.derniereVisite)} · ${n.length || "rien"}`, n.length ? abrege("neuf", n.map(x => lien(x, x.type === "h" ? "-hist" : "-rem"))) : h("p", { class: "doux" }, "Rien n'a changé."), false) : null,
      ...D.espaces.map(s => { const l = es.filter(e => e.espace === s.id); return l.length ? [D.espaces.length > 1 ? h("h2", null, s.nom) : h("h2", null, "Les études"), h("div", { class: "grille" }, l.map(e => carte(e, n)))] : []; }).flat()].filter(Boolean);
  };
  zone.append(...contenu());
  return [zone, h("div", { class: "form deux outils" }, champ, D.moi.admin ? h("select", { "aria-label": "Filtrer par personne", onchange: e => { filtre = e.target.value; dessiner(); } }, h("option", { value: "" }, "Toutes les personnes"), D.personnes.filter(x => x.id !== D.moi.id).map(x => h("option", { value: x.id, selected: filtre === x.id }, "Avec " + x.court))) : null)];
}
function jauge(e) { // un segment par étape : fait, en cours, à venir
  const l = visibles(e.etapes), f = l.filter(x => x.etat === "fait").length, c = l.filter(x => x.etat === "encours").length;
  return h("div", { class: "avance" }, h("div", { class: "pas", "aria-hidden": "true" }, l.map(x => h("span", { class: x.etat }))), h("p", null, `${f} ${f > 1 ? "étapes faites" : "étape faite"} sur ${l.length}${c ? `, ${c} en cours` : ""}`));
}
const pastille = e => h("span", { class: "pastille" + (e.statut === "encours" ? "" : " al") }, e.statutTexte);
const quand = p => p.date === "à fixer" ? "date à fixer" : p.date;
function bloc(e) { return visibles(e.bloque).map(b => h("div", { class: "bloque" }, ic("alerte"), h("span", null, b.quoi))); }
function carte(e, n) {
  const m = n.filter(x => x.etude === e.id).length, q = {}; attendus(e).forEach(a => q[a.qui] = (q[a.qui] || 0) + 1);
  return h("button", { class: "carte etude " + teinte(e), onclick: () => ouvrir(e.id) }, h("span", { class: "vignette" }, dessin(e.dessin)),
    h("span", { class: "dedans" }, h("span", { class: "tete" }, pastille(e), h("span", { class: m ? "neuf" : "quand" }, m ? `${m} ${m > 1 ? "nouveautés" : "nouveauté"}` : "au " + jour(e.maj + "T12:00:00Z"))), h("h3", null, e.titre),
      h("span", { class: "suite" }, h("span", { class: "nom" }, "Prochaine étape"), h("b", null, e.prochaine.quoi), h("span", { class: "nom" }, quand(e.prochaine))),
      jauge(e), Object.keys(q).length ? h("span", { class: "qui" }, Object.entries(q).map(([k, v]) => h("span", null, `${k === D.moi.id ? "Vous" : nomDe(k)} : ${v} ${v > 1 ? "actions" : "action"}`))) : null, bloc(e)));
}
function resultats() {
  const net = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), q = net(cherche.trim()), r = [];
  const voir = (etude, quoi, vers, ...t) => { if (net(t.filter(Boolean).join(" ")).includes(q)) r.push(lien({ etude, quoi }, vers)); };
  D.etudes.forEach(e => { voir(e.id, e.point, null, e.titre, e.point, ...e.resume, ...e.participants.map(nomDe)); visibles(e.etapes).forEach(x => voir(e.id, x.titre, "-route", x.titre, x.detail)); visibles(e.decisions).forEach(x => voir(e.id, x.quoi, "-dec", x.quoi, x.reco)); visibles(e.ressources).forEach(x => voir(e.id, x.titre, "-res", x.titre, x.resume)); });
  D.projets.forEach(x => voir(x.id, x.titre, null, x.titre, x.question, x.methode)); visibles(D.commentaires).forEach(x => voir(x.etude, `${x.nom} : ${x.texte}`, "-rem", x.texte, x.nom, x.reponse && x.reponse.texte)); D.historique.forEach(x => voir(x.etude, x.texte, "-hist", x.texte, x.avant, x.pourquoi));
  return [h("h2", null, r.length ? `${r.length} ${r.length > 1 ? "résultats" : "résultat"}` : "Aucun résultat"), r.length ? h("div", { class: "carte" }, h("ul", { class: "liste" }, r.slice(0, 40))) : h("p", { class: "doux" }, "Essayez un autre mot.")];
}

/* ---------- document (protocole) ---------- */
const lisible = r => !r.masque && r.lire && !r.lire.masque;
const infoDoc = r => [`${r.lire.version}${/ée$/.test(r.lire.version) ? " le " : " du "}${r.lire.date}`, r.prive || r.lire.prive ? "visible de vous seul" : ""].filter(Boolean).join(", ");
const boutonDoc = (e, r, nom) => h("button", { class: "b lire", onclick: () => aller({ page: "doc", id: e.id, doc: r.id }) }, ic("livre"), h("span", null, nom || "Lire"));
let docs = {}; // gardé en mémoire seulement, jamais sur l'appareil
const enLigne = l => l.map(x => typeof x === "string" ? x : h({ b: "b", i: "i", sup: "sup" }[x[0]] || "span", null, x[1]));
function blocDoc(b) {
  if (b.t === "table") return h("div", { class: "tableau", tabindex: "0", role: "region", "aria-label": "Tableau" }, h("table", null, b.l.map((l, i) => h("tr", null, l.map(c => h(i || !b.entete ? "td" : "th", null, enLigne(c)))))));
  if (b.t === "ul" || b.t === "ol") return h(b.t, null, b.l.map(x => h("li", null, enLigne(x))));
  return h({ h2: "h2", h3: "h3" }[b.t] || "p", { class: b.t === "note" ? "note" : null }, enLigne(b.x));
}
function pDoc() {
  const e = D.etudes.find(x => x.id === vue.id), r = e && e.ressources.find(x => x.id === vue.doc); if (!r || !lisible(r)) { vue = e ? { page: "etude", id: e.id } : { page: "accueil" }; return e ? pEtude() : pAccueil(); }
  const k = [e.id, r.id, r.lire.version, r.lire.date].join("/"), zone = h("article", { class: "carte doc" });
  const montrer = () => zone.replaceChildren(...docs[k].map(blocDoc));
  const chercher = async () => { zone.replaceChildren(h("div", { class: "attente", role: "status", "aria-label": "Chargement" }, ic("rond")));
    try { docs[k] = (await api("document", { etude: e.id, id: r.id })).blocs; montrer(); } catch (x) { zone.replaceChildren(h("p", null, x.message === "introuvable" ? "Ce document n'est plus disponible." : "Le document ne s'ouvre pas. Vérifiez votre connexion."), h("button", { class: "b2", onclick: chercher }, "Réessayer")); } };
  docs[k] ? montrer() : chercher();
  return h("div", { class: "etroit" }, h("button", { class: "retour", onclick: () => aller({ page: "etude", id: e.id }) }, ic("gauche"), "Retour à l'étude"), h("h1", null, r.titre), h("p", { class: "doux petit" }, [e.titre, infoDoc(r)].filter(Boolean).join(" · ")), zone);
}

/* ---------- étude ---------- */
const seul = x => x.prive ? h("div", { class: "doux petit" }, "Visible de vous seul") : null;
const reserve = t => h("div", { class: "masque" }, ic("cadenas"), h("span", null, t || "Élément réservé jusqu'à la fin des lectures en aveugle."));
function pEtude() {
  const e = D.etudes.find(x => x.id === vue.id); if (!e) { vue = { page: "accueil" }; return pAccueil(); }
  const co = D.commentaires.filter(c => c.etude === e.id), ci = D.historique.filter(x => x.etude === e.id && x.type), aP = visibles(e.decisions), att = co.filter(c => !c.reponse).length;
  const remarquesDe = x => (k => k ? h("div", { class: "petit" }, `${k} ${k > 1 ? "remarques" : "remarque"}`) : null)(co.filter(c => c.etape === x.id).length);
  return h("div", { class: "fiche " + teinte(e) }, h("button", { class: "retour", onclick: () => aller({ page: "accueil" }) }, ic("gauche"), "Toutes les études"),
    h("header", { class: "une" }, h("div", { class: "vignette" }, dessin(e.dessin)), h("div", { class: "mots" }, h("div", { class: "tete" }, pastille(e), h("span", { class: "quand" }, "Mis à jour le " + jour(e.maj + "T12:00:00Z"))), h("h1", null, e.titre), h("p", { class: "avec" }, e.participants.map(nomDe).join(", ")),
      (r => r ? h("div", { class: "acces" }, boutonDoc(e, r, "Lire le protocole"), h("span", { class: "petit" }, infoDoc(r))) : null)(e.ressources.find(r => lisible(r) && r.type === "protocole")))),
    h("section", { class: "cap" }, h("div", null, h("span", { class: "nom" }, "Prochaine étape"), h("p", { class: "grand" }, e.prochaine.quoi), h("p", { class: "nom" }, quand(e.prochaine))), h("div", null, h("span", { class: "nom" }, "Dernière avancée"), h("p", null, e.point, e.pointProvisoire ? " (provisoire)" : "")), bloc(e)),
    h("section", { class: "chemin", id: e.id + "-route" }, h("h2", null, "Les étapes"), h("p", { class: "nom" }, `${e.etapes.filter(x => x.etat === "fait").length} sur ${e.etapes.length} faites`),
      h("ol", { class: "frise" }, e.etapes.map(x => x.masque ? h("li", null, h("span", { class: "rond" }), reserve()) : h("li", { class: x.etat }, h("span", { class: "rond" }, x.etat === "fait" ? ic("ok") : null), h("div", null, h("b", null, x.titre), h("div", { class: "petit etat" }, { fait: "Fait", encours: "En cours", avenir: "À venir" }[x.etat] + (x.date ? (x.date === "à fixer" ? ", date à fixer" : ", " + x.date) : "")), x.detail ? h("div", { class: "petit" }, x.detail) : null, seul(x), remarquesDe(x)))))),
    visibles(e.actions).length ? h("section", { class: "carte" }, h("h2", null, "Qui fait quoi"), h("ul", { class: "liste" }, visibles(e.actions).map(a => h("li", null, h("b", null, nomDe(a.qui)), " : ", a.quoi, a.date ? ` (avant le ${a.date})` : "", a.prive ? h("span", { class: "doux petit" }, " · visible de vous seul") : "")))) : null,
    pli(e.id + "-but", "projets", "La question", "", h("div", { class: "resume" }, e.resume.map(t => h("p", null, t))), true),
    aP.length ? pli(e.id + "-dec", "choix", "Décisions à prendre", String(aP.length), h("ul", { class: "liste" }, aP.map(d => h("li", null, d.quoi, h("div", { class: "doux petit" }, `Par ${nomDe(d.qui)}`, d.reco ? `. Proposition : ${d.reco}` : ""), seul(d))))) : null,
    e.ressources.length ? pli(e.id + "-res", "livre", "Ressources", String(e.ressources.length), h("ul", { class: "liste" }, e.ressources.map(r => h("li", null, r.masque ? reserve("Document réservé jusqu'à la fin des lectures en aveugle.") : [h("b", null, r.titre), h("p", { class: "petit" }, r.resume), (l => l.length ? h("p", { class: "doux petit" }, `${l.length > 1 ? `Modifié ${l.length} fois, la dernière` : "Modifié"} le ${jour(l[0].le)}`) : null)(D.historique.filter(x => x.etude === e.id && x.doc === r.id)), seul(r), lisible(r) ? h("div", { class: "acces" }, boutonDoc(e, r), h("span", { class: "doux petit" }, infoDoc(r))) : null, /^https:\/\//.test(r.url || "") ? h("a", { class: "lien", href: r.url, target: "_blank", rel: "noopener noreferrer" }, "Ouvrir", ic("sortie")) : null])))) : null,
    pli(e.id + "-rem", "avis", "Remarques", att ? `${att} à traiter` : co.length ? "toutes traitées" : "", [remarques(co, e), formulaire(e)]),
    ci.length ? pli(e.id + "-hist", "temps", "Changements et idées", String(ci.length), journal(ci)) : null,
    D.moi.admin && e.aveugle ? pli(e.id + "-avg", "cadenas", "Lecture en aveugle", "", [h("p", { class: "petit doux" }, "Résultats, référence et réponses des IA restent cachés, même dans les remarques. Débloquez une personne quand elle a fini toutes ses lectures."), D.lecteurs.filter(l => !l.etudes || l.etudes.includes(e.id)).map(l => h("label", { class: "case" }, h("input", { type: "checkbox", checked: l.debloque.includes(e.id), onchange: async ev => { const c = ev.target; if (c.checked && !confirm(`Montrer les résultats de cette étude à ${l.nom} ?`)) { c.checked = false; return; } c.disabled = true; await agir(() => api("debloquer", { etude: e.id, personne: l.id, oui: c.checked }), c.checked ? "Résultats visibles." : "Résultats cachés."); } }), h("span", null, `${l.nom} voit les résultats`)))]) : null);
}
async function agir(f, msg) { try { await f(); annoncer(msg); if (document.activeElement) document.activeElement.blur(); occupe = false; await charger(); return true; } catch (e) { annoncer(ERR[e.message] || ERR.reseau); return false; } }
const ORIG = { mail: "par mail", document: "dans le document commun", oral: "à l'oral" };
function remarques(l, e) {
  if (!l.length) return h("p", { class: "doux" }, "Aucune remarque pour l'instant.");
  return h("ul", { class: "liste" }, l.map(c => { const et = (e.etapes || []).find(x => x.id === c.etape), k = "rep" + c.id;
    return h("li", { class: "com" }, h("div", { class: "petit doux" }, h("b", null, c.nom), `, ${jour(c.le)}`, ORIG[c.source] ? `, ${ORIG[c.source]}` : ` à ${heure(c.le)}`, et ? ` · ${et.titre}` : ""), c.masque ? reserve("Remarque réservée : elle peut contenir un résultat.") : [h("p", null, c.texte),
      c.reserve ? h("div", { class: "petit doux" }, "Réservée : seules les personnes débloquées la voient. ", D.moi.admin ? h("button", { class: "b2", onclick: () => confirm("Cette remarque ne contient aucun résultat ?") && agir(() => api("publierCom", { id: c.id }), "Remarque visible de tous.") }, "Rendre visible") : null) : null,
      c.reponse ? h("div", { class: "rep" }, h("span", { class: "pastille" }, "Prise en compte"), h("p", null, c.reponse.masque ? "Réponse réservée." : c.reponse.texte), h("div", { class: "petit doux" }, `${c.reponse.nom}, ${jour(c.reponse.le)}`)) :
        brouillons[k] != null ? h("form", { class: "form", onsubmit: async ev => { ev.preventDefault(); const b = ev.target.querySelector(".b"); b.disabled = true; if (await agir(() => api("traiter", { id: c.id, reponse: brouillons[k] }), "Remarque prise en compte.")) { delete brouillons[k]; dessiner(); } else b.disabled = false; } }, h("label", null, "Ce qui a été fait", h("textarea", { maxlength: 2000, value: brouillons[k], oninput: ev => brouillons[k] = ev.target.value })), h("button", { class: "b" }, "Valider")) :
          h("button", { class: "b2", onclick: () => { brouillons[k] = ""; dessiner(); } }, "Prise en compte")]); }));
}
function formulaire(e) {
  const k = "com" + e.id, b = brouillons[k] || (brouillons[k] = { texte: "", etape: "", resultat: false, idem: alea() }), et = visibles(e.etapes);
  return h("form", { class: "form", onsubmit: async ev => { ev.preventDefault(); const bt = ev.target.querySelector(".b"); if (bt.disabled) return; bt.disabled = true; bt.textContent = "Envoi…"; let r;
    const ok = await agir(async () => { r = await api("commenter", { etude: e.id, etape: b.etape || null, texte: b.texte, resultat: b.resultat, idem: b.idem }); delete brouillons[k]; }, "Remarque ajoutée."); if (ok && r.reserve) annoncer("Remarque ajoutée, réservée car elle peut contenir un résultat."); if (!ok) { bt.disabled = false; bt.textContent = "Envoyer"; } } },
    h("label", null, "Votre remarque", h("textarea", { maxlength: 2000, value: b.texte, oninput: ev => b.texte = ev.target.value })),
    et.length ? h("label", null, "Étape concernée", h("select", { onchange: ev => b.etape = ev.target.value }, h("option", { value: "" }, "Toute l'étude"), et.map(x => h("option", { value: x.id, selected: b.etape === x.id }, x.titre)))) : null,
    e.aveugle ? h("label", { class: "case" }, h("input", { type: "checkbox", checked: b.resultat, onchange: ev => b.resultat = ev.target.checked }), h("span", null, "Contient un résultat ou une réponse d'IA")) : null, h("button", { class: "b" }, "Envoyer"));
}

/* ---------- historique, idées, avis ---------- */
const GENRE = x => ({ direction: x.avant ? "Changement" : "Décision", idee: "Idée", remarque: "Remarque" }[x.type] || "Avancée");
const nomDoc = x => { const e = x.doc && D.etudes.find(e => e.id === x.etude), r = e && e.ressources.find(r => r.id === x.doc); return r && !r.masque ? `modifie : ${r.titre}` : ""; };
const phraseJ = x => x.type === "remarque" ? h("button", { class: "ligne", onclick: () => ouvrir(x.etude, "-rem") }, h("span", null, x.masque ? "Remarque réservée" : x.texte), ic("droite")) : x.texte;
function journal(l, avecEtude) {
  if (!l.length) return h("p", { class: "doux" }, "Rien à cette date."); const js = [...new Set(l.map(x => cleJour(x.le)))];
  return js.map(j => [h("h2", null, new Date(j + "T12:00:00Z").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })), h("ul", { class: "liste" }, l.filter(x => cleJour(x.le) === j).map(x => h("li", null, h("div", { class: "doux petit" }, h("span", { class: "genre " + (x.type || "avancee") }, GENRE(x)), avecEtude ? ` ${titre(x.etude)}` : null), phraseJ(x), x.avant ? h("div", { class: "petit" }, h("b", null, "Avant : "), x.avant) : null, x.pourquoi ? h("div", { class: "petit" }, h("b", null, "Pourquoi : "), x.pourquoi) : null, visibles(x.details).length ? h("ul", { class: "dif" }, visibles(x.details).map(d => h("li", null, d.t))) : null, h("div", { class: "doux petit" }, [x.qui, nomDoc(x)].filter(Boolean).join(", ")), x.provisoire ? [" ", h("span", { class: "pastille al" }, "Provisoire")] : null, x.controle ? [" ", h("span", { class: "pastille" }, "Contrôlé")] : null, x.prive ? h("div", { class: "doux petit" }, "Visible de vous seul") : null)))]);
}
function pHistorique() {
  const tout = [...D.historique, ...D.commentaires.map(c => ({ id: c.id, etude: c.etude, le: c.le, type: "remarque", texte: c.texte, masque: c.masque, qui: `${c.nom}${c.reponse ? ", prise en compte" : ""}` }))].sort((a, b) => a.le < b.le ? 1 : -1);
  const l = tout.filter(x => (!histo.etude || x.etude === histo.etude) && (!histo.jour || cleJour(x.le) === histo.jour) && (!histo.type || (x.type || "avancee") === histo.type));
  const liste = (nom, cle, o) => h("label", null, nom, h("select", { onchange: e => { histo[cle] = e.target.value; dessiner(); } }, o.map(([v, t]) => h("option", { value: v, selected: histo[cle] === v }, t))));
  return h("div", { class: "etroit" }, h("h1", null, "Journal"), h("div", { class: "form trois" }, liste("Afficher", "type", [["", "Tout"], ["direction", "Changements"], ["idee", "Idées"], ["remarque", "Remarques"], ["avancee", "Avancées"]]), liste("Étude", "etude", [["", "Toutes"], ...D.etudes.map(e => [e.id, e.titre])]), h("label", null, "Jour", h("input", { type: "date", value: histo.jour, onchange: e => { histo.jour = e.target.value; dessiner(); } }))), journal(l, true));
}
function pProjets() {
  const lib = D.projets.filter(p => !p.etude), etu = D.etudes.map(e => ({ e, l: D.projets.filter(p => p.etude === e.id) })).filter(x => x.l.length), min = t => t.toLowerCase();
  return h("div", { class: "etroit" }, h("h1", null, "Idées à étudier"), D.lienDoc ? h("a", { class: "lien", href: D.lienDoc, target: "_blank", rel: "noopener noreferrer" }, "Ouvrir le document commun", ic("sortie")) : null, lib.map(p => { const c = D.commentaires.filter(x => x.etude === p.id);
    return pli("p-" + p.id, null, p.titre, c.length ? `${c.length} ${c.length > 1 ? "remarques" : "remarque"}` : "", [h("p", null, p.question), p.methode ? h("p", { class: "petit" }, p.methode) : null, h("p", { class: "doux petit" }, [`Proposé par ${nomDe(p.par)}`, p.lettre ? `projet ${p.lettre} du document` : "", /fixer/i.test(p.priorite || "à fixer") ? "" : min(p.priorite), /fixer/i.test(p.delai || "à fixer") ? "" : `délai estimé ${min(p.delai)}`].filter(Boolean).join(", ") + "."), c.length ? remarques(c, p) : null, formulaire(p)]); }),
    etu.length ? [h("h2", null, "Déjà devenues des études"), h("div", { class: "carte" }, h("ul", { class: "liste" }, etu.map(({ e, l }) => h("li", null, h("button", { class: "ligne", onclick: () => ouvrir(e.id) }, h("span", null, e.titre, h("br"), h("span", { class: "doux petit" }, l.map(p => `Projet ${p.lettre}, ${nomDe(p.par)}`).join(" ; "))), ic("droite"))))))] : null);
}
function pAvis() {
  const b = brouillons.avis || (brouillons.avis = { texte: "", idem: alea() });
  return h("div", { class: "etroit" }, h("h1", null, "Votre avis sur ce site"), h("p", { class: "doux" }, "Ce qui manque, ce qui gêne, ce qui est inutile. Pour parler d'une étude, écrivez plutôt dans ses remarques."),
    h("form", { class: "form", onsubmit: async ev => { ev.preventDefault(); const bt = ev.target.querySelector(".b"); if (bt.disabled) return; bt.disabled = true; if (!await agir(async () => { await api("avis", b); delete brouillons.avis; }, "Merci, avis envoyé.")) bt.disabled = false; } }, h("label", null, "Votre avis", h("textarea", { maxlength: 2000, value: b.texte, oninput: ev => b.texte = ev.target.value })), h("button", { class: "b" }, "Envoyer")),
    D.avis.length ? [h("h2", null, D.moi.admin ? "Avis reçus" : "Vos avis"), h("div", { class: "carte" }, h("ul", { class: "liste" }, D.avis.map(a => h("li", { class: "com" }, h("div", { class: "petit doux" }, `${a.nom}, ${jour(a.le)}`), h("p", null, a.texte)))))] : null,
    h("h2", null, "Réglages"), h("div", { class: "carte form" }, h("label", null, "Apparence", h("select", { onchange: e => { mem.set("suivi_theme", e.target.value || null); theme(e.target.value); } }, [["", "Comme l'appareil"], ["clair", "Clair"], ["sombre", "Sombre"]].map(([v, t]) => h("option", { value: v, selected: (mem.get("suivi_theme") || "") === v }, t)))),
      h("p", { class: "petit doux" }, `Connecté : ${D.moi.nom}`), D.moi.reduit ? h("p", { class: "petit" }, "Vous êtes dans l'espace commun. Vos éléments réservés s'ouvrent avec votre code personnel : déconnectez-vous, puis entrez-le.") : null, h("button", { class: "b2", onclick: async () => { try { await api("sortir"); } catch { } jeton = null; D = null; docs = {}; brouillons = {}; mem.set("suivi_jeton", null); entree(); } }, "Se déconnecter")));
}

/* ---------- actualisation ---------- */
{ const z = $("#tirer"); z.append(ic("rond")); let y0 = null, d = 0;
  addEventListener("touchstart", e => { y0 = D && scrollY <= 0 && e.touches.length === 1 && !e.target.closest("textarea,input,select,nav") ? e.touches[0].clientY : null; d = 0; }, { passive: true });
  addEventListener("touchmove", e => { if (y0 == null) return; d = e.touches[0].clientY - y0; if (d > 0 && scrollY <= 0) { z.style.opacity = Math.min(1, d / 90); z.style.transform = `translateY(${Math.min(60, d / 2)}px) rotate(${d * 2}deg)`; } }, { passive: true });
  addEventListener("touchend", async () => { if (y0 == null) return; y0 = null; if (d > 90 && scrollY <= 0) { z.classList.add("tourne"); await charger(); z.classList.remove("tourne"); } z.style.opacity = 0; z.style.transform = ""; }); }
setInterval(() => { if (jeton && D && !document.hidden) charger(true); }, 60000);
addEventListener("visibilitychange", () => { if (jeton && D && !document.hidden) charger(true); });
lireAdresse(); if (jeton) { attente(); charger(); } else entree();

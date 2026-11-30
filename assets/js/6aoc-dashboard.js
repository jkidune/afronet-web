/*
 * 6AOC organiser dashboard (/6aoc/dashboard). PIN-protected by the backend (`dashboard` action);
 * the PIN is kept in sessionStorage only. All values from the sheet are written with textContent.
 */
(function () {
  "use strict";

  var A = window.AOC;
  if (!A) return;
  var EVERY = 60000, PIN_KEY = "aocDashPin";

  var S = {
    en: {
      docTitle: "6AOC organiser dashboard",
      title: "6AOC organiser dashboard",
      refresh: "Refresh", manual: "Manual check-in", logout: "Log out",
      pinTitle: "Organisers only", pinLead: "Enter the dashboard PIN to see attendee details.", pinLabel: "PIN", open: "Open dashboard",
      errPinEmpty: "Please enter the PIN.", errBadPin: "Wrong PIN. Please try again.",
      errNet: "Can't reach the check-in service. Check your connection and try again.",
      errServer: "The check-in service had a problem. Please try again.",
      notConfigured: "The check-in service isn't connected yet. The dashboard works once the API address is set.",
      staleMsg: "Couldn't refresh. Showing data from {time} CAT.",
      updated: "Updated {time} CAT", loading: "Loading…",
      cToday: "Checked in today", cTotal: "Total delegates", cRegistered: "Registered", cCountries: "Countries",
      cWalk: "Walk-ins today", cPolicyLab: "Policy Lab registrations", cSplit: "In person · online", cByDay: "By day", dayN: "Day {n}", ofReg: "of {n} registered", dShort: "D{n}",
      tAttendees: "Attendees", tToday: "Today's check-ins", tNotArrived: "Not arrived yet", tWalkIns: "Walk-ins", tCountries: "Countries",
      search: "Search name, email, ref, organisation…", showing: "Showing {n} of {total}",
      csv: "Download Excel (CSV)", print: "Print / Save PDF", empty: "Nothing to show.",
      hRef: "Ref", hName: "Name", hEmail: "Email", hOrg: "Organisation", hCountry: "Country", hPart: "Participation", hPay: "Payment",
      hSource: "Source", hTime: "Time", hMethod: "Method", hRegistered: "Registered", hAttended: "Attended", hToday: "Today",
      vSelf: "Self", vTeam: "Team", vOnSite: "On-site", vOnline: "Online", vInPerson: "In person",
      checkedAt: "checked in at {time}", notYet: "not checked in",
      printMeta: "Printed {date} {time} CAT · {n} rows",
      tExc: "Excursions", hChoice1: "1st choice", hChoice2: "2nd choice", hChoice3: "3rd choice", hAssigned: "Assigned", hChosenAt: "Chosen",
      siteFilter: "Site", allSites: "All sites", excAssigned: "assigned", excOfCap: "of {cap}", excNoCap: "no limit", excFirst: "{n} chose it 1st",
      excFull: "Full", excChosenCount: "{n} delegates have chosen",
      hPhone: "Phone", hNote: "Note", fvOnly: "Field-visit only", fvOnlyPill: "Not registered", fvOnlyTitle: "Field-visit only"
    },
    fr: {
      docTitle: "Tableau de bord 6AOC (organisateurs)",
      title: "Tableau de bord 6AOC",
      refresh: "Actualiser", manual: "Enregistrement manuel", logout: "Déconnexion",
      pinTitle: "Réservé aux organisateurs", pinLead: "Entrez le PIN du tableau de bord pour voir les participants.", pinLabel: "PIN", open: "Ouvrir le tableau de bord",
      errPinEmpty: "Veuillez entrer le PIN.", errBadPin: "PIN incorrect. Veuillez réessayer.",
      errNet: "Service d'enregistrement injoignable. Vérifiez votre connexion et réessayez.",
      errServer: "Le service d'enregistrement a rencontré un problème. Veuillez réessayer.",
      notConfigured: "Le service d'enregistrement n'est pas encore connecté. Le tableau de bord fonctionnera une fois l'adresse de l'API définie.",
      staleMsg: "Actualisation impossible. Données de {time} CAT.",
      updated: "Mis à jour à {time} CAT", loading: "Chargement…",
      cToday: "Enregistrés aujourd'hui", cTotal: "Total des délégués", cRegistered: "Inscrits", cCountries: "Pays",
      cWalk: "Sur place aujourd'hui", cPolicyLab: "Inscriptions au Policy Lab", cSplit: "Présentiel · en ligne", cByDay: "Par jour", dayN: "Jour {n}", ofReg: "sur {n} inscrits", dShort: "J{n}",
      tAttendees: "Participants", tToday: "Enregistrements du jour", tNotArrived: "Pas encore arrivés", tWalkIns: "Sur place", tCountries: "Pays",
      search: "Chercher nom, e-mail, réf., organisation…", showing: "{n} sur {total}",
      csv: "Télécharger Excel (CSV)", print: "Imprimer / PDF", empty: "Rien à afficher.",
      hRef: "Réf.", hName: "Nom", hEmail: "E-mail", hOrg: "Organisation", hCountry: "Pays", hPart: "Participation", hPay: "Paiement",
      hSource: "Source", hTime: "Heure", hMethod: "Méthode", hRegistered: "Inscrits", hAttended: "Présents", hToday: "Aujourd'hui",
      vSelf: "Autonome", vTeam: "Équipe", vOnSite: "Sur place", vOnline: "En ligne", vInPerson: "En présentiel",
      checkedAt: "enregistré à {time}", notYet: "non enregistré",
      printMeta: "Imprimé le {date} à {time} CAT · {n} lignes",
      tExc: "Visites de terrain", hChoice1: "1er choix", hChoice2: "2e choix", hChoice3: "3e choix", hAssigned: "Affectation", hChosenAt: "Choisi le",
      siteFilter: "Site", allSites: "Tous les sites", excAssigned: "affectés", excOfCap: "sur {cap}", excNoCap: "sans limite", excFirst: "{n} en 1er choix",
      excFull: "Complet", excChosenCount: "{n} délégués ont choisi",
      hPhone: "Téléphone", hNote: "Note", fvOnly: "Visites de terrain uniquement", fvOnlyPill: "Non inscrit(e)", fvOnlyTitle: "Visites de terrain uniquement"
    }
  };

  var state = { lang: A.getLang(), data: null, lastOk: 0, tab: "attendees", q: {}, sort: {}, site: "", fvOnly: false, timer: null, busy: false };

  function $(id) { return document.getElementById(id); }
  function each(l, fn) { Array.prototype.forEach.call(l, fn); }
  function t(k, vars) {
    var s = S[state.lang][k] || S.en[k] || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); });
    return s;
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function icon(id) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "ico"); s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#" + id); s.appendChild(u);
    return s;
  }
  function num(n) { return typeof n === "number" && isFinite(n) ? n.toLocaleString(state.lang === "fr" ? "fr-FR" : "en-GB") : "–"; }
  function str(v) { return v == null ? "" : String(v); }

  /* ---------- value formatting ---------- */
  function payClass(p) {
    p = str(p).toLowerCase();
    if (!p) return "";
    if (/unpaid|not paid|due|pending|outstanding|impay/.test(p)) return "unpaid";
    if (/paid|payé|confirmed/.test(p)) return "paid";
    return "other";
  }
  function pill(text, cls) { var p = el("span", "pill pill--" + cls, text); return p; }
  function partLabel(v) { return v === "Online" ? t("vOnline") : v === "In person" ? t("vInPerson") : str(v); }
  function methodLabel(v) { return v === "team" ? t("vTeam") : v === "self" ? t("vSelf") : str(v); }
  function sourceLabel(v) { return v === "On-site" ? t("vOnSite") : v === "Online" ? t("vOnline") : str(v); }
  function dayCell(v, n) {
    var c = el("span");
    if (v) {
      c.className = "tick";
      c.appendChild(document.createTextNode("✓"));
      var tm = str(v);
      if (/^\d\d?:\d\d/.test(tm)) c.appendChild(el("small", "", A.timeFor(state.lang, tm.slice(0, 5))));
      c.setAttribute("aria-label", t("dShort", { n: n }) + ": " + t("checkedAt", { time: tm }));
    } else {
      c.className = "no";
      c.textContent = "—";
      c.setAttribute("aria-label", t("dShort", { n: n }) + ": " + t("notYet"));
    }
    return c;
  }

  /* ---------- columns ---------- */
  function col(key, label, o) { o = o || {}; o.key = key; o.label = label; return o; }
  var DAYS = [1, 2, 3, 4].map(function (n) {
    return col("d" + n, null, { day: n, cls: "day", render: function (r) { return dayCell(r["d" + n], n); }, csv: function (r) { return str(r["d" + n]); } });
  });
  var PERSON = [
    col("ref", "hRef", { cls: "mono" }),
    col("name", "hName", { cls: "primary" }),
    col("email", "hEmail", { csvOnly: true }),
    col("org", "hOrg"),
    col("country", "hCountry"),
    col("participation", "hPart", { render: function (r) { return document.createTextNode(partLabel(r.participation)); } }),
    col("payment", "hPay", { render: function (r) { var c = payClass(r.payment); return c ? pill(str(r.payment), c) : document.createTextNode(""); } })
  ];
  function tabs() {
    return [
      { id: "attendees", label: "tAttendees", rows: function (d) { return d.attendees || []; }, cols: PERSON.concat([col("source", "hSource", { render: function (r) { return r.source === "On-site" ? pill(sourceLabel(r.source), "onsite") : document.createTextNode(sourceLabel(r.source)); } })]).concat(DAYS) },
      { id: "today", label: "tToday", rows: function (d) { return (d.checkinsToday || []).slice().sort(function (a, b) { return str(b.time).localeCompare(str(a.time)); }); }, cols: [
        col("time", "hTime", { cls: "mono", render: function (r) { return document.createTextNode(A.timeFor(state.lang, str(r.time))); } }),
        col("ref", "hRef", { cls: "mono" }), col("name", "hName", { cls: "primary" }), col("country", "hCountry"),
        col("method", "hMethod", { render: function (r) { return document.createTextNode(methodLabel(r.method)); } })
      ] },
      { id: "notArrived", label: "tNotArrived", rows: function (d) { return d.notArrived || []; }, cols: PERSON },
      { id: "walkIns", label: "tWalkIns", rows: function (d) { return d.walkIns || []; }, cols: PERSON.concat([col("phone", "hPhone", { csvOnly: true, csvLabel: "Phone" })]).concat(DAYS) },
      { id: "excursions", label: "tExc", siteFilter: true, rows: function (d) { return (d.excursionList || []).slice().sort(function (a, b) { return str(b.time).localeCompare(str(a.time)); }); }, cols: [
        col("time", "hChosenAt", { cls: "mono", render: function (r) { return document.createTextNode(str(r.time).slice(0, 16)); } }),
        col("ref", "hRef", { cls: "mono" }), col("name", "hName", { cls: "primary" }), col("country", "hCountry"),
        col("phone", "hPhone", { cls: "mono" }),
        col("email", "hEmail", { csvOnly: true }),
        col("note", "hNote", { render: function (r) { if (!str(r.note).trim()) return document.createTextNode(""); var p = pill(t("fvOnlyPill"), "other"); p.title = str(r.note); return p; } }),
        col("choice1", "hChoice1", { render: siteCell("choice1"), csv: siteCsv("choice1") }),
        col("choice2", "hChoice2", { render: siteCell("choice2"), csv: siteCsv("choice2") }),
        col("choice3", "hChoice3", { render: siteCell("choice3"), csv: siteCsv("choice3") }),
        col("assigned", "hAssigned", { render: function (r) { return r.assigned ? pill(siteName(r.assigned), "paid") : document.createTextNode("—"); }, csv: siteCsv("assigned") }),
        col("method", "hMethod", { render: function (r) { return document.createTextNode(methodLabel(r.method)); } })
      ] },
      { id: "countries", label: "tCountries", rows: countryRows, cols: [
        col("country", "hCountry", { cls: "primary" }),
        col("registered", "hRegistered", { cls: "num", num: true }),
        col("attended", "hAttended", { cls: "num", num: true }),
        col("today", "hToday", { cls: "num", num: true })
      ] }
    ];
  }
  function excSites() { return (state.data && state.data.excursions && state.data.excursions.sites) || []; }
  function siteName(id) {
    var s = excSites().filter(function (x) { return x.id === id; })[0];
    return s ? (s.name || id) : str(id);
  }
  function siteCell(key) { return function (r) { return document.createTextNode(r[key] ? siteName(r[key]) : ""); }; }
  function siteCsv(key) { return function (r) { return r[key] ? siteName(r[key]) : ""; }; }
  function countryRows(d) {
    var map = {}, k = d.todayDay ? "d" + d.todayDay : null;
    (d.attendees || []).forEach(function (p) {
      var c = str(p.country).trim() || "—";
      var m = map[c] || (map[c] = { country: c, registered: 0, attended: 0, today: 0 });
      m.registered++;
      if (p.d1 || p.d2 || p.d3 || p.d4) m.attended++;
      if (k && p[k]) m.today++;
    });
    return Object.keys(map).map(function (c) { return map[c]; }).sort(function (a, b) { return b.attended - a.attended || b.registered - a.registered || a.country.localeCompare(b.country); });
  }
  function colLabel(c) { return c.day ? t("dShort", { n: c.day }) : t(c.label); }
  function tabById(id) { return tabs().filter(function (x) { return x.id === id; })[0]; }

  /* ---------- filtering, sorting ---------- */
  function visibleRows(tab) {
    var rows = tab.rows(state.data || {});
    if (tab.siteFilter && state.site) rows = rows.filter(function (r) { return r.assigned === state.site; });
    if (tab.siteFilter && state.fvOnly) rows = rows.filter(function (r) { return !!str(r.note).trim(); });
    var q = str(state.q[tab.id]).trim().toLowerCase();
    if (q) {
      var words = q.split(/\s+/);
      rows = rows.filter(function (r) {
        var hay = Object.keys(r).map(function (k) { return str(r[k]); }).join(" ").toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) > -1; });
      });
    }
    var s = state.sort[tab.id];
    if (s) {
      var c = tab.cols.filter(function (x) { return x.key === s.key; })[0];
      var dir = s.dir === "asc" ? 1 : -1;
      var coll = new Intl.Collator(state.lang, { numeric: true, sensitivity: "base" });
      rows = rows.slice().sort(function (a, b) {
        var x = a[s.key], y = b[s.key];
        if (c && c.num) return ((+x || 0) - (+y || 0)) * dir;
        if (c && c.day) { x = x ? "1" + str(x) : "0"; y = y ? "1" + str(y) : "0"; }
        return coll.compare(str(x), str(y)) * dir;
      });
    }
    return rows;
  }

  /* ---------- rendering ---------- */
  function card(label, value, sub, hero) {
    var c = el("div", "card" + (hero ? " card--hero" : ""));
    c.appendChild(el("p", "card__label", label));
    c.appendChild(el("p", "card__num", value));
    if (sub) c.appendChild(el("p", "card__sub", sub));
    return c;
  }
  function renderCards() {
    var d = state.data, box = $("cards");
    box.innerHTML = "";
    if (!d) return;
    box.appendChild(card(t("cToday"), num(d.checkedInToday), d.todayDay ? A.dayLabel(d.todayDay, state.lang) : "", true));
    box.appendChild(card(t("cTotal"), num(d.totalUniqueAttendees), typeof d.registeredTotal === "number" ? t("ofReg", { n: num(d.registeredTotal) }) : ""));
    box.appendChild(card(t("cCountries"), num(d.countriesCount)));
    box.appendChild(card(t("cWalk"), num(d.walkInsToday)));
    if (typeof d.policyLab === "number") box.appendChild(card(t("cPolicyLab"), num(d.policyLab)));
    box.appendChild(card(t("cSplit"), num(d.inPerson) + " · " + num(d.online)));
    var bd = card(t("cByDay"), "");
    bd.removeChild(bd.querySelector(".card__num"));
    var bars = el("div", "daybars"), lbls = el("div", "daylbls");
    var by = (d.byDay || []).slice(0, 4), max = Math.max.apply(null, by.concat([1]));
    [0, 1, 2, 3].forEach(function (i) {
      var v = by[i] || 0;
      var b = el("span", d.todayDay === i + 1 ? "is-today" : "");
      b.style.height = Math.max(4, Math.round(v / max * 100)) + "%";
      b.title = t("dayN", { n: i + 1 }) + ": " + v;
      bars.appendChild(b);
      lbls.appendChild(el("span", "", t("dShort", { n: i + 1 }) + " " + num(v)));
    });
    bd.appendChild(bars);
    bd.appendChild(lbls);
    box.appendChild(bd);
  }

  function renderTabs() {
    var bar = $("tabs");
    bar.innerHTML = "";
    tabs().forEach(function (tb) {
      var b = el("button", "tab");
      b.type = "button";
      b.id = "tab-" + tb.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "panel");
      b.setAttribute("aria-selected", tb.id === state.tab ? "true" : "false");
      b.tabIndex = tb.id === state.tab ? 0 : -1;
      b.appendChild(el("span", "", t(tb.label)));
      if (state.data) b.appendChild(el("span", "count", num(tb.rows(state.data).length)));
      b.addEventListener("click", function () { select(tb.id, false); });
      bar.appendChild(b);
    });
  }
  function select(id, focus) {
    state.tab = id;
    renderTabs();
    renderPanel();
    if (focus) $("tab-" + id).focus();
  }
  $("tabs").addEventListener("keydown", function (e) {
    var ids = tabs().map(function (x) { return x.id; }), i = ids.indexOf(state.tab);
    if (e.key === "ArrowRight") i = (i + 1) % ids.length;
    else if (e.key === "ArrowLeft") i = (i - 1 + ids.length) % ids.length;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = ids.length - 1;
    else return;
    e.preventDefault();
    select(ids[i], true);
  });

  function renderPanel() {
    var tab = tabById(state.tab), host = $("panels");
    host.innerHTML = "";
    var panel = el("section", "panel");
    panel.id = "panel";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "tab-" + tab.id);

    if (tab.siteFilter) {
      var ec = el("div", "exc-cards");
      ec.id = "exc-cards";
      ec.setAttribute("aria-label", t("tExc"));
      panel.appendChild(ec);
    }
    var tools = el("div", "tools");
    if (tab.siteFilter) {
      var lab = el("label", "site-filter");
      lab.appendChild(el("span", "", t("siteFilter")));
      var sel = el("select", "input");
      sel.id = "site";
      var all = el("option", "", t("allSites"));
      all.value = "";
      sel.appendChild(all);
      excSites().forEach(function (x) { var o = el("option", "", x.name || x.id); o.value = x.id; sel.appendChild(o); });
      sel.value = state.site;
      sel.addEventListener("change", function () { state.site = sel.value; renderTable(); });
      lab.appendChild(sel);
      tools.appendChild(lab);
      var fvl = el("label", "fv-only");
      var cb = el("input");
      cb.type = "checkbox";
      cb.id = "fv-only";
      cb.checked = state.fvOnly;
      cb.addEventListener("change", function () { state.fvOnly = cb.checked; renderTable(); });
      fvl.appendChild(cb);
      fvl.appendChild(el("span", "", t("fvOnly")));
      tools.appendChild(fvl);
    }
    var sw = el("div", "search");
    sw.appendChild(icon("i-search"));
    var inp = el("input", "input");
    inp.type = "search";
    inp.id = "q";
    inp.placeholder = t("search");
    inp.setAttribute("aria-label", t("search"));
    inp.value = state.q[tab.id] || "";
    inp.addEventListener("input", function () { state.q[tab.id] = inp.value; renderTable(); });
    sw.appendChild(inp);
    tools.appendChild(sw);
    var info = el("p", "tools__info");
    info.id = "info";
    info.setAttribute("aria-live", "polite");
    tools.appendChild(info);
    var right = el("div", "tools__right");
    var csv = el("button", "btn btn--ghost");
    csv.type = "button";
    csv.appendChild(icon("i-dl"));
    csv.appendChild(el("span", "", t("csv")));
    csv.addEventListener("click", function () { downloadCsv(tab); });
    var pr = el("button", "btn btn--ghost");
    pr.type = "button";
    pr.appendChild(icon("i-print"));
    pr.appendChild(el("span", "", t("print")));
    pr.addEventListener("click", function () { preparePrint(tab); window.print(); });
    right.appendChild(csv);
    right.appendChild(pr);
    tools.appendChild(right);
    panel.appendChild(tools);

    var wrap = el("div", "tbl-wrap");
    wrap.id = "tbl";
    panel.appendChild(wrap);
    host.appendChild(panel);
    renderTable();
  }

  function renderTable() {
    var tab = tabById(state.tab), wrap = $("tbl");
    if (!wrap) return;
    if (tab.siteFilter) renderExcCards();
    var rows = visibleRows(tab), total = tab.rows(state.data || {}).length;
    $("info").textContent = t("showing", { n: num(rows.length), total: num(total) });
    var cols = tab.cols.filter(function (c) { return !c.csvOnly; });
    var s = state.sort[tab.id];
    var table = el("table");
    var cap = el("caption", "sr-only", t(tab.label));
    table.appendChild(cap);
    var thead = el("thead"), hr = el("tr");
    cols.forEach(function (c) {
      var th = el("th", c.cls === "num" || c.cls === "day" ? c.cls : "");
      th.scope = "col";
      th.setAttribute("aria-sort", s && s.key === c.key ? (s.dir === "asc" ? "ascending" : "descending") : "none");
      var b = el("button", "", colLabel(c));
      b.type = "button";
      b.addEventListener("click", function () {
        var cur = state.sort[tab.id];
        state.sort[tab.id] = { key: c.key, dir: cur && cur.key === c.key && cur.dir === "asc" ? "desc" : "asc" };
        renderTable();
        var again = $("tbl").querySelectorAll("th button")[cols.indexOf(c)];
        if (again) again.focus();
      });
      th.appendChild(b);
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el("tbody");
    rows.forEach(function (r) {
      var tr = el("tr");
      cols.forEach(function (c) {
        var td = el("td", c.cls || "");
        td.setAttribute("data-label", colLabel(c));
        if (c.render) td.appendChild(c.render(r));
        else td.textContent = c.num ? num(r[c.key]) : str(r[c.key]);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.innerHTML = "";
    if (!rows.length) wrap.appendChild(el("p", "empty", t("empty")));
    else wrap.appendChild(table);
  }

  function renderExcCards() {
    var box = $("exc-cards"), x = state.data && state.data.excursions;
    if (!box) return;
    box.innerHTML = "";
    if (!x) return;
    var total = card(t("tExc"), num(x.chosen), t("excChosenCount", { n: num(x.chosen) }));
    total.classList.add("card--hero");
    box.appendChild(total);
    (x.sites || []).forEach(function (site) {
      var cap = +site.cap || 0, full = cap && site.assigned >= cap;
      var c = card(site.name || site.id, num(site.assigned), (cap ? t("excOfCap", { cap: num(cap) }) : t("excNoCap")) + " · " + t("excFirst", { n: num(site.firstChoice) }));
      if (full) c.querySelector(".card__label").appendChild(pill(t("excFull"), "unpaid"));
      if (state.site === site.id) c.classList.add("card--hero");
      box.appendChild(c);
    });
  }

  /* ---------- CSV + print ---------- */
  function csvCell(v) {
    v = str(v);
    if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; // stop spreadsheet formulas
    return '"' + v.replace(/"/g, '""') + '"';
  }
  function stamp() {
    var now = A.now(), p = new Date(now + 2 * 3600 * 1000);
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    return p.getUTCFullYear() + "-" + pad(p.getUTCMonth() + 1) + "-" + pad(p.getUTCDate()) + "_" + pad(p.getUTCHours()) + pad(p.getUTCMinutes());
  }
  function downloadCsv(tab) {
    var rows = visibleRows(tab);
    var cols = tab.cols;
    var lines = [cols.map(function (c) { return csvCell(c.csvLabel || (c.day ? "Day " + c.day : S.en[c.label] || c.key)); }).join(",")];
    rows.forEach(function (r) {
      lines.push(cols.map(function (c) { return csvCell(c.csv ? c.csv(r) : r[c.key]); }).join(","));
    });
    var blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    var sitePart = (tab.siteFilter && state.site ? "_" + state.site : "") + (tab.siteFilter && state.fvOnly ? "_fieldvisit" : "");
    a.download = "6AOC_" + tab.id + sitePart + "_" + stamp() + ".csv";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
  }
  function preparePrint(tab) {
    $("print-title").textContent = "6AOC · " + t(tab.label) + (tab.siteFilter && state.site ? " · " + siteName(state.site) : "") + (tab.siteFilter && state.fvOnly ? " · " + t("fvOnlyTitle") : "");
    var now = A.now();
    $("print-meta").textContent = t("printMeta", { date: A.dateLong(now, state.lang), time: A.timeFor(state.lang, A.timeCAT(now)), n: visibleRows(tab).length });
  }
  window.addEventListener("beforeprint", function () { if (state.data) preparePrint(tabById(state.tab)); });

  /* ---------- data ---------- */
  function renderUpdated() {
    var u = $("updated");
    if (!state.data) { u.textContent = state.busy ? t("loading") : ""; return; }
    u.textContent = t("updated", { time: A.timeFor(state.lang, A.isoTimeCAT(state.data.updatedAt) || A.timeCAT(state.lastOk)) });
  }
  function renderAll() {
    renderUpdated();
    if (!state.data) return;
    renderCards();
    renderTabs();
    if (!$("panel")) renderPanel(); else renderTable();
  }
  function showPin(err) {
    $("dash").hidden = true;
    ["refresh", "manual", "logout"].forEach(function (id) { $(id).hidden = true; });
    $("pin-form").hidden = false;
    $("pin-err").textContent = err || "";
    if (err) $("pin").setAttribute("aria-invalid", "true"); else $("pin").removeAttribute("aria-invalid");
    $("pin").focus();
  }
  function showDash() {
    $("pin-form").hidden = true;
    $("dash").hidden = false;
    ["refresh", "manual", "logout"].forEach(function (id) { $(id).hidden = false; });
  }
  function setBusy(on) {
    state.busy = on;
    $("refresh").disabled = on;
    $("refresh").classList.toggle("is-busy", on);
    $("pin-btn").disabled = on;
    renderUpdated();
  }

  function load(pin, fromForm) {
    if (state.busy) return;
    clearTimeout(state.timer);
    setBusy(true);
    A.api("dashboard", { pin: pin }).then(function (r) {
      setBusy(false);
      if (r.ok) {
        A.sset(PIN_KEY, pin);
        state.data = r;
        state.lastOk = Date.now();
        $("msg").textContent = "";
        $("updated").classList.remove("is-warn");
        var first = $("dash").hidden;
        showDash();
        renderAll();
        if (first && fromForm) $("tab-" + state.tab).focus();
      } else if (r.error === "BAD_PIN") {
        A.sset(PIN_KEY, "");
        state.data = null;
        $("pin").value = "";
        showPin(t("errBadPin"));
        return;
      } else if (r.error === "NOT_CONFIGURED") {
        showPin(t("notConfigured"));
        return;
      } else if (state.data) {
        $("msg").textContent = t("staleMsg", { time: A.timeFor(state.lang, A.timeCAT(state.lastOk)) });
        $("updated").classList.add("is-warn");
      } else {
        $("pin").value = pin;
        showPin(t(r.error === "TIMEOUT" || r.error === "NETWORK" ? "errNet" : "errServer"));
        return;
      }
      state.timer = setTimeout(tick, EVERY);
    });
  }
  function tick() {
    var pin = A.sget(PIN_KEY);
    if (!pin) return;
    if (document.visibilityState === "hidden") { state.timer = setTimeout(tick, EVERY); return; }
    load(pin, false);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && state.data && Date.now() - state.lastOk > EVERY) tick();
  });

  $("pin-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var pin = $("pin").value.trim();
    if (!pin) { showPin(t("errPinEmpty")); return; }
    load(pin, true);
  });
  $("refresh").addEventListener("click", function () { var p = A.sget(PIN_KEY); if (p) load(p, false); });
  $("logout").addEventListener("click", function () {
    A.sset(PIN_KEY, "");
    clearTimeout(state.timer);
    state.data = null;
    $("pin").value = "";
    $("cards").innerHTML = "";
    $("panels").innerHTML = "";
    showPin("");
    renderUpdated();
  });
  $("manual").href = A.withMock("/6aoc/checkin?team=1");

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = state.lang;
    document.title = t("docTitle");
    each(document.querySelectorAll("[data-t]"), function (n) { n.textContent = t(n.getAttribute("data-t")); });
    each(document.querySelectorAll(".lang button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === state.lang ? "true" : "false"); });
    if ($("panel")) { $("panels").innerHTML = ""; }
    renderAll();
    A.renderBanner(state.lang);
  }
  each(document.querySelectorAll(".lang button"), function (b) {
    b.addEventListener("click", function () { state.lang = b.getAttribute("data-lang"); A.setLang(state.lang); applyLang(); });
  });

  /* ---------- start ---------- */
  applyLang();
  var saved = A.sget(PIN_KEY);
  if (!A.configured) showPin(t("notConfigured"));
  else if (saved) load(saved, false);
  else showPin("");
})();

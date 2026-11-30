/*
 * 6AOC live board (/6aoc/live): public, no personal data. Polls `stats` every 45 s and keeps the
 * last good figures when a refresh fails. Add ?lang=fr for French on the hall screen.
 */
(function () {
  "use strict";

  var A = window.AOC;
  if (!A) return;
  var EVERY = 45000;

  var S = {
    en: {
      docTitle: "6AOC live · 6th African Organic Conference",
      title: "6AOC live",
      subtitle: "6th African Organic Conference · Mika Convention Center, Lusaka",
      kToday: "Checked in today",
      kTotal: "Total delegates",
      kCountries: "Countries represented",
      byDay: "Attendance by day",
      topCountries: "Top countries",
      split: "In person and online",
      inPerson: "In person",
      online: "Online",
      walkIns: "Walk-ins today",
      scan: "Scan to check in",
      qrAlt: "QR code that opens afronet.bio/6aoc/checkin",
      day: "Day {n}",
      ofRegistered: "of {n} registered",
      countriesReg: "{n} countries registered",
      registered: "{n} registered",
      updated: "Last updated {time} CAT",
      reconnecting: "Reconnecting… last updated {time} CAT",
      connecting: "Connecting…",
      waiting: "Live figures appear here when check-in opens on 1 December 2026 at 07:00 (CAT).",
      offline: "Can't reach the check-in service. Retrying…",
      noData: "No check-ins yet",
      excursions: "Field excursions · Fri 4 Dec",
      excOfCap: "of {n}"
    },
    fr: {
      docTitle: "6AOC en direct · 6e Conférence africaine sur l'agriculture biologique",
      title: "6AOC en direct",
      subtitle: "6e Conférence africaine sur l'agriculture biologique · Mika Convention Center, Lusaka",
      kToday: "Enregistrés aujourd'hui",
      kTotal: "Total des délégués",
      kCountries: "Pays représentés",
      byDay: "Participation par jour",
      topCountries: "Principaux pays",
      split: "En présentiel et en ligne",
      inPerson: "En présentiel",
      online: "En ligne",
      walkIns: "Inscriptions sur place aujourd'hui",
      scan: "Scannez pour vous enregistrer",
      qrAlt: "Code QR qui ouvre afronet.bio/6aoc/checkin",
      day: "Jour {n}",
      ofRegistered: "sur {n} inscrits",
      countriesReg: "{n} pays inscrits",
      registered: "{n} inscrits",
      updated: "Mis à jour à {time} CAT",
      reconnecting: "Reconnexion… mis à jour à {time} CAT",
      connecting: "Connexion…",
      waiting: "Les chiffres en direct s'afficheront ici à l'ouverture de l'enregistrement, le 1er décembre 2026 à 07h00 (CAT).",
      offline: "Service d'enregistrement injoignable. Nouvel essai…",
      noData: "Aucun enregistrement pour l'instant",
      excursions: "Visites de terrain · ven. 4 déc.",
      excOfCap: "sur {n}"
    }
  };

  var state = { lang: A.getLang(), data: null, lastOk: 0, failing: false, timer: null };

  function $(id) { return document.getElementById(id); }
  function t(k, vars) {
    var s = S[state.lang][k] || S.en[k] || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); });
    return s;
  }
  function num(n) { return typeof n === "number" && isFinite(n) ? n.toLocaleString(state.lang === "fr" ? "fr-FR" : "en-GB") : "–"; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function setNum(id, n) { var e = $(id); e.textContent = num(n); e.classList.remove("skel"); }

  function note(msg) {
    $("note").textContent = msg || "";
    $("note").hidden = !msg;
    $("board").classList.toggle("has-note", !!msg);
  }

  function renderUpdated() {
    var d = state.data;
    var dot = $("dot");
    if (!A.configured) { $("updated").textContent = ""; dot.hidden = true; return; }
    if (!d) { $("updated").textContent = t("connecting"); dot.classList.add("is-warn"); return; }
    var time = A.timeFor(state.lang, A.isoTimeCAT(d.updatedAt) || A.timeCAT(state.lastOk));
    $("updated").textContent = t(state.failing ? "reconnecting" : "updated", { time: time });
    dot.classList.toggle("is-warn", state.failing);
  }

  function blank() {
    ["n-today", "n-total", "n-countries", "n-walk"].forEach(function (id) { setNum(id, null); });
  }
  function render() {
    var d = state.data;
    renderUpdated();
    if (!d) { if (state.failing || !A.configured) blank(); return; }
    $("day").textContent = d.todayDay ? A.dayLabel(d.todayDay, state.lang) : "";
    setNum("n-today", d.checkedInToday);
    setNum("n-total", d.totalUniqueAttendees);
    setNum("n-countries", d.countriesCount);
    setNum("n-walk", d.walkInsToday);
    $("n-countries-sub").textContent = typeof d.registeredCountriesCount === "number" ? t("countriesReg", { n: num(d.registeredCountriesCount) }) : "";
    $("n-total-sub").textContent = typeof d.registeredTotal === "number" ? t("ofRegistered", { n: num(d.registeredTotal) }) : "";

    // bars
    var days = (d.byDay || []).slice(0, 4);
    while (days.length < 4) days.push(0);
    var max = Math.max.apply(null, days.concat([1]));
    var bars = $("bars");
    bars.innerHTML = "";
    days.forEach(function (v, i) {
      var b = el("div", "bar" + (d.todayDay === i + 1 ? " is-today" : ""));
      b.appendChild(el("span", "bar__val", num(v || 0)));
      var col = el("span", "bar__col");
      col.style.height = Math.max(2, Math.round((v || 0) / max * 100)) + "%";
      b.appendChild(col);
      b.appendChild(el("span", "bar__lbl", A.dayLabel(i + 1, state.lang)));
      b.setAttribute("aria-label", A.dayLabel(i + 1, state.lang) + ": " + num(v || 0));
      bars.appendChild(b);
    });

    // countries
    var list = $("clist");
    list.innerHTML = "";
    var top = (d.topCountries || []).slice(0, 10);
    var cmax = top.length ? top[0].count || 1 : 1;
    if (!top.length) list.appendChild(el("li", "empty", t("noData")));
    top.forEach(function (c) {
      var li = el("li");
      var name = el("span", "name", c.country);
      var line = el("i");
      line.style.width = Math.round((c.count || 0) / cmax * 100) + "%";
      name.appendChild(line);
      li.appendChild(name);
      li.appendChild(el("b", "", num(c.count)));
      list.appendChild(li);
    });

    // field excursions (counts only)
    var ex = d.excursions, sites = (ex && ex.sites) || [];
    $("exc-panel").hidden = !sites.length;
    $("board").classList.toggle("has-exc", !!sites.length);
    var el2 = $("exc-list");
    el2.innerHTML = "";
    var emax = Math.max.apply(null, sites.map(function (s) { return Math.max(+s.assigned || 0, +s.cap || 0); }).concat([1]));
    sites.forEach(function (s) {
      var li = el("li");
      var name = el("span", "name", s.name || s.id);
      var line = el("i");
      line.style.width = Math.round((+s.assigned || 0) / emax * 100) + "%";
      name.appendChild(line);
      li.appendChild(name);
      var v = el("span");
      v.appendChild(el("b", "", num(+s.assigned || 0)));
      if (+s.cap) v.appendChild(el("small", "", " " + t("excOfCap", { n: num(+s.cap) })));
      li.appendChild(v);
      el2.appendChild(li);
    });

    // split
    var a = d.inPerson || 0, o = d.online || 0, tot = a + o;
    $("s-in").style.width = (tot ? a / tot * 100 : 50) + "%";
    $("s-on").style.width = (tot ? o / tot * 100 : 50) + "%";
    $("v-in").textContent = num(a) + (tot ? " · " + Math.round(a / tot * 100) + "%" : "");
    $("v-on").textContent = num(o) + (tot ? " · " + Math.round(o / tot * 100) + "%" : "");
  }

  function applyLang() {
    document.documentElement.lang = state.lang;
    document.title = t("docTitle");
    Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (n) { n.textContent = t(n.getAttribute("data-t")); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-t-alt]"), function (n) { n.alt = t(n.getAttribute("data-t-alt")); });
    Array.prototype.forEach.call(document.querySelectorAll(".lang button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === state.lang ? "true" : "false"); });
    if (!state.data && !A.configured) note(t("waiting"));
    else if (!state.data && state.failing) note(A.beforeOpening() ? t("waiting") : t("offline"));
    render();
    A.renderBanner(state.lang);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".lang button"), function (b) {
    b.addEventListener("click", function () { state.lang = b.getAttribute("data-lang"); A.setLang(state.lang); applyLang(); });
  });

  function refresh() {
    clearTimeout(state.timer);
    A.api("stats").then(function (r) {
      if (r && r.ok) {
        state.data = r;
        state.lastOk = Date.now();
        state.failing = false;
        note("");
      } else {
        state.failing = true;
        if (!state.data) note(r && r.error === "NOT_CONFIGURED" || A.beforeOpening() ? t("waiting") : t("offline"));
      }
      render();
      // When a refresh fails, try again sooner, but never faster than every 15 s
      state.timer = setTimeout(refresh, state.failing ? 15000 : EVERY);
    });
  }

  // Keep the hall screen awake, and hide the mouse pointer when idle
  var lock = null;
  function wake() {
    if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
    navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {});
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") { wake(); if (A.configured) refresh(); }
  });
  var idle;
  document.addEventListener("mousemove", function () {
    document.body.classList.remove("idle");
    clearTimeout(idle);
    idle = setTimeout(function () { document.body.classList.add("idle"); }, 4000);
  });

  applyLang();
  wake();
  if (A.configured) refresh();
  else { note(t("waiting")); blank(); $("updated").textContent = ""; $("dot").hidden = true; }
})();

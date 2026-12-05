/*
 * 6AOC check-in: shared API client for /6aoc/checkin, /6aoc/live and /6aoc/dashboard.
 * Every call is a POST of JSON as text/plain (no CORS preflight) to CHECKIN_API_URL.
 * Results always resolve to an object; failures look like { ok:false, error:"CODE" }.
 * Extra client-side codes: NOT_CONFIGURED, TIMEOUT, NETWORK.
 */
(function () {
  "use strict";

  var TIMEOUT_MS = 15000;
  var OPENS_AT = Date.parse("2026-12-01T07:00:00+02:00");
  var CAT_OFFSET = 2 * 3600 * 1000; // Zambia: UTC+2, no daylight saving
  var LANG_KEY = "afronet6aocLang";

  var url = typeof CHECKIN_API_URL === "string" ? CHECKIN_API_URL.trim() : "";
  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { params = { get: function () { return null; } }; }

  var host = location.hostname;
  var isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  var mockParam = params.get("mock");
  var mockOn = mockParam === "0" ? false : (mockParam === "1" || (typeof MOCK !== "undefined" && MOCK === true) || (isLocal && !url));

  var mockReady = null;
  function loadMock() {
    if (mockReady) return mockReady;
    mockReady = new Promise(function (resolve, reject) {
      if (window.AOC_MOCK) return resolve(window.AOC_MOCK);
      var s = document.createElement("script");
      s.src = "/assets/js/6aoc-checkin-mock.js?v=6";
      s.onload = function () { window.AOC_MOCK ? resolve(window.AOC_MOCK) : reject(new Error("mock")); };
      s.onerror = function () { mockReady = null; reject(new Error("mock")); };
      document.head.appendChild(s);
    });
    return mockReady;
  }

  function api(action, payload) {
    var body = {};
    if (payload) Object.keys(payload).forEach(function (k) { body[k] = payload[k]; });
    body.action = action;

    if (mockOn) {
      return loadMock().then(function (m) { return m.handle(action, body); }, function () { return { ok: false, error: "NETWORK" }; });
    }
    if (!url) return Promise.resolve({ ok: false, error: "NOT_CONFIGURED" });

    var ctrl = window.AbortController ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () { timedOut = true; if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
    var opts = {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      cache: "no-store",
      redirect: "follow"
    };
    if (ctrl) opts.signal = ctrl.signal;

    var race = new Promise(function (resolve) {
      // Browsers without AbortController still get a timeout
      setTimeout(function () { resolve({ ok: false, error: "TIMEOUT" }); }, TIMEOUT_MS + 50);
    });
    var req = fetch(url, opts).then(function (r) {
      return r.text().then(function (txt) {
        var j;
        try { j = JSON.parse(txt); } catch (e) { return { ok: false, error: "SERVER" }; }
        if (!j || typeof j !== "object") return { ok: false, error: "SERVER" };
        if (j.ok !== true && !j.error) j.error = "SERVER";
        return j;
      });
    }).catch(function () {
      return { ok: false, error: timedOut ? "TIMEOUT" : "NETWORK" };
    }).then(function (res) { clearTimeout(timer); return res; });
    return Promise.race([req, race]);
  }

  /* ---------- time (CAT) ---------- */
  function mockNow() { return window.AOC_MOCK && window.AOC_MOCK.now ? window.AOC_MOCK.now() : Date.now(); }
  function now() { return mockOn ? mockNow() : Date.now(); }
  function catParts(ms) {
    var d = new Date(ms + CAT_OFFSET);
    return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function timeCAT(ms) { var p = catParts(ms); return pad(p.h) + ":" + pad(p.mi); }
  function timeFor(lang, hhmm) { return lang === "fr" ? String(hhmm || "").replace(":", "h") : hhmm; }

  var MONTHS = {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
  };
  var MONTHS_SHORT = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
  };
  var DAYS = {
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    fr: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
  };
  var DAYS_SHORT = {
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    fr: ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."]
  };
  function L(lang) { return lang === "fr" ? "fr" : "en"; }
  // "Wednesday 2 December" / "mercredi 2 décembre"
  function dateLong(ms, lang) {
    var p = catParts(ms), l = L(lang);
    return DAYS[l][p.wd] + " " + (l === "fr" && p.d === 1 ? "1er" : p.d) + " " + MONTHS[l][p.mo];
  }
  // Conference day n (1-4) -> "Day 2 · Wed 2 Dec" / "Jour 2 · mer. 2 déc."
  function dayLabel(n, lang) {
    if (!(n >= 1 && n <= 4)) return "";
    var p = catParts(Date.parse("2026-12-0" + n + "T12:00:00+02:00")), l = L(lang);
    return (l === "fr" ? "Jour " : "Day ") + n + " · " + DAYS_SHORT[l][p.wd] + " " + p.d + " " + MONTHS_SHORT[l][p.mo];
  }
  // Server time -> "HH:MM" in CAT. Accepts an ISO date-time or a plain "HH:MM" (already CAT).
  function isoTimeCAT(iso) {
    var m = /^(d{1,2}):(d{2})$/.exec(String(iso || "").trim());
    if (m) return pad(+m[1]) + ":" + m[2];
    var ms = Date.parse(iso);
    return isNaN(ms) ? "" : timeCAT(ms);
  }

  /* ---------- language ---------- */
  function getLang() {
    var q = params.get("lang");
    if (q === "fr" || q === "en") return q;
    try { var s = localStorage.getItem(LANG_KEY); if (s === "fr" || s === "en") return s; } catch (e) {}
    return "en";
  }
  function setLang(l) { try { localStorage.setItem(LANG_KEY, l); } catch (e) {} }

  /* ---------- session storage ---------- */
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { if (v == null || v === "") sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }

  /* ---------- links keep test mode ---------- */
  function withMock(href) {
    if (mockParam !== "1") return href;
    var extra = ["mock=1"];
    ["now", "word", "fail", "exc", "pl"].forEach(function (k) { var v = params.get(k); if (v) extra.push(k + "=" + encodeURIComponent(v)); });
    return href + (href.indexOf("?") > -1 ? "&" : "?") + extra.join("&");
  }

  /* ---------- test-mode banner ---------- */
  var BANNER = {
    en: "Test mode · sample data, nothing is saved. PIN {pin} · code {word}",
    fr: "Mode test · données fictives, rien n'est enregistré. PIN {pin} · code {word}"
  };
  function renderBanner(lang) {
    if (!mockOn) return;
    var b = document.getElementById("aoc-test-banner");
    if (!b) {
      b = document.createElement("div");
      b.id = "aoc-test-banner";
      b.setAttribute("role", "note");
      b.style.cssText = "position:sticky;top:0;z-index:999;padding:8px max(12px,env(safe-area-inset-left));background:#7a1f1f;color:#fff;font:600 14px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:center;";
      document.body.insertBefore(b, document.body.firstChild);
    }
    b.textContent = BANNER[L(lang)]
      .replace("{pin}", typeof CHECKIN_MOCK_PIN === "string" ? CHECKIN_MOCK_PIN : "2026")
      .replace("{word}", typeof CHECKIN_MOCK_WORD === "string" ? CHECKIN_MOCK_WORD : "MANGO");
  }

  /* ---------- field excursions: French site texts (keyed by site id; English comes from the API) ---------- */
  var EXC_FR = {
    KATC: {
      distance: "20,6 km · ~30 min par Airport Road",
      focus: "Formation agréée en agriculture biologique, horticulture irriguée de petits exploitants et agriculture biologique commerciale certifiée Ecocert (~100 ha).",
      tracks: "Volets B et C"
    },
    UBUNTU: {
      distance: "~18–21 km · ~25–30 min par Airport Road",
      focus: "Permaculture communautaire, autonomisation des coopératives et systèmes participatifs de garantie (SPG Ubumi).",
      tracks: "Volets A et C"
    },
    NEWHOPE: {
      distance: "32 km · ~50 min par Great East Road (T4)",
      focus: "Horticulture régénératrice, aquaculture–aviculture–agroforesterie intégrées et stages agricoles pour les jeunes.",
      tracks: "Volet A"
    }
  };
  var MEETING_FR = { "Excursion Desk, Mika Convention Centre main entrance": "Comptoir des visites de terrain, entrée principale du Mika Convention Centre" };
  // Returns the site with distance/focus/tracks in the page language (names stay as sent)
  function excSite(site, lang) {
    if (!site) return null;
    var out = {};
    Object.keys(site).forEach(function (k) { out[k] = site[k]; });
    var fr = L(lang) === "fr" && EXC_FR[site.id];
    if (fr) Object.keys(fr).forEach(function (k) { out[k] = fr[k]; });
    out.label = site.shortName || site.name || site.id;
    return out;
  }
  function excMeeting(text, lang) { return (L(lang) === "fr" && MEETING_FR[text]) || text || ""; }

  /* ---------- African countries [English (sent to the backend), French] ---------- */
  var COUNTRIES = [
    ["Algeria", "Algérie"], ["Angola", "Angola"], ["Benin", "Bénin"], ["Botswana", "Botswana"], ["Burkina Faso", "Burkina Faso"],
    ["Burundi", "Burundi"], ["Cabo Verde", "Cap-Vert"], ["Cameroon", "Cameroun"], ["Central African Republic", "République centrafricaine"],
    ["Chad", "Tchad"], ["Comoros", "Comores"], ["Congo", "Congo"], ["DR Congo", "RD Congo"], ["Côte d'Ivoire", "Côte d'Ivoire"],
    ["Djibouti", "Djibouti"], ["Egypt", "Égypte"], ["Equatorial Guinea", "Guinée équatoriale"], ["Eritrea", "Érythrée"],
    ["Eswatini", "Eswatini"], ["Ethiopia", "Éthiopie"], ["Gabon", "Gabon"], ["Gambia", "Gambie"], ["Ghana", "Ghana"],
    ["Guinea", "Guinée"], ["Guinea-Bissau", "Guinée-Bissau"], ["Kenya", "Kenya"], ["Lesotho", "Lesotho"], ["Liberia", "Liberia"],
    ["Libya", "Libye"], ["Madagascar", "Madagascar"], ["Malawi", "Malawi"], ["Mali", "Mali"], ["Mauritania", "Mauritanie"],
    ["Mauritius", "Maurice"], ["Morocco", "Maroc"], ["Mozambique", "Mozambique"], ["Namibia", "Namibie"], ["Niger", "Niger"],
    ["Nigeria", "Nigeria"], ["Rwanda", "Rwanda"], ["São Tomé and Príncipe", "Sao Tomé-et-Principe"], ["Senegal", "Sénégal"],
    ["Seychelles", "Seychelles"], ["Sierra Leone", "Sierra Leone"], ["Somalia", "Somalie"], ["South Africa", "Afrique du Sud"],
    ["South Sudan", "Soudan du Sud"], ["Sudan", "Soudan"], ["Tanzania", "Tanzanie"], ["Togo", "Togo"], ["Tunisia", "Tunisie"],
    ["Uganda", "Ouganda"], ["Zambia", "Zambie"], ["Zimbabwe", "Zimbabwe"]
  ];

  window.AOC = {
    countries: COUNTRIES,
    api: api,
    mock: mockOn,
    configured: !!url || mockOn,
    params: params,
    now: now,
    opensAt: OPENS_AT,
    beforeOpening: function () { return now() < OPENS_AT; },
    timeCAT: timeCAT,
    timeFor: timeFor,
    isoTimeCAT: isoTimeCAT,
    dateLong: dateLong,
    dayLabel: dayLabel,
    getLang: getLang,
    setLang: setLang,
    sget: sget,
    sset: sset,
    withMock: withMock,
    renderBanner: renderBanner,
    loadMock: loadMock,
    excSite: excSite,
    excMeeting: excMeeting
  };
})();

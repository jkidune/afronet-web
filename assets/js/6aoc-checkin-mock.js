/*
 * 6AOC check-in: sample backend for testing (loaded only in test mode, see 6aoc-checkin-config.js).
 * Follows the Apps Script API contract. Check-ins and walk-ins made while testing live in this
 * browser tab's sessionStorage only; nothing is sent anywhere.
 */
(function () {
  "use strict";

  var P = window.AOC ? window.AOC.params : { get: function () { return null; } };
  var PIN = typeof CHECKIN_MOCK_PIN === "string" ? CHECKIN_MOCK_PIN : "2026";
  var WORD = typeof CHECKIN_MOCK_WORD === "string" ? CHECKIN_MOCK_WORD : "MANGO";
  var WORD_REQUIRED = P.get("word") === "1";
  var FAIL = Math.min(1, Math.max(0, parseFloat(P.get("fail")) || 0));
  var LATENCY = 650;
  var CAT = 2 * 3600 * 1000;
  var STORE = "aocMockState";

  /* ---------- clock: ?now=2026-12-02T19:00 (CAT), default Day 2 at 09:30, ticking ---------- */
  var loadedAt = Date.now();
  var start = Date.parse("2026-12-02T09:30:00+02:00");
  var nowParam = P.get("now");
  if (nowParam) {
    var parsed = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(nowParam) ? nowParam : nowParam + (nowParam.length <= 16 ? ":00" : "") + "+02:00");
    if (!isNaN(parsed)) start = parsed;
  }
  function now() { return start + (Date.now() - loadedAt); }
  function cat(ms) { var d = new Date(ms + CAT); return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function hhmm(ms) { var c = cat(ms); return pad(c.h) + ":" + pad(c.mi); }
  function confDay(ms) { var c = cat(ms); return c.y === 2026 && c.mo === 11 && c.d >= 1 && c.d <= 4 ? c.d : null; }
  function isOpen(ms) { var c = cat(ms); return !!confDay(ms) && c.h >= 7 && c.h < 18; }
  function nextOpen(ms) {
    for (var d = 1; d <= 4; d++) {
      var t = Date.parse("2026-12-0" + d + "T07:00:00+02:00");
      if (t > ms) return "2026-12-0" + d + "T07:00:00+02:00";
    }
    return null;
  }
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function dayLabelEn(n) { return n ? "Day " + n + " · " + DOW[new Date(Date.UTC(2026, 11, n)).getUTCDay()] + " " + n + " Dec" : ""; }

  /* ---------- deterministic sample people ---------- */
  var seed = 6;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }

  var COUNTRIES = [
    ["Zambia", 26], ["Kenya", 9], ["Uganda", 9], ["Tanzania", 8], ["Nigeria", 6], ["Ghana", 5], ["Zimbabwe", 5],
    ["Malawi", 5], ["Ethiopia", 4], ["Rwanda", 4], ["South Africa", 4], ["Senegal", 3], ["Cameroon", 3],
    ["Benin", 2], ["Burkina Faso", 2], ["DR Congo", 2], ["Morocco", 2], ["Egypt", 1], ["Germany", 2], ["Switzerland", 1]
  ];
  var countryBag = [];
  COUNTRIES.forEach(function (c) { for (var i = 0; i < c[1]; i++) countryBag.push(c[0]); });
  var FIRST = ["Amina", "Joseph", "Grace", "Peter", "Fatou", "Chipo", "David", "Esther", "Kwame", "Mercy", "Ibrahim", "Ruth", "Samuel", "Aisha", "Moses", "Naledi", "Emmanuel", "Faith", "Tendai", "Mariam", "John", "Agnes", "Ousmane", "Precious", "Daniel", "Halima", "Brian", "Lydia", "Kofi", "Beatrice"];
  var LAST = ["Mwale", "Okafor", "Phiri", "Otieno", "Ndiaye", "Mutasa", "Kamau", "Banda", "Mensah", "Tembo", "Abdi", "Nakato", "Kariuki", "Diallo", "Moyo", "Chanda", "Mbeki", "Nyirenda", "Sow", "Lungu", "Achieng", "Bello", "Mushi", "Habimana", "Zulu"];
  var ORGS = ["OPPAZ", "Kenya Organic Agriculture Network", "NOGAMU", "TOAM", "Ghana Organic Agriculture Network", "Zambia Agriculture Research Institute", "University of Zambia", "Biovision Africa Trust", "IFOAM Organics International", "Organic Farmers Cooperative", "PELUM Zambia", "Ministry of Agriculture", "Rwanda Agriculture Board", "Green Harvest Ltd", "Africa Organic Youth Network", ""];
  var PAY = ["Paid", "Paid", "Paid", "Paid", "Invoice sent", "Unpaid", "Waived"];

  var people = [];
  function mk(ref, name, country, extra) {
    var email = name.toLowerCase().replace(/[^a-z ]/g, "").replace(/ +/g, ".") + (people.length % 3 ? "@example.org" : "@example.com");
    var p = {
      ref: ref, name: name, email: email, org: pick(ORGS), country: country,
      participation: rnd() < 0.8 ? "In person" : "Online", payment: pick(PAY), source: "Online",
      d1: "", d2: "", d3: "", d4: ""
    };
    if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k]; });
    people.push(p);
    return p;
  }
  for (var i = 1; i <= 120; i++) {
    var ref = "6AOC-" + (i < 10 ? "00" : i < 100 ? "0" : "") + i;
    if (i === 64) mk(ref, "Amina Okafor", "Nigeria", { email: "amina.okafor@example.org", org: "Nigeria Organic Agriculture Network", participation: "In person", payment: "Paid" });
    else if (i === 17) mk(ref, "Grace Banda", "Zambia", { email: "grace.banda@example.org", org: "OPPAZ" });
    else if (i === 88) mk(ref, "Grace Banda", "Malawi", { email: "gbanda@example.com", org: "Malawi Organic Growers Association" });
    else mk(ref, pick(FIRST) + " " + pick(LAST), pick(countryBag));
  }
  mk("6AOC-GRP-009", "Joseph Mwale", "Zambia", { email: "joseph.mwale@example.org", org: "Chongwe Farmers Group", participation: "In person", payment: "Paid" });
  mk("6AOC-GRP-012", "Ruth Nakato", "Uganda", { email: "ruth.nakato@example.org", org: "NOGAMU", participation: "In person", payment: "Invoice sent" });

  // Earlier check-ins: most in-person delegates came on Day 1, some already today
  people.forEach(function (p) {
    if (p.participation !== "In person") return;
    if (p.ref === "6AOC-064" || p.ref === "6AOC-GRP-009" || p.ref === "6AOC-017" || p.ref === "6AOC-088") return;
    if (rnd() < 0.78) p.d1 = pad(7 + Math.floor(rnd() * 3)) + ":" + pad(Math.floor(rnd() * 60));
    if (rnd() < 0.5) p.d2 = pad(7 + Math.floor(rnd() * 2)) + ":" + pad(Math.floor(rnd() * 60));
  });
  var preWalkins = [
    ["6AOC-W001", "Chilufya Mumba", "Zambia", "Farmer"], ["6AOC-W002", "Patrick Sakala", "Zambia", "Student"], ["6AOC-W003", "Asha Juma", "Tanzania", "Media"]
  ];
  preWalkins.forEach(function (w) {
    mk(w[0], w[1], w[2], { participation: "In person", payment: w[3] === "Student" ? "Waived" : "Unpaid", source: "On-site", category: w[3], d1: "10:" + pad(10 + Math.floor(rnd() * 40)) });
  });

  /* ---------- state made in this tab ---------- */
  var state = { checkins: {}, walkins: [] };
  try { var saved = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (saved) state = saved; } catch (e) {}
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
  state.walkins.forEach(function (w) { people.push(w); });
  function all() {
    return people.map(function (p) {
      var c = state.checkins[p.ref];
      if (!c) return p;
      var q = {};
      Object.keys(p).forEach(function (k) { q[k] = p[k]; });
      Object.keys(c).forEach(function (k) { if (!q[k]) q[k] = c[k].time; });
      return q;
    });
  }
  var checkinLog = []; // today's check-ins made in this tab: { time, ref, name, country, method }
  (state.log || []).forEach(function (x) { checkinLog.push(x); });

  /* ---------- helpers ---------- */
  function mask(email) {
    var at = email.indexOf("@");
    return email.slice(0, Math.min(2, at)) + "***" + email.slice(at);
  }
  function norm(s) { return String(s || "").toLowerCase().normalize ? String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim() : String(s || "").toLowerCase().trim(); }
  function err(code, message) { return { ok: false, error: code, message: message || code }; }
  function dayKey(d) { return "d" + d; }
  function checkGate(b) {
    if (!isOpen(now())) return err("CLOSED", "Check-in is closed.");
    if (WORD_REQUIRED) {
      if (!b.word) return err("WORD_REQUIRED", "Today's code is required.");
      if (String(b.word).trim().toUpperCase() !== WORD) return err("BAD_WORD", "Today's code is not correct.");
    }
    if (b.method === "team" && b.pin !== PIN) return err("BAD_PIN", "Wrong PIN.");
    return null;
  }

  function status() {
    var t = now(), d = confDay(t), open = isOpen(t);
    return {
      ok: true, open: open, day: d, dayLabel: dayLabelEn(d), opensAt: "07:00", closesAt: "18:00",
      nextOpen: open ? null : nextOpen(t), wordRequired: WORD_REQUIRED, nowCAT: new Date(t).toISOString()
    };
  }

  function lookup(b) {
    var g = checkGate({ word: b.word });
    if (g) return g;
    var q = String(b.query || "").trim();
    if (q.length < 2) return err("INVALID_INPUT", "Please enter at least 2 characters.");
    var list = all(), d = dayKey(confDay(now())), found;
    if (q.indexOf("@") > -1) {
      found = list.filter(function (p) { return p.email.toLowerCase() === q.toLowerCase(); });
    } else if (/^6aoc-/i.test(q)) {
      found = list.filter(function (p) { return p.ref.toLowerCase() === q.toLowerCase(); });
    } else {
      var words = norm(q).split(/\s+/);
      found = list.filter(function (p) { var n = norm(p.name); return words.every(function (w) { return n.indexOf(w) > -1; }); });
      if (found.length > 5) return err("MULTIPLE", "Too many people match this name. Please use your email.");
    }
    return {
      ok: true,
      matches: found.map(function (p) {
        return { ref: p.ref, name: p.name, org: p.org, country: p.country, emailMasked: mask(p.email), checkedInToday: !!p[d] };
      })
    };
  }

  function record(p, method) {
    var t = now(), d = confDay(t), time = hhmm(t);
    var c = state.checkins[p.ref] || (state.checkins[p.ref] = {});
    c[dayKey(d)] = { time: time };
    checkinLog.push({ time: time, ref: p.ref, name: p.name, country: p.country, method: method || "self" });
    state.log = checkinLog;
    save();
    return { d: d, time: time };
  }

  function checkin(b) {
    var g = checkGate(b);
    if (g) return g;
    var p = all().filter(function (x) { return x.ref === b.ref; })[0];
    if (!p) return err("NOT_FOUND", "No registration with that reference.");
    var d = confDay(now()), k = dayKey(d);
    if (p[k]) return { ok: true, already: true, name: p.name, day: d, time: p[k] };
    var r = record(p, b.method);
    return { ok: true, already: false, name: p.name, day: r.d, time: r.time };
  }

  function register(b) {
    var g = checkGate(b);
    if (g) return g;
    var email = String(b.email || "").trim();
    if (!b.fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !b.phone || !b.country || !b.participation || !b.category || b.consent !== true) {
      return err("INVALID_INPUT", "Some required details are missing.");
    }
    var full = norm(b.fullName).replace(/s+/g, " ");
    var dup = all().filter(function (p) { return p.email.toLowerCase() === email.toLowerCase(); })[0];
    var by = "email";
    if (!dup) { dup = all().filter(function (p) { return norm(p.name).replace(/s+/g, " ") === full; })[0]; by = "name"; }
    if (dup) {
      return { ok: false, error: "ALREADY_REGISTERED", message: "You are already registered. You do not need to register again.", ref: dup.ref, name: dup.name, emailMasked: mask(dup.email), matchedBy: by };
    }
    var n = people.filter(function (p) { return p.source === "On-site"; }).length + 1;
    var w = {
      ref: "6AOC-W" + (n < 10 ? "00" : n < 100 ? "0" : "") + n, name: String(b.fullName).trim(), email: email,
      org: b.org || "", country: b.country, participation: b.participation, payment: b.category === "Student" ? "Waived" : "Unpaid",
      source: "On-site", category: b.category, phone: b.phone, d1: "", d2: "", d3: "", d4: ""
    };
    people.push(w);
    state.walkins.push(w);
    var r = record(w, "self");
    return { ok: true, ref: w.ref, name: w.name, day: r.d, time: r.time };
  }

  function stats() {
    var list = all(), t = now(), d = confDay(t) || null, k = d ? dayKey(d) : null;
    var byDay = [1, 2, 3, 4].map(function (n) { return list.filter(function (p) { return p[dayKey(n)]; }).length; });
    var attended = list.filter(function (p) { return p.d1 || p.d2 || p.d3 || p.d4; });
    var counts = {};
    attended.forEach(function (p) { counts[p.country] = (counts[p.country] || 0) + 1; });
    var top = Object.keys(counts).map(function (c) { return { country: c, count: counts[c] }; })
      .sort(function (a, b) { return b.count - a.count || a.country.localeCompare(b.country); });
    return {
      ok: true, updatedAt: new Date(t).toISOString(), todayDay: d,
      checkedInToday: k ? list.filter(function (p) { return p[k]; }).length : 0,
      totalUniqueAttendees: attended.length,
      registeredTotal: list.length,
      countriesCount: top.length,
      byDay: byDay,
      inPerson: list.filter(function (p) { return p.participation === "In person"; }).length,
      online: list.filter(function (p) { return p.participation === "Online"; }).length,
      topCountries: top.slice(0, 10),
      walkInsToday: k ? list.filter(function (p) { return p.source === "On-site" && p[k]; }).length : 0
    };
  }

  function dashboard(b) {
    if (b.pin !== PIN) return err("BAD_PIN", "Wrong PIN.");
    var s = stats(), list = all(), d = confDay(now()), k = d ? dayKey(d) : null;
    var rows = list.map(function (p) {
      return { ref: p.ref, name: p.name, email: p.email, org: p.org, country: p.country, participation: p.participation, payment: p.payment, source: p.source, d1: p.d1 || "", d2: p.d2 || "", d3: p.d3 || "", d4: p.d4 || "" };
    });
    var today = [];
    if (k) {
      list.forEach(function (p) {
        if (!p[k]) return;
        var mine = checkinLog.filter(function (x) { return x.ref === p.ref; })[0];
        today.push({ time: p[k], ref: p.ref, name: p.name, country: p.country, method: mine ? mine.method : (p.source === "On-site" ? "team" : "self") });
      });
    }
    today.sort(function (a, b) { return a.time < b.time ? 1 : a.time > b.time ? -1 : 0; });
    s.attendees = rows;
    s.checkinsToday = today;
    s.notArrived = k ? rows.filter(function (p) { return p.participation === "In person" && !p[k]; }) : rows.filter(function (p) { return p.participation === "In person"; });
    s.walkIns = rows.filter(function (p) { return p.source === "On-site"; });
    return s;
  }

  var HANDLERS = { status: status, lookup: lookup, checkin: checkin, register: register, stats: stats, dashboard: dashboard };

  window.AOC_MOCK = {
    now: now,
    handle: function (action, body) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          if (FAIL && rnd() < FAIL) return resolve({ ok: false, error: "NETWORK" });
          var h = HANDLERS[action];
          resolve(h ? h(body) : err("INVALID_INPUT", "Unknown action"));
        }, LATENCY * (0.6 + Math.random() * 0.8));
      });
    }
  };
})();

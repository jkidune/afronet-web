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
  var EXC_CLOSED = P.get("exc") === "closed"; // &exc=closed: excursion sign-up deadline has passed
  var PL_CLOSED = P.get("pl") === "closed"; // &pl=closed: Policy Lab registration is closed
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
    else if (i === 30) mk(ref, "Kofi Asante", "Ghana", { email: "kofi.asante@example.org", org: "Ghana Organic Agriculture Network", participation: "Online", payment: "Paid" });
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

  /* ---------- field excursions (Day 4) ---------- */
  var EXC = {
    deadline: "2026-12-03T17:00:00+02:00", date: "2026-12-04", checkInAt: "07:15", departAt: "07:30", returnAt: "13:00",
    meetingPoint: "Excursion Desk, Mika Convention Centre main entrance", minChoices: 2, maxChoices: 3,
    sites: [
      { id: "KATC", name: "Kasisi Agricultural Training Centre (KATC)", shortName: "Kasisi (KATC)", distance: "20.6 km · ~30 min via Airport Road", corridor: "Kasisi", boarding: "12:15", focus: "Accredited organic education, smallholder irrigated horticulture and Ecocert-certified commercial organic farming (~100 ha).", tracks: "Track B & C" },
      { id: "UBUNTU", name: "Ubuntu Learning Hub Trust (Ubumi PGS)", shortName: "Ubuntu Learning Hub", distance: "~18–21 km · ~25–30 min via Airport Road", corridor: "Kasisi", boarding: "12:15", focus: "Community permaculture, cooperative empowerment and Participatory Guarantee Systems (Ubumi PGS).", tracks: "Track A & C" },
      { id: "NEWHOPE", name: "New Hope Farm Agricultural Training Centre", shortName: "New Hope Farm", distance: "32 km · ~50 min via Great East Road (T4)", corridor: "Chongwe", boarding: "11:55", focus: "Regenerative horticulture, integrated aquaculture–poultry–agroforestry and youth farm internships.", tracks: "Track A" }
    ]
  };
  var CAPS = { KATC: 0, UBUNTU: 3, NEWHOPE: 0 }; // UBUNTU starts full, to test "moved to your 2nd choice"
  function excOpen() { return !EXC_CLOSED && now() < Date.parse(EXC.deadline); }
  function siteIds() { return EXC.sites.map(function (s) { return s.id; }); }
  function stamp(ms) { var c = cat(ms); return c.y + "-" + pad(c.mo + 1) + "-" + pad(c.d) + " " + pad(c.h) + ":" + pad(c.mi) + ":00"; }
  // Seeded choices: Joseph (6AOC-GRP-009) has chosen; UBUNTU is full; a few others spread out
  var seededExc = { "6AOC-GRP-009": { choices: ["NEWHOPE", "KATC"], assigned: "NEWHOPE", chosenAt: "2026-12-01 08:13:02", method: "self" } };
  (function () {
    var pool = people.filter(function (p) { return p.participation === "In person" && p.d1 && ["6AOC-064", "6AOC-017", "6AOC-088", "6AOC-GRP-009"].indexOf(p.ref) < 0; });
    var patterns = [["UBUNTU", "KATC"], ["UBUNTU", "NEWHOPE"], ["UBUNTU", "KATC", "NEWHOPE"], ["KATC", "NEWHOPE"], ["NEWHOPE", "KATC"], ["KATC", "UBUNTU"], ["NEWHOPE", "UBUNTU", "KATC"], ["KATC", "NEWHOPE", "UBUNTU"]];
    pool.slice(0, 22).forEach(function (p, i) {
      var ch = patterns[i % patterns.length];
      seededExc[p.ref] = { choices: ch, assigned: null, chosenAt: "2026-12-01 " + pad(8 + Math.floor(i / 6)) + ":" + pad((i * 7) % 60) + ":00", method: i % 4 ? "self" : "team" };
    });
  })();
  var excChosen = {};
  function assignedCount(id, except) {
    return Object.keys(excChosen).filter(function (r) { return r !== except && excChosen[r].assigned === id; }).length;
  }
  function place(choices, except) {
    for (var i = 0; i < choices.length; i++) {
      var cap = CAPS[choices[i]] || 0;
      if (!cap || assignedCount(choices[i], except) < cap) return choices[i];
    }
    return choices[0]; // everything full: keep the 1st choice, the LOC sorts it out
  }
  Object.keys(seededExc).forEach(function (r) {
    var c = seededExc[r];
    excChosen[r] = { choices: c.choices, assigned: c.assigned || place(c.choices, r), chosenAt: c.chosenAt, method: c.method };
  });
  Object.keys(state.exc || {}).forEach(function (r) { excChosen[r] = state.exc[r]; });
  function publicChosen(c) { return c ? { choices: c.choices, assigned: c.assigned, chosenAt: c.chosenAt } : null; }
  function excFor(p) {
    if (p.participation !== "In person") return { eligible: false, open: excOpen(), chosen: null };
    return { eligible: true, open: excOpen(), chosen: publicChosen(excChosen[p.ref]) };
  }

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
      nextOpen: open ? null : nextOpen(t), wordRequired: WORD_REQUIRED, nowCAT: new Date(t).toISOString(),
      excursions: excStatus()
    };
  }
  function excStatus() {
    var out = JSON.parse(JSON.stringify(EXC));
    out.open = excOpen();
    return out;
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
    if (p[k]) return { ok: true, already: true, ref: p.ref, name: p.name, day: d, time: p[k], excursion: excFor(p) };
    var r = record(p, b.method);
    return { ok: true, already: false, ref: p.ref, name: p.name, day: r.d, time: r.time, excursion: excFor(p) };
  }

  function excursion(b) {
    if (b.method === "team" && b.pin !== PIN) return err("BAD_PIN", "Wrong PIN.");
    var p = all().filter(function (x) { return x.ref === b.ref; })[0];
    if (!p) return err("NOT_FOUND", "No registration with that reference.");
    if (p.participation !== "In person") return err("NOT_ELIGIBLE", "Field excursions are for in-person participants.");
    var team = b.method === "team";
    var change = team && b.change === true;
    if (excChosen[p.ref] && !change) {
      var e1 = err("ALREADY_CHOSEN", "You have already chosen your field excursion.");
      e1.chosen = publicChosen(excChosen[p.ref]);
      return e1;
    }
    if (!excOpen() && !change) return err("EXCURSION_CLOSED", "Excursion sign-up has closed.");
    if (!team && !(p.d1 || p.d2 || p.d3 || p.d4)) return err("NOT_CHECKED_IN", "Please check in first.");
    var ch = b.choices, ids = siteIds();
    if (!Array.isArray(ch) || ch.length < EXC.minChoices || ch.length > EXC.maxChoices) return err("INVALID_INPUT", "Choose 2 or 3 sites.");
    var seen = {};
    for (var i = 0; i < ch.length; i++) {
      if (ids.indexOf(ch[i]) < 0 || seen[ch[i]]) return err("INVALID_INPUT", "Unknown or repeated site.");
      seen[ch[i]] = 1;
    }
    var c = { choices: ch.slice(), assigned: place(ch, p.ref), chosenAt: stamp(now()), method: team ? "team" : "self" };
    excChosen[p.ref] = c;
    state.exc = state.exc || {};
    state.exc[p.ref] = c;
    save();
    return { ok: true, ref: p.ref, name: p.name, chosen: publicChosen(c) };
  }

  // Field visits: direct sign-up without checking in. Links to a registration by email or name;
  // otherwise a 6AOC-FV### reference. Repeats are matched by phone (last 9 digits), email or name.
  var fvPeople = (state.fvp || []).slice();
  function phoneKey(p) { return String(p || "").replace(/[^\d]/g, "").slice(-9); }
  function fieldVisit(b) {
    if (!excOpen()) return err("EXCURSION_CLOSED", "Field visit sign-up has closed.");
    var name = String(b.fullName || "").trim(), email = String(b.email || "").trim(), key = phoneKey(b.phone);
    var ch = b.choices, ids = siteIds(), seen = {};
    if (name.length < 2 || key.length < 7 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return err("INVALID_INPUT", "Name, phone or email is not valid.");
    if (!Array.isArray(ch) || ch.length < 1 || ch.length > EXC.maxChoices) return err("INVALID_INPUT", "Choose between 1 and " + EXC.maxChoices + " sites.");
    for (var i = 0; i < ch.length; i++) {
      if (ids.indexOf(ch[i]) < 0 || seen[ch[i]]) return err("INVALID_INPUT", "Unknown or repeated site.");
      seen[ch[i]] = 1;
    }
    var nm = norm(name).replace(/\s+/g, " ");
    function already(p) {
      var e2 = err("ALREADY_CHOSEN", "You are already signed up for a field visit.");
      e2.name = p.name; e2.ref = p.ref; e2.chosen = publicChosen(excChosen[p.ref]);
      return e2;
    }
    function choose(p) {
      var c = { choices: ch.slice(), assigned: place(ch, p.ref), chosenAt: stamp(now()), method: "self" };
      excChosen[p.ref] = c;
      state.exc = state.exc || {};
      state.exc[p.ref] = c;
      return c;
    }
    // 1. an existing 6AOC registrant (email or exact name)
    var reg = all().filter(function (p) { return (email && p.email.toLowerCase() === email.toLowerCase()) || norm(p.name).replace(/\s+/g, " ") === nm; })[0];
    if (reg) {
      if (excChosen[reg.ref]) return already(reg);
      if (reg.participation !== "In person") reg = null;
    }
    if (reg) {
      var c1 = choose(reg);
      save();
      return { ok: true, ref: reg.ref, name: reg.name, registered: true, chosen: publicChosen(c1) };
    }
    // 2. someone who already signed up as a field-visit-only person
    var prev = fvPeople.filter(function (p) {
      return phoneKey(p.phone) === key || (email && p.email && p.email.toLowerCase() === email.toLowerCase()) || norm(p.name).replace(/\s+/g, " ") === nm;
    })[0];
    if (prev) return already(prev);
    // 3. new field-visit-only person
    var n = fvPeople.length + 1;
    var fp = { ref: "6AOC-FV" + (n < 10 ? "00" : n < 100 ? "0" : "") + n, name: name, phone: String(b.phone).trim(), email: email, country: "" };
    fvPeople.push(fp);
    state.fvp = fvPeople;
    var c2 = choose(fp);
    save();
    return { ok: true, ref: fp.ref, name: fp.name, registered: false, chosen: publicChosen(c2) };
  }

  // Policy Lab (Wed 2 Dec): duplicates by email (any case) or name; amina.okafor@example.org is already in.
  var plList = (state.pl || [{ ref: "PL-001", name: "Amina Okafor", email: "amina.okafor@example.org", registrant: "6AOC-064" }]).slice();
  function policyLab(b) {
    if (PL_CLOSED) return err("POLICY_LAB_CLOSED", "Policy Lab registration is closed.");
    var name = String(b.fullName || "").trim(), email = String(b.email || "").trim().toLowerCase();
    var ok = name.length >= 2 && String(b.country || "").trim().length >= 2 && String(b.organisation || "").trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && /^[MFX]$/.test(b.gender || "") && /^[YNX]$/.test(b.over40 || "");
    if (!ok) return err("INVALID_INPUT", "Please complete all fields correctly.");
    var nm = norm(name).replace(/\s+/g, " ");
    var dup = plList.filter(function (p) { return p.email === email || norm(p.name).replace(/\s+/g, " ") === nm; })[0];
    if (dup) {
      var e = err("ALREADY_REGISTERED", "You are already registered for the Policy Lab.");
      e.ref = dup.ref; e.name = dup.name;
      return e;
    }
    var reg = all().filter(function (p) { return p.email.toLowerCase() === email || norm(p.name).replace(/\s+/g, " ") === nm; })[0];
    var n = plList.length + 1;
    var entry = { ref: "PL-" + (n < 10 ? "00" : n < 100 ? "0" : "") + n, name: name, email: email, registrant: reg ? reg.ref : null };
    plList.push(entry);
    state.pl = plList;
    save();
    return { ok: true, ref: entry.ref, name: entry.name, registrant: entry.registrant };
  }

  function register(b) {
    var g = checkGate(b);
    if (g) return g;
    var email = String(b.email || "").trim();
    if (!b.fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !b.phone || !b.country || !b.participation || !b.category || b.consent !== true) {
      return err("INVALID_INPUT", "Some required details are missing.");
    }
    var full = norm(b.fullName).replace(/\s+/g, " ");
    var dup = all().filter(function (p) { return p.email.toLowerCase() === email.toLowerCase(); })[0];
    var by = "email";
    if (!dup) { dup = all().filter(function (p) { return norm(p.name).replace(/\s+/g, " ") === full; })[0]; by = "name"; }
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
    return { ok: true, ref: w.ref, name: w.name, day: r.d, time: r.time, excursion: excFor(w) };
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
      walkInsToday: k ? list.filter(function (p) { return p.source === "On-site" && p[k]; }).length : 0,
      policyLab: plList.length,
      excursions: {
        chosen: Object.keys(excChosen).length,
        sites: EXC.sites.map(function (s) {
          var refs = Object.keys(excChosen);
          return {
            id: s.id, name: s.shortName,
            firstChoice: refs.filter(function (r) { return excChosen[r].choices[0] === s.id; }).length,
            assigned: refs.filter(function (r) { return excChosen[r].assigned === s.id; }).length,
            cap: CAPS[s.id] || 0
          };
        })
      }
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
    var byRef = {};
    list.forEach(function (p) { byRef[p.ref] = p; });
    fvPeople.forEach(function (p) { byRef[p.ref] = { ref: p.ref, name: p.name, country: "", email: p.email, phone: p.phone, fieldVisitOnly: true }; });
    s.excursionList = Object.keys(excChosen).filter(function (r) { return byRef[r]; }).map(function (r) {
      var c = excChosen[r], p = byRef[r];
      return {
        time: c.chosenAt, ref: r, name: p.name, country: p.country, email: p.email || "", phone: p.phone || "",
        choice1: c.choices[0] || "", choice2: c.choices[1] || "", choice3: c.choices[2] || "", assigned: c.assigned, method: c.method || "self",
        note: p.fieldVisitOnly ? "not registered for 6AOC" : ""
      };
    }).sort(function (a, b) { return a.time < b.time ? 1 : -1; });
    return s;
  }

  var HANDLERS = { status: status, lookup: lookup, checkin: checkin, register: register, excursion: excursion, fieldVisit: fieldVisit, policyLab: policyLab, stats: stats, dashboard: dashboard };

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

/*
 * 6AOC Policy Lab registration (/6aoc/policy-lab). Needs 6aoc-checkin-config.js and 6aoc-checkin-api.js first.
 * One action: policyLab { fullName, country, organisation, email, gender: M|F|X, over40: Y|N|X }.
 * Test mode: ?mock=1 (and &pl=closed to see the closed message).
 */
(function () {
  "use strict";

  var A = window.AOC;
  if (!A) return;

  var S = {
    en: {
      docTitle: "6AOC Policy Lab – Registration",
      skip: "Skip to the form",
      title: "6AOC Policy Lab – Registration",
      date: "Wednesday 2 December 2026",
      session: "Creation of the Policy Lab",
      formTitle: "Your details",
      formLead: "All fields are required.",
      fName: "Full name",
      fCountry: "Country",
      fOrg: "Organisation",
      fEmail: "Email",
      fGender: "Gender",
      male: "Male",
      female: "Female",
      noSay: "Prefer not to mention",
      fAge: "Age above 40?",
      yes: "Yes",
      no: "No",
      register: "Register",
      otherCountry: "Other",
      vName: "Please enter your full name.",
      vCountry: "Please enter your country.",
      vOrg: "Please enter your organisation.",
      vEmail: "Please enter a valid email, like name@example.com.",
      vGender: "Please choose an option.",
      vAge: "Please choose an option.",
      errInvalid: "Please complete all fields correctly.",
      errClosed: "Policy Lab registration is closed.",
      errServer: "Something went wrong. Please try again.",
      tryAgain: "Try again",
      doneTitle: "Thank you, {name}. You're registered for the Policy Lab.",
      alreadyTitle: "You're already registered for the Policy Lab ({ref}).",
      yourRef: "Your Policy Lab reference",
      again: "Register another person",
      help: "Need help? Ask any 6AOC team member",
      saDone: "Registration complete."
    },
    fr: {
      docTitle: "6AOC Policy Lab – Inscription",
      skip: "Aller au formulaire",
      title: "6AOC Policy Lab – Inscription",
      date: "Mercredi 2 décembre 2026",
      session: "Création du Policy Lab",
      formTitle: "Vos informations",
      formLead: "Tous les champs sont obligatoires.",
      fName: "Nom complet",
      fCountry: "Pays",
      fOrg: "Organisation",
      fEmail: "E-mail",
      fGender: "Genre",
      male: "Homme",
      female: "Femme",
      noSay: "Je préfère ne pas le dire",
      fAge: "Plus de 40 ans ?",
      yes: "Oui",
      no: "Non",
      register: "S'inscrire",
      otherCountry: "Autre",
      vName: "Veuillez entrer votre nom complet.",
      vCountry: "Veuillez entrer votre pays.",
      vOrg: "Veuillez entrer votre organisation.",
      vEmail: "Veuillez entrer un e-mail valide, par ex. nom@exemple.com.",
      vGender: "Veuillez choisir une option.",
      vAge: "Veuillez choisir une option.",
      errInvalid: "Veuillez remplir correctement tous les champs.",
      errClosed: "Les inscriptions au Policy Lab sont closes.",
      errServer: "Un problème est survenu. Veuillez réessayer.",
      tryAgain: "Réessayer",
      doneTitle: "Merci, {name}. Vous êtes inscrit(e) au Policy Lab.",
      alreadyTitle: "Vous êtes déjà inscrit(e) au Policy Lab ({ref}).",
      yourRef: "Votre référence Policy Lab",
      again: "Inscrire une autre personne",
      help: "Besoin d'aide ? Demandez à un membre de l'équipe 6AOC",
      saDone: "Inscription terminée."
    }
  };

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var state = { lang: A.getLang(), busy: false, closed: false, result: null };

  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function t(k, vars) {
    var s = S[state.lang][k];
    if (s === undefined) s = S.en[k];
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); });
    return s;
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function announce(msg) { var l = $("live"); l.textContent = ""; setTimeout(function () { l.textContent = msg; }, 60); }

  /* ---------- language ---------- */
  function fillCountries() {
    var list = $("pl-countries"), fr = state.lang === "fr";
    list.innerHTML = "";
    A.countries.map(function (c) { return fr ? c[1] : c[0]; })
      .sort(new Intl.Collator(state.lang).compare)
      .concat([t("otherCountry")])
      .forEach(function (name) { var o = document.createElement("option"); o.value = name; list.appendChild(o); });
  }
  function applyLang() {
    document.documentElement.lang = state.lang;
    document.title = t("docTitle");
    each(document.querySelectorAll("[data-t]"), function (n) { n.textContent = t(n.getAttribute("data-t")); });
    each(document.querySelectorAll(".lang button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === state.lang ? "true" : "false"); });
    fillCountries();
    if (state.tried) validate(false);
    if (state.result) renderDone();
    if (state.closed) setAlert(t("errClosed"), null, true);
    A.renderBanner(state.lang);
  }
  each(document.querySelectorAll(".lang button"), function (b) {
    b.addEventListener("click", function () { state.lang = b.getAttribute("data-lang"); A.setLang(state.lang); applyLang(); });
  });

  /* ---------- errors ---------- */
  function fieldErr(id, msg) {
    var box = $(id + "-err"), node = $(id);
    box.textContent = msg || "";
    if (msg) node.setAttribute("aria-invalid", "true"); else node.removeAttribute("aria-invalid");
  }
  function setAlert(msg, retry, info) {
    var box = $("pl-alert");
    box.innerHTML = "";
    box.className = "alert" + (info ? " alert--info" : "");
    if (!msg) return;
    var body = el("div");
    body.appendChild(el("p", "", msg));
    if (retry) {
      var b = el("button", "btn btn--ghost");
      b.type = "button";
      b.appendChild(el("span", "spin"));
      b.appendChild(el("span", "", t("tryAgain")));
      b.addEventListener("click", function () { if (!state.busy) retry(b); });
      body.appendChild(b);
    }
    box.appendChild(body);
  }

  /* ---------- values + validation ---------- */
  // A French country name from the list is sent in English; anything else as typed
  function countryValue(raw) {
    var v = raw.trim().replace(/\s+/g, " "), low = v.toLowerCase();
    for (var i = 0; i < A.countries.length; i++) {
      if (A.countries[i][0].toLowerCase() === low || A.countries[i][1].toLowerCase() === low) return A.countries[i][0];
    }
    if (low === "autre") return "Other";
    return v;
  }
  function radio(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ""; }
  function values() {
    return {
      fullName: $("pl-name").value.trim().replace(/\s+/g, " "),
      country: countryValue($("pl-country").value),
      organisation: $("pl-org").value.trim().replace(/\s+/g, " "),
      email: $("pl-email").value.trim().replace(/\s/g, ""),
      gender: radio("gender"),
      over40: radio("over40")
    };
  }
  function validate(focusFirst) {
    var v = values(), first = null;
    function check(id, bad, key) { fieldErr(id, bad ? t(key) : ""); if (bad && !first) first = id; }
    check("pl-name", v.fullName.length < 2, "vName");
    check("pl-country", v.country.length < 2, "vCountry");
    check("pl-org", v.organisation.length < 2, "vOrg");
    check("pl-email", !EMAIL_RE.test(v.email), "vEmail");
    check("pl-gender", !v.gender, "vGender");
    check("pl-age", !v.over40, "vAge");
    if (first && focusFirst) {
      var f = first === "pl-gender" || first === "pl-age" ? $(first).querySelector("input") : $(first);
      f.focus();
    }
    return first ? null : v;
  }
  each($("pl-form").querySelectorAll("input"), function (n) {
    n.addEventListener(n.type === "radio" ? "change" : "input", function () { if (state.tried) validate(false); });
  });

  /* ---------- submit ---------- */
  function busy(btn, on) {
    state.busy = on;
    each(document.querySelectorAll("main button"), function (b) { b.disabled = on || (b.id === "pl-btn" && state.closed); });
    btn.classList.toggle("is-busy", on);
    if (on) btn.setAttribute("aria-busy", "true"); else btn.removeAttribute("aria-busy");
  }
  $("pl-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (state.busy || state.closed) return;
    state.tried = true;
    setAlert("");
    var v = validate(true);
    if (!v) { setAlert(t("errInvalid")); return; }
    send(v, $("pl-btn"));
  });
  function send(v, btn) {
    busy(btn, true);
    setAlert("");
    var p = { fullName: v.fullName, country: v.country, organisation: v.organisation, email: v.email, gender: v.gender, over40: v.over40 };
    A.api("policyLab", p).then(function (r) {
      busy(btn, false);
      if (r.ok || (r.error === "ALREADY_REGISTERED" && r.ref)) {
        state.result = { already: !r.ok, ref: r.ref || "", name: r.name || v.fullName };
        renderDone();
        $("v-form").hidden = true;
        $("v-done").hidden = false;
        $("v-done").focus();
        announce(r.ok ? t("saDone") : t("alreadyTitle", { ref: r.ref }));
        return;
      }
      if (r.error === "POLICY_LAB_CLOSED") {
        state.closed = true;
        $("pl-btn").disabled = true;
        setAlert(t("errClosed"), null, true);
        $("pl-alert").focus();
        return;
      }
      if (r.error === "INVALID_INPUT") {
        validate(true);
        setAlert(t("errInvalid"));
        return;
      }
      setAlert(t("errServer"), function (b) { send(v, b); });
      $("pl-alert").focus();
    });
  }

  /* ---------- result ---------- */
  function renderDone() {
    var r = state.result;
    if (!r) return;
    var first = String(r.name || "").split(" ")[0];
    $("h-done").textContent = r.already ? t("alreadyTitle", { ref: r.ref }) : t("doneTitle", { name: first });
    $("done-tick").className = "tick" + (r.already ? " tick--soft" : "");
    $("done-ref").textContent = r.ref;
  }
  $("again-btn").addEventListener("click", function () {
    state.result = null;
    state.tried = false;
    $("pl-form").reset();
    ["pl-name", "pl-country", "pl-org", "pl-email", "pl-gender", "pl-age"].forEach(function (id) { fieldErr(id, ""); });
    setAlert("");
    if (state.closed) setAlert(t("errClosed"), null, true);
    $("v-done").hidden = true;
    $("v-form").hidden = false;
    // replay the tick animation next time
    var tick = $("done-tick"), clone = tick.cloneNode(true);
    tick.parentNode.replaceChild(clone, tick);
    $("pl-name").focus();
  });

  applyLang();
})();

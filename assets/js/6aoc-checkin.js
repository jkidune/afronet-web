/*
 * 6AOC self check-in (/6aoc/checkin). Needs 6aoc-checkin-config.js and 6aoc-checkin-api.js first.
 * Views: loading, holding, closed, slow, find, confirm, success, notfound, register.
 * Team mode: /6aoc/checkin?team=1 asks once for the team PIN (kept in sessionStorage).
 */
(function () {
  "use strict";

  var A = window.AOC;
  if (!A) return;

  var S = {
    en: {
      docTitle: "6AOC check-in · 6th African Organic Conference",
      skip: "Skip to check-in",
      welcome: "Welcome to the 6th African Organic Conference",
      venue: "Mika Convention Center, Lusaka",
      dates: "1–4 December 2026",
      loading: "Loading…",
      holdingTitle: "Check-in opens soon",
      holdingText: "Check-in opens on 1 December 2026 at 07:00 (CAT).",
      holdingHint: "Come back to this page then, or scan the QR code at the venue.",
      closedTitle: "Check-in is closed",
      closedText: "Check-in is closed. It reopens at {time} (CAT) on {date}.",
      closedOver: "Check-in for 6AOC has ended. Thank you for joining us!",
      slowTitle: "Network is slow",
      slowText: "We couldn't reach the check-in service. Please try again.",
      tryAgain: "Try again",
      wordLabel: "Today's code (on the board at the registration desk)",
      pinLabel: "Team PIN",
      teamOn: "Team mode · PIN saved",
      change: "Change",
      findTitle: "Find your registration",
      findLead: "Use the email you registered with, or your reference.",
      findLeadName: "Type your full name as you registered it.",
      qLabel: "Email or reference (6AOC-xxx)",
      qLabelName: "Full name",
      checkIn: "Check in",
      byName: "Search by name instead",
      notRegistered: "Not registered yet? Register now",
      byId: "Search by email or reference instead",
      isThisYou: "Is this you?",
      whichOne: "We found {n} people",
      whichLead: "Tap the one that is you.",
      thisIsMe: "This is me",
      yes: "Yes, check me in",
      no: "No, this is not me",
      sureLabel: "Not sure? Enter your email",
      findMe: "Find me",
      back: "Back",
      lOrg: "Organisation",
      lCountry: "Country",
      lEmail: "Email",
      badgeToday: "You're already checked in today ✓",
      doneTitle: "You're checked in for Day {n}, {name}",
      doneTime: "Checked in at {time} (CAT)",
      already: "You're already checked in today ✓",
      alreadyLine: "{name} · Day {n} · {time} (CAT)",
      yourRef: "Your reference",
      keepRef: "Keep it. You can use it to check in on the other days.",
      enjoy: "Enjoy the conference!",
      someoneElse: "Check in someone else",
      nfTitle: "We couldn't find your registration.",
      nfText: "Check the spelling, or try the email you used to register. Not registered yet? You can register now.",
      registerNow: "Register now",
      regTitle: "Register and check in",
      regLead: "It takes one minute. Fields marked * are required.",
      fFullName: "Full name",
      fEmail: "Email",
      fPhone: "Phone (WhatsApp)",
      phoneHint: "Include your country code.",
      fOrg: "Organisation",
      optional: "(optional)",
      fCountry: "Country",
      fOtherCountry: "Your country",
      fParticipation: "Participation",
      inPerson: "In person",
      online: "Online",
      fCategory: "Category",
      consent: "I agree that AfrONet stores my details for conference records.",
      regSubmit: "Register and check in",
      selectCountry: "Choose your country",
      hostCountry: "Host country",
      africanCountries: "African countries",
      otherCountry: "Other (not listed)",
      selectCategory: "Choose a category",
      cat_Individual: "Individual participant",
      cat_Student: "Student",
      cat_Farmer: "Farmer",
      cat_Exhibitor: "Exhibitor",
      cat_Speaker: "Speaker / guest",
      cat_Media: "Media",
      cat_Other: "Other",
      errQEmpty: "Please enter your email or reference.",
      errNameEmpty: "Please enter your full name.",
      errShort: "Please type at least 2 letters.",
      errEmailEmpty: "Please enter your email.",
      errWord: "Please enter today's code. It is on the board at the registration desk.",
      errBadWord: "That code is not right. Check the board at the registration desk.",
      errPin: "Please enter the team PIN.",
      errBadPin: "Wrong PIN. Please try again.",
      errMultiple: "Many people have this name. Please use your email or reference instead.",
      errSlow: "Network is slow. Please try again. What you typed is kept.",
      errServer: "Something went wrong on our side. Please try again, or ask a 6AOC team member.",
      errInvalid: "Some details are not valid. Please check and try again.",
      vName: "Please enter your full name.",
      vEmail: "Please enter a valid email, like name@example.com.",
      vPhone: "Please enter your phone number with the country code.",
      vCountry: "Please choose your country.",
      vOther: "Please type your country.",
      vPart: "Please choose in person or online.",
      vCat: "Please choose a category.",
      vConsent: "Please tick the box to agree.",
      vSummary: "Please fix the highlighted fields.",
      qrEyebrow: "Help others check in",
      qrTitle: "Check-in QR",
      qrText: "Scan the code or open the link to check in.",
      qrCopy: "Copy link",
      qrPng: "Download QR (PNG)",
      qrPdf: "Download poster (PDF)",
      qrSvg: "Download for print (SVG)",
      qrShare: "Share",
      qrAlt: "QR code that opens afronet.bio/6aoc/checkin",
      copied: "Copied!",
      copyFail: "Couldn't copy. Press and hold the link instead.",
      shareTitle: "6AOC check-in",
      shareText: "Check in to the 6th African Organic Conference:",
      help: "Need help? Ask any 6AOC team member",
      saFound: "Found {n} result(s).",
      saDone: "Check-in complete.",
      excEyebrow: "Field excursion",
      excTitle: "Choose your field excursion – {date}",
      excLead: "All three run at the same time ({from}–{to}). Rank at least {min}. We'll place you on your 1st choice, or your 2nd if it's full.",
      excChangeLead: "Pick the new ranking for {name}, then confirm.",
      excNeed: "Tap the sites in order of preference. {n} more to rank.",
      excCanAdd: "You can add a 3rd choice as a backup, or confirm now.",
      excReady: "Ready. Confirm your choices.",
      excMax: "You can rank up to {n} sites. Tap a ranked site to remove it.",
      excConfirm: "Confirm my choices",
      excSkip: "Skip for now",
      excCancel: "Cancel",
      excChange: "Change",
      rank1: "1st", rank2: "2nd", rank3: "3rd",
      excRanked: "{site}, {rank} choice",
      excRemoved: "{site} removed",
      excNotRanked: "Not ranked",
      excGoing: "You're going to",
      excMoved: "Your 1st choice, {site}, was full, so we placed you on your next choice.",
      excBackup: "Backup: {sites}",
      lExcDate: "Date",
      lExcCheckIn: "Check in",
      lExcDepart: "Departs",
      lExcReturn: "Back by",
      excCheckInAt: "{time} at the {place}",
      excBring: "Wear closed shoes, a hat and sunscreen, and bring water.",
      excYours: "Your field excursion:",
      excYoursMeta: "{date}, {time}, Excursion Desk",
      excClosed: "Excursion sign-up has closed. Please ask at the Excursion Desk.",
      excSkipped: "No problem. We'll ask you again next time you check in.",
      excInvalid: "Please rank at least 2 different sites.",
      excPinGone: "Wrong team PIN. Tap “Check in someone else” and enter the PIN again.",
      excSaved: "Field excursion saved.",
      excBoarding: "Boarding {time}",
      fvLink: "Field visits – sign up",
      fvEyebrow: "Field visits · Friday 4 December",
      fvTitle: "Sign up for a field visit",
      fvLead: "You don't need to check in for this. All three visits run at the same time ({from}–{to}), so rank at least {min} sites. We'll place you on your 1st choice, or your 2nd if it's full.",
      fvPhone: "Phone number",
      fvSitesLabel: "Rank the sites",
      fvSubmit: "Sign me up",
      fvStill: "Still needed: {list}.",
      fvMissName: "your full name",
      fvMissPhone: "your phone number",
      fvMissSites: "{n} more site(s)",
      fvSites: "Please rank at least 2 sites.",
      fvSignedUp: "You're signed up for",
      fvAlready: "You're already signed up:",
      fvRef: "Your reference",
      fvScreenshot: "Take a screenshot so you have it on Friday.",
      fvNotReg: "Not registered for the conference yet?",
      fvNotRegDesk: "Not registered for the conference yet? Please register at the 6AOC registration desk.",
      fvAgain: "Sign up someone else",
      fvClosed: "Field visit sign-up has closed. Please ask at the Excursion Desk.",
      fvSaved: "Field visit sign-up saved.",
      arTitle: "You are already registered",
      arLeadEmail: "This email is already registered. You do not need to register again. Is this you?",
      arLeadName: "Someone with this name is already registered. You do not need to register again. Is this you?",
      arNotMe: "Please ask a 6AOC team member to help you check in. Your details are still in the form.",
      arNotMeTeam: "Check the person's details, then search for them by reference or a different spelling."
    },
    fr: {
      docTitle: "Enregistrement 6AOC · 6e Conférence africaine sur l'agriculture biologique",
      skip: "Aller à l'enregistrement",
      welcome: "Bienvenue à la 6e Conférence africaine sur l'agriculture biologique",
      venue: "Mika Convention Center, Lusaka",
      dates: "1–4 décembre 2026",
      loading: "Chargement…",
      holdingTitle: "L'enregistrement ouvre bientôt",
      holdingText: "L'enregistrement ouvre le 1er décembre 2026 à 07h00 (CAT).",
      holdingHint: "Revenez sur cette page à ce moment-là, ou scannez le code QR sur place.",
      closedTitle: "L'enregistrement est fermé",
      closedText: "L'enregistrement est fermé. Il rouvre à {time} (CAT) le {date}.",
      closedOver: "L'enregistrement à la 6AOC est terminé. Merci de votre participation !",
      slowTitle: "Le réseau est lent",
      slowText: "Impossible de joindre le service d'enregistrement. Veuillez réessayer.",
      tryAgain: "Réessayer",
      wordLabel: "Code du jour (affiché à l'accueil)",
      pinLabel: "PIN de l'équipe",
      teamOn: "Mode équipe · PIN enregistré",
      change: "Modifier",
      findTitle: "Trouver votre inscription",
      findLead: "Utilisez l'e-mail de votre inscription, ou votre référence.",
      findLeadName: "Tapez votre nom complet, comme lors de l'inscription.",
      qLabel: "E-mail ou référence (6AOC-xxx)",
      qLabelName: "Nom complet",
      checkIn: "M'enregistrer",
      byName: "Chercher par nom",
      notRegistered: "Pas encore inscrit ? Inscrivez-vous",
      byId: "Chercher par e-mail ou référence",
      isThisYou: "Est-ce bien vous ?",
      whichOne: "Nous avons trouvé {n} personnes",
      whichLead: "Touchez votre nom.",
      thisIsMe: "C'est moi",
      yes: "Oui, m'enregistrer",
      no: "Non, ce n'est pas moi",
      sureLabel: "Vous hésitez ? Entrez votre e-mail",
      findMe: "Me trouver",
      back: "Retour",
      lOrg: "Organisation",
      lCountry: "Pays",
      lEmail: "E-mail",
      badgeToday: "Vous êtes déjà enregistré(e) aujourd'hui ✓",
      doneTitle: "Vous êtes enregistré(e) pour le jour {n}, {name}",
      doneTime: "Enregistré(e) à {time} (CAT)",
      already: "Vous êtes déjà enregistré(e) aujourd'hui ✓",
      alreadyLine: "{name} · Jour {n} · {time} (CAT)",
      yourRef: "Votre référence",
      keepRef: "Gardez-la. Elle vous servira à vous enregistrer les autres jours.",
      enjoy: "Bonne conférence !",
      someoneElse: "Enregistrer une autre personne",
      nfTitle: "Nous n'avons pas trouvé votre inscription.",
      nfText: "Vérifiez l'orthographe, ou essayez l'e-mail utilisé pour l'inscription. Pas encore inscrit(e) ? Inscrivez-vous maintenant.",
      registerNow: "S'inscrire maintenant",
      regTitle: "S'inscrire et s'enregistrer",
      regLead: "Cela prend une minute. Les champs marqués * sont obligatoires.",
      fFullName: "Nom complet",
      fEmail: "E-mail",
      fPhone: "Téléphone (WhatsApp)",
      phoneHint: "Indiquez l'indicatif du pays.",
      fOrg: "Organisation",
      optional: "(facultatif)",
      fCountry: "Pays",
      fOtherCountry: "Votre pays",
      fParticipation: "Participation",
      inPerson: "En présentiel",
      online: "En ligne",
      fCategory: "Catégorie",
      consent: "J'accepte qu'AfrONet conserve mes informations pour les dossiers de la conférence.",
      regSubmit: "S'inscrire et s'enregistrer",
      selectCountry: "Choisissez votre pays",
      hostCountry: "Pays hôte",
      africanCountries: "Pays africains",
      otherCountry: "Autre (non listé)",
      selectCategory: "Choisissez une catégorie",
      cat_Individual: "Participant(e) individuel(le)",
      cat_Student: "Étudiant(e)",
      cat_Farmer: "Agriculteur / agricultrice",
      cat_Exhibitor: "Exposant",
      cat_Speaker: "Intervenant(e) / invité(e)",
      cat_Media: "Médias",
      cat_Other: "Autre",
      errQEmpty: "Veuillez entrer votre e-mail ou votre référence.",
      errNameEmpty: "Veuillez entrer votre nom complet.",
      errShort: "Veuillez taper au moins 2 lettres.",
      errEmailEmpty: "Veuillez entrer votre e-mail.",
      errWord: "Veuillez entrer le code du jour. Il est affiché à l'accueil.",
      errBadWord: "Ce code n'est pas correct. Vérifiez le tableau à l'accueil.",
      errPin: "Veuillez entrer le PIN de l'équipe.",
      errBadPin: "PIN incorrect. Veuillez réessayer.",
      errMultiple: "Beaucoup de personnes portent ce nom. Utilisez plutôt votre e-mail ou votre référence.",
      errSlow: "Le réseau est lent. Veuillez réessayer. Vos informations sont conservées.",
      errServer: "Un problème est survenu de notre côté. Réessayez, ou demandez à un membre de l'équipe 6AOC.",
      errInvalid: "Certaines informations ne sont pas valides. Vérifiez et réessayez.",
      vName: "Veuillez entrer votre nom complet.",
      vEmail: "Veuillez entrer un e-mail valide, par ex. nom@exemple.com.",
      vPhone: "Veuillez entrer votre numéro avec l'indicatif du pays.",
      vCountry: "Veuillez choisir votre pays.",
      vOther: "Veuillez taper votre pays.",
      vPart: "Veuillez choisir en présentiel ou en ligne.",
      vCat: "Veuillez choisir une catégorie.",
      vConsent: "Veuillez cocher la case pour accepter.",
      vSummary: "Veuillez corriger les champs signalés.",
      qrEyebrow: "Aidez les autres à s'enregistrer",
      qrTitle: "QR d'enregistrement",
      qrText: "Scannez le code ou ouvrez le lien pour vous enregistrer.",
      qrCopy: "Copier le lien",
      qrPng: "Télécharger le QR (PNG)",
      qrPdf: "Télécharger l'affiche (PDF)",
      qrSvg: "Télécharger pour l'impression (SVG)",
      qrShare: "Partager",
      qrAlt: "Code QR qui ouvre afronet.bio/6aoc/checkin",
      copied: "Copié !",
      copyFail: "Copie impossible. Appuyez longuement sur le lien.",
      shareTitle: "Enregistrement 6AOC",
      shareText: "Enregistrez-vous à la 6e Conférence africaine sur l'agriculture biologique :",
      help: "Besoin d'aide ? Demandez à un membre de l'équipe 6AOC",
      saFound: "{n} résultat(s) trouvé(s).",
      saDone: "Enregistrement terminé.",
      excEyebrow: "Visite de terrain",
      excTitle: "Choisissez votre visite de terrain – {date}",
      excLead: "Les trois visites ont lieu en même temps ({from}–{to}). Classez-en au moins {min}. Nous vous placerons sur votre 1er choix, ou sur le 2e s'il est complet.",
      excChangeLead: "Choisissez le nouveau classement pour {name}, puis confirmez.",
      excNeed: "Touchez les sites par ordre de préférence. Encore {n} à classer.",
      excCanAdd: "Vous pouvez ajouter un 3e choix de réserve, ou confirmer maintenant.",
      excReady: "C'est prêt. Confirmez vos choix.",
      excMax: "Vous pouvez classer jusqu'à {n} sites. Touchez un site classé pour le retirer.",
      excConfirm: "Confirmer mes choix",
      excSkip: "Plus tard",
      excCancel: "Annuler",
      excChange: "Modifier",
      rank1: "1er", rank2: "2e", rank3: "3e",
      excRanked: "{site}, {rank} choix",
      excRemoved: "{site} retiré",
      excNotRanked: "Non classé",
      excGoing: "Vous irez à",
      excMoved: "Votre 1er choix, {site}, était complet : nous vous avons placé(e) sur le choix suivant.",
      excBackup: "Choix de réserve : {sites}",
      lExcDate: "Date",
      lExcCheckIn: "Accueil",
      lExcDepart: "Départ",
      lExcReturn: "Retour vers",
      excCheckInAt: "{time} au {place}",
      excBring: "Portez des chaussures fermées, un chapeau et de la crème solaire, et apportez de l'eau.",
      excYours: "Votre visite de terrain :",
      excYoursMeta: "{date}, {time}, comptoir des visites",
      excClosed: "Les inscriptions aux visites de terrain sont closes. Renseignez-vous au comptoir des visites.",
      excSkipped: "Pas de souci. Nous vous le redemanderons lors de votre prochain enregistrement.",
      excInvalid: "Veuillez classer au moins 2 sites différents.",
      excPinGone: "PIN d'équipe incorrect. Touchez « Enregistrer une autre personne » et saisissez de nouveau le PIN.",
      excSaved: "Visite de terrain enregistrée.",
      excBoarding: "Embarquement {time}",
      fvLink: "Visites de terrain – inscription",
      fvEyebrow: "Visites de terrain · vendredi 4 décembre",
      fvTitle: "Inscription à une visite de terrain",
      fvLead: "Pas besoin de vous enregistrer pour cela. Les trois visites ont lieu en même temps ({from}–{to}) : classez au moins {min} sites. Nous vous placerons sur votre 1er choix, ou sur le 2e s'il est complet.",
      fvPhone: "Numéro de téléphone",
      fvSitesLabel: "Classez les sites",
      fvSubmit: "M'inscrire",
      fvStill: "Il manque : {list}.",
      fvMissName: "votre nom complet",
      fvMissPhone: "votre numéro de téléphone",
      fvMissSites: "{n} site(s) de plus",
      fvSites: "Veuillez classer au moins 2 sites.",
      fvSignedUp: "Vous êtes inscrit(e) pour",
      fvAlready: "Vous êtes déjà inscrit(e) :",
      fvRef: "Votre référence",
      fvScreenshot: "Faites une capture d'écran pour l'avoir vendredi.",
      fvNotReg: "Pas encore inscrit(e) à la conférence ?",
      fvNotRegDesk: "Pas encore inscrit(e) à la conférence ? Inscrivez-vous à l'accueil de la 6AOC.",
      fvAgain: "Inscrire une autre personne",
      fvClosed: "Les inscriptions aux visites de terrain sont closes. Renseignez-vous au comptoir des visites.",
      fvSaved: "Inscription à la visite de terrain enregistrée.",
      arTitle: "Vous êtes déjà inscrit(e)",
      arLeadEmail: "Cet e-mail est déjà inscrit. Inutile de vous réinscrire. Est-ce bien vous ?",
      arLeadName: "Une personne portant ce nom est déjà inscrite. Inutile de vous réinscrire. Est-ce bien vous ?",
      arNotMe: "Veuillez demander à un membre de l'équipe 6AOC de vous aider à vous enregistrer. Vos informations sont conservées dans le formulaire.",
      arNotMeTeam: "Vérifiez les informations de la personne, puis cherchez-la par référence ou avec une autre orthographe."
    }
  };

  // value sent to the backend (English), label key
  var CATEGORIES = [["Individual participant", "cat_Individual"], ["Student", "cat_Student"], ["Farmer", "cat_Farmer"], ["Exhibitor", "cat_Exhibitor"], ["Speaker/Guest", "cat_Speaker"], ["Media", "cat_Media"], ["Other", "cat_Other"]];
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
  var VIEWS = ["loading", "holding", "closed", "slow", "find", "confirm", "success", "notfound", "register", "fieldvisit", "fvdone"];
  var GATED = ["find", "confirm", "notfound", "register"];
  var PIN_KEY = "aocTeamPin", WORD_KEY = "aocWord";

  var state = {
    lang: A.getLang(),
    view: "loading",
    status: null,
    mode: "id",
    matches: [],
    success: null,
    busy: false,
    team: A.params.get("team") === "1",
    pinSaved: false,
    timer: null
  };
  state.pinSaved = state.team && !!A.sget(PIN_KEY);

  function $(id) { return document.getElementById(id); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function t(k, vars) {
    var s = S[state.lang][k];
    if (s === undefined) s = S.en[k];
    if (s === undefined) s = k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); });
    return s;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(id) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "ico");
    s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#" + id);
    s.appendChild(u);
    return s;
  }
  function announce(msg) { var l = $("live"); l.textContent = ""; setTimeout(function () { l.textContent = msg; }, 60); }

  /* ---------- views ---------- */
  function show(view, focus) {
    state.view = view;
    VIEWS.forEach(function (v) { $("v-" + v).hidden = v !== view; });
    syncExc();
    updateGate();
    if (focus) {
      var target = $("v-" + view);
      var h = target.querySelector("h2");
      if (target.getAttribute("tabindex") === "-1") target.focus({ preventScroll: true });
      else if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      var top = target.getBoundingClientRect().top + window.pageYOffset - 12;
      if (target.getBoundingClientRect().top < 0 || target.getBoundingClientRect().top > window.innerHeight * 0.6) window.scrollTo(0, Math.max(0, top));
    }
  }
  function wordRequired() { return !!(state.status && state.status.wordRequired); }
  function updateGate() {
    var gated = GATED.indexOf(state.view) > -1;
    var needWord = wordRequired(), needPin = state.team && !state.pinSaved;
    $("word-field").hidden = !needWord;
    $("pin-field").hidden = !needPin;
    $("pin-saved").hidden = !(state.team && state.pinSaved);
    $("gate").hidden = !gated || !(needWord || state.team);
  }
  function renderDay() {
    var d = state.status && state.status.day;
    $("day-label").textContent = d ? A.dayLabel(d, state.lang) : t("dates");
  }
  function renderClosed() {
    var s = state.status || {};
    var nx = Date.parse(s.nextOpen);
    $("closed-text").textContent = isNaN(nx) ? t("closedOver") : t("closedText", { time: A.timeFor(state.lang, s.opensAt || "07:00"), date: A.dateLong(nx, state.lang) });
  }

  /* ---------- language ---------- */
  function fillSelect(sel, items, placeholder) {
    var v = sel.value;
    sel.innerHTML = "";
    var o = el("option", "", placeholder);
    o.value = "";
    sel.appendChild(o);
    items.forEach(function (it) {
      if (it.group) {
        var g = document.createElement("optgroup");
        g.label = it.group;
        it.items.forEach(function (x) { var op = el("option", "", x[1]); op.value = x[0]; g.appendChild(op); });
        sel.appendChild(g);
      } else {
        var op = el("option", "", it[1]);
        op.value = it[0];
        sel.appendChild(op);
      }
    });
    sel.value = v;
  }
  var collators = {};
  function collator() {
    if (!collators[state.lang]) collators[state.lang] = window.Intl && Intl.Collator ? new Intl.Collator(state.lang, { sensitivity: "base" }) : { compare: function (a, b) { return a < b ? -1 : a > b ? 1 : 0; } };
    return collators[state.lang];
  }
  function fillSelects() {
    var fr = state.lang === "fr";
    var list = COUNTRIES.filter(function (c) { return c[0] !== "Zambia"; })
      .map(function (c) { return [c[0], fr ? c[1] : c[0]]; })
      .sort(function (a, b) { return collator().compare(a[1], b[1]); });
    fillSelect($("r-country"), [
      { group: t("hostCountry"), items: [["Zambia", fr ? "Zambie" : "Zambia"]] },
      { group: t("africanCountries"), items: list },
      ["Other", t("otherCountry")]
    ], t("selectCountry"));
    fillSelect($("r-cat"), CATEGORIES.map(function (c) { return [c[0], t(c[1])]; }), t("selectCategory"));
  }
  function applyLang() {
    document.documentElement.lang = state.lang;
    document.title = t("docTitle");
    each(document.querySelectorAll("[data-t]"), function (n) { n.textContent = t(n.getAttribute("data-t")); });
    each(document.querySelectorAll("[data-t-alt]"), function (n) { n.alt = t(n.getAttribute("data-t-alt")); });
    each(document.querySelectorAll(".lang button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === state.lang ? "true" : "false"); });
    window.AOCQR_STRINGS = {
      "Copied!": t("copied"),
      "Couldn't copy. Press and hold the link instead.": t("copyFail"),
      "6AOC check-in": t("shareTitle"),
      "Check in to the 6th African Organic Conference:": t("shareText")
    };
    var share = document.querySelector("[data-aqr-share]");
    if (share) share.href = "https://wa.me/?text=" + encodeURIComponent(t("shareText") + " https://afronet.bio/6aoc/checkin");
    // The country/category lists are only built once the register form is needed
    if ($("r-country").options.length) fillSelects();
    setMode(state.mode, true);
    renderDay();
    renderClosed();
    if (state.matches.length) renderConfirm();
    if (state.success) renderSuccess();
    // refresh visible validation messages in the new language
    if (state.regTried) validateRegister(false);
    if (state.fv) {
      fvLinksSync();
      if (state.view === "fieldvisit") renderFvForm();
      if (state.view === "fvdone") renderFvDone();
    }
    A.renderBanner(state.lang);
  }
  each(document.querySelectorAll(".lang button"), function (b) {
    b.addEventListener("click", function () {
      state.lang = b.getAttribute("data-lang");
      A.setLang(state.lang);
      applyLang();
    });
  });

  /* ---------- errors and busy ---------- */
  function fieldErr(id, msg) {
    var input = $(id), box = $(id + "-err");
    if (box) box.textContent = msg || "";
    if (input) { if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
  }
  function setAlert(id, msg, retry, info) {
    var box = $(id);
    box.innerHTML = "";
    box.className = "alert" + (info ? " alert--info" : "");
    if (!msg) return;
    box.appendChild(icon("i-alert"));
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
  function clearAlerts() { ["find-alert", "confirm-alert", "reg-alert"].forEach(function (id) { setAlert(id, ""); }); }
  function busy(btn, on) {
    state.busy = on;
    each(document.querySelectorAll("main button"), function (b) { b.disabled = on; });
    if (btn) {
      btn.classList.toggle("is-busy", on);
      if (on) btn.setAttribute("aria-busy", "true"); else btn.removeAttribute("aria-busy");
    }
  }

  function word() { return $("word").value.trim().toUpperCase(); }
  function pin() { return state.pinSaved ? A.sget(PIN_KEY) : $("pin").value.trim(); }
  function gateOk() {
    fieldErr("word", "");
    fieldErr("pin", "");
    if (wordRequired() && !word()) { updateGate(); fieldErr("word", t("errWord")); $("word").focus(); return false; }
    if (state.team && !pin()) { updateGate(); fieldErr("pin", t("errPin")); $("pin").focus(); return false; }
    return true;
  }
  function gatePayload(p) {
    if (wordRequired() || word()) p.word = word();
    p.method = state.team ? "team" : "self";
    if (state.team) p.pin = pin();
    return p;
  }

  // Shared handling for error codes; returns true when handled in place
  function handleErr(r, alertId, retry) {
    var code = r && r.error;
    if (code === "WORD_REQUIRED" || code === "BAD_WORD") {
      if (state.status) state.status.wordRequired = true;
      updateGate();
      fieldErr("word", t(code === "BAD_WORD" ? "errBadWord" : "errWord"));
      $("word").focus();
      $("word").select();
      return;
    }
    if (code === "BAD_PIN") {
      A.sset(PIN_KEY, "");
      state.pinSaved = false;
      $("pin").value = "";
      updateGate();
      fieldErr("pin", t("errBadPin"));
      $("pin").focus();
      return;
    }
    if (code === "CLOSED") { loadStatus(true); return; }
    if (code === "NOT_CONFIGURED") { show("holding", true); return; }
    if (code === "TIMEOUT" || code === "NETWORK") { setAlert(alertId, t("errSlow"), retry); return; }
    if (code === "INVALID_INPUT") { setAlert(alertId, t("errInvalid")); return; }
    setAlert(alertId, t("errServer"), retry);
  }

  /* ---------- status ---------- */
  function schedule(ms) {
    clearTimeout(state.timer);
    state.timer = setTimeout(function () { loadStatus(false); }, ms);
  }
  function loadStatus(fromAction) {
    if (!A.configured) { show("holding"); return; }
    A.api("status").then(function (r) {
      if (!r.ok) {
        if (r.error === "NOT_CONFIGURED") { show("holding"); return; }
        if (!state.status || fromAction) {
          if (A.beforeOpening()) show("holding"); else show("slow");
        }
        schedule(A.beforeOpening() ? 5 * 60000 : 60000);
        return;
      }
      state.status = r;
      fvLinksSync();
      if (!$("word").value) {
        var saved = A.sget(WORD_KEY + (r.day || ""));
        if (saved) $("word").value = saved;
      }
      renderDay();
      // Someone on the field-visit form/result stays there; only their Back target follows the status
      var inFv = state.view === "fieldvisit" || state.view === "fvdone";
      if (r.open) {
        if (inFv) { if (state.fv.from !== "find") state.fv.from = "find"; }
        else if (["loading", "holding", "closed", "slow"].indexOf(state.view) > -1) show("find");
        else updateGate();
        schedule(5 * 60000);
      } else {
        renderClosed();
        if (inFv) state.fv.from = A.beforeOpening() ? "holding" : "closed";
        else if (A.beforeOpening()) show("holding");
        else if (state.view !== "success" && (state.view !== "register" || fromAction)) show("closed", !!fromAction);
        var nx = Date.parse(r.nextOpen);
        schedule(isNaN(nx) ? 30 * 60000 : Math.min(Math.max(nx - A.now() + 3000, 15000), 10 * 60000));
      }
    });
  }
  $("slow-retry").addEventListener("click", function () {
    show("loading");
    loadStatus(true);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && !state.busy && A.configured && state.view !== "holding") loadStatus(false);
  });

  /* ---------- step 1: find ---------- */
  function setMode(m, keepValue) {
    state.mode = m;
    var q = $("q");
    var byName = m === "name";
    $("q-label").textContent = t(byName ? "qLabelName" : "qLabel");
    $("find-lead").textContent = t(byName ? "findLeadName" : "findLead");
    $("mode-toggle").textContent = t(byName ? "byId" : "byName");
    q.setAttribute("inputmode", byName ? "text" : "email");
    q.setAttribute("autocomplete", byName ? "name" : "email");
    q.setAttribute("autocapitalize", byName ? "words" : "off");
    q.placeholder = byName ? "" : "name@example.com";
    if (!keepValue) q.value = "";
    fieldErr("q", "");
  }
  $("mode-toggle").addEventListener("click", function () {
    setMode(state.mode === "name" ? "id" : "name");
    setAlert("find-alert", "");
    $("q").focus();
  });

  // "064", "grp-9", "W1" -> "6AOC-064", "6AOC-GRP-009", "6AOC-W001"
  function normaliseQuery(q) {
    q = q.trim().replace(/\s+/g, " ");
    if (q.indexOf("@") > -1) return q.replace(/\s/g, "").toLowerCase();
    var m = /^(?:6\s*aoc[\s-]*)?(grp[\s-]*|w[\s-]*)?(\d{1,4})$/i.exec(q);
    if (m) {
      var pre = m[1] ? m[1].replace(/[\s-]/g, "").toUpperCase() : "";
      var n = m[2].length < 3 ? ("00" + m[2]).slice(-3) : m[2];
      return "6AOC-" + (pre === "GRP" ? "GRP-" : pre) + n;
    }
    if (/^6\s*aoc/i.test(q)) return q.toUpperCase().replace(/\s/g, "");
    return q;
  }

  function lookup(query, btn, ctx) {
    busy(btn, true);
    clearAlerts();
    var p = {};
    if (wordRequired() || word()) p.word = word();
    p.query = query;
    if (p.word) A.sset(WORD_KEY + ((state.status && state.status.day) || ""), p.word);
    A.api("lookup", p).then(function (r) {
      busy(btn, false);
      if (r.ok) {
        var m = r.matches || [];
        if (!m.length) { notFound(query); return; }
        state.already = null;
        state.matches = m;
        renderConfirm();
        show("confirm", true);
        announce(t("saFound", { n: m.length }));
        return;
      }
      if (r.error === "NOT_FOUND") { notFound(query); return; }
      if (r.error === "MULTIPLE") {
        if (ctx === "confirm") { fieldErr("q2", t("errMultiple")); $("q2").focus(); return; }
        setMode("id");
        show("find");
        setAlert("find-alert", t("errMultiple"), null, true);
        $("q").focus();
        return;
      }
      handleErr(r, ctx === "confirm" ? "confirm-alert" : "find-alert", function (b) { lookup(query, b, ctx); });
    });
  }

  $("find-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (state.busy) return;
    setAlert("find-alert", "");
    var raw = $("q").value.trim();
    if (!raw) { fieldErr("q", t(state.mode === "name" ? "errNameEmpty" : "errQEmpty")); $("q").focus(); return; }
    if (raw.length < 2) { fieldErr("q", t("errShort")); $("q").focus(); return; }
    fieldErr("q", "");
    if (!gateOk()) return;
    var q = state.mode === "name" ? raw.replace(/\s+/g, " ") : normaliseQuery(raw);
    lookup(q, $("find-btn"), "find");
  });

  /* ---------- step 2: confirm ---------- */
  function matchCard(m, multi) {
    var card = el("div", "match");
    card.appendChild(el("p", "match__name", m.name || ""));
    var dl = el("dl");
    [["i-org", "lOrg", m.org], ["i-pin", "lCountry", m.country], ["i-mail", "lEmail", m.emailMasked]].forEach(function (r) {
      if (!r[2]) return;
      var row = el("div");
      var dt = el("dt");
      dt.appendChild(icon(r[0]));
      dt.appendChild(el("span", "sr-only", t(r[1])));
      row.appendChild(dt);
      row.appendChild(el("dd", "", r[2]));
      dl.appendChild(row);
    });
    card.appendChild(dl);
    if (m.checkedInToday) {
      var b = el("p", "badge");
      b.appendChild(document.createTextNode(t("badgeToday")));
      card.appendChild(b);
    }
    if (multi) {
      var btn = el("button", "btn");
      btn.type = "button";
      btn.appendChild(el("span", "spin"));
      btn.appendChild(icon("i-check"));
      btn.appendChild(el("span", "", t("thisIsMe")));
      btn.setAttribute("aria-label", t("thisIsMe") + ": " + (m.name || ""));
      btn.addEventListener("click", function () { if (!state.busy) checkin(m, btn); });
      card.appendChild(btn);
    }
    return card;
  }
  function renderConfirm() {
    var m = state.matches, multi = m.length > 1, ar = state.already;
    $("h-confirm").textContent = ar ? t("arTitle") : multi ? t("whichOne", { n: m.length }) : t("isThisYou");
    $("confirm-lead").textContent = ar ? t(ar.matchedBy === "name" ? "arLeadName" : "arLeadEmail") : multi ? t("whichLead") : "";
    $("confirm-lead").hidden = !(multi || ar);
    var box = $("matches");
    box.innerHTML = "";
    m.forEach(function (x) { box.appendChild(matchCard(x, multi)); });
    $("confirm-single").hidden = multi;
    $("email-form").hidden = !multi;
  }
  $("yes-btn").addEventListener("click", function () { if (!state.busy && state.matches[0]) checkin(state.matches[0], $("yes-btn")); });
  // ALREADY_REGISTERED came from the walk-in form: back to the form with its data kept
  function backToRegister(notMe) {
    state.already = null;
    state.matches = [];
    clearAlerts();
    show("register", true);
    if (notMe) setAlert("reg-alert", t(state.team ? "arNotMeTeam" : "arNotMe"), null, true);
  }
  $("no-btn").addEventListener("click", function () {
    if (state.already) { backToRegister(true); return; }
    notFound($("q").value.trim());
  });
  $("confirm-back").addEventListener("click", function () {
    if (state.already) { backToRegister(false); return; }
    state.matches = [];
    clearAlerts();
    show("find", true);
    $("q").focus();
  });
  $("email-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (state.busy) return;
    var v = $("q2").value.trim();
    if (!v) { fieldErr("q2", t("errEmailEmpty")); $("q2").focus(); return; }
    fieldErr("q2", "");
    if (!gateOk()) return;
    lookup(normaliseQuery(v), $("email-btn"), "confirm");
  });

  function checkin(m, btn) {
    clearAlerts();
    if (!gateOk()) return;
    busy(btn, true);
    var p = gatePayload({ ref: m.ref });
    A.api("checkin", p).then(function (r) {
      busy(btn, false);
      if (r.ok) {
        rememberPin(p.pin);
        state.success = { name: r.name || m.name, day: r.day || (state.status && state.status.day), time: r.time, already: !!r.already };
        state.exc = makeExc(r, m.ref, r.name || m.name);
        done();
        return;
      }
      if (r.error === "NOT_FOUND") { notFound($("q").value.trim()); return; }
      handleErr(r, "confirm-alert", function (b) { checkin(m, b); });
    });
  }
  function rememberPin(p) {
    if (!state.team || state.pinSaved || !p) return;
    A.sset(PIN_KEY, p);
    state.pinSaved = true;
    $("pin").value = "";
  }
  $("pin-change").addEventListener("click", function () {
    A.sset(PIN_KEY, "");
    state.pinSaved = false;
    updateGate();
    $("pin").focus();
  });

  /* ---------- success ---------- */
  function renderSuccess() {
    var s = state.success;
    if (!s) return;
    var day = s.day || "";
    if (s.already) {
      $("h-success").textContent = t("already");
      $("success-time").textContent = t("alreadyLine", { name: s.name, n: day, time: A.timeFor(state.lang, s.time || "") });
    } else {
      $("h-success").textContent = t("doneTitle", { n: day, name: s.name });
      $("success-time").textContent = s.time ? t("doneTime", { time: A.timeFor(state.lang, s.time) }) : "";
    }
    $("success-ref-wrap").hidden = !s.ref;
    $("success-ref").textContent = s.ref || "";
    renderExc();
  }
  function done() {
    renderSuccess();
    // replay the tick animation
    var tick = document.querySelector(".tick");
    var clone = tick.cloneNode(true);
    tick.parentNode.replaceChild(clone, tick);
    show("success", true);
    announce(t("saDone"));
    if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) {} }
  }
  $("again-btn").addEventListener("click", function () {
    state.matches = [];
    state.already = null;
    state.success = null;
    state.exc = null;
    state.regTried = false;
    clearAlerts();
    $("q2").value = "";
    fieldErr("q2", "");
    resetRegister();
    setMode("id");
    show("find", true);
    $("q").focus();
    if (state.status && !state.status.open) loadStatus(true);
  });

  /* ---------- field excursion (Day 4) ----------
   * state.exc: { ref, name, eligible, open, chosen, ranks[], picking, changing, confirmed, skipped }
   * Sites and logistics come from status.excursions; per-person state from the checkin/register response.
   */
  function excInfo() { return state.status && state.status.excursions; }
  function excSites() { var x = excInfo(); return (x && x.sites) || []; }
  function excSiteById(id) {
    var s = excSites().filter(function (x) { return x.id === id; })[0];
    return A.excSite(s || { id: id, name: id }, state.lang);
  }
  function makeExc(r, ref, name) {
    var e = r && r.excursion;
    if (!e || !e.eligible) return null;
    return {
      ref: r.ref || ref, name: name, eligible: true, open: !!e.open, chosen: e.chosen || null,
      ranks: [], picking: !e.chosen && !!e.open, changing: false, confirmed: false, skipped: false
    };
  }
  function excVisible() { return !!(state.exc && state.exc.eligible && excSites().length); }
  function syncExc() { $("v-exc").hidden = !(state.view === "success" && excVisible()); }
  function excDate() {
    var x = excInfo();
    return A.dateLong(Date.parse(((x && x.date) || "2026-12-04") + "T12:00:00+02:00"), state.lang);
  }
  function rankLabel(i) { return t("rank" + (i + 1)); }

  function excHead(box, title) {
    var eb = el("p", "exc__eyebrow");
    eb.appendChild(icon("i-pin"));
    eb.appendChild(document.createTextNode(t("excEyebrow")));
    box.appendChild(eb);
    var h = el("h2", "", title);
    h.id = "h-exc";
    box.appendChild(h);
  }
  // Short states (summary, confirmation, closed, skipped): the gold "Field excursion" label is the heading
  function excLabelHeading(box, id, key) {
    var h = el("h2", "exc__eyebrow");
    h.id = id || "h-exc";
    h.appendChild(icon("i-pin"));
    h.appendChild(document.createTextNode(t(key || "excEyebrow")));
    box.appendChild(h);
  }
  function excButton(cls, label, iconId, onClick) {
    var b = el("button", "btn" + (cls ? " " + cls : ""));
    b.type = "button";
    b.appendChild(el("span", "spin"));
    if (iconId) b.appendChild(icon(iconId));
    b.appendChild(el("span", "", label));
    b.addEventListener("click", function () { if (!state.busy) onClick(b); });
    return b;
  }

  function renderExc(focusId) {
    var box = $("v-exc"), e = state.exc, x = excInfo();
    syncExc();
    if (!excVisible()) { box.innerHTML = ""; return; }
    box.innerHTML = "";

    if (e.skipped) {
      excLabelHeading(box);
      box.appendChild(el("p", "", t("excSkipped")));
      return;
    }

    if (e.picking) {
      excHead(box, t("excTitle", { date: excDate() }));
      box.appendChild(el("p", "card__lead", e.changing ? t("excChangeLead", { name: e.name || "" }) : t("excLead", { from: A.timeFor(state.lang, x.departAt || "07:30"), to: A.timeFor(state.lang, x.returnAt || "13:00"), min: x.minChoices || 2 })));
      box.appendChild(buildSitePicker(e.ranks, function (id) { if (toggleRankIn(e.ranks, id)) renderExc(id); }, t("excTitle", { date: excDate() })));
      var min = x.minChoices || 2, n = e.ranks.length;
      box.appendChild(rankHint("exc-hint", e.ranks));
      var alert = el("div", "alert");
      alert.id = "exc-alert";
      alert.setAttribute("role", "alert");
      box.appendChild(alert);
      var ok = excButton("", t("excConfirm"), "i-check", submitExc);
      ok.id = "exc-confirm";
      ok.disabled = n < min;
      ok.setAttribute("aria-describedby", "exc-hint");
      box.appendChild(ok);
      var later = excButton("btn--ghost", t(e.changing ? "excCancel" : "excSkip"), null, function () {
        if (e.changing) { e.picking = false; e.changing = false; e.ranks = []; }
        else { e.picking = false; e.skipped = true; }
        renderExc();
        box.focus();
      });
      later.id = "exc-skip";
      box.appendChild(later);
      if (focusId) {
        var f = box.querySelector('[data-id="' + focusId + '"]');
        if (f) f.focus();
      }
      return;
    }

    var chosen = e.chosen;
    if (chosen && chosen.assigned) {
      var site = excSiteById(chosen.assigned);
      if (e.confirmed) {
        excLabelHeading(box);
        var going = el("p", "exc__going");
        going.appendChild(document.createTextNode(t("excGoing") + " "));
        going.appendChild(el("strong", "", site.name || site.label));
        box.appendChild(going);
        appendLogistics(box, chosen);
      } else {
        excLabelHeading(box);
        var p = el("p");
        p.appendChild(document.createTextNode(t("excYours") + " "));
        p.appendChild(el("strong", "", site.name || site.label));
        p.appendChild(document.createTextNode(" (" + t("excYoursMeta", { date: excDate(), time: A.timeFor(state.lang, x.checkInAt || "07:15") }) + ")"));
        box.appendChild(p);
      }
      if (state.team) {
        var ch = excButton("btn--ghost", t("excChange"), null, function () {
          e.picking = true;
          e.changing = true;
          e.confirmed = false;
          e.ranks = (chosen.choices || []).slice();
          renderExc();
          box.focus();
        });
        ch.id = "exc-change";
        box.appendChild(ch);
      }
      return;
    }

    // nothing chosen and sign-up closed
    excLabelHeading(box);
    box.appendChild(el("p", "", t("excClosed")));
  }

  /* Shared by the success-screen card and the field-visit form */
  // The three sites as rankable buttons; onToggle(id) is called on tap
  function buildSitePicker(ranks, onToggle, groupLabel) {
    var list = el("div", "exc__sites");
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", groupLabel);
    excSites().forEach(function (raw) {
      var s = A.excSite(raw, state.lang), idx = ranks.indexOf(s.id);
      var b = el("button", "exc-site");
      b.type = "button";
      b.setAttribute("data-id", s.id);
      b.setAttribute("aria-pressed", idx > -1 ? "true" : "false");
      var top = el("span", "exc-site__top");
      var badge = el("span", "exc-badge", idx > -1 ? rankLabel(idx) : "");
      badge.setAttribute("aria-hidden", "true");
      top.appendChild(badge);
      var body = el("span");
      body.appendChild(el("span", "sr-only", (idx > -1 ? t("excRanked", { site: "", rank: rankLabel(idx) }).replace(/^,\s*/, "") : t("excNotRanked")) + ": "));
      body.appendChild(el("span", "exc-site__name", s.name || s.label));
      if (s.distance) {
        var meta = el("span", "exc-site__meta");
        meta.appendChild(icon("i-clock"));
        meta.appendChild(document.createTextNode(s.distance));
        body.appendChild(meta);
      }
      if (s.focus) body.appendChild(el("span", "exc-site__focus", s.focus));
      var tags = el("span", "exc-site__tags");
      if (s.tracks) tags.appendChild(el("span", "exc-site__tracks", s.tracks));
      if (s.boarding) tags.appendChild(el("span", "exc-site__board", t("excBoarding", { time: A.timeFor(state.lang, s.boarding) })));
      if (tags.firstChild) body.appendChild(tags);
      top.appendChild(body);
      b.appendChild(top);
      b.addEventListener("click", function () { if (!state.busy) onToggle(s.id); });
      list.appendChild(b);
    });
    return list;
  }
  // Adds or removes a site in the ranking (announced); false when nothing changed
  function toggleRankIn(ranks, id) {
    var x = excInfo(), max = (x && x.maxChoices) || 3;
    var i = ranks.indexOf(id), label = excSiteById(id).label;
    if (i > -1) {
      ranks.splice(i, 1);
      announce(t("excRemoved", { site: label }));
    } else if (ranks.length < max) {
      ranks.push(id);
      announce(t("excRanked", { site: label, rank: rankLabel(ranks.length - 1) }));
    } else {
      announce(t("excMax", { n: max }));
      return false;
    }
    return true;
  }
  function rankHint(id, ranks) {
    var x = excInfo(), min = (x && x.minChoices) || 2, max = (x && x.maxChoices) || 3, n = ranks.length;
    var hint = el("p", "exc__hint", n < min ? t("excNeed", { n: min - n }) : n < max ? t("excCanAdd") : t("excReady"));
    hint.id = id;
    hint.setAttribute("aria-live", "polite");
    return hint;
  }
  // Moved-to-next-choice note, backup list, logistics and what to bring
  function appendLogistics(box, chosen) {
    var x = excInfo() || {};
    var first = chosen.choices && chosen.choices[0];
    if (first && first !== chosen.assigned) box.appendChild(el("p", "exc__note", t("excMoved", { site: excSiteById(first).label })));
    var backups = (chosen.choices || []).filter(function (id) { return id !== chosen.assigned; }).map(function (id) { return excSiteById(id).label; });
    if (backups.length) box.appendChild(el("p", "exc__note", t("excBackup", { sites: backups.join(", ") })));
    var dl = el("dl", "exc__facts");
    [
      ["lExcDate", excDate()],
      ["lExcCheckIn", t("excCheckInAt", { time: A.timeFor(state.lang, x.checkInAt || "07:15"), place: A.excMeeting(x.meetingPoint || "Excursion Desk, Mika Convention Centre main entrance", state.lang) })],
      ["lExcDepart", A.timeFor(state.lang, x.departAt || "07:30")],
      ["lExcReturn", A.timeFor(state.lang, x.returnAt || "13:00")]
    ].forEach(function (row) {
      var d = el("div");
      d.appendChild(el("dt", "", t(row[0])));
      d.appendChild(el("dd", "", row[1]));
      dl.appendChild(d);
    });
    box.appendChild(dl);
    var bring = el("p", "exc__bring");
    bring.appendChild(icon("i-alert"));
    bring.appendChild(el("span", "", t("excBring")));
    box.appendChild(bring);
  }

  function submitExc(btn) {
    var e = state.exc, x = excInfo();
    if (!e || e.ranks.length < ((x && x.minChoices) || 2)) { setAlert("exc-alert", t("excInvalid")); return; }
    var p = { ref: e.ref, choices: e.ranks.slice() };
    if (state.team) { p.method = "team"; p.pin = pin(); }
    if (e.changing) p.change = true;
    busy(btn, true);
    A.api("excursion", p).then(function (r) {
      busy(btn, false);
      if (r.ok) {
        e.chosen = r.chosen || { choices: p.choices, assigned: p.choices[0] };
        e.picking = false;
        e.changing = false;
        e.confirmed = true;
        e.ranks = [];
        renderExc();
        $("v-exc").focus();
        announce(t("excSaved") + " " + t("excGoing") + " " + excSiteById(e.chosen.assigned).label);
        return;
      }
      var code = r.error;
      if (code === "ALREADY_CHOSEN") {
        e.chosen = r.chosen || e.chosen;
        e.picking = false;
        e.confirmed = false;
        renderExc();
        $("v-exc").focus();
        return;
      }
      if (code === "EXCURSION_CLOSED") { e.open = false; e.picking = false; e.changing = false; renderExc(); $("v-exc").focus(); return; }
      if (code === "NOT_ELIGIBLE") { state.exc = null; renderExc(); return; }
      if (code === "INVALID_INPUT") { setAlert("exc-alert", t("excInvalid")); return; }
      if (code === "BAD_PIN") {
        A.sset(PIN_KEY, "");
        state.pinSaved = false;
        setAlert("exc-alert", t("excPinGone"));
        return;
      }
      if (code === "TIMEOUT" || code === "NETWORK") { setAlert("exc-alert", t("errSlow"), function (b) { submitExc(b); }); return; }
      setAlert("exc-alert", t("errServer"), code === "NOT_CHECKED_IN" ? null : function (b) { submitExc(b); });
    });
  }

  /* ---------- field visits: direct sign-up (fieldVisit action), no check-in ----------
   * Reachable from the search, holding and closed screens while status.excursions.open is true.
   */
  state.fv = { ranks: [], result: null, from: "find", closed: false };
  var PHONE_BAD = /[^\d\s+()\-.]/;
  function fvAvailable() { var x = excInfo(); return !!(x && x.open && excSites().length && !state.fv.closed); }
  function fvLinksSync() { each(document.querySelectorAll("[data-fv-link]"), function (b) { b.hidden = !fvAvailable(); }); }
  each(document.querySelectorAll("[data-fv-link]"), function (b) {
    b.addEventListener("click", function () { if (!state.busy) openFieldVisit(); });
  });
  function openFieldVisit() {
    state.fv.from = ["holding", "closed", "find"].indexOf(state.view) > -1 ? state.view : "find";
    var q = state.view === "find" ? $("q").value.trim() : "";
    if (q.indexOf("@") > -1 && !$("fv-email").value) $("fv-email").value = q.replace(/\s/g, "");
    else if (state.mode === "name" && q && !$("fv-name").value) $("fv-name").value = q;
    setAlert("fv-alert", "");
    renderFvForm();
    show("fieldvisit", true);
  }
  function fvMissing() {
    var x = excInfo(), min = (x && x.minChoices) || 2, out = [];
    if ($("fv-name").value.trim().length < 2) out.push(t("fvMissName"));
    if ($("fv-phone").value.replace(/[^\d]/g, "").length < 7) out.push(t("fvMissPhone"));
    if (state.fv.ranks.length < min) out.push(t("fvMissSites", { n: min - state.fv.ranks.length }));
    return out;
  }
  function updateFvButton() {
    var miss = fvMissing(), hint = $("fv-hint");
    var x = excInfo(), max = (x && x.maxChoices) || 3;
    hint.textContent = miss.length ? t("fvStill", { list: miss.join(", ") }) : state.fv.ranks.length < max ? t("excCanAdd") : t("excReady");
    $("fv-btn").disabled = !!miss.length || state.fv.closed;
  }
  function renderFvForm(focusId) {
    var x = excInfo() || {};
    $("fv-lead").textContent = t("fvLead", { from: A.timeFor(state.lang, x.departAt || "07:30"), to: A.timeFor(state.lang, x.returnAt || "13:00"), min: x.minChoices || 2 });
    var box = $("fv-sites");
    box.innerHTML = "";
    box.appendChild(buildSitePicker(state.fv.ranks, function (id) {
      if (toggleRankIn(state.fv.ranks, id)) renderFvForm(id);
    }, t("fvSitesLabel")));
    updateFvButton();
    if (focusId) {
      var f = box.querySelector('[data-id="' + focusId + '"]');
      if (f) f.focus();
    }
  }
  ["fv-name", "fv-phone", "fv-email"].forEach(function (id) {
    $(id).addEventListener("input", function () { fieldErr(id, ""); updateFvButton(); });
  });
  $("fv-back").addEventListener("click", function () {
    setAlert("fv-alert", "");
    show(state.fv.from, true);
    if (state.fv.from === "find") $("q").focus();
  });
  function validateFv() {
    var name = $("fv-name").value.trim().replace(/\s+/g, " "), phone = $("fv-phone").value.trim(), email = $("fv-email").value.trim().replace(/\s/g, "");
    var first = null;
    function check(id, bad, key) { fieldErr(id, bad ? t(key) : ""); if (bad && !first) first = id; }
    check("fv-name", name.length < 2, "vName");
    check("fv-phone", phone.replace(/[^\d]/g, "").length < 7 || PHONE_BAD.test(phone), "vPhone");
    check("fv-email", !!email && !EMAIL_RE.test(email), "vEmail");
    var x = excInfo(), min = (x && x.minChoices) || 2;
    if (state.fv.ranks.length < min) { setAlert("fv-alert", t("fvSites")); if (!first) first = "fv-sites"; }
    if (first) {
      var f = first === "fv-sites" ? $("fv-sites").querySelector("button") : $(first);
      if (f) f.focus();
      return null;
    }
    return { fullName: name, phone: phone, email: email, choices: state.fv.ranks.slice() };
  }
  $("fv-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (state.busy || state.fv.closed) return;
    setAlert("fv-alert", "");
    var v = validateFv();
    if (v) submitFv(v, $("fv-btn"));
  });
  function submitFv(v, btn) {
    busy(btn, true);
    A.api("fieldVisit", v).then(function (r) {
      busy(btn, false);
      updateFvButton();
      if (r.ok || (r.error === "ALREADY_CHOSEN" && r.chosen)) {
        state.fv.result = {
          already: !r.ok, name: r.name || v.fullName, ref: r.ref || "", registered: !!r.registered,
          chosen: r.chosen, phone: v.phone, email: v.email, fullName: v.fullName
        };
        renderFvDone();
        show("fvdone", true);
        announce(r.ok ? t("fvSaved") : t("fvAlready") + " " + excSiteById(r.chosen.assigned).label);
        return;
      }
      if (r.error === "EXCURSION_CLOSED") {
        state.fv.closed = true;
        fvLinksSync();
        updateFvButton();
        setAlert("fv-alert", t("fvClosed"), null, true);
        $("fv-alert").focus();
        return;
      }
      if (r.error === "INVALID_INPUT") { setAlert("fv-alert", t("errInvalid")); $("fv-alert").focus(); return; }
      if (r.error === "TIMEOUT" || r.error === "NETWORK") { setAlert("fv-alert", t("errSlow"), function (b) { submitFv(v, b); }); return; }
      setAlert("fv-alert", t("errServer"), function (b) { submitFv(v, b); });
    });
  }
  function renderFvDone() {
    var res = state.fv.result, box = $("v-fvdone");
    box.innerHTML = "";
    if (!res || !res.chosen) return;
    excLabelHeading(box, "h-fvdone", "fvEyebrow");
    var site = excSiteById(res.chosen.assigned);
    var going = el("p", "exc__going");
    going.appendChild(document.createTextNode(t(res.already ? "fvAlready" : "fvSignedUp") + " "));
    going.appendChild(el("strong", "", site.name || site.label));
    box.appendChild(going);
    if (res.name) box.appendChild(el("p", "exc__note", res.name));
    if (res.ref) {
      var refBox = el("div", "exc__ref");
      refBox.appendChild(el("p", "done__time", t("fvRef")));
      refBox.appendChild(el("p", "done__ref", res.ref));
      refBox.appendChild(el("p", "hint", t("fvScreenshot")));
      box.appendChild(refBox);
    }
    appendLogistics(box, res.chosen);
    // A new sign-up says `registered`; an ALREADY_CHOSEN reply may not, so fall back to the FV reference
    var notReg = res.already ? /^6AOC-FV/i.test(res.ref) : !res.registered;
    if (notReg) {
      if (state.status && state.status.open) {
        var line = el("p", "exc__note");
        line.appendChild(document.createTextNode(t("fvNotReg") + " "));
        var reg = el("button", "link", t("registerNow"));
        reg.type = "button";
        reg.id = "fv-register";
        reg.addEventListener("click", function () {
          if (state.busy) return;
          if (!$("r-name").value) $("r-name").value = res.fullName || res.name;
          if (!$("r-phone").value) $("r-phone").value = res.phone || "";
          if (!$("r-email").value && res.email) $("r-email").value = res.email;
          if (!$("r-country").options.length) fillSelects();
          state.regFrom = "fvdone";
          show("register", true);
        });
        line.appendChild(reg);
        box.appendChild(line);
      } else {
        box.appendChild(el("p", "exc__note", t("fvNotRegDesk")));
      }
    }
    var again = excButton("btn--ghost", t("fvAgain"), "i-user", function () {
      state.fv.result = null;
      state.fv.ranks = [];
      $("fv-form").reset();
      ["fv-name", "fv-phone", "fv-email"].forEach(function (id) { fieldErr(id, ""); });
      setAlert("fv-alert", "");
      renderFvForm();
      show("fieldvisit", true);
      $("fv-name").focus();
    });
    again.id = "fv-again";
    box.appendChild(again);
    var back = el("button", "link");
    back.type = "button";
    back.appendChild(icon("i-back"));
    back.appendChild(el("span", "", t("back")));
    back.addEventListener("click", function () { show(state.fv.from, true); });
    box.appendChild(back);
  }

  /* ---------- not found ---------- */
  function notFound(query) {
    query = query || "";
    if (query.indexOf("@") > -1) { if (!$("r-email").value) $("r-email").value = query; }
    else if (query && !/^6AOC-/i.test(query) && !$("r-name").value) $("r-name").value = query;
    show("notfound", true);
  }
  $("nf-retry").addEventListener("click", function () {
    show("find", true);
    $("q").focus();
    $("q").select();
  });
  // Straight from the first screen to the quick registration form; Back returns to the search
  $("find-register").addEventListener("click", function () {
    if (state.busy) return;
    var q = $("q").value.trim();
    if (q.indexOf("@") > -1 && !$("r-email").value) $("r-email").value = q.replace(/\s/g, "");
    else if (state.mode === "name" && q && !$("r-name").value) $("r-name").value = q;
    if (!$("r-country").options.length) fillSelects();
    state.regFrom = "find";
    clearAlerts();
    fieldErr("q", "");
    show("register", true);
  });
  $("nf-register").addEventListener("click", function () {
    state.regFrom = "notfound";
    if (!$("r-country").options.length) fillSelects();
    show("register", true);
  });

  /* ---------- register ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function regValues() {
    var part = document.querySelector('input[name="participation"]:checked');
    var country = $("r-country").value;
    return {
      fullName: $("r-name").value.trim().replace(/\s+/g, " "),
      email: $("r-email").value.trim().replace(/\s/g, ""),
      phone: $("r-phone").value.trim(),
      org: $("r-org").value.trim(),
      country: country === "Other" ? $("r-other").value.trim() : country,
      countryChoice: country,
      participation: part ? part.value : "",
      category: $("r-cat").value,
      consent: $("r-consent").checked
    };
  }
  function validateRegister(focusFirst) {
    var v = regValues(), first = null;
    function check(id, bad, key) {
      fieldErr(id, bad ? t(key) : "");
      if (bad && !first) first = id;
    }
    check("r-name", v.fullName.length < 2, "vName");
    check("r-email", !EMAIL_RE.test(v.email), "vEmail");
    check("r-phone", v.phone.replace(/[^\d]/g, "").length < 7 || /[^\d\s+()\-.]/.test(v.phone), "vPhone");
    check("r-country", !v.countryChoice, "vCountry");
    if (v.countryChoice === "Other") check("r-other", v.country.length < 2, "vOther"); else fieldErr("r-other", "");
    $("r-part-err").textContent = v.participation ? "" : t("vPart");
    if (!v.participation && !first) first = "r-part";
    check("r-cat", !v.category, "vCat");
    $("r-consent-err").textContent = v.consent ? "" : t("vConsent");
    if (v.consent) $("r-consent").removeAttribute("aria-invalid"); else $("r-consent").setAttribute("aria-invalid", "true");
    if (!v.consent && !first) first = "r-consent";
    if (first && focusFirst) {
      setAlert("reg-alert", t("vSummary"));
      var f = first === "r-part" ? document.querySelector('input[name="participation"]') : $(first);
      f.focus();
    } else if (!first) {
      setAlert("reg-alert", "");
    }
    return first ? null : v;
  }
  function resetRegister() {
    $("reg-form").reset();
    $("r-other-field").hidden = true;
    ["r-name", "r-email", "r-phone", "r-country", "r-other", "r-cat"].forEach(function (id) { fieldErr(id, ""); });
    $("r-part-err").textContent = "";
    $("r-consent-err").textContent = "";
    $("r-consent").removeAttribute("aria-invalid");
    setAlert("reg-alert", "");
  }
  $("r-country").addEventListener("change", function () {
    var other = this.value === "Other";
    $("r-other-field").hidden = !other;
    if (other) $("r-other").focus();
    if (state.regTried) validateRegister(false);
  });
  each($("reg-form").querySelectorAll("input, select"), function (n) {
    n.addEventListener("change", function () { if (state.regTried) validateRegister(false); });
  });
  $("reg-back").addEventListener("click", function () {
    if (state.regFrom === "find") { show("find", true); $("q").focus(); return; }
    if (state.regFrom === "fvdone") { show("fvdone", true); return; }
    show("notfound", true);
  });
  $("reg-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (state.busy) return;
    state.regTried = true;
    var v = validateRegister(true);
    if (!v) return;
    submitRegister(v, $("reg-btn"));
  });
  function submitRegister(v, btn) {
    if (!gateOk()) return;
    busy(btn, true);
    setAlert("reg-alert", "");
    var p = gatePayload({
      fullName: v.fullName, email: v.email, phone: v.phone, org: v.org, country: v.country,
      participation: v.participation, category: v.category, consent: true
    });
    A.api("register", p).then(function (r) {
      busy(btn, false);
      if (r.ok) {
        rememberPin(p.pin);
        state.success = { name: r.name || v.fullName, day: r.day || (state.status && state.status.day), time: r.time, ref: r.ref, already: false };
        state.exc = makeExc(r, r.ref, r.name || v.fullName);
        done();
        return;
      }
      if (r.error === "ALREADY_REGISTERED" && r.ref) {
        // Check in with the existing ref (never by email: a name match may be under another email)
        state.already = { matchedBy: r.matchedBy };
        state.matches = [{ ref: r.ref, name: r.name || v.fullName, emailMasked: r.emailMasked || "" }];
        renderConfirm();
        show("confirm", true);
        return;
      }
      if (r.error === "ALREADY_REGISTERED") { setAlert("reg-alert", t(state.team ? "arNotMeTeam" : "arNotMe"), null, true); return; }
      handleErr(r, "reg-alert", function (b) { submitRegister(v, b); });
      if (r.error !== "WORD_REQUIRED" && r.error !== "BAD_WORD" && r.error !== "BAD_PIN") $("reg-alert").scrollIntoView({ block: "center" });
    });
  }

  /* ---------- start ---------- */
  applyLang();
  if (!A.configured) show("holding");
  else loadStatus(false);
})();

/*
 * 6AOC check-in QR card (markup: section[data-aqr], styles: assets/css/6aoc-qr-card.css).
 * - Copy link with a "Copied!" toast (button stays hidden when copying isn't possible)
 * - Share via navigator.share, otherwise the button is a plain WhatsApp link
 * - Cross-origin downloads (CMS PNG/PDF): when a download button is hovered/touched/focused, a HEAD
 *   probe checks CORS; if allowed, the click fetches the file as a blob and saves it with its real
 *   name, otherwise the link just opens it in a new tab (the user saves it from there).
 * Strings: window.AOCQR_STRINGS (set by /6aoc/checkin on EN/FR toggle) or the translated pages'
 * window.AFRONET_I18N table; English is the fallback.
 */
(function () {
  "use strict";

  var LINK = "https://afronet.bio/6aoc/checkin";

  function t(s) {
    var o = window.AOCQR_STRINGS;
    if (o && o[s]) return o[s];
    var tb = window.AFRONET_I18N;
    return (tb && tb[s]) || s;
  }

  function canCopy() {
    if (navigator.clipboard && window.isSecureContext) return true;
    try { return !!document.queryCommandSupported && document.queryCommandSupported("copy"); } catch (e) { return false; }
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      ok ? resolve() : reject(new Error("copy"));
    });
  }

  function toast(card, msg) {
    var el = card.querySelector("[data-aqr-toast]");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("is-on"); }, 2200);
  }

  var corsOk = {};
  function probe(url) {
    if (!window.fetch || corsOk[url] !== undefined) return;
    corsOk[url] = false;
    fetch(url, { method: "HEAD", mode: "cors", cache: "no-store" })
      .then(function (r) { corsOk[url] = r.ok; })
      .catch(function () { corsOk[url] = false; });
  }
  function saveBlob(url, name, btn) {
    btn.classList.add("is-busy");
    btn.setAttribute("aria-busy", "true");
    return fetch(url, { mode: "cors" }).then(function (r) {
      if (!r.ok) throw new Error("http");
      return r.blob();
    }).then(function (blob) {
      var obj = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = obj;
      a.download = name;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(obj); a.remove(); }, 4000);
    }).catch(function () {
      // Popup blockers may stop an async window.open; navigating is the last resort
      var w = window.open(url, "_blank", "noopener");
      if (!w) location.href = url;
    }).then(function () {
      btn.classList.remove("is-busy");
      btn.removeAttribute("aria-busy");
    });
  }

  function init(card) {
    if (card._aqr) return;
    card._aqr = true;
    var link = card.getAttribute("data-aqr-link") || LINK;

    var copy = card.querySelector("[data-aqr-copy]");
    if (copy && canCopy()) {
      copy.hidden = false;
      copy.addEventListener("click", function () {
        copyText(link).then(function () { toast(card, t("Copied!")); }, function () { toast(card, t("Couldn't copy. Press and hold the link instead.")); });
      });
    }

    var share = card.querySelector("[data-aqr-share]");
    if (share && navigator.share) {
      share.addEventListener("click", function (e) {
        e.preventDefault();
        navigator.share({ title: t("6AOC check-in"), text: t("Check in to the 6th African Organic Conference:"), url: link }).catch(function () {});
      });
    }

    Array.prototype.forEach.call(card.querySelectorAll("[data-aqr-dl]"), function (a) {
      var url = a.href, name = a.getAttribute("data-filename");
      var same = a.origin === location.origin;
      if (same) return; // same-origin: the download attribute does the job
      // Probe CORS only when someone reaches for the button (no console noise on page load)
      var start = function () { probe(url); };
      ["pointerenter", "touchstart", "focus"].forEach(function (ev) { a.addEventListener(ev, start, { once: true, passive: true }); });
      a.addEventListener("click", function (e) {
        if (!corsOk[url] || !window.fetch || !window.URL || !URL.createObjectURL) return; // default: opens in a new tab
        e.preventDefault();
        saveBlob(url, name, a);
      });
    });
  }

  function initAll() { Array.prototype.forEach.call(document.querySelectorAll("[data-aqr]"), init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll); else initAll();
  window.AOCQR = { init: initAll };
})();

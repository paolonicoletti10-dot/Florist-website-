/* The page's shared motion (brand pass, 2026-12-02; site plan, step 1):
 *   - headlines rise line by line from a mask as they come into view;
 *   - pictures wipe in, in the direction the ribbon travels there;
 *   - the route map: the five chapters as checkpoints, lit as they are
 *     reached (a small vertical route on desktops, a progress line on phones).
 * With reduced motion the headlines and pictures are simply there; the map
 * still shows where you are.
 */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = "IntersectionObserver" in window;
  function onceIn(nodes, threshold, fn) {
    if (!io) { nodes.forEach(fn); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { obs.unobserve(e.target); fn(e.target); } });
    }, { threshold: threshold, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (n) { obs.observe(n); });
  }

  /* ---------- The page lifts off the footer (Paolo, 2026-12-07) ---------- */
  // The footer waits underneath (sticky at the bottom, css/styles.css) and
  // the end of the page, with round corners, lifts up off it; the footer's
  // contents rise into place a little slower and come out of a soft shade.
  // Only where the footer fits on the screen; otherwise it scrolls as usual.
  (function () {
    var main = document.querySelector("main"), foot = document.querySelector(".site-footer");
    if (reduce || !main || !foot) return;
    var root = document.documentElement, inner = foot.querySelector(".site-footer__inner"), raf = 0;
    // (The home ends on the footer's own plum and runs on into it.)
    var runsOn = !!main.querySelector(".ending");
    function fit() { root.classList.toggle("has-reveal", !runsOn && foot.offsetHeight <= window.innerHeight - 40); }
    function frame() {
      raf = 0;
      var vh = window.innerHeight, mb = main.getBoundingClientRect().bottom;
      // The name in the footer rises letter by letter once it is in sight:
      // most of it uncovered by the page, or (footer in the flow) on screen.
      var word = foot.querySelector(".has-word:not(.is-in)");
      if (word) {
        var wr = word.getBoundingClientRect();
        if (wr.top + wr.height * .55 < vh && (!root.classList.contains("has-reveal") || mb < wr.top + wr.height * .45)) word.classList.add("is-in");
      }
      if (!root.classList.contains("has-reveal")) return;
      var fh = foot.offsetHeight, shown = Math.max(0, Math.min(fh, vh - mb));
      var left = 1 - shown / fh;
      if (inner) inner.style.transform = left > 0 ? "translate3d(0," + (-left * fh * .25).toFixed(1) + "px,0)" : "";
      foot.style.setProperty("--veil", (left * .55).toFixed(3));
    }
    function ask() { if (!raf) raf = requestAnimationFrame(frame); }
    fit();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", function () { fit(); ask(); });
    window.addEventListener("load", function () { fit(); ask(); });
    ask();
  })();

  /* ---------- Buttons: the coral spreads from where the pointer comes in ---------- */
  // (css/styles.css, «Buttons»; leaving, it shrinks back to where it left.)
  var spot = function (e) {
    var b = e.target.closest && e.target.closest(".btn");
    if (!b || b.contains(e.relatedTarget)) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty("--x", (e.clientX - r.left).toFixed(0) + "px");
    b.style.setProperty("--y", (e.clientY - r.top).toFixed(0) + "px");
  };
  document.addEventListener("pointerover", spot);
  document.addEventListener("pointerout", spot);

  /* ---------- Smooth scroll (after two26.studio; site plan, ribbon pass) ---------- */
  // Lenis (assets/vendor, MIT) eases the wheel and the trackpad so one
  // section glides into the next; touch keeps its own native feel. It steps
  // aside inside the questionnaire, the menu and the opening, and with
  // reduced motion it is not started at all. Scroll position, sticky stages
  // and every scroll listener stay native.
  var lenis = null;
  if (!reduce && window.Lenis && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    lenis = new window.Lenis({ lerp: .09, wheelMultiplier: .9, prevent: function (node) { return !!(node && node.closest && node.closest("dialog, .site-menu, .opening")); } });
    window.siteLenis = lenis;
    var lenisRaf = function (t) { lenis.raf(t); requestAnimationFrame(lenisRaf); };
    requestAnimationFrame(lenisRaf);
    if (window.rlOpening) { lenis.stop(); window.rlOpening.then(function () { lenis.start(); }); }
    // In-page links (the route map, «Da qui comincia la soluzione») glide too.
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute("data-open-quiz")) return;
      var id = a.getAttribute("href"), target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      // (Below the header, or where the section itself asks: with more air,
      // or, below zero, that far into it.)
      var under = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72, air = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      lenis.scrollTo(target, { offset: air < 0 ? -air : -Math.max(under, air), duration: 1.4 });
    });
    // Modal dialogs keep the page still behind them.
    var hold = function () {
      if (document.querySelector("dialog[open]") || document.documentElement.classList.contains("is-menu-open")) lenis.stop(); else lenis.start();
    };
    new MutationObserver(hold).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(hold).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  }

  /* ---------- Page transitions (the loader's way out, between pages) ---------- */
  // Leaving for another page of the site, the loader's huge ribbon sweeps in
  // (coral, then plum on top) until the screen is covered, then the next
  // page loads. That page starts covered (html.is-covering, set in its
  // <head>) and the way in plays back: the plum draws back up the curve,
  // then the coral, and the page is there.
  // window.rlOpening holds the hero's ribbon until then.
  var wipe = (function () {
    if (reduce || !document.body.animate) return null;
    // (Paolo, 2026-12-07: heavy and laggy on phones.) On touch screens and
    // narrow windows the two ribbons are plain rounded bands moved with
    // transforms, which the graphics chip does by itself: the same colours,
    // direction and timing, without repainting a huge stroke every frame.
    if (window.matchMedia && window.matchMedia("(pointer: coarse), (max-width: 760px)").matches) return liteWipe();
    var NS = "http://www.w3.org/2000/svg", D = "M2700 -900C1900 -500 1250 120 820 480C420 820 -200 1380 -1100 1900";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "page-wipe"); svg.setAttribute("viewBox", "0 0 1500 1100");
    svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    var mk = function (tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(n); return n;
    };
    // The way in: two ribbons, coral then plum on top, travel the curve.
    var paths = ["page-wipe__a", "page-wipe__b"].map(function (c) { return mk("path", { d: D, "class": c }); });
    document.body.appendChild(svg);
    var L = paths[0].getTotalLength();
    paths.forEach(function (p) { p.style.strokeDasharray = L + " " + (L * 3); p.style.strokeDashoffset = L; });
    // In: the loader's sweep up to the instant the plum covers the screen
    // (900ms curve, plum 90ms behind, cut at its eased half), then hold.
    var DUR = 900, LAG = 90, BZ = [.45, 0, .3, 1], EASE = "cubic-bezier(" + BZ.join(", ") + ")";
    var bz = function (a, b, s) { return 3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s; };
    var lo = 0, hi = 1;
    for (var it = 0; it < 40; it++) { var mid = (lo + hi) / 2; if (bz(BZ[1], BZ[3], mid) < .5) lo = mid; else hi = mid; }
    var CUT = bz(BZ[0], BZ[2], lo) * DUR + LAG;
    // Where each ribbon stands at the cut (coral ahead, plum on top).
    var at = function (t) {
      var x = Math.min(1, Math.max(0, t / DUR)), l = 0, h = 1;
      for (var i = 0; i < 40; i++) { var m = (l + h) / 2; if (bz(BZ[0], BZ[2], m) < x) l = m; else h = m; }
      return L - 2 * L * bz(BZ[1], BZ[3], l);
    };
    var HELD = paths.map(function (p, k) { return at(CUT - k * LAG); });
    // Out, the way in played back: the plum draws back up the curve the way
    // it came, its round head first, and the coral shows; then the coral
    // follows it and the page is there. No masks: two strokes, as cheap as
    // the way in.
    var OUT = 1000, OUT_LAG = 170, OUT_EASE = "cubic-bezier(.5, 0, .2, 1)";
    var anims = [];
    var stop = function () { anims.forEach(function (a) { a.cancel(); }); anims = []; };
    var cover = function () {
      svg.classList.add("is-on"); stop();
      anims = paths.map(function (p, k) { return p.animate([{ strokeDashoffset: L }, { strokeDashoffset: -L }], { duration: DUR, delay: k * LAG, easing: EASE, fill: "both" }); });
      return new Promise(function (r) { setTimeout(function () { anims.forEach(function (a) { a.pause(); a.currentTime = CUT; }); r(); }, CUT); });
    };
    var reveal = function () {
      svg.classList.add("is-on"); stop();
      anims = paths.map(function (p, k) {
        return p.animate([{ strokeDashoffset: HELD[k] }, { strokeDashoffset: L }], { duration: OUT, delay: (1 - k) * OUT_LAG, easing: OUT_EASE, fill: "both" });
      });
      return new Promise(function (r) { setTimeout(r, OUT + OUT_LAG + 20); });
    };
    // Hold the cover until the new page has done its first heavy work, so
    // the way out is never played while the screen cannot draw it.
    var settled = function () {
      return new Promise(function (r) {
        var go = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(r, 60); }); }); };
        if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
        setTimeout(r, 2500);
      });
    };
    var off = function () { svg.classList.remove("is-on"); stop(); };
    // Show the held cover at once (a page that arrives covered).
    var hold = function () { svg.classList.add("is-on"); stop(); paths.forEach(function (p, k) { p.style.strokeDashoffset = HELD[k]; }); };
    return { cover: cover, reveal: reveal, off: off, hold: hold, settled: settled };
  })();
  function liteWipe() {
    var box = document.createElement("div");
    box.className = "page-wipe page-wipe--lite"; box.setAttribute("aria-hidden", "true");
    var bands = ["page-wipe__a", "page-wipe__b"].map(function (c) { var b = document.createElement("i"); b.className = c; box.appendChild(b); return b; });
    document.body.appendChild(box);
    // Along the curve's direction (from the top right to the bottom left).
    var ANG = 143.6, R = 1, Lb = 1, x0 = 0, xc = 0;
    var size = function () {
      var w = window.innerWidth, h = window.innerHeight;
      R = Math.sqrt(w * w + h * h) / 2; Lb = 4 * R;
      x0 = -R - Lb - 40; xc = -2 * R;
      bands.forEach(function (b) { b.style.width = Lb + "px"; b.style.height = (2.3 * R) + "px"; b.style.borderRadius = (1.15 * R) + "px"; b.style.marginTop = (-1.15 * R) + "px"; });
    };
    var tf = function (x) { return "rotate(" + ANG + "deg) translate3d(" + x.toFixed(1) + "px,0,0)"; };
    size();
    window.addEventListener("resize", size);
    var DUR = 760, LAG = 90, OUT = 820, OUT_LAG = 150, anims = [];
    var stop = function () { anims.forEach(function (a) { a.cancel(); }); anims = []; };
    var place = function (x) { bands.forEach(function (b) { b.style.transform = tf(x); }); };
    place(x0);
    var cover = function () {
      box.classList.add("is-on"); stop(); size();
      anims = bands.map(function (b, k) { return b.animate([{ transform: tf(x0) }, { transform: tf(xc) }], { duration: DUR, delay: k * LAG, easing: "cubic-bezier(.45, 0, .25, 1)", fill: "both" }); });
      return new Promise(function (r) { setTimeout(r, DUR + LAG); });
    };
    var reveal = function () {
      box.classList.add("is-on"); stop(); size();
      anims = bands.map(function (b, k) { return b.animate([{ transform: tf(xc) }, { transform: tf(x0) }], { duration: OUT, delay: (1 - k) * OUT_LAG, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "both" }); });
      return new Promise(function (r) { setTimeout(r, OUT + OUT_LAG + 20); });
    };
    var settled = function () {
      return new Promise(function (r) {
        var go = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(r, 60); }); }); };
        if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
        setTimeout(r, 2500);
      });
    };
    var off = function () { box.classList.remove("is-on"); stop(); place(x0); };
    var hold = function () { box.classList.add("is-on"); stop(); size(); place(xc); };
    return { cover: cover, reveal: reveal, off: off, hold: hold, settled: settled };
  }
  if (wipe) {
    // Arriving covered: sweep the cover away.
    var docEl = document.documentElement;
    if (docEl.classList.contains("is-covering")) {
      wipe.hold();
      wipe.settled().then(function () {
        var revealed = wipe.reveal();
        docEl.classList.remove("is-covering");
        setTimeout(function () { if (window.rlOpened) window.rlOpened(); }, 260);
        revealed.then(wipe.off, wipe.off);
      });
    }
    // Leaving: cover, then go.
    var leaving = false;
    document.addEventListener("click", function (e) {
      if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target || a.hasAttribute("download") || a.hasAttribute("data-open-quiz") || a.hasAttribute("data-to-top")) return;
      var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (!/^(https?|file):$/.test(u.protocol) || u.origin !== location.origin) return;
      var norm = function (s) { return s.replace(/index\.html$/, ""); };
      if (norm(u.pathname) === norm(location.pathname) && u.search === location.search) return; // the same page: its own anchors
      e.preventDefault(); e.stopPropagation(); leaving = true;
      try { sessionStorage.setItem("rl-cover", "1"); } catch (err) {}
      var go = function () { location.href = u.href; };
      wipe.cover().then(go, go);
      setTimeout(go, 1200);
    }, true);
    // Back to a page kept in memory: no cover left over.
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      leaving = false; wipe.off(); docEl.classList.remove("is-covering");
      try { sessionStorage.removeItem("rl-cover"); } catch (err) {}
    });
  }

  /* ---------- The menu (every page, every screen) ---------- */
  // It spreads from the Menu button as a circle and closes back into it
  // (css/styles.css, «The menu»). Focus stays inside while it is open;
  // Escape or the button closes it. A link to another page leaves it open
  // under the page transition; a link on this page closes it first.
  var menuBtn = document.querySelector(".menu-btn"), menu = document.getElementById("site-menu");
  if (menuBtn && menu) {
    var here = location.pathname.replace(/index\.html$/, "");
    var label = menuBtn.querySelector(".menu-btn__label");
    var menuItems = menu.querySelectorAll(".site-menu__main li, .site-menu__side > *");
    [].forEach.call(menuItems, function (el, i) { el.style.setProperty("--i", i); el.style.setProperty("--r", menuItems.length - 1 - i); });
    [].forEach.call(menu.querySelectorAll("a[href]"), function (a) {
      if (a.hostname === location.hostname && !a.hash && a.pathname.replace(/index\.html$/, "") === here) a.setAttribute("aria-current", "page");
    });
    var closing = 0, lit = 0;
    // Phones get the curtain rather than the circle (css: «The menu»), and
    // the header's words turn light / dark on its timing.
    var phoneMq = window.matchMedia("(max-width: 759.98px)");
    var phone = function () { return phoneMq.matches; };
    var setMenu = function (open, quiet) {
      clearTimeout(closing);
      var r = menuBtn.getBoundingClientRect();
      menu.style.setProperty("--mx", (r.left + r.width / 2).toFixed(0) + "px");
      menu.style.setProperty("--my", (r.top + r.height / 2).toFixed(0) + "px");
      // The header's ground opens with the same circle (css: .site-header::before),
      // so nothing behind the header shows through while the menu spreads.
      // Set on the header, not the root: a custom property on the root is
      // inherited by every element on the page and restyles all of them.
      var hb = hdr.getBoundingClientRect();
      hdr.style.setProperty("--menu-x", (r.left + r.width / 2 - hb.left).toFixed(0) + "px");
      hdr.style.setProperty("--menu-y", (r.top + r.height / 2 - hb.top).toFixed(0) + "px");
      hdr.style.setProperty("--menu-R", (1.5 * Math.hypot(window.innerWidth, window.innerHeight) / Math.SQRT2).toFixed(0) + "px");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (label) label.textContent = open ? "Chiudi" : "Menu";
      if (open) {
        menu.classList.remove("is-closing"); menu.hidden = false;
        void menu.offsetWidth; menu.classList.add("is-opening");
        hdr.classList.remove("is-menu-closing"); hdr.classList.add("is-menu-opening"); docEl2.classList.add("is-menu-open");
        lit = setTimeout(function () { hdr.classList.add("is-menu-lit"); }, reduce ? 0 : phone() ? 110 : 400);
        var first = menu.querySelector(".site-menu__main a"); if (first) first.focus({ preventScroll: true });
      } else {
        // The opening played backwards: the same circle and curve, shrinking
        // from the bottom left back into the button, and the header turns
        // dark at the mirrored moment (300ms before the end).
        menu.classList.remove("is-opening"); hdr.classList.remove("is-menu-opening"); clearTimeout(lit);
        var done = function () { clearTimeout(lit); hdr.classList.remove("is-menu-lit", "is-menu-closing"); menu.hidden = true; menu.classList.remove("is-closing"); docEl2.classList.remove("is-menu-open"); window.dispatchEvent(new CustomEvent("rl:menu", { detail: false })); };
        if (quiet || reduce) { done(); } else {
          menu.classList.add("is-closing"); hdr.classList.add("is-menu-closing");
          lit = setTimeout(function () { hdr.classList.remove("is-menu-lit"); }, phone() ? 520 : 400);
          closing = setTimeout(done, 720);
        }
        if (!quiet) menuBtn.focus({ preventScroll: true });
      }
    };
    var docEl2 = document.documentElement, hdr = document.querySelector(".site-header");
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    menu.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]"); if (!a) return;
      var u = a.pathname.replace(/index\.html$/, "");
      // Another page of the site: the transition covers the open menu.
      if (a.hostname === location.hostname && u !== here && !a.target) return;
      setMenu(false, true);
    });
    document.addEventListener("keydown", function (e) {
      if (menuBtn.getAttribute("aria-expanded") !== "true") return;
      if (e.key === "Escape") { setMenu(false); return; }
      if (e.key !== "Tab") return;
      var f = [menuBtn].concat([].slice.call(menu.querySelectorAll("a[href]")));
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted && !menu.hidden) setMenu(false, true); });
  }

  /* ---------- From another page to the questionnaire ---------- */
  // The inner pages' «Parliamone» lead to /#questionario: open it here.
  if (location.hash === "#questionario") {
    window.addEventListener("load", function () {
      var opener = document.querySelector("[data-open-quiz]");
      setTimeout(function () { if (opener) opener.click(); }, window.rlOpening ? 1200 : 300);
    });
  }

  /* ---------- The opening ---------- */
  // <html>.is-opening is set in the <head> (once per visit, not with reduced
  // motion). On the cream, the ribbon writes the R as the page loads (a
  // counter keeps the number) and the name rises. Then the R unfurls: its
  // stem runs off the screen, its bowl and its knot open into the hero's two
  // bends, and it IS the hero's ribbon, with the headline coming up inside it
  // (Paolo, 2026-12-23: the opening already tells the story, and nobody waits
  // for it). window.rlOpening holds the page's own entrances until then.
  var opening = document.querySelector(".opening"), root = document.documentElement;
  if (opening && root.classList.contains("is-opening")) {
    // The name rises letter by letter (its label stays one piece).
    var nameEl = opening.querySelector(".opening__name"), c = 0;
    if (nameEl && nameEl.firstChild && nameEl.firstChild.nodeType === 3) {
      var txt = nameEl.firstChild.nodeValue, frag = document.createDocumentFragment();
      txt.split("").forEach(function (ch) {
        if (ch === " ") { frag.appendChild(document.createTextNode(" ")); return; }
        var sp = document.createElement("span"); sp.className = "opening__ch"; sp.textContent = ch;
        sp.style.setProperty("--c", c++); frag.appendChild(sp);
      });
      nameEl.replaceChild(frag, nameEl.firstChild);
    }
    if (nameEl) nameEl.classList.add("is-split");
    var pathEl = opening.querySelector(".opening__mark path"), countEl = opening.querySelector(".opening__count b");
    var opened = function () { if (window.rlOpened) window.rlOpened(); };
    var done = false, finish = function () {
      if (done) return; done = true;
      // (The <head>'s safety net got here first: nothing left to open.)
      if (!root.classList.contains("is-opening")) { opened(); return; }
      var hero = window.heroRibbon, way = hero && hero.path && hero.path();
      if (way && way.seen > .35 && unfurl(hero, way)) return;
      // The hero is not on the screen (a link to a section, a tablet whose
      // ribbon sits further down): a plain, short fade.
      root.classList.add("is-fading"); root.classList.remove("is-opening", "is-set");
      opened();
      setTimeout(function () { root.classList.remove("is-fading"); }, 420);
    };

    // Riccardo as the hero shows him (js/04-ribbon.js, heroDecor: his
    // shoulders fade into the cream, and his foot where the band passes in
    // front), painted once at the size he has there. `im` is his photo, below.
    var dprOf = function () { return Math.min(window.devicePixelRatio || 1, 2); };
    var cut = null, portraitAt = function (p) {
      if (!p || !im.complete || !im.naturalWidth) return null;
      var d = dprOf(), w = Math.round(p.w * d), h = Math.round(p.h * d);
      if (cut && cut.width === w && cut.height === h) return cut;
      cut = document.createElement("canvas"); cut.width = w; cut.height = h;
      var c = cut.getContext("2d"), k = Math.min(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
      c.drawImage(im, (w - iw) / 2, h - ih, iw, ih);
      c.globalCompositeOperation = "destination-out";
      [[.14, 0, 0, 0, 0, 0, .14, 1], [.86, 0, 1, 0, .86, 0, .14, 1], [0, .64, 0, 1, 0, .64, 1, .36]].slice(0, p.over ? 2 : 3).forEach(function (e) {
        var g = c.createLinearGradient(e[0] * w, e[1] * h, e[2] * w, e[3] * h);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.55, "rgba(0,0,0,.4)"); g.addColorStop(1, "#000");
        c.fillStyle = g; c.fillRect(e[4] * w, e[5] * h, e[6] * w, e[7] * h);
      });
      return cut;
    };

    // The R, sample by sample, turned into the hero's stretch of ribbon. Both
    // are described around their own centre and size; the size grows evenly
    // to the eye (by ratio) while one shape turns into the other. Drawn on a
    // canvas under the header, then handed over to the real ribbon, which by
    // then stands in exactly the same place.
    var unfurl = function (hero, way) {
      var canvas = document.createElement("canvas"), ctx = canvas.getContext && canvas.getContext("2d");
      var m = pathEl && pathEl.getScreenCTM && pathEl.getScreenCTM();
      if (!ctx || !m) return false;
      var N = window.innerWidth < 760 ? 240 : 380, MORPH = 950, HAND = 180, W = window.innerWidth, H = window.innerHeight;
      var mix = function (a, b, t) { return a + (b - a) * t; };
      var lerp3 = function (a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
      // The logo's gradient (#brand-ribbon) at a point of its own space.
      var ink = function (x, y) {
        var t = Math.max(0, Math.min(1, ((x - 14) * 42 + (y - 54) * -4) / (42 * 42 + 16)));
        return t < .55 ? lerp3([81, 57, 79], [141, 90, 104], t / .55) : lerp3([141, 90, 104], [232, 124, 97], (t - .55) / .45);
      };
      // Its outline, as 401 evenly spaced points. (Worked out from the curves:
      // getPointAtLength took over half a second of a slow phone, at 100.)
      var logo = [], bowl = 0, knot = 0, i, j, sw = 8.5 * m.a;
      var c = pathEl.getAttribute("d").match(/-?[\d.]+/g).map(Number), fine = [[c[0], c[1], 0]];
      for (i = 0; i + 7 < c.length; i += 6) for (j = 1; j <= 60; j++) {
        var v = j / 60, r = 1 - v, o = fine[fine.length - 1], at = function (k) { return r * r * r * c[i + k] + 3 * r * r * v * c[i + 2 + k] + 3 * r * v * v * c[i + 4 + k] + v * v * v * c[i + 6 + k]; };
        var fx = at(0), fy = at(1); fine.push([fx, fy, o[2] + Math.hypot(fx - o[0], fy - o[1])]);
      }
      for (i = 0, j = 1; i <= 400; i++) {
        var d = fine[fine.length - 1][2] * i / 400;
        while (j < fine.length - 1 && fine[j][2] < d) j++;
        var p0 = fine[j - 1], p1 = fine[j], f = (d - p0[2]) / (p1[2] - p0[2]);
        logo.push([mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)]);
        if (i < 240 && logo[i][0] > logo[bowl][0]) bowl = i;
      }
      for (knot = bowl, i = bowl; i <= 400; i++) if (logo[i][0] < logo[knot][0]) knot = i;
      // The R from `from` (0 its foot, 1 its tip) to the end, in N samples.
      var foot = way.bowl ? 0 : bowl / 400, A = [];
      var along = function (i, from) { return from + (1 - from) * i / (N - 1); };
      var letter = function (from) {
        var S = [];
        for (var i = 0; i < N; i++) {
          var v = along(i, from) * 400, v0 = Math.min(399, Math.floor(v)), x = mix(logo[v0][0], logo[v0 + 1][0], v - v0), y = mix(logo[v0][1], logo[v0 + 1][1], v - v0);
          S.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, sw, ink(x, y)]);
        }
        return S;
      };
      // Where along the hero each of those samples goes: bowl to bend, knot
      // to bend, end to end. The phone's hero starts at the bend itself: the
      // R's stem slips up and round the bowl into it as it opens (`foot`).
      var aim = function (u) {
        var a = bowl / 400, b = knot / 400;
        return u < a ? way.bowl * u / a : u < b ? mix(way.bowl, way.knot, (u - a) / (b - a)) : mix(way.knot, way.pts.length - 1, (u - b) / (1 - b));
      };
      var target = function (way, from, bend) {
        // (Its last stretch turns down towards the next section: while the tip
        // is on the screen it runs straight on instead of hooking.)
        var P = way.pts, B = [], z = Math.round(P.length * .86), q = P[z], o = P[z - 12];
        for (var i = 0; i < N; i++) {
          var k = aim(along(i, from)), k0 = Math.floor(k), k1 = Math.min(P.length - 1, k0 + 1), f = k - k0;
          B.push([mix(P[k0][0], P[k1][0], f), mix(P[k0][1], P[k1][1], f), mix(P[k0][2], P[k1][2], f), P[k0][3]]);
          if (k > z && bend < 1) {
            var b = B[i], d = (k - z) / 12;
            b[0] = mix(q[0] + (q[0] - o[0]) * d, b[0], bend); b[1] = mix(q[1] + (q[1] - o[1]) * d, b[1], bend);
          }
        }
        return B;
      };
      var frameOf = function (S) {
        var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        S.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
        return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.max(x1 - x0, y1 - y0) };
      };
      A = letter(0);
      var fa = frameOf(A);
      // Quick off the mark, soft on arrival: cubic-bezier(.28, 0, .1, 1).
      var ease = function (x) {
        var lo = 0, hi = 1, q = .5, j;
        for (j = 0; j < 24; j++) { q = (lo + hi) / 2; if (3 * .28 * q * (1 - q) * (1 - q) + 3 * .1 * q * q * (1 - q) + q * q * q < x) lo = q; else hi = q; }
        return x <= 0 ? 0 : x >= 1 ? 1 : 3 * q * q * (1 - q) + q * q * q;
      };
      var dpr = dprOf();
      canvas.className = "opening__ribbon"; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.lineCap = "round";
      var draw = function (t) {
        // (Asked again every frame: the page may scroll meanwhile.)
        var now = hero.path(); if (now) way = now;
        var g = ease(t), from = foot * Math.min(1, g / .45);
        if (foot) A = letter(from);
        var B = target(way, from, Math.pow(g, 6)), fb = frameOf(way.pts), s = fa.s * Math.pow(fb.s / fa.s, g);
        var far = (s - fa.s) / (fb.s - fa.s), cx = mix(fa.x, fb.x, far), cy = mix(fa.y, fb.y, far), tint = g * g;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        var px, py, Q = [], i;
        for (i = 0; i < N; i++) {
          var a = A[i], b = B[i];
          Q.push([cx + s * mix((a[0] - fa.x) / fa.s, (b[0] - fb.x) / fb.s, g), cy + s * mix((a[1] - fa.y) / fa.s, (b[1] - fb.y) / fb.s, g), s * mix(a[2] / fa.s, b[2] / fb.s, g)]);
        }
        var P = way.portrait, man = portraitAt(P);
        if (man && !P.over) uncover(man, P, Q, g);
        for (i = 0; i < N; i++) {
          var x = Q[i][0], y = Q[i][1], w = Q[i][2], col = lerp3(A[i][3], B[i][3], tint);
          if (i && !(Math.max(x, px) + w < 0 || Math.min(x, px) - w > W || Math.max(y, py) + w < 0 || Math.min(y, py) - w > H)) {
            ctx.strokeStyle = "rgb(" + Math.round(col[0]) + "," + Math.round(col[1]) + "," + Math.round(col[2]) + ")";
            ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
          }
          px = x; py = y;
        }
        if (man && P.over) rise(man, P, Q, from, t, function (x, y) { return [cx + s * (x - fb.x) / fb.s, cy + s * (y - fb.y) / fb.s]; }, s / fb.s);
      };
      // Riccardo's way in is the ribbon's own movement. Wide screens: he
      // stands behind it, and is seen only inside its loop, so the band
      // uncovers him as it sweeps open: up past his head, down across his
      // chest. The loop's open side, between its two ends, is a soft edge.
      var uncover = function (man, P, Q, g) {
        var end = Math.round(knot / 400 * (N - 1)), a = Q[0], b = Q[end], x = P.x + (1 - g) * 70, y = P.y;
        var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, out = 110 * Math.max(0, (g - .9) / .1), soft = 60 + 40 * g;
        if (nx < 0) { nx = -nx; ny = -ny; }
        ctx.save(); ctx.beginPath();
        for (var i = 0; i <= end; i++) ctx.lineTo(Q[i][0], Q[i][1]);
        // (By the time the edge moves out past the ends he is all inside.)
        ctx.lineTo(b[0] - out * 2, b[1]); ctx.lineTo(a[0] - out * 2, a[1]); ctx.closePath(); ctx.clip();
        ctx.drawImage(man, x, y, P.w, P.h);
        var mx = (a[0] + b[0]) / 2 - nx * out, my = (a[1] + b[1]) / 2 - ny * out;
        var e = ctx.createLinearGradient(mx, my, mx + nx * soft, my + ny * soft);
        e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(1, "#000");
        ctx.beginPath(); ctx.rect(x - 2, y - 2, P.w + 4, P.h + 4); ctx.clip();
        ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = e; ctx.fillRect(x - 2, y - 2, P.w + 4, P.h + 4);
        ctx.restore();
      };
      // Phones: the band runs behind his head and across his chest. He rises
      // out of it as it opens, from behind the stretch in front.
      var rise = function (man, P, Q, from, t, at, k) {
        var e = Math.max(0, (t - .3) / .7); if (!e) return;
        e = 1 - Math.pow(1 - e, 3);
        // (One side of the band all the way, the upper one where it ends: as
        // in heroDecor, so his shoulder is never cut flat where it turns.)
        var edge = [], side = 0, i;
        for (i = N - 1; i > 0; i--) {
          var on = aim(along(i, from)); if (on < P.from || on > P.to) continue;
          var dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1], l = Math.hypot(dx, dy) || 1, r = Q[i][2] / 2;
          if (!side) side = dx > 0 ? -1 : 1;
          edge.unshift([Q[i][0] - dy / l * r * side, Q[i][1] + dx / l * r * side]);
        }
        if (edge.length < 2) return;
        var a = edge[0], b = edge[edge.length - 1], o = at(P.x, P.y);
        ctx.save(); ctx.beginPath();
        edge.forEach(function (q) { ctx.lineTo(q[0], q[1]); });
        ctx.lineTo(b[0] + 400, b[1]); ctx.lineTo(b[0] + 400, -300); ctx.lineTo(a[0] - 400, -300); ctx.lineTo(a[0] - 400, a[1]); ctx.closePath(); ctx.clip();
        ctx.drawImage(man, o[0], o[1] + (1 - e) * P.h * k * .8, P.w * k, P.h * k);
        ctx.restore();
      };
      hero.hold();
      opening.appendChild(canvas); draw(0);
      opening.classList.add("is-leaving");
      root.classList.add("is-unfurling"); root.classList.remove("is-opening", "is-set");
      var t0 = 0, called = false, step = function (now) {
        if (!t0) t0 = now;
        var t = Math.min(1, (now - t0) / MORPH);
        draw(t);
        if (t > .4 && !called) { called = true; opened(); }
        if (t < 1) { requestAnimationFrame(step); return; }
        hero.land();
        root.classList.add("is-landed");
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          canvas.style.transition = "opacity " + HAND + "ms ease"; canvas.style.opacity = 0;
          setTimeout(function () { root.classList.remove("is-unfurling", "is-landed"); canvas.remove(); }, HAND + 40);
        }); });
      };
      requestAnimationFrame(function () { requestAnimationFrame(step); });
      return true;
    };

    // The preloader: what the first screen needs (the fonts and the hero
    // portrait) counts towards 100. The number runs at one even pace, 700ms
    // from 0 to 100 at the fastest, and waits only for what is really still
    // missing; at 100 it leaves at once. It gives up waiting after 3s, so a
    // slow line never keeps anyone out. (It was 1.6s, plus a slow last
    // stretch, plus a pause at 100, plus every image on the page.)
    var got = 0, want = 0;
    var track = function (pr) { want++; pr.then(function () { got++; }, function () { got++; }); };
    if (document.fonts && document.fonts.load) ["400 1em 'Fraunces Soft'", "italic 400 1em 'Fraunces Soft'", "400 1em Figtree", "400 1em 'Instrument Serif'"].forEach(function (f) { track(document.fonts.load(f)); });
    var heroSrc = "assets/img/hero-portrait-01.webp", im = new Image();
    track(new Promise(function (r) { im.onload = im.onerror = r; im.src = heroSrc; if (im.complete) r(); }));
    // The page's own first paint counts too: it happens behind the cream, once
    // the rest is in, so that nothing is left to do at 100.
    var set = 0, SET = .82;
    var t0 = performance.now(), last = 0, shown = 0, MIN = 700, CAP = 3000;
    var tick = function (now) {
      if (done) return;
      var real = !want || now - t0 > CAP ? 1 : got / want;
      if (shown >= SET && set < 3 && !set++) {
        root.classList.add("is-set");
        var way = window.heroRibbon && window.heroRibbon.path && window.heroRibbon.path();
        if (way) portraitAt(way.portrait);
      }
      if (set < 3) real = Math.min(real, SET + set * .04);
      shown = Math.min(Math.max(shown, real), shown + Math.min(50, last ? now - last : 0) / MIN); last = now;
      if (shown > .999) shown = 1;
      var e = 1 - Math.pow(1 - shown, 1.6);
      opening.style.setProperty("--p", e.toFixed(4));
      if (pathEl) { pathEl.style.strokeDashoffset = (1 - e).toFixed(4); pathEl.style.opacity = e > .003 ? 1 : 0; }
      if (countEl) countEl.textContent = Math.round(shown * 100);
      if (shown < 1) requestAnimationFrame(tick); else finish();
    };
    requestAnimationFrame(tick);
    opening.addEventListener("click", finish);
  }

  /* ---------- The footer: the name rises letter by letter; «Torna su» ---------- */
  var fname = document.querySelector(".site-footer__name"), fword = fname && fname.parentNode;
  if (fname && !reduce && io) {
    var k = 0;
    (function split(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { split(n); return; }
        if (n.nodeType !== 3) return;
        var f = document.createDocumentFragment();
        n.nodeValue.split("").forEach(function (ch) {
          if (ch === " ") { f.appendChild(document.createTextNode(" ")); return; }
          var s = document.createElement("span"); s.className = "site-footer__ch"; s.textContent = ch;
          s.style.setProperty("--c", k++); f.appendChild(s);
        });
        node.replaceChild(f, n);
      });
    })(fname);
    fword.classList.add("has-word");
    // (Started from the scroll, in «The page lifts off the footer», where it
    // waits under the page: it rises once the page has uncovered it.)
  }
  [].forEach.call(document.querySelectorAll("[data-to-top]"), function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* ---------- Domande: the chat comes in message by message ---------- */
  [].forEach.call(document.querySelectorAll(".chat"), function (chat) {
    if (reduce || !io) return;
    chat.classList.add("has-chat");
    onceIn([].slice.call(chat.children), .6, function (li) { li.classList.add("is-in"); });
  });

  function splitLines(h) {
    if (!h.hasAttribute("data-lines-src")) h.setAttribute("data-lines-src", h.innerHTML);
    else h.innerHTML = h.getAttribute("data-lines-src");
    if (!h.getBoundingClientRect().width) return false;
    // 1. every word in its own span, remembering whether it sat in an <em>
    var words = [];
    (function walk(node, em) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span");
            w.textContent = part; w.em = em;
            words.push(w); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n, em || n.tagName === "EM");
      });
    })(h, false);
    // 2. group them by the line the browser put them on
    var lines = [], lastTop = null;
    words.forEach(function (w) {
      var t = Math.round(w.getBoundingClientRect().top);
      if (lastTop === null || Math.abs(t - lastTop) > 4) { lines.push([]); lastTop = t; }
      lines[lines.length - 1].push(w);
    });
    // 3. rebuild: one masked line each, the words (and their em) inside
    h.innerHTML = "";
    lines.forEach(function (ws, i) {
      var ln = document.createElement("span"), inner = document.createElement("span"), em = null;
      ln.className = "ln"; inner.className = "ln__in"; inner.style.setProperty("--i", i);
      ws.forEach(function (w, j) {
        // The space goes before the word, outside a new <em> and inside a
        // running one, so «fermo all'apparenza» keeps its space.
        if (j) (w.em && em ? em : inner).appendChild(document.createTextNode(" "));
        if (w.em) { if (!em) { em = document.createElement("em"); inner.appendChild(em); } }
        else em = null;
        (w.em ? em : inner).appendChild(document.createTextNode(w.textContent));
      });
      ln.appendChild(inner); h.appendChild(ln);
    });
    h.classList.add("has-lines");
    return true;
  }
  /* ---------- Sections reveal as one (Paolo, 2026-12-08) ---------- */
  // One vocabulary everywhere, the big hero's played on scroll: the label
  // wipes open, the title rises line by line out of a mask, the copy lifts
  // out of a soft blur, the button wipes open and its arrow slides in last.
  // Whatever arrives in the same frame plays as one cascade, in page order.
  // Never a transform on anything the ribbons measure: titles move only
  // their inner lines and buttons only clip (css/styles.css, «Sections
  // reveal as one»). Left to their own choreography: the heroes (played on
  // load), the drawn stage, «Ti riconosci?», the stories, the four steps,
  // the sticky rules and cards, the chat and the dialogs.
  var KEEP = ".pg-hero, .stage, .ache, .tales, .start__steps, .rule, .stack__card, .chat, .cross, .ending, dialog, .site-menu";
  // (On a repeat visit the hero is there finished, js/04-ribbon.js: what
  // stands on its first screen does not play again either.)
  var approach = document.querySelector(".approach");
  var there = approach && !document.documentElement.classList.contains("is-opening") && approach.getBoundingClientRect().top + window.scrollY < window.innerHeight;
  function own(n) { var k = n.closest(KEEP); return !k || (!there && n.closest(".approach") && k.matches(".stage")); }
  function all(sel) { return [].slice.call(document.querySelectorAll(sel)).filter(own); }
  // Titles: only text and <em> (a split keeps nothing else: no links).
  // (Plus the titles that always rose this way, wherever they sit.)
  var heads = all("main h2:not(.sr-only), [data-lines]").filter(function (h) {
    return ![].some.call(h.querySelectorAll("*"), function (c) { return !/^(EM|BR)$/.test(c.tagName); });
  });
  [].forEach.call(document.querySelectorAll("#proof-title, #solution-title, #service-title, #process-title, #faq-title, #final-title, .voices__heading"), function (h) {
    if (heads.indexOf(h) < 0) heads.push(h);
  });
  var labels = all("main .eyebrow"), buttons = all("main .btn");
  var copy = all(
    "main .lead, .approach__lead, main .pg__p, .pg__quote, .pg__more, .final__small, .start__note, " +
    ".pg-cards > li, .pg-cols__col, .pg-story").concat([].slice.call(document.querySelectorAll(".pg-sec--cross .cross")));
  if (!reduce && io) {
    document.documentElement.classList.add("has-rv");
    labels.forEach(function (n) { n.classList.add("rv-label"); });
    buttons.forEach(function (n) { n.classList.add("rv-btn"); });
    copy.forEach(function (n) {
      n.classList.add("rv-up");
      n.addEventListener("transitionend", function done(e) {
        if (e.target !== n || e.propertyName !== "opacity") return;
        n.classList.add("rv-done"); n.removeEventListener("transitionend", done);
      });
    });
    var arrive = new IntersectionObserver(function (entries) {
      var now = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      now.sort(function (x, y) { return x.compareDocumentPosition(y) & 4 ? -1 : 1; });
      now.forEach(function (n, k) {
        arrive.unobserve(n);
        n.style.setProperty("--rv-d", Math.min(k * .11, .66).toFixed(2) + "s");
        n.classList.add("is-in");
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    labels.concat(buttons, copy).forEach(function (n) { arrive.observe(n); });
    var ready = function () {
      heads.forEach(splitLines);
      heads.forEach(function (h) { arrive.observe(h); });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ready); else window.addEventListener("load", ready);
    var lw = window.innerWidth;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lw) return;
      lw = window.innerWidth;
      heads.forEach(function (h) { if (h.classList.contains("has-lines")) splitLines(h); });
    });
  }
  /* ---------- Pictures ---------- */
  var pics = [];
  [].forEach.call(document.querySelectorAll(".tale__shot img"), function (im) { im.classList.add("pic", "pic--side"); pics.push(im); });
  [].forEach.call(document.querySelectorAll(".final__photo, .hero__portrait-mobile, [data-pic=up]"), function (im) { im.classList.add("pic", "pic--up"); pics.push(im); });
  [].forEach.call(document.querySelectorAll("[data-pic]:not([data-pic=up])"), function (im) { im.classList.add("pic", "pic--side"); pics.push(im); });
  if (!reduce && pics.length) {
    document.documentElement.classList.add("has-pics");
    // Watch each picture's frame, not the picture: a picture clipped to
    // nothing never counts as visible, so it would never be revealed.
    onceIn(pics.map(function (im) { im.parentElement.revealPic = im; return im.parentElement; }), .12, function (box) { box.revealPic.classList.add("is-in"); });
  }

  /* ---------- The route map ---------- */
  // Where a chapter begins, its number and name, and where its link lands when
  // that is not its beginning: the gallery opens on a nearly empty frame, so
  // «La soluzione» goes to the title that says it.
  var stops = [
    ["#fiducia", "01", "Recensioni"], ["#problema", "02", "Ti riconosci?"], ["#casi", "03", "La soluzione", "#metodo"],
    ["#come-iniziare", "04", "Come iniziare"], ["#studio", "05", "In studio"], ["#domande", "06", "Domande"], ["#parliamone", "07", "Parliamone"]
  ].filter(function (s) { return document.querySelector(s[0]); });
  if (stops.length < 2) return;
  var nav = document.createElement("nav");
  nav.className = "route-map"; nav.setAttribute("aria-label", "Il percorso della pagina");
  var html = '<span class="route-map__track" aria-hidden="true"><span class="route-map__fill"></span></span><ol>';
  stops.forEach(function (s) {
    html += '<li><a href="' + (s[3] || s[0]) + '"><span class="route-map__dot" aria-hidden="true"></span><span class="route-map__num">' + s[1] + '</span><span class="route-map__label">' + s[2] + "</span></a></li>";
  });
  nav.innerHTML = html + "</ol>";
  document.body.appendChild(nav);
  var links = [].slice.call(nav.querySelectorAll("a")), fill = nav.querySelector(".route-map__fill");
  var tops = [], end = 0, raf = 0;
  function measure() {
    tops = stops.map(function (s) { return document.querySelector(s[0]).getBoundingClientRect().top + window.scrollY; });
    end = document.querySelector(stops[stops.length - 1][0]).getBoundingClientRect().bottom + window.scrollY;
  }
  function frame() {
    raf = 0;
    var y = window.scrollY + window.innerHeight * .5, n = tops.length, at = -1, part = 0;
    for (var i = 0; i < n; i++) if (y >= tops[i]) at = i;
    if (at >= 0 && at < n - 1) part = Math.min(1, (y - tops[at]) / Math.max(1, tops[at + 1] - tops[at]));
    var p = at < 0 ? 0 : (at + part) / (n - 1);
    fill.style.transform = "scaleY(" + p.toFixed(4) + ")";
    links.forEach(function (a, j) {
      a.classList.toggle("is-past", j < at);
      a.classList.toggle("is-here", j === at);
      if (j === at) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
    // The map shows from the first chapter coming into view until the footer
    // (the hero has a ribbon of its own at the left edge).
    var vh = window.innerHeight, mapOn = window.scrollY + vh > tops[0] && y < end - vh * .1;
    nav.classList.toggle("is-on", mapOn);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  measure(); frame();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", function () { measure(); ask(); });
  window.addEventListener("load", function () { measure(); ask(); });
  // Pinned stages and late images change the page's length after load.
  if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); ask(); }).observe(document.body);
})();

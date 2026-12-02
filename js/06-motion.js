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

  /* ---------- The menu (every page; the header's links below 1000px) ---------- */
  var menuBtn = document.querySelector(".menu-btn"), menu = document.getElementById("site-menu");
  if (menuBtn && menu) {
    var here = location.pathname.replace(/index\.html$/, "");
    [].forEach.call(menu.querySelectorAll("a"), function (a, i) {
      a.parentNode.style.setProperty("--i", i);
      if (a.pathname.replace(/index\.html$/, "") === here) a.setAttribute("aria-current", "page");
    });
    var setMenu = function (open) {
      menu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.documentElement.classList.toggle("is-menu-open", open);
      if (open) { var first = menu.querySelector("a"); if (first) first.focus(); } else menuBtn.focus();
    };
    menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) { menu.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); document.documentElement.classList.remove("is-menu-open"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1000 && !menu.hidden) setMenu(false); });
  }

  /* ---------- From another page to the questionnaire ---------- */
  // The inner pages' «Parliamone» lead to /#questionario: open it here.
  if (location.hash === "#questionario") {
    window.addEventListener("load", function () {
      var opener = document.querySelector("[data-open-quiz]");
      setTimeout(function () { if (opener) opener.click(); }, window.rlOpening ? 1700 : 300);
    });
  }

  /* ---------- The opening ---------- */
  // <html>.is-opening is set in the <head> (once per visit, not with reduced
  // motion). The R draws in about a second; then the screen wipes up and
  // the hero's ribbon starts (window.rlOpening, which js/04-ribbon.js waits for).
  var opening = document.querySelector(".opening"), root = document.documentElement;
  if (opening && root.classList.contains("is-opening")) {
    var done = false, finish = function () {
      if (done) return; done = true;
      opening.classList.add("is-leaving");
      setTimeout(function () { if (window.rlOpened) window.rlOpened(); }, 250);
      setTimeout(function () { root.classList.remove("is-opening"); }, 760);
    };
    setTimeout(finish, 1500);
    opening.addEventListener("click", finish);
  }

  /* ---------- Domande: the chat comes in message by message ---------- */
  [].forEach.call(document.querySelectorAll(".chat"), function (chat) {
    if (reduce || !io) return;
    chat.classList.add("has-chat");
    onceIn([].slice.call(chat.children), .6, function (li) { li.classList.add("is-in"); });
  });

  /* ---------- Headlines, line by line ---------- */
  var heads = [].slice.call(document.querySelectorAll("#solution-title, #service-title, #process-title, #tales-title, #faq-title, #final-title, .voices__heading, [data-lines]"));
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
  if (!reduce && heads.length) {
    var ready = function () {
      heads.forEach(splitLines);
      onceIn(heads, .35, function (h) { h.classList.add("is-in"); });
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
  var stops = [
    ["#problema", "01", "Ti riconosci?"], ["#metodo", "02", "La soluzione"], ["#percorso", "03", "Il mio approccio"],
    ["#casi", "04", "Storie reali"], ["#parliamone", "05", "Il primo passo"]
  ].filter(function (s) { return document.querySelector(s[0]); });
  if (stops.length < 2) return;
  var nav = document.createElement("nav");
  nav.className = "route-map"; nav.setAttribute("aria-label", "Il percorso della pagina");
  var html = '<span class="route-map__track" aria-hidden="true"><span class="route-map__fill"></span></span><ol>';
  stops.forEach(function (s) {
    html += '<li><a href="' + s[0] + '"><span class="route-map__dot" aria-hidden="true"></span><span class="route-map__num">' + s[1] + '</span><span class="route-map__label">' + s[2] + "</span></a></li>";
  });
  nav.innerHTML = html + "</ol>";
  var bar = document.createElement("div");
  bar.className = "route-bar"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(nav); document.body.appendChild(bar);
  var links = [].slice.call(nav.querySelectorAll("a")), fill = nav.querySelector(".route-map__fill");
  var tops = [], raf = 0;
  function measure() {
    tops = stops.map(function (s) { return document.querySelector(s[0]).getBoundingClientRect().top + window.scrollY; });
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
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, window.scrollY / Math.max(1, max))).toFixed(4) + ")";
    // The map shows from the first chapter coming into view until the last
    // one has been reached (the hero and the final step have ribbons of their
    // own at the left edge); the phones' progress line once the hero is passed.
    var vh = window.innerHeight, mapOn = window.scrollY + vh > tops[0] && y < tops[n - 1] + vh * .15;
    nav.classList.toggle("is-on", mapOn); bar.classList.toggle("is-on", window.scrollY > vh * .6);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  measure(); frame();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", function () { measure(); ask(); });
  window.addEventListener("load", function () { measure(); ask(); });
  // Pinned stages and late images change the page's length after load.
  if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); ask(); }).observe(document.body);
})();

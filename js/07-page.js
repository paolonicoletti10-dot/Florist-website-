/* The inner pages: the header's shadow once the page has scrolled. */
(function () {
  "use strict";
  var header = document.querySelector(".site-header");
  if (!header) return;
  var scrolled = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", scrolled, { passive: true }); scrolled();
})();

/* The edge twirls and the stacked cards. A twirl (.twirl) draws with the
 * scroll as it passes; «Cosa ricevi» is a pile of cards, each one sticking
 * while the next slides up over it.
 */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var twirls = [].slice.call(document.querySelectorAll(".twirl"));
  // «Cosa ricevi»: the stacked cards (each sticks; the one above it sinks
  // back as the next slides over it).
  var stack = [].slice.call(document.querySelectorAll("[data-stack] .stack__card"));
  if (!twirls.length && !stack.length) return;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var raf = 0;
  function frame() {
    raf = 0;
    var vh = window.innerHeight;
    twirls.forEach(function (tw) {
      var r = tw.getBoundingClientRect();
      var p = reduce ? 1 : clamp((vh * .95 - r.top) / (vh * .5 + r.height * .7));
      tw.style.setProperty("--p", p.toFixed(3));
    });
    if (stack.length && !reduce) {
      var sr = stack.map(function (c) { return c.getBoundingClientRect(); });
      stack.forEach(function (c, i) {
        var nx = sr[i + 1], k = 0;
        if (nx) k = clamp((sr[i].top + sr[i].height - nx.top) / Math.max(1, sr[i].height - 16));
        var v = k.toFixed(3);
        if (c._sink !== v) { c._sink = v; c.style.setProperty("--sink", v); }
      });
    }
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  // A card taller than the room under the header sticks higher by what is
  // missing, so it never stops with its last line below the screen.
  function lift() {
    if (!stack.length) return;
    var list = stack[0].parentNode, shot = list.querySelector(".stack__card--shot");
    list.classList.add("is-live");
    if (shot) list.style.setProperty("--tall", shot.offsetHeight + "px");
    stack.forEach(function (c) { c.style.setProperty("--over", "0px"); });
    var h = document.documentElement.clientHeight;
    stack.map(function (c) { return Math.max(0, Math.ceil(parseFloat(getComputedStyle(c).top) + c.offsetHeight + 14 - h)); })
      .forEach(function (o, i) { stack[i].style.setProperty("--over", o + "px"); });
  }
  var lay = 0;
  function relayout() { if (!lay) lay = requestAnimationFrame(function () { lay = 0; lift(); ask(); }); }
  lift(); frame();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("load", relayout);
  var w0 = window.innerWidth;
  window.addEventListener("resize", function () { if (window.innerWidth !== w0) { w0 = window.innerWidth; relayout(); } else lift(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();

/* The ribbon marquee before «Il primo passo» (Paolo, 8 Dec: the hero's
   wave banner in place of the twirl). Same band and drift as the home's
   (js/05-ache.js), which inner pages don't load. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  [].forEach.call(document.querySelectorAll(".pg-marquee"), function (mq) {
    var svg = mq.querySelector("svg"), band = mq.querySelector(".marquee__band"), tp = mq.querySelector("textPath");
    var text = mq.querySelector(".marquee__text"), period = 0, shown = false, last = 0, drift = 0, raf = 0;
    var place = function () {
      if (!period) return;
      tp.setAttribute("startOffset", (-((drift + window.scrollY * .45) % period)).toFixed(1));
    };
    var lay = function () {
      var W = svg.clientWidth, H = svg.clientHeight;
      if (!W || !H) return;
      // (The big hero's band: a gentle smile, nearly level across the
      // middle, where it covers the bottom of Riccardo's photo.)
      if (mq.classList.contains("hero-big__band")) band.setAttribute("d", "M" + (-W * .08) + " " + H * .22 +
        " C" + W * .3 + " " + H * .86 + " " + W * .7 + " " + H * .86 + " " + W * 1.08 + " " + H * .22);
      else band.setAttribute("d", "M" + (-W * .08) + " " + H * .7 +
        " C" + W * .2 + " " + H * 1.02 + " " + W * .42 + " " + H * .02 + " " + W * .66 + " " + H * .34 +
        " S" + W * .98 + " " + H * .62 + " " + W * 1.1 + " " + H * .28);
      period = text.getComputedTextLength() / 3;
      mq.classList.add("is-laid");
      place();
    };
    var tick = function (now) {
      raf = 0;
      if (!shown) return;
      if (last) drift += (now - last) * .03;
      last = now;
      place();
      raf = requestAnimationFrame(tick);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
    window.addEventListener("load", lay);
    var lw = window.innerWidth;
    window.addEventListener("resize", function () { if (window.innerWidth !== lw) { lw = window.innerWidth; lay(); } });
    window.addEventListener("scroll", function () { if (reduce) return; place(); }, { passive: true });
    lay();
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
      shown = e[e.length - 1].isIntersecting;
      if (shown && !raf && !reduce) { last = 0; raf = requestAnimationFrame(tick); }
    }).observe(mq);
  });
})();

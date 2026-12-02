/* «01 Ti riconosci?» as a scroll story, and the ribbon marquee that leads
 * into it (brand pass, 2026-12-02).
 *
 * The section holds one screen still (CSS: .ache.is-live) while the scroll
 * runs through it, as progress p from 0 to 1:
 *   .02–.30  the words fill in one by one; the stickers land on theirs
 *   .34–.44  the words leave upwards
 *   .38–.56  the ribbon draws itself, tangled
 *   .50      «Il nodo è questo»   .66 «è solo ansia»   .80 «Capire il perché»
 *   .80–.95  the tangle unties into one clean line towards the coral
 * Loaded before js/04-ribbon.js, so the section already has its final height
 * when the ribbon measures its route. Without the script, or with reduced
 * motion, the content stands in order and the marquee holds still.
 */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ramp(p, a, b) { return clamp((p - a) / (b - a)); }
  function ease(t) { return t * t * (3 - 2 * t); }

  /* ---------- The marquee ---------- */
  var mq = document.querySelector(".marquee");
  if (mq) {
    var svg = mq.querySelector("svg"), band = mq.querySelector(".marquee__band"), tp = mq.querySelector("textPath");
    var text = mq.querySelector(".marquee__text"), period = 0, shown = false, last = 0, drift = 0, raf = 0;
    var lay = function () {
      var W = svg.clientWidth, H = svg.clientHeight;
      if (!W || !H) return;
      var d = "M" + (-W * .08) + " " + H * .7 +
        " C" + W * .2 + " " + H * 1.02 + " " + W * .42 + " " + H * .02 + " " + W * .66 + " " + H * .34 +
        " S" + W * .98 + " " + H * .62 + " " + W * 1.1 + " " + H * .28;
      band.setAttribute("d", d);
      period = text.getComputedTextLength() / 3;
      mq.classList.add("is-laid");
      place();
    };
    var place = function () {
      if (!period) return;
      var off = (drift + window.scrollY * .45) % period;
      tp.setAttribute("startOffset", (-off).toFixed(1));
    };
    var tick = function (now) {
      raf = 0;
      if (!shown) return;
      if (last) drift += (now - last) * .03;
      last = now;
      place();
      raf = requestAnimationFrame(tick);
    };
    var go = function () { if (!raf && shown && !reduce) { last = 0; raf = requestAnimationFrame(tick); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
    window.addEventListener("load", lay);
    var lw = window.innerWidth;
    window.addEventListener("resize", function () { if (window.innerWidth !== lw) { lw = window.innerWidth; lay(); } });
    lay();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { shown = e[e.length - 1].isIntersecting; go(); }).observe(mq);
    }
  }

  /* ---------- The story ---------- */
  var sec = document.querySelector(".ache");
  if (!sec || reduce) return;
  var pin = sec.querySelector(".ache__pin"), title = sec.querySelector(".ache__words");
  var line = sec.querySelector(".ache__line"), dot = sec.querySelector(".ache__dot");
  var stopMid = sec.querySelector(".ache__stop-mid"), stopEnd = sec.querySelector(".ache__stop-end");
  var beats = [].slice.call(sec.querySelectorAll(".ache__beat"));
  if (!pin || !title || !line) return;
  sec.classList.add("is-live");

  // Words into spans (the em keeps its own), then each sticker onto its word.
  var words = [];
  (function split(node) {
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var w = document.createElement("span");
          w.className = "ache__w"; w.textContent = part;
          words.push(w); frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1) split(n);
    });
  })(title);
  [].slice.call(sec.querySelectorAll(".ache__phase--words > .ache__tag")).forEach(function (tag) {
    var at = tag.getAttribute("data-word"), w = words[at === "last" ? words.length - 1 : +at];
    if (w) { tag.setAttribute("aria-hidden", "true"); w.appendChild(tag); }
  });

  // The tangle and its untied twin share one shape of path (M then nine
  // C segments), so every number can travel from one to the other.
  var from = line.getAttribute("d").match(/-?\d*\.?\d+/g).map(Number);
  var segs = (from.length - 2) / 6, to = [10, 236];
  for (var k = 1; k <= segs; k++) {
    var x0 = 10 + 620 * (k - 1) / segs, x1 = 10 + 620 * k / segs;
    var y = function (x) { var t = (x - 10) / 620; return 236 - 36 * t + 18 * Math.sin(t * Math.PI * 2); };
    to.push(x0 + (x1 - x0) / 3, y(x0 + (x1 - x0) / 3), x0 + 2 * (x1 - x0) / 3, y(x0 + 2 * (x1 - x0) / 3), x1, k === segs ? 200 : y(x1));
  }
  function shape(m) {
    var v = from.map(function (a, i) { return (a + (to[i] - a) * m).toFixed(1); }), d = "M" + v[0] + " " + v[1];
    for (var i = 2; i < v.length; i += 6) d += "C" + v.slice(i, i + 6).join(" ");
    return d;
  }

  var top = 72, total = 1, raf = 0, shownM = -1;
  function measure() {
    top = parseFloat(getComputedStyle(pin).top) || 0;
    total = Math.max(1, sec.offsetHeight - pin.offsetHeight);
  }
  function set(name, v) { sec.style.setProperty(name, v); }
  function frame() {
    raf = 0;
    var p = clamp((top - sec.getBoundingClientRect().top) / total);
    var n = words.length;
    for (var i = 0; i < n; i++) words[i].classList.toggle("is-on", p >= .02 + .28 * i / Math.max(1, n - 1));
    set("--cue-o", (1 - ramp(p, 0, .04)).toFixed(3));
    var out = ease(ramp(p, .34, .44));
    set("--words-o", (1 - out).toFixed(3));
    set("--words-y", (-70 * out).toFixed(1) + "px");
    set("--words-s", (1 - .06 * out).toFixed(3));
    set("--tangle-o", ramp(p, .38, .44).toFixed(3));
    set("--draw", (1 - ease(ramp(p, .40, .56))).toFixed(4));
    set("--dot", ease(ramp(p, .54, .58)).toFixed(3));
    var m = ease(ramp(p, .80, .95));
    if (Math.abs(m - shownM) > .001) {
      shownM = m;
      line.setAttribute("d", shape(m));
      if (stopMid) stopMid.setAttribute("offset", (.6 - .38 * m).toFixed(3));
      if (stopEnd) stopEnd.setAttribute("offset", (.86 - .36 * m).toFixed(3));
    }
    var on = p >= .80 ? 2 : p >= .66 ? 1 : p >= .50 ? 0 : -1;
    beats.forEach(function (b, j) { b.classList.toggle("is-on", j === on); b.classList.toggle("is-past", on > j); });
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  measure();
  frame();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", function () { measure(); ask(); });
  window.addEventListener("load", function () { measure(); ask(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); ask(); });
})();

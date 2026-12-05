/* «01 Ti riconosci?» as a scroll story, and the ribbon marquee that leads
 * into it (brand pass, 2026-12-02).
 *
 * The section holds one screen still (CSS: .ache.is-live) while the scroll
 * runs through it, as progress p from 0 to 1:
 *   .02–.30  the words fill in one by one; the stickers land on theirs
 *   .34–.44  the words leave upwards
 *   .38–.58  the knot draws itself: the page's ribbon, from its lane
 *   .48–.80  the beats take turns (the problem, its cost, «è solo ansia», «Capire il perché»)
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

  /* ---------- The marquees ---------- */
  [].forEach.call(document.querySelectorAll(".marquee"), function (mq) {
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
  });

  /* ---------- The story ---------- */
  var sec = document.querySelector(".ache");
  if (!sec || reduce) return;
  var pin = sec.querySelector(".ache__pin"), title = sec.querySelector(".ache__words");
  var beats = [].slice.call(sec.querySelectorAll(".ache__beat"));
  var core = sec.querySelector(".ache__line");
  if (!pin || !title || !core) return;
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

  /* The knot is the page's own ribbon (site plan, step 2). The section's
     held screen covers the main ribbon's lane (js/04-ribbon.js hands over
     its position, width and colours: window.ribbonLane), and draws that
     same lane here: in at the top edge, across, three loops, then out at
     the bottom edge into the lane again. Its untied twin keeps the same
     shape of path (the same segments), so every point can travel. */
  var NS = "http://www.w3.org/2000/svg";
  function mk(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(n);
    return n;
  }
  var svg = mk("svg", { "class": "ache__route", "aria-hidden": "true", focusable: "false" });
  var grad = mk("linearGradient", { id: "ache-route", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: 0 }, mk("defs", {}, svg));
  var gTop = mk("stop", { offset: 0 }, grad), gMid = mk("stop", { offset: .5 }, grad), gEnd = mk("stop", { offset: 1 }, grad);
  var line = mk("path", { "class": "ache__route-line", stroke: "url(#ache-route)" }, svg);
  var here = mk("g", { "class": "ribbon__here", visibility: "hidden" }, svg);
  mk("circle", { r: 18, "class": "ribbon__here-halo" }, here);
  mk("circle", { r: 7.5, "class": "ribbon__here-dot" }, here);
  pin.insertBefore(svg, pin.firstChild);

  var CORE_WIDE = core.getAttribute("d").match(/-?\d*\.?\d+/g).map(Number);  // M + 9 C, in a 640 × 380 box
  // Phones: two bigger loops instead of three, so they stay open at a
  // phone's width (same start, end and box).
  var CORE_PHONE = "M10 330C80 330 120 285 140 205C165 100 330 70 345 175C360 290 175 300 195 185C215 75 420 45 485 140C535 215 455 300 425 225C400 160 560 150 630 200".match(/-?\d*\.?\d+/g).map(Number);
  var CORE = CORE_WIDE;
  // A smooth curve through points, as cubic Béziers (Catmull-Rom). `before`
  // and `after` are phantom points that set the tangent at each end, so a
  // curve meets its neighbours without a corner. Returns the segments only
  // (six numbers each), starting from the first point.
  function smooth(pts, before, after) {
    var out = [], all = [before || pts[0]].concat(pts, [after || pts[pts.length - 1]]);
    for (var i = 1; i < all.length - 2; i++) {
      var p0 = all[i - 1], p1 = all[i], p2 = all[i + 1], p3 = all[i + 2];
      out.push(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    return out;
  }
  // The untied knot: the same start and end as the tangle (so nothing moves
  // where it joins the ribbon before and after) and the same number of
  // segments (so every point can travel), one long gentle wave between.
  function untied(segs) {
    var wavePts = [];
    for (var k = 0; k <= segs; k++) {
      var t = k / segs, e = t * t * (3 - 2 * t);
      wavePts.push([10 + 620 * t, 330 - 130 * e - 26 * Math.sin(t * Math.PI)]);
    }
    return [10, 330].concat(smooth(wavePts, [-50, 330], [690, 200]));
  }
  var UNTIED_WIDE = untied((CORE_WIDE.length - 2) / 6), UNTIED_PHONE = untied((CORE_PHONE.length - 2) / 6), UNTIED = UNTIED_WIDE;
  var geo = null, shownM = -1, stubLen = 0, total = 1;
  function hexMix(a, b, t) {
    var pa = a.match(/\w\w/g).map(function (h) { return parseInt(h, 16); }), pb = b.match(/\w\w/g).map(function (h) { return parseInt(h, 16); });
    return "rgb(" + pa.map(function (v, i) { return Math.round(v + (pb[i] - v) * t); }).join(",") + ")";
  }
  function layout() {
    var W = pin.clientWidth, H = pin.clientHeight, lane = window.ribbonLane;
    if (!W || !H) return;
    var J = document.getElementById("journey");
    var lx = lane ? lane.x - (pin.getBoundingClientRect().left - (J ? J.getBoundingClientRect().left : 0)) : (W >= 760 ? W * .93 : W - 26);
    var lw = lane ? lane.w : (W >= 760 ? 44 : 24), wide = W >= 760;
    CORE = wide ? CORE_WIDE : CORE_PHONE; UNTIED = wide ? UNTIED_WIDE : UNTIED_PHONE;
    // On phones the band is as wide as on the page but the screen is narrow:
    // the knot takes the width up to the lane and stands taller, so its
    // loops stay open instead of closing into blots.
    var bw = wide ? Math.min(W * .44, 620, H * .62 * 640 / 380) : Math.max(200, lx - lw - 100);
    var bh = bw * 380 / 640 * (wide ? 1.08 : 1.6), bx = wide ? (W - bw) / 2 : 50, by = Math.max(H * .15, 96);
    var mapX = function (x) { return bx + x / 640 * bw; }, mapY = function (y) { return by + y / 380 * bh; };
    var c0 = [mapX(CORE[0]), mapY(CORE[1])], ce = [mapX(630), mapY(200)], sy = by * (wide ? .84 : .66);
    var c1 = [mapX(CORE[2]), mapY(CORE[3])];
    var left = Math.max(bx - (wide ? 70 : 18), lw * .8);
    // Before the knot (gentle curves only, Paolo 2026-12-02): in at the top
    // edge, a long arc across the top, a wide turn down the left and round
    // into the knot's start, arriving the way the knot sets off (to the right).
    // (On phones there is no room for an arc and a turn: one long diagonal
    // curve from the lane down to the left, then round into the start.)
    var inPts = wide
      ? [[lx, -12], [lx - 26, sy * .58], [lx - W * .14, sy + 6], [W * .5, sy - 4],
        [left + (c0[0] - left) * .9 + 60, sy + 2], [left, sy + (c0[1] - sy) * .45], [left + 18, c0[1] - 30], c0]
      : [[lx, -12], [lx - 8, by * .5], [W * .5, by * 1.05], [left + 6, by + (c0[1] - by) * .55], [left + 14, c0[1] - 22], c0];
    var pre = [lx, -12].concat(smooth(inPts, [lx, -80], [c0[0] + (c1[0] - c0[0]) * 2, c0[1] + (c1[1] - c0[1]) * 2]));
    pre.splice(0, 2); pre = [lx, -12].concat(pre);
    // After it: a wide curve out to the lane and down through the bottom edge.
    // (Reaching the lane over a long, gradual approach: no elbow where they meet.)
    var outPts = [ce, [ce[0] + (lx - ce[0]) * .45, ce[1] + (wide ? 30 : 30)], [lx - (wide ? 24 : 6), ce[1] + (H - ce[1]) * .42],
      [lx, ce[1] + (H - ce[1]) * .74], [lx, H + 12]];
    var post = smooth(outPts, [ce[0] - 60, ce[1]], [lx, H + 80]);
    geo = { pre: pre, post: post, mapX: mapX, mapY: mapY };
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    line.setAttribute("stroke-width", lw);
    grad.setAttribute("y2", H);
    gTop.setAttribute("stop-color", lane ? lane.top : "#51394f");
    gEnd.setAttribute("stop-color", lane ? lane.bottom : "#6a4a5e");
    var probe = mk("path", { d: "M" + pre.slice(0, 2).join(" ") + "C" + pre.slice(2, 8).join(" ") }, svg);
    stubLen = probe.getTotalLength(); svg.removeChild(probe);
    shownM = -1;
  }
  function shape(m) {
    var g = geo, d = "M" + g.pre[0].toFixed(1) + " " + g.pre[1].toFixed(1);
    for (var i = 2; i < g.pre.length; i += 6) d += "C" + g.pre.slice(i, i + 6).map(function (v) { return v.toFixed(1); }).join(" ");
    for (i = 2; i < CORE.length; i += 6) {
      var seg = [];
      for (var j = 0; j < 6; j += 2) {
        var x = CORE[i + j] + (UNTIED[i + j] - CORE[i + j]) * m, y = CORE[i + j + 1] + (UNTIED[i + j + 1] - CORE[i + j + 1]) * m;
        seg.push(g.mapX(x).toFixed(1), g.mapY(y).toFixed(1));
      }
      d += "C" + seg.join(" ");
    }
    for (i = 0; i < g.post.length; i += 6) d += "C" + g.post.slice(i, i + 6).map(function (v) { return v.toFixed(1); }).join(" ");
    return d;
  }

  var top = 72, run = 1, raf = 0;
  function measure() {
    top = parseFloat(getComputedStyle(pin).top) || 0;
    run = Math.max(1, sec.offsetHeight - pin.offsetHeight);
    layout();
  }
  function set(name, v) { sec.style.setProperty(name, v); }
  function frame() {
    raf = 0;
    if (!geo) return;
    var p = clamp((top - sec.getBoundingClientRect().top) / run);
    var n = words.length;
    for (var i = 0; i < n; i++) words[i].classList.toggle("is-on", p >= .02 + .28 * i / Math.max(1, n - 1));
    set("--cue-o", (1 - ramp(p, 0, .04)).toFixed(3));
    // The twirls beside the words draw with the first stretch of scroll.
    set("--twirl", ease(ramp(p, 0, .2)).toFixed(3));
    set("--twirl-r", ease(ramp(p, .06, .28)).toFixed(3));
    var out = ease(ramp(p, .34, .44));
    set("--words-o", (1 - out).toFixed(3));
    set("--words-y", (-70 * out).toFixed(1) + "px");
    set("--words-s", (1 - .06 * out).toFixed(3));
    var m = ease(ramp(p, .80, .95));
    if (Math.abs(m - shownM) > .001) {
      shownM = m;
      line.setAttribute("d", shape(m));
      total = line.getTotalLength();
      gMid.setAttribute("stop-color", hexMix("8d5a68", "e87c61", m));
    }
    // Until the words have gone only the way in shows; then the knot draws.
    var drawn = stubLen + (total - stubLen) * ease(ramp(p, .38, .58));
    if (drawn < total - 1) {
      line.setAttribute("stroke-dasharray", drawn.toFixed(1) + " " + (total + 40).toFixed(1));
      var pt = line.getPointAtLength(drawn);
      here.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
      here.setAttribute("visibility", "visible");
    } else {
      line.removeAttribute("stroke-dasharray");
      here.setAttribute("visibility", "hidden");
    }
    // The beats take turns from .48 to .80 (the last one stays while the
    // knot unties), however many there are.
    var on = -1, nb = beats.length;
    for (var bi = 0; bi < nb; bi++) if (p >= .48 + (nb > 1 ? .32 * bi / (nb - 1) : 0)) on = bi;
    beats.forEach(function (b, j) { b.classList.toggle("is-on", j === on); b.classList.toggle("is-past", on > j); });
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  function relayout() { measure(); ask(); }
  measure();
  frame();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", relayout);
  window.addEventListener("load", relayout);
  document.addEventListener("ribbon:lane", relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();

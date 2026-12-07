/* The inner pages' ribbon (site plan, steps 4 and 5; 2026-12-02).
 * One band, from the page's own layout: in from the right edge, one loop
 * beside the hero (the mark's gesture), down a lane on the right, then one
 * turn into the questionnaire button's row, ending behind the button. The
 * hero's stretch draws itself on load; then it follows the reading line,
 * with «tu sei qui» at its tip and the way still to go dotted. Colours run
 * plum to coral down the page. With reduced motion it is simply all there.
 * Also: the header's shadow once the page has scrolled.
 */
(function () {
  "use strict";
  var header = document.querySelector(".site-header");
  if (header) {
    var scrolled = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", scrolled, { passive: true }); scrolled();
  }
  var main = document.querySelector(".pg"), svg = main && main.querySelector(".pg-ribbon");
  var hero = main && main.querySelector(".pg-hero"), btn = main && main.querySelector(".pg-cta__btn");
  if (!svg || !hero || !btn) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  function mk(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    parent.appendChild(n); return n;
  }
  var grad = mk("linearGradient", { id: "pg-ribbon-grad", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: 0 }, mk("defs", {}, svg));
  mk("stop", { offset: 0, "stop-color": "#51394f" }, grad);
  mk("stop", { offset: .6, "stop-color": "#8d5a68" }, grad);
  mk("stop", { offset: 1, "stop-color": "#e87c61" }, grad);
  var route = mk("path", { "class": "ribbon__route" }, svg);
  var line = mk("path", { "class": "pg-ribbon__line", stroke: "url(#pg-ribbon-grad)" }, svg);
  var here = mk("g", { "class": "ribbon__here", visibility: "hidden" }, svg);
  mk("circle", { r: 18, "class": "ribbon__here-halo" }, here);
  mk("circle", { r: 7.5, "class": "ribbon__here-dot" }, here);

  var total = 1, table = [], heroLen = 0, shown = -1, intro = reduce ? 1 : 0, raf = 0;
  function box(el) {
    var r = el.getBoundingClientRect(), m = main.getBoundingClientRect();
    return { left: r.left - m.left, top: r.top - m.top, right: r.right - m.left, bottom: r.bottom - m.top, width: r.width, height: r.height };
  }
  function layout() {
    var W = main.clientWidth, H = main.scrollHeight, wide = W >= 1000;
    if (!W) return;
    var lw = wide ? 44 : 28, lx = wide ? W * .92 : W - 26;
    var h = box(hero), b = box(btn), cta = box(btn.parentNode);
    // The loop beside the hero's copy (on phones, in the lane at its foot).
    // A hero with Riccardo's photo keeps the loop in the lane, beside him.
    var photo = !!hero.querySelector(".pg-hero__photo");
    var r = wide ? (photo ? 58 : Math.min(W * .075, 110)) : 40;
    var cx = wide ? (photo ? lx - r * .3 : Math.min(lx - r * 1.6, W * .8)) : lx - r * .75;
    var cy = wide ? h.top + h.height * .45 : h.bottom - 60;
    var k = .5523 * r, d = [], segs = [], cur = [0, 0];
    // Each piece is kept as numbers too, so the path can be measured here
    // (asking the browser for points along a long path is slow).
    var M = function (x, y) { cur = [x, y]; d.push("M" + x + " " + y); };
    var C = function (x1, y1, x2, y2, x, y) { segs.push([cur[0], cur[1], x1, y1, x2, y2, x, y]); cur = [x, y]; d.push("C" + x1 + " " + y1 + " " + x2 + " " + y2 + " " + x + " " + y); };
    var Ln = function (x, y) { segs.push([cur[0], cur[1], cur[0], cur[1], x, y, x, y]); cur = [x, y]; d.push("L" + x + " " + y); };
    M((W + 60), (h.top + (wide ? 30 : 10)));
    C((W - 40), (h.top + 40), cx, (cy - 3.2 * r), cx, (cy - 2.2 * r));
    C(cx, (cy - 1.3 * r), (cx - r), (cy - k), (cx - r), cy);
    C((cx - r), (cy + k), (cx - k), (cy + r), cx, (cy + r));
    C((cx + k), (cy + r), (cx + r), (cy + k), (cx + r), cy);
    C((cx + r), (cy - k), (cx + k), (cy - r), cx, (cy - r));
    C((cx - .8 * r), (cy - r), (cx - .5 * r), (cy + 1.4 * r), (cx + .2 * r), (cy + 2.6 * r));
    var y0 = cy + 2.6 * r;
    C((cx + .5 * r), (y0 + 60), lx, (y0 + 60), lx, (y0 + 180));
    // Down the lane to the questionnaire's section, then one turn into the
    // button's row, ending behind the button.
    var turn = Math.max(y0 + 240, b.top + b.height / 2 - 160), row = b.top + b.height / 2, end = b.left + b.width * .35;
    // The lane wanders (two waves of different lengths: gentle curves, an
    // uneven rhythm) and ties a small loop at some of the hand-overs between
    // sections, never at all of them. Still at both ends.
    var y1 = y0 + 180, amp = wide ? W * .028 : 6, lr = wide ? 54 : 0;
    var loops = [].map.call(main.querySelectorAll(".pg-sec"), function (sec) { return box(sec).top; })
      .filter(function (y, i) { return lr && i % 2 === 0 && y > y1 + 300 && y < turn - 300; });
    var env = function (y) { var e = Math.min(1, (y - y1) / 260, (turn - y) / 260); e = Math.max(0, e); return e * e * (3 - 2 * e); };
    var xAt = function (y) { var t = y - y1; return lx + amp * env(y) * (.68 * Math.sin(t / 300 + 2.1) + .32 * Math.sin(t / 117 + .7)); };
    var pts = [[lx, y1]];
    for (var y = y1 + 110; y < turn - 40; y += 110) {
      if (loops.length && y >= loops[0] - 2 * lr) {
        var ly = loops.shift(), lxx = xAt(ly);
        pts.push([lxx, ly - 2 * lr]);
        for (var a = 1; a <= 12; a++) { var th = a / 12 * Math.PI * 2; pts.push([lxx - lr + lr * Math.cos(th), ly + lr * Math.sin(th)]); }
        pts.push([lxx, ly + 2 * lr]);
        y = ly + 2 * lr; continue;
      }
      pts.push([xAt(y), y]);
    }
    pts.push([lx, turn]);
    // A smooth curve through the points (Catmull-Rom as Béziers).
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      C((p1[0] + (p2[0] - p0[0]) / 6).toFixed(1), (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1), (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1), (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1), p2[0].toFixed(1), p2[1].toFixed(1));
    }
    C(lx, (row - 30), (lx - 60), row, (lx - 160), row);
    Ln(end, row);
    var path = d.join("");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    route.setAttribute("d", path); line.setAttribute("d", path);
    line.setAttribute("stroke-width", lw);
    grad.setAttribute("y2", H);
    total = line.getTotalLength();
    // Length along the path for each reading-line height (the path goes
    // down, so the furthest point above a height decides how far it draws).
    table = []; heroLen = 0;
    var heroEnd = h.bottom - 20, best = 0, acc = 0, px = segs.length ? segs[0][0] : 0, py = segs.length ? segs[0][1] : 0, pts2 = [];
    segs.forEach(function (g) {
      for (var j = 1; j <= 24; j++) {
        var t = j / 24, u = 1 - t, a0 = u * u * u, a1 = 3 * u * u * t, a2 = 3 * u * t * t, a3 = t * t * t;
        var x = a0 * g[0] + a1 * g[2] + a2 * g[4] + a3 * g[6], y = a0 * g[1] + a1 * g[3] + a2 * g[5] + a3 * g[7];
        acc += Math.sqrt((x - px) * (x - px) + (y - py) * (y - py)); px = x; py = y;
        pts2.push([acc, y]);
      }
    });
    var sc = acc ? total / acc : 1;
    pts2.forEach(function (q) {
      var len = q[0] * sc;
      best = Math.max(best, q[1]);
      table.push([best, len]);
      if (q[1] <= heroEnd && len > heroLen && len < total * .5) heroLen = len;
    });
    shown = -1;
  }
  function lengthFor(y) {
    var lo = 0, hi = table.length - 1;
    if (!table.length) return 0;
    if (y >= table[hi][0]) return total;
    while (lo < hi) { var m = (lo + hi) >> 1; if (table[m][0] < y) lo = m + 1; else hi = m; }
    return table[lo][1];
  }
  function frame() {
    raf = 0;
    if (!table.length) return;
    var m = main.getBoundingClientRect();
    var read = window.scrollY + window.innerHeight * .7 - (m.top + window.scrollY);
    var nearEnd = document.documentElement.scrollHeight - window.scrollY - window.innerHeight < 80;
    var len = reduce || nearEnd ? total : Math.max(heroLen * intro, lengthFor(read));
    if (Math.abs(len - shown) < 1) return;
    shown = len;
    if (len >= total - 1) { line.removeAttribute("stroke-dasharray"); here.setAttribute("visibility", "hidden"); return; }
    line.setAttribute("stroke-dasharray", len.toFixed(1) + " " + (total + 60).toFixed(1));
    var pt = line.getPointAtLength(len);
    here.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
    here.setAttribute("visibility", len > 30 ? "visible" : "hidden");
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  var lay = 0;
  function relayout() { if (!lay) lay = requestAnimationFrame(function () { lay = 0; layout(); ask(); }); }
  layout(); frame();
  // The hero's stretch draws itself once (about 1.4 s).
  if (!reduce) {
    var t0 = null;
    var grow = function (now) {
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / 1400);
      intro = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      ask();
      if (t < 1) requestAnimationFrame(grow);
    };
    setTimeout(function () { requestAnimationFrame(grow); }, 250);
  }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("load", relayout);
  var lw0 = window.innerWidth;
  window.addEventListener("resize", function () { if (window.innerWidth !== lw0) { lw0 = window.innerWidth; relayout(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  if ("ResizeObserver" in window) new ResizeObserver(function () { relayout(); }).observe(main);
})();

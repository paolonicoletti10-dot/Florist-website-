/* The inner pages: the header's shadow once the page has scrolled. */
(function () {
  "use strict";
  var header = document.querySelector(".site-header");
  if (!header) return;
  var scrolled = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", scrolled, { passive: true }); scrolled();
})();

/* The edge twirls and «Il mio metodo» (Intestino, Paolo, 2026-12-07).
 * A twirl (.twirl, not the hero's, which draws on load) draws with the
 * scroll as it passes. The method's ribbon is laid from the page: in from
 * the left edge, through each step's node with a small loop between them,
 * then away off the page's edge; it follows the reading line and each step
 * lights as the ribbon reaches it.
 */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var twirls = [].slice.call(document.querySelectorAll(".twirl"));
  var J = document.querySelector("[data-journey]");
  // «Cosa ricevi»: the stacked cards (each sticks; the one above it sinks
  // back as the next slides over it).
  var stack = [].slice.call(document.querySelectorAll("[data-stack] .stack__card"));
  if (!twirls.length && !J && !stack.length) return;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var jr = {};
  if (J) {
    J.classList.add("has-journey");
    jr.svg = J.querySelector(".journey__ribbon"); jr.line = J.querySelector(".journey__line"); jr.route = J.querySelector(".journey__route");
    jr.steps = [].slice.call(J.querySelectorAll(".journey__step"));
    jr.tapes = [].slice.call(J.querySelectorAll(".jtape")).map(function (t) {
      return { el: t, tp: t.querySelector("textPath"), text: t.querySelector(".tape__text"), period: 0, par: 0 };
    });
  }
  // The curve through the points, as its Bézier pieces [from, c1, c2, to].
  function curve(pts) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      out.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
    }
    return out;
  }
  function pathOf(segs) {
    var f = function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); };
    return segs.reduce(function (d, s) { return d + "C" + f(s[1]) + " " + f(s[2]) + " " + f(s[3]); }, "M" + f(segs[0][0]));
  }
  // Points spread evenly along the curve (`count` of the length, or a plain
  // number), worked out here rather than asked of the browser: thousands of
  // getPointAtLength calls froze phones for seconds. `per` is how finely
  // each piece is cut to measure it.
  function spread(segs, count, per) {
    var X = [segs[0][0][0]], Y = [segs[0][0][1]], S = [0];
    segs.forEach(function (s) {
      for (var k = 1; k <= per; k++) {
        var t = k / per, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
        var x = a * s[0][0] + b * s[1][0] + c * s[2][0] + e * s[3][0], y = a * s[0][1] + b * s[1][1] + c * s[2][1] + e * s[3][1], n = X.length - 1;
        S.push(S[n] + Math.hypot(x - X[n], y - Y[n])); X.push(x); Y.push(y);
      }
    });
    var T = S[S.length - 1], N = typeof count === "function" ? count(T) : count, P = [], j = 0;
    for (var i = 0; i <= N; i++) {
      var l = T * i / N;
      while (j < S.length - 2 && S[j + 1] < l) j++;
      var f = (l - S[j]) / (S[j + 1] - S[j] || 1);
      P.push([X[j] + (X[j + 1] - X[j]) * f, Y[j] + (Y[j + 1] - Y[j]) * f]);
    }
    return P;
  }
  // From a to b with a loop on the way, drawn the way a hand would (Paolo's
  // reference, 2026-12-07): the line runs on past where it will cross,
  // swings round in a leaning teardrop and comes back across itself at an
  // angle, not round a circle. `s` is its size, `side` which way it leans,
  // `back` places it that far before b instead of halfway.
  var LOOP = [[-.7, -.1], [0, 0], [.55, .48], [.62, 1.12], [.2, 1.55], [-.36, 1.48], [-.62, .92], [-.38, .3], [.1, -.12], [.78, -.24]];
  function hop(pts, a, b, s, side, back) {
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    var d = [dx / len, dy / len], n = [-d[1] * side, d[0] * side];
    var x = back ? [b[0] - d[0] * back, b[1] - d[1] * back] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (len > 2.6 * s) LOOP.forEach(function (q) { pts.push([x[0] + d[0] * q[0] * s + n[0] * q[1] * s, x[1] + d[1] * q[0] * s + n[1] * q[1] * s]); });
    pts.push(b);
  }
  // Evens the line out the way a hand would draw it (Paolo, 2026-12-07,
  // "smooth out the path like in the reference"): sample it every few
  // pixels, let each point settle towards its neighbours' middle a few
  // dozen times, so kinks and crowded bends spread into long even curves,
  // while the ends and a short stretch through each node hold still (the
  // line still runs through the nodes, at the angle it had); then draw it
  // again through every few samples.
  function relax(pts, nodes, n) {
    var P = spread(curve(pts), function (T) { return Math.max(2, Math.round(T / 6)); }, 48), N = P.length - 1;
    var fix = P.map(function (p, i) { return i < 3 || i > N - 3; });
    nodes.forEach(function (nd) {
      var bi = 0, bd = 1e9;
      P.forEach(function (p, i) { var dd = Math.hypot(p[0] - nd[0], p[1] - nd[1]); if (dd < bd) { bd = dd; bi = i; } });
      for (var k = -3; k <= 3; k++) if (P[bi + k]) fix[bi + k] = true;
    });
    for (var it = 0; it < n; it++) {
      var Q = P.map(function (p) { return p.slice(); });
      for (var j = 1; j < N; j++) if (!fix[j]) {
        Q[j][0] = P[j][0] + .5 * ((P[j - 1][0] + P[j + 1][0]) / 2 - P[j][0]);
        Q[j][1] = P[j][1] + .5 * ((P[j - 1][1] + P[j + 1][1]) / 2 - P[j][1]);
      }
      P = Q;
    }
    var out = [];
    for (var m = 0; m < N; m += 4) out.push(P[m]);
    out.push(P[N]);
    return curve(out);
  }
  function layout() {
    if (!J) return;
    var o = jr.svg.getBoundingClientRect(), W = o.width, H = o.height, wide = window.innerWidth >= 1000;
    if (!W) return;
    var at = function (el) { var r = el.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    var head = at(J.querySelector(".pg-head"));
    var nodes = jr.steps.map(function (st) { var b = at(st.querySelector(".journey__node")); return [b.x + b.w / 2, b.y + b.h / 2]; });
    // The page's own edges, in the ribbon's coordinates.
    var L = -o.left, R = document.documentElement.clientWidth - o.left;
    // Mirrored (Intestino, 2026-12-08): the same route drawn round the
    // nodes as seen in a mirror, then turned back, so it comes in from the
    // right and leaves at the bottom left.
    var mir = J.classList.contains("journey--mirror"), real = nodes;
    var flip = function (p) { return [L + R - p[0], p[1]]; };
    if (mir) nodes = nodes.map(flip);
    var pts = [];
    if (wide) {
      // (Paolo, 2026-12-07, after the "Four steps" reference.) Arcs only,
      // never a straight run, and always round the outside of the words:
      // a dome in from the left edge over 01, a bow out to the right down
      // to 02, a big leaning loop below it, a long sweep across to 03, an
      // S to 04, then a wide U away off the right edge of the page.
      var n1 = nodes[0], n2 = nodes[1], n3 = nodes[2], n4 = nodes[3];
      var g1 = n2[1] - n1[1], g2 = n3[1] - n2[1], g3 = n4[1] - n3[1];
      // One move per stretch, as in the reference: a dome in, one arc
      // out to the right down to 02, the loop, one long curve to 03, one
      // arc to 04, one wide U out.
      // (Over the top of 01 and straight down out of it, clear of its
      // words, before the arc swings out.)
      var crest = Math.max(n1[1] - 190, head.y + head.h + 45);
      pts.push([L - 80, n1[1] + 230], [(L + n1[0]) / 2 - 60, crest], [n1[0] - 50, Math.max(n1[1] - 120, crest + 30)], n1);
      pts.push([n1[0] + 25, n1[1] + 170], [(n1[0] + n2[0]) / 2 + 125, n1[1] + g1 * .6], n2);
      var s2 = Math.min(190, g2 * .24);
      var lc = [n2[0] - s2 * .35, n2[1] + g2 * .34];
      pts.push([n2[0] - 8, n2[1] + g2 * .16], [lc[0] + s2 * .15, lc[1]], [lc[0] - s2 * .25, lc[1] + s2 * .55],
        [lc[0] - s2 * .95, lc[1] + s2 * .45], [lc[0] - s2 * 1.1, lc[1] - s2 * .2], [lc[0] - s2 * .55, lc[1] - s2 * .6],
        [lc[0] + s2 * .2, lc[1] - s2 * .25], [lc[0] + s2 * .75, lc[1] + s2 * .5]);
      pts.push([(lc[0] + n3[0]) / 2 + 40, (lc[1] + s2 * .5 + n3[1]) / 2 - 30], n3);
      pts.push([Math.max(n3[0], n4[0]) + 100, n3[1] + g3 * .5], n4);
      pts.push([n4[0] + 10, n4[1] + 230], [(n4[0] + R) / 2 + 40, n4[1] + 320], [R + 170, n4[1] + 160]);
    } else {
      // Phones: in from the left edge to 01, then between steps a wide
      // swing out under the words, a loop in the open space and back in to
      // the next node; out off the right edge after 04.
      var f = nodes[0], hb = head.y + head.h;
      // (A small dome in from the left edge, over 01's node, below the lead.)
      var top1 = Math.max(hb + 24, f[1] - 120);
      pts.push([L - 40, f[1] + 10], [L + (f[0] - L) * .45, top1 + 18], [f[0] + 34, top1 + 20], [f[0] + 10, f[1] - 42], f);
      for (var j = 1; j < nodes.length; j++) {
        var a = nodes[j - 1], b = nodes[j], g = b[1] - a[1], tb = at(jr.steps[j - 1]), below = tb.y + tb.h;
        var sz = Math.min(92, W * .22), ly = below + (b[1] - below) * .38, lx = W * .5;
        pts.push([a[0] - 4, below + 40], [lx - sz * 1.1, ly - sz * 1.3]);
        // The same leaning teardrop as the wide loop, in the open space.
        var dd = [.42, .91], nn = [.91, -.42];
        LOOP.forEach(function (q) { pts.push([lx + dd[0] * q[0] * sz + nn[0] * q[1] * sz, ly + dd[1] * q[0] * sz + nn[1] * q[1] * sz]); });
        pts.push([(lx + b[0]) / 2 + 10, (ly + sz * .6 + b[1]) / 2 - 10], b);
      }
      var z = nodes[nodes.length - 1], zb = at(jr.steps[jr.steps.length - 1]);
      pts.push([z[0] - 4, zb.y + zb.h + 60], [W * .3, zb.y + zb.h + 170], [W * .75, zb.y + zb.h + 175], [R + 90, zb.y + zb.h + 90]);
    }
    if (mir) { pts = pts.map(flip); nodes = real; }
    // (Asked again when the fonts land, on load and on a resize: drawn again
    // only if something it hangs from has moved.)
    var key = [].concat.apply([wide, W, H, L, R], pts.concat(nodes)).map(function (v) { return Math.round(v * 2); }).join();
    if (key === jr.key) return;
    jr.key = key;
    var segs = relax(pts, nodes, wide ? 70 : 45), d = pathOf(segs);
    jr.svg.setAttribute("viewBox", "0 0 " + W.toFixed(0) + " " + H.toFixed(0));
    jr.line.setAttribute("d", d); jr.route.setAttribute("d", d);
    jr.line.setAttribute("stroke-width", wide ? 44 : 24); jr.route.setAttribute("stroke-width", wide ? 44 : 24);
    jr.total = jr.line.getTotalLength();
    jr.table = []; var best = -1e9;
    spread(segs, 400, 12).forEach(function (pt, q) { best = Math.max(best, pt[1]); jr.table.push([best, jr.total * q / 400, pt[0], pt[1]]); });
    jr.marks = nodes.map(function (nd) {
      var bestD = 1e9, bl = 0;
      jr.table.forEach(function (t) { var dd = Math.hypot(t[2] - nd[0], t[3] - nd[1]); if (dd < bestD) { bestD = dd; bl = t[1]; } });
      return bl;
    });
    jr.shown = -1; jr.cur = null;
  }
  function lengthFor(y) {
    var t = jr.table, lo = 0, hi = t.length - 1;
    if (y >= t[hi][0]) return jr.total;
    while (lo < hi) { var m = (lo + hi) >> 1; if (t[m][0] < y) lo = m + 1; else hi = m; }
    return t[lo][1];
  }
  var raf = 0;
  function frame() {
    raf = 0;
    var vh = window.innerHeight;
    twirls.forEach(function (tw) {
      var r = tw.getBoundingClientRect();
      var p = reduce ? 1 : clamp((vh * .95 - r.top) / (vh * .5 + r.height * .7));
      tw.style.setProperty("--p", p.toFixed(3));
    });
    // The printed tapes: each curls in from its edge as it comes into view,
    // its words run along it with the scroll, and it drifts a little slower
    // than the page (measured without its own drift).
    if (J && jr.tapes.length) {
      var rs = jr.tapes.map(function (t) { return t.el.getBoundingClientRect(); });
      jr.tapes.forEach(function (t, i) {
        var r = rs[i], top = r.top - t.par;
        if (!r.height || r.bottom < -200 || r.top > vh + 200) return;
        if (!t.period) t.period = t.text.getComputedTextLength() / 5;
        var k = reduce ? 1 : clamp((vh * .92 - top) / (vh * .55));
        k = 1 - Math.pow(1 - k, 3);
        t.el.style.setProperty("--tape", k.toFixed(3));
        if (!reduce) {
          t.par = (top + r.height / 2 - vh / 2) * (window.innerWidth >= 1000 ? -.14 : -.05);
          t.el.style.setProperty("--par", t.par.toFixed(1) + "px");
          if (t.period) t.tp.setAttribute("startOffset", (-((window.scrollY * .3 + i * 90) % t.period)).toFixed(1));
        }
      });
    }
    if (stack.length && !reduce) {
      var sr = stack.map(function (c) { return c.getBoundingClientRect(); });
      stack.forEach(function (c, i) {
        var nx = sr[i + 1], k = 0;
        if (nx) k = clamp((sr[i].top + sr[i].height - nx.top) / Math.max(1, sr[i].height - 16));
        var v = k.toFixed(3);
        if (c._sink !== v) { c._sink = v; c.style.setProperty("--sink", v); }
      });
    }
    if (J && jr.table) {
      var o = jr.svg.getBoundingClientRect();
      // The fill eases towards where the scroll says it should be (about
      // 0.15 s behind), so it glides round the loop instead of jumping.
      var target = reduce ? jr.total : lengthFor(vh * .72 - o.top), now = performance.now();
      if (jr.cur === null || reduce) jr.cur = target;
      else jr.cur += (target - jr.cur) * (1 - Math.exp(-(now - (jr.t || now)) / (window.siteLenis ? 80 : 150)));
      jr.t = now;
      var len = jr.cur;
      if (Math.abs(target - jr.cur) > .5) ask(); else jr.t = 0;
      if (Math.abs(len - jr.shown) >= .5) {
        jr.shown = len;
        jr.line.setAttribute("stroke-dasharray", len.toFixed(1) + " " + (jr.total + 40).toFixed(1));
        jr.steps.forEach(function (st, i) { st.classList.toggle("is-on", len >= jr.marks[i] - 4); });
      }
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
  function relayout() { if (!lay) lay = requestAnimationFrame(function () { lay = 0; layout(); lift(); ask(); }); }
  layout(); lift(); frame();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("load", relayout);
  var w0 = window.innerWidth;
  window.addEventListener("resize", function () { if (window.innerWidth !== w0) { w0 = window.innerWidth; relayout(); } else lift(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  if (J && "ResizeObserver" in window) new ResizeObserver(relayout).observe(J);
})();

/* The way back to Intestino on a condition's page (Paolo, 2026-12-08): the
 * pill comes up once the hero has gone by and steps aside again where the
 * footer comes in. Keyboard users can always reach it.
 */
(function () {
  "use strict";
  var pill = document.querySelector("[data-back]");
  if (!pill) return;
  var hero = document.querySelector(".pg-hero"), main = document.querySelector("main"), raf = 0;
  function frame() {
    raf = 0;
    var vh = window.innerHeight, past = !hero || hero.getBoundingClientRect().bottom < vh * .35;
    var before = !main || main.getBoundingClientRect().bottom > vh - 40;
    pill.classList.toggle("is-shown", past && before);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  pill.addEventListener("focus", function () { pill.classList.add("is-shown"); });
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  ask();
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

/* The condition drawings (tools/illus.mjs): each line draws itself in the
   first time it comes into view. Without this script they stand drawn. */
(function () {
  "use strict";
  var all = document.querySelectorAll(".illus");
  if (!all.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // (The head sets .js-illus before the first paint, so the lines start
  // undrawn; two frames later they draw, so the start state is painted.)
  document.documentElement.classList.add("js-illus");
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      var el = e.target;
      el.getBoundingClientRect();
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-drawn"); }); });
    });
  }, { threshold: .35 });
  [].forEach.call(all, function (el) { seen.observe(el); });
})();

/* The big hero's ribbon (Intestino, Paolo, 2026-12-08, after his sketch):
   in from the right edge, a loop beside Riccardo, behind him and out off
   the left edge under the button; it draws itself in once, on load. */
(function () {
  "use strict";
  var H = document.querySelector(".pg-hero--big"), svg = H && H.querySelector(".hero-big__ribbon");
  if (!svg) return;
  var path = svg.querySelector("path");
  function smooth(pts) {
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d;
  }
  function lay() {
    var o = svg.getBoundingClientRect(), W = o.width;
    if (!W) return false;
    var at = function (sel) { var r = H.querySelector(sel).getBoundingClientRect(); return { l: r.left - o.left, t: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top, w: r.width, h: r.height }; };
    var w2 = at(".hero-big__w--2"), f = at(".hero-big__fig"), btn = at(".pg-hero__cta"), band = at(".hero-big__band");
    if (window.innerWidth < 1000) {
      // Phones (Paolo, 2026-12-08): in from the right edge beside the
      // button, a small loop in the open space above Riccardo's shoulder,
      // down behind him and out off the left edge above the band.
      var gap = f.t - btn.b, ps = Math.min(gap * .52, 76, W * .15), lc = [W * .7, btn.b + gap * .45];
      var mp = [[W + 60, lc[1] - ps * 1.5], [lc[0] + ps * .3, lc[1] - ps * 1.05], [lc[0] - ps, lc[1] - ps * .1],
        [lc[0] - ps * .25, lc[1] + ps * .95], [lc[0] + ps * .9, lc[1] + ps * .3], [lc[0] + ps * .45, lc[1] - ps * .8],
        [lc[0] - ps * .55, lc[1] - ps * .35], [W * .88, f.t + f.h * .3], [f.l + f.w * .55, f.t + f.h * .64],
        [f.l + f.w * .1, f.t + f.h * .6], [-90, f.t + f.h * .48]];
      svg.setAttribute("viewBox", "0 0 " + W.toFixed(0) + " " + o.height.toFixed(0));
      path.setAttribute("d", smooth(mp));
      return true;
    }
    var fl = f.l - f.w * .11, fr = f.r + f.w * .11, R = W, Wr = R - fr;
    // (Spacing follows the ribbon's own thickness, 2026-12-08.)
    var sw = parseFloat(getComputedStyle(path).strokeWidth) || 40;
    var y0 = w2.b + sw * .3, out = btn.b + sw / 2 + 24;
    // (Paolo, 2026-12-08, "improve the ribbon".) A long arc in from the
    // right edge, a wide leaning teardrop (the journey's loop, drawn out
    // along the way), a glide down behind Riccardo and one shallow curve
    // out under the button, rising a little as it leaves the page.
    var sz = Math.min(135, Wr * .26);
    var A = [R + 90, y0 + 10], B = [fr - f.w * .08, out - 60 - sw * .4];
    var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), d = [dx / len, dy / len], n = [d[1], -d[0]];
    var X = [A[0] + dx * .4, A[1] + dy * .4];
    var LOOP = [[-.9, -.06], [0, 0], [.6, .45], [.72, 1.1], [.25, 1.5], [-.4, 1.45], [-.72, .92], [-.45, .3], [.15, -.12], [1, -.18]];
    var pts = [A], lp = LOOP.map(function (q) { return [X[0] + d[0] * q[0] * sz * 1.2 + n[0] * q[1] * sz, X[1] + d[1] * q[0] * sz * 1.2 + n[1] * q[1] * sz]; });
    // (Room to breathe: the loop kept a stroke clear of the page's right
    // edge and of the band below it.)
    var mx = Math.max.apply(null, lp.map(function (q) { return q[0]; })), my = Math.max.apply(null, lp.map(function (q) { return q[1]; }));
    var sx = Math.min(0, R - sw * 1.1 - mx), sy = Math.min(0, band.t + band.h * .3 - sw - my);
    lp.forEach(function (q) { pts.push([q[0] + sx, q[1] + sy]); });
    pts.push(B, [fl + f.w * .45, out + 18], [btn.r + 50, out + 6], [-130, out - 24]);
    svg.setAttribute("viewBox", "0 0 " + W.toFixed(0) + " " + o.height.toFixed(0));
    path.setAttribute("d", smooth(pts));
    return true;
  }
  var go = function () {
    if (!lay()) return;
    requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.add("is-ribboned"); }); });
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  var lw = window.innerWidth;
  window.addEventListener("resize", function () { if (window.innerWidth !== lw) { lw = window.innerWidth; go(); } });
})();

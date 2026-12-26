/* «03 La soluzione»: one ribbon, four promises (Paolo's choice, 2026-12-26).
 *
 * The section holds one screen still (CSS: .solution.is-live) over the
 * finished gallery, and every frame is worked out from the scroll alone, as p,
 * in screens from the gallery's end (it sets off at LEAD, not from nought):
 *   in        the gallery's last ring, in coral, swells until it is the ground
 *             (js/10-stories.js says where it is: window.lastStoryRing)
 *   intro     a cream ribbon goes round Riccardo, who leans out of it
 *   promises  that ribbon turns into a clock (24 to 48 hours), two ribbons
 *             side by side, a fan that opens, a path with four checks
 *   out       the path loops and swells into the page's own cream, where
 *             «Come iniziare» is already waiting
 * Loaded before js/04-ribbon.js, so the section already has its final height
 * when the ribbons measure the page. Without the script, with reduced motion
 * or on a very low screen everything stands in order on coral (the drawings
 * too, when there is a script to draw them).
 */
(function () {
  "use strict";
  var sec = document.querySelector("#metodo.solution");
  if (!sec) return;
  var pin = sec.querySelector(".sol__pin"), cv = sec.querySelector(".sol__ink"), cx = cv && cv.getContext && cv.getContext("2d");
  if (!pin || !cx) return;
  var scene = sec.querySelector(".sol__scene"), mark = scene.querySelector(".sol__mark"), rows = [].slice.call(scene.querySelectorAll("h2 .sol__row > span"));
  var soft = [].slice.call(scene.querySelectorAll(".lead, .sol__actions")), box = scene.querySelector(".sol__portrait"), disc = box.querySelector(".sol__disc"), lift = box.querySelector(".sol__lift"), man = box.querySelector("img");
  var hours = sec.querySelector(".sol__hours"), count = hours.firstChild, next = document.querySelector("#come-iniziare.start");
  var proms = [].slice.call(sec.querySelectorAll(".prom")).map(function (li) {
    return { li: li, label: li.querySelector(".prom__label"), num: li.querySelector(".prom__label b > span"), rows: [].slice.call(li.querySelectorAll("h3 .sol__row > span")), h: li.querySelector("h3"), text: li.querySelector(".prom__text") };
  });
  var mq = function (q) { return !!window.matchMedia && window.matchMedia(q).matches; };
  var reduce = mq("(prefers-reduced-motion: reduce)"), TALL = "(max-width: 999.98px), (max-aspect-ratio: 19/20)";

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ramp(p, a, b) { return clamp((p - a) / (b - a)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }
  function land(t) { return 1 - Math.pow(1 - clamp(t), 3); }

  /* ---------- The figures ---------- */
  // Each one is a line of N points for every strand it is made of; a change
  // of figure moves each point from its place in one to its place in the next.
  var N = 140, PI = Math.PI, CORAL = "#e87c61", DEEP = "#3f243b";
  var CREAM = [255, 248, 238], PLUM = [63, 36, 59], PINK = [246, 217, 205], MAUVE = [141, 90, 104], MID = [81, 57, 79], WARM = [216, 112, 88];
  var STRANDS = [1, 1, 2, 7, 1, 1], WIDTH = [1, 1, .84, .5, .86, .86];
  var PAINT = [[CREAM], [CREAM], [CREAM, PLUM], [PLUM, PINK, MAUVE, CREAM, MID, PINK, CREAM], [CREAM], [CREAM]];
  var BALL = [1.5, 1.05, 1.7, 1.25, 1.6, 1.1, 1.45];

  function cubic(a, b, c, d, t) {
    var u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
  }
  function line(at) { var a = new Float32Array(N * 2); for (var i = 0; i < N; i++) { var q = at(i / (N - 1)); a[2 * i] = q[0]; a[2 * i + 1] = q[1]; } return a; }
  // The same line, its points at equal steps.
  function even(P) {
    var L = [0], i, j = 1;
    for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return line(function (s) {
      var d = s * L[L.length - 1];
      while (j < P.length - 1 && L[j] < d) j++;
      var t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
      return [mix(P[j - 1][0], P[j][0], t), mix(P[j - 1][1], P[j][1], t)];
    });
  }
  // In from the right at `from`, down and to the left into a round loop, over
  // the top, down across itself and away at the lower left. (The way out is
  // the same line walked backwards.)
  function loop(from, x, y, r) {
    var P = [], A = 58 * PI / 180, jx = x + r * Math.cos(A), jy = y + r * Math.sin(A), pull = (from[0] - jx) * .46, i;
    for (i = 0; i <= 40; i++) P.push(cubic(from, [from[0] - pull * .7, from[1] + (jy - from[1]) * .1], [jx + pull, jy - pull / Math.tan(A)], [jx, jy], i / 40));
    for (i = 1; i <= 60; i++) { var a = A + (2 * PI - A) * i / 60; P.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    for (i = 1; i <= 40; i++) P.push(cubic([x + r, y], [x + r, y + r * 1.5], [x + r * .1, y + r * 2.5], [x - r * 3.3, y + r * 3.2], i / 40));
    return P;
  }
  function circle(g, much) { return line(function (s) { var a = -PI / 2 + s * 2 * PI * much; return [g.x + g.R * Math.cos(a), g.y + g.R * Math.sin(a)]; }); }
  // Two ribbons walking one loop side by side.
  function pair(g, side) {
    var u0 = 1.62 * PI, b = g.R * (g.tall ? .64 : .76), a = g.R * (g.tall ? .27 : .3), th = g.tall ? .1 : 1.12, c = Math.cos(th), z = Math.sin(th), off = side * g.w * .5;
    return line(function (s) {
      var u = mix(-u0, u0, s), dx = a - b * Math.cos(u), dy = -b * Math.sin(u), L = Math.hypot(dx, dy) || 1;
      var x = a * u - b * Math.sin(u) - dy / L * off, y = b * Math.cos(u) - b * .12 + dx / L * off;
      return [g.x + x * c - y * z, g.y + x * z + y * c];
    });
  }
  // Seven strands from one stem, opening like a plant.
  function fan(g, j) {
    var k = j - 3, x = g.x + (g.tall ? 0 : g.R * .2), a = (-90 + k * (g.tall ? 23 : 16)) * PI / 180, L = g.R * (g.tall ? 1.5 : 1.66) * (1 - .1 * (j % 2));
    var foot = g.tall ? g.y + g.R * .98 : g.H + 80, stem = g.tall ? g.y + g.R * .7 : g.H * .86, from = g.tall ? g.y + g.R * .5 : g.H * .74;
    var bx = x + k * (g.tall ? g.w * .12 : 7), end = [x + L * Math.cos(a) * (g.tall ? .82 : 1), from + L * Math.sin(a)];
    return line(function (s) { return cubic([bx, foot], [bx, stem], [mix(x, end[0], .25), mix(from, end[1], .55)], end, s); });
  }
  // A path that climbs, over its own small ups and downs.
  function climb(g) {
    var x0 = g.tall ? g.x - g.W / 2 - 50 : g.W * .4, x1 = (g.tall ? g.x + g.W / 2 : g.W) + 70, y0 = g.tall ? g.y + g.R * 1.02 : g.H * 1.08, y1 = g.tall ? g.y - g.R * .84 : g.H * .2;
    return line(function (s) { return [mix(x0, x1, s), mix(y0, y1, g.tall ? s : Math.pow(s, .82)) + Math.sin(s * PI * 6) * g.R * .1]; });
  }

  /* ---------- Layout ---------- */
  var geo = null, live = false, T = null, F = null, LEAD = .24;
  function place(n) { var x = 0, y = 0, w = n.offsetWidth; for (; n && n !== pin; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x: x, y: y, w: w }; }
  function far(a, W, H) {
    var most = 0;
    for (var i = 0; i <= 8; i++) for (var j = 0; j <= 8; j++) most = Math.max(most, near(a, W * i / 8, H * j / 8));
    return most * 2 + 12;
  }
  function near(a, x, y) { var best = 1e9; for (var i = 0; i < N; i++) best = Math.min(best, Math.hypot(a[2 * i] - x, a[2 * i + 1] - y)); return best; }
  function layout() {
    var W = pin.clientWidth, H = pin.clientHeight, tall = mq(TALL), all = cv.clientHeight;
    if (!W || !H) return;
    // (Phones resize as their address bar comes and goes: only a real change counts.)
    var deep = scene.offsetHeight, key = [W, H, tall, deep, window.devicePixelRatio].join();
    if (geo && geo.key === key) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), b = place(box), g = { W: W, H: H, tall: tall };
    cv.width = Math.round(W * dpr); cv.height = Math.round(all * dpr);
    // Where the four figures stand: right of the words, or above them.
    if (tall) {
      var top = place(mark).y + mark.offsetHeight + 16, foot = H;
      proms.forEach(function (q) { foot = Math.min(foot, place(q.h).y); });
      g.w = Math.max(24, Math.min(48, W * .066));
      g.R = Math.min(W * .36, (foot - top - g.w) / 2 - 6); g.x = W / 2; g.y = (top + foot) / 2 - 4;
    } else { g.R = Math.min(H * .325, W * .195); g.w = Math.min(W * .042, H * .068); g.x = W * .725; g.y = H * .535; }
    // The portrait's own ring: in from the right edge, once round.
    var o = { x: b.x + b.w / 2, y: b.y + b.w / 2, R: b.w / 2 }, r = o.R, A0 = -1.35;
    var round = [], i;
    for (i = 0; i <= 40; i++) round.push(cubic([W + 90, o.y - r * 1.02], [mix(o.x, W, .92), o.y - r * 1.5], [o.x + r * .72, o.y - r * 1.2], [o.x + r * Math.cos(A0), o.y + r * Math.sin(A0)], i / 40));
    for (i = 1; i <= 90; i++) { var a = A0 + 5.68 * i / 90; round.push([o.x + r * Math.cos(a), o.y + r * Math.sin(a)]); }
    F = [[even(round)], [circle(g, .995)], [pair(g, 1), pair(g, -1)], [0, 1, 2, 3, 4, 5, 6].map(function (j) { return fan(g, j); }), [climb(g)],
      [even((tall ? loop([W + 60, H * .2], W * .52, H * .42, W * .2) : loop([W + 80, H * .3], W * .66, H * .46, Math.min(W * .12, H * .19))).reverse())]];
    // (`step`, promise to promise; `D`, the change of figure: what is left, about
    // a third of a screen, the finished drawing and its words stand still. The
    // clock's hand and the four checks take a little longer: so do they.)
    // A text taller than the screen goes up by what is missing, at the speed of the page.
    var over = Math.max(0, Math.round(deep - H)), step = tall ? .65 : .62, D = tall ? .34 : .3, s = 1.3 + over / H, one = s + step + .1, B = [s, one, one + step, one + 2 * step], out = B[3] + D + .44;
    T = { over: over, D: D, B: B, out: out, end: out + .5 };
    geo = { key: key, W: W, H: all, dpr: dpr, g: g, o: o, tall: tall, last: far(F[5][0], W, all) };
    hours.style.left = g.x + "px"; hours.style.top = g.y + "px";
    // (The chapter's name stands where the gallery's own does: it changes as the coral passes over it.)
    var m = place(mark); geo.mark = [m.x + m.w * .5, m.y + mark.offsetHeight / 2, m.w * .5];
    sec.style.setProperty("--hold", (T.end + .02 - LEAD).toFixed(3));
    seen = null;
  }

  /* ---------- Drawing ---------- */
  function trace(c, a, n) { c.beginPath(); c.moveTo(a[0], a[1]); for (var i = 1; i < n; i++) c.lineTo(a[2 * i], a[2 * i + 1]); }
  function tint(a, b, t) {
    // (Cream and plum meet through coral, not through grey.)
    var far = t && Math.abs(a[1] - b[1]) > 90, k = far ? (t < .5 ? t * 2 : t * 2 - 1) : t, x = far && t >= .5 ? WARM : a, y = far && t < .5 ? WARM : b;
    return "rgb(" + [0, 1, 2].map(function (i) { return Math.round(mix(x[i], y[i], k)); }).join() + ")";
  }
  var buf = []; for (var z = 0; z < 7; z++) buf.push(new Float32Array(N * 2));
  // Figure f on its way to the next (t), drawn as far as `grow`.
  function ribbon(c, F, g, f, t, grow, width) {
    var to = Math.min(5, f + 1), n = t ? Math.max(STRANDS[f], STRANDS[to]) : STRANDS[f], pts = Math.max(2, Math.round(N * grow)), j, i, lines = [], paint = [], k = ease(t);
    for (j = 0; j < n; j++) {
      var a = F[f][j % STRANDS[f]], b = F[to][j % STRANDS[to]], q = a;
      if (t) for (q = buf[j], i = 0; i < N; i++) {
        var e = ease(t * 1.45 - .45 * i / (N - 1));
        q[2 * i] = a[2 * i] + (b[2 * i] - a[2 * i]) * e; q[2 * i + 1] = a[2 * i + 1] + (b[2 * i + 1] - a[2 * i + 1]) * e;
      }
      lines.push(q); paint.push(tint(PAINT[f][j % STRANDS[f]], PAINT[to][j % STRANDS[to]], k));
    }
    c.lineCap = c.lineJoin = "round";
    // One soft shadow under them all: a few wide, faint strokes.
    c.save(); c.translate(g.w * .2, g.w * .34); c.strokeStyle = "rgba(122,42,26,.075)";
    for (i = 0; i < 3; i++) { c.lineWidth = width * (.92 + i * .16); lines.forEach(function (q) { trace(c, q, pts); c.stroke(); }); }
    c.restore();
    c.lineWidth = width;
    lines.forEach(function (q, j) { c.strokeStyle = paint[j]; trace(c, q, pts); c.stroke(); });
  }
  function dot(c, x, y, r, fill) { if (r < .4) return; c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); }
  function spot(a, s) { var i = Math.round(s * (N - 1)); return [a[2 * i], a[2 * i + 1]]; }
  // What each figure carries: the hours, the weekly contacts, the foods, the checks.
  function ticks(c, g, w, much, on) {
    for (var i = 0; i < 48; i++) {
      var a = -PI / 2 + i / 24 * PI, r = g.R - w * 1.05;
      c.globalAlpha = on * (i / 48 <= much ? 1 : .3);
      dot(c, g.x + r * Math.cos(a), g.y + r * Math.sin(a), (i % 12 ? .035 : .07) * w + (i % 12 ? .4 : .7), DEEP);
    }
    c.globalAlpha = 1;
  }
  function contacts(c, F, w, on) { for (var i = 0; i < 4; i++) { var q = spot(F[2][0], [.13, .36, .64, .87][i]); dot(c, q[0], q[1], on * w * .2, CORAL); } }
  function foods(c, F, w, on) { for (var j = 0; j < 7; j++) { var q = spot(F[3][j], 1); dot(c, q[0], q[1], on * w * BALL[j], tint(PAINT[3][j], PAINT[3][j], 0)); } }
  function checks(c, F, g, w, on) {
    for (var i = 0; i < 4; i++) {
      var q = spot(F[4][0], g.tall ? .2 + i * .195 : .27 + i * .185), k = on(i), r = k * w * .62;
      if (r < .5) continue;
      dot(c, q[0], q[1], r, DEEP);
      c.strokeStyle = "#fff8ee"; c.lineWidth = r * .2; c.beginPath();
      c.moveTo(q[0] - r * .42, q[1] + r * .04); c.lineTo(q[0] - r * .1, q[1] + r * .34); c.lineTo(q[0] + r * .44, q[1] - r * .3); c.stroke();
    }
  }

  /* ---------- One frame ---------- */
  var said = [], seen = null;
  function set(n, name, v) { var k = n.solSaid || (n.solSaid = {}); if (k[name] !== v) { k[name] = v; n.style[name] = v; } }
  function up(n, y) { set(n, "transform", y ? "translateY(" + y.toFixed(1) + "%)" : "none"); }
  function show(n, o) { set(n, "opacity", o.toFixed(3)); }
  // How many of five spots under the header does this ribbon cover?
  function bar(a, width) { var n = 0; for (var i = 0; i <= 4; i++) if (near(a, geo.W * i / 4, 40) < width / 2) n++; return n > 3; }
  function flag(name, on) { if (said[name] !== on) { said[name] = on; sec.classList.toggle(name, on); } }

  function render(p) {
    var g = geo.g, W = geo.W, H = geo.H, B = T.B, D = T.D, i, f = 0, t = 0;
    cx.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0); cx.clearRect(0, 0, W, H);
    // In: the gallery's last ring closes over the photograph and spreads.
    var k = ramp(p, LEAD, LEAD + .4), ring = window.lastStoryRing && window.lastStoryRing() || { x: W / 2, y: H * .52, r: H * .28, w: g.w * .6 };
    var inner = (ring.r - ring.w / 2) * (1 - ease(k / .62)), outer = ring.r + ring.w / 2 + (Math.hypot(Math.max(ring.x, W - ring.x), Math.max(ring.y, H - ring.y)) - ring.r + 4) * Math.pow(k, 1.6), coral = k >= 1;
    function under(x, y) { var d = Math.hypot(x - ring.x, y - ring.y); return k > 0 && d > inner && d < outer; }
    if (coral) { cx.fillStyle = CORAL; cx.fillRect(0, 0, W, H); }
    else if (k > 0) {
      cx.fillStyle = CORAL; cx.beginPath(); cx.arc(ring.x, ring.y, outer, 0, 2 * PI);
      if (inner > .5) cx.arc(ring.x, ring.y, inner, 0, 2 * PI, true);
      cx.fill();
    }
    // Which figure, and how far to the next.
    B.concat(T.out).forEach(function (b, i) { if (p > b) { f = i; t = ramp(p, b, i < 4 ? b + D : T.end); if (t >= 1) { f = i + 1; t = 0; } } });
    var shift = T.over * ramp(p, 1.02, 1.02 + T.over / g.H), grow = land(ramp(p, .5, .94)), day = f === 4 && t ? ramp(t, .4, 1) : f > 4 ? 1 : 0;
    var hour = ramp(p, B[0] + D * .45, B[0] + D + .1), half = mix(.5, 1, ease(hour)), w = g.w * mix(WIDTH[f], WIDTH[Math.min(5, f + 1)], ease(t));
    var wide = day ? g.w * WIDTH[4] * Math.pow(geo.last / (g.w * WIDTH[4]), Math.pow(day, 1.25)) : w;
    if (f < 2) F[1][0] = circle(g, .995 * (f || t ? half : .5));
    if (day >= 1) { cx.fillStyle = "#fff8ee"; cx.fillRect(0, 0, W, H); }
    else if (grow > 0) {
      cx.save(); if (shift && f === 0) cx.translate(0, -shift * (1 - ease(t)));
      // (Only where the ground has already come.)
      if (!coral) { cx.beginPath(); cx.arc(ring.x, ring.y, outer, 0, 2 * PI); cx.clip(); }
      ribbon(cx, F, g, f, f === 4 ? Math.min(1, t / .56) : t, grow, wide);
      cx.restore();
      var clock = f === 1 ? 1 - ease(t * 2.4) : f === 0 ? ease((t - .55) / .45) : 0;
      if (clock) ticks(cx, g, g.w, half, clock);
      if (f === 1 && t > .7 || f === 2) contacts(cx, F, g.w * WIDTH[2], f === 2 ? 1 - ease(t * 2.6) : land((t - .7) / .3));
      if (f === 2 && t > .72 || f === 3) foods(cx, F, g.w * WIDTH[3], f === 3 ? 1 - ease(t * 2.4) : land((t - .72) / .28));
      if (f === 4) checks(cx, F, g, g.w * WIDTH[4], function (i) { var a = B[3] + D * .82 + i * .05; return land(ramp(p, a, a + .1)) * (1 - ease(t * 4)); });
      show(hours, clock);
      if (clock) { set(hours, "transform", "translate(-50%,-50%) scale(" + mix(.86, 1, clock).toFixed(3) + ")"); var n = String(Math.round(24 + 24 * ease(hour))); if (count.data !== n) count.data = n; }
    }
    if (clock === undefined) show(hours, 0);

    // The words of the intro, and Riccardo.
    var go = B[0], gone = ease(ramp(p, go, go + .15)), quiet = 1 - ramp(p, go, go + .1), rise = land(ramp(p, .62, .98));
    set(scene, "transform", shift ? "translateY(" + (-shift).toFixed(1) + "px)" : "none");
    flag("is-intro", p > .6 && quiet > .3);
    show(mark, (coral || under(geo.mark[0] - geo.mark[2], geo.mark[1]) && under(geo.mark[0] + geo.mark[2], geo.mark[1]) ? 1 : 0) * quiet);
    rows.forEach(function (n, i) { up(n, (1 - land(ramp(p, .66 + i * .05, .88 + i * .05))) * 118 - gone * 122); });
    soft.forEach(function (n, i) { show(n, ramp(p, .8 + i * .05, .94 + i * .05) * quiet); });
    // (He comes up inside the disc once it is open, and leaves with it, whole.)
    set(disc, "transform", "scale(" + (land(ramp(p, .54, .8)) * (1 - gone)).toFixed(4) + ")");
    up(man, (1 - rise) * 34);
    set(lift, "transform", gone ? "scale(" + mix(1, .8, gone).toFixed(4) + ")" : "none");
    show(lift, ramp(p, .62, .72) * (1 - ramp(gone, .1, .7)));

    // The four promises: the words roll in and out behind their own lines.
    proms.forEach(function (q, i) {
      var a = B[i] + D * (i ? .32 : .5), z = i < 3 ? B[i + 1] : T.out, inn = i ? 1 : ramp(p, a, a + .1), off = ease(ramp(p, z, z + .17));
      var here = p > a && off < 1, text = Math.min(ramp(p, a + .08, a + .2), 1 - ramp(p, z, z + .09));
      // (Out of sight, not out of the page: a screen reader reads all four in
      // order wherever the scroll is.)
      show(q.li, here ? 1 : 0);
      if (!here) return;
      show(q.label, inn * (i < 3 ? 1 : 1 - ramp(p, z, z + .1)));
      up(q.num, (1 - land(ramp(p, a, a + .16))) * 110 - off * 112);
      q.rows.forEach(function (n, k) { up(n, (1 - land(ramp(p, a + k * .04, a + .2 + k * .04))) * 118 - off * 122); });
      show(q.text, text);
    });

    // The header takes the ground that is under it; the next chapter waits for the cream.
    window.rlGround("coral", "solution", (coral || [0, 1, 2, 3, 4].filter(function (i) { return under(W * i / 4, 40); }).length > 3) && !(day && (day >= 1 || bar(F[5][0], wide))));
    var over = day >= 1;
    flag("is-over", over);
    if (next) next.classList.toggle("is-held", !over);
  }

  var raf = 0, now = null, then = 0;
  function frame(time) {
    raf = 0;
    if (!live || !geo) return;
    // A little after the scroll, like the gallery, so a wheel's steps never show
    // (half as much where the page itself already glides).
    var y = LEAD - sec.getBoundingClientRect().top / geo.g.H, away = y < -.4 || y > T.end + 1.1, goal = Math.max(-.1, Math.min(T.end + .02, y));
    if (now === null || away) now = goal;
    else now += (goal - now) * (1 - Math.exp(-Math.min(64, then ? time - then : 16.7) / (window.siteLenis ? 35 : 70)));
    if (Math.abs(goal - now) < .0004) now = goal;
    if (now !== seen) { seen = now; render(now); }
    then = now === goal ? 0 : time;
    if (now !== goal) ask();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }

  // Standing still: each promise with its own drawing, finished.
  function still(li, i) {
    var c = li.querySelector("canvas") || li.insertBefore(document.createElement("canvas"), li.firstChild), W = 320, H = 260, d = Math.min(2, window.devicePixelRatio || 1), k = c.getContext("2d");
    c.setAttribute("aria-hidden", "true"); c.className = "prom__still"; c.width = W * d; c.height = H * d; k.setTransform(d, 0, 0, d, 0, 0);
    var g = { W: W, H: H, tall: true, x: W / 2, y: H / 2, R: 100, w: 23 }, F = [[], [circle(g, .995)], [pair(g, 1), pair(g, -1)], [0, 1, 2, 3, 4, 5, 6].map(function (j) { return fan(g, j); }), [climb(g)], []];
    ribbon(k, F, g, i + 1, 0, 1, g.w * WIDTH[i + 1]);
    if (i === 0) { ticks(k, g, g.w, 1, 1); k.fillStyle = DEEP; k.textAlign = "center"; k.textBaseline = "middle"; k.font = "italic 400 74px 'Instrument Serif', serif"; k.fillText("48", g.x - 3, g.y); }
    if (i === 1) contacts(k, F, g.w, 1);
    if (i === 2) foods(k, F, g.w * .5, 1);
    if (i === 3) checks(k, F, g, g.w * .86, function () { return 1; });
  }

  function start() {
    var on = !reduce && window.innerHeight >= 480;
    if (on !== live || !said.set) {
      said.set = true; live = on; geo = null; seen = now = null;
      sec.classList.toggle("is-live", on);
      if (next) next.classList.toggle("is-held", on);
      if (!on) {
        window.rlGround("coral", "solution", false);
        [scene, mark, disc, lift, man, hours].concat(rows, soft).forEach(function (n) { n.removeAttribute("style"); n.solSaid = {}; });
        proms.forEach(function (q, i) { [q.li, q.label, q.num, q.text].concat(q.rows).forEach(function (n) { n.removeAttribute("style"); n.solSaid = {}; }); still(q.li, i); });
      }
    }
    if (live) { layout(); ask(); }
  }
  start();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", start);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (live) start(); else proms.forEach(function (q, i) { still(q.li, i); }); });
  // A link reached with the keyboard comes into view with its words.
  scene.addEventListener("focusin", function () {
    if (!live || !T || seen > .9 && seen < T.B[0]) return;
    var to = sec.getBoundingClientRect().top + window.scrollY + geo.g.H * (1.02 - LEAD + T.over / geo.g.H);
    if (window.siteLenis) window.siteLenis.scrollTo(to, { duration: .8 }); else window.scrollTo(0, to);
  });
})();

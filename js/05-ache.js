/* «02 Ti riconosci?» as a scroll story, and the ribbon that turns into its
 * ground (the turn: Paolo, 2026-12-25); the closing marquee.
 *
 * The section holds one screen still (CSS: .ache.is-live) while the scroll
 * runs through it, as progress p from 0 to 1. The chapter is a sheet of deep
 * plum that turns to cream (Paolo's choices 1 and 2, 2026-12-24):
 *   before 0 the words are already there as the plum closes: they wait for
 *            their place, and light up one by one; the stickers land on theirs
 *   .26–.34  the words leave upwards
 *   .29–.47  the symptoms land scattered, joined by one tangled thread
 *   .34–.69  the beats take turns (the problem and its cost, then «Capire il
 *            perché»); with the cost, the evenings put off land too
 *   .56–.86  the thread comes loose and grows into the ribbon, by the scroll
 *            or pulled by hand; .59–.77 the light opens behind it
 *   .86–1    the calm line holds, on cream, and goes up with the page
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

  /* ---------- On plum ---------- */
  // The header (and the phone's own bar) and the chapter rail take their
  // light colours while they lie on plum. The chapters that bring the plum,
  // this one and the last step (js/08-scenes.js), each say when they are
  // under them; so does the one that brings the coral (js/09-solution.js).
  var root = document.documentElement, theme = document.querySelector('meta[name="theme-color"]'), themeDay = theme ? theme.content : "", grounds = { night: {}, coral: {}, "rail-night": {} };
  window.rlGround = function (what, who, on) {
    grounds[what][who] = on;
    var any = Object.keys(grounds[what]).some(function (k) { return grounds[what][k]; });
    root.classList.toggle("is-" + what, any);
    if (theme) theme.content = root.classList.contains("is-night") ? "#3f243b" : root.classList.contains("is-coral") ? "#e87c61" : themeDay;
  };

  /* ---------- The marquees ---------- */
  [].forEach.call(document.querySelectorAll(".marquee"), function (mq) {
    var svg = mq.querySelector("svg"), band = mq.querySelector(".marquee__band"), tp = mq.querySelector("textPath");
    var ground = mq.querySelector(".marquee__ground");
    var text = mq.querySelector(".marquee__text"), period = 0, shown = false, last = 0, drift = 0, raf = 0;
    var lay = function () {
      var W = svg.clientWidth, H = svg.clientHeight;
      if (!W || !H) return;
      var d = "M" + (-W * .08) + " " + H * .7 +
        " C" + W * .2 + " " + H * 1.02 + " " + W * .42 + " " + H * .02 + " " + W * .66 + " " + H * .34 +
        " S" + W * .98 + " " + H * .62 + " " + W * 1.1 + " " + H * .28;
      band.setAttribute("d", d);
      // (The last one is the edge of the plum: the ground starts under it.)
      if (ground) ground.setAttribute("d", d + " V" + (H + 2) + " H" + (-W * .08) + " Z");
      // (The same words, enough times to fill the widest screen.)
      period = text.getComputedTextLength() / (+text.getAttribute("data-times") || 3);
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
      if (!shown || document.documentElement.classList.contains("is-menu-open")) return;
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
    // Still while the menu covers the page; on again once it closes.
    window.addEventListener("rl:menu", function (e) { if (!e.detail) go(); });
  });

  /* ---------- «Come iniziare»: the path through the four steps ---------- */
  // A ribbon of its own over a pale track, from the left edge into 01, on
  // to 02, one loop, 03 and 04, then a wide U out through the right edge.
  // It draws itself to a reading line as the page scrolls; each node turns
  // dark once the ribbon gets there.
  (function () {
    var sec = document.querySelector("#come-iniziare.start");
    if (!sec) return;
    var svg = sec.querySelector(".start__path"), NS = "http://www.w3.org/2000/svg";
    var steps = [].slice.call(sec.querySelectorAll(".start__step"));
    var nodes = steps.map(function (s) { return s.querySelector(".start__node"); });
    var endEl = sec.querySelector(".start__end");
    if (!svg || nodes.length < 4) return;
    sec.classList.add("is-live");
    function el(name, attrs, parent) {
      var n = document.createElementNS(NS, name);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(n); return n;
    }
    var defs = el("defs", {});
    var grad = el("linearGradient", { id: "start-grad", gradientUnits: "userSpaceOnUse", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#51394f" }, grad);
    el("stop", { offset: ".6", "stop-color": "#8d5a68" }, grad);
    el("stop", { offset: "1", "stop-color": "#e87c61" }, grad);
    var track = el("path", { "class": "start__track" }), rib = el("path", { "class": "start__ribbon" });
    var dot = el("circle", { "class": "start__end-dot", r: 0 });
    var L = 0, samp = [], marks = [], raf = 0;

    function curve(pts) {
      var all = [pts[0]].concat(pts, [pts[pts.length - 1]]), d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
      for (var i = 1; i < all.length - 2; i++) {
        var p0 = all[i - 1], p1 = all[i], p2 = all[i + 1], p3 = all[i + 2];
        d += "C" + [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(function (v) { return v.toFixed(1); }).join(" ");
      }
      return d;
    }
    function layout() {
      var sr = sec.getBoundingClientRect(), W = sr.width, H = sr.height;
      if (!W) return;
      var wide = W >= 760;
      var c = nodes.map(function (n) { var r = n.getBoundingClientRect(); return [r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top]; });
      var er = endEl ? endEl.getBoundingClientRect() : null;
      var pts = [], r = wide ? 70 : 15;
      // The loop, between 02 and 03: round a circle and cross its own way in.
      function loop(a, b, k) {
        // Under 02, left of its words: in down its right side, round
        // clockwise, and out across its own way towards 03.
        var cy = a[1] + (b[1] - a[1]) * k, cx = a[0] - r * (wide ? 1.15 : .9);
        [0, 45, 90, 135, 180, 225, 270, 315].forEach(function (deg) { var t = deg * Math.PI / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); });
      }
      // Waypoints [x, y, direction in degrees (0 = right, 90 = down), handle
      // in, handle out]; handles default to a share of the gap. A ring() is
      // four quarter points of a true circle with the exact arc handles, so
      // the loops come out round rather than hand-drawn.
      var K = .5523;
      function ring(cx, cy, r, from, turn) {
        // from: the angle (deg) where the line meets the circle; turn: +1
        // clockwise on screen, -1 the other way. Returns five points, the
        // last one back where it started, once round.
        var out = [];
        for (var k = 0; k <= 4; k++) {
          var a = (from + turn * 90 * k) * Math.PI / 180;
          out.push([cx + r * Math.cos(a), cy + r * Math.sin(a), from + turn * 90 * k + turn * 90, K * r, K * r]);
        }
        return out;
      }
      var segs = [];
      function trace(way) {
        var d = "M" + way[0][0].toFixed(1) + " " + way[0][1].toFixed(1);
        for (var i = 1; i < way.length; i++) {
          var p = way[i - 1], q = way[i], g = Math.hypot(q[0] - p[0], q[1] - p[1]) * .38;
          var ho = p[4] != null ? p[4] : g, hi = q[3] != null ? q[3] : g;
          var ap = p[2] * Math.PI / 180, aq = q[2] * Math.PI / 180;
          var cc = [p[0] + Math.cos(ap) * ho, p[1] + Math.sin(ap) * ho, q[0] - Math.cos(aq) * hi, q[1] - Math.sin(aq) * hi, q[0], q[1]];
          segs.push([p[0], p[1]].concat(cc));
          d += "C" + cc.map(function (v) { return v.toFixed(1); }).join(" ");
        }
        return d;
      }
      var d, way;
      if (wide) {
        var n1 = c[0], n2 = c[1], n3 = c[2], n4 = c[3];
        // One big round loop between 02 and 03, off to the left: straight
        // down from 02 along its right side, round under and up the left,
        // over the top, and out across its own way towards 03.
        var R = Math.max(72, Math.min(124, W * .078)), lcx = n2[0] - R, lcy = n2[1] + Math.max(R * 1.5, R + 85);
        var lp = ring(lcx, lcy, R, 0, 1);
        way = [
          [-60, n1[1] + W * .03, -52],                // in from the left edge
          [W * .15, n1[1] - W * .075, 0],             // a wide arc over
          [n1[0], n1[1], 58],                         // 01
          [n2[0], n2[1], 88],                         // 02
          [lp[0][0], lp[0][1], 90, null, K * R],      // the loop
          lp[1], lp[2], lp[3],
          [lp[3][0], lp[3][1], 0, K * R, null],
          [n2[0] + W * .11, lcy - R + W * .085, 48],  // down the diagonal into 03
          [n3[0], n3[1], 86],
          [n3[0] + W * .022, n3[1] + W * .095, 108],
          [n4[0], n4[1], 114],                        // 04
          [n4[0] + W * .03, n4[1] + W * .12, 60],     // a wide U
          [n4[0] + W * .2, n4[1] + W * .19, -4],
          [W + 60, n4[1] + W * .085, -26]             // out through the right edge
        ];
      } else {
        // Phones: the zig-zag folded into one column. In from the left edge
        // over 01, down the side of each step's words and across the gap to
        // the next node; between 02 and 03 one round loop in the open, out
        // across its own way; after 04 down past the button and a wide U
        // out through the left edge.
        var tb = steps.map(function (s) { var t = s.querySelector(".start__text"); return (t || s).getBoundingClientRect().bottom - sr.top; });
        var eb = er ? er.bottom - sr.top : c[3][1] + 200;
        var Rp = Math.min(66, W * .17), lcx2 = W * .54, lcy2 = tb[1] + (c[2][1] - tb[1]) * .48;
        var lq = ring(lcx2, lcy2, Rp, 180, -1);
        way = [
          [-60, c[0][1] + 14, -42],                   // in from the left edge
          [c[0][0] + 10, c[0][1] - 66, 4],            // an arc over
          [c[0][0], c[0][1], 96],                     // 01
          [c[0][0], tb[0] + 22, 90],                  // down by its words
          [c[1][0], c[1][1], 90],                     // across to 02
          [c[1][0], tb[1] + 18, 90],
          [lq[0][0], lq[0][1], 90, null, K * Rp],     // the loop
          lq[1], lq[2],
          [lq[3][0], lq[3][1], 180, K * Rp, null],
          [c[2][0], c[2][1], 90],                     // 03
          [c[2][0], tb[2] + 22, 90],
          [c[3][0], c[3][1], 90],                     // 04
          [c[3][0], eb + 6, 90],                      // past the button
          [W * .5, eb + 96, 180],                     // a wide U
          [-60, eb + 30, 205]                         // out through the left edge
        ];
      }
      pts = way;
      d = trace(way);
      svg.setAttribute("width", W); svg.setAttribute("height", H);
      svg.setAttribute("viewBox", "0 0 " + W.toFixed(0) + " " + H.toFixed(0));
      grad.setAttribute("y1", c[0][1]); grad.setAttribute("y2", c[3][1] + 200);
      var sw = wide ? Math.max(24, Math.min(40, W * .026)) : 22, last = pts[pts.length - 1];
      dot.setAttribute("cx", last[0]); dot.setAttribute("cy", last[1]); dot.setAttribute("r", 0);
      track.setAttribute("d", d); rib.setAttribute("d", d);
      track.setAttribute("stroke-width", sw); rib.setAttribute("stroke-width", sw);
      L = rib.getTotalLength();
      // Samples along the length, each holding the lowest point so far, so
      // the drawn length for a reading line is one search away. Measured
      // here from the curve's own numbers (asking the browser for points
      // along the path is slow).
      var pp = [], acc = 0, px = segs[0][0], py = segs[0][1];
      pp.push([0, px, py]);
      segs.forEach(function (g) {
        for (var j = 1; j <= 24; j++) {
          var t = j / 24, u = 1 - t, a0 = u * u * u, a1 = 3 * u * u * t, a2 = 3 * u * t * t, a3 = t * t * t;
          var x = a0 * g[0] + a1 * g[2] + a2 * g[4] + a3 * g[6], y = a0 * g[1] + a1 * g[3] + a2 * g[5] + a3 * g[7];
          acc += Math.hypot(x - px, y - py); px = x; py = y; pp.push([acc, x, y]);
        }
      });
      var sc = acc ? L / acc : 1, lo = -1e9;
      samp = pp.map(function (q) { lo = Math.max(lo, q[2]); return [q[0] * sc, lo]; });
      // Where along the path each node sits.
      marks = c.map(function (q) {
        var best = 0, bd = 1e9;
        pp.forEach(function (p) { var dd = Math.hypot(p[1] - q[0], p[2] - q[1]); if (dd < bd) { bd = dd; best = p[0] * sc; } });
        return best;
      });
      rib.style.strokeDasharray = L.toFixed(1) + " " + (L + 10).toFixed(1);
      ask();
    }
    // The draw leads: it reaches for a line low on the screen, and the
    // ribbon eases after it rather than jumping with each scroll step.
    var shown = -1;
    function frame() {
      raf = 0;
      if (!L) return;
      var want = L;
      if (!reduce) {
        var line = window.innerHeight * .9 - sec.getBoundingClientRect().top;
        var a = 0, b = samp.length - 1;
        if (samp[0][1] > line) want = 0;
        else if (samp[b][1] <= line) want = L;
        else { while (b - a > 1) { var m = (a + b) >> 1; if (samp[m][1] <= line) a = m; else b = m; } want = samp[a][0]; }
      }
      shown = shown < 0 || reduce ? want : shown + (want - shown) * .12;
      if (Math.abs(want - shown) < .5) shown = want; else ask();
      rib.style.strokeDashoffset = (L - shown).toFixed(1);
      dot.style.opacity = shown >= L - 1 ? 1 : 0;
      steps.forEach(function (s, i) { s.classList.toggle("is-reached", shown >= marks[i] - 2); });
    }
    function ask() { if (!raf) raf = requestAnimationFrame(frame); }
    var lw = window.innerWidth;
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", function () { if (window.innerWidth !== lw) { lw = window.innerWidth; layout(); } else ask(); });
    window.addEventListener("load", layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();
  })();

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
          w.className = "ache__w"; w.textContent = part; w.style.setProperty("--d", words.length * 32 + "ms");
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

  /* «Il filo» (awards pass, 2026-12-24: Paolo's choices 1 and 2). The chapter
     is a sheet of deep plum. The symptoms land on it joined by one tangled
     thread: a real string of points (canvas), each held by a spring to its
     place on the tangle and tied to its neighbours, so it trails the scroll,
     gives way to the cursor and can be pulled. From .56 the scroll loosens it
     from the left: it lies down into one calm line and grows into the page's
     ribbon, the symptoms fall in beside it, and the light opens behind it
     from the point where it comes in (.ache__day, a cream copy of the chapter
     clipped to a growing circle). Pulling the thread moves the page's own
     scroll on, so hand and scroll always tell the same story. On wide screens
     the line runs across; on narrow ones it runs down, so the stickers keep
     their room. It leaves by the right edge; the gallery picks it up. */
  var cv = document.createElement("canvas"), cx = cv.getContext("2d");
  if (!cx) { sec.classList.remove("is-live"); return; }
  cv.className = "ache__thread"; cv.setAttribute("aria-hidden", "true");
  var day = document.createElement("div");
  day.className = "ache__day"; day.setAttribute("aria-hidden", "true"); day.inert = true;
  var eyebrow = sec.querySelector(".ache__eyebrow"), beatBox = sec.querySelector(".ache__beats");
  if (eyebrow) day.appendChild(eyebrow.cloneNode(true));
  day.appendChild(beatBox.cloneNode(true));
  var dayBeats = [].slice.call(day.querySelectorAll(".ache__beat"));
  day.querySelectorAll("a").forEach(function (a) { a.removeAttribute("href"); a.removeAttribute("data-open-quiz"); });
  var tip = document.createElement("p");
  tip.className = "ache__pull"; tip.setAttribute("aria-hidden", "true");
  tip.innerHTML = 'Tira il filo<svg viewBox="0 0 60 44" focusable="false"><path d="M54 4C50 24 34 34 10 34M20 25L9 34l12 7"/></svg>';
  // Where to take hold: a bead on the thread, by the words. The thread gives
  // a small tug there when they appear, so it shows that it can be pulled.
  var bead = document.createElement("span");
  bead.className = "ache__bead"; bead.setAttribute("aria-hidden", "true");
  [day, cv, bead, tip].forEach(function (n) { pin.appendChild(n); });
  var beadAt = 0, asked = false, tugs = 0, tugging = 0;
  function tug() {
    clearTimeout(tugging);
    if (!asked || grab >= 0 || tugs > 2) return;
    tugs++;
    for (var q = -16; q <= 16; q++) if (beadAt + q > 0 && beadAt + q < N - 1) { var f = 1 - Math.abs(q) / 17; vx[beadAt + q] -= 260 * f; vy[beadAt + q] += 520 * f; }
    ask();
    tugging = setTimeout(tug, 2600);
  }
  function invite(on) {
    if (on === asked) return;
    asked = on; tip.classList.toggle("is-on", on); bead.classList.toggle("is-on", on);
    if (on) { tugs = 0; tugging = setTimeout(tug, 420); } else clearTimeout(tugging);
  }

  // The stickers. `late` ones arrive with the cost beat (concept B,
  // 2026-12-05). Their scattered places are fractions of the free space:
  // across, and down between the eyebrow and the beats. `wide` places on wide
  // screens, `tall` on narrow ones (null: not shown there).
  var SYMS = [
    { t: "Ciclo irregolare", wide: [.04, .34], tall: [.16, .12] },
    { t: "Acne", wide: [.22, .88], tall: [.7, .24] },
    { t: "Cena fuori", late: "rimandata", wide: [.3, .06], tall: [.24, .4] },
    { t: "Stanchezza", wide: [.5, .6], tall: [.74, .58] },
    { t: "La bilancia ferma", wide: [.62, .14], tall: null },
    { t: "Aperitivo", late: "rimandato", wide: [.82, .92], tall: [.26, .78] },
    { t: "Un’altra dieta da capo", wide: [.96, .42], tall: [.66, .98] }
  ];
  // How the tangle runs: numbers are stickers (in the order shown), pairs are
  // stray turns between them, as fractions of the free space.
  var TANGLE = {
    wide: [0, [.15, .16], 3, [.36, .86], [.27, 1.02], 1, [.12, .4], [.2, .02], 2, [.5, .36], [.56, .16], 4, [.72, .5], [.6, .98], [.44, .7], [.62, .42], [.78, .72], 5, [.93, .8], [.86, .2], [.76, .14], [.8, .46], 6],
    tall: [0, [.6, .2], [.93, .1], [.96, .3], 1, [.3, .22], [.05, .34], [.2, .5], 2, [.62, .36], [.92, .44], 3, [.52, .72], [.4, .56], [.06, .66], 4, [.6, .72], [.95, .78], [.88, 1.02], 5],
    tight: [0, [.6, .2], [.93, .1], [.96, .34], 1, [.3, .3], [.05, .56], [.3, .74], 2, [.9, .6], [.94, .84], [.84, 1.02], 3]
  };
  var tags = SYMS.map(function (s) {
    var el = document.createElement("span");
    el.className = "sticker ache__sym" + (s.late ? " ache__sym--late" : "");
    el.setAttribute("aria-hidden", "true");
    el.textContent = s.t;
    if (s.late) { var em = document.createElement("em"); em.textContent = s.late; el.appendChild(document.createTextNode(" ")); el.appendChild(em); }
    pin.appendChild(el);
    return { s: s, el: el, w: 0, h: 0 };
  });

  var N = 180, F = function () { return new Float32Array(N); };
  var kx = F(), ky = F(), lx = F(), ly = F();      // the tangle and the calm line
  var px = F(), py = F(), vx = F(), vy = F();      // where the string is, and its speed
  var gx = F(), gy = F(), ox = F(), oy = F(), loose = F();

  // A smooth curve through points (Catmull-Rom; `before` and `after` set the
  // tangent at each end), as N points evenly spaced along its length. Gives
  // back which of the N sits at each of the points it went through.
  function lay(pts, before, after, X, Y, turn) {
    var all = [before].concat(pts, [after]), T = [[0, pts[0][0], pts[0][1]]], cum = [0], L = 0, i, j;
    for (i = 1; i < all.length - 2; i++) {
      var a = all[i - 1], b = all[i], c = all[i + 1], d = all[i + 2];
      for (j = 1; j <= 24; j++) {
        var t = j / 24, t2 = t * t, t3 = t2 * t, q = T[T.length - 1];
        var x = .5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3);
        var y = .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3);
        L += Math.hypot(x - q[1], y - q[2]); T.push([L, x, y]);
      }
      cum.push(L);
    }
    for (i = 0, j = 1; i < N; i++) {
      var want = L * i / (N - 1);
      while (j < T.length - 1 && T[j][0] < want) j++;
      var p0 = T[j - 1], p1 = T[j], f = (want - p0[0]) / ((p1[0] - p0[0]) || 1);
      X[i] = p0[1] + (p1[1] - p0[1]) * f; Y[i] = p0[2] + (p1[2] - p0[2]) * f;
    }
    // Every turn a little rounder (the ends stay put).
    for (j = 0; j < turn; j++) for (i = 1; i < N - 1; i++) { X[i] += ((X[i - 1] + X[i + 1]) / 2 - X[i]) * .6; Y[i] += ((Y[i - 1] + Y[i + 1]) / 2 - Y[i]) * .6; }
    return cum.map(function (v) { return Math.round(v / (L || 1) * (N - 1)); });
  }

  function rgb(c) { var m = c.charAt(0) === "#" ? c.match(/\w\w/g).map(function (h) { return parseInt(h, 16); }) : c.match(/[\d.]+/g).slice(0, 3).map(Number); return m; }
  function blend(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }
  // The thread is drawn in solid colours: see-through ones would show a dot
  // wherever two of its pieces meet.
  var THIN_NIGHT = rgb("#bfa9b3"), THIN_DAY = rgb("#a9949d"), DUSK = rgb("#91607c"), MID = rgb("#a8606a"), CORAL = rgb("#e87c61"), NIGHT = rgb("#3f243b"), first = rgb("#5f364c");

  var geo = null;
  function layout() {
    var W = pin.clientWidth, H = pin.clientHeight;
    if (!W || !H) return;
    var lw = W >= 1180 ? Math.min(58, W * .046) : 28, across = W >= 1000;
    // The free space: below the eyebrow, above the tallest beat.
    var bt = H, pr = pin.getBoundingClientRect();
    beats.forEach(function (b) { bt = Math.min(bt, b.getBoundingClientRect().top - pr.top); });
    var et = eyebrow ? eyebrow.getBoundingClientRect().bottom - pr.top : 60;
    // (On a very low screen everything keeps closer.)
    var snug = H < 640, zt = Math.max(et + (snug ? 16 : 34), snug ? 0 : H * .12), zb = Math.max(zt + (snug ? 110 : 160), bt - (snug ? 14 : across ? 40 : 30));
    // A phone on its side: the beats keep the left half, the thread the right.
    var low = !across && W > 600 && H < 460, X0 = low ? Math.round(W * .5) : 0;
    if (low) { zt = 26; zb = H - 14; }
    tags.forEach(function (g) { g.w = g.el.offsetWidth || g.w; g.h = g.el.offsetHeight || g.h; });
    // (On the smallest screens the evenings put off stay out: no room.)
    var tight = !across && zb - zt < 230, flat = tight && !low;
    if (across && snug) lw = Math.max(18, Math.min(lw, zb - zt - 86));
    var list = tags.filter(function (g) { var on = across ? g.s.wide : g.s.tall && !(tight && g.s.late); g.el.style.display = on ? "" : "none"; return on; }), n = list.length;
    // Phones resize as their address bar comes and goes: only a real change
    // lays the thread out again.
    var now = [W, H, lw, zt, zb].concat(list.map(function (g) { return g.w; })).join();
    if (geo && geo.key === now) return;
    var ln = [], sc = [], side = [], pre, post, before, after, stray, zone = zb - zt;
    if (across) {
      var x0 = Math.max(W * .13, 40 + list[0].w / 2), x1 = Math.min(W * .86, W - 60 - list[n - 1].w / 2);
      var mid = zt + zone * .5, xs = x1 - x0;
      list.forEach(function (g, i) {
        ln.push([x0 + xs * i / (n - 1), mid]);
        sc.push([x0 + xs * g.s.wide[0], zt + g.h / 2 + (zone - g.h) * g.s.wide[1]]);
        side.push([0, (i % 2 ? 1 : -1) * (lw / 2 + 12 + g.h / 2)]);
      });
      // In at the left edge, out at the right (Paolo, 2026-12-05).
      pre = [[-lw * 2, mid - 46], [x0 * .45, mid - 12]]; post = [[x1 + (W - x1) * .45, mid], [W + lw * 2, mid]];
      before = [-lw * 2 - 120, mid - 70]; after = [W + lw * 2 + 120, mid];
      stray = function (f) { return [x0 + xs * f[0], zt + zone * f[1]]; };
    } else if (flat) {
      // The smallest phones: no room to run down, so it runs across, two
      // labels above and two below.
      var my = zt + zone * .5;
      list.forEach(function (g, i) {
        ln.push([W * [.22, .32, .68, .7][i], my]);
        sc.push([12 + g.w / 2 + (W - 34 - g.w) * g.s.tall[0], zt + g.h / 2 + (zone - g.h) * g.s.tall[1]]);
        side.push([0, (i % 2 ? 1 : -1) * (lw / 2 + 9 + g.h / 2)]);
      });
      pre = [[-lw * 2, my - 24], [W * .09, my - 5]]; post = [[W * .88, my], [W + lw * 2, my]];
      before = [-lw * 2 - 100, my - 34]; after = [W + lw * 2 + 100, my];
      stray = function (f) { return [W * f[0], zt + zone * f[1]]; };
    } else {
      // Down the middle of the space left of the lane; labels either side.
      var ax = Math.round((X0 + W) / 2), y0 = zt + (low ? 20 : 64), y1 = zb - (low ? 70 : 56), ys = y1 - y0, room = W - 10;
      list.forEach(function (g, i) {
        ln.push([ax, y0 + ys * i / (n - 1)]);
        sc.push([X0 + 12 + g.w / 2 + (room - X0 - 24 - g.w) * g.s.tall[0], zt + g.h / 2 + (zone - g.h) * g.s.tall[1]]);
        // Long labels on the side with room for them.
        var right = ax + lw / 2 + 10 + g.w <= room, l = ax - lw / 2 - 10 - g.w >= X0 + 6;
        var s = (i % 2 ? 1 : -1); if (s > 0 && !right) s = -1; if (s < 0 && !l) s = 1;
        side.push([s * (lw / 2 + 10 + g.w / 2), 0]);
      });
      // In at the left edge, down the column, out at the right.
      pre = [[-lw * 2, y0 - 70], [ax * .5, y0 - 58]];
      post = [[ax + 16, y1 + 44], [ax + (W - ax) * .55, y1 + 70], [W + lw * 2, y1 + 76]];
      before = [-lw * 2 - 100, y0 - 74]; after = [W + lw * 2 + 100, y1 + 76];
      if (low) { pre = [[ax - 90, -lw * 2], [ax - 40, 8]]; before = [ax - 110, -lw * 2 - 60]; post[0] = [ax + 16, y1 + 26]; post[1][1] = y1 + 44; post[2][1] = after[1] = y1 + 48; }
      stray = function (f) { return [X0 + (W - X0) * f[0], zt + zone * f[1]]; };
    }
    var run = TANGLE[across ? "wide" : tight ? "tight" : "tall"], first0 = pre[0], last0 = post[post.length - 1];
    var way = [first0].concat(run.map(function (q) { return typeof q === "number" ? sc[q] : stray(q); }), [last0]);
    var held = lay(way, before, after, kx, ky, 26), slots = lay(pre.concat(ln, post), before, after, lx, ly, across ? 0 : 44);
    var hold = list.map(function (g, i) { return held[run.indexOf(i) + 1]; });
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // The light opens where the thread comes in, and has to reach the far corner.
    var sun = low ? [ax - 70, 0] : [0, pre[1][1] - 14];
    geo = { key: now, W: W, H: H, dpr: dpr, lw: lw, thin: across ? 2.2 : 1.8, list: list, side: side, hold: hold, slot: slots.slice(pre.length, pre.length + n), sun: sun, reach: Math.hypot(Math.max(sun[0], W - sun[0]), Math.max(sun[1], H - sun[1])) + 4 };
    var tp = stray(across ? [.95, .02] : [.66, -.02]);
    tip.style.transform = "translate(" + tp[0].toFixed(0) + "px," + tp[1].toFixed(0) + "px) translate(-50%,-50%) rotate(-3deg)";
    // The bead: the spot on the thread the arrow points at, clear of the stickers.
    var bx = tp[0] - (across ? 74 : 58), by = tp[1] + (across ? 52 : 46), near = 1e9;
    for (var q = 8; q < N - 8; q++) {
      var clear = 1e9; for (var z = 0; z < list.length; z++) clear = Math.min(clear, Math.abs(kx[q] - kx[hold[z]]) / 1.6 + Math.abs(ky[q] - ky[hold[z]]));
      var dd = Math.hypot(kx[q] - bx, ky[q] - by) + (clear < 44 ? 400 : 0);
      if (dd < near) { near = dd; beadAt = q; }
    }
    lastP = -1; fresh = true; // (a new layout is drawn even where the scroll has not moved)
  }

  var top = 72, run = 1, raf = 0, lastP = -1, fresh = true, lastT = 0, moving = false;
  var inked = false, calm = 0, hand = null, grab = -1, pulled = false, goal = 0, wasNight = null, wasRail = null, wasTurning = false, light = 0, reveal = 0;
  function measure() {
    top = parseFloat(getComputedStyle(pin).top) || 0;
    run = Math.max(1, sec.offsetHeight - pin.offsetHeight);
    if (turn) turn.lay();
    layout();
  }
  var said = {};
  function set(name, v) { if (said[name] !== v) { said[name] = v; sec.style.setProperty(name, v); } }
  /* The turn (Paolo, 2026-12-25, after two26). The ribbon comes back in from
     the left, where the credentials' own went out, runs down the margin beside
     the review (phones have none: there it comes in under the cards), sweeps
     across to the right, loops over itself and swells until it is the ground
     of this chapter, which scrolls in over it with no edge to see. It lives in
     the page, inside the proof, so it never slips against it; the scroll only
     sets how much is drawn and how wide. Everything is timed by where the foot
     of the cards stands on the screen (`foot`, in screens); while there are no
     cards yet, the foot of the review. */
  var turn = (function () {
    var svg = document.querySelector(".turn"), proof = svg && svg.closest(".proof"), cards = proof && (proof.querySelector(".praise__all") || proof.querySelector(".reviews") || proof.querySelector(".praise"));
    if (!cards) return null;
    var path = svg.querySelector("path"), band = svg.querySelector("linearGradient"), stops = band.querySelectorAll("stop"), t = null, drawn = -1, wide = -1;
    root.classList.add("has-turn");
    function far(x, y) {
      var best = 1e9;
      for (var i = 0; i < t.pts.length; i++) best = Math.min(best, Math.hypot(t.pts[i][0] - x, t.pts[i][1] - y));
      return best;
    }
    function lay() {
      var box = proof.getBoundingClientRect(), W = box.width, V = window.innerHeight, big = W >= 1000;
      if (!W) return;
      var foot = cards.getBoundingClientRect().bottom - box.top, end = box.height, key = [W, Math.round(foot), Math.round(end), big ? V : 0].join();
      if (t && t.key === key) return;
      var first = proof.querySelector(".praise").getBoundingClientRect().top - box.top - foot;
      // (Phones resize as their address bar comes and goes: their room is in svh.)
      if (!big) V = (end - foot) / .58;
      // Set out as if it came from the right (`add` mirrors it): one long sweep
      // down and to the left that runs into the foot of a round loop, up its
      // far side, over the top, down across itself and away to the side.
      var w = big ? Math.min(150, W * .078) : Math.max(42, W * .115), P = [], mark = {}, i;
      var r = big ? Math.min(W * .13, V * .2) : W * .19, xa = W * (big ? .36 : .34), ya = w / 2 + V * (big ? .07 : .115) + r;
      var x0 = big ? W * .935 : W, y0 = big ? Math.max(first * .34, V * -.05) : V * .03; // (It turns only below the reviews.)
      // Short straight steps joined round: a plain polyline still swells
      // cleanly when it is far wider than its own turns.
      function add(x, y) { x = W - x; y += foot; var q = P[P.length - 1]; P.push([x, y, q ? q[2] + Math.hypot(x - q[0], y - q[1]) : 0]); }
      function here(name) { mark[name] = P[P.length - 1][2]; }
      function curve(a, b, c, d) {
        for (var k = 1; k <= 28; k++) { var u = k / 28, v = 1 - u, n = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
          add(n[0] * a[0] + n[1] * b[0] + n[2] * c[0] + n[3] * d[0], n[0] * a[1] + n[1] * b[1] + n[2] * c[1] + n[3] * d[1]); }
      }
      function arc(from, to, name) { for (var k = 1; k <= 20; k++) { var a = (from + (to - from) * k / 20) * Math.PI / 180; add(xa + r * Math.cos(a), ya + r * Math.sin(a)); } here(name); }
      var fall = big ? y0 - first + V * .05 : V * .07, lean = big ? W - x0 + w * .8 : w * .9;
      for (i = 12; i >= 0; i--) { add(x0 + lean * i * i / 144, y0 - fall * i / 12); if (i === 12) here("in"); }
      here("mid");
      var A = 58 * Math.PI / 180, jx = xa + r * Math.cos(A), jy = ya + r * Math.sin(A), pull = (x0 - jx) * .46;
      curve([x0, y0], [x0, y0 + (jy - y0) * .56], [jx + pull, jy - pull / Math.tan(A)], [jx, jy]);
      here("join");
      arc(58, 180, "side"); arc(180, 270, "top"); arc(270, 360, "down");
      // (Past itself it carries on the way it was going, like a coaster's loop.)
      curve([xa + r, ya], [xa + r, ya + r * 1.5], [xa + r * .1, ya + r * 2.5], [xa - r * 3.3, ya + r * 3.2]); here("out");
      // Which point of the line is reached when.
      var when = big ? [[.88 - first / V, "in"], [.8 - y0 / V, "mid"], [.69, "join"], [.635, "side"], [.59, "top"], [.54, "down"], [.45, "out"]]
        : [[.99, "in"], [.85, "join"], [.79, "side"], [.73, "top"], [.67, "down"], [.58, "out"]];
      // Coral where it comes in, the chapter's plum by the time it loops.
      [["x1", P[0][0]], ["y1", P[0][1]], ["x2", W - jx], ["y2", jy + foot]].forEach(function (k) { band.setAttribute(k[0], k[1].toFixed(1)); });
      t = { pts: P };
      t.key = key; t.W = W; t.foot = foot; t.w = w; t.when = when.map(function (k) { return [k[0], mark[k[1]] / mark.out]; });
      t.from = big ? .54 : .69; t.to = big ? .13 : .2;
      // (From here on the next chapter's words have the screen: how far its top still is.)
      t.room = t.to * V + end - foot;
      // How wide it has to get: to the farthest corner of the screen it fills,
      // and on down to where the chapter's own ground begins.
      var most = 0, from = -t.to * V, to = Math.max(from + V, end - foot);
      for (i = 0; i <= 8; i++) for (var j = 0; j <= 8; j++) most = Math.max(most, far(W * i / 8, foot + from + (to - from) * j / 8));
      t.full = most * 2 + 12; t.V = V;
      path.setAttribute("d", "M" + t.pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"));
      drawn = wide = -1;
    }
    // How many of five spots across the screen, at height y, are on the ribbon?
    function across(y) { var n = 0; for (var i = 0; i <= 4; i++) if (far(t.W * i / 4, y) < wide / 2) n++; return n; }
    function move() {
      if (!t) return { bar: false, rail: false, full: false };
      var V = window.innerHeight, top = proof.getBoundingClientRect().top, foot = (top + t.foot) / t.V, w = t.when, n = w.length, d = 1, i;
      if (foot >= w[0][0]) d = 0;
      else for (i = 1; i < n; i++) if (foot > w[i][0]) { d = w[i - 1][1] + (w[i][1] - w[i - 1][1]) * (w[i - 1][0] - foot) / (w[i - 1][0] - w[i][0]); break; }
      d = Math.round(d * 2000) / 2000;
      if (d !== drawn) {
        drawn = d;
        path.style.visibility = d ? "" : "hidden";
        path.style.strokeDasharray = d < 1 ? d + " 2" : "none";
      }
      var size = Math.round(t.w * Math.pow(t.full / t.w, Math.pow(clamp((t.from - foot) / (t.from - t.to)), 1.25)) * 2) / 2;
      if (size !== wide) {
        wide = size;
        path.style.strokeWidth = size + "px";
        // As it swells the coral goes: one plain plum well before it is full.
        var k = clamp((size / t.w - 1) / 1.4);
        path.style.stroke = k < 1 ? "" : "#3f243b";
        stops[0].style.stopColor = css(blend(CORAL, NIGHT, k)); stops[1].style.stopColor = css(blend(MID, NIGHT, k));
      }
      if (foot > t.from) return { bar: false, rail: false, full: false };
      return { bar: across(60 - top) >= 4, rail: Math.max(far(18, V / 2 - 80 - top), far(18, V / 2 + 80 - top)) < wide / 2, full: foot <= t.to };
    }
    if ("ResizeObserver" in window) new ResizeObserver(function () { lay(); ask(); }).observe(proof);
    return { lay: lay, move: move, room: function () { return t ? t.room : 1; } };
  })();
  // Whole pictures: the words lit, the tangle with its words, the calm line on
  // cream (js/03-rest.js: where the scene goes when the page stops between two).
  var rest = window.rlRest ? window.rlRest() : null;
  // With the ribbon bringing the plum the words are read on the way in: the
  // story sets off a little later.
  var START = turn ? .12 : 0, lastPre = -1;
  if (rest) rest.gaps = [[START + .002, .225, 1], [.255, .562], [.57, .87]];
  function night(on) {
    if (on === wasNight) return;
    wasNight = on;
    window.rlGround("night", "ache", on);
  }

  // Everything the scroll decides.
  // (`pre`: from the plum closing, 0, to the chapter in its place, 1.)
  function story(p, pre) {
    var i;
    title.classList.toggle("is-lit", pre > .3);
    set("--cue-o", (ramp(pre, .5, .8) * (1 - ramp(p, START, START + .04))).toFixed(3));
    // The twirls beside the words draw with the first stretch of scroll.
    set("--twirl", ease(ramp(p, START, START + .09)).toFixed(3));
    set("--twirl-r", ease(ramp(p, START + .01, START + .1)).toFixed(3));
    // ...and as the words leave they unwind, running out at their far end.
    set("--twirl-out", ease(ramp(p, .22, .36)).toFixed(3));
    var out = ease(ramp(p, .26, .335));
    set("--words-o", (ramp(pre, 0, .2) * (1 - out)).toFixed(3));
    set("--words-y", (-70 * out).toFixed(1) + "px");
    set("--words-s", (1 - .06 * out).toFixed(3));

    // .29–.47 the thread runs from sticker to sticker; .56–.86 it comes
    // loose, from the left; .59–.77 the light opens.
    reveal = ease(ramp(p, .29, .47));
    var s = ramp(p, .56, .86);
    for (i = 0; i < N; i++) {
      var k = loose[i] = ease(clamp(s * 1.45 - i / (N - 1) * .45));
      gx[i] = kx[i] + (lx[i] - kx[i]) * k; gy[i] = ky[i] + (ly[i] - ky[i]) * k;
    }
    light = ease(ramp(p, .59, .77)) * geo.reach;
    day.style.clipPath = "circle(" + light.toFixed(1) + "px at " + geo.sun[0].toFixed(1) + "px " + geo.sun[1].toFixed(1) + "px)";
    sec.classList.toggle("is-dawn", light > 0);
    sec.classList.toggle("is-day", light >= geo.reach);
    geo.list.forEach(function (t, j) {
      var from = t.s.late ? .5 : .295, span = t.s.late ? .06 : .1;
      var on = p >= from + span * j / Math.max(1, geo.list.length - 1), h = geo.hold[j];
      // Each one that lands makes the thread jump.
      if (on && !t.on && !fresh) for (var q = -7; q <= 7; q++) if (h + q > 0 && h + q < N - 1) vy[h + q] += 190 * (1 - Math.abs(q) / 8);
      t.on = on;
      t.el.classList.toggle("is-on", on);
      t.el.classList.toggle("is-threaded", loose[h] > .85);
    });
    invite(!pulled && p > .43 && p < .6);

    // The beats take turns from .34 to .69 (the last one stays while the
    // line settles), however many there are.
    var onB = -1, nb = beats.length;
    for (i = 0; i < nb; i++) if (p >= .34 + (nb > 1 ? .35 * i / (nb - 1) : 0)) onB = i;
    [beats, dayBeats].forEach(function (set) {
      set.forEach(function (b, j) { b.classList.toggle("is-on", j === onB); b.classList.toggle("is-past", onB > j); });
    });
  }

  // One step of the string. Every spring pulls on how far a point is from its
  // own place, so the resting string lies exactly on its curve.
  function swing(dt) {
    var h = dt / 3, drag = Math.exp(-5.2 * h), i, j, most = 0;
    for (var r = 0; r < 3; r++) {
      for (i = 0; i < N; i++) { ox[i] = px[i] - gx[i]; oy[i] = py[i] - gy[i]; }
      for (i = 0; i < N; i++) {
        var a = i ? i - 1 : 0, b = i < N - 1 ? i + 1 : i;
        var fx = -46 * ox[i] + 1500 * (ox[a] + ox[b] - 2 * ox[i]), fy = -46 * oy[i] + 1500 * (oy[a] + oy[b] - 2 * oy[i]);
        if (hand && grab < 0) {
          var dx = px[i] - hand[0], dy = py[i] - hand[1], d = Math.hypot(dx, dy);
          if (d < 84 && d > .1) { var f = (1 - d / 84) * 2600 / d; fx += dx * f; fy += dy * f; }
        }
        vx[i] = (vx[i] + fx * h) * drag; vy[i] = (vy[i] + fy * h) * drag;
      }
      if (grab >= 0) for (j = -4; j <= 4; j++) {
        i = grab + j; if (i < 0 || i >= N) continue;
        var w = 1 - Math.abs(j) / 6;
        vx[i] = (hand[0] - px[i]) * 26 * w + vx[i] * (1 - w); vy[i] = (hand[1] - py[i]) * 26 * w + vy[i] * (1 - w);
      }
      for (i = 0; i < N; i++) { px[i] += vx[i] * h; py[i] += vy[i] * h; }
    }
    for (i = 0; i < N; i++) most = Math.max(most, Math.abs(vx[i]), Math.abs(vy[i]));
    calm = most > 2 ? 0 : calm + 1;
    return grab >= 0 || calm < 12;
  }

  function draw() {
    var g = geo, last = reveal * (N - 1), i;
    cx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    cx.clearRect(0, 0, g.W, g.H);
    inked = reveal > 0;
    cx.lineCap = "round";
    for (i = 1; i < N && i - 1 < last; i++) {
      var f = Math.min(1, last - i + 1), u = i / (N - 1), k = ease(clamp((loose[i] - .5) / .48));
      var lit = Math.hypot(px[i - 1] - g.sun[0], py[i - 1] - g.sun[1]) < light;
      var band = u < .5 ? blend(lit ? first : DUSK, MID, u * 2) : blend(MID, CORAL, u * 2 - 1);
      cx.strokeStyle = css(blend(lit ? THIN_DAY : THIN_NIGHT, band, clamp(k * 5)));
      // (Each stretch swells as it turns into the ribbon, then settles: seen
      // together, a wave running along it with the light.)
      cx.lineWidth = g.thin + (g.lw - g.thin) * k * (1 + .42 * Math.sin(Math.PI * clamp((k - .35) / .65)));
      cx.beginPath(); cx.moveTo(px[i - 1], py[i - 1]);
      cx.lineTo(px[i - 1] + (px[i] - px[i - 1]) * f, py[i - 1] + (py[i] - py[i - 1]) * f);
      cx.stroke();
    }
    bead.style.transform = "translate(" + px[beadAt].toFixed(1) + "px," + py[beadAt].toFixed(1) + "px)";
    g.list.forEach(function (t, j) {
      var h = g.hold[j], q = g.slot[j], k = loose[h];
      var x = px[h] + (px[q] + g.side[j][0] - px[h]) * k, y = py[h] + (py[q] + g.side[j][1] - py[h]) * k;
      t.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%) rotate(" + ((1 - k) * (j % 2 ? 5 : -6)).toFixed(1) + "deg)";
    });
  }

  function frame(now) {
    raf = 0;
    if (!geo) return;
    var r = sec.getBoundingClientRect(), at = clamp((top - r.top) / run), p = at, away = r.top > window.innerHeight || r.bottom < 0;
    p = at = START + (1 - START) * at;
    if (rest) { rest.hold = grab >= 0; if (!away) p = clamp(rest(at, now || 0)); }
    var lead = turn && r.top > top ? turn.move() : null, turning = !!lead && !lead.full;
    // Until the ribbon fills the screen the chapter has no ground of its own:
    // it comes up on the ribbon's, and shows once that is all there is.
    if (turning !== wasTurning) { wasTurning = turning; sec.classList.toggle("is-turning", turning); }
    // The sheet comes up with rounded corners and squares off as it arrives.
    if (!turn && p === 0 && !away) pin.style.setProperty("--ache-r", Math.max(0, Math.min(1, (r.top - top) / 160)).toFixed(3));
    else if (p > 0 && lastP <= 0) pin.style.setProperty("--ache-r", "0");
    // While the chapter still comes up, its words (and its name) wait for it
    // in the screen: they cover only part of the way, more slowly.
    var far = Math.max(0, r.top - top), pre = !turn || r.top <= top ? 1 : lead && lead.full ? clamp(1 - far / Math.max(1, turn.room() - top)) : 0;
    sec.classList.toggle("is-waiting", pre > 0 && pre < 1);
    set("--wait", pre > 0 && pre < 1 ? (-far * .7).toFixed(1) + "px" : "0px");
    var moved = p !== lastP || pre !== lastPre;
    if (moved) { lastP = p; lastPre = pre; calm = 0; story(p, pre); }
    // The ground under the header: plum from the moment the ribbon (or the
    // sheet) gets there until the light reaches it.
    night(!!lead && lead.bar || r.top <= top + 2 && r.bottom > top && light < geo.sun[1] + 20);
    var half = window.innerHeight / 2, rail = !!lead && lead.rail || r.top < half - 60 && r.bottom > half && light < 120;
    if (rail !== wasRail) { wasRail = rail; window.rlGround("rail-night", "ache", rail); }
    if (fresh) { px.set(gx); py.set(gy); vx.fill(0); vy.fill(0); }
    var dt = lastT ? Math.min(.032, (now - lastT) / 1000) : .016;
    if (!away && p > .27 && (moved || moving || fresh || hand)) {
      moving = fresh ? false : swing(dt);
      draw();
      if (!moving && !moved && !hand) { px.set(gx); py.set(gy); vx.fill(0); vy.fill(0); draw(); }
    } else { if (moved || fresh) { px.set(gx); py.set(gy); vx.fill(0); vy.fill(0); if (reveal > 0 || inked || fresh) draw(); } moving = false; }
    fresh = false;
    if (moving && !away) { lastT = now; ask(); } else { lastT = 0; if (moved && !away && p > .27 || rest && rest.busy && !away) ask(); }
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  function relayout() { measure(); ask(); }

  /* The hand. A mouse passing by pushes the thread aside; pressing near it (or
     a finger moving sideways: up and down stays the page's scroll) takes hold,
     and every bit of pulling moves the page on, up to the calm line. */
  function spot(e) { var r = pin.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function nearest(m, reach) {
    var at = -1, best = reach;
    for (var i = 4; i < N - 4; i++) { var d = Math.hypot(px[i] - m[0], py[i] - m[1]) - loose[i] * geo.lw * .4; if (d < best) { best = d; at = i; } }
    return at;
  }
  function ready() { return geo && reveal > .9 && lastP < .97; }
  function letGo() {
    if (grab < 0 && !hand) return;
    grab = -1; hand = null; pin.classList.remove("is-held", "is-near"); ask();
  }
  pin.addEventListener("pointerdown", function (e) {
    if (!ready() || e.button > 0 || (e.target.closest && e.target.closest("a, button"))) return;
    var m = spot(e), at = nearest(m, e.pointerType === "mouse" ? 44 : 72);
    if (at < 0) return;
    grab = at; hand = m; goal = window.scrollY; pulled = true;
    invite(false); pin.classList.add("is-held");
    try { pin.setPointerCapture(e.pointerId); } catch (err) { /* the pointer has gone */ }
    ask();
  });
  pin.addEventListener("pointermove", function (e) {
    if (grab < 0) {
      if (e.pointerType !== "mouse") return;
      if (!ready()) { if (hand) letGo(); return; }
      hand = spot(e); pin.classList.toggle("is-near", nearest(hand, 44) >= 0); ask();
      return;
    }
    var m = spot(e), end = window.scrollY + sec.getBoundingClientRect().top - top + run * (.9 - START) / (1 - START);
    goal = Math.max(goal, Math.min(end, goal + Math.hypot(m[0] - hand[0], m[1] - hand[1]) * run * (geo.W >= 1000 ? .0005 : .0009)));
    hand = m;
    if (window.siteLenis) window.siteLenis.scrollTo(goal, { lerp: .12 }); else window.scrollTo(0, goal);
    ask();
  });
  pin.addEventListener("pointerup", letGo);
  pin.addEventListener("pointercancel", letGo);
  pin.addEventListener("pointerleave", function () { if (grab < 0) letGo(); });
  pin.addEventListener("selectstart", function (e) { if (grab >= 0) e.preventDefault(); });

  measure();
  frame(0);
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", relayout);
  window.addEventListener("load", relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();

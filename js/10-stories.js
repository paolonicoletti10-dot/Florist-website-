/* «03 La soluzione» opens with four people, before and after: one ribbon, and
 * a ring for each of them (Paolo, 2026-12-26). The section holds the screen
 * while the page scrolls; everything is worked out from the scroll alone, as
 * u, in screens from where it takes hold (CSS: --run of them):
 *   1  the ribbon climbs and goes round: the picture is painted by its tip
 *   2  it draws an eight: before in one ring, after in the other, each opening
 *      from its middle
 *   3  a loop wider than the screen is pulled tight while the two halves come
 *      in from beyond it, one from below, one from above, and meet
 *   4  it winds in from outside, in coral, and the picture opens from the seam
 * Beside each of them stands a line of Riccardo's, and what that person says
 * once it is in content/riccardo.mjs (2027-01-01: no half of the screen is ever
 * left empty). Words play through as soon as they come in, and whoever stops
 * between two people is taken to the nearest one (js/03-rest.js).
 * The last ring is where «La soluzione» (js/09-solution.js) starts: it swells
 * into that chapter's ground (window.lastStoryRing).
 * The ribbon and the pictures are drawn on a canvas; the photographs, their
 * alternative texts and the words stay in the page. Loaded before
 * js/04-ribbon.js, which ends the page's own ribbon above it. Without the
 * script, with reduced motion or on a very low screen the four stand in order,
 * finished (CSS: .tales:not(.is-pinned)).
 */
(function () {
  "use strict";
  var sec = document.querySelector("#casi.tales");
  if (!sec) return;
  var pin = sec.querySelector(".tales__pin"), cv = sec.querySelector(".tales__ink"), cx = cv && cv.getContext && cv.getContext("2d"), track = sec.querySelector(".tales__track");
  if (!pin || !cx || !track) return;
  var says = [].slice.call(sec.querySelectorAll(".tales__say"));
  var people = [].slice.call(sec.querySelectorAll(".tale")).map(function (li) {
    return { li: li, img: [].slice.call(li.querySelectorAll("img")), tag: [].slice.call(li.querySelectorAll(".tale__tags small")), who: li.querySelector(".tale__who") };
  });
  // (With names under the rings they need a little more room below.)
  var counter = sec.querySelector("[data-story-position]"), named = people.some(function (q) { return q.who; }), mark = sec.querySelector(".stage-mark");
  var mq = function (q) { return !!window.matchMedia && window.matchMedia(q).matches; };
  var reduce = mq("(prefers-reduced-motion: reduce)"), TALL = "(max-width: 999.98px), (max-aspect-ratio: 19/20)";

  /* ---------- The pictures ---------- */
  // Which piece of each photograph shows, in its own pixels (left, top, width;
  // the height follows): shoulders and hips stand at the same height before
  // and after. The second one is seen whole, a ring for each photograph.
  var CROP = [
    [[0, 0, 506], [4, 14, 496]],
    [[2, 137, 398], [0, 124, 345]],
    [[0, 14, 359], [0, 26, 361]],
    [[62, 0, 318], [72, 0, 318]]
  ];

  /* ---------- Small helpers ---------- */
  var PI = Math.PI, HALF = PI / 2, STEP = 5;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ramp(p, a, b) { return clamp((p - a) / (b - a)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function soft(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function land(t) { return 1 - Math.pow(1 - clamp(t), 3); }
  // Through [at, value] keys with a speed that never jumps and never turns
  // back (monotone cubic); `moving`: already on its way at the first key.
  function pace(keys, moving) {
    var n = keys.length, h = [], d = [], m = [], i;
    for (i = 0; i < n - 1; i++) { h[i] = keys[i + 1][0] - keys[i][0]; d[i] = (keys[i + 1][1] - keys[i][1]) / h[i]; }
    m[0] = moving ? d[0] : 0; m[n - 1] = 0;
    for (i = 1; i < n - 1; i++) {
      var a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1];
      m[i] = d[i - 1] > 0 && d[i] > 0 ? (a + b) / (a / d[i - 1] + b / d[i]) : 0;
    }
    return function (x) {
      if (x <= keys[0][0]) return keys[0][1];
      if (x >= keys[n - 1][0]) return keys[n - 1][1];
      var i = 0; while (x > keys[i + 1][0]) i++;
      var t = (x - keys[i][0]) / h[i], u = 1 - t;
      return keys[i][1] * (1 + 2 * t) * u * u + m[i] * h[i] * t * u * u + keys[i + 1][1] * t * t * (3 - 2 * t) - m[i + 1] * h[i] * t * t * u;
    };
  }
  // A line of points, and how long it is at each of them.
  function pen(x, y) {
    var X = [x], Y = [y], L = [0];
    function to(x, y) { var i = X.length - 1, d = Math.hypot(x - X[i], y - Y[i]); if (d < .01) return; X.push(x); Y.push(y); L.push(L[i] + d); }
    return {
      X: X, Y: Y, L: L, to: to,
      len: function () { return L[L.length - 1]; },
      // Smoothly on to (x, y): away along `a`, in along `b` (angles).
      curve: function (x, y, a, b, k, j) {
        var x0 = X[X.length - 1], y0 = Y[Y.length - 1], d = Math.hypot(x - x0, y - y0), n = Math.max(8, Math.round(d * 1.2 / STEP)), p = d * k, q = d * (j || k);
        var ax = x0 + Math.cos(a) * p, ay = y0 + Math.sin(a) * p, bx = x - Math.cos(b) * q, by = y - Math.sin(b) * q;
        for (var i = 1; i <= n; i++) {
          var t = i / n, u = 1 - t, c0 = u * u * u, c1 = 3 * u * u * t, c2 = 3 * u * t * t, c3 = t * t * t;
          to(c0 * x0 + c1 * ax + c2 * bx + c3 * x, c0 * y0 + c1 * ay + c2 * by + c3 * y);
        }
      },
      // Round (x, y) from angle a by `turn`, from radius r to radius r2.
      arc: function (x, y, r, a, turn, r2) {
        var n = Math.max(6, Math.round(Math.abs(turn) * r / STEP));
        for (var i = 1; i <= n; i++) { var t = i / n, q = r2 === undefined ? r : mix(r, r2, t), g = a + turn * t; to(x + q * Math.cos(g), y + q * Math.sin(g)); }
      }
    };
  }

  /* ---------- Layout ---------- */
  var geo = null, live = false, RUN = 2.1;
  // When things happen, in screens of scroll; between the stretches in `gaps`
  // one of the four stands whole.
  var T = { tight: [1.12, 1.4], slide: [1.16, 1.42], open: [1.8, 2.02], gaps: [[-.3, .28, 1], [.34, .84], [.92, 1.44], [1.52, 2.07]] };
  var rest = window.rlRest ? window.rlRest() : null;
  if (rest) rest.gaps = T.gaps;
  function layout() {
    var W = pin.clientWidth, H = pin.clientHeight, tall = mq(TALL), dpr = Math.min(2, window.devicePixelRatio || 1), key = [W, H, tall, dpr].join();
    if (!W || !H || geo && geo.key === key) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var bar = parseFloat(getComputedStyle(sec).getPropertyValue("--header-h")) || 72, w, s, r, z = {};
    // Where each one stands across the screen when it is its turn. Words on the
    // left, above, on the right, on the left again: the last ones where those of
    // «La soluzione» will be. (Tall screens: always above.)
    var at = tall ? [.5, .5, .5, .5] : [.705, .5, .31, .73], sayY = tall ? bar + Math.max(52, H * .075) : H * .36, sayH = says[0] ? says[0].offsetHeight : 0;
    if (tall) {
      w = Math.max(15, Math.min(26, W * .043));
      r = Math.min(W * .42, H * .215);
      // (Between the words and the counter, or the person's own words.)
      var from = sayY + sayH + 14, to = H - (named ? 112 : 48), mid = from + r + (to - 34 - from - 2 * r) * .46;
      z.r = Math.min(W * .345, (to - from - w) / 4); z.x = 0; z.y = z.r;
      s = [{ x: 0, y: mid, r: r }, { x: W, y: (from + to) / 2, r: z.r }, { x: 2 * W, y: mid, r: r }, { x: 3 * W, y: mid + 4, r: Math.min(W * .325, H * .175) }];
      s.forEach(function (q) { q.x += W * .5; });
    } else {
      w = Math.min(W * .025, H * .042);
      r = Math.min(H * .335, W * .225);
      z.r = Math.min(H * (named ? .24 : .262), W * .165); z.x = z.r; z.y = 0;
      var d4 = Math.min(H * .285, W * .185), lineH = says[1] ? says[1].offsetHeight : 0, lineY = bar + Math.max(52, H * .07);
      s = [{ x: W * at[0], y: H * .53, r: r }];
      s.push({ x: s[0].x + r + W * .25 + 2 * z.r, y: Math.min(lineY + lineH + H * .035 + z.r + w / 2, H - (named ? 104 : 50) - z.r - w / 2), r: z.r });
      s.push({ x: s[1].x + 2 * z.r + W * .17 + r, y: H * .53, r: r });
      s.push({ x: s[2].x + W * (1.03 - at[2] + at[3]), y: H * .52, r: d4 });
    }
    var g = geo = { key: key, W: W, H: H, bar: bar, tall: tall, dpr: dpr, w: w, s: s, z: z, wide: tall ? 1.36 : 1.6 };
    // The camera drifts through each stop and never quite stands still, until
    // the last ring, which waits for the next chapter.
    var off = s.map(function (q, i) { return q.x - W * at[i]; }), d = W * (tall ? .012 : .022);
    g.cam = pace([[0, 0], [.3, d], [.7, off[1] - d], [.94, off[1] + d], [1.3, off[2] - d], [1.54, off[2] + d], [1.9, off[3] - d * .3], [2.07, off[3]]]);
    // The line as it ends, and where the tip is along it when.
    g.rest = route(1);
    var k = g.rest.at;
    g.tip = pace([[-.66, k.in], [-.06, k.a0], [.28, k.a1], [.48, k.b0], [.66, k.b1], [.84, k.b2], [1.02, k.c0], [1.2, k.c1], [1.54, k.d0], [2.07, k.d1]], true);
    // The words and labels stand in the world, and travel with it.
    var sayX = [0, 1, 2, 3].map(function (i) { return tall ? off[i] + 24 : i === 1 ? s[1].x - says[1].offsetWidth / 2 : i === 2 ? s[2].x + r + W * .055 : off[i] + W * .065; });
    var put = function (n, x, y) { if (n) { n.style.left = x.toFixed(1) + "px"; n.style.top = y.toFixed(1) + "px"; } };
    var low = function (y) { return Math.min(y + w / 2 + (tall ? 18 : 22), H - (named ? tall ? 84 : 58 : 30)); };
    people.forEach(function (q, i) {
      var c = s[i], y = low(c.y + (i === 1 ? z.y : 0) + (i === 3 ? turns(g).out : c.r)), side = i === 1 ? z.r : c.r * .6;
      if (i === 1 && tall) { var out = Math.max(z.r * .74, 26 + z.r * .56); put(q.tag[0], c.x - out, c.y); put(q.tag[1], c.x + out, c.y); }
      else { put(q.tag[0], c.x - side, y); put(q.tag[1], c.x + side, y); }
      // What the person says: under Riccardo's line, or under the rings where
      // that line is above them.
      if (q.who) {
        var under = tall || i === 1;
        q.who.classList.toggle("is-under", under);
        put(q.who, under ? c.x : sayX[i], under ? y + (tall ? i === 1 ? 8 : 30 : 0) : sayY + says[i].offsetHeight + H * .035);
      }
    });
    g.say = says.map(function (n, i) { put(n, sayX[i], !tall && i === 1 ? lineY : sayY); return sayX[i]; });
    seen = null;
  }
  // The last ring's outer turn.
  function turns(g) { return { n: 1.5, out: g.s[3].r + g.w * 1.42 * 1.5 }; }

  // The whole line. `tight`: how far the third loop has been pulled in (0-1).
  function route(tight) {
    var g = geo, W = g.W, s = g.s, z = g.z, a = s[0], b = s[1], c = s[2], d = s[3], k = {}, foot = a.y + a.r * .98, P = g.tall ? pen(a.x - a.r - W * .06, g.H + 60) : pen(-W * .2, foot - a.r * .16);
    // 1. In from the left, up its left side, round once and off over the top.
    // (On tall screens up from below: there is no room on the left.)
    if (g.tall) { k.in = 0; P.curve(a.x - a.r, a.y, -HALF * .82, -HALF, .4); }
    else { P.curve(a.x - a.r * 1.5, foot, .12, 0, .4); k.in = P.len() * .3; P.curve(a.x - a.r, a.y, 0, -HALF, .5, .62); }
    k.a0 = P.len();
    P.arc(a.x, a.y, a.r, PI, 2 * PI); k.a1 = P.len();
    P.arc(a.x, a.y, a.r, PI, HALF);
    // 2. The eight: lying on wide screens, standing on tall ones.
    var one = { x: b.x - z.x, y: b.y - z.y }, two = { x: b.x + z.x, y: b.y + z.y };
    if (g.tall) {
      P.curve(one.x, one.y - z.r, 0, 0, .42); k.b0 = P.len();
      P.arc(one.x, one.y, z.r, -HALF, 2 * PI); k.b1 = P.len(); P.arc(one.x, one.y, z.r, -HALF, PI);
      k.b = P.len(); P.arc(two.x, two.y, z.r, -HALF, -2 * PI); k.b2 = P.len(); P.arc(two.x, two.y, z.r, -HALF, -PI);
    } else {
      P.curve(one.x - z.r, one.y, 0, HALF, .5, .62); k.b0 = P.len();
      P.arc(one.x, one.y, z.r, PI, -2 * PI); k.b1 = P.len(); P.arc(one.x, one.y, z.r, PI, -PI);
      k.b = P.len(); P.arc(two.x, two.y, z.r, PI, 2 * PI); k.b2 = P.len(); P.arc(two.x, two.y, z.r, PI, PI);
    }
    // 3. The loop that is pulled tight. Its foot stays where it is.
    var r = c.r * mix(g.wide, 1, tight), y = c.y + c.r;
    P.curve(c.x, y, g.tall ? 0 : HALF, 0, g.tall ? .42 : .6, .45); k.c0 = P.len();
    P.arc(c.x, y - r, r, HALF, -2 * PI); k.c1 = P.len();
    // 4. Up on the left and round, further in at every turn; the last is whole.
    var o = turns(g);
    P.curve(d.x - o.out, d.y, 0, -HALF, .46, .5); k.d0 = P.len();
    P.arc(d.x, d.y, o.out, PI, o.n * 2 * PI, d.r); k.d = P.len();
    P.arc(d.x, d.y, d.r, PI + o.n * 2 * PI, 2 * PI); k.d1 = P.len();
    return { X: P.X, Y: P.Y, L: P.L, at: k };
  }

  /* ---------- Drawing ---------- */
  // A piece of photograph k of person i in the box x, y, w, h.
  function picture(i, k, x, y, w, h) {
    var im = people[i].img[k], c = CROP[i][k];
    if (!im || !im.complete || !im.naturalWidth) return;
    cx.drawImage(im, c[0], c[1], c[2], Math.min(c[2] * h / w, im.naturalHeight - c[1]), x, y, w, h);
  }
  // Before on the left, after on the right, in the circle at x, y.
  function half(i, k, x, y, r) { picture(i, k, k ? x + 1.5 : x - r, y - r, r - 1.5, r * 2); }
  function halves(i, x, y, r) { half(i, 0, x, y, r); half(i, 1, x, y, r); }
  function hole(x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, 2 * PI); cx.clip(); }
  function inView(q, r) { return q.x + r > view && q.x - r < view + geo.W; }
  var view = 0;

  function draw(u) {
    var g = geo, W = g.W, H = g.H, s = g.s, z = g.z, w = g.w, tight = soft(ramp(u, T.tight[0], T.tight[1])), line = tight === 1 ? g.rest : route(tight), k = line.at, rest = g.rest.at;
    view = g.cam(u);
    // (The tip is timed on the finished line; the third loop is longer until
    // it is tight.)
    var tip = g.tip(u), long = k.c1 - k.c0, short = rest.c1 - rest.c0;
    if (tip > rest.c0) tip = tip < rest.c1 ? k.c0 + (tip - rest.c0) * long / short : tip + long - short;
    cx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); cx.clearRect(0, 0, W, H);
    cx.translate(-view, 0);
    cx.imageSmoothingQuality = "high";
    var c, r, t, i, x, y;
    // 1. Painted by the tip as it goes round.
    c = s[0]; r = c.r - w * .3;
    if (tip > k.a0 && inView(c, r)) {
      cx.save(); t = ramp(tip, k.a0, k.a1);
      cx.beginPath();
      if (t < 1) { cx.moveTo(c.x, c.y); cx.arc(c.x, c.y, r, PI, PI + t * 2 * PI); cx.closePath(); } else cx.arc(c.x, c.y, r, 0, 2 * PI);
      cx.clip(); halves(0, c.x, c.y, r); cx.restore();
    }
    // 2. A ring each, opening from the middle.
    c = s[1]; r = c.r - w * .3;
    if (tip > k.b0 && inView(c, r * 3)) for (i = 0; i < 2; i++) {
      t = land(ramp(tip, mix(i ? k.b : k.b0, i ? k.b2 : k.b1, .42), i ? k.b2 : k.b1)); if (!t) continue;
      x = c.x + (i ? z.x : -z.x); y = c.y + (i ? z.y : -z.y); var big = r * mix(1.16, 1, t);
      cx.save(); hole(x, y, r * t); picture(1, i, x - big, y - big, big * 2, big * 2); cx.restore();
    }
    // 3. Two half circles come in from beyond the loop as it is pulled tight,
    // one from below, one from above, and meet.
    c = s[2]; r = c.r - w * .3; t = ramp(u, T.slide[0], T.slide[1]);
    if (t && inView(c, r * 2)) {
      var R = c.r * mix(g.wide, 1, tight), far = (1 - land(t)) * (2 * R + r * .3);
      cx.save(); hole(c.x, c.y + c.r - R, R - w * .3);
      for (i = 0; i < 2; i++) { y = c.y + (i ? -far : far); cx.save(); hole(c.x, y, r); half(2, i, c.x, y, r); cx.restore(); }
      cx.restore();
    }
    // 4. It opens from the seam.
    c = s[3]; r = c.r - w * .3; t = soft(ramp(u, T.open[0], T.open[1]));
    if (t && inView(c, r)) {
      cx.save(); hole(c.x, c.y, r); cx.beginPath(); cx.rect(c.x - r * t, c.y - r, 2 * r * t, 2 * r); cx.clip();
      halves(3, c.x, c.y, r); cx.restore();
    }
    // The ribbon: plum where it comes in, coral by the last ring.
    var X = line.X, Y = line.Y, L = line.L, n = L.length, last = s[3].x - turns(g).out, ink = cx.createLinearGradient(0, 0, last, 0), j;
    ink.addColorStop(0, "#51394f"); ink.addColorStop(.52, "#a8606a"); ink.addColorStop(1, "#e87c61");
    cx.strokeStyle = ink; cx.lineWidth = w; cx.lineCap = cx.lineJoin = "round";
    cx.beginPath(); cx.moveTo(X[0], Y[0]);
    for (j = 1; j < n && L[j] <= tip; j++) cx.lineTo(X[j], Y[j]);
    if (j < n) { t = (tip - L[j - 1]) / (L[j] - L[j - 1]); cx.lineTo(mix(X[j - 1], X[j], t), mix(Y[j - 1], Y[j], t)); }
    cx.stroke();
    // (How far the ribbon passes from the chapter mark, which steps aside.)
    var m = g.mark, far2 = 1e9;
    if (m) while (j-- > 0) { x = X[j] - view; x = Math.max(m.l - x, 0, x - m.r); y = Math.max(m.t - Y[j], 0, Y[j] - m.b); far2 = Math.min(far2, x * x + y * y); }
    return { tip: tip, at: k, clear: Math.sqrt(far2) - w / 2 };
  }

  /* ---------- One frame ---------- */
  var said = [];
  function set(n, name, v) { if (!n) return; var k = n.saidStyle || (n.saidStyle = {}); if (k[name] !== v) { k[name] = v; n.style[name] = v; } }
  function render(u) {
    var g = geo, f = draw(u), k = f.at, tip = f.tip;
    set(track, "transform", "translate3d(" + (-view).toFixed(2) + "px,0,0)");
    // (Words play through by themselves as they come in: never half a line.)
    says.forEach(function (n, i) { var on = i ? g.say[i] - view < g.W * (g.tall ? .62 : .8) : u > -.56; if (n.said !== on) { n.said = on; n.classList.toggle("is-said", on); } });
    // (Each label once its own photograph is there.)
    var on = [
      [ramp(tip, k.a0, mix(k.a0, k.a1, .3)), ramp(tip, mix(k.a0, k.a1, .45), mix(k.a0, k.a1, .7))],
      [ramp(tip, mix(k.b0, k.b1, .6), k.b1), ramp(tip, mix(k.b, k.b2, .6), k.b2)],
      [ramp(u, 1.3, 1.42), ramp(u, 1.3, 1.42)],
      [ramp(u, 1.94, 2.05), ramp(u, 1.94, 2.05)]
    ];
    people.forEach(function (q, i) { q.tag.forEach(function (n, j) { set(n, "opacity", on[i][j].toFixed(3)); }); set(q.who, "opacity", on[i][1].toFixed(3)); });
    var near = u < .5 ? 1 : u < 1.12 ? 2 : u < 1.72 ? 3 : 4;
    if (counter && said.near !== near) { said.near = near; counter.textContent = "0" + near; }
    var enter = ramp(u, -.12, .02).toFixed(3);
    set(mark, "opacity", (enter * ramp(f.clear, -2, 5)).toFixed(3));
    if (said.enter !== enter) { said.enter = enter; sec.style.setProperty("--story-enter", enter); }
  }
  // Where the last ring stands on the screen, for the chapter that grows out
  // of it.
  window.lastStoryRing = function () { return live && geo ? { x: geo.s[3].x - geo.cam(now === null ? RUN : now), y: geo.s[3].y, r: geo.s[3].r, w: geo.w } : null; };

  var raf = 0, now = null, seen = null, then = 0;
  function frame(time) {
    raf = 0;
    if (!live || !geo) return;
    var y = -sec.getBoundingClientRect().top / geo.H, away = y < -1.05 || y > RUN + 1.2, goal = Math.max(-.7, Math.min(RUN, rest && !away ? rest(y, time) : y));
    // A little after the scroll, so a wheel's steps never show (half as much
    // where the page itself already glides).
    if (now === null || away) now = goal;
    else now += (goal - now) * (1 - Math.exp(-Math.min(64, then ? time - then : 16.7) / (window.siteLenis ? 35 : 70)));
    if (Math.abs(goal - now) < .0004) now = goal;
    if (now !== seen && !away) { seen = now; render(now); }
    var more = now !== goal || rest && rest.busy && !away;
    then = more ? time : 0;
    if (more) ask();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }

  function start() {
    var on = !reduce && window.innerHeight >= 480;
    if (on !== live) {
      live = on; geo = null; now = seen = null; said = []; if (rest) rest.clear();
      ["is-pinned"].forEach(function (c) { sec.classList.toggle(c, on); });
      // (Once the last ring is drawn the section holds still one more screen,
      // while «La soluzione» fills it from that ring.)
      if (on) sec.setAttribute("data-cover", ""); else sec.removeAttribute("data-cover");
      if (!on) [track].concat(mark || [], says, people.reduce(function (a, q) { return a.concat(q.tag, q.who || []); }, [])).forEach(function (n) { n.removeAttribute("style"); n.saidStyle = {}; });
    }
    if (live) {
      layout();
      if (mark) geo.mark = { l: mark.offsetLeft, t: mark.offsetTop, r: mark.offsetLeft + mark.offsetWidth, b: mark.offsetTop + mark.offsetHeight };
      ask();
    }
  }
  sec.style.setProperty("--run", RUN);
  start();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", start);
  // The photographs are fetched two screens ahead and drawn as each arrives.
  var photos = people.reduce(function (a, q) { return a.concat(q.img); }, []);
  function fetchAll() { photos.forEach(function (im) { im.loading = "eager"; }); }
  photos.forEach(function (im) { im.addEventListener("load", function () { seen = null; ask(); }); });
  if (live && "IntersectionObserver" in window) new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); fetchAll(); } }, { rootMargin: "200% 0px" }).observe(sec);
  else if (live) fetchAll();
})();

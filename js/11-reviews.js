/* The four Google reviews on the home: a list that opens (Paolo, 2026-12-26).
 * A row is a name and one line of that person's own words; it opens on the
 * whole passage. They are plain <details>, so they work without this file,
 * from the keyboard and with «find in page». Here each one opens smoothly, and
 * its rule becomes a small ribbon that goes the way the words do:
 *   threads   «empatico»                  two threads that cross and join
 *   stitches  «cucita su misura»          one stitch at a time, then the loose end
 *   ring      «nulla al caso»             a straight line that ends exactly on its ring
 *   wave      «ascoltare il mio corpo»    a restless wave that settles
 * (`data-ribbon` on the row, from content/riccardo.mjs.) Nothing moves by
 * itself: the row that is open from the start draws once, when it comes in. */
(function () {
  "use strict";
  var list = document.querySelector(".reviews");
  if (!list) return;
  var reduce = !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg", W = 0;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t * t * (3 - 2 * t); }

  /* ---------- The four ribbons ---------- */
  // A line as points, with how far along each one is.
  function line(n, f) {
    var p = [], at = [0];
    for (var i = 0; i <= n; i++) { p.push(f(i / n)); if (i) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
    return { p: p, at: at };
  }
  // The piece of it between a and b (0 to 1 of its length), as a path.
  function piece(l, a, b) {
    var end = l.at[l.at.length - 1], from = clamp(a) * end, to = clamp(b) * end, out = [];
    if (to - from < .5) return "";
    function on(d) {
      var i = 1; while (i < l.at.length - 1 && l.at[i] < d) i++;
      var k = (d - l.at[i - 1]) / (l.at[i] - l.at[i - 1] || 1), q = l.p[i - 1], r = l.p[i];
      return [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k];
    }
    out.push(on(from));
    l.p.forEach(function (p, i) { if (l.at[i] > from && l.at[i] < to) out.push(p); });
    out.push(on(to));
    return "M" + out.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L");
  }
  function bezier(a, b, c, d, u) { var v = 1 - u; return [0, 1].map(function (i) { return v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]; }); }

  // Each gives back what is drawn from a to b: the ribbon, and a thinner thread.
  // `back`: it leaves the way it came; the others run out at their far end.
  var RIBBON = {
    threads: { time: 1300, peek: .15, lay: function (w, h) {
      var join = w * .5;
      function one(s) { return line(180, function (t) { var u = clamp(t * w / join); return [t * w, s * h * Math.cos(2.5 * Math.PI * u) * (1 - ease(u))]; }); }
      var up = one(-1), down = one(1);
      return function (a, b) { return [piece(up, a, b) + piece(down, a, b * 1.08 - .08 * (b < 1)), ""]; };
    } },
    stitches: { time: 1900, peek: .1, back: true, even: true, lay: function (w, h) {
      var small = w < 600, tail = small ? 96 : 132, long = small ? 15 : 25, n = Math.round((w - tail) / (long * 1.72)), step = (w - tail) / n, k = tail / 126, y = h / 13;
      var c = [[0, 0], [50, 0], [60, -18 * y], [86, -16 * y], [114, -14 * y], [108, 12 * y], [82, 8 * y], [60, 4 * y], [86, -14 * y], [126, -6 * y]].map(function (p) { return [w - tail + (p[0] - 8) * k, p[1]]; });
      var end = line(90, function (t) { var s = Math.min(2, Math.floor(t * 3)); return bezier(c[s * 3], c[s * 3 + 1], c[s * 3 + 2], c[s * 3 + 3], t * 3 - s); });
      return function (a, b) {
        var d = "", tip = clamp(b / .74) * n;
        for (var i = 0; i < n && i < tip; i++) { var e = ease(clamp((tip - i) * 1.25)); if (e > .02) d += "M" + (i * step).toFixed(1) + " 0L" + (i * step + long * e).toFixed(1) + " 0"; }
        return [d, piece(end, 0, ease(clamp((b - .74) / .26)))];
      };
    } },
    ring: { time: 1250, peek: .03, back: true, even: true, lay: function (w, h) {
      var r = Math.min(10, h * .8), x = w - r * 2 - 2, way = line(1, function (t) { return [t * x, 0]; });
      var round = line(48, function (t) { var a = Math.PI + t * 2 * Math.PI; return [x + r + r * Math.cos(a), r * Math.sin(a)]; });
      return function (a, b) { var t = clamp(b / .5); return [piece(way, 0, 1 - Math.pow(1 - t, 3)) + piece(round, 0, ease(clamp((b - .46) / .54))), ""]; };
    } },
    wave: { time: 1700, peek: .12, lay: function (w, h) {
      var each = w < 600 ? 34 : 52, calm = w * .68;
      return function (a, b) {
        // (It is still swinging wide while it is being drawn.)
        var high = h * (1 + .55 * (1 - b));
        return [piece(line(260, function (t) { var x = t * w, u = clamp(x / calm); return [x, -high * Math.pow(1 - u, 1.5) * Math.sin(2 * Math.PI * x / (each * (1 + u)))]; }), a, b), ""];
      };
    } }
  };

  /* ---------- The rows ---------- */
  var rows = [].slice.call(list.querySelectorAll("details")).map(function (d, i) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "reviews__ink"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    // One colour for all: coral where it starts, plum where it ends.
    svg.innerHTML = (i ? "" : '<defs><linearGradient id="reviews-ribbon" gradientUnits="userSpaceOnUse" x1="0" y1="0" y2="0"><stop offset="0" stop-color="#e87c61"/><stop offset=".55" stop-color="#a8606a"/><stop offset="1" stop-color="#51394f"/></linearGradient></defs>') + '<path/><path class="reviews__thread"/>';
    // (Beside the <details>, not in it: what is inside a closed one is not drawn.)
    d.parentNode.insertBefore(svg, d);
    return { d: d, box: d.querySelector(".reviews__more"), kind: RIBBON[d.getAttribute("data-ribbon")] || RIBBON.ring, ink: svg.querySelectorAll("path"), on: d.open, a: 0, b: 0, move: null, go: null, seen: false };
  });
  list.classList.add("is-live");

  function paint(r) {
    var d = r.b > 0 && r.a < 1 && r.draw ? r.draw(r.a, r.b) : ["", ""];
    r.ink[0].setAttribute("d", d[0]); r.ink[1].setAttribute("d", d[1]);
  }
  // Every ribbon on its way, one frame at a time; it stops when they are there.
  var raf = 0;
  function frame(now) {
    raf = 0;
    rows.forEach(function (r) {
      var g = r.go;
      if (!g) return;
      if (g.t0 === null) g.t0 = now;
      var t = clamp((now - g.t0) / g.time), k = r.kind.even ? t : ease(t);
      r.a = g.a0 + (g.a - g.a0) * k; r.b = g.b0 + (g.b - g.b0) * k;
      if (t >= 1) { r.go = null; if (r.a >= 1) r.a = r.b = 0; } else if (!raf) raf = requestAnimationFrame(frame);
      paint(r);
    });
  }
  function ink(r, a, b, time) {
    var far = Math.max(Math.abs(a - r.a), Math.abs(b - r.b));
    if (reduce) { r.a = 0; r.b = a >= 1 ? 0 : b; paint(r); return; }
    if (!far) { r.go = null; return; }
    r.go = { a0: r.a, b0: r.b, a: a, b: b, t0: null, time: Math.max(120, time * far) };
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function draw(r) {
    if (r.on) ink(r, 0, 1, r.kind.time);
    else if (r.kind.back) ink(r, 0, 0, 620);
    else if (r.b < .3) ink(r, 0, 0, 620);
    else ink(r, 1, 1, 620);
  }

  function set(r, on) {
    if (r.on === on) return;
    r.on = on; r.seen = true;
    if (reduce || !r.box.animate) { r.d.open = on; r.d.classList.toggle("is-on", on); draw(r); return; }
    // From where it stands now, also half way.
    var from = r.d.open ? r.box.offsetHeight : 0;
    if (r.move) r.move.cancel();
    r.d.open = true;
    var full = r.box.offsetHeight, m;
    r.d.classList.toggle("is-on", on);
    r.box.style.overflow = "hidden";
    m = r.move = r.box.animate([{ height: from + "px" }, { height: (on ? full : 0) + "px" }], { duration: on ? 560 : 420, easing: "cubic-bezier(.3, .7, .2, 1)", fill: "both" });
    m.onfinish = function () {
      if (r.move !== m) return;
      r.move = null;
      if (!on) r.d.open = false;
      m.cancel(); r.box.style.overflow = "";
    };
    draw(r);
  }

  function lay() {
    var w = list.clientWidth;
    if (!w || w === W) return;
    W = w;
    var h = Math.max(8, Math.min(16, w * .0125));
    list.querySelector("#reviews-ribbon").setAttribute("x2", w);
    rows.forEach(function (r) { r.draw = r.kind.lay(w, h); paint(r); });
  }
  lay();

  rows.forEach(function (r) {
    var head = r.d.querySelector("summary");
    head.addEventListener("click", function (e) { e.preventDefault(); set(r, !r.on); });
    // Opened by the browser itself (a word found in the page): keep up with it.
    r.d.addEventListener("toggle", function () {
      if (r.move || r.d.open === r.on) return;
      r.on = r.d.open; r.seen = true; r.d.classList.toggle("is-on", r.on); draw(r);
    });
    // With a mouse, a closed row shows the first bit of its ribbon.
    head.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !r.on && !reduce && !r.a) ink(r, 0, r.kind.peek, 420 / r.kind.peek); });
    head.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !r.on && !reduce && !r.a) ink(r, 0, 0, 420 / r.kind.peek); });
  });

  if ("ResizeObserver" in window) new ResizeObserver(lay).observe(list); else window.addEventListener("resize", lay);
  if (reduce || !("IntersectionObserver" in window)) rows.forEach(function (r) { if (r.on) draw(r); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        rows.forEach(function (r) { if (r.d === e.target && r.on && !r.seen) { r.seen = true; draw(r); } });
      });
    }, { rootMargin: "0px 0px -20% 0px" });
    rows.forEach(function (r) { io.observe(r.d); });
  }
})();

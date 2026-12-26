/* The scenes (Paolo's choices, 2026-12-25), one for each path and one for the
 * studio, drawn by tools/scenes.mjs:
 *   Ovaio policistico  an uneven ribbon comes in from the right and goes round
 *              once as the page opens; scrolling, it settles into a circle
 *   In studio  (the home) Siena's skyline in one line, from left to right,
 *              then the same line round one window with the studio in it
 *   Intestino  a lit stretch of ribbon travels down the gut with the scroll
 *              and rests on each condition; pointing at one calls it there
 *              Each condition's page opens on the same drawing: the light runs
 *              down from the mouth to its own stretch and stays there
 *   Ormoni     the wave draws itself across, nervous at first, then level;
 *              it trembles only while the page is moving
 *   Online     Italy in one line, then the threads leaving Siena; a thread
 *              follows the pointer over the land
 *   The first step (the home) a ribbon comes up from below and writes the R
 * Each works out where it is from the page's place alone, so scrolling back
 * plays it backwards. Without this script, or with reduced motion, they
 * all stand finished.
 */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (v) { return v * v * (3 - 2 * v); };
  // How much of the way to go in this frame. (Where the page itself already
  // glides, a scene follows it twice as closely: two delays would add up.)
  var soft = function (dt, ms) { return 1 - Math.exp(-dt / (window.siteLenis ? ms * .5 : ms)); };
  var scenes = [], raf = 0, last = 0;

  // How far a scene has come: `enter` from its top showing low on the screen
  // to its top under the header, then `run` for as long as it is held there.
  function place(box, pin) {
    var vh = window.innerHeight, r = box.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return { seen: false, enter: +(r.top < 0), run: +(r.top < 0) };
    var top = parseFloat(getComputedStyle(pin).top) || 72;
    var room = r.height - pin.offsetHeight;
    return {
      seen: true,
      enter: clamp((vh * .72 - r.top) / (vh * .72 - top)),
      // (Where nothing holds it, it runs as it passes by.)
      run: room > 40 ? clamp((top - r.top) / room) : clamp((vh * .3 - r.top) / (r.height * .55)),
    };
  }
  function frame(now) {
    raf = 0;
    var dt = Math.min(64, now - (last || now)) || 16, again = false;
    scenes.forEach(function (s) { if (s(dt)) again = true; });
    last = again ? now : 0;
    if (again) ask();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }

  /* — Intestino — */
  function gut(box) {
    // (Wide screens hold the whole scene, phones the drawing and its list.)
    var pin = box.querySelector(".gut__pin"), stage = box.querySelector(".gut__stage");
    // (`own`: on a condition's page, which one it is; there the names beside
    // the drawing take the place of the rows.)
    var own = box.hasAttribute("data-own") ? +box.getAttribute("data-own") : -1, opened = reduce ? 1 : 0, held = !reduce && own >= 0 && !!window.rlOpening;
    if (held) window.rlOpening.then(function () { held = false; ask(); });
    var rows = [].slice.call(box.querySelectorAll(".gut__row, .tract__name")), nodes = [].slice.call(box.querySelectorAll(".gut__node"));
    var tubes = [].slice.call(box.querySelectorAll(".gut__tube")).map(function (g) {
      return { line: g.querySelector(".gut__line"), from: +g.dataset.from, to: +g.dataset.to, el: g };
    });
    var lit = rows.map(function (r) { return [+r.dataset.from, +r.dataset.to]; });
    var mici = lit.length - 1, a = reduce && own >= 0 ? lit[own][0] : 0, b = !reduce ? 0 : own >= 0 ? lit[own][1] : 1, called = -1, shown = -2, drawn = "";
    // The scroll's own story: [how far, from, to, which condition].
    var story = [[0, lit[0], 0], [.1, lit[0], 0], [.24, lit[1], 1], [.36, lit[1], 1], [.5, lit[2], 2], [.62, lit[2], 2], [.72, lit[3], 3], [.86, lit[3], 3], [1, [0, 1], -1]];
    // A condition's page: down from the mouth to its own stretch, once.
    function opening(dt) {
      opened = Math.min(1, opened + dt / 1900);
      var e = opened < .5 ? 4 * opened * opened * opened : 1 - Math.pow(2 - 2 * opened, 3) / 2;
      if (opened > .72) box.classList.add("is-open");
      return [lit[own][0] * clamp(e * 1.7 - .7), lit[own][1] * e, opened > .72 ? own : -1];
    }
    function told(at) {
      if (reduce) return [0, 1, -1];
      if (at.enter < 1) { var e = ease(at.enter); return [lit[0][0] * clamp(e * 2 - 1), lit[0][1] * e, at.enter > .8 ? 0 : -1]; }
      for (var i = 1; i < story.length; i++) if (at.run <= story[i][0]) {
        var p = story[i - 1], q = story[i], k = ease((at.run - p[0]) / (q[0] - p[0]));
        return [p[1][0] + (q[1][0] - p[1][0]) * k, p[1][1] + (q[1][1] - p[1][1]) * k, k > .5 ? q[2] : p[2]];
      }
      return [0, 1, -1];
    }
    function draw() {
      var key = a.toFixed(4) + " " + b.toFixed(4);
      if (key === drawn) return;
      drawn = key;
      tubes.forEach(function (t) {
        var len = t.to - t.from, f = clamp((a - t.from) / len), n = clamp((b - t.from) / len) - f;
        // (A dash of no length would still leave its round ends behind.)
        t.line.style.visibility = n > .001 ? "visible" : "hidden";
        t.line.style.strokeDasharray = n.toFixed(4) + " 3";
        t.line.style.strokeDashoffset = (-f).toFixed(4);
      });
    }
    function mark(i) {
      if (i === shown) return;
      shown = i;
      rows.forEach(function (r, j) { r.classList.toggle("is-lit", j === i); });
      nodes.forEach(function (n, j) { n.classList.toggle("is-lit", j === i); });
      box.classList.toggle("is-patched", i === mici);
    }
    function call(i) { called = i; ask(); }
    rows.forEach(function (r, i) {
      r.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") call(i); });
      r.addEventListener("pointerleave", function () { call(-1); });
      r.addEventListener("focus", function () { if (r.matches(":focus-visible")) call(i); });
      r.addEventListener("blur", function () { call(-1); });
    });
    // The drawing answers too: a stretch, or its number, calls its condition.
    var whose = [0, 2, 1];
    nodes.concat(tubes.map(function (t) { return t.el; })).forEach(function (el, i) {
      var c = i < nodes.length ? i : whose[i - nodes.length];
      el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") call(c); });
      el.addEventListener("pointerleave", function () { call(-1); });
      el.addEventListener("click", function () { rows[c].click(); });
    });
    box.classList.add("is-live");
    return function (dt) {
      if (held) return false;
      var run = own >= 0 && opened < 1;
      // (On phones the drawing stands under the words: it waits to be seen.)
      if (run && !opened) {
        var r = box.getBoundingClientRect();
        if (r.top > window.innerHeight * .62) return false;
        if (r.bottom < 0) dt = 1e4;
      }
      var at = own >= 0 || place(box, getComputedStyle(stage).display === "contents" ? pin : stage);
      if (!run && own < 0 && !at.seen) return false;
      var t = run ? opening(dt) : called >= 0 || own >= 0 ? lit[called >= 0 ? called : own].concat(called >= 0 ? called : own) : told(at);
      var k = reduce || run ? 1 : soft(dt, 130), off = Math.max(Math.abs(t[0] - a), Math.abs(t[1] - b));
      if (off < .0008) { a = t[0]; b = t[1]; } else { a += (t[0] - a) * k; b += (t[1] - b) * k; }
      draw(); mark(t[2]);
      return run || off >= .0008;
    };
  }

  /* — Ormoni — */
  function wave(box) {
    var pin = box.querySelector(".wave__pin"), body = box.querySelector(".wave__body"), canvas = box.querySelector(".wave__live"), g = canvas.getContext("2d");
    var steps = [].slice.call(box.querySelectorAll(".wave__step")).map(function (el) { return { el: el, node: el.querySelector(".wave__node") }; });
    if (!g) return null;
    var W = 0, H = 0, wide = true, c, U = [], base = 0, end = 1, see = [0, 0], tint, cur = null, was = "";
    // (As \`still\` in tools/scenes.mjs. \`w\`: how thick it is, thin where nervous.)
    var WIDE = { long: 1600, wave: [74, 1050], swing: [178, 12], w: [6, 38], at: [.33, .52, .71, .9] };
    var TALL = { long: 860, wave: [52, 620], swing: [62, 5], w: [4, 18], at: [.17, .4, .63, .86] }, TURN = 90;
    function size() {
      var r = body.getBoundingClientRect(), dpr = Math.min(window.innerWidth >= 1000 ? 2 : 1.5, window.devicePixelRatio || 1);
      if (!r.width || (r.width === W && r.height === H)) return;
      W = r.width; H = r.height; wide = window.innerWidth >= 1000; c = wide ? WIDE : TALL;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = g.lineJoin = "round";
      // Points close together where it bends hard, far apart where it is calm.
      U = []; var ph = 0, n = 0;
      for (var u = 0; u <= 1.0001; ) {
        var wl = c.wave[0] + Math.pow(u, 1.25) * c.wave[1];
        U.push([u, ph]);
        var du = Math.min(wl / 36, 9) / c.long;
        ph += du * c.long / wl * Math.PI * 2; u += du;
        if (++n > 1200) break;
      }
      base = wide ? H * .5 : W * .27;
      // On phones, at the foot, it turns and leaves level by the right edge:
      // past 1, u goes on at the same pace along that turn.
      end = 1;
      if (!wide) { var tail = TURN * Math.PI / 2 + W + 30 - base - TURN; end = 1 + tail / c.long; for (var v = 8; v < tail + 8; v += 8) U.push([1 + Math.min(v, tail) / c.long, ph]); }
      tint = g.createLinearGradient(0, 0, wide ? W : 0, wide ? 0 : H);
      tint.addColorStop(0, "#51394f"); tint.addColorStop(.5, "#a8606a"); tint.addColorStop(1, "#e87c61");
    }
    // Where the line is at u, with p of the way gone: the further along, the
    // calmer; what is still nervous runs on as the page moves.
    function at(u, ph, p) {
      if (u > 1) {
        var foot = at(1, U[0].foot || (U[0].foot = phase(1)), p), s = (u - 1) * c.long, q = Math.min(s / TURN, Math.PI / 2);
        return [foot[0] + TURN * (1 - Math.cos(q)) + Math.max(0, s - TURN * Math.PI / 2), foot[1] + TURN * Math.sin(q)];
      }
      var still = 1 - u, stir = (1 - p) * Math.pow(still, 5) * 9;
      var swing = c.swing[0] * Math.pow(still, 1.9) * Math.min(1, u * 14 + (wide ? .35 : 0)) * (1 + .35 * (1 - p) * still) + c.swing[1] * still;
      swing *= wide ? Math.min(1.15, H / 560) : Math.min(1, W / 390);
      var off = base + swing * Math.sin(ph + stir);
      if (wide) return [-W / 18 + u * W * 10 / 9, off];
      // (In from the left edge.)
      return [-30 + (off + 30) * ease(clamp(u / .04)), 24 + u * c.long];
    }
    function phase(u) { var i = 1; while (i < U.length - 1 && U[i][0] < u) i++; var a = U[i - 1], b = U[i]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1); }
    function line(from, upTo, p, colour) {
      // Drawn in short runs, each a little thicker than the last; on phones
      // only the runs on the screen (`see`, from the drawing's own top).
      g.strokeStyle = colour;
      var k = wide ? Math.min(1.1, W / 1440) : 1, i = 0, last = null, knot = null;
      while (i < U.length - 1 && U[i + 1][0] < from) i++;
      while (i < U.length - 1 && U[i][0] < upTo) {
        if (!wide && U[i][0] < 1 && (24 + U[i][0] * c.long < see[0] || 24 + U[i][0] * c.long > see[1])) { i++; last = null; continue; }
        g.beginPath(); g.lineWidth = (c.w[0] + c.w[1] * Math.pow(Math.min(1, U[i][0]), .8)) * k;
        if (!last) last = knot = at(U[i][0], U[i][1], p);
        g.moveTo(last[0], last[1]);
        for (var j = 0; j < 4 && i < U.length - 1 && U[i][0] < upTo; j++, i++) {
          // (Through the middles, with the points as handles: no corners.)
          var u = Math.min(U[i + 1][0], upTo), n = at(u, u === upTo ? phase(u) : U[i + 1][1], p), e = u === upTo ? n : [(knot[0] + n[0]) / 2, (knot[1] + n[1]) / 2];
          g.quadraticCurveTo(knot[0], knot[1], e[0], e[1]); knot = n; last = e;
        }
        g.stroke();
      }
    }
    function draw(head, p) {
      if (!wide) { var top = body.getBoundingClientRect().top; see = [-top - 60, window.innerHeight - top + 60]; }
      g.clearRect(0, 0, W, H);
      if (head < end) line(head, end + 1, p, "#ecdccd");
      if (head > 0) line(0, head, p, tint);
      steps.forEach(function (s, i) {
        var u = c.at[i], q = at(u, phase(u), p);
        if (wide) { s.el.style.transform = "translate(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px)"; s.node.style.transform = ""; }
        else { s.el.style.transform = "translate(0," + q[1].toFixed(1) + "px)"; s.node.style.transform = "translate(" + q[0].toFixed(1) + "px,0)"; }
        s.el.classList.toggle("is-on", head >= u - .004);
      });
    }
    box.classList.add("is-live");
    size();
    var again = function () { size(); cur = null; was = ""; ask(); };
    if ("ResizeObserver" in window) new ResizeObserver(again).observe(body); else window.addEventListener("resize", again);
    return function (dt) {
      var pl = place(box, pin);
      if (!W || (!pl.seen && cur !== null)) return false;
      var to;
      if (reduce) to = end + .02;
      else if (wide) to = pl.run > 0 ? .24 + .78 * clamp(pl.run / .86) : .24 * pl.enter;
      else { var r = body.getBoundingClientRect(); to = (window.innerHeight * .74 - r.top - 24) / c.long; if (to > 1) to = 1 + (to - 1) * 3; to = Math.max(0, Math.min(end + .02, to)); }
      if (cur === null) cur = to;
      var off = to - cur;
      cur = Math.abs(off) < .0006 ? to : cur + off * soft(dt, 110);
      // (On phones what is on screen changes with every step of the page.)
      var now = cur + (wide ? "" : " " + window.scrollY);
      if (now !== was) { was = now; draw(cur, clamp(cur)); }
      return Math.abs(off) >= .0006;
    };
  }

  /* — Online — */
  function italy(box) {
    var pin = box.querySelector(".italy__pin"), svg = box.querySelector("svg"), main = box.querySelector(".italy__main");
    var islands = [].slice.call(box.querySelectorAll(".italy__island")), you = box.querySelector(".italy__you"), from = [260.1, 281.2];
    // (When the line passes each island: Sardinia, then Sicily.)
    var when = [[.42, .6], [.58, .74]], cur = null;
    function dash(el, v) { el.style.visibility = v > .002 ? "" : "hidden"; el.style.strokeDasharray = v.toFixed(4) + " 3"; }
    box.classList.add("is-live");
    if (!reduce) {
      // A thread from Siena to wherever the pointer is, over land.
      var line = you.querySelector("path"), dot = you.querySelector("circle"), label = you.querySelector("text");
      var land = [main].concat(islands), art = box.querySelector(".italy__art");
      var reach = function (e) {
        var m = svg.getScreenCTM(); if (!m || !box.classList.contains("is-lit")) return;
        var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
        var on = land.some(function (l) { return l.isPointInFill(p); });
        box.classList.toggle("is-reaching", on);
        if (!on) return;
        var dx = p.x - from[0], dy = p.y - from[1], k = dx > 0 ? -.2 : .2;
        line.setAttribute("d", "M" + from + "Q" + ((from[0] + p.x) / 2 - dy * k).toFixed(1) + " " + ((from[1] + p.y) / 2 + dx * k).toFixed(1) + " " + p.x.toFixed(1) + " " + p.y.toFixed(1));
        dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y);
        label.setAttribute("x", p.x + 16); label.setAttribute("y", p.y - 12);
      };
      art.addEventListener("pointermove", reach); art.addEventListener("pointerdown", reach);
      art.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") box.classList.remove("is-reaching"); });
    }
    return function (dt) {
      var pl = place(box, pin);
      if (!pl.seen && cur !== null) return false;
      var held = box.offsetHeight - pin.offsetHeight > 40, to;
      if (reduce) to = 1;
      else if (held) to = pl.run > 0 ? .72 + .28 * clamp(pl.run / .5) : .72 * pl.enter;
      else { var r = svg.getBoundingClientRect(); to = clamp((window.innerHeight * .86 - r.top) / (r.height * .95)); }
      if (cur === null) cur = to;
      var off = to - cur;
      cur = Math.abs(off) < .0008 ? to : cur + off * soft(dt, 120);
      dash(main, cur);
      islands.forEach(function (el, i) { dash(el, clamp((cur - when[i][0]) / (when[i][1] - when[i][0]))); });
      box.classList.toggle("is-home", cur > .5);
      box.classList.toggle("is-lit", cur > .93);
      if (cur <= .93) box.classList.remove("is-reaching");
      return Math.abs(off) >= .0008;
    };
  }

  /* — Ovaio policistico — */
  function ring(box) {
    var pin = box.querySelector(".ring__pin"), canvas = box.querySelector(".ring__live"), art = box.querySelector(".ring__art"), g = canvas.getContext("2d");
    if (!g || reduce) return null;
    var days = [].slice.call(box.querySelectorAll(".ring__days circle"));
    // (The names, from the first the ribbon passes, at the foot, to the last.)
    var names = [].slice.call(box.querySelectorAll(".ring__names li")), pins = [].slice.call(box.querySelectorAll(".ring__pins g"));
    var marks = names.map(function (li, i) { return { el: li, pin: pins[i], s: Math.PI + Math.acos(parseFloat(li.style.getPropertyValue("--y"))) }; });
    // (As `stillRing` in tools/scenes.mjs: change both. All in units of the
    // ring's radius; s is the way along the ribbon, 0 at the top of the ring.)
    var TURN = Math.PI * 2, IN = 2, W = 0, H = 0, R = 0, cx = 0, cy = 0, S = [], open = 0, calm = null, was = "", held = !!window.rlOpening;
    if (held) window.rlOpening.then(function () { held = false; ask(); });
    function along(s) { return clamp((s + IN) / (IN + TURN)); }
    function long(s) { return .186 + Math.pow(along(s), 1.2) * 2.14; }
    var C = [[81, 57, 79], [168, 96, 106], [232, 124, 97]], tints = [];
    for (var n = 0; n <= 100; n++) {
      var c = n < 50 ? 0 : 1, f = n / 50 - c;
      tints.push("rgb(" + C[c].map(function (v, j) { return Math.round(v + (C[c + 1][j] - v) * f); }).join(",") + ")");
    }
    function size() {
      var r = canvas.getBoundingClientRect(), a = art.getBoundingClientRect(), dpr = Math.min(window.innerWidth >= 1000 ? 2 : 1.5, window.devicePixelRatio || 1);
      if (!r.width) return;
      W = r.width; H = r.height; R = a.width / 2; cx = a.left - r.left + R; cy = a.top - r.top + R;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = g.lineJoin = "round";
      // Close together where it bends hard, further apart where it is calm.
      S = []; var from = -(W - cx) / R - .3, ph = 0, s;
      for (s = -IN; s > from; s -= .02) ph -= .02 / long(s) * TURN;
      for (s = from; s < TURN; ) { S.push([s, ph]); var d = Math.min(long(s) / 26, .035); d = Math.min(d, TURN - s) || d; ph += d / long(s) * TURN; s += d; }
      S.push([TURN, ph]);
    }
    // Where it is at s, with q of the calm come.
    function at(s, ph, q) {
      var k = along(s), a = .15 * Math.pow(1 - k, 1.8) * Math.min(1, k * 9 + .3) * (1 - q) * Math.sin(ph + q * 2.6), t = -Math.PI / 2 - s;
      return s < 0 ? [cx - s * R, cy - (1 + a) * R] : [cx + (1 + a) * Math.cos(t) * R, cy + (1 + a) * Math.sin(t) * R];
    }
    function draw(head, q) {
      g.clearRect(0, 0, W, H);
      var i = 0, knot = null, last = null, end = S.length - 1, tail = S[0][0] * (1 - q);
      // (As it settles, what is still on the way in is drawn round too: at
      // the end only the circle is left.)
      while (i < end && S[i][0] < tail) i++;
      while (i < end && S[i][0] < head) {
        var k = along(S[i][0]);
        g.beginPath(); g.strokeStyle = tints[Math.round(k * 100)];
        // (Settled, it is nearly as thick all the way round.)
        g.lineWidth = R * (.024 + .135 * Math.pow(k, 1.1 - .72 * q));
        if (!last) last = knot = at(S[i][0], S[i][1], q);
        g.moveTo(last[0], last[1]);
        for (var j = 0; j < 4 && i < end && S[i][0] < head; j++, i++) {
          // (Through the middles, with the points as handles: no corners.)
          var b = S[i + 1], a = S[i], u = Math.min(b[0], head), p = at(u, a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1), q);
          var e = u === head || i + 1 === end ? p : [(knot[0] + p[0]) / 2, (knot[1] + p[1]) / 2];
          g.quadraticCurveTo(knot[0], knot[1], e[0], e[1]); knot = p; last = e;
        }
        g.stroke();
      }
      days.forEach(function (d, n) { d.style.opacity = clamp((head - n / 28 * TURN) * 3 + .1); });
      marks.forEach(function (m) { var on = head > m.s + .12; m.el.classList.toggle("is-on", on); m.pin.classList.toggle("is-on", on); });
      box.classList.toggle("is-open", head > .9);
    }
    box.classList.add("is-live");
    size();
    var again = function () { size(); was = ""; ask(); };
    if ("ResizeObserver" in window) new ResizeObserver(again).observe(canvas); else window.addEventListener("resize", again);
    return function (dt) {
      if (held || !W) return false;
      var r = art.getBoundingClientRect(), vh = window.innerHeight, opening = open < 1;
      if (opening) {
        // (On phones the ring stands under the words: it waits to be seen.)
        if (!open && r.top > vh * .8) return false;
        open = r.bottom < 0 ? 1 : Math.min(1, open + dt / 2100);
      } else if (r.bottom < -200 && calm !== null) return false;
      var room = box.offsetHeight - pin.offsetHeight, top = box.getBoundingClientRect().top;
      var to = room > 40 ? clamp((parseFloat(getComputedStyle(pin).top) - top) / (room * .85)) : clamp((Math.min(vh * .46, r.top + window.scrollY) - r.top) / (vh * .4));
      if (calm === null) calm = to;
      var off = to - calm;
      calm = Math.abs(off) < .0008 ? to : calm + off * soft(dt, 120);
      var e = open < .5 ? 2 * open * open : 1 - Math.pow(2 - 2 * open, 2) / 2;
      var head = S[0][0] + (TURN - S[0][0]) * e, now = head.toFixed(4) + " " + calm.toFixed(4);
      if (now !== was) { was = now; draw(head, ease(calm)); }
      return opening || Math.abs(off) >= .0008;
    };
  }

  /* — In studio — */
  function siena(box) {
    var pin = box.querySelector(".siena__pin"), svg = box.querySelector("svg"), line = box.querySelector(".siena__line"), past = box.querySelector(".siena__past");
    var bits = [].slice.call(box.querySelectorAll(".siena__bits")).map(function (el) { return { el: el, x: +el.dataset.x }; });
    // How far along the line each x is: [part of its length, x].
    var L = svg.getAttribute("data-line").split(",").map(function (p) { p = p.split(" "); return [+p[0], +p[1]]; });
    if (reduce) return null;
    var cur = null, was = -1;
    function lengthAt(x) { for (var i = 1; i < L.length; i++) if (L[i][1] >= x) { var a = L[i - 1], b = L[i]; return a[0] + (b[0] - a[0]) * (x - a[1]) / (b[1] - a[1] || 1); } return 1; }
    // (The furthest it has reached: the tower's crown leans back a little.)
    function xAt(l) { var x = L[0][1]; for (var i = 1; i < L.length; i++) { var a = L[i - 1], b = L[i]; if (b[0] >= l) return Math.max(x, a[1] + (b[1] - a[1]) * (l - a[0]) / (b[0] - a[0] || 1)); x = Math.max(x, b[1]); } return x; }
    box.classList.add("is-live");
    window.addEventListener("resize", function () { was = -1; });
    return function (dt) {
      var pl = place(box, pin), r = pin.getBoundingClientRect();
      if (!pl.seen && cur !== null) return false;
      var to = pl.run;
      if (box.offsetHeight - pin.offsetHeight > 40) to = pl.run > 0 ? .3 + .7 * clamp(pl.run / .88) : .3 * pl.enter;
      else { var a = svg.getBoundingClientRect(); to = clamp((window.innerHeight * .92 - a.top - a.height * .4) / (window.innerHeight * .6)); }
      if (cur === null) cur = to;
      var off = to - cur;
      cur = Math.abs(off) < .0008 ? to : cur + off * soft(dt, 120);
      if (cur !== was) {
        was = cur;
        // From the screen's left edge to its right one, whatever its width.
        var m = svg.getScreenCTM(), from = lengthAt((r.left - m.e) / m.a - 20), end = lengthAt((r.right - m.e) / m.a + 20);
        var l = from + (end - from) * cur, x = xAt(l);
        line.style.strokeDasharray = l.toFixed(4) + " 3";
        past.setAttribute("width", (x + 1500).toFixed(1));
        bits.forEach(function (b) { b.el.classList.toggle("is-on", x >= b.x); });
        box.classList.toggle("is-lit", x >= 1226);
      }
      return Math.abs(off) >= .0008;
    };
  }

  /* — In studio: the room — */
  // The line goes along the ground, up one side of the window, over it and
  // away; the photograph is uncovered under it as it crosses.
  function room(box) {
    var art = box.querySelector(".room__art"), win = box.querySelector(".room__win");
    // `data-at`: along the line to the window's left foot, its side, its arch; then where its two sides stand.
    var lines = [].slice.call(box.querySelectorAll(".room__line")).map(function (svg) { return { svg: svg, path: svg.querySelector("path"), at: svg.getAttribute("data-at").split(" ").map(Number) }; });
    if (reduce) return null;
    var cur = null, was = -1;
    box.classList.add("is-live");
    window.addEventListener("resize", function () { was = -1; });
    return function (dt) {
      var r = art.getBoundingClientRect(), vh = window.innerHeight;
      if ((r.bottom < -100 || r.top > vh + 100) && cur !== null) return false;
      var from = vh * .84, to = clamp((from - r.top) / (from - Math.max(72, Math.min(vh * .3, vh - r.height))));
      if (cur === null) cur = to;
      var off = to - cur;
      cur = Math.abs(off) < .0008 ? to : cur + off * soft(dt, 120);
      if (cur !== was) {
        was = cur;
        lines.forEach(function (n) {
          var m = n.svg.getScreenCTM(), a = n.at;
          if (!m || !n.svg.clientWidth) return;
          var up = a[0] + a[1], over = up + a[2], down = over + a[1];
          var P = [[0, a[0] - a[3] + -m.e / m.a - 30], [.12, a[0]], [.32, up], [.74, over], [.92, down], [1, down + (window.innerWidth - m.e) / m.a - a[4] + 40]], i = 1;
          while (i < 5 && cur > P[i][0]) i++;
          var l = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * clamp((cur - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
          n.path.style.strokeDasharray = l.toFixed(1) + " 9999";
          win.style.setProperty("--open", ((1 - Math.cos(Math.PI * clamp((l - up) / a[2]))) / 2).toFixed(4));
        });
      }
      return Math.abs(off) >= .0008;
    };
  }

  /* — The first step — */
  function ending(box) {
    var pin = box.querySelector(".ending__pin"), svg = box.querySelector("svg"), line = box.querySelector(".ending__line"), path = box.querySelector("#ending-path");
    // `foot`: where the R itself begins along the line; before it, the tail
    // that comes up from below. `rise`: the tail and the stem, bottom to top,
    // as [part of the length, height in the held screen].
    var foot = +svg.getAttribute("data-foot"), band = box.previousElementSibling, rise = null, held = 0, low = 0;
    var cur = null, was = -9, plum = null, side = null;
    if (!reduce) box.classList.add("is-live");
    function lay() {
      var m = line.getScreenCTM(), y0 = pin.getBoundingClientRect().top;
      if (!m) return;
      var whole = path.getTotalLength(), end = foot + (1 - foot) * .3;
      rise = []; held = pin.offsetHeight; was = -9;
      for (var i = 0; i <= 24; i++) { var p = path.getPointAtLength(whole * end * i / 24); rise.push([end * i / 24, p.y * m.d + m.f - y0]); }
      low = upTo(held + 5 * m.d);
    }
    // How long the line is when its end stands at this height.
    function upTo(y) {
      for (var i = 1; i < rise.length; i++) if (rise[i][1] <= y) { var a = rise[i - 1], b = rise[i]; return a[0] + (b[0] - a[0]) * clamp((a[1] - y) / (a[1] - b[1] || 1)); }
      return rise[rise.length - 1][0];
    }
    window.addEventListener("resize", function () { rise = null; });
    return function (dt) {
      var pl = place(box, pin), r = box.getBoundingClientRect(), vh = window.innerHeight, top = parseFloat(getComputedStyle(pin).top) || 72;
      // Under the header from halfway up the ribbon that brings the plum.
      var edge = r.top - (band ? band.offsetHeight * .45 : 0), on = edge <= top, by = edge < vh / 2 && r.bottom > vh / 2;
      if (on !== plum) window.rlGround("night", "ending", plum = on);
      if (by !== side) window.rlGround("rail-night", "ending", side = by);
      if (reduce || !pl.seen && cur !== null) return false;
      if (!rise) lay();
      if (!rise) return false;
      // -1 to 0 as the screen comes up, 0 to 1 while it is held.
      var start = vh * .97, to = box.offsetHeight - held > 40
        ? (pl.run > 0 ? clamp(pl.run / .85) : clamp((start - r.top) / (start - top)) - 1)
        : 2 * clamp((start - r.top) / (start - top)) - 1;
      if (cur === null) cur = to;
      var off = to - cur;
      cur = Math.abs(off) < .001 ? to : cur + off * soft(dt, 120);
      if (cur !== was) {
        was = cur;
        // Coming up, its end climbs from the foot of the window, half as fast
        // again as the page; held, it goes round to the end of the last
        // stroke, then the tail follows and the letter stands on its own.
        var u = Math.max(0, cur), up = (1 + Math.min(0, cur)) * (start - top), l0 = upTo(vh - top - (start - top) * .5);
        var head = cur < 0 ? upTo(vh - (start - up) - up * .5) : l0 + (1 - l0) * clamp(u / .72);
        var tail = u > .62 ? low + (foot - low) * ease(clamp((u - .62) / .28)) : 0;
        line.style.visibility = head > .004 ? "" : "hidden";
        line.style.strokeDasharray = Math.max(0, head - tail).toFixed(4) + " 3";
        line.style.strokeDashoffset = (-tail).toFixed(4);
        box.classList.toggle("is-on", cur >= (window.innerWidth >= 1000 ? .6 : .8));
      }
      return Math.abs(off) >= .001;
    };
  }

  [["[data-gut]", gut], ["[data-wave]", wave], ["[data-italy]", italy], ["[data-ring]", ring], ["[data-siena]", siena], ["[data-room]", room], ["[data-ending]", ending]].forEach(function (s) {
    [].forEach.call(document.querySelectorAll(s[0]), function (el) { var f = s[1](el); if (f) scenes.push(f); });
  });
  if (!scenes.length) return;
  ask();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  window.addEventListener("load", ask);
})();

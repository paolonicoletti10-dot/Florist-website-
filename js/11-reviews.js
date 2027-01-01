/* The four Google reviews on the home: a list that opens (Paolo, 2026-12-26).
 * A row is a name and one line of that person's own words; it opens on the
 * whole passage. They are plain <details>, so they work without this file,
 * from the keyboard and with «find in page». Here each one opens smoothly, and
 * its rule becomes a small ribbon that ends on a ring, as the page's own does:
 * the same for all four (Paolo: four different ones felt unintentional). One is
 * open at a time (2027-01-01): the list keeps its height, and what is under it
 * its place.
 * Nothing moves by itself: the row that is open from the start draws once,
 * when it comes in. */
(function () {
  "use strict";
  var list = document.querySelector(".reviews");
  if (!list) return;
  var reduce = !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg", W = 0, TIME = 1250, BACK = 620, PEEK = .03;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t * t * (3 - 2 * t); }

  // The ribbon in a row w wide, drawn as far as t (0 to 1): first the line, then
  // the ring at its end, closed from where the line meets it.
  function ribbon(w, t) {
    if (t <= 0) return "";
    var r = Math.max(6.5, Math.min(10, w * .01)), x = w - r * 2 - 2, way = 1 - Math.pow(1 - clamp(t / .5), 3), turn = ease(clamp((t - .46) / .54));
    var d = "M0 0L" + (x * way).toFixed(1) + " 0";
    if (turn > 0) {
      // (In two halves: an arc that ends where it starts is not drawn at all.)
      var to = function (k) { var a = Math.PI + k * 2 * Math.PI; return "A" + r + " " + r + " 0 0 1 " + (x + r + r * Math.cos(a)).toFixed(2) + " " + (r * Math.sin(a)).toFixed(2); };
      d += "M" + x.toFixed(2) + " 0" + (turn > .5 ? to(.5) : "") + to(turn);
    }
    return d;
  }

  var rows = [].slice.call(list.querySelectorAll("details")).map(function (d, i) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "reviews__ink"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    // One colour for all: coral where it starts, plum where it ends.
    svg.innerHTML = (i ? "" : '<defs><linearGradient id="reviews-ribbon" gradientUnits="userSpaceOnUse" x1="0" y1="0" y2="0"><stop offset="0" stop-color="#e87c61"/><stop offset=".55" stop-color="#a8606a"/><stop offset="1" stop-color="#51394f"/></linearGradient></defs>') + "<path/>";
    // (Beside the <details>, not in it: what is inside a closed one is not drawn.)
    d.parentNode.insertBefore(svg, d);
    return { d: d, box: d.querySelector(".reviews__more"), ink: svg.querySelector("path"), on: d.open, t: 0, go: null, move: null, seen: false };
  });
  list.classList.add("is-live");

  function paint(r) { r.ink.setAttribute("d", ribbon(W, r.t)); }
  // Every ribbon on its way, one frame at a time; it stops when they are there.
  var raf = 0;
  function frame(now) {
    raf = 0;
    rows.forEach(function (r) {
      var g = r.go;
      if (!g) return;
      if (g.t0 === null) g.t0 = now;
      var k = clamp((now - g.t0) / g.time);
      r.t = g.from + (g.to - g.from) * k;
      if (k >= 1) r.go = null; else if (!raf) raf = requestAnimationFrame(frame);
      paint(r);
    });
  }
  // `time`: how long the whole ribbon would take.
  function ink(r, to, time) {
    if (reduce) { r.t = to; paint(r); return; }
    if (r.t === to) { r.go = null; return; }
    r.go = { from: r.t, to: to, t0: null, time: Math.max(120, time * Math.abs(to - r.t)) };
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function draw(r) { ink(r, r.on ? 1 : 0, r.on ? TIME : BACK); }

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
    m = r.move = r.box.animate([{ height: from + "px" }, { height: (on ? full : 0) + "px" }], { duration: 520, easing: "cubic-bezier(.3, .7, .2, 1)", fill: "both" });
    m.onfinish = function () {
      if (r.move !== m) return;
      r.move = null;
      if (!on) r.d.open = false;
      m.cancel(); r.box.style.overflow = "";
    };
    draw(r);
  }

  // The others close. One that closes above takes the chosen row up with it:
  // if that would put it under the header, the page goes along.
  function only(r) {
    var over = 0, at = rows.indexOf(r);
    rows.forEach(function (q, i) { if (q !== r && q.on) { if (i < at) over += q.box.offsetHeight; set(q, false); } });
    if (!over) return;
    var bar = document.querySelector(".site-header"), miss = (bar ? bar.offsetHeight : 0) + 24 - (r.d.getBoundingClientRect().top - over);
    if (miss <= 0) return;
    var y = Math.max(0, window.scrollY - miss), lenis = window.siteLenis;
    if (lenis && lenis.scrollTo && !reduce) lenis.scrollTo(y, { duration: .6 });
    else window.scrollTo({ top: y, behavior: reduce ? "instant" : "smooth" });
  }

  function lay() {
    var w = list.clientWidth;
    if (!w || w === W) return;
    W = w;
    list.querySelector("#reviews-ribbon").setAttribute("x2", w);
    rows.forEach(paint);
  }
  lay();

  rows.forEach(function (r) {
    var head = r.d.querySelector("summary");
    head.addEventListener("click", function (e) { e.preventDefault(); set(r, !r.on); if (r.on) only(r); });
    // Opened by the browser itself (a word found in the page): keep up with it.
    r.d.addEventListener("toggle", function () {
      if (r.move || r.d.open === r.on) return;
      r.on = r.d.open; r.seen = true; r.d.classList.toggle("is-on", r.on); draw(r);
      if (r.on) only(r);
    });
    // With a mouse, a closed row shows the first bit of its ribbon.
    head.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !r.on && !reduce && r.t <= PEEK) ink(r, PEEK, 420 / PEEK); });
    head.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !r.on && !reduce && r.t <= PEEK) ink(r, 0, 420 / PEEK); });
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

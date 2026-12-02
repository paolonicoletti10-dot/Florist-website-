/*
 * One ribbon runs through the whole page. In the hero it draws itself on
 * load at a slow, constant speed and carries the symptoms; below the hero it
 * follows the scroll (and rewinds when you scroll back up), linking the
 * sections and becoming the track of the four steps.
 *
 * The band is built from a centreline: samples are smoothed, offset by half
 * the local width on each side, and painted as short slices so the colour
 * can travel from plum to coral and the band can be revealed slice by slice.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Line icons on a 24x24 grid. `glyph-anim` marks the part that moves:
  // once when the ribbon reaches the icon, and in a loop on hover.
  var ICONS = {
    gonfiore:
      '<g class="glyph-anim"><path d="M9.5 2.5v3C6 6 3.6 8.6 3.6 12.6c0 4.6 3.6 8 8.2 8 3.2 0 5.4-1.6 6.6-3.8h2.6"/>' +
      '<path d="M12.6 2.5v3.6c0 2.6 1.6 4.4 3.6 5.6 1.1.7 1.9 1.6 2.2 2.6h2"/></g>' +
      '<g class="glyph-anim glyph-anim--rays"><path d="M19.6 6.6l1.3-1.2M20.8 10.2l1.6-.4M1.6 7.6l1 .8"/></g>',
    digestione:
      '<path d="M4.6 4.4C3.5 6 3.2 8.6 3.2 12s.4 6.2 1.6 7.8M19.4 4.4c1.1 1.6 1.4 4.2 1.4 7.6"/>' +
      '<path class="glyph-anim" d="M7 6.2h10a1.9 1.9 0 0 1 0 3.8H8.6a1.9 1.9 0 0 0 0 3.8h7.8a1.9 1.9 0 0 1 0 3.8H9.4A2 2 0 0 0 7.4 19.6v1"/>',
    diete:
      '<rect x="3" y="5" width="14.5" height="13.5" rx="2"/><path d="M7 3v4M13.5 3v4M3 9.5h14.5M6.2 12.6h2M10 12.6h2M6.2 15.6h2"/>' +
      '<g class="glyph-anim"><circle cx="17.4" cy="17.4" r="4.1"/><path d="M14.5 14.5l5.8 5.8"/></g>',
    confusione:
      '<path d="M8 21.2v-3.4c-2-1.4-3.6-3.8-3.6-6.7A7.6 7.6 0 0 1 12 3.6a7.6 7.6 0 0 1 7.5 6.4l1.5 3.3h-1.9v2.8a2 2 0 0 1-2 2h-2v3.1"/>' +
      '<g class="glyph-anim"><path d="M9.9 9.4a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1.1.8-1.1 1.6v.4"/><path d="M12 15.8v.1"/></g>',
    energia:
      '<rect x="2.2" y="7" width="17" height="10" rx="2"/><path d="M21.6 10.4v3.2M8 3.4l.6 1.6M12 3v1.7M16 3.4l-.6 1.6"/>' +
      '<rect class="glyph-anim" x="4.2" y="9" width="3" height="6" rx=".6"/>'
  };

  // Hero centrelines (viewBox units). The desktop one is traced from the
  // reference image; widths are smoothed along the ribbon afterwards.
  var HERO = {
    desktop: {
      speed: 400, // viewBox units per second, constant
      ring: 40,
      lineHeight: 23,
      points: [
        // (The arm over the copy runs a little higher and slimmer than traced,
        // to leave the copy room on smaller screens; Paolo, 9 Nov.)
        [-70, -20], [50, 45], [140, 79], [230, 92], [320, 95], [410, 88], [500, 78], [590, 72],
        [680, 70], [725, 72], [815, 85], [905, 112], [970, 146], [1040, 200], [1080, 250], [1107, 337],
        [1092, 405], [1050, 455], [989, 501], [900, 540], [830, 560], [764, 571], [674, 583], [584, 592],
        [494, 602], [404, 612], [314, 625], [230, 642], [150, 668], [88, 705], [48, 760], [40, 820],
        // Round the bottom left corner and sweep out of the frame under the
        // approach, as in the reference.
        [60, 880], [110, 925], [170, 955], [246, 982], [336, 1006], [426, 1018], [516, 1022], [651, 1019],
        [786, 1012], [921, 1008], [1056, 1013], [1146, 1022], [1281, 1046], [1416, 1068], [1560, 1094]
      ],
      widths: [
        74, 78, 68, 52, 46, 46, 50, 64,
        84, 98, 124, 146, 156, 170, 182, 198,
        192, 182, 168, 156, 144, 130, 112, 100,
        92, 88, 87, 88, 90, 92, 96, 98,
        94, 88, 82, 74, 64, 56, 50, 46,
        44, 46, 50, 56, 62, 70, 76
      ],
      segments: [
        { at: 10, icon: "gonfiore", label: ["Gonfiore"] },
        { at: 13, icon: "digestione", label: ["Digestione"] },
        { at: 15, icon: "diete", label: ["Diete che", "non durano"] },
        { at: 18, icon: "confusione", label: ["Confusione", "alimentare"] },
        // Further along than it was, clear of the hero's button (Paolo, 9 Nov).
        { at: 20.4, icon: "energia", label: ["Poca energia"] }
      ],
      bounds: [11.8, 14.1, 16.6, 19.2],
      portrait: [80, 122, 390, 547], // x, y, width, height in the viewBox
      // The portrait is clipped along this stretch of centreline, so it never
      // shows below the band that passes in front of it.
      portraitClip: [23, 29]
    },
    mobile: {
      speed: 190,
      ring: 30,
      lineHeight: 18,
      points: [
        [470, 64], [340, 54], [205, 82], [108, 146], [74, 246], [112, 342], [212, 400], [306, 462],
        [330, 562], [286, 654], [176, 702], [76, 760], [40, 850], [34, 960]
      ],
      widths: [8, 96, 126, 128, 128, 128, 128, 128, 128, 128, 126, 104, 60, 34],
      segments: [
        { at: 2, icon: "gonfiore", label: ["Gonfiore"] },
        { at: 4, icon: "digestione", label: ["Digestione"] },
        { at: 6, icon: "diete", label: ["Diete che", "non durano"] },
        { at: 8, icon: "confusione", label: ["Confusione", "alimentare"] },
        { at: 10, icon: "energia", label: ["Poca energia"] }
      ]
    }
  };

  // The colour runs plum to coral over the whole page.
  // The ribbon stays in the plum family all along the page (Paolo's review,
  // 2026-10-15: on the light pages plum is the second colour and coral only
  // the accent): deep plum, lightening a little towards the end.
  var FROM = [0x4a, 0x28, 0x3e], TO = [0x74, 0x43, 0x5a];
  // Along the method's steps it warms up to coral, through the mauve
  // (Paolo's brief, 2026-10-16: the path done so far, plum to coral).
  var MAUVE = [0x8d, 0x5a, 0x68], CORAL = [0xe8, 0x7c, 0x61]; // the page's coral (#e87c61)
  function blend(a, b, t) { return a.map(function (c, i) { return c + (b[i] - c) * t; }); }
  function rgb(c, shade) {
    var k = shade || 1;
    return "rgb(" + c.map(function (v) { return Math.round(v * k); }).join(",") + ")";
  }
  function mix(t, shade) { return rgb(blend(FROM, TO, t), shade); }

  function el(name, attrs, parent) {
    var node = document.createElementNS(SVG_NS, name);
    for (var key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }

  // One animation-frame loop for the whole page. The ribbon, the knot and
  // the flower ask it for a frame (asking twice in a frame counts once) and
  // all of them run in the same callback, after one read of the scroll
  // position (ticker.y): scroll events only ask, they never draw.
  var ticker = (function () {
    var queue = [], raf = 0, api = { y: window.scrollY };
    function run(now) {
      raf = 0;
      api.y = window.scrollY;
      var q = queue;
      queue = [];
      for (var i = 0; i < q.length; i++) q[i](now);
    }
    api.request = function (fn) {
      if (queue.indexOf(fn) < 0) queue.push(fn);
      if (!raf) raf = requestAnimationFrame(run);
    };
    return api;
  })();

  // Commit one header tone after this frame's scene updates. A small
  // hysteresis keeps a stopped/reversing scroll from toggling at one opacity.
  // The knot and its flower handoff share one coverage owner below.
  var headerTone = (function () {
    var levels = {}, dark = false, header = null, pending = false;
    function commit() {
      pending = false;
      var coverage = 0;
      for (var k in levels) coverage = Math.max(coverage, levels[k]);
      var next = dark ? coverage > .42 : coverage >= .58;
      header = header || document.querySelector(".site-header");
      if (!header || next === dark) return;
      dark = next;
      header.classList.toggle("is-dark", dark);
    }
    return {
      set: function (who, coverage) {
        levels[who] = Math.max(0, Math.min(1, Number(coverage) || 0));
        if (pending) return;
        pending = true;
        // Runs after all callbacks in the shared RAF, before paint. Unlike
        // a second RAF, this does not lag the visible background by a frame.
        if (typeof queueMicrotask === "function") queueMicrotask(commit);
        else Promise.resolve().then(commit);
      }
    };
  })();

  // Phones fire "resize" whenever the address bar slides in or out while
  // scrolling (scrolling up shows it). Only a new width, or a large change
  // of height as when a desktop window is resized, changes the layout enough
  // to rebuild for; rebuilding mid-scroll is what made scrolling up stutter.
  function onLayoutResize(fn, delay) {
    var w = window.innerWidth, h = window.innerHeight, timer = 0;
    window.addEventListener("resize", function () {
      var nw = window.innerWidth, nh = window.innerHeight;
      if (nw === w && Math.abs(nh - h) < 160) return;
      w = nw; h = nh;
      clearTimeout(timer);
      timer = setTimeout(fn, delay);
    });
  }

  // Positions on the page only change when its height does (fonts, images,
  // a rebuilt ribbon). Scroll handlers use positions measured then, instead
  // of measuring the page on every scroll, which can force a layout per frame.
  function onPageResize(fn) {
    if (!window.ResizeObserver) return;
    var raf = 0;
    new ResizeObserver(function () {
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; fn(); });
    }).observe(document.body);
  }

  // Uniform Catmull-Rom spline through the points, as cubic Beziers.
  function spline(pts) {
    var curves = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      curves.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
        [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
    }
    return curves;
  }

  // Dense polyline along the curves with cumulative arc length.
  function measure(curves) {
    var xs = [], ys = [], len = [], keys = [0], total = 0, steps = 60;
    curves.forEach(function (c, ci) {
      for (var j = ci === 0 ? 0 : 1; j <= steps; j++) {
        var t = j / steps, u = 1 - t;
        var x = u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0];
        var y = u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1];
        if (xs.length) total += Math.hypot(x - xs[xs.length - 1], y - ys[ys.length - 1]);
        xs.push(x); ys.push(y); len.push(total);
      }
      keys.push(total);
    });
    function at(s) {
      var lo = 0, hi = len.length - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (len[mid] < s) lo = mid; else hi = mid; }
      var t = (s - len[lo]) / ((len[hi] - len[lo]) || 1);
      return { x: xs[lo] + (xs[hi] - xs[lo]) * t, y: ys[lo] + (ys[hi] - ys[lo]) * t };
    }
    return { length: total, keys: keys, at: at };
  }

  function gaussian(values, sigma) {
    var r = Math.ceil(sigma * 3), kernel = [], out = [];
    for (var i = -r; i <= r; i++) kernel.push(Math.exp(-(i * i) / (2 * sigma * sigma)));
    for (var k = 0; k < values.length; k++) {
      var sum = 0, wsum = 0;
      for (var j = -r; j <= r; j++) {
        var idx = Math.min(values.length - 1, Math.max(0, k + j));
        sum += values[idx] * kernel[j + r]; wsum += kernel[j + r];
      }
      out.push(sum / wsum);
    }
    return out;
  }

  // Even, smoothed samples along a centreline with a width at each one.
  // `faces` (optional, one per point) says which side of the ribbon shows:
  // 1 is the front, 0 the back (seen where it folds behind itself).
  function geometry(points, widths, opts, faces) {
    var step = 3;
    var geo = measure(spline(points));
    var count = Math.max(2, Math.ceil(geo.length / step) + 1);
    var raw = [];
    for (var k = 0; k < count; k++) raw.push(geo.at(Math.min(geo.length, k * step)));
    var xs = gaussian(raw.map(function (p) { return p.x; }), opts.posSigma || 5);
    var ys = gaussian(raw.map(function (p) { return p.y; }), opts.posSigma || 5);
    var keyIdx = geo.keys.map(function (s) { return s / step; });
    var lin = [], face = [];
    for (k = 0; k < count; k++) {
      var i = 0;
      while (i < keyIdx.length - 2 && k > keyIdx[i + 1]) i++;
      var t = Math.min(1, Math.max(0, (k - keyIdx[i]) / ((keyIdx[i + 1] - keyIdx[i]) || 1)));
      lin.push(widths[i] + (widths[i + 1] - widths[i]) * t);
      // A fold (0 to 1 or back) flips at once; in-between values twist gradually.
      var fa = faces ? faces[i] : 1, fb = faces ? faces[i + 1] : 1;
      face.push(Math.abs(fb - fa) === 1 ? (t < .5 ? fa : fb) : fa + (fb - fa) * t);
    }
    var ws = gaussian(lin, opts.wSigma || 14);
    var frames = [];
    for (k = 0; k < count; k++) {
      var a = Math.max(0, k - 2), b = Math.min(count - 1, k + 2);
      var tx = xs[b] - xs[a], ty = ys[b] - ys[a], len = Math.hypot(tx, ty) || 1;
      frames.push({ x: xs[k], y: ys[k], nx: -ty / len, ny: tx / len, w: ws[k], face: face[k] });
    }
    return {
      count: count, step: step, frames: frames, keyIdx: keyIdx,
      indexAt: function (i) {
        var whole = Math.floor(i), frac = i - whole;
        var s0 = keyIdx[Math.min(whole, keyIdx.length - 1)], s1 = keyIdx[Math.min(whole + 1, keyIdx.length - 1)];
        return Math.round(s0 + (s1 - s0) * frac);
      },
      nearest: function (x, y) {
        var best = 0, bd = Infinity;
        for (var k = 0; k < count; k++) {
          var d = (frames[k].x - x) * (frames[k].x - x) + (frames[k].y - y) * (frames[k].y - y);
          if (d < bd) { bd = d; best = k; }
        }
        return best;
      }
    };
  }

  function outline(g, from, to, scale) {
    var left = [], right = [];
    for (var k = Math.max(0, from); k <= Math.min(g.count - 1, to); k++) {
      var f = g.frames[k], h = f.w * (scale || 1) / 2;
      left.push((f.x + f.nx * h).toFixed(1) + "," + (f.y + f.ny * h).toFixed(1));
      right.push((f.x - f.nx * h).toFixed(1) + "," + (f.y - f.ny * h).toFixed(1));
    }
    return left.concat(right.reverse()).join(" ");
  }

  // A half disc on the band at frame f, bulging forwards (dir 1) or back.
  function halfDisc(f, dir, scale) {
    var r = f.w * (scale || 1) / 2, tx = f.ny * dir, ty = -f.nx * dir, pts = [];
    for (var i = 0; i <= 12; i++) {
      var a = -Math.PI / 2 + Math.PI * i / 12, ca = Math.cos(a), sa = Math.sin(a);
      pts.push((f.x + r * (ca * tx + sa * f.nx)).toFixed(1) + "," + (f.y + r * (ca * ty + sa * f.ny)).toFixed(1));
    }
    return pts.join(" ");
  }

  // Paint the band as short overlapping slices (so the colour can travel
  // along it and so it can be revealed slice by slice, including where it
  // crosses itself). Stretches where the back of the ribbon shows are darker
  // and sit behind the rest; where the front begins or ends, and at the tip
  // while it draws, the band is rounded off like a soft fold.
  // Options: `tone` gives the colour at each sample, instead of the page's
  // plum along the whole band; `gloss` how strong the sheen is there (0 to
  // 1). `flat` leaves out the blurred shadow and sheen: each blurred group
  // becomes a layer of its own, and on the method's stage (one moving layer,
  // a screen wide and three tall) those layers were more than a phone's
  // tile memory holds; its CSS drop shadow stands in for them there.
  function paint(svg, g, opts) {
    var tone = opts && opts.tone, gloss = opts && opts.gloss, flat = opts && opts.flat;
    var defs = el("defs", {}, svg), filters = 0;
    // Each blurred group gets its own filter: when one piece of the band
    // appears, only its own group is blurred again, not every group sharing
    // the filter along the page (which phones felt on every scroll).
    function blurred(parent, std, pad, attrs) {
      var id = "ribbon-blur-" + filters++;
      el("feGaussianBlur", { stdDeviation: std }, el("filter", { id: id, x: -pad + "%", y: -pad + "%", width: 100 + 2 * pad + "%", height: 100 + 2 * pad + "%" }, defs));
      attrs = attrs || {};
      attrs.filter = "url(#" + id + ")";
      return el("g", attrs, parent);
    }

    // Drop shadow: its own blurred layer under the band, so neighbouring
    // pieces never darken each other's fill.
    var shadowLayer = el("g", { transform: "translate(0 18)", opacity: .34 }, svg);
    var shadows = [], sChunk = null;
    for (var s = 0, m = 0; !flat && s < g.count - 1; s += 12, m++) {
      if (m % 40 === 0) sChunk = blurred(shadowLayer, 15, 60);
      shadows.push({ k: s, el: el("polygon", { points: outline(g, s, s + 13, .92), fill: "#392236", visibility: "hidden" }, sChunk) });
    }

    var backLayer = el("g", {}, svg), layer = el("g", {}, svg);
    function front(k) { return g.frames[Math.min(k, g.count - 1)].face >= .5; }
    function colour(k) {
      var shade = .7 + .3 * g.frames[Math.min(k, g.count - 1)].face;
      return tone ? rgb(tone(Math.min(k, g.count - 1)), shade) : mix(k / (g.count - 1), shade);
    }
    var slice = 3, chunkSize = 40, slices = [], chunks = { f: [null, 0], b: [null, 0] };
    for (var k = 0; k < g.count - 1; k += slice) {
      var c = front(k + 1) ? chunks.f : chunks.b;
      if (c[1]++ % chunkSize === 0) c[0] = el("g", {}, front(k + 1) ? layer : backLayer);
      slices.push({ k: k, el: el("polygon", { points: outline(g, k, k + slice + 1), fill: colour(k + 1), visibility: "hidden" }, c[0]) });
    }
    // Satin sheen along the middle of the front of the band (in blurred
    // groups of a few pieces each, like the shadow).
    var sheen = el("g", { opacity: .07 }, layer), sheenGroup = null;
    var sheenParts = [];
    for (k = 0; !flat && k < g.count - 1; k += 60) {
      if (!front(k) || !front(k + 60)) continue;
      var shine = gloss ? gloss(k + 30) : 1;
      if (shine <= 0) continue;
      if (sheenParts.length % 6 === 0) sheenGroup = blurred(sheen, 6, 20);
      sheenParts.push({ k: k, el: el("polygon", { points: outline(g, k, k + 61, .3), fill: "#fff", "fill-opacity": +shine.toFixed(2), visibility: "hidden" }, sheenGroup) });
    }

    function cap(k, dir) { return halfDisc(g.frames[k], dir); }
    // Rounded folds where the front starts or ends.
    var folds = [];
    for (k = 1; k < g.count; k++) {
      var was = front(k - 1), is = front(k);
      if (was === is) continue;
      // A gradual change is a twist, not a fold: no cap there.
      var f0 = g.frames[Math.max(0, k - 8)].face, f1 = g.frames[Math.min(g.count - 1, k + 8)].face;
      if (Math.abs(f1 - f0) < .8) continue;
      folds.push({ k: is ? k + 1 : k, el: el("polygon", { points: cap(is ? k + 1 : k - 1, is ? -1 : 1), fill: colour(is ? k + 1 : k - 1), visibility: "hidden" }, layer) });
    }
    var tipFront = el("polygon", { visibility: "hidden" }, layer), tipBack = el("polygon", { visibility: "hidden" }, backLayer);

    function sync(list, want, state) {
      for (; state.n < want; state.n++) list[state.n].el.setAttribute("visibility", "visible");
      for (; state.n > want; state.n--) list[state.n - 1].el.setAttribute("visibility", "hidden");
    }
    function upTo(list, limit, pad) {
      var i = 0;
      while (i < list.length && list[i].k + (pad || 0) < limit) i++;
      return i;
    }
    var st = { slices: { n: 0 }, shadows: { n: 0 }, sheen: { n: 0 } }, shownEnd = -1;

    return {
      defs: defs, layer: layer,
      // Show the band up to sample `tip`, with a rounded tip. Only what
      // changes is touched: even rewriting an attribute with the same value
      // makes the browser repaint the whole ribbon.
      reveal: function (tip) {
        var end = Math.max(0, Math.min(Math.round(tip), g.count - 1));
        if (end === shownEnd) return;
        shownEnd = end;
        sync(slices, upTo(slices, end), st.slices);
        sync(shadows, upTo(shadows, end), st.shadows);
        sync(sheenParts, upTo(sheenParts, end, 60), st.sheen);
        folds.forEach(function (f) {
          var on = f.k <= end;
          if (on !== f.on) { f.on = on; f.el.setAttribute("visibility", on ? "visible" : "hidden"); }
        });
        var showTip = end > 2;
        var on = front(end) ? tipFront : tipBack, off = on === tipFront ? tipBack : tipFront;
        off.setAttribute("visibility", "hidden");
        if (!showTip) { on.setAttribute("visibility", "hidden"); return; }
        on.setAttribute("points", cap(end, 1));
        on.setAttribute("fill", colour(end));
        on.setAttribute("visibility", "visible");
      }
    };
  }

  /* ---------- Hero: symptoms on the ribbon, Riccardo behind it ---------- */

  // The hero part of the route comes from the traced centreline in the
  // hero's own viewBox, mapped to page pixels through the placeholder SVG.
  function heroMap(heroSvg, J) {
    var ctm = heroSvg.getScreenCTM();
    if (!ctm || !heroSvg.getBoundingClientRect().width) return null;
    var jr = J.getBoundingClientRect();
    var s = ctm.a, ox = ctm.e - jr.left, oy = ctm.f - jr.top;
    return { s: s, x: function (x) { return x * s + ox; }, y: function (y) { return y * s + oy; } };
  }

  function heroDecor(svg, g, cfg, map, layer, defs, portraitSrc) {
    var marks = [];
    if (portraitSrc && cfg.portrait) {
      var pr = cfg.portrait;
      var img = el("image", {
        class: "ribbon__portrait", href: portraitSrc, preserveAspectRatio: "xMidYMax meet",
        x: map.x(pr[0]).toFixed(1), y: map.y(pr[1]).toFixed(1), width: (pr[2] * map.s).toFixed(1), height: (pr[3] * map.s).toFixed(1)
      });
      svg.insertBefore(img, defs.nextSibling);
      // The cut-out's shoulders end at the photo's own edges, and its foot
      // is a straight cut: those three edges fade into the cream (Paolo,
      // 9 Nov: no hard cut), the band passing in front where the fade ends.
      // The head and the chest stay whole.
      var mask = el("mask", { id: "ribbon-portrait-fade", maskContentUnits: "objectBoundingBox" }, defs);
      el("rect", { width: 1, height: 1, fill: "#fff" }, mask);
      [["l", 0, 0, .14, 1, 1, 0, 0, 0], ["r", .86, 0, .14, 1, 0, 0, 1, 0], ["b", 0, .64, 1, .36, 0, 0, 0, 1]].forEach(function (e) {
        var gr = el("linearGradient", { id: "ribbon-portrait-fade-" + e[0], x1: e[5], y1: e[6], x2: e[7], y2: e[8] }, defs);
        [[0, 0], [.55, .4], [1, 1]].forEach(function (st) { el("stop", { offset: st[0], "stop-color": "#000", "stop-opacity": st[1] }, gr); });
        el("rect", { x: e[1], y: e[2], width: e[3], height: e[4], fill: "url(#ribbon-portrait-fade-" + e[0] + ")" }, mask);
      });
      img.setAttribute("mask", "url(#ribbon-portrait-fade)");
      if (cfg.portraitClip) {
        // Clip along the centreline so Riccardo never shows below the band
        // that passes in front of him.
        var ca = g.indexAt(cfg.portraitClip[0]), cb = g.indexAt(cfg.portraitClip[1]), pts = [];
        for (var k = ca; k <= cb; k++) pts.push(g.frames[k].x.toFixed(1) + "," + g.frames[k].y.toFixed(1));
        pts.push("-300," + (g.frames[cb].y + 60).toFixed(1), "-300,-300", g.frames[ca].x.toFixed(1) + ",-300");
        var clip = el("clipPath", { id: "ribbon-portrait" }, defs);
        el("polygon", { points: pts.join(" ") }, clip);
        img.setAttribute("clip-path", "url(#ribbon-portrait)");
      }
    }

    (cfg.bounds || []).forEach(function (b) {
      var k = g.indexAt(b), f = g.frames[k], h = f.w / 2 + 2;
      var line = el("line", {
        class: "ribbon__divider",
        x1: (f.x + f.nx * h).toFixed(1), y1: (f.y + f.ny * h).toFixed(1),
        x2: (f.x - f.nx * h).toFixed(1), y2: (f.y - f.ny * h).toFixed(1)
      }, layer);
      marks.push({ k: k, el: line });
    });

    cfg.segments.forEach(function (seg) {
      var k = g.indexAt(seg.at), f = g.frames[k], lines = seg.label, r = cfg.ring, lh = cfg.lineHeight;
      var group = el("g", { class: "seg", "data-icon": seg.icon }, svg);
      var iconY = -(2 * r + 10 + lines.length * lh) / 2 + r;
      var anchor = el("g", { transform: "translate(" + f.x.toFixed(1) + " " + f.y.toFixed(1) + ") scale(" + map.s.toFixed(4) + ")" }, group);
      var icon = el("g", { class: "seg__icon" }, anchor);
      var badge = el("g", { class: "seg__badge" }, icon);
      el("circle", { class: "ribbon__ring", cx: 0, cy: iconY, r: r }, badge);
      var size = r * 1.18, scale = size / 24;
      var glyph = el("g", { class: "ribbon__glyph", transform: "translate(" + (-size / 2).toFixed(1) + " " + (iconY - size / 2).toFixed(1) + ") scale(" + scale.toFixed(3) + ")" }, badge);
      glyph.innerHTML = ICONS[seg.icon];
      var text = el("text", { class: "ribbon__label", "text-anchor": "middle" }, icon);
      lines.forEach(function (line, j) {
        el("tspan", { x: 0, y: (iconY + r + lh * (j + 1) - 2).toFixed(1) }, text).textContent = line;
      });
      marks.push({ k: k, el: group });
    });
    return marks;
  }

  /* ---------- The rest of the route, through the sections ---------- */

  function rel(node, origin) {
    var r = node.getBoundingClientRect();
    return { left: r.left - origin.left, top: r.top - origin.top, width: r.width, height: r.height,
      right: r.right - origin.left, bottom: r.bottom - origin.top,
      cx: r.left - origin.left + r.width / 2, cy: r.top - origin.top + r.height / 2 };
  }

  // After the hero the ribbon leaves the scene under "Dal sintomo a un nuovo
  // equilibrio" and travels out of frame past the social proof and the
  // problem. It comes back in the solution section, relaxed, guides the
  // steps and ends calm and straight at the final button. Points are
  // [x, y, width, face].
  // A straight run out of frame, in even steps: one long step followed by a
  // short one makes the spline overshoot well past its end, and the ribbon
  // would come back in only once the reading line had passed that dip.
  function offRun(x, y0, y1, w) {
    var pts = [], n = Math.max(1, Math.round((y1 - y0) / 500));
    for (var i = 0; i <= n; i++) pts.push([x, y0 + (y1 - y0) * i / n, w]);
    return pts;
  }

  // Where the laptop on Riccardo's desk is on the page when the problem's
  // stage lets go of it (it is sticky until then, so it is measured from
  // the section's end), with its screen; null without the desk.
  function laptopAt(J) {
    var sec = J.querySelector(".problem.is-staged.has-desk"), base = sec && sec.querySelector(".laptop__base");
    var scr = sec && sec.querySelector(".laptop__screen");
    if (!base || !base.offsetWidth) return null;
    var layer = base.offsetParent, top = rel(sec, J.o).bottom - layer.offsetHeight;
    return {
      release: top,
      base: { left: base.offsetLeft, right: base.offsetLeft + base.offsetWidth, cx: base.offsetLeft + base.offsetWidth / 2, top: top + base.offsetTop, bottom: top + base.offsetTop + base.offsetHeight },
      scr: { left: scr.offsetLeft, w: scr.offsetWidth, cx: scr.offsetLeft + scr.offsetWidth / 2, top: top + scr.offsetTop, h: scr.offsetHeight }
    };
  }

  // Into each pinned stage (the method's steps, the client stories) at its
  // top edge and out at its bottom edge (`plans` come from the stages):
  // straight for two steps on either side of each edge, so the stage's own
  // copy of the ribbon, which starts and ends with these same points, meets
  // this one exactly there. In between the stage covers this ribbon, so it
  // simply runs down out of sight. Where one stage ends right where the next
  // begins, at the same x, the two share that edge's points. Returns the
  // last point's y.
  // An edge can lean (`exitSlope`, dx per dy, which a joined next stage
  // takes as its `entrySlope`): its points then lie on that straight line,
  // so both ribbons still meet exactly. A joined edge has the later stage's
  // width (`seamW`); the earlier stage learns it as `seamOut`.
  function seamRun(pts, plans, w) {
    plans.forEach(function (plan, j) {
      var prev = plans[j - 1];
      plan.joined = !!prev && Math.abs(prev.bottom - plan.top) < 2 && Math.abs(prev.exit - plan.entry) < 1;
      if (plan.joined) { plan.entrySlope = prev.exitSlope || 0; prev.seamOut = plan.seamW || w; }
    });
    plans.forEach(function (plan, j) {
      var s = plan.s, y0 = plan.top + 2 * s, y1 = plan.bottom - 2 * s, next = plans[j + 1];
      var mi = plan.entrySlope || 0, mo = plan.exitSlope || 0;
      var wi = plan.joined ? plan.seamW || w : w, wo = next && next.joined ? next.seamW || w : w;
      var In = function (y) { return plan.entry + mi * (y - plan.top); };
      var Out = function (y) { return plan.exit + mo * (y - plan.bottom); };
      if (plan.joined) plan.iIn = plans[j - 1].iOut;
      else { plan.iIn = pts.length; pts.push([plan.entry, plan.top, wi, 1]); }
      pts.push([In(plan.top + s), plan.top + s, wi, 1], [In(y0), y0, wi, 1]);
      var n = Math.max(1, Math.round((y1 - y0) / 400));
      for (var i = 1; i < n; i++) pts.push([In(y0) + (Out(y1) - In(y0)) * i / n, y0 + (y1 - y0) * i / n, w, 1]);
      pts.push([Out(y1), y1, wo, 1], [Out(plan.bottom - s), plan.bottom - s, wo, 1]);
      plan.iOut = pts.length;
      pts.push([plan.exit, plan.bottom, wo, 1]);
      if (!next || !next.joined) pts.push([Out(plan.bottom + s), plan.bottom + s, w, 1], [Out(plan.bottom + 2 * s), plan.bottom + 2 * s, w, 1]);
    });
    return pts[pts.length - 1][1];
  }

  // Down the phone's lane in even steps with a little sway (and through
  // the pinned stages, straight; if the last one lets the ribbon go away
  // from the lane, it crosses back into it below).
  function laneRun(pts, x, y, end, w, plans) {
    if (plans.length) {
      var p0 = plans[0], last = plans[plans.length - 1];
      for (; y < p0.top - 2 * p0.s - 100; y += 200) pts.push([x + (pts.length % 2 ? 4 : -4), y, w]);
      pts.push([x, p0.top - 2 * p0.s, w], [x, p0.top - p0.s, w]);
      y = seamRun(pts, plans, w);
      if (Math.abs(last.exit - x) > 1) {
        pts.push([(last.exit + x) / 2 + 20, y + .14 * last.V, w], [x + 4, y + .26 * last.V, w]);
        y += .26 * last.V;
      }
      y += 200;
    }
    for (; y < end; y += 200) pts.push([x + (pts.length % 2 ? 4 : -4), y, w]);
  }

  // One wide return curve carries the three service landmarks. Its lower
  // turn descends centrally beside the method title, before the steps open
  // out again. Narrow/static layouts retain their clear reading-side lane.
  function solutionPassage(W, w, lap, intro, service, entry, endY, wide, copy) {
    var pts = [], markers = []; pts.markers = markers;
    copy = copy || service;
    function add(x, y, width) { pts.push([x, y, width, 1]); }
    function cubic(a, b, c, d, wa, wb, taperAt) {
      var length = Math.hypot(b[0]-a[0],b[1]-a[1]) + Math.hypot(c[0]-b[0],c[1]-b[1]) + Math.hypot(d[0]-c[0],d[1]-c[1]);
      var steps = Math.max(12, Math.ceil(length / 3)), last = a;
      if (!pts.length) add(a[0],a[1],wa);
      for (var i=1; i<=steps; i++) {
        var t=i/steps, u=1-t, x=u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0];
        var y=u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1];
        if (i===steps || Math.hypot(x-last[0],y-last[1])>=24) {
          var widthT=Math.min(1,t/(taperAt || 1));
          add(x,y,wa+(wb-wa)*widthT*widthT*(3-2*widthT)); last=[x,y];
        }
      }
    }
    function line(x0,y0,x1,y1,wa,wb) {
      cubic([x0,y0],[x0+(x1-x0)/3,y0+(y1-y0)/3],[x0+(x1-x0)*2/3,y0+(y1-y0)*2/3],[x1,y1],wa,wb);
    }
    if (wide) {
      // The icons sit on the ribbon while their words stay in the cream
      // pockets inside the broad return. A calmer width opens the curves.
      var band=112, opening=86, topY=Math.max(intro.bottom+band*.70,lap ? lap.base.bottom+band*.80 : 0);
      var bottomY=Math.max(copy.bottom+w/2+40,topY+band*2);
      var r=(bottomY-topY)/2, left=W*.14, turnX=left+r, cy=topY+r;
      // Out of the laptop it grows from nothing; without the desk (reduced
      // motion) it comes in whole from just past the right edge, rather than
      // as a needle growing out of the lane.
      var x0=lap ? lap.base.cx : W+opening, y0=lap ? lap.base.top : topY-100, k=.55228475;
      // The initial downwards tangent stays beside the preceding intro,
      // then opens into a horizontal sweep above the service composition.
      cubic([x0,y0],[x0,topY],[turnX+(x0-turnX)*.55,topY],[turnX,topY],lap ? 0 : opening,opening);
      cubic([turnX,topY],[turnX-k*r,topY],[left,cy-k*r],[left,cy],opening,band,.42);
      cubic([left,cy],[left,cy+k*r],[turnX-k*r,bottomY],[turnX,bottomY],band,band);
      // The third landmark remains on the broad curve before the taper.
      markers.push({x:left+r*(1-Math.SQRT1_2),y:cy-r*Math.SQRT1_2,labelShift:r*.32});
      markers.push({x:left,y:cy});
      markers.push({x:left+r*(1-Math.SQRT1_2),y:cy+r*Math.SQRT1_2,labelShift:-r*.32});
      if (entry < W*.7) {
        // The annotated direction: an early, broad central descent. Both
        // ends share the neighbouring tangents; no extra branch or loop.
        var dx=entry-turnX, dy=endY-bottomY;
        // Wide, short windows need a longer vertical handle so the thick
        // band's inner edge stays open at the bottom of the bend.
        var aspect=Math.max(0,Math.min(1,(dx/Math.max(1,dy)-2.5)/1.5));
        var handle=.60+.40*aspect*aspect*(3-2*aspect);
        cubic([turnX,bottomY],[turnX+dx*.66,bottomY],
          [entry,endY-dy*handle],[entry,endY],band,w,.72);
        return pts;
      }
      var rr=Math.max(w*.65,Math.min(120,endY-bottomY-48)), cornerX=entry-rr;
      var run=cornerX-turnX, n=Math.max(1,Math.ceil(run/24)), returnY=bottomY+24;
      for (var i=1;i<=n;i++) {
        var t=i/n, x=turnX+run*t, taper=Math.min(1,(x-turnX)/Math.max(180,W*.14));
        add(x,bottomY+24*t*t*(3-2*t),band+(w-band)*taper*taper*(3-2*taper));
      }
      cubic([cornerX,returnY],[cornerX+k*rr,returnY],[entry,returnY+rr-k*rr],[entry,returnY+rr],w,w);
      line(entry,returnY+rr,entry,endY,w,w);
      return pts;
    }
    if (!lap) {
      line(entry,intro.top-90,entry,endY,w,w);
    } else {
      var sc=lap.scr, x0=sc.cx, y0=sc.top+sc.h*.40;
      var y3=Math.min(endY,intro.top-48), h=Math.max(1,y3-y0), dx=entry-x0;
      cubic([x0,y0],[x0+dx*.64,y0],[entry,y3-h*.44],[entry,y3],0,w);
      line(entry,y3,entry,endY,w,w);
    }
    for (var j=0;j<3;j++) markers.push({x:entry,y:copy.bottom+65+j*100});
    return pts;
  }

  function wideRoute(J, W, w, from, plans) {
    var q = function (sel) { return rel(J.querySelector(sel), J.o); };
    var sol = q("#metodo"), intro = q(".solution__intro"), service = q(".solution__service"), copy = q(".solution__service-copy");
    var proc = q(".process"), head = q(".process__head");
    var cases = q("#casi"), fin = q("#parliamone"), btn = q("[data-anchor=end]");
    var calm = w * .85, off = W + w * 3, lap = laptopAt(J);
    var nums = [].map.call(J.querySelectorAll(".pstep__node"), function (n) { return rel(n, J.o); });
    var p0 = plans[0], entry = p0 ? p0.entry : W * .96;
    var endY = p0 ? p0.top - 72 : sol.bottom - 72;
    var startY = lap ? lap.scr.top - 260 : sol.top - 360;
    var pts = offRun(off, from.y + 160, startY, w).map(function (p) { return p.concat(1); });
    pts.push([off, startY + 100, 0, 1]);
    var passage = solutionPassage(W, w, lap, intro, service, entry, endY, true, copy);
    J.serviceMarks = passage.markers; pts = pts.concat(passage);
    function onward(p, width) { if (p[1] > pts[pts.length - 1][1] + 60) pts.push([p[0], p[1], width, 1]); }
    if (plans.length) {
      pts.push([p0.entry, p0.top - 36, w, 1]);
      seamRun(pts, plans, w);
    } else {
      // The unpinned list keeps its numbered nodes in the same right lane,
      // so the ribbon never has to cross the heading or reading copy.
      var last = nums[nums.length - 1], end = q(".process__end");
      pts.push([entry, head.top, w, 1], [entry, head.bottom + 20, w, 1], [nums[0].cx, Math.max(head.bottom + 40, nums[0].cy - 55), w, 1]);
      nums.forEach(function (nu) { pts.push([nu.cx, nu.cy, w, 1]); });
      // The compact static handoff continues in its clear right lane;
      // no detour across the incoming stories heading is needed.
      pts.push([last.cx, end.bottom + 32, w, 1], [W * .96, proc.bottom, w, 1], [W * .955, proc.bottom + 60, w, 1]);
      // and down the right, past the client stories.
      onward([W * .955, cases.top + cases.height * .5], w);
    }
    onward([W * .952, cases.top + cases.height * .6], calm);
    onward([W * .95, fin.top + 20], calm);
    // Down the right and one broad quarter turn into the button's row (a
    // tight elbow before), then along it; the rounded end peeks out to the
    // left of the button, as if pinned to it.
    var row = btn.cy - 6;
    landing(pts, row, btn.right + W * .06, calm);
    var from = pts[pts.length - 1][0], n = Math.max(1, Math.round((from - btn.cx) / 150));
    for (var j = 1; j <= n; j++) pts.push([from + (btn.cx - from) * j / n, row, calm, 1]);
    pts.push([btn.left - calm * .4, row, calm, 1]);
    return pts;
  }

  // From the last point (heading down) to the `row`, heading left, in one
  // quarter turn as broad as the room allows, ending no further left than
  // `stop`.
  function landing(pts, row, stop, w) {
    // (Points already too close to the row would make the turn fold back.)
    while (pts.length > 2 && pts[pts.length - 1][1] > row - 64) pts.pop();
    var p = pts[pts.length - 1], x = p[0];
    var R = Math.max(24, Math.min(260, row - p[1] - 24, x - stop));
    if (row - R - p[1] > 120) pts.push([x, row - R, w, 1]);
    for (var i = 1; i <= 6; i++) {
      var a = Math.PI / 2 * i / 6;
      pts.push([x - R + R * Math.cos(a), row - R + R * Math.sin(a), w, 1]);
    }
  }

  function narrowRoute(J, W, start, w, plans) {
    var q = function (sel) { return rel(J.querySelector(sel), J.o); };
    var lane = W * .94, off = -w * 3;
    var sol = q("#metodo"), intro = q(".solution__intro"), service = q(".solution__service"), copy = q(".solution__service-copy");
    var btn = q("[data-anchor=end]"), lap = laptopAt(J), p0 = plans[0];
    var startY = lap ? lap.scr.top - 260 : sol.top - 360;
    var pts = [[20, start.y + 90, w]].concat(offRun(off, start.y + 260, startY, w));
    pts.push([off, startY + 100, 0]);
    var entry = p0 ? p0.entry : W - 26, endY = p0 ? p0.top - 72 : sol.bottom - 72;
    var passage = solutionPassage(W, w, lap, intro, service, entry, endY, false, copy);
    J.serviceMarks = passage.markers; pts = pts.concat(passage);
    if (plans.length) {
      pts.push([p0.entry, p0.top - 36, w]);
      var y = seamRun(pts, plans, w), last = plans[plans.length - 1];
      if (Math.abs(last.exit - lane) > 1) {
        pts.push([(last.exit + lane) / 2, y + .14 * last.V, w], [lane, y + .26 * last.V, w]);
        y += .26 * last.V;
      }
      laneRun(pts, lane, y + 200, btn.cy - 160, w, []);
    } else {
      // Native/reduced-motion keeps the existing readable list and its nodes.
      var proc = q(".process"), head = q(".process__head"), end = q(".process__end");
      var nums = [].map.call(J.querySelectorAll(".pstep__node"), function(n) { return rel(n,J.o); });
      pts.push([entry, head.top, w], [entry, head.bottom + 12, w], [nums[0].cx, Math.max(head.bottom + 30, nums[0].cy - 25), w]);
      nums.forEach(function(n) { pts.push([n.cx,n.cy,w]); });
      pts.push([nums[3].cx, end.bottom + 40, w], [lane, Math.max(end.bottom + 120, proc.bottom + 20), w]);
      laneRun(pts, lane, pts[pts.length - 1][1] + 180, btn.cy - 160, w, []);
    }
    // One quarter turn into the button's row, ending under its right end.
    landing(pts, btn.cy, btn.right - 30, w);
    var from = pts[pts.length - 1][0], n = Math.round((from - btn.right + 30) / 150);
    for (var j = 1; j <= n; j++) pts.push([from + (btn.right - 30 - from) * j / n, btn.cy, w]);
    return pts.map(function(p) { return [p[0], p[1], p[2], 1]; });
  }

  /* ---------- One ribbon for the whole page ---------- */

  // The slow stretch. Approaching "Dal sintomo a un nuovo equilibrio" the
  // hero (with its ribbon and lines) moves at a fraction of the scroll while
  // the scroll draws the rest of the ribbon, and it lands on the frame Paolo
  // chose just as the ribbon leaves the page. It is native scrolling: the
  // hero slides over a spacer through a scroll-linked CSS animation, so it
  // never fights the browser. Desktop only.
  function slowStretch(J, wide) {
    J.classList.add("no-pin");
    J.style.setProperty("--pin-space", "0px");
    var vh = window.innerHeight, jTop = J.getBoundingClientRect().top + window.scrollY;
    var ap = J.querySelector(".approach"), cards = J.querySelector(".cards--hero");
    var pin = { from: 0, len: 0, shift: 0 };
    if (wide && ap && cards && !reduceMotion) {
      var a = ap.getBoundingClientRect(), c = cards.getBoundingClientRect();
      var frameY = Math.max(0, Math.max(a.top + window.scrollY - vh * .28, c.bottom + window.scrollY + 60 - vh));
      // The social proof must stay out of view until the stretch is over.
      var banner = J.querySelector(".banner");
      if (banner) frameY = Math.max(0, Math.min(frameY, banner.getBoundingClientRect().top + window.scrollY - vh - 10));
      var len = vh * 1.2, dist = Math.min(len * .3, frameY);
      pin = { from: Math.round(frameY - dist), len: Math.round(len), shift: Math.round(len - dist) };
    }
    J.style.setProperty("--pin-space", pin.shift + "px");
    J.style.setProperty("--pin-shift", pin.shift + "px");
    J.style.setProperty("--pin-from", pin.from + "px");
    J.style.setProperty("--pin-to", pin.from + pin.len + "px");
    J.classList.toggle("is-pinning", pin.shift > 0);

    // The same slow stretch on the social proof: the page slows down while
    // the banner, the stars and the moving reviews are on screen.
    J.style.setProperty("--proof-space", "0px");
    var proof = { from: 0, len: 0, shift: 0 }, bn = J.querySelector(".banner"), rv = J.querySelector(".reviews"), pr = J.querySelector("#problema");
    if (pin.len && bn && rv && pr) {
      var top = bn.getBoundingClientRect().top + window.scrollY, bottom = rv.getBoundingClientRect().bottom + window.scrollY;
      // Starts once the banner is up in the screen, ends once the moving
      // reviews have scrolled past.
      var f2 = bottom - vh * .3;
      var from2 = Math.max(pin.from + pin.len, top - vh * .4), dist2 = f2 - from2;
      if (dist2 > 0) { var len2 = dist2 / .45; proof = { from: Math.round(from2), len: Math.round(len2), shift: Math.round(len2 - dist2) }; }
    }
    J.style.setProperty("--proof-space", proof.shift + "px");
    J.style.setProperty("--proof-shift", proof.shift + "px");
    J.style.setProperty("--proof-from", proof.from + "px");
    J.style.setProperty("--proof-to", proof.from + proof.len + "px");
    J.classList.toggle("is-pinning-proof", proof.shift > 0);
    pin.proof = proof;
    return pin;
  }

  function build(J, heroSvg, stages) {
    // Apply layout before measuring; no scroll-time DOM reads are needed
    // for the three landmarks, even when fonts or viewport dimensions change.
    J.classList.add("has-service-ribbon");
    var serviceList = J.querySelector(".solution__essentials");
    serviceList.classList.toggle("service-marks--outside", J.clientWidth < 1180);
    var svg = J.querySelector(".journey__ribbon");
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var pin = slowStretch(J, J.clientWidth >= 1180);
    var W = J.clientWidth, H = J.scrollHeight;
    svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    J.o = J.getBoundingClientRect();
    var wide = W >= 1180;
    var cfg = heroSvg && HERO[heroSvg.getAttribute("data-ribbon")];
    var map = cfg && heroMap(heroSvg, J);

    var pts = [], heroCount = 0;
    if (map) {
      cfg.points.forEach(function (p, i) { pts.push([map.x(p[0]), map.y(p[1]), cfg.widths[i] * map.s, 1]); });
      // A narrow hero can sit inside a wider page: let the band come in from the edge.
      if (pts[0][0] > 0 && pts[0][0] < W + 20) { pts[0][0] = W + 80; pts[0][2] = pts[1][2]; }
      heroCount = pts.length;
    }
    var start = heroCount ? { x: pts[heroCount - 1][0], y: pts[heroCount - 1][1], w: pts[heroCount - 1][2] }
      : { x: wide ? W * .03 : 26, y: 0, w: wide ? 90 : 34 };
    if (!heroCount) pts.push([start.x, start.y, start.w, 1]);
    // Below the hero the band keeps one width: on wide screens the hero's
    // own (it re-enters the frame there), on phones and tablets a narrow lane.
    var w = wide ? (map ? 96 * map.s : 90) : Math.max(28, Math.min(40, start.w));
    // The pinned stages place their contents first: the route goes in and
    // out of them.
    var plans = [];
    stages.forEach(function (sg) { var pl = sg.layout(J, W, wide, w); if (pl) { pl.stage = sg; plans.push(pl); } });
    plans.sort(function (a, b) { return a.top - b.top; });
    // On wide screens the method hands the band to the stories along one
    // straight diagonal through their shared edge: from below the method's
    // closing copy (`sweep`, in its world) to the first photograph (`lead`,
    // in the stories' world, whose top is the method's bottom), instead of
    // dropping down the edge and hooking back into the gallery.
    if (wide) plans.forEach(function (a, j) {
      var b = plans[j + 1];
      if (!b || Math.abs(a.bottom - b.top) > 2 || !a.sweep || !b.lead) return;
      var m = (b.lead.x - a.sweep.x) / Math.max(1, a.worldH + b.lead.y - a.sweep.y);
      a.exit = b.entry = a.sweep.x + m * (a.worldH - a.sweep.y);
      a.exitSlope = m;
    });
    // Below the hero everything is measured in the final layout, where the
    // hero (and this ribbon) sit shifted down by the slow stretch.
    var route = wide ? wideRoute(J, W, w, start, plans) : narrowRoute(J, W, start, w, plans);
    pts = pts.concat(route.map(function (q) { return [q[0], q[1] - pin.shift, q[2], q[3]]; }));

    var g = geometry(pts.map(function (p) { return [p[0], p[1]]; }), pts.map(function (p) { return p[2]; }),
      { posSigma: 4.5, wSigma: 12 }, pts.map(function (p) { return p[3]; }));
    // Below the hero the tip follows the furthest sample above the reading line.
    var prefix = [], m = -Infinity;
    g.frames.forEach(function (f) { m = Math.max(m, f.y); prefix.push(m); });
    // Behind the pinned stages this ribbon is covered (`hide`: it skips
    // those stretches); each stage draws its own, taking it from the colour
    // it has where it comes in (this ribbon's, or the stage's before) to the
    // stage's own at its exit, and this one comes out of the last edge in
    // that colour and goes back to its plum over a screen.
    var hide = [], releases = [], covers = [], tone = null, gloss = null, chainTop = 0;
    if (plans.length) {
      var settle = window.innerHeight * .9 / g.step, ends = [], colour = null;
      var base = function (k) { return blend(FROM, TO, Math.max(0, Math.min(1, k / (g.count - 1)))); };
      var ease = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
      plans.forEach(function (pl, j) {
        pl.kIn = tipForY(prefix, pl.top - pin.shift);
        pl.kOut = tipForY(prefix, pl.bottom - pin.shift);
        if (!pl.joined) chainTop = pl.top;
        if (pl.joined) hide[hide.length - 1][1] = pl.kOut;
        else { hide.push([pl.kIn, pl.kOut]); colour = base(pl.kIn); }
        colour = pl.stage.path(route, pl, w, colour, base(pl.kOut));
        var next = plans[j + 1];
        if (!next || !next.joined) {
          ends.push({ from: hide[hide.length - 1][0], to: pl.kOut, colour: colour });
          releases.push(pl.bottom - pl.V);
          covers.push([chainTop, pl.bottom - pl.V]);
        }
      });
      // (The stage's colour from a few samples before the edge: the slices
      // overlap, and the last one of this ribbon's would show as a line.)
      tone = function (k) {
        var b = base(k), e = null;
        ends.forEach(function (x) { if (k >= x.to - 6) e = x; });
        return e ? blend(e.colour, b, ease((k - e.to) / settle)) : b;
      };
      // Its sheen fades out before each stage and back in after it (the
      // stages' ribbons have none, so it would start or stop at the edges).
      gloss = function (k) {
        var t = 1;
        ends.forEach(function (x) { t = Math.min(t, k < x.from ? (x.from - k) / settle : k > x.to ? (k - x.to) / settle : 0); });
        return ease(t);
      };
    }
    var p = paint(svg, g, { tone: tone, gloss: gloss });
    backdrop(J);
    var heroEnd = heroCount ? Math.round(g.keyIdx[heroCount - 1]) : 0;
    // The solution's stretch: from where the band comes back in (out from
    // under the laptop) to where the method's stage takes it.
    var passage = null;
    for (var pk = heroEnd, away = false; pk < g.count; pk++) {
      var pf = g.frames[pk], off = pf.x - pf.w / 2 > W || pf.x + pf.w / 2 < 0 || pf.w < 4;
      if (!away) { if (off) away = true; }
      else if (!off) { passage = [pk + 30, plans.length ? plans[0].kIn : g.count - 1]; break; }
    }
    var lineMarks = flowLines(J, g, heroEnd, W, passage);
    var marks = map ? heroDecor(svg, g, cfg, map, p.layer, p.defs, heroSvg.getAttribute("data-portrait")) : [];
    marks = marks.concat(lineMarks);
    var listBox = rel(serviceList, J.o);
    J.querySelectorAll("[data-service-mark]").forEach(function(node,i) {
      var location = J.serviceMarks[i], k = g.nearest(location.x,location.y-pin.shift), f=g.frames[k];
      node.style.left = (f.x-listBox.left).toFixed(2)+"px";
      node.style.top = (f.y+pin.shift-listBox.top).toFixed(2)+"px";
      node.style.setProperty("--label-shift",wide?(location.labelShift||0).toFixed(2)+"px":"0px");
      // Wait for the ribbon to pass the whole icon, not only its centre.
      marks.push({k:Math.min(g.count-1,k+Math.ceil((wide?72:24)/g.step)),el:node});
    });

    // The hero draws itself until the ribbon leaves the first screen; from
    // there the scroll takes over.
    var fold = window.innerHeight - (J.getBoundingClientRect().top + window.scrollY);
    // (On phones and tablets the ribbon sits below the first screen, so its
    // whole hero stretch plays once it comes into view.)
    var autoEnd = heroEnd;
    if (wide) for (var a = 0; a < heroEnd; a++) if (g.frames[a].y - g.frames[a].w / 2 > fold) { autoEnd = a; break; }

    J.classList.remove("no-pin");
    J.querySelectorAll(".station").forEach(function (node) {
      var r = rel(node, J.o);
      r.cy -= pin.shift;
      marks.push({ k: wide ? g.nearest(r.cx, r.cy) : tipForY(prefix, r.cy), el: node, station: true });
    });
    // The slow stretch draws the rest of the hero stretch, until the ribbon
    // has left the page on the right.
    var exitEnd = heroEnd;
    for (var e = autoEnd; e < heroEnd; e++) if (g.frames[e].x - g.frames[e].w / 2 > W) { exitEnd = e; break; }
    // The stretch it spends out of frame, past the proof and the problem:
    // from `gone` until it is back in at `backIn`.
    var gone = -1, backIn = -1;
    for (e = exitEnd; e < g.count; e++) {
      var f = g.frames[e], out = f.x - f.w / 2 - 30 > W || f.x + f.w / 2 + 30 < 0;
      if (gone < 0) { if (out) gone = e; }
      else if (!out) { backIn = e; break; }
    }
    if (backIn < 0) gone = -1;
    // With the desk, the ribbon waits out of sight until the problem's
    // stage lets go of the laptop it comes out from under.
    var lap = laptopAt(J);

    return {
      g: g, paint: p, prefix: prefix, marks: marks, resume: lap ? lap.release : null,
      heroEnd: autoEnd, exitEnd: exitEnd, gone: gone, backIn: backIn, pin: pin, wide: wide,
      hide: hide, releases: releases, covers: covers,
      speed: map ? cfg.speed * map.s / g.step : 0 // samples per second
    };
  }

  /* ---------- Background: the story's colours and the flow lines ---------- */

  // With the coordinated handoff, the knot and flower walls own the colour
  // transition. A page-space colour stop would rise into view before the
  // rendered zoom catches up, exposing a hard horizontal band.
  function backdrop(J) {
    var problem = J.querySelector("#problema");
    if (problem && problem.classList.contains("has-knot-handoff") && problem.classList.contains("is-staged")) {
      J.style.setProperty("--story", "linear-gradient(var(--page-cream), var(--page-cream))");
      return;
    }
    // Retain the original underlay for the unenhanced/reduced-motion flow.
    var at = function (sel, f) {
      var r = rel(J.querySelector(sel), J.o);
      return Math.round(r.top + r.height * f) + "px";
    };
    J.style.setProperty("--story", "linear-gradient(180deg, var(--page-cream) " + at("#problema", 0) + ", #b97a7c " + at("#problema", 0) +
      ", #b97a7c " + at("#problema", 1) + ", var(--page-cream) " + at("#problema", 1) + ")");
  }

  // Thin, regular lines after Paolo's original reference, running alongside
  // the hero ribbon like ripples. (In the problem, ripples around the
  // flower take their place: .bloom__lines.)
  function flowLines(J, g, heroEnd, W, passage) {
    var svg = J.querySelector(".journey__lines");
    if (!svg) return [];
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("width", W); svg.setAttribute("height", J.scrollHeight);
    svg.setAttribute("viewBox", "0 0 " + W + " " + J.scrollHeight);
    var hero = el("g", { "class": "lines lines--hero" }, svg);
    var gap = W >= 1180 ? 15 : 10, n = W >= 1180 ? 5 : 3, chunk = 45, marks = [];
    // Drawn in short pieces that fade in as the ribbon reaches them.
    for (var c0 = 0; c0 < heroEnd; c0 += chunk) {
      var piece = el("g", { "class": "lines__seg" }, hero);
      marks.push({ k: c0, el: piece });
      [-1, 1].forEach(function (side) {
        for (var i = 0; i < n; i++) {
          var d = "", prev = null, open = false;
          for (var k = Math.max(0, c0 - 3); k <= Math.min(heroEnd, c0 + chunk); k += 3) {
            var f = g.frames[k], off = side * (f.w / 2 + 20 + i * gap);
            var x = f.x + f.nx * off, y = f.y + f.ny * off;
            // Break the line where it would fold back on itself on the inside of a bend.
            var ok = !prev || ((x - prev[0]) * (f.x - prev[2]) + (y - prev[1]) * (f.y - prev[3])) > 0;
            d += (open && ok ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
            open = ok; prev = [x, y, f.x, f.y];
          }
          el("path", { d: d, opacity: (.2 - i * .035).toFixed(3) }, piece);
        }
      });
    }
    // Along the solution's broad curve (wide screens): one line each side,
    // clear of the service labels in the curve's pockets.
    if (passage && W >= 1180) {
      // (Shifted with the ribbon by the slow stretch, as the hero's lines.)
      var pass = el("g", { "class": "lines lines--hero lines--passage" }, svg);
      sideLines(pass, function (k) { return g.frames[k]; }, passage[0], passage[1], { n: 1, first: 16, gap: 0, opacity: [.2], chunk: 45 })
        .pieces.forEach(function (pc) { marks.push({ k: pc.k, el: pc.el }); });
    }

    return marks;
  }

  function tipForY(prefix, y) {
    var lo = 0, hi = prefix.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (prefix[mid] <= y) lo = mid + 1; else hi = mid; }
    return lo;
  }

  function countUp(node) {
    var to = +node.getAttribute("data-to"), start = null;
    if (reduceMotion) { node.textContent = to; return; }
    function tick(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / 1600);
      node.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // The hero stretch draws itself at a slow constant speed once the hero is
  // on screen; after that the scroll drives the tip (and rewinds it, down to
  // the end of the hero stretch).
  function initRibbon(J, getHero, stages) {
    var state = null, current = 0, heroStart = null, heroDone = reduceMotion, lastTick = 0;
    if (reduceMotion) J.classList.add("is-drawn");
    var heroClock = 0, lastNow = 0, hurry = false, root = document.documentElement;

    // The page stays still until the hero ribbon reaches its end point, so
    // the first thing everyone sees is the whole path drawing itself.
    function onTry(e) {
      if (!root.classList.contains("is-locked")) return;
      if (e.type === "keydown" && [32, 33, 34, 35, 38, 40].indexOf(e.keyCode) < 0) return;
      e.preventDefault();
      hurry = true;
    }
    function lock() {
      if (reduceMotion || !state || !state.wide || window.scrollY > 10 || location.hash) return;
      root.classList.add("is-locked");
      window.addEventListener("wheel", onTry, { passive: false });
      window.addEventListener("touchmove", onTry, { passive: false });
      window.addEventListener("keydown", onTry);
      setTimeout(unlock, 15000); // never trap anyone if something goes wrong
    }
    function unlock() {
      root.classList.remove("is-locked");
      window.removeEventListener("wheel", onTry);
      window.removeEventListener("touchmove", onTry);
      window.removeEventListener("keydown", onTry);
    }

    // Where the scroll is in the slow stretch (0 to 1), and how far the hero
    // has slid down with it.
    var animated = window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()");
    function pinAt() {
      var pin = state && state.pin;
      if (!pin || !pin.len) return 0;
      return Math.max(0, Math.min(1, (window.scrollY - pin.from) / pin.len));
    }
    function onScroll() {
      // Without scroll-linked animations the script slides the hero itself.
      if (!animated && state && state.pin.len) {
        var t = "translateY(" + (pinAt() * state.pin.shift).toFixed(1) + "px)";
        J.querySelectorAll(".stage, .journey__ribbon, .lines--hero").forEach(function (n) { n.style.transform = t; });
        var pp = state.pin.proof, sec = J.querySelector(".proof");
        if (pp.len && sec) sec.style.transform = "translateY(" + (Math.max(0, Math.min(1, (window.scrollY - pp.from) / pp.len)) * pp.shift).toFixed(1) + "px)";
      }
      kick();
    }

    function geometryStamp() {
      var stage=J.querySelector(".stage"), intro=J.querySelector(".solution__intro");
      var service=J.querySelector(".solution__service-copy"), head=J.querySelector(".process__head");
      // (offsetHeight, not scrollHeight: the ribbon's own SVG keeps the old
      // scroll height, so a shorter layout would go unnoticed and the
      // ribbon would meet the stages' edges lower than they are.)
      return [J.clientWidth,J.offsetHeight,stage&&stage.clientWidth,stage&&stage.clientHeight,
        intro&&intro.offsetHeight,service&&service.offsetHeight,head&&head.offsetHeight].join(":");
    }
    var builtStamp = "";
    function rebuild() {
      // Font-ready and window-load often resolve after the ribbon has started
      // but without any geometry changing. Do not tear down and recreate its
      // SVG in that case.
      if (state && geometryStamp() === builtStamp) return;
      var svg = J.querySelector(".journey__ribbon");
      // Rebuilt marks take their state at once instead of popping in again.
      if (state) svg.classList.add("is-rebuilding");
      var previous=state;
      state = build(J, getHero(), stages);
      builtStamp = geometryStamp();
      // A genuine reflow keeps the same place within the opening drawing,
      // even if the new geometry has a different number of sampled points.
      if (!heroDone && previous && previous.heroEnd && state.speed) {
        current = Math.min(state.heroEnd,current/previous.heroEnd*state.heroEnd);
        heroClock = current/state.speed*1000;
      }
      measure();
      if (reduceMotion) current = state.g.count;
      apply(current);
      requestAnimationFrame(function () { requestAnimationFrame(function () { svg.classList.remove("is-rebuilding"); }); });
      kick();
    }
    var at = { top: 0, page: 0 };
    function measure() {
      at.top = J.getBoundingClientRect().top + window.scrollY;
      // The journey's own end, not the page's: the footer below it can be
      // any height (it grew with the brand footer, 2026-12-02) without
      // holding back the ribbon's last stretch to the final button.
      at.page = J.getBoundingClientRect().bottom + window.scrollY;
    }
    onPageResize(measure);
    function scrollTip() {
      // Near the bottom the line drops below the viewport, so the ribbon
      // always reaches the final button.
      var left = at.page - window.scrollY - window.innerHeight;
      var f = .68 + .6 * Math.max(0, Math.min(1, 1 - left / 360));
      // As the desk lets go, the ribbon pours out from under the laptop: the
      // line starts lower and comes back up to its place over a screen.
      var d = state.resume === null ? -1 : (window.scrollY - at.top - state.resume) / window.innerHeight;
      if (d >= 0 && d < 1) f = Math.max(f, .68 + .26 * (1 - d));
      // As a pinned stage lets go, the ribbon goes on from its bottom edge
      // (where the stage's own ribbon leaves the screen) and the line comes
      // back up to its place over a screen.
      state.releases.forEach(function (at0) {
        var r = (window.scrollY - at.top - at0) / window.innerHeight;
        if (r >= 0 && r < 1) f = Math.max(f, .68 + .32 * (1 - r));
      });
      return tipForY(state.prefix, window.innerHeight * f - (at.top - window.scrollY) - pinAt() * state.pin.shift);
    }
    function apply(tip) {
      state.paint.reveal(tip);
      state.marks.forEach(function (m) {
        var on = tip >= m.k;
        if (on !== m.el.classList.contains("is-in")) {
          m.el.classList.toggle("is-in", on);
          var c = on && m.station && m.el.querySelector(".count");
          if (c) countUp(c);
        }
      });
    }
    var covered = false;
    function frame(now) {
      if (!state) return;
      // Under the pinned stages (from where the first pins to where the last
      // lets go) nothing of this ribbon shows: it is not drawn there at all.
      var y = window.scrollY - at.top, c = false;
      state.covers.forEach(function (r) { if (y > r[0] + 2 && y < r[1] - 2) c = true; });
      if (c !== covered) { covered = c; J.classList.toggle("is-covered", c); }
      var target;
      if (!heroDone) {
        if (heroStart === null) return;
        // Trying to scroll while the page is locked speeds the ribbon up.
        heroClock += Math.max(0, Math.min(100, now - (lastNow || now))) * (hurry ? 3 : 1);
        lastNow = now;
        var t = heroClock / 1000 * state.speed;
        // Scrolled on past the hero before it has finished (phones and
        // tablets have no lock): it finishes out of sight at once, so the
        // rest of the ribbon is not held back behind it.
        if (window.scrollY - at.top > state.g.frames[state.heroEnd].y) t = state.heroEnd;
        // The page frees up just before the ribbon reaches the edge.
        if (t >= state.heroEnd * .9) unlock();
        if (t >= state.heroEnd) { heroDone = true; t = state.heroEnd; J.classList.add("is-drawn"); unlock(); }
        current = t;
      } else {
        var k = pinAt(), pinning = state.pin.len && k < 1;
        target = reduceMotion ? state.g.count
          : pinning ? state.heroEnd + k * (state.exitEnd - state.heroEnd)
          : Math.max(state.exitEnd, scrollTip());
        // Out of frame nothing would show, so the tip waits where it left
        // and skips that stretch (redrawing the ribbon there every frame
        // only took time from the flower).
        var gone = state.gone, back = state.backIn;
        if (gone >= 0 && state.resume !== null && window.scrollY - at.top < state.resume && target > gone) target = gone;
        if (gone >= 0 && !pinning) {
          if (target > gone && target < back) target = gone;
          if (current > gone && current < back) current = target >= back ? back : gone;
        }
        // Behind the pinned stages, likewise.
        if (!pinning) state.hide.forEach(function (h) {
          if (target > h[0] && target < h[1]) target = h[0];
          if (current > h[0] && current < h[1]) current = target >= h[1] ? h[1] : h[0];
        });
        // Ease towards the scroll position so the ribbon glides rather than
        // jumps (the same feel at 60 or 120 Hz).
        var dt = lastTick ? Math.min(64, now - lastTick) : 16.7;
        current += (target - current) * (1 - Math.pow(1 - (pinning ? .3 : .16), dt / 16.7));
        if (Math.abs(target - current) < .5) current = target;
      }
      lastTick = now;
      apply(current);
      if (!heroDone || current !== target) ticker.request(frame);
      else lastTick = 0;
    }
    function kick() { ticker.request(frame); }

    window.addEventListener("scroll", onScroll, { passive: true });
    var timer = 0;
    onLayoutResize(rebuild, 180);
    rebuild();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
    window.addEventListener("load", rebuild);
    // Late layout shifts (videos, images, fonts) move the anchors: rebuild
    // whenever the journey changes height.
    if (window.ResizeObserver) {
      var lastH = J.offsetHeight;
      new ResizeObserver(function () {
        if (Math.abs(J.offsetHeight - lastH) < 2) return;
        lastH = J.offsetHeight; clearTimeout(timer); timer = setTimeout(rebuild, 120);
      }).observe(J);
    }

    return {
      // Start the hero stretch (called when the hero comes into view).
      play: function () {
        if (heroStart !== null || heroDone) return;
        heroStart = performance.now();
        lock();
        kick();
      }
    };
  }

  /* ---------- Social proof: the flat banner ribbon ---------- */

  // After Paolo's banner reference: a gently arched front panel whose ends
  // fold back into darker tails with a soft, rounded notch.
  function drawBanner(svg) {
    var defs = el("defs", {}, svg);
    var grad = el("linearGradient", { id: "banner-front", x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
    el("stop", { offset: 0, "stop-color": mix(.05) }, grad);
    el("stop", { offset: 1, "stop-color": mix(.95) }, grad);
    var sheen = el("linearGradient", { id: "banner-sheen", x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": .22 }, sheen);
    el("stop", { offset: .45, "stop-color": "#fff", "stop-opacity": 0 }, sheen);
    var blur = el("filter", { id: "banner-shadow", x: "-10%", y: "-30%", width: "120%", height: "160%" }, defs);
    el("feGaussianBlur", { stdDeviation: 9 }, blur);

    var tail = "M236 108C160 106 92 116 28 128Q70 156 80 184Q70 214 40 246C110 236 172 226 236 214Z";
    var fold = "M200 188L236 214L236 168Z";
    var panel = "M200 78Q600 8 1000 78L1000 188Q600 118 200 188Z";
    function mirror(d) { return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, function (m, x, y) { return (1200 - x) + " " + y; }); }

    var shadow = el("g", { "class": "banner__shadow", transform: "translate(0 14)", opacity: .3, filter: "url(#banner-shadow)", fill: "#392236" }, svg);
    [tail, mirror(tail), panel].forEach(function (d) { el("path", { d: d }, shadow); });
    var left = el("g", { "class": "banner__tail banner__tail--l" }, svg);
    el("path", { d: tail, fill: mix(.05, .72) }, left);
    el("path", { d: fold, fill: mix(.05, .5) }, left);
    var right = el("g", { "class": "banner__tail banner__tail--r" }, svg);
    el("path", { d: mirror(tail), fill: mix(.95, .72) }, right);
    el("path", { d: mirror(fold), fill: mix(.95, .5) }, right);
    var front = el("g", { "class": "banner__panel" }, svg);
    el("path", { d: panel, fill: "url(#banner-front)" }, front);
    el("path", { d: panel, fill: "url(#banner-sheen)" }, front);
  }

  /* ---------- Reviews: two rows drifting in opposite directions ---------- */

  function initReviews() {
    var box = document.querySelector("[data-reviews]");
    if (!box) return;
    var src = [].slice.call(box.querySelectorAll(".reviews__src li"));
    var half = Math.ceil(src.length / 2);
    var rows = src.length >= 6 ? [src.slice(0, half), src.slice(half)] : [src];
    rows.forEach(function (items, r) {
      var row = document.createElement("div");
      row.className = "reviews__row" + (r ? " reviews__row--reverse" : "");
      var track = document.createElement("ul");
      track.className = "reviews__track";
      // Two copies so the loop is seamless; the copy is hidden from screen readers.
      [0, 1].forEach(function (copy) {
        items.forEach(function (li) {
          var name = li.querySelector("b").textContent;
          var card = document.createElement("li");
          card.className = "review";
          if (copy) card.setAttribute("aria-hidden", "true");
          card.innerHTML = '<header><span class="review__avatar" aria-hidden="true">' + name.charAt(0) + '</span>' +
            '<span><strong>' + name + '</strong><small><span class="review__stars" aria-label="5 stelle">★★★★★</span> Google</small></span></header>';
          card.appendChild(li.querySelector("p").cloneNode(true));
          track.appendChild(card);
        });
      });
      row.appendChild(track);
      box.appendChild(row);
    });
    box.querySelector(".reviews__src").hidden = true;
    pauseOffscreen(box);
  }

  // A moving row keeps the page busy even off screen: pause it there.
  function pauseOffscreen(node) {
    if (!node || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entries) {
      node.classList.toggle("is-off", !entries[0].isIntersecting);
    }, { rootMargin: "100px 0px" }).observe(node);
  }

  // Elements that rise in once they come on screen (banner, rating).
  function initRise() {
    var nodes = [].slice.call(document.querySelectorAll(".rise, [data-banner]"));
    if (!("IntersectionObserver" in window) || reduceMotion) { nodes.forEach(function (n) { n.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: .35 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------- The knot: the ribbon ties itself ---------- */

  // After the reviews the two ends of the ribbon slide in from the sides
  // and tie the knot: Paolo's video played backwards, as frames on a canvas
  // (framePlayer, like the flower). The stage holds the screen while they
  // do, on the page as it is. Once the knot is tied the view dives into its
  // shadowed inner fold; its surroundings move outwards while the space
  // darkens toward the problem's plum, then the knot dissolves into it,
  // where the problem's flower rises. Scrolling back plays it all
  // backwards. With reduced motion the tied knot fades in instead, and out
  // where it would dive.
  var KNOT = {
    path: "assets/knot/", name: "knot", count: 58, aspect: 816 / 1440, proxy: 480, sets: [960, 1440],
    // When each frame shows, as a share of the video's scroll. The video
    // moves in uneven steps, so it is paced by how much changes from frame
    // to frame (tools/prep_knot.py measures it and prints this table).
    at: [0, .025, .066, .086, .101, .117, .128, .142, .154, .169, .182, .190, .203, .212, .223, .234, .253, .265, .277,
      .288, .308, .320, .331, .342, .362, .376, .388, .401, .423, .437, .450, .464, .487, .504, .518, .532, .556, .571,
      .585, .598, .618, .639, .669, .691, .731, .754, .776, .797, .833, .855, .874, .892, .924, .946, .963, .978, .994, 1],
    // As FLOWER's. Phones take the 960 px frames; desktops the 1440 px ones
    // at their own size, however small the knot is on screen, for the dive.
    desktop: { smooth: .12, maxLag: 6, dpr: 2, keep: 8, decodes: 4, full: true },
    phone: { smooth: .08, maxLag: 4, dpr: 1.5, keep: 8, decodes: 3 },
    // Bicycle reference: fixed 100ms response, capped travel, and waiting
    // for the next decoded pair. 49/57 ~= bicycle's 144/168 sequences/sec.
    paced: { response: .1, rate: 49 },
    blend: false, // one silhouette, as in the bicycle canvas renderer
    // Shares of the hold (the scroll while the stage stays on screen; the
    // block's height in the CSS sets it): the video plays backwards over
    // `play` (from as the knot comes up into view, well before the stage
    // stops: Paolo, 2026-10-15), the view dives over `dive`, and the knot
    // dissolves over `fade`. The tied knot rests from the end of `play` to
    // the dive, long enough to read the second headline. On the way back
    // up the camera and the dissolve catch up `back` times faster, so they
    // finish while the stage is still on screen.
    play: [-.3, .3], dive: [.6, .88], fade: [.88, .95], back: 2.4,
    // The real dark inner crease at the exact centre of knot_001 (720,408).
    // Centre the scene on that seam before advancing into it.
    // The last value is the local coverage radius relative to frame width.
    target: [.500, .500, .039]
  };

  // Extend only the free ends. The central 54% (including the whole tied
  // knot and dive target) keeps its original scale. Quadratic shoulders
  // join the unscaled middle with matching tangents; no duplicated tails.
  function knotStrips(ratio, width) {
    var left = .24, right = .78, extra = (ratio - 1) / 2;
    function map(u) {
      var x = u + extra;
      if (u < left) x -= extra * Math.pow((left - u) / left, 2);
      if (u > right) x += extra * Math.pow((u - right) / (1 - right), 2);
      return Math.round(x / ratio * width);
    }
    var stops = [], strips = [];
    for (var i = 0; i <= 16; i++) stops.push(left * i / 16);
    stops.push(right);
    for (i = 1; i <= 16; i++) stops.push(right + (1 - right) * i / 16);
    for (i = 0; i < stops.length - 1; i++) {
      var a = stops[i], b = stops[i + 1];
      strips.push({ from: a, to: b, x: map(a), width: map(b) - map(a) });
    }
    return strips;
  }

  function paintKnot(c, image, width, height, ratio) {
    if (ratio <= 1.001) { c.drawImage(image, 0, 0, width, height); return; }
    var sw = image.width || image.naturalWidth, sh = image.height || image.naturalHeight;
    knotStrips(ratio, width).forEach(function (strip) {
      if (strip.width > 0) c.drawImage(image, strip.from * sw, 0, (strip.to - strip.from) * sw, sh, strip.x, 0, strip.width, height);
    });
  }

  function initKnot() {
    var box = document.querySelector(".knot"), canvas = box && box.querySelector(".knot__canvas");
    // Without its motion controller (js/zoom-motion.js not loaded) the knot
    // stays empty rather than stopping every script on the page.
    if (!canvas || !box.offsetHeight || !window.RiccardoZoomMotion) return;
    var stage = box.querySelector(".knot__stage"), fill = box.querySelector(".knot__fill");
    var art = box.querySelector(".knot__art"), zoom = box.querySelector(".knot__zoom");
    var depth = box.querySelector(".knot__depth");
    var scene = box.querySelector(".knot__scene"), beats = box.querySelectorAll(".knot__beat"), shownScene = "";
    // Everything in the scene but the frames, which the dive needs.
    var around = box.querySelectorAll(".knot__note, .knot__decor, .knot__copy, .knot__cue, .knot__sweep");
    var problem = document.querySelector(".problem"), handoff = !!problem && !reduceMotion;
    var shownOverlap = null, shownReveal = -1, problemTop = 0, problemEnd = 0, problemDark = 0;
    // Enable before initStage measures its document position. Only the
    // staged, normal-motion layout consumes these handoff properties.
    if (handoff) problem.classList.add("has-knot-handoff");
    var pos = { top: 0, run: 1, vh: 0, dx: 0, dy: 0, max: 1 }, shownCover = -1, shownT = "", shownArt = -1, shownDepth = "";
    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    function span(s, r) { return clamp((s - r[0]) / (r[1] - r[0])); }
    function ease(t) { return t * t * (3 - 2 * t); }
    var extension = 1;
    function measure() {
      pos.top = box.getBoundingClientRect().top + window.scrollY; pos.vh = stage.clientHeight;
      pos.run = Math.max(1, box.offsetHeight - pos.vh);
      if (handoff) {
        // The flower stage pins precisely when the camera can start its
        // dissolve. This depends only on the knot geometry, never on the
        // problem's changing height, so ResizeObserver cannot feed back.
        var overlap = Math.round((pos.run * KNOT.fade[0] - box.offsetHeight) * 100) / 100;
        if (overlap !== shownOverlap) { shownOverlap = overlap; problem.style.setProperty("--knot-overlap", overlap + "px"); }
        problemTop = pos.top + box.offsetHeight + overlap;
        problemEnd = problemTop + problem.offsetHeight;
        // The header turns light again as the view pulls back to the desk.
        var dark = problem.getAttribute("data-dark-until");
        problemDark = dark ? problemTop + +dark : problemEnd;
      }
      // Measure the untransformed scene even on a resize midway through
      // the dive. Restoring the same transform avoids geometry feedback.
      var oldTransform=scene&&scene.style.transform;
      if(scene)scene.style.transform="none";
      var sr = stage.getBoundingClientRect(), ar = art.getBoundingClientRect(), T = KNOT.target;
      var sceneRect=scene?scene.getBoundingClientRect():sr;
      pos.dx = sr.width / 2 - (ar.left - sr.left + T[0] * ar.width);
      pos.dy = sr.height / 2 - (ar.top - sr.top + T[1] * ar.height);
      pos.max = Math.max(1, Math.hypot(sr.width, sr.height) / 2 / (T[2] * ar.width || 1) * 1.6);
      // On wide desktops the original artwork is only 45vw. Reach toward
      // the page edges while keeping that original width for the knot body.
      extension = window.innerWidth >= 1180 ? Math.max(1, Math.min(2.2, sr.width * .94 / (ar.width || 1))) : 1;
      var extra = (extension - 1) * ar.width / 2;
      zoom.style.left = -extra + "px";
      zoom.style.right = -extra + "px";
      box.classList.toggle("knot--extended", extension > 1.001);
      var focusX=(.5+(T[0]-.5)/extension)*100;
      zoom.style.transform="none";
      zoom.style.setProperty("--knot-focus-x",focusX+"%");
      zoom.style.setProperty("--knot-focus-y",T[1]*100+"%");
      zoom.style.setProperty("--knot-core-x",T[2]*ar.width+"px");
      zoom.style.setProperty("--knot-core-y",T[2]*ar.width*.78+"px");
      if(scene){
        scene.style.transformOrigin=(ar.left-sceneRect.left+T[0]*ar.width)+"px "+(ar.top-sceneRect.top+T[1]*ar.height)+"px";
        scene.style.transform=oldTransform||"none";
      }
      if (playback) playback.resize();
    }
    // How far through the hold the scroll is (0 to 1; below 0 while the
    // block comes up).
    function hold(y) { return Math.min(1, (y - pos.top) / pos.run); }
    var visualHold = null, lastDive = null, renderedKnot = null, reverseGate = false, playback;
    var camera = RiccardoZoomMotion.create({ maxSpeed: .9, maxAcceleration: 1.8, frequency: 6.5 });
    // Even a large wheel step gets a complete dissolve, not a quick cut.
    // A full 0->1 reveal needs at least 700ms at this maximum rate.
    var dissolve = RiccardoZoomMotion.create({ maxSpeed: 1 / .7, maxAcceleration: 8, frequency: 14 });
    var cameraReady = false, holdingViewport = false;
    var transition = [KNOT.dive[0], KNOT.fade[1]];
    function frame(now) {
      var top = pos.top - ticker.y, rawHold = hold(ticker.y), requested = rawHold;
      // Past the problem once its stage starts to scroll away (its last
      // screen), not only past its very end: a jump from the menu lands a
      // header's height short of the next section, and a camera still held
      // there would show through it.
      var pastProblem = handoff && ticker.y + pos.vh >= problemEnd;
      var beforeKnot = ticker.y < pos.top;
      // Finish tying the knot before the dive can advance. Slow loading
      // must not let zoom/fade overtake the frame sequence.
      if (!pastProblem && renderedKnot !== null && renderedKnot > .0001 && requested > KNOT.play[1]) requested = KNOT.play[1];
      if (pastProblem) requested = 1;
      var fadeRequest = requested;
      // Reverse the dissolve before retracting the camera, so the flower
      // never floats over a knot that has already started zooming out.
      // (Once the flower has all but gone, the camera may start back.)
      if (!reduceMotion && !beforeKnot && dissolve.value > .15 && requested < KNOT.fade[0]) requested = KNOT.fade[0];
      var target = span(requested, transition);
      var dt = lastDive !== null ? Math.max(0, (now - lastDive) / 1000) : 1 / 60;
      lastDive = now;
      // Restored positions and sections skipped completely start in place.
      // Never leave a floating camera running over later chapters.
      if (!cameraReady || pastProblem || beforeKnot || reduceMotion) {
        camera.reset(target); dissolve.reset(ease(span(fadeRequest, KNOT.fade))); cameraReady = true;
      }
      var phase = camera.step(target, dt, reduceMotion, target < camera.value ? KNOT.back : 1);
      // Every camera increment is rendered, including the first small
      // framing movement. A dead band here would cause a visible jump.
      visualHold = phase > 0 ? transition[0] + phase * (transition[1] - transition[0]) : Math.min(requested, transition[0]);
      var s = visualHold;
      // In reverse, leave the dive before releasing the tied knot. Wake
      // the player when this gate changes, even if native scrolling stopped.
      // On rewind the knot may begin untying during the final tiny camera
      // correction, without suppressing those camera frames themselves.
      var gated = phase > .03 || requested > KNOT.play[1] + .0001;
      if (gated !== reverseGate) { reverseGate = gated; if (playback) playback.request(); }
      // Centre the inner fold first, then approach it with the whole scene.
      // Its foreground edges expand out of view around a steady destination.
      var diveProgress=span(s,KNOT.dive),z=ease(diveProgress),t="none";
      var pose=RiccardoZoomMotion.inwardPose(diveProgress,pos.max,reduceMotion);
      // Forward follows the rendered camera; reverse may request an earlier
      // fade immediately, while the camera waits at its full zoom above.
      var fadeTarget = z >= 1 - .000001 ? ease(span(Math.min(s, fadeRequest), KNOT.fade)) : 0;
      var f = dissolve.step(fadeTarget, dt, reduceMotion || pastProblem, fadeTarget < dissolve.value ? KNOT.back : 1);
      // The scene around the knot: its lines draw as the knot ties (as the
      // frames on screen tie it, so they never run ahead), the first words
      // give way to the second once it is tied, and all of it leaves as the
      // dive begins. With reduced motion the lines are drawn already.
      if (scene) {
        var tie = reduceMotion || renderedKnot === null ? span(s, KNOT.play) : 1 - renderedKnot;
        // The first words leave (lifting a little) before the second arrive
        // (rising into place), so the two never show over each other.
        var lead = pose.context, swap = clamp((tie - .78) / .2);
        var out = ease(clamp(swap * 2)), into = ease(clamp(swap * 2 - 1));
        var key = [reduceMotion ? 1 : tie, lead, out, into].map(function (v) { return v.toFixed(3); });
        if (key.join() !== shownScene) {
          var was = shownScene.split(",");
          shownScene = key.join();
          if (key[0] !== was[0]) scene.style.setProperty("--tie", key[0]);
          if (key[1] !== was[1]) for (var k = 0; k < around.length; k++) around[k].style.opacity = key[1];
          if (beats.length > 1 && (key[2] !== was[2] || key[3] !== was[3])) {
            beats[0].style.opacity = (1 - out).toFixed(3);
            beats[0].style.transform = out ? "translateY(" + (-14 * out).toFixed(1) + "px)" : "";
            beats[1].style.opacity = key[3];
            beats[1].style.transform = into < 1 ? "translateY(" + (14 * (1 - into)).toFixed(1) + "px)" : "";
          }
        }
      }
      if (!reduceMotion && z > 0) {
        t = "translate(" + (pos.dx * pose.align).toFixed(3) + "px," + (pos.dy * pose.align).toFixed(3) + "px) scale(" + pose.scale.toFixed(6) + ")";
      }
      if (t !== shownT) { shownT=t; if(scene)scene.style.transform=t; }
      var shadow=pose.shade.toFixed(4);
      if(depth&&shadow!==shownDepth){shownDepth=shadow;depth.style.opacity=shadow;}
      // The space darkens as we enter the fold, before the flower dissolve.
      var cover = reduceMotion?ease(clamp((z-.9)/.1)):ease(span(pose.depth,[.12,.66]));
      if (cover !== shownCover) { shownCover = cover; fill.style.opacity = cover; }
      var a = (reduceMotion ? span(s, KNOT.play) : 1) * (1 - f);
      a = Math.round(a * 1000) / 1000;
      if (a !== shownArt) { shownArt = a; zoom.style.opacity = a; }
      if (handoff) {
        // One rendered dissolve controls BOTH sides of the handoff. Native
        // scroll may reach the flower early, but cannot expose its wall on
        // top of a camera that is still finishing the dive.
        var reveal = 1 - a;
        if (reveal !== shownReveal) {
          shownReveal = reveal;
          problem.style.setProperty("--knot-reveal", reveal.toFixed(3));
          problem.classList.toggle("is-knot-visible", reveal > 0);
        }
      }
      // Capture the viewport as the dive starts, while native sticky is
      // already exactly at top:0. This avoids a compositor scroll reaching
      // the sticky end before the next RAF can retain the outgoing camera.
      // The parent has an explicit height: no flow or artwork-size change.
      // Leaving above the knot resets immediately instead of floating the
      // outgoing camera over the returning social proof.
      var keepViewport = handoff && !pastProblem && !beforeKnot && f < 1 &&
        (rawHold >= KNOT.dive[0] || camera.value > 0 || dissolve.value > 0);
      if (keepViewport !== holdingViewport) {
        holdingViewport = keepViewport; box.classList.toggle("is-holding-handoff", holdingViewport);
      }
      // A single continuous owner spans the held knot camera and flower.
      // Its coverage cannot momentarily disappear when their roles swap.
      var stageTop = holdingViewport ? 0 : top >= 0 ? top : Math.min(0, top + pos.run);
      // Once the knot has dissolved, its still-present sticky container
      // must not keep a dark header over the later, light desk scene.
      var knotCoverage = (!handoff || a > 0) && stageTop <= 36 && stageTop + pos.vh > 36 ? cover : 0;
      var flowerCoverage = handoff && ticker.y + 36 > problemTop && ticker.y < problemDark ? 1 - a : 0;
      headerTone.set("journey", Math.max(knotCoverage, flowerCoverage));
      // Schedule the release even if both followers just settled at zero:
      // the next frame removes the reverse gate and can retract the zoom.
      var releaseReverse = fadeRequest < KNOT.fade[0] && requested !== fadeRequest && f === 0;
      if (camera.moving || dissolve.moving || releaseReverse) ticker.request(frame);
      else lastDive = null;
    }
    function kick() { if (lastDive === null) lastDive = performance.now(); ticker.request(frame); }
    window.addEventListener("scroll", kick, { passive: true });
    onPageResize(function () { measure(); kick(); });
    onLayoutResize(function () { measure(); kick(); }, 150);
    // The words above and below the frames move them once the fonts load.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); kick(); });
    measure();
    kick();
    playback = framePlayer(KNOT, {
      canvas: canvas, root: box, wrap: "knot__frames", still: 0,
      widthScale: function () { return extension; },
      paint: function (c, image, width, height) { paintKnot(c, image, width, height, extension); },
      // Backwards: the empty frame first, the tied knot last.
      progress: function (y) { return reverseGate ? 0 : 1 - span(hold(y), KNOT.play); },
      onMove: function (b) { renderedKnot = b; kick(); }
    });
    // initStage calls this after its height is final, including subsequent
    // viewport/font layouts. This must not depend on ResizeObserver being
    // available, and it only measures: it cannot call stage layout again.
    return { refresh: function () { measure(); kick(); } };
  }

  /* ---------- Problem: the header over it ---------- */

  function initProblemTone() {
    var sec = document.querySelector(".problem");
    if (!sec) return;
    var top = 0, bottom = 0, mid = 36;
    function measure() {
      top = sec.getBoundingClientRect().top + window.scrollY; bottom = top + sec.offsetHeight;
      var h = document.querySelector(".site-header");
      mid = h ? h.offsetHeight / 2 : 36;
    }
    function frame() {
      var y = ticker.y + mid;
      // initKnot owns the header while its rendered dissolve reveals this
      // stage; using the native target here would change tone too early.
      var coverage = Math.max(0, Math.min(1, (y - top) / 32, (bottom - y) / 32));
      headerTone.set("problem", sec.classList.contains("has-knot-handoff") ? 0 : coverage);
    }
    window.addEventListener("scroll", function () { ticker.request(frame); }, { passive: true });
    onPageResize(function () { measure(); ticker.request(frame); });
    measure();
    ticker.request(frame);
  }

  /* ---------- Problem: the stage ---------- */

  // The problem holds the screen still (the wall, the flower) while its
  // text moves up over it in three screens. Each headline slows down as it
  // comes level with the flower and glides past it slowly, long enough to be
  // read (it never stops), then picks up the speed of the scroll again until
  // the next one comes level.
  // It is still native scrolling: the section is as tall as the scroll this
  // takes, the wall and the stage are sticky, and the text's position is a
  // fixed function of a briefly smoothed scroll cursor (one reading from
  // the ticker), so scrolling back plays it backwards and nothing is ever
  // locked. The same cursor gives the flower its cue: closed on the first screen, half
  // open on the second, open on the third.
  var STAGE = {
    // Lengths in stage heights. enter: scroll with the flower alone, once the
    // stage has stopped, before the first text comes up from below; ramp:
    // scroll over which the text slows down (or picks up again); min: its
    // speed while it glides by the flower, as a share of the scroll's;
    // glide: the least and the most it travels while gliding.
    desktop: { enter: .14, ramp: .5, min: .24, glide: [.14, .32], startTitle: .255 },
    phone: { enter: .1, ramp: .4, min: .25, glide: [.2, .2], startAfterBand: .04 },
    // Start closed when the first title reaches its reference position,
    // half open at the second glide, fully open at the third.
    bloom: [0, .5, 1],
    // The end, in stage heights: the text eases to a stop on the last
    // screen (stop), the view pulls back until the stage is the screen of
    // Riccardo's laptop (zoom), and the desk holds while the solution's
    // title comes up over it (as far as the solution overlaps the problem,
    // --rise; rest without it) before it all scrolls on.
    stop: .3, zoom: 1.2, rest: .35,
    // A short, bounded response in viewport units. One cursor keeps the
    // text, flower cue and pull-back together without intercepting scroll.
    motion: { speed: 4, acceleration: 32, frequency: 20 },
    // Along the pull back, by how many times larger than at rest the desk
    // would be: the screen pulls back into the dark, the laptop's frame
    // comes out of it (frame), then the room's lights come up (room: the
    // desk fades in). Neither is drawn while it is larger than that: phones
    // keep a layer at the scale it is first drawn at, and drop parts of it
    // when that is several times the screen's size (Paolo's phone showed
    // the desk in pieces). On a screen whose shape differs from the
    // stage's, the text goes first, so no cut-off lines show on it (text,
    // along the pull back from 0 to 1).
    frame: [2.2, 1.6], room: [1.4, 1.03], text: [0, .25]
  };
  function ramp(e, z) { var x = Math.max(0, Math.min(1, (z - e[0]) / (e[1] - e[0]))); return x * x * (3 - 2 * x); }

  function initStage(onLayout) {
    var sec = document.querySelector(".problem"), stage = sec && sec.querySelector(".problem__stage");
    var track = stage && stage.querySelector(".problem__track"), text = stage && stage.querySelector(".problem__text");
    var art = stage && stage.querySelector(".bloom__art"), bloom = stage && stage.querySelector(".bloom");
    if (!track || !text || !art || reduceMotion) return null;
    sec.classList.add("is-staged");
    // Riccardo's desk: the stage ends as the screen of his laptop.
    var wall = sec.querySelector(".problem__wall"), desk = sec.querySelector(".problem__desk");
    var laptop = sec.querySelector(".problem__laptop"), screenBox = laptop && laptop.querySelector(".laptop__screen");
    var dark = sec.querySelector(".problem__dark");
    var hasDesk = !!(wall && desk && screenBox && dark), zoomAt = 0, geo = null, shownZoom = -1;
    sec.classList.toggle("has-desk", hasDesk);
    // Decoded ahead, so the desk's first frame does not wait for it.
    var face = hasDesk && desk.querySelector("img");
    if (face && face.decode) face.decode().catch(function () {});
    var screens = [].slice.call(track.querySelectorAll(".screen"));
    var titles = screens.map(function (n) { return n.querySelector(".screen__title"); });
    var phone = window.matchMedia("(max-width: 759.98px)");
    var segs = [], opens = [[0, 0]], pinTop = 0, total = 0, shown = null;
    var motion = null, stageScroll = null, lastFrame = null, onMove = null;

    // Where each screen glides and how far apart the screens are, from the
    // layout. On desktop a screen glides while it is level with the flower,
    // inside the rows of the flower's box: from when its last line comes in
    // at the box's foot until its first line reaches the box's top. On
    // phones it glides as it comes up under the flower's band.
    function layout() {
      var c = phone.matches ? STAGE.phone : STAGE.desktop, H = stage.clientHeight, v = c.min;
      // Measured as laid out, not as the camera has it.
      if (hasDesk) { geo = null; pullBack(0); }
      screens.forEach(function (n) { n.style.marginTop = ""; });
      var st = stage.getBoundingClientRect(), textTop = text.getBoundingClientRect().top - st.top;
      var ar = art.getBoundingClientRect(), header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72;
      var band = bloom.getBoundingClientRect().bottom - st.top;
      var boxTop = ar.top - st.top + ar.height * .02, boxFoot = ar.bottom - st.top - ar.height * .06;
      // Above this line a screen has gone (under the header, or the band).
      var gone = phone.matches ? band - 12 : header + H * .06;
      var top = screens.map(function (n) { return n.offsetTop; });
      var bottom = screens.map(function (n) { return n.offsetTop + n.offsetHeight; });
      // The track's offsets at the start and the end of screen i's glide,
      // for the screen moved down by sh.
      function glide(i, sh) {
        var a, b;
        if (phone.matches) { b = band + 6 - textTop - (top[i] + sh); a = b + c.glide[0] * H; }
        else {
          a = boxFoot - textTop - (bottom[i] + sh); b = boxTop - textTop - (top[i] + sh);
          var g = Math.max(c.glide[0] * H, Math.min(c.glide[1] * H, a - b)), mid = (a + b) / 2;
          a = mid + g / 2; b = mid - g / 2;
        }
        return [Math.round(a), Math.round(b)];
      }
      // Space the screens so that only one is on the stage while it glides:
      // the next one still below it, the last one already gone.
      var shift = 0, gaps = [0], starts = [], ends = [];
      screens.forEach(function (n, i) {
        var g = glide(i, shift);
        if (i) {
          var below = H - (textTop + ends[i - 1] + top[i] + shift);
          var above = textTop + g[0] + bottom[i - 1] + shift - gone;
          var m = Math.ceil(Math.max(H * .12, below, above));
          gaps.push(m); shift += m; g = [g[0] - m, g[1] - m];
        }
        starts.push(g[0]); ends.push(g[1]);
      });
      screens.forEach(function (n, i) { if (i) n.style.marginTop = gaps[i] + "px"; });
      // The scroll, piece by piece, each with the text's speed going from v0
      // to v1: the flower alone, then the first screen rises from below and
      // slows down, glides by the flower, picks up, the next one slows
      // down... and the text picks up again as the stage leaves.
      var R = c.ramp * H, at = Math.round(H * (1 + c.enter) - textTop - top[0]), s = 0, glides = [];
      segs = [];
      function piece(len, v0, v1) {
        if (len <= 0) return;
        segs.push({ s: s, len: len, v0: v0, v1: v1, from: at });
        s += len; at -= len * (v0 + v1) / 2;
      }
      // Cover D going from speed a to b, through the scroll's own speed.
      function travel(D, a, b) {
        var r1 = a < 1 ? R : 0, r2 = R, need = r1 * (1 + a) / 2 + r2 * (1 + b) / 2;
        if (need > D) { r1 *= D / need; r2 *= D / need; need = D; }
        piece(r1, a, 1); piece(D - need, 1, 1); piece(r2, 1, b);
      }
      travel(at - starts[0], 1, v);
      starts.forEach(function (a, i) {
        var from = s;
        piece((a - ends[i]) / v, v, v);
        glides.push([from, s]);
        if (i < starts.length - 1) travel(at - starts[i + 1], v, v);
      });
      if (hasDesk) {
        piece(STAGE.stop * H, v, 0);
        zoomAt = s;
        var next = sec.nextElementSibling, rise = next ? -parseFloat(getComputedStyle(next).marginTop) || 0 : 0;
        piece(STAGE.zoom * H, 0, 0); piece(rise > 0 ? rise : STAGE.rest * H, 0, 0);
        // The camera: the screen's place on the desk (16:10), and where to
        // look in the stage once it is that small: the middle, or on phones
        // (whose stage is taller than the screen) the flower.
        var sw = screenBox.offsetWidth, sh = screenBox.offsetHeight, fit = Math.max(sw / st.width, sh / H);
        var halfH = sh / fit / 2, fl = bloom.getBoundingClientRect();
        var fy = phone.matches ? (fl.top + fl.bottom) / 2 - st.top : H / 2;
        // Where along the pull back the desk is a given size (k0 at 0, 1 at 1).
        var k0 = Math.max(st.width / sw, H / sh), when = function (k) { return k0 > k ? 1 - Math.log(k) / Math.log(k0) : 0; };
        geo = { W: st.width, H: H, x: screenBox.offsetLeft, y: screenBox.offsetTop, w: sw, h: sh, fit: fit,
          fx: 0, fy: Math.max(halfH, Math.min(H - halfH, fy)) - H / 2,
          // The screen shows less than this share of the stage: the text goes.
          fade: Math.min(sw / fit / st.width, sh / fit / H) < .92,
          frame: STAGE.frame.map(when), room: STAGE.room.map(when) };
        // The header stays dark until the screen's top edge drops below it
        // and the lights are half up (the room shows behind it from there).
        var lo = 0, hi = 1;
        for (var it = 0; it < 24; it++) {
          var mid = (lo + hi) / 2, z = mid * mid * (3 - 2 * mid), k = Math.pow(Math.max(st.width / sw, H / sh), 1 - z);
          var top = H / 2 + (screenBox.offsetTop + sh / 2 - H / 2) * z - k * sh / 2;
          if (top < header || ramp([.12,.56], z) < .62) lo = mid; else hi = mid;
        }
        sec.setAttribute("data-dark-until", Math.round(zoomAt + STAGE.zoom * H * hi));
        shownZoom = -1;
      } else piece(R, v, 1);
      total = s;
      // Rebuild for geometry changes, never while the phone address bar
      // moves. A restored/deep-linked position starts at its actual pose.
      motion = window.RiccardoZoomMotion ? RiccardoZoomMotion.create({
        maxSpeed: STAGE.motion.speed * H / total,
        maxAcceleration: STAGE.motion.acceleration * H / total,
        frequency: STAGE.motion.frequency
      }) : null;
      stageScroll = null; lastFrame = null;
      var o = STAGE.bloom;
      var middle = (glides[1][0] + glides[1][1]) / 2;
      // Screenshot reference: title top is ~25.5% down the desktop stage.
      // On a phone it must clear the fixed flower band first. Use the live
      // title geometry so wrapping/font changes keep the same visual cue.
      var titleInset = titles[0].getBoundingClientRect().top - track.getBoundingClientRect().top;
      var titleY = phone.matches ? band + H * c.startAfterBand : H * c.startTitle;
      var wanted = titleY - textTop - titleInset;
      var low = 0, high = middle;
      for (var search = 0; search < 32; search++) {
        var cursor = (low + high) / 2;
        if (offset(cursor) > wanted) low = cursor; else high = cursor;
      }
      var start = Math.min((low + high) / 2, middle - 1);
      opens = [[0, 0], [start, o[0]], [middle, o[1]], [glides[2][0], o[2]]];
      sec.style.height = Math.round(H + total) + "px";
      measure();
      if (onLayout) onLayout();
      shown = null;
      kick();
    }
    function measure() { pinTop = sec.getBoundingClientRect().top + window.scrollY; }

    // The text's offset at `s` pixels of scroll into the stage. Within a
    // piece the speed follows a smoothstep from v0 to v1, so the text eases
    // into each glide and out of it without a jolt.
    function offset(s) {
      if (s <= 0) return segs[0].from;
      for (var i = 0; i < segs.length; i++) {
        var g = segs[i], u = s - g.s;
        if (u >= g.len) continue;
        var x = u / g.len;
        return g.from - g.len * (g.v0 * x + (g.v1 - g.v0) * (x * x * x - x * x * x * x / 2));
      }
      var e = segs[segs.length - 1];
      return e.from - e.len * (e.v0 + e.v1) / 2;
    }
    function frame(now) {
      var raw = ticker.y - pinTop, target = Math.max(0, Math.min(1, raw / total));
      var previous = stageScroll, dt = lastFrame === null ? 1 / 60 : Math.max(0, (now - lastFrame) / 1000);
      // Beyond either end the native sticky layer has left the viewport.
      // Restore its exact endpoint there; never run a delayed camera over
      // the next chapter, or animate in from the start on a deep link.
      var immediate = stageScroll === null || raw <= 0 || raw >= total;
      stageScroll = motion ? motion.step(target, dt, immediate) * total : raw;
      var t = Math.round(offset(stageScroll) * 100) / 100;
      // Only what changed is written: far from the stage nothing happens.
      if (t !== shown) { shown = t; track.style.transform = "translate3d(0," + t + "px,0)"; }
      if (geo) {
        var x = Math.max(0, Math.min(1, (stageScroll - zoomAt) / (STAGE.zoom * geo.H)));
        pullBack(x * x * (3 - 2 * x));
      }
      // The frame player must also wake while this cursor settles after a
      // wheel event. It reads the same cursor, so the flower cannot start
      // opening while its corresponding title is still below the cue.
      if (stageScroll !== previous && onMove) onMove();
      if (motion && motion.moving) { lastFrame = now; ticker.request(frame); }
      else lastFrame = null;
    }
    // The view pulls back from the stage to Riccardo's desk: one camera
    // move (z from 0, the stage filling the screen, to 1, the desk as laid
    // out). The desk and the laptop are scaled about the screen's middle, by
    // as much as makes the screen cover the view at the start and not at all
    // at the end, while that middle moves into place; the stage (and its
    // wall) shrinks with them into the screen, cropped to it where their
    // shapes differ (phones). The scale is exponential, so it feels like a
    // steady pull. The stage pulls back into the dark; the laptop's frame
    // and then the room come out of it as the camera settles. All
    // transforms and opacities, plus a clip where the shapes differ.
    function pullBack(z) {
      // Preserve subpixel camera motion. Rounding the phase to .001 made
      // the exponential scale visibly step during very slow scrolling.
      z = Math.round(z * 1000000) / 1000000;
      if (z === shownZoom || (z && !geo)) return;
      shownZoom = z;
      var layers = [desk, laptop, wall, stage];
      sec.classList.toggle("is-desk", z > 0);
      if (!z) {
        layers.forEach(function (n) { n.style.transform = ""; });
        wall.style.clipPath = stage.style.clipPath = text.style.opacity = "";
        [desk, laptop, dark].forEach(function (n) { n.style.visibility = n.style.opacity = ""; });
        dark.style.removeProperty("--cream-wash");
        laptop.style.removeProperty("--dark");
        return;
      }
      dark.style.setProperty("--cream-wash",ramp([.12,.56],z).toFixed(4));
      var g = geo, k0 = Math.max(g.W / g.w, g.H / g.h), k = Math.pow(k0, 1 - z);
      var cx = g.x + g.w / 2, cy = g.y + g.h / 2, px = g.W / 2 + (cx - g.W / 2) * z, py = g.H / 2 + (cy - g.H / 2) * z;
      desk.style.transform = laptop.style.transform = "translate(" + (px - k * cx).toFixed(2) + "px," + (py - k * cy).toFixed(2) + "px) scale(" + k.toFixed(4) + ")";
      // The frame, then the room, out of the dark (each hidden, so never
      // drawn, until it is small enough); the dark goes once the room
      // covers it.
      var frameIn = ramp(g.frame, z), roomIn = ramp(g.room, z);
      laptop.style.visibility = frameIn > 0 ? "visible" : "";
      laptop.style.opacity = frameIn.toFixed(3);
      desk.style.visibility = roomIn > 0 ? "visible" : "";
      desk.style.opacity = roomIn.toFixed(3);
      dark.style.visibility = roomIn < 1 ? "" : "hidden";
      laptop.style.setProperty("--dark", (1 - roomIn).toFixed(3));
      text.style.opacity = g.fade ? (1 - ramp(STAGE.text, z)).toFixed(3) : "";
      // The stage covers the screen as it shrinks (its scale never below
      // what keeps the screen full), looking at its focus.
      var c = Math.max(Math.pow(g.fit, z), Math.min(1, k * g.w / g.W), Math.min(1, k * g.h / g.H));
      var fx = g.W / 2 + g.fx * z, fy = g.H / 2 + g.fy * z, tx = px - c * fx, ty = py - c * fy;
      // ...and never leaves part of the screen that is in view uncovered
      // (while the screen is larger than the view, the stage cannot be).
      var vl = Math.max(0, px - k * g.w / 2), vr = Math.min(g.W, px + k * g.w / 2);
      var vt = Math.max(0, py - k * g.h / 2), vb = Math.min(g.H, py + k * g.h / 2);
      tx = Math.min(vl, Math.max(vr - c * g.W, tx)); ty = Math.min(vt, Math.max(vb - c * g.H, ty));
      wall.style.transform = stage.style.transform = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px) scale(" + c.toFixed(4) + ")";
      // The screen, in the stage's own pixels.
      var sx = px - k * g.w / 2, sy = py - k * g.h / 2;
      var l = (sx - tx) / c, tp = (sy - ty) / c, r = g.W - (sx + k * g.w - tx) / c, b = g.H - (sy + k * g.h - ty) / c;
      var clip = Math.max(l, tp, r, b) < .5 ? "" : "inset(" + [tp, r, b, l].map(function (v) { return Math.max(0, v).toFixed(1) + "px"; }).join(" ") + ")";
      wall.style.clipPath = stage.style.clipPath = clip;
    }
    function kick() { if (lastFrame === null) lastFrame = performance.now(); ticker.request(frame); }

    window.addEventListener("scroll", kick, { passive: true });
    onPageResize(function () { measure(); kick(); });
    onLayoutResize(layout, 150);
    if (window.ResizeObserver) new ResizeObserver(function () { layout(); }).observe(track);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();

    return {
      // Wake the sequence even after native scroll events have stopped.
      onMove: function (fn) { onMove = fn; },
      // How open the flower should be (0 to 1) at the rendered text pose.
      open: function (y) {
        var s = stageScroll === null ? y - pinTop : stageScroll;
        for (var i = 1; i < opens.length; i++) {
          var a = opens[i - 1], b = opens[i];
          if (s < b[0]) return s <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]);
        }
        return 1;
      }
    };
  }

  /* ---------- Frame sequences played by the scroll ---------- */

  // One native-scroll target, one continuous rendered position. Keep light
  // frames decoded for reverse/fast scrolling; upgrade a bounded window to
  // full resolution. Position remains fractional, while the knot and flower
  // display one complete source pose to avoid crossfade ghosting. Other
  // sequences may explicitly use adjacent-frame blending.
  var PLAYER = { fade: 160 };

  // S, the frames: path + width + "/" + name + "_001.webp" and on, count
  // of them, aspect (height / width), proxy (the width of the light set),
  // sets (the widths of the sharp ones, smallest first), at (optional: the
  // progress at which each frame shows; evenly spread otherwise), and the
  // desktop and phone settings (see FLOWER).
  // o, the page: canvas; root (the block it plays in: the frames are
  // fetched once it is three screens away); progress(y) (where the
  // sequence should be at scroll y, 0 to 1); still (the frame shown with
  // reduced motion); wrap (the class of the box that holds the two
  // canvases); onMove(b) (optional: told the picture's position, 0 to 1,
  // as it glides).
  function framePlayer(S, o) {
    var sec = o.root, canvas = o.canvas;
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d"), n = S.count, phone = window.matchMedia("(max-width: 759.98px)");
    var bitmapsOk = "createImageBitmap" in window && "fetch" in window;
    var dir = "", gen = 0, files = [], smallFiles = [], frames = [], proxies = [], busy = {}, failed = {}, pending = 0, loading = false;
    var target = 0, current = 0, vel = 0, tvel = 0, shown = -1, last = null, heading = 1;
    var waitingAt = null, canvasRatio = 1;
    function cfg() { return phone.matches ? S.phone : S.desktop; }

    function url(set, i) { return window.riccardoEmbeddedAsset(set + S.name + "_" + ("00" + (i + 1)).slice(-3) + ".webp"); }
    // The compressed file, fetched once (a blob, or an image where bitmaps
    // are not supported): the sharp frames from `dir`, the proxies from the
    // small set.
    function image(u) {
      return new Promise(function (ok, fail) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = fail; im.src = u; });
    }
    // Opened from the disk (file://), browsers refuse to fetch: an image
    // then (and if a fetch fails), decoded into a bitmap all the same.
    var local = location.protocol === "file:";
    function load(cache, set, i) {
      if (!cache[i]) {
        var u = url(set, i);
        cache[i] = bitmapsOk && !local
          ? fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).catch(function () { return image(u); })
          : image(u);
        cache[i].catch(function () {});
      }
      return cache[i];
    }
    function file(i, sharp) { return sharp ? load(files, dir, i) : load(smallFiles, S.path + S.proxy + "/", i); }
    // Fetch and decode through the same bounded queue. Do not launch both
    // complete resolution sets at once: sharp downloads would compete with
    // the lightweight frames needed for uninterrupted playback.
    function fetchAll() {
      if (loading) return;
      loading = true;
      plan();
    }
    function decode(i, sharp) {
      var g = gen, key = (sharp ? "s" : "p") + i;
      busy[key] = true; pending++;
      file(i, sharp).then(function (f) {
        if (!bitmapsOk) return f.decode ? f.decode().then(function () { return f; }, function () { return f; }) : f;
        return createImageBitmap(f);
      }).then(function (bm) {
        if (g !== gen) { if (bm.close) bm.close(); return; }
        if (sharp) frames[i] = bm; else proxies[i] = bm;
        if (sharp && soft[i]) sharpAt[i] = performance.now();
      }, function () {
        // A missing/corrupt frame must not spin forever on a rejected
        // cached promise. The other resolution/nearest frame can cover it.
        if (g === gen) failed[key] = true;
      }).then(function () {
        if (g !== gen) return;
        delete busy[key]; pending--;
        plan(); kick();
      });
    }
    function plan() {
      if (!loading && !reduceMotion) return;
      var c = Math.round(current), t = Math.round(target), k = cfg().keep, most = cfg().decodes;
      function need(i, sharp) {
        var key = (sharp ? "s" : "p") + i;
        if (i >= 0 && i < n && pending < most && !(sharp ? frames[i] : proxies[i]) && !busy[key] && !failed[key]) decode(i, sharp);
      }
      if (reduceMotion) {
        need(t, true);
        if (failed["s" + t]) need(t, false);
        return;
      }
      // Both sides of the visible blend first, then the destination, then
      // every proxy. Keep proxies even for frames that are already sharp:
      // evicting their sharp copies must never create holes on reversal.
      need(Math.floor(current), false); need(Math.ceil(current), false);
      if (waitingAt !== null) { need(Math.floor(waitingAt), false); need(Math.ceil(waitingAt), false); }
      need(Math.floor(target), false); need(Math.ceil(target), false);
      for (var d = 1; d < n && pending < most; d++) {
        need(c + d * heading, false); need(c - d * heading, false);
      }
      // Upgrade the visible pair, then predecode in the travel direction.
      need(Math.floor(current), true); need(Math.ceil(current), true);
      need(t, true);
      for (d = 1; d <= k && pending < most; d++) {
        need(c + d * heading, true); need(c - Math.ceil(d / 2) * heading, true);
      }
      need(0, true); need(n - 1, true);
      frames.forEach(function (bm, i) {
        // Protect BOTH the rendered position and target while catching up.
        if (bm && proxies[i] && i !== 0 && i !== n - 1 && Math.abs(i - current) > k + 4 && Math.abs(i - target) > 2) {
          if (bm.close) bm.close();
          frames[i] = null; sharpAt[i] = 0;
        }
      });
    }
    function ready(i) { return frames[i] || proxies[i]; }
    // The frame to show: the one wanted if it is ready (sharp or proxy);
    // otherwise the closest ready one between the frame on screen and the
    // one wanted, or the one on screen. So the picture can lag a moment but
    // never jumps away (to the first frame, say, which is always kept).
    function pick(want) {
      if (ready(want)) return want;
      if (shown < 0 || !ready(shown)) {
        for (var d = 1; d < n; d++) {
          if (want - d >= 0 && ready(want - d)) return want - d;
          if (want + d < n && ready(want + d)) return want + d;
        }
        return -1;
      }
      var step = want > shown ? -1 : 1;
      for (var i = want + step; i !== shown; i += step) if (ready(i)) return i;
      return shown;
    }
    // What is shown: the frames at either side of the picture's position,
    // cross-faded across the complete interval, each frame sharp or, until
    // its sharp copy is
    // decoded, soft. A cross-fade is exact when the two frames, weighted,
    // are added together ("plus-lighter"): colours are kept premultiplied.
    // Where the browser can blend that way, each frame has a canvas of its
    // own and the weights are the canvases' opacities, which the compositor
    // applies without redrawing anything: a canvas is only redrawn when the
    // picture moves on to a new frame (the one left behind takes the next).
    // Elsewhere one canvas draws both. Frames not decoded yet fall back to
    // pick().
    var layers = [{ cv: canvas, ctx: ctx, key: "", at: -1, alpha: -1 }];
    if (S.blend !== false && window.CSS && CSS.supports && CSS.supports("mix-blend-mode", "plus-lighter")) {
      var box = document.createElement("div"), second = canvas.cloneNode();
      box.className = o.wrap;
      canvas.parentNode.insertBefore(box, canvas);
      box.appendChild(canvas); box.appendChild(second);
      layers.push({ cv: second, ctx: second.getContext("2d"), key: "", at: -1, alpha: -1 });
    }
    var soft = {}, sharpAt = [], fading = false, shownPos = -1;
    function add(parts, i, w, now) {
      var sharp = frames[i], proxy = proxies[i];
      var a = sharp ? (sharpAt[i] && proxy ? Math.min(1, (now - sharpAt[i]) / PLAYER.fade) : 1) : 0;
      if (a < 1) { soft[i] = true; parts.push({ img: proxy, w: w * (1 - a), k: i + "s" }); }
      if (a > 0) parts.push({ img: sharp, w: w * a, k: i + "S" });
      if (a > 0 && a < 1) fading = true;
    }
    // Draw the weighted parts on a layer, unless it already shows them.
    function paint(L, parts) {
      var key = parts.map(function (p) { return p.k + p.w.toFixed(3); }).join();
      if (key === L.key) return;
      L.key = key;
      var c = L.ctx, W = L.cv.width, H = L.cv.height;
      c.clearRect(0, 0, W, H);
      parts.forEach(function (p, j) {
        c.globalCompositeOperation = j ? "lighter" : "source-over";
        c.globalAlpha = p.w;
        if (o.paint) o.paint(c, p.img, W, H);
        else c.drawImage(p.img, 0, 0, W, H);
      });
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
    }
    function show(L, alpha) {
      alpha = Math.round(alpha * 1000) / 1000;
      if (alpha !== L.alpha) { L.alpha = alpha; L.cv.style.opacity = alpha === 1 ? "" : alpha; }
    }
    function draw(now) {
      // The screen recordings show doubled edges from blending different
      // poses. Present one complete source pose; only its proxy-to-sharp
      // upgrade may dissolve (same geometry at two resolutions).
      var i0 = S.blend === false ? Math.round(current) : Math.floor(current);
      var f = S.blend === false ? 0 : current - i0;
      if (f >= 1) { i0++; f = 0; }
      var i1 = Math.min(n - 1, i0 + 1);
      if (i1 === i0) f = 0;
      soft = {}; fading = false;
      var both = ready(i0) && (!f || ready(i1));
      if (!both) {
        var k = pick(Math.round(current));
        if (k < 0) return;
        i0 = k; f = 0;
      }
      shown = f < .5 ? i0 : i1;
      if (layers.length === 1) {
        var parts = [];
        add(parts, i0, 1 - f, now);
        if (f) add(parts, i1, f, now);
        paint(layers[0], parts);
        return;
      }
      // Keep each frame on the canvas that already has it.
      var X = layers[0], Y = layers[1];
      if (X.at === i1 || Y.at === i0) { X = layers[1]; Y = layers[0]; }
      var p0 = []; add(p0, i0, 1, now); paint(X, p0); X.at = i0; show(X, 1 - f);
      if (f) { var p1 = []; add(p1, i1, 1, now); paint(Y, p1); Y.at = i1; }
      show(Y, f);
    }
    // A critically damped spring towards the target (the closed form used by
    // game engines' "smooth damp"), stiffer when the target runs fast so the
    // response tightens at speed. maxLag is a tuning hint, not a hard position
    // clamp: clamping position would teleport the picture on a wheel flick.
    function follow(dt, c, step) {
      if (S.paced && !reduceMotion) {
        // Constant response, capped by elapsed time, as in the supplied
        // bicycle controller. Never accelerate the catch-up into a jump.
        var gap = target - current;
        var delta = gap * (1 - Math.exp(-dt / S.paced.response));
        var next = current + Math.sign(delta) * Math.min(Math.abs(delta), S.paced.rate * dt);
        if (Math.abs(target - next) < .001) next = target;
        var lo = S.blend === false ? Math.round(next) : Math.floor(next), hi = S.blend === false ? lo : Math.ceil(next);
        var missing = (!ready(lo) && !failed["p" + lo]) || (!ready(hi) && !failed["p" + hi]);
        waitingAt = missing ? next : null;
        vel = 0; tvel = 0;
        if (!missing) current = next;
        return;
      }
      tvel += (step / dt - tvel) * Math.min(1, dt * 12);
      var T = Math.max(.03, Math.min(c.smooth, c.maxLag * .8 / (Math.abs(tvel) || 1e-6)));
      var w = 2 / T, e = Math.exp(-w * dt);
      var gap = target - current, change = -gap, tmp = (vel + w * change) * dt;
      vel = (vel - w * tmp) * e;
      var out = target + (change + tmp) * e;
      // Never past the target.
      if ((gap >= 0 && out > target) || (gap <= 0 && out < target)) { out = target; vel = 0; }
      current = out;
      if (Math.abs(target - current) < .004 && Math.abs(vel) < .3) { current = target; vel = 0; }
    }
    // Where the picture should be at progress p, in frames: evenly spread,
    // or by the table of when each frame shows.
    function index(p) {
      p = Math.max(0, Math.min(1, p));
      var at = S.at;
      if (!at) return p * (n - 1);
      var k = 0;
      while (k < n - 2 && at[k + 1] <= p) k++;
      return k + Math.max(0, Math.min(1, (p - at[k]) / ((at[k + 1] - at[k]) || 1)));
    }
    function tick(now) {
      var c = cfg();
      // The one progress value, from the scroll the ticker read this frame.
      var raw = reduceMotion ? o.still : index(o.progress(ticker.y));
      // Preserve the exact fractional target on pause and reversal; snapping
      // to ceil/floor here creates a jump and a dead band on the next scroll.
      var step = raw - target, moved = step !== 0;
      if (moved) {
        heading = step > 0 ? 1 : -1;
        target = raw;
        if (vel * heading < 0) { vel = 0; tvel = 0; }
      }
      var dt = Math.max(1, last !== null ? Math.min(64, now - last) : 16.7) / 1000;
      last = now;
      // Outside the preloading range, initialize to native scroll without
      // running a loop that waits for an observer which has not fired yet.
      if (!loading && !reduceMotion) { current = target; vel = 0; waitingAt = null; }
      else if (current !== target || vel) follow(dt, c, step);
      else tvel = 0;
      plan();
      draw(now);
      // Whatever follows the picture follows its position itself, not the
      // whole frames, so it glides too.
      var b = Math.round(current / (n - 1) * 1000) / 1000;
      if (o.onMove && b !== shownPos) { shownPos = b; o.onMove(b); }
      // A decode completion wakes us. Do not burn RAF callbacks waiting
      // for a network request, nor let the timeline outrun its visible pair.
      if (((current !== target || vel) && waitingAt === null) || fading) ticker.request(tick);
      else last = null;
    }
    function kick() { if (last === null) last = performance.now(); ticker.request(tick); }
    onPageResize(kick);
    // Scroll events only ask for a frame, and not at all while the picture
    // has settled where the scroll wants it (far from it, say).
    function onScroll() {
      if (current === target && !vel && index(o.progress(window.scrollY)) === target) return;
      kick();
    }
    // The canvas matches its size on screen (up to the dpr cap for sharp
    // screens) and uses the smallest set of frames about that wide; it is
    // never larger than the frames: that would add no detail, only pixels
    // to push to the screen on every frame. With `full` it always has the
    // largest frames at their own size (the knot, which the dive enlarges).
    function size() {
      var ratio = o.widthScale ? o.widthScale() : 1;
      var w = canvas.clientWidth / ratio, px = Math.round(w * Math.min(window.devicePixelRatio || 1, cfg().dpr));
      var set = S.sets[S.sets.length - 1];
      for (var k = 0; k < S.sets.length; k++) if (px <= S.sets[k] * 1.07) { set = S.sets[k]; break; }
      if (cfg().full) set = S.sets[S.sets.length - 1];
      px = cfg().full ? set : Math.min(px, set);
      // Preserve original vertical resolution and centre detail. Only the
      // drawing surface grows sideways; the decoded source stays unchanged.
      var cw = Math.round(px * ratio), ch = Math.round(px * S.aspect);
      if (px && (canvas.width !== cw || canvas.height !== ch || canvasRatio !== ratio)) {
        canvasRatio = ratio;
        layers.forEach(function (L) {
          if (L.cv.width !== cw) L.cv.width = cw;
          if (L.cv.height !== ch) L.cv.height = ch;
          L.key = ""; L.at = -1;
        });
        shown = -1;
      }
      var d = S.path + set + "/";
      if (d !== dir) {
        dir = d; gen++; files = [];
        frames.concat(proxies).forEach(function (bm) { if (bm && bm.close) bm.close(); });
        frames = []; proxies = []; sharpAt = []; busy = {}; failed = {}; pending = 0; shown = -1;
        layers.forEach(function (L) { L.key = ""; L.at = -1; });
        if (loading) { loading = false; fetchAll(); }
      }
      plan(); kick();
    }

    // Restored scroll positions and the reverse knot start on their actual
    // target, rather than briefly running from frame zero on page load.
    current = target = reduceMotion ? o.still : index(o.progress(window.scrollY));
    size();
    if (!reduceMotion) {
      // Start fetching early, when the block is three screens away, so the
      // first frames are decoded well before the picture comes into view.
      if (!("IntersectionObserver" in window)) fetchAll();
      else {
        var io = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { io.disconnect(); fetchAll(); }
        }, { rootMargin: "300% 0px" });
        io.observe(sec);
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      kick();
    }
    onLayoutResize(function () { size(); kick(); }, 150);
    return { request: kick, resize: size };
  }

  /* ---------- Problem: the flower opens as the text scrolls by ---------- */

  // The stage sets how open the flower should be. With reduced motion it is
  // shown open.
  var FLOWER = {
    path: "assets/flower/", name: "flower", count: 72, aspect: 1, proxy: 320, sets: [600, 960],
    paced: { response: .1, rate: 61 },
    blend: false,
    // smooth: the spring's response time (s); maxLag: response tuning in
    // frames (not a hard position limit); dpr: the canvas's resolution cap; keep: sharp frames decoded
    // ahead of the one shown (half as many behind); decodes: how many frames
    // are decoded at once.
    desktop: { smooth: .12, maxLag: 6, dpr: 2, keep: 8, decodes: 4 },
    phone: { smooth: .08, maxLag: 4, dpr: 2, keep: 12, decodes: 3 }
  };

  function initBloom(stage) {
    var sec = document.querySelector(".problem"), canvas = sec && sec.querySelector("canvas.bloom__canvas");
    if (!canvas) return;
    // --bloom goes where it is used: the flower's box (the light, the note)
    // and the stage's decor; not on the whole stage, or the moving text
    // would be restyled on every frame.
    var bloom = canvas.closest(".bloom") || sec, decor = sec.querySelector(".stage-decor");
    var playback = framePlayer(FLOWER, {
      canvas: canvas, root: sec, wrap: "bloom__frames", still: FLOWER.count - 1,
      // Through the stage, which knows which screen is resting (open
      // without it).
      progress: function (y) { return stage ? stage.open(y) : 1; },
      // The light and the note.
      onMove: function (b) {
        bloom.style.setProperty("--bloom", b.toFixed(3));
        if (decor) decor.style.setProperty("--bloom", b.toFixed(3));
      }
    });
    if (stage && stage.onMove) stage.onMove(playback.request);
  }

  /* ---------- Pinned stages: the method's steps, the client stories ---------- */

  // A tall section whose stage holds the screen while one value, how far
  // the scroll is through the hold (0 to 1), moves a world inside it like a
  // camera and draws the stage's own copy of the page ribbon from node to
  // node; the node the ribbon has reached is active until the scroll moves
  // on from it. The copy starts and ends with the page ribbon's own points
  // either side of the stage's top and bottom edges (seamRun), so where the
  // stage pins and lets go the two meet exactly.
  var READ = .68; // the page ribbon's reading line

  // Thin lines beside a band (the hero's flow lines, for any stretch):
  // o.n lines a side, the first o.first px out from the band's edge and
  // then every o.gap px, in pieces of o.chunk samples, each with the sample
  // it starts at, so it can fade in as the band reaches it. at(k) gives
  // { x, y, nx, ny, w } or nothing past the end. A line breaks where it
  // would fold back on itself inside a bend. shape() redraws them (for a
  // band that changes shape).
  function sideLines(parent, at, from, to, o) {
    var pieces = [];
    for (var c0 = from; c0 < to; c0 += o.chunk) {
      var piece = { k: c0, from: c0, to: Math.min(to, c0 + o.chunk), el: el("g", { "class": "lines__seg" }, parent), paths: [] };
      [-1, 1].forEach(function (side) {
        for (var i = 0; i < o.n; i++) piece.paths.push({ side: side, i: i, el: el("path", { opacity: o.opacity[Math.min(i, o.opacity.length - 1)] }, piece.el) });
      });
      pieces.push(piece);
    }
    function line(a, b, side, i) {
      var d = "", prev = null, open = false, step = o.step || 3;
      for (var k = Math.max(from, a - step); k <= b; k += step) {
        var f = at(k);
        if (!f) break;
        var off = side * (f.w / 2 + o.first + i * o.gap), x = f.x + f.nx * off, y = f.y + f.ny * off;
        var ok = !prev || ((x - prev[0]) * (f.x - prev[2]) + (y - prev[1]) * (f.y - prev[3])) > 0;
        d += (open && ok ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
        open = ok; prev = [x, y, f.x, f.y];
      }
      return d;
    }
    function shape() {
      pieces.forEach(function (pc) { pc.paths.forEach(function (p) { p.el.setAttribute("d", line(pc.from, pc.to, p.side, p.i)); }); });
    }
    shape();
    var shown = 0;
    return {
      pieces: pieces, shape: shape,
      // Pieces the band has reached (`reached(piece)`), in order, fade in.
      sync: function (reached) {
        while (shown < pieces.length && reached(pieces[shown])) pieces[shown++].el.classList.toggle("is-in", true);
        while (shown > 0 && !reached(pieces[shown - 1])) pieces[--shown].el.classList.toggle("is-in", false);
      }
    };
  }


  // Value at p from keys [p, value, easing?]: an easing function, or true
  // for a plain ease in and out; linear without.
  function keyed(keys, p) {
    if (p <= keys[0][0]) return keys[0][1];
    for (var i = 1; i < keys.length; i++) {
      var a = keys[i - 1], b = keys[i];
      if (p > b[0]) continue;
      var t = (p - a[0]) / ((b[0] - a[0]) || 1);
      if (typeof b[2] === "function") t = b[2](t);
      else if (b[2]) t = t * t * (3 - 2 * t);
      return a[1] + (b[1] - a[1]) * t;
    }
    return keys[keys.length - 1][1];
  }

  // "Travel and settle" (Paolo, 2026-10-16, after his reference): leaving a
  // node the ribbon speeds up gently over `acc` of the move, cruises at an
  // even speed across the open stretch, and slows down over `dec` into the
  // next node. The speed never jumps, and it never overshoots.
  function travel(acc, dec) {
    var v = 1 / (1 - acc / 2 - dec / 2);
    return function (t) {
      if (t < acc) return v * t * t / (2 * acc);
      if (t > 1 - dec) return 1 - v * (1 - t) * (1 - t) / (2 * dec);
      return v * (acc / 2 + t - acc);
    };
  }
  function easeIn(t) { return t * t; }

  // The rhythm of a stage with n nodes, as shares of its hold: an opening in
  // which the ribbon sets off slowly towards the first node (`open`, arriving
  // there at its end); then for each node a hold (`hold`, a share of the
  // stretch from one node to the next) and a move to the next; a longer
  // settle on the last node (`last`); and the way out (`exit`).
  function rhythm(n, o) {
    var seg = (1 - o.open - o.last - o.exit) / Math.max(1, n - 1), hold = seg * o.hold;
    var arrive = [o.open], leave = [];
    for (var i = 1; i < n; i++) { leave.push(arrive[i - 1] + hold); arrive.push(arrive[i - 1] + seg); }
    return { arrive: arrive, leave: leave, out: arrive[n - 1] + o.last };
  }

  // On a stage the band narrows to about a node's width on desktops.
  function stageWidth(w, wide) { return wide ? Math.min(w, Math.max(48, w * .66)) : w; }

  function pinnedStage(sec, pin, world, under, svg, items, name) {
    var st = null, current = null, lastTick = null, shownCam = "", shown = [], at = { top: 0, run: 1 };
    function measure() {
      at.top = sec.getBoundingClientRect().top + window.scrollY;
      at.run = Math.max(1, sec.offsetHeight - pin.clientHeight);
    }
    function frame(now) {
      if (!st) return;
      var raw = (ticker.y - at.top) / at.run;
      var target = Math.max(0, Math.min(1, raw));
      var dt = lastTick !== null ? Math.max(0, Math.min(64, now - lastTick)) : 16.7;
      var offscreen = ticker.y > at.top + at.run + st.V || ticker.y + st.V < at.top;
      if (current === null || offscreen) current = target;
      else current += (target - current) * (1 - Math.exp(-dt / 85));
      if (Math.abs(target - current) < .000015) current = target;
      lastTick = current === target ? null : now;
      var p = current;
      var tip = raw <= 0 && p === 0
        ? Math.min(st.kStart, tipForY(st.prefix, READ * st.V - (at.top - ticker.y)))
        : keyed(st.tip, p);
      var camAt = st.cameraProgress ? p : tip;
      var cam = [keyed(st.cam[0], camAt), keyed(st.cam[1], camAt)];
      var t = "translate3d(" + cam[0].toFixed(3) + "px," + cam[1].toFixed(3) + "px,0)";
      if (t !== shownCam) { shownCam = t; world.style.transform = t; }
      st.band.reveal(tip);
      if (st.side) st.side.sync(function (pc) { return pc.k <= tip; });
      var reached = -1, n = st.K.length;
      for (var i = 0; i < n; i++) if (tip >= st.K[i] - .05) reached = i;
      var moving = reached >= 0 && reached < n - 1 && p > st.leave[reached];
      // Stories supply a stricter central-focus state in after(); the method
      // uses this common node state. Neither reads the unsmoothed scroll.
      if (!st.cameraProgress) items.forEach(function (li, j) {
        var state = j < reached || (j === reached && moving) ? "is-done" : j === reached ? "is-active" : "";
        if (state === shown[j]) return;
        shown[j] = state;
        li.classList.toggle("is-active", state === "is-active");
        li.classList.toggle("is-done", state === "is-done");
      });
      if (st.after) st.after(p, reached, tip, !offscreen && raw >= 0 && raw <= 1);
      if (current !== target) ticker.request(frame);
    }
    // The first frame after a pause uses actual elapsed time as well; a
    // fixed 16.7 ms wake-up made 30/120 Hz screens travel different distances.
    function kick() { if (lastTick === null) lastTick = performance.now(); ticker.request(frame); }
    window.addEventListener("scroll", kick, { passive: true });
    onPageResize(function () { if (st) { measure(); kick(); } });

    return {
      seek: function (p) { measure(); window.scrollTo({ top: at.top + Math.max(0, Math.min(1, p)) * at.run, behavior: reduceMotion ? "auto" : "smooth" }); },
      // The stage's ribbon through `inner` (its own points, in the world,
      // between the edges). `o`: tone(k, K, kIn) its colour; fade, the
      // world's y over which the way still to go fades in below the top
      // edge; timeline(K, kEnd, g) the beats ({ tip: keys over the hold,
      // cam: keys over the tip, leave, kStart: where the opening starts the
      // tip from }); after,
      // called each frame with the progress, the node reached and the tip.
      draw: function (route, plan, inner, o) {
        var V = plan.V, ce = plan.camEnd, pts = [], i;
        // At the top edge the world is where it starts; at the bottom edge
        // where it ends (camEnd), so the copied points shift by that.
        for (i = plan.iIn - 3; i <= plan.iIn + 2; i++) pts.push([route[i][0], route[i][1] - plan.top, route[i][2]]);
        pts = pts.concat(inner);
        for (i = plan.iOut - 2; i <= plan.iOut + 3 && i < route.length; i++) pts.push([route[i][0] - ce[0], route[i][1] - plan.bottom + V - ce[1], route[i][2]]);
        var g = geometry(pts.map(function (q) { return [q[0], q[1]]; }), pts.map(function (q) { return q[2]; }), { posSigma: 4.5, wSigma: 12 });
        var prefix = [], m = -Infinity;
        g.frames.forEach(function (f) { m = Math.max(m, f.y); prefix.push(m); });
        var K = plan.nodes.map(function (nd) { return g.nearest(nd.x, nd.y); });
        // (It ends a little below the bottom edge, out of sight, and is drawn
        // to its end as the stage lets go.)
        var kIn = tipForY(prefix, 0), kEnd = g.count - 1;
        [under, svg].forEach(function (v) {
          while (v.firstChild) v.removeChild(v.firstChild);
          v.setAttribute("width", plan.worldW); v.setAttribute("height", plan.worldH);
          v.setAttribute("viewBox", "0 0 " + plan.worldW + " " + plan.worldH);
        });
        // The way still to go, pale, under the ribbon: it fades in below the
        // top edge (above, the page ribbon has none).
        var fade = el("linearGradient", { id: name + "-track", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: o.fade[0], y2: o.fade[1] }, el("defs", {}, under));
        el("stop", { offset: 0, "stop-opacity": 0 }, fade);
        el("stop", { offset: 1 }, fade);
        if (!o.noTrack) el("polygon", { "class": "stage-track", points: outline(g, kIn, kEnd), fill: "url(#" + name + "-track)" }, under);
        // (Thin lines beside it, under it, when asked for: o.lines.)
        var side = o.lines ? sideLines(el("g", { "class": "lines lines--stage" }, svg), function (k) { return g.frames[k]; }, kIn, kEnd, o.lines) : null;
        var band = paint(svg, g, { tone: function (k) { return o.tone(k, K, kIn); }, flat: true });
        var t = o.timeline(K, kEnd, g);
        st = { prefix: prefix, band: band, side: side, K: K, tip: t.tip, cam: t.cam, leave: t.leave, kStart: t.kStart, V: V, after: o.after, cameraProgress: !!t.cameraProgress };
        current = null; shownCam = ""; shown = [];
        measure();
        kick();
      }
    };
  }

  /* ---------- Method: four steps along one path ---------- */

  // The two programmes share a camera, entry and exit. Only the interior
  // curve changes shape. The rendered band is one filled SVG path throughout.
  var PROCESS = {
    arrive: [.18, .38, .58, .78], hold: .065, close: .825,
    duration: 720, cameraResponse: .085, ribbonResponse: .17
  };

  function initProcess() {
    var sec = document.querySelector(".process"), M = window.RiccardoProgrammeMotion;
    if (!sec || !M) return null;
    var pin = sec.querySelector(".process__pin"), world = sec.querySelector(".process__world");
    var under = sec.querySelector(".process__under"), svg = sec.querySelector(".process__path"), head = sec.querySelector(".process__head");
    var items = [].slice.call(sec.querySelectorAll(".pstep")), closing = sec.querySelector(".process__end");
    var selector = sec.querySelector(".programme-switch"), buttons = [].slice.call(sec.querySelectorAll("[data-programme]"));
    var status = sec.querySelector(".process__status");
    if (!pin || !world || !svg || !head || items.length !== 4) return null;
    var animated = !reduceMotion && window.innerHeight >= 480;
    var choice = "intestino", mix = 0, morph = null, copyAt = null, plan = null;
    var band = null, samples = null, current = null, tipY = null, lastTick = null, cameraKeys = null;
    var revealFull = null, revealFaint = null, revealEnd = null, shownAhead = "";
    var at = {top:0, run:1}, lastShape = "", lastCamera = "", active = -1, fades = [];
    var mark = sec.querySelector(".stage-mark--process"), shownMark = -1, sideGroup = null, sideBand = null, sideFrames = [];

    function copy() {
      var data = M.data[choice];
      items.forEach(function (li,i) {
        li.querySelector("h3").textContent = data.steps[i].title;
        li.querySelector(".pstep__text p").textContent = data.steps[i].body;
      });
      sec.dataset.programme = choice;
      if (status) status.textContent = data.label + (active >= 0 ? ", passo " + (active+1) + " di 4." : ". Quattro passi.");
    }
    function select(next) {
      if (!M.data[next] || next === choice) return;
      var now = performance.now();
      // Retarget from the shape currently on screen, including an interrupted
      // switch. There is never a second band or an opacity crossfade.
      if (morph) mix = morph.from + (morph.to-morph.from) * M.easeLiquid(Math.min(1,(now-morph.start)/PROCESS.duration));
      choice = next;
      var target = choice === "ormoni" ? 1 : 0;
      if (selector) selector.style.setProperty("--choice", target);
      buttons.forEach(function (b) {
        var selected = b.dataset.programme === choice;
        b.setAttribute("aria-checked", selected ? "true" : "false"); b.tabIndex = selected ? 0 : -1;
      });
      if (!animated || !plan) { mix = target; morph = null; copy(); return; }
      morph = {from:mix,to:target,start:now}; copyAt = now + 600;
      sec.classList.add("is-changing"); kick();
    }
    buttons.forEach(function (button,i) {
      button.addEventListener("click", function () { select(button.dataset.programme); });
      button.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (i+1)%buttons.length;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (i+buttons.length-1)%buttons.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = buttons.length-1;
        if (next === null) return;
        event.preventDefault(); buttons[next].focus(); select(buttons[next].dataset.programme);
      });
    });
    copy();
    // A real static list still has a working, keyboard-accessible selector.
    if (!animated) return null;
    sec.classList.add("is-pinned");
    items.forEach(function (li) { li.querySelector(".pstep__node").classList.remove("station"); });

    function measure() {
      at.top = sec.getBoundingClientRect().top + window.scrollY;
      at.run = Math.max(1,sec.offsetHeight-pin.clientHeight);
    }
    function position() {
      var W=plan.W, edge=plan.wide?W*.075:24, textWidth=plan.textWidth;
      items.forEach(function(li,i) {
        var base=plan.nodes[i], x=base.x+(W-2*base.x)*mix;
        // A small, mirrored editorial stagger places each paragraph in the
        // cream pocket beside its bend. Mobile keeps its full reading lane.
        var inset=edge+(plan.wide?[0,.024,.008,.036][i]*W:0);
        var ax=base.x > W/2 ? inset : W-inset-textWidth;
        var bx=base.x > W/2 ? W-inset-textWidth : inset;
        var tx=ax+(bx-ax)*mix;
        li.style.setProperty("--x",x.toFixed(2)+"px"); li.style.setProperty("--y",base.y+"px");
        li.style.setProperty("--tw",textWidth+"px");
        var text=li.querySelector(".pstep__text");
        text.style.left=(tx-x).toFixed(2)+"px"; text.style.right="auto";
        // The step's large number: in the open space beside its node on
        // desktops (the band stands upright through a node at the end of
        // its swing), under its words on narrow screens.
        var big=li.querySelector(".pstep__big"), note=li.querySelector(".note--step"), below=0;
        if (big) {
          if (plan.wide) {
            var right=x>W/2, bw=big.offsetWidth||260, lo=right?x+56:W*.06, hi=right?W*.94:x-56;
            big.style.left=(Math.max(lo,Math.min(hi-bw,(lo+hi-bw)/2))-x).toFixed(1)+"px"; big.style.top="0px";
          } else {
            var tb=(text.offsetTop||0)+(text.offsetHeight||0)+26;
            big.style.left=(tx-x).toFixed(1)+"px"; big.style.top=tb.toFixed(1)+"px";
            below=tb+(big.offsetHeight||0);
          }
        }
        // The margin note under the words, its hairline across to the band.
        if (note) {
          note.style.left=(tx-x).toFixed(1)+"px";
          note.style.top=(plan.wide?.3*plan.V:below+22).toFixed(1)+"px";
          note.dataset.side=x>tx+textWidth/2?"right":"left";
        }
      });
      var last=plan.nodes[3], closeInset=edge+(plan.wide?.036*W:0);
      var ax=last.x>W/2?closeInset:W-closeInset-textWidth, bx=last.x>W/2?W-closeInset-textWidth:closeInset;
      closing.style.setProperty("--x",(ax+(bx-ax)*mix).toFixed(2)+"px");
      closing.style.setProperty("--y",(last.y+(plan.wide?.36:.48)*plan.V)+"px");
      closing.style.setProperty("--tw",textWidth+"px");
    }
    function shape() {
      samples = M.sample(M.route(plan,mix),48);
      position(); lastShape = "";
      trace();
    }
    function widthAt(y) {
      var inner = plan.wide ? Math.min(36,plan.bandWidth*.52) : Math.min(22,plan.bandWidth*.65);
      var first=plan.nodes[0].y, last=plan.nodes[3].y;
      if (y < first) return plan.bandWidth+(inner-plan.bandWidth)*M.smoothstep((y-2*plan.s)/Math.max(1,first-2*plan.s));
      // (Out to the next stage's width where it continues the band.)
      if (y > last) return inner+((plan.seamOut || plan.bandWidth)-inner)*M.smoothstep((y-last)/Math.max(1,plan.worldH-2*plan.s-last));
      return inner;
    }
    // One visible outline includes both the painted passage and the faint
    // way ahead. A luminance mask advances its colour, never a second path.
    function trace() {
      var pts=samples.points,end=pts[pts.length-1];
      var left=[],right=[],last=pts.length-1;
      pts.forEach(function(p,i) {
        var a=pts[Math.max(0,i-1)],b=pts[Math.min(last,i+1)];
        var dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,r=widthAt(p.y)/2;
        left.push([(p.x-dy/len*r).toFixed(2),(p.y+dx/len*r).toFixed(2)]);
        right.push([(p.x+dy/len*r).toFixed(2),(p.y-dx/len*r).toFixed(2)]);
      });
      sideFrames=pts.map(function(p,i){var a=pts[Math.max(0,i-1)],b=pts[Math.min(last,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;return {x:p.x,y:p.y,nx:-dy/len,ny:dx/len,w:widthAt(p.y)};});
      if(!sideBand&&sideGroup)sideBand=sideLines(sideGroup,function(k){return sideFrames[k];},0,last,{n:2,first:plan.wide?18:12,gap:plan.wide?16:12,opacity:[.2,.12],chunk:24,step:1});
      else if(sideBand)sideBand.shape();
      var r=widthAt(end.y)/2;
      var d="M"+left.map(function(p){return p.join(",");}).join("L")+"A"+r+","+r+" 0 0 0 "+right[last].join(",")+"L"+right.slice(0,last).reverse().map(function(p){return p.join(",");}).join("L")+"Z";
      if(d!==lastShape){band.setAttribute("d",d);lastShape=d;}
    }
    function draw(y) {
      var start=-3*plan.s,span=plan.worldH+6*plan.s;
      var full=Math.max(0,Math.min(1,(y-6-start)/span));
      var faint=Math.max(full,Math.min(1,(y+9-start)/span));
      revealFull.setAttribute("offset",full.toFixed(6));
      revealFaint.setAttribute("offset",faint.toFixed(6));
      // The pale way ahead comes up as the band starts in: before that it
      // stood under the solution as a block cut off at the stage's top edge.
      var ahead=(.03+.09*M.smoothstep(full*span/(.2*plan.V+3*plan.s))).toFixed(3);
      if(ahead!==shownAhead){shownAhead=ahead;revealFaint.setAttribute("stop-opacity",ahead);revealEnd.setAttribute("stop-opacity",ahead);}
    }
    function frame(now) {
      if (!plan || !band) return;
      var raw=(ticker.y-at.top)/at.run, target=Math.max(0,Math.min(1,raw));
      var dt=lastTick===null?1/60:Math.max(0,Math.min(.064,(now-lastTick)/1000));
      var offscreen=ticker.y>at.top+at.run+plan.V || ticker.y+plan.V<at.top;
      if(current===null||offscreen)current=target;
      else current=M.follow(current,target,dt,PROCESS.cameraResponse,1);
      if(Math.abs(current-target)<.000015)current=target;
      var desired=raw<0?Math.min(plan.startY,READ*plan.V-(at.top-ticker.y)):M.pacing(target,plan.nodes.map(function(n){return n.y;}),plan.startY,plan.worldH+3*plan.s,plan.V);
      if(tipY===null||offscreen)tipY=desired;
      else tipY=M.follow(tipY,desired,dt,PROCESS.ribbonResponse,plan.V*.18);
      if(Math.abs(tipY-desired)<.05)tipY=desired;
      if(morph){
        var t=Math.min(1,(now-morph.start)/PROCESS.duration);
        mix=morph.from+(morph.to-morph.from)*M.easeLiquid(t); shape();
        if(t>=1)morph=null;
      }
      if(copyAt!==null&&now>=copyAt){copyAt=null;copy();sec.classList.remove("is-changing");}
      var cy=keyed(cameraKeys,current), transform="translate3d(0,"+cy.toFixed(3)+"px,0)";
      if(transform!==lastCamera){world.style.transform=transform;lastCamera=transform;}
      // A step on its way out fades as it rises towards the selector,
      // instead of running through its label and buttons (review,
      // 2026-10-18).
      items.forEach(function(li,i){
        var c=Math.round(Math.max(0,Math.min(1,(plan.nodes[i].y+cy-plan.clearTop)/plan.clearFade))*40)/40;
        if(c!==fades[i]){fades[i]=c;li.style.opacity=c===1?"":String(c);}
      });
      // (On narrow screens the heading starts just below the selector:
      // it goes as soon as the view sets off.)
      if(!plan.wide){var hf=Math.round(Math.max(0,Math.min(1,1+cy/48))*40)/40;if(hf!==fades.head){fades.head=hf;head.style.opacity=hf===1?"":String(hf);}}
      draw(tipY);
      var reached=-1;
      plan.nodes.forEach(function(n,i){if(tipY>=n.y-.5)reached=i;});
      var focus=reached>=0&&current<=PROCESS.arrive[reached]+PROCESS.hold+.04?reached:-1;
      // Hierarchy follows the painted node. Camera progress never seeks the band.
      items.forEach(function(li,i){li.classList.toggle("is-active",i===focus);li.classList.toggle("is-done",i<reached||(i===reached&&focus<0));});
      if(focus!==active){active=focus;if(status&&focus>=0)status.textContent=M.data[choice].label+", passo "+(focus+1)+" di 4: "+M.data[choice].steps[focus].title+".";}
      // The chapter's mark takes over from the heading once it has gone.
      if(mark){var mk=Math.round(Math.max(0,Math.min(1,(plan.header+10-(plan.hb+cy))/90))*40)/40;if(mk!==shownMark){shownMark=mk;sec.style.setProperty("--mark",mk);}}
      if(sideBand)sideBand.sync(function(pc){return sideFrames[pc.from].y<=tipY;});
      closing.classList.toggle("is-in",reached===3&&current>=PROCESS.close);
      sec.classList.toggle("is-closing",reached===3&&current>=PROCESS.close);
      var moving=current!==target||tipY!==desired||morph||copyAt!==null;
      lastTick=moving?now:null;
      if(moving)ticker.request(frame);
    }
    function kick(){if(lastTick===null)lastTick=performance.now();ticker.request(frame);}
    window.addEventListener("scroll",kick,{passive:true});
    onPageResize(function(){if(plan){measure();kick();}});

    function layout(J,W,wide) {
      var V=pin.clientHeight, hb=head.offsetTop+head.offsetHeight;
      var gap=Math.max(V*.72,wide?520:420), y1=Math.max(V*.76,hb+V*.22);
      var xs=wide?[.66,.33,.71,.29]:[.88,.92,.92,.88],spaces=[0,.92,2.02,3.13];
      var nodes=xs.map(function(x,i){return{x:Math.round(W*x),y:Math.round(y1+gap*spaces[i])};});
      // Keep the closing line present as the next chapter enters: less
      // empty camera travel after the fourth phase, same reading holds.
      var header=parseFloat(getComputedStyle(sec).getPropertyValue("--header-h")) || (wide?72:64);
      var closingClearance=Math.max(0,header+24-V*(wide?.14:.26));
      var H=Math.round(nodes[3].y+V*1.22-closingClearance),box=rel(sec,J.o),s=Math.round(V*.10);
      world.style.height=H+"px";
      plan={top:box.top,bottom:box.bottom,V:V,W:W,worldW:W,worldH:H,nodes:nodes,wide:wide,hb:hb,header:header,
        headBottom:hb+24,camEnd:[0,V-H],s:s,entry:wide?W*.50:W-26,exit:wide?W*.90:W*.94,
        textWidth:Math.round(wide?Math.min(510,W*.36):Math.min(520,W-112)),startY:Math.max(2*s,hb*.72)};
      position();
      // Below the selector a step's words fade out (see frame).
      var below=selector?selector.offsetTop+selector.offsetHeight:NaN;
      plan.clearTop=(Number.isFinite(below)?below:V*.18)+(wide?52:40);plan.clearFade=wide?90:70;fades=[];
      // The closing copy's box (for each programme's side), which the band
      // passes below before it heads across to the exit; and where, for the
      // first programme, it starts across (the next stage lines its way in
      // up with that).
      var last=nodes[3],inset=(wide?W*.075:24)+(wide?.036*W:0),tw=plan.textWidth,room=wide?84:30;
      var a0=last.x>W/2?inset:W-inset-tw,a1=last.x>W/2?W-inset-tw:inset;
      plan.close={left0:a0,left1:a1,width:tw,bottom:last.y+(wide?.36:.48)*V+(closing.offsetHeight||0),room:room};
      plan.sweep={x:a0>last.x?Math.min(last.x+W*.13,a0-room):Math.max(last.x-W*.13,a0+tw+room),y:M.clearY(plan)};
      cameraKeys=[[0,0],[.045,0]];
      nodes.forEach(function(n,i){var cam=Math.min(0,V*.49-n.y);cameraKeys.push([PROCESS.arrive[i],cam,travel(.25,.35)],[PROCESS.arrive[i]+PROCESS.hold,cam-V*.014]);});
      cameraKeys.push([1,plan.camEnd[1],travel(.35,.20)]);
      return plan;
    }
    function path(route,p,w,colourIn) {
      plan=p;plan.bandWidth=w;
      [under,svg].forEach(function(v){if(!v)return;while(v.firstChild)v.removeChild(v.firstChild);v.setAttribute("width",p.worldW);v.setAttribute("height",p.worldH);v.setAttribute("viewBox","0 0 "+p.worldW+" "+p.worldH);});
      var defs=el("defs",{},svg),g=el("linearGradient",{id:"programme-ribbon-gradient",gradientUnits:"userSpaceOnUse",x1:0,x2:0,y1:0,y2:p.worldH},defs);
      var colour=function(a){return"rgb("+a.map(function(v){return Math.round(v);}).join(",")+")";};
      el("stop",{offset:0,"stop-color":colour(colourIn)},g);
      el("stop",{offset:.14,"stop-color":"#51394F"},g);
      el("stop",{offset:.9,"stop-color":"#E87C61"},g);
      el("stop",{offset:1,"stop-color":"#E87C61"},g);
      var maskGradient=el("linearGradient",{id:"programme-ribbon-reveal",gradientUnits:"userSpaceOnUse",x1:0,x2:0,y1:-3*p.s,y2:p.worldH+3*p.s},defs);
      el("stop",{offset:0,"stop-color":"white","stop-opacity":1},maskGradient);
      revealFull=el("stop",{offset:0,"stop-color":"white","stop-opacity":1,"data-ribbon-painted":""},maskGradient);
      revealFaint=el("stop",{offset:0,"stop-color":"white","stop-opacity":.12,"data-ribbon-ahead":""},maskGradient);
      revealEnd=el("stop",{offset:1,"stop-color":"white","stop-opacity":.12},maskGradient);shownAhead="";
      var mask=el("mask",{id:"programme-ribbon-ink",maskUnits:"userSpaceOnUse",x:-w,y:-3*p.s,width:p.W+2*w,height:p.worldH+6*p.s},defs);
      el("rect",{x:-w,y:-3*p.s,width:p.W+2*w,height:p.worldH+6*p.s,fill:"url(#programme-ribbon-reveal)"},mask);
      // Thin lines beside the band (as the hero's), under it.
      sideGroup=el("g",{"class":"lines lines--stage"},svg);sideBand=null;
      band=el("path",{fill:"url(#programme-ribbon-gradient)",mask:"url(#programme-ribbon-ink)","data-programme-band":"",d:""},svg);
      shape();measure();kick();
      return [232,124,97];
    }
    return {layout:layout,path:path};
  }

  /* ---------- Real stories: a vertical scroll through a horizontal chapter ---------- */

  // Photographs are individual objects in one spatial field. Pairs retain
  // their source order, but are separated in scale and height, not boxed.
  var TALES = {
    heights: [[.28,.41],[.37,.26],[.32,.39],[.41,.29]],
    levels: [[.13,.62],[.81,.38],[.43,.86],[.63,.12]],
    pairGap: [.82,1.12,.94,.76],
    between: [.25,.18,.29,.21],
    linger: [.20,.34,.25,.16,.32,.22,.18,.30],
    slope: .075,
    camera: { start: .018, end: .91 }
  };

  // One smooth camera rail: cosine acceleration at entry/exit, constant
  // travel between them. No camera key is tied to a photograph or ribbon node.
  function talesCruise(t) {
    t = Math.max(0, Math.min(1, t));
    var a = .16, b = .18, speed = 1 / (1 - (a + b) / 2);
    if (t < a) return speed * (t / 2 - a * Math.sin(Math.PI * t / a) / (2 * Math.PI));
    if (t > 1 - b) { var u = 1 - t; return 1 - speed * (u / 2 - b * Math.sin(Math.PI * u / b) / (2 * Math.PI)); }
    return speed * (t - a / 2);
  }

  // Monotone cubic timing keeps the independent ribbon's speed continuous
  // through its irregular slow passages. No overshoot, jumps or looping.
  function talesPace(keys) {
    var d = [], h = [], m = [0], n = keys.length;
    for (var i = 0; i < n - 1; i++) { h[i] = keys[i+1][0] - keys[i][0]; d[i] = (keys[i+1][1] - keys[i][1]) / h[i]; }
    for (i = 1; i < n - 1; i++) {
      var w1 = 2*h[i]+h[i-1], w2 = h[i]+2*h[i-1];
      m[i] = d[i-1] > 0 && d[i] > 0 ? (w1+w2)/(w1/d[i-1]+w2/d[i]) : 0;
    }
    m[n-1] = 0;
    for (i = 1; i < n; i++) (function(j) {
      var a = d[j-1] ? m[j-1]/d[j-1] : 0, b = d[j-1] ? m[j]/d[j-1] : 0;
      keys[j][2] = function(t) { return (-2*t*t*t+3*t*t)+(t*t*t-2*t*t+t)*a+(t*t*t-t*t)*b; };
    })(i);
    return keys;
  }

  function initTales() {
    var sec = document.querySelector(".tales");
    if (!sec || reduceMotion || window.innerHeight < 480 || (sec.querySelector(".voices") && window.innerHeight < 600)) return null;
    var pin = sec.querySelector(".tales__pin"), track = sec.querySelector(".tales__track");
    var under = sec.querySelector(".tales__under"), svg = sec.querySelector(".tales__path");
    var items = [].slice.call(sec.querySelectorAll(".tale"));
    if (!pin || !track || !under || !svg || !items.length) return null;
    sec.classList.add("is-pinned");
    sec.style.setProperty("--n", items.length);
    // Only eight small WebPs; eager loading prevents native lazy loading
    // from overlooking photographs translated outside the viewport.
    items.forEach(function (li) { [].forEach.call(li.querySelectorAll("img"), function (im) { im.loading = "eager"; }); });
    var stage = pinnedStage(sec, pin, track, under, svg, items, "tales");
    var voices = window.RiccardoVoices ? window.RiccardoVoices.create(sec, function (p) { stage.seek(p); }) : null;
    var voiceTiming = voices ? window.RiccardoVoices.timing : null;
    var counter = sec.querySelector("[data-story-position]"), shown = -2, shownEnter = "";

    function layout(J, W, wide, w) {
      // The first photograph already peeks into the right edge as the
      // process title hands the ribbon to the gallery; on phones, where a
      // peek is a sliver, it stands whole beside the opening note (the first
      // screen was otherwise mostly empty). The rest of the editorial field
      // keeps its varied spacing and diagonal rail.
      var V = pin.clientHeight, x = W * (wide ? .89 : W < 760 ? .62 : .90), cams = [], stories = [];
      var gap = wide ? Math.min(44,W*.028) : Math.max(14,W*.04);
      var header = parseFloat(getComputedStyle(sec).getPropertyValue("--header-h")) || 72;
      var slope = wide ? TALES.slope : .055;
      items.forEach(function (li, i) {
        var pairGap = gap * TALES.pairGap[i%4];
        var shots = [].slice.call(li.querySelectorAll(".tale__shot"));
        var node = li.querySelector(".tale__node"), shaped = [], cursor = 0;
        shots.forEach(function(sh,j){
          var im=sh.querySelector("img"), ratio=+im.getAttribute("width")/+im.getAttribute("height");
          var hh=Math.min(V*TALES.heights[i%4][j],wide?430:255,(W*(wide?.21:.31))/ratio,V-header-148);
          var ww=hh*ratio;
          var top=header+42+Math.max(0,V-header-126-hh)*TALES.levels[i%4][j];
          shaped.push({left:cursor,top:top,width:ww,height:hh});cursor+=ww+pairGap;
        });
        var storyW=cursor-pairGap, cameraX=(W-storyW)/2-x, cameraY=cameraX*slope;
        var offset=-cameraY;
        shaped.forEach(function(sh,j){
          var target=shots[j];
          sh.top+=offset;sh.x=x+sh.left;
          target.style.left=sh.left.toFixed(3)+"px";target.style.top=sh.top.toFixed(3)+"px";
          target.style.width=sh.width.toFixed(3)+"px";target.style.height=sh.height.toFixed(3)+"px";
        });
        // Visit each photograph at its changing vertical position. The band
        // passes behind the first and just in front of the second's edge.
        var anchors=shaped.map(function(sh,j){return {x:sh.x+sh.width*(j?.92:.50),y:sh.top+sh.height*(j?.94:.64)};});
        var nd=anchors[anchors.length-1];
        node.style.left=(nd.x-x).toFixed(3)+"px";node.style.top=nd.y.toFixed(3)+"px";
        li.style.setProperty("--x",x.toFixed(3)+"px");
        cams.push([cameraX,cameraY]);
        stories.push({left:x,right:x+storyW,node:nd,shots:shaped,anchors:anchors});
        x+=storyW+W*TALES.between[i%4]*(wide?1:1.35);
      });
      var voice = voices ? voices.layout(x + (wide ? W*.10 : 32), W, V, wide) : null;
      var camEnd=voice?[voice.cam,voice.cam*slope]:cams[cams.length-1].slice();
      if(voice){
        // The entire gallery travels diagonally, including the offer's entry.
        // Counter its final world offset so focus/turns still lock dead centre.
        sec.querySelector(".voices").style.top=(-camEnd[1])+"px";
        sec.querySelector(".tales__isolation").style.top=(-camEnd[1])+"px";
        voice.node.y-=camEnd[1];voice.card.top-=camEnd[1];
      }
      // (Narrow screens leave in the page ribbon's own lane, which it then
      // simply continues.)
      // The open spaces: the first screen (before the first photograph, at
      // the camera's start) and the gaps between sets, on the side of the
      // gap the band leaves free (in the world, at the camera's position
      // while that gap is in view).
      var marks=sec.querySelector(".tales__marks");
      if(marks){
        var put=function(sel,x,y){var n=marks.querySelector(sel);if(n){n.style.left=x.toFixed(1)+"px";n.style.top=y.toFixed(1)+"px";}return n;};
        put(".note--open",W*(wide?.09:.07),V*(wide?.34:.3));
        put(".sprig--open",W*(wide?.065:.06),V-(wide?310:220));
        [".sprig--gap-1",".note--gap",".sprig--gap-2"].forEach(function(sel,j){
          var a=stories[j],b=stories[j+1];
          if(!b)return;
          var camY=(cams[j][1]+cams[j+1][1])/2,ribbon=(a.anchors[a.anchors.length-1].y+b.anchors[0].y)/2+camY;
          var n=marks.querySelector(sel),w=sel===".note--gap"?210:92,h=sel===".note--gap"?70:171;
          var up=ribbon>V*.55,vy=up?header+56:V-h-64;
          put(sel,(a.right+b.left)/2-w/2,vy-camY);
          if(n&&sel===".note--gap")n.dataset.side=up?"down":"up";
        });
      }
      var exit=W*(wide?.92:.94),worldW=Math.ceil(exit-camEnd[0]+W*.2);
      track.style.width=worldW+"px";
      var box=rel(sec,J.o);
      return {top:box.top,bottom:box.bottom,V:V,W:W,worldW:worldW,worldH:V-camEnd[1]+V*.1,wide:wide,
        nodes:stories.map(function(st){return st.node;}).concat(voice?[voice.node]:[]),stories:stories,cams:cams,voice:voice,
        camEnd:camEnd,s:Math.round(.065*V),entry:wide?W*.90:W*.94,exit:exit,
        // The band's width here (the method hands it over at this width) and
        // the first photograph it heads for (the method lines up with it).
        seamW:bandWidth(w||40,wide),lead:{x:stories[0].anchors[0].x,y:stories[0].anchors[0].y}};
    }
    function bandWidth(w, wide) { return wide ? Math.min(58, w * .7) : Math.min(28, w); }

    function path(route, plan, w, colourIn) {
      var V = plan.V, W = plan.W, s = plan.s, sts = plan.stories, pts = [];
      var wi = bandWidth(w, plan.wide), half = (w + wi) / 2;
      // Into the first photograph without the old hook (it ran right, back
      // left and right again around it): on wide screens straight on along
      // the method's diagonal, on narrow ones bending gently off the edge.
      var first=sts[0].anchors[0],x0=plan.entry,mi=plan.entrySlope||0,mid=(2*s+first.y)/2;
      pts.push([mi ? x0+mi*mid : x0+(first.x-x0)*.3,mid,plan.joined?wi:half]);
      // (Where the first photograph stands left of the lane, the band dives
      // behind its upper part and turns there, out of sight, so from the
      // photograph on it only ever runs on to the right.)
      var sh0=sts[0].shots[0];
      if(first.x<x0)pts.push([sh0.x+sh0.width*.36,sh0.top+sh0.height*.34,wi]);
      // Wide, open changes of direction follow the actual photo positions.
      // Every anchor advances in x, so the ribbon cannot branch or loop back.
      sts.forEach(function(st){st.anchors.forEach(function(a){pts.push([a.x,a.y,wi]);});});
      var last=sts[sts.length-1].node,x1=plan.exit-plan.camEnd[0],top=V-plan.camEnd[1]-2*s,ax=last.x,ay=last.y;
      if(plan.voice){
        var vn=plan.voice.node,card=plan.voice.card;
        pts.push([(last.x+vn.x)/2,(last.y+vn.y)/2-.035*V,wi],[vn.x,vn.y,wi]);last=vn;
        // From behind the offer it comes out of the card's right side...
        ax=card.right-.04*W;ay=Math.max(card.top+card.h*.3,top-(x1-ax));
        // (On a narrow screen the card fills the width: the band turns down
        // behind it instead and comes out of its lower edge.)
        if(!plan.wide||x1-ax<.15*W){ax=vn.x;ay=vn.y;}
      }
      // ...and goes down to the edge in one broad quarter turn (it ran flat
      // to the right and dropped at a right angle before), onto the straight
      // run the page ribbon continues.
      var rx=Math.max(24,x1-ax),ry=Math.max(60,top-ay);
      for(var a=ax===last.x&&ay===last.y?1:0;a<6;a++){var t=Math.PI/2*a/6;pts.push([x1-rx+rx*Math.sin(t),top-ry*Math.cos(t),a<3?wi:wi+(half-wi)*(a-2)/3]);}
      var endAt = voices ? .995 : .97;
      var startAt = TALES.camera.start * (voices ? voiceTiming.photoScale : 1);
      var cameraEnd = voices ? voiceTiming.arrive : TALES.camera.end;
      function cameraProgress(p) { return talesCruise((p-startAt)/(cameraEnd-startAt)); }
      function cameraAt(x) {
        var aim = Math.max(0,Math.min(1,x/plan.camEnd[0])), lo = 0, hi = 1;
        for (var i=0;i<30;i++) { var mid=(lo+hi)/2; if(talesCruise(mid)<aim)lo=mid;else hi=mid; }
        return startAt+(lo+hi)/2*(cameraEnd-startAt);
      }
      plan.focusAt = plan.cams.map(function(c) { return cameraAt(c[0]); });
      shown = -2;
      stage.draw(route, plan, pts, {
        // The existing source palette is retained, warming from plum to
        // coral across this chapter and matching the next stage's entry.
        tone: function (k, K, kIn) {
          var t = Math.max(0, Math.min(1, (k - kIn) / Math.max(1, K[K.length - 1] - kIn)));
          return blend(colourIn, CORAL, t * t * (3 - 2 * t));
        },
        fade: [2 * s, .5 * V], noTrack: true,
        lines: { n: plan.wide ? 2 : 1, first: plan.wide ? 18 : 12, gap: 16, opacity: [.2, .12], chunk: 45 },
        timeline: function (K, kEnd, g) {
          var kStart = g.nearest(pts[0][0], pts[0][1]);
          var tip = [[0,kStart],[startAt,kStart]];
          var cx = [[0,0],[startAt,0],[cameraEnd,plan.camEnd[0],talesCruise],[1,plan.camEnd[0]]];
          var cy = [[0,0],[startAt,0],[cameraEnd,plan.camEnd[1],talesCruise],[1,plan.camEnd[1]]];
          var visits = [];
          sts.forEach(function(st) { st.anchors.forEach(function(a) {
            // The tip passes slightly right of centre. Its slow window and
            // acceleration vary per image, independently of the camera rail.
            visits.push({p:cameraAt(W*.56-a.x),k:g.nearest(a.x,a.y)});
          }); });
          // In the fallback without videos the last photo stays centred;
          // leave room for the ribbon to finish visiting its right edge.
          if(!voices)visits[visits.length-1].p=Math.min(.945,Math.max(visits[visits.length-2].p+.025,.93));
          visits.forEach(function(v,j) {
            var prev=j?visits[j-1]:{p:startAt,k:kStart};
            var next=j<visits.length-1?visits[j+1]:{p:voices?cameraEnd:endAt,k:voices?K[K.length-1]:kEnd};
            var span=Math.min(v.p-prev.p,next.p-v.p)*TALES.linger[j%8];
            var creep=Math.min(v.k-prev.k,next.k-v.k)*.025;
            tip.push([v.p-span,v.k-creep],[v.p+span,v.k+creep]);
          });
          // Finish the bend before native sticky release. Camera movement
          // has already settled, so the handover never forces a snap.
          if (voices) {
            var kv = K[K.length - 1];
            tip.push([voiceTiming.arrive,kv]); talesPace(tip); tip.push([.67,kv]);
            tip.push([.72, kv + (kEnd - kv) * .2, true], [.78, kv + (kEnd - kv) * .2]);
            tip.push([.83, kv + (kEnd - kv) * .4, true], [.88, kv + (kEnd - kv) * .4]);
            tip.push([.93, kv + (kEnd - kv) * .6, true], [.97, kv + (kEnd - kv) * .6]);
            tip.push([endAt,kEnd,true]);
          } else { tip.push([endAt,kEnd]); talesPace(tip); }
          tip.push([1,kEnd]);
          plan.ribbonVisits=visits;
          return { tip: tip, cam: [cx, cy], cameraProgress: true, leave: [], kStart: kStart };
        },
        after: function (p, reached, tip, onscreen) {
          var active = -1, closest = W*.38, cameraX = plan.camEnd[0]*cameraProgress(p);
          for (var j = 0; j < items.length; j++) {
            var distance = Math.abs(cameraX-plan.cams[j][0]);
            if (distance < closest && (!voices || p < cameraEnd)) { active=j; closest=distance; }
          }
          if (active !== shown) {
            shown = active;
            items.forEach(function (li, i) {
              li.classList.toggle("is-active", i === active);
              li.classList.toggle("is-settled", i === active);
              if (i === active) li.setAttribute("aria-current", "step");
              else li.removeAttribute("aria-current");
            });
            if (counter && active >= 0) counter.textContent = ("0" + (active + 1)).slice(-2);
          }
          if (voices) voices.render(p, onscreen);
          // A chapter marker, not a row of carousel controls.
          var enter = Math.min(1, p / plan.focusAt[0]).toFixed(3);
          if (enter !== shownEnter) { shownEnter = enter; sec.style.setProperty("--story-enter", enter); }
        }
      });
      return CORAL;
    }
    return { layout: layout, path: path };
  }

  /* ---------- Testimonial videos ---------- */

  function initGallery() {
    var box = document.getElementById("video-lightbox");
    var buttons = [].slice.call(document.querySelectorAll(".vid"));
    var big = box && box.querySelector("video"), error = box && box.querySelector(".lightbox__error");
    var directLink = box && box.querySelector("[data-direct]");
    function pausePreviews() { buttons.forEach(function (btn) { var v = btn.querySelector("video"); if (v) v.pause(); }); }
    function load(v, src) { if (!v.getAttribute("src")) { v.src = window.riccardoEmbeddedAsset(src); v.load(); } }
    buttons.forEach(function (btn) {
      var v = btn.querySelector("video");
      if (!v) return;
      // Posters are genuine source frames. Inactive faces do not fetch or
      // decode a whole testimonial; a deliberate hover/tap requests it.
      v.addEventListener("loadeddata", function () { btn.classList.add("has-video"); });
      btn.addEventListener("mouseenter", function () {
        if (reduceMotion || btn.dataset.visible === "false") return;
        pausePreviews(); v.muted = true; load(v, btn.dataset.src);
        var play = v.play(); if (play && play.catch) play.catch(function () {});
      });
      btn.addEventListener("mouseleave", function () { v.pause(); });
      btn.addEventListener("click", function () {
        if (btn.dataset.visible === "false") return;
        pausePreviews();
        if (!box || !box.showModal) { v.controls = true; v.muted = false; load(v, btn.dataset.src); var direct = v.play(); if (direct && direct.catch) direct.catch(function () {}); return; }
        big.src = window.riccardoEmbeddedAsset(btn.dataset.src); big.muted = false;
        big.poster = v.poster;
        box.setAttribute("aria-label", btn.dataset.title || "Video testimonianza");
        // Captions: a Italian WebVTT file is attached only when the button
        // declares one (data-captions), so nothing 404s before they exist.
        [].slice.call(big.querySelectorAll("track")).forEach(function (t) { t.remove(); });
        if (btn.dataset.captions) {
          var tr = document.createElement("track");
          tr.kind = "subtitles"; tr.srclang = "it"; tr.label = "Italiano"; tr.src = btn.dataset.captions; tr.default = true;
          big.appendChild(tr);
        }
        if (directLink) directLink.href = window.riccardoEmbeddedAsset(btn.dataset.src);
        if (error) error.hidden = true;
        box.showModal();
        var play = big.play(); if (play && play.catch) play.catch(function () { /* Native controls allow retry. */ });
      });
    });
    if (box) {
      box.addEventListener("close", function () { big.pause(); big.removeAttribute("src"); big.load(); });
      box.querySelector("[data-close]").addEventListener("click", function () { box.close(); });
      box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
      big.addEventListener("error", function () { if (error && big.getAttribute("src")) error.hidden = false; });
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) { pausePreviews(); if (big) big.pause(); } });
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) { entries.forEach(function (entry) { if (!entry.isIntersecting) { var v = entry.target.querySelector("video"); if (v) v.pause(); } }); });
      buttons.forEach(function (btn) { io.observe(btn); });
    }

    // The detailed offer has a native disclosure fallback. With dialogs,
    // move that same content into the overlay rather than duplicate it.
    var details = document.getElementById("offerta-dettagli"), dialog = document.getElementById("offer-dialog");
    if (details && dialog && dialog.showModal) {
      var content = details.querySelector(".offer-details__body");
      dialog.querySelector(".offer-dialog__content").appendChild(content);
      details.hidden = true;
      document.querySelectorAll("[data-open-offer]").forEach(function (link) { link.addEventListener("click", function (e) { e.preventDefault(); dialog.showModal(); }); });
      dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
      dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    } else if (details) {
      document.querySelectorAll("[data-open-offer]").forEach(function (link) { link.addEventListener("click", function () { details.open = true; }); });
    }
  }

  /* ---------- Questionnaire ---------- */

  function initQuiz() {
    var dlg = document.getElementById("questionario");
    if (!dlg || !dlg.showModal) return;
    var form = dlg.querySelector("form"), steps = [].slice.call(dlg.querySelectorAll(".quiz__step"));
    var back = dlg.querySelector("[data-back]"), next = dlg.querySelector("[data-next]");
    var bar = dlg.querySelector(".quiz__progress span"), err = dlg.querySelector(".quiz__error");
    var at = 0;

    function show(i) {
      at = i;
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      var done = i === steps.length - 1;
      back.hidden = i === 0 || done;
      next.hidden = done;
      next.textContent = i === steps.length - 2 ? "Continua →" : "Avanti →";
      bar.style.width = ((i + 1) / steps.length * 100) + "%";
      err.hidden = true;
      var first = steps[i].querySelector("input, select, textarea, a");
      if (first) first.focus({ preventScroll: true });
    }
    function valid(step) {
      var ok = true;
      step.querySelectorAll("input:not([type=radio]), select, textarea").forEach(function (f) {
        var bad = !f.checkValidity();
        f.classList.toggle("is-invalid", bad);
        if (bad) f.setAttribute("aria-invalid", "true"); else f.removeAttribute("aria-invalid");
        if (bad) ok = false;
      });
      step.querySelectorAll(".choice").forEach(function (c) {
        var bad = !!c.querySelector("input[required]") && !c.querySelector("input:checked");
        c.classList.toggle("is-invalid", bad);
        if (bad) ok = false;
      });
      if (!ok) { var firstBad = step.querySelector(".is-invalid"); if (firstBad) { var tgt = firstBad.matches("input, select, textarea") ? firstBad : firstBad.querySelector("input"); if (tgt) tgt.focus(); } }
      return ok;
    }
    next.addEventListener("click", function () {
      if (!valid(steps[at])) { err.hidden = false; return; }
      if (at === steps.length - 2) {
        var lines = ["Ciao Riccardo, ho compilato il questionario sul sito."];
        new FormData(form).forEach(function (v, k) { if (k !== "Consenso" && String(v).trim()) lines.push(k + ": " + v); });
        dlg.querySelector("#quiz-wa").href = "https://wa.me/393513123512?text=" + encodeURIComponent(lines.join("\n"));
      }
      show(at + 1);
    });
    back.addEventListener("click", function () { show(at - 1); });
    form.addEventListener("input", function (e) {
      err.hidden = true;
      var t = e.target; if (t.removeAttribute) t.removeAttribute("aria-invalid");
      t.classList.remove("is-invalid"); var c = t.closest && t.closest(".choice"); if (c) c.classList.remove("is-invalid");
    });
    dlg.querySelector("[data-close]").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });

    document.querySelectorAll("[data-open-quiz]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        if (at === steps.length - 1) { form.reset(); }
        show(at === steps.length - 1 ? 0 : at);
        dlg.showModal();
      });
    });
  }

  /* ---------- Boot ---------- */

  function init() {
    document.documentElement.classList.add("has-ribbon");
    var heroes = [].slice.call(document.querySelectorAll("svg[data-ribbon]"));
    function visibleHero() {
      for (var i = 0; i < heroes.length; i++) if (heroes[i].getBoundingClientRect().width) return heroes[i];
      return null;
    }
    // Set the knot's overlap before the stage measures its position; then
    // set the problem height before the ribbon measures its route below.
    var knot = initKnot();
    var problem = initStage(knot && knot.refresh);
    initProblemTone();
    var journey = document.getElementById("journey");
    if (journey) {
      var ribbon = initRibbon(journey, visibleHero, [initProcess(), initTales()].filter(Boolean));
      var stage = document.querySelector(".stage");
      if (!("IntersectionObserver" in window) || !stage) ribbon.play();
      else {
        var io = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { io.disconnect(); ribbon.play(); }
        }, { threshold: .15 });
        io.observe(visibleHero() || stage);
      }
    }
    // The numbers on the right of the hero count up once they are on screen.
    var tally = document.querySelector(".tally");
    if (tally) {
      var counts = [].slice.call(tally.querySelectorAll(".count"));
      var go = function () { counts.forEach(function (c, i) { setTimeout(function () { countUp(c); }, 900 + i * 350); }); };
      if (!("IntersectionObserver" in window)) go();
      else {
        var tio = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { tio.disconnect(); go(); }
        }, { threshold: .4 });
        tio.observe(tally);
      }
    }
    // One primary "Parliamone" in view: the header's fills in only once the
    // hero's own button has left the screen.
    var heroCta = document.querySelector(".hero__cta"), siteHeader = document.querySelector(".site-header");
    if (heroCta && siteHeader) {
      if (!("IntersectionObserver" in window)) siteHeader.classList.add("is-loud");
      else new IntersectionObserver(function (entries) {
        siteHeader.classList.toggle("is-loud", !entries[entries.length - 1].isIntersecting);
      }).observe(heroCta);
    }
    var drawn =[].slice.call(document.querySelectorAll(".tales__marks .note, .sprig-box, .proof__lines"));
    if (!("IntersectionObserver" in window) || reduceMotion) drawn.forEach(function (n) { n.classList.add("is-in", "is-drawn"); });
    else {
      var dio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var n = e.target;
          n.classList.add("is-in"); dio.unobserve(n);
          setTimeout(function () { n.classList.add("is-drawn"); }, 2600);
        });
      }, { threshold: .3 });
      drawn.forEach(function (n) { dio.observe(n); });
    }
    var banner = document.querySelector(".banner__art");
    if (banner) drawBanner(banner);
    initReviews();
    initRise();
    initBloom(problem);
    initGallery();
    initQuiz();

    var header = document.querySelector(".site-header");
    function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    requestAnimationFrame(function () { document.body.classList.add("is-ready"); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/*
 * The ribbon of the opening. In the hero it draws itself on load at a slow,
 * constant speed and carries the symptoms, then follows the scroll out of the
 * screen (and rewinds when you scroll back up). From there every chapter
 * draws its own stretch of it: js/05-ache.js, js/10-stories.js,
 * js/09-solution.js, js/08-scenes.js. The videos' reel is here too.
 *
 * The band is built from a centreline: samples are smoothed, offset by half
 * the local width on each side, and painted as short slices so the colour
 * can change along it and the band can be revealed slice by slice.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The same question the styles ask. (Not the page's own width: with a classic
  // scrollbar that is some 15px less, and between the two the styles laid out
  // the desktop while the script drew the tablet.)
  function wideScreen() { return window.matchMedia("(min-width: 1180px)").matches; }

  // Line icons on a 24x24 grid. `glyph-anim` marks the part that moves:
  // once when the ribbon reaches the icon, and in a loop on hover.
  var ICONS = {
    ciclo:
      '<path d="M19.8 12.4a7.9 7.9 0 1 1-2.5-6.2"/><path d="M19.9 3.4l-.3 3.9-3.9-.3"/>' +
      '<path class="glyph-anim" d="M12 8.3c1.6 2 2.4 3.2 2.4 4.4a2.4 2.4 0 0 1-4.8 0c0-1.2.8-2.4 2.4-4.4z"/>',
    pelle:
      '<path d="M12 3.2c4.6 0 7.6 3.2 7.6 7.6 0 5.2-3.6 10-7.6 10s-7.6-4.8-7.6-10c0-4.4 3-7.6 7.6-7.6z"/>' +
      '<path d="M4.7 9.3c3.9 0 6.7-1.5 8.2-4.3 1.3 2.3 3.5 3.7 6.5 4.1"/>' +
      '<g class="glyph-anim"><circle cx="9" cy="13.6" r=".7"/><circle cx="14.9" cy="13" r=".7"/><circle cx="12.9" cy="16.7" r=".7"/></g>',
    peso:
      '<rect x="3.8" y="3.8" width="16.4" height="16.4" rx="4"/><path d="M7.6 10a6.5 6.5 0 0 1 8.8 0l-1.9 2.5h-5z"/>' +
      '<path class="glyph-anim" d="M12 12.3l1.2-2.7"/>',
    energia:
      '<rect x="2.2" y="7" width="17" height="10" rx="2"/><path d="M21.6 10.4v3.2M8 3.4l.6 1.6M12 3v1.7M16 3.4l-.6 1.6"/>' +
      '<rect class="glyph-anim" x="4.2" y="9" width="3" height="6" rx=".6"/>'
  };
  // Optical centring inside the ring (grid units): each glyph moved so its
  // weight, not its bounding box, sits in the middle (the battery's rays
  // make it read high, the head's open chin pulls it right).
  var OPTICAL = { ciclo: [0, 0], pelle: [0, 0], peso: [0, 0], energia: [1.2, 1.25] };

  // Hero centrelines (viewBox units). The desktop one is traced from the
  // reference image; widths are smoothed along the ribbon afterwards.
  var HERO = {
    desktop: {
      // The opening (js/06-motion.js): the points of this path that the
      // logo's bowl and knot turn into as the R unfurls into the ribbon.
      mark: [15, 30],
      speed: 700, // viewBox units per second, constant (was 400; faster, Paolo 2026-12-05)
      ring: 31,
      lineHeight: 22,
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
      // Four, evenly spaced along the band, with the dividers midway (Paolo,
      // 25 Dec: ovaio policistico first).
      segments: [
        { at: 10.5, icon: "ciclo", label: ["Ciclo irregolare"] },
        { at: 13.3, icon: "pelle", label: ["Acne"] },
        { at: 17, icon: "peso", label: ["Peso"] },
        // Further along than it was, clear of the hero's button (Paolo, 9 Nov).
        { at: 20.4, icon: "energia", label: ["Poca energia"] }
      ],
      bounds: [11.75, 15.15, 18.85],
      // (The whole figure, 26 Dec: his hair clear of the band above, and the
      // jacket running down behind the band in front.)
      portrait: [-26.7, 141.8, 474.8, 569.7], // x, y, width, height in the viewBox
      // The portrait is clipped along this stretch of centreline, so it never
      // shows below the band that passes in front of it.
      portraitClip: [23, 29]
    },
    // Tablets: the photo is an <img> beside the headline, in front of the
    // ribbon, so its foot is cut along the band's upper edge between these two
    // points (see portraitFoot).
    mobile: {
      foot: [.2, 3.4],
      speed: 520,
      ring: 30,
      lineHeight: 18,
      points: [
        [470, 64], [340, 54], [205, 82], [108, 146], [74, 246], [112, 342], [212, 400], [306, 462],
        [330, 562], [286, 654], [176, 702], [76, 760], [40, 850], [34, 960]
      ],
      widths: [8, 96, 126, 128, 128, 128, 128, 128, 128, 128, 126, 104, 60, 34],
      segments: [
        { at: 2, icon: "ciclo", label: ["Ciclo", "irregolare"] },
        { at: 4.7, icon: "pelle", label: ["Acne"] },
        { at: 7.3, icon: "peso", label: ["Peso"] },
        { at: 10, icon: "energia", label: ["Poca energia"] }
      ]
    },
    // Phones (Paolo, 2026-12-09, option B of the hero mockups): Riccardo
    // opens the page with the ribbon wrapped round him, behind his head and
    // across his chest in front, carrying all the symptoms. It leaves on
    // the right and the page goes on without it (Paolo, same day: no S).
    phone: {
      mark: [0, 6],
      speed: 330,
      ring: 21,
      lineHeight: 15,
      points: [
        [480, 160], [400, 108], [310, 80], [220, 78], [140, 100], [80, 150], [50, 220], [64, 282],
        [120, 318], [200, 336], [280, 334], [350, 312], [410, 294], [470, 300], [540, 340]
      ],
      widths: [44, 66, 70, 72, 76, 84, 88, 90, 92, 94, 96, 96, 92, 86, 80],
      portrait: [-7.3, 9, 345.3, 414.3],
      // Riccardo sits in front of the ribbon's far side and is cut along the
      // inner edge of the stretch that crosses in front of him; it starts
      // above his shoulder, so the shoulder passes behind the band.
      portraitOver: true,
      portraitClip: [5, 12],
      segments: [
        { at: 2.1, icon: "ciclo", label: ["Ciclo irregolare"] },
        { at: 5.22, icon: "pelle", label: ["Acne"] },
        { at: 8.2, icon: "peso", label: ["Peso"] },
        { at: 10.6, icon: "energia", label: ["Poca energia"] }
      ]
    }
  };

  // The ribbon stays in the plum family all along the page (Paolo's review,
  // 2026-10-15: on the light pages plum is the second colour and coral only
  // the accent): deep plum, lightening a little towards the end.
  var FROM = [0x4a, 0x28, 0x3e], TO = [0x74, 0x43, 0x5a];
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

  // One animation-frame loop for the whole page. The ribbon and the stages
  // ask it for a frame (asking twice in a frame counts once) and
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
  // plum along the whole band. `flat` leaves out the shadow (the method's
  // stage has a CSS drop shadow instead).
  function paint(svg, g, opts) {
    var tone = opts && opts.tone, flat = opts && opts.flat;
    var defs = el("defs", {}, svg);
    // The route ahead (brand pass, 2026-12-02): a dotted line along the
    // ribbon's centre, under everything. The band covers it as it is drawn,
    // so what stays visible is only the way still to go. Stretches the band
    // crosses out of sight (zero width) are left out.
    if (!opts || opts.guide !== false) {
      var route = "", gap = true;
      for (var r = 0; r < g.count; r += 4) {
        var fr = g.frames[r];
        if (fr.w < 2) { gap = true; continue; }
        route += (gap ? "M" : "L") + fr.x.toFixed(1) + " " + fr.y.toFixed(1);
        gap = false;
      }
      if (route) el("path", { d: route, "class": "ribbon__route" }, svg);
    }
    // (Performance pass, 2026-12-05: the shadow and a satin sheen used to
    // be blurred with SVG filters, one per group. On a page-tall SVG each
    // filtered group became a compositing layer of its own, and sorting
    // them out took most of every scrolled frame. The shadow is now a soft
    // stack of plain shapes; the sheen, barely visible, is gone.)

    // Drop shadow: its own layer under the band. Each piece is a small
    // stack of widening, fainter outlines (a soft edge without a filter).
    var shadowLayer = el("g", { transform: "translate(0 16)" }, svg);
    var shadows = [], sChunk = null;
    var falloff = [[1.4, .025], [1.22, .03], [1.06, .035], [.9, .04]];
    for (var s = 0, m = 0; !flat && s < g.count - 1; s += 12, m++) {
      if (m % 40 === 0) sChunk = el("g", {}, shadowLayer);
      var stack = el("g", { visibility: "hidden" }, sChunk);
      falloff.forEach(function (f) { el("polygon", { points: outline(g, s, s + 12, f[0]), fill: "#392236", "fill-opacity": f[1] }, stack); });
      shadows.push({ k: s, el: stack });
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
    // «Tu sei qui»: a coral dot riding the tip while the ribbon is on its
    // way; it leaves once the ribbon has arrived (its last sample).
    var here = (!opts || opts.guide !== false) ? el("g", { "class": "ribbon__here", visibility: "hidden" }, svg) : null;
    if (here) {
      el("circle", { r: 18, "class": "ribbon__here-halo" }, here);
      el("circle", { r: 7.5, "class": "ribbon__here-dot" }, here);
    }

    function sync(list, want, state) {
      for (; state.n < want; state.n++) list[state.n].el.setAttribute("visibility", "visible");
      for (; state.n > want; state.n--) list[state.n - 1].el.setAttribute("visibility", "hidden");
    }
    function upTo(list, limit, pad) {
      var i = 0;
      while (i < list.length && list[i].k + (pad || 0) < limit) i++;
      return i;
    }
    // The shadow's last pieces fade out towards the tip: it ended square.
    var fadeAt = 0;
    function fadeShadow(n) {
      if (n === fadeAt) return;
      for (var i = Math.max(0, Math.min(n, fadeAt) - 6); i < Math.min(shadows.length, Math.max(n, fadeAt)); i++) {
        var o = Math.max(0, Math.min(1, (n - i - .5) / 6));
        if (shadows[i].o === o) continue;
        shadows[i].o = o;
        if (o === 1) shadows[i].el.removeAttribute("opacity"); else shadows[i].el.setAttribute("opacity", o.toFixed(2));
      }
      fadeAt = n;
    }
    var st = { slices: { n: 0 }, shadows: { n: 0 } }, shownEnd = -1;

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
        fadeShadow(end < g.count - 1 ? st.shadows.n : shadows.length + 6);
        folds.forEach(function (f) {
          var on = f.k <= end;
          if (on !== f.on) { f.on = on; f.el.setAttribute("visibility", on ? "visible" : "hidden"); }
        });
        var showTip = end > 2;
        if (here) {
          var fe = g.frames[end], hereOn = showTip && end < g.count - 1 && fe.w >= 2;
          here.setAttribute("visibility", hereOn ? "visible" : "hidden");
          if (hereOn) here.setAttribute("transform", "translate(" + fe.x.toFixed(1) + " " + fe.y.toFixed(1) + ")");
        }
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

  // Tablets: cut the photo's foot along the upper edge of the band, so the
  // jacket goes in behind it; he appears as the band goes by (one of the
  // marks the tip switches on).
  function portraitFoot(J, g, cfg, marks) {
    var img = J.querySelector(".hero__portrait-mobile");
    if (!img) return;
    img.style.clipPath = "";
    if (!cfg || !cfg.foot) return;
    var r = rel(img, J.o), pts = [];
    if (!r.width) return;
    for (var k = g.indexAt(cfg.foot[0]), to = g.indexAt(cfg.foot[1]); k <= to; k += 2) {
      var f = g.frames[k], up = f.w / 2 * (f.ny < 0 ? 1 : -1);
      pts.push([f.x + f.nx * up - r.left, f.y + f.ny * up - r.top + 1]);
    }
    pts.unshift([r.width + 40, pts[0][1]]); pts.push([-40, pts[pts.length - 1][1]]);
    img.classList.add("is-behind");
    marks.push({ k: g.indexAt(cfg.foot[0] + .6), el: img, station: true });
    img.style.clipPath = "polygon(" + pts.concat([[-40, -40], [r.width + 40, -40]]).map(function (q) { return q[0].toFixed(1) + "px " + q[1].toFixed(1) + "px"; }).join(",") + ")";
  }

  // Where the band passes in front of Riccardo it casts a soft shadow on him
  // (a few wide, faint strokes along its edge, kept inside his outline); on
  // phones, where his head stands in front of it, he casts one on the band.
  function shade(img, g, ca, cb, cfg, map, defs) {
    var box = {}, sg = g.frames[cb].ny < 0 ? 1 : -1, d = "";
    ["x", "y", "width", "height", "href", "preserveAspectRatio"].forEach(function (a) { box[a] = img.getAttribute(a); });
    for (var k = ca; k <= cb; k++) {
      var f = g.frames[k], h = f.w / 2 * (cfg.portraitOver ? sg : f.ny < 0 ? 1 : -1);
      d += (d ? "L" : "M") + (f.x + f.nx * h).toFixed(1) + " " + (f.y + f.ny * h).toFixed(1);
    }
    var mask = el("mask", { id: "ribbon-portrait-ink", maskUnits: "userSpaceOnUse", x: box.x, y: box.y, width: box.width, height: box.height, style: "mask-type: alpha" }, defs);
    el("image", box, mask);
    var out = el("g", { class: "ribbon__shade", "clip-path": "url(#ribbon-portrait)" }), on = el("g", { mask: "url(#ribbon-portrait-ink)" }, out);
    for (var w = 104; w > 4; w *= .84) el("path", { d: d, "stroke-width": (w * map.s * (cfg.portraitOver ? .7 : 1)).toFixed(1) }, on);
    img.parentNode.insertBefore(out, img.nextSibling);
    if (cfg.portraitOver) {
      // (Only on the band: nothing falls on the page behind it.)
      var a = [], b = [];
      for (k = g.indexAt(1.5); k <= g.indexAt(7); k++) { f = g.frames[k]; h = f.w / 2; a.push([f.x + f.nx * h, f.y + f.ny * h]); b.unshift([f.x - f.nx * h, f.y - f.ny * h]); }
      el("polygon", { points: a.concat(b).map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" ") }, el("clipPath", { id: "ribbon-far" }, defs));
      img.parentNode.insertBefore(el("g", { "clip-path": "url(#ribbon-far)" }), img).appendChild(el("image", {
        class: "ribbon__portrait", href: box.href.replace("-01.", "-shade."), x: +box.x - 8 * map.s, y: +box.y + 10 * map.s, width: box.width, height: box.height
      }));
    }
    return out;
  }

  function heroDecor(svg, g, cfg, map, layer, defs, portraitSrc) {
    var marks = [];
    if (portraitSrc && cfg.portrait) {
      var pr = cfg.portrait;
      var img = el("image", {
        class: "ribbon__portrait", href: portraitSrc, preserveAspectRatio: "xMidYMax meet",
        x: map.x(pr[0]).toFixed(1), y: map.y(pr[1]).toFixed(1), width: (pr[2] * map.s).toFixed(1), height: (pr[3] * map.s).toFixed(1)
      });
      // (On phones he stands in front of the ribbon's far side.)
      if (cfg.portraitOver) svg.insertBefore(img, layer.nextSibling); else svg.insertBefore(img, defs.nextSibling);
      if (cfg.portraitClip) {
        // Clip along the centreline so Riccardo never shows below the band
        // that passes in front of him.
        var ca = g.indexAt(cfg.portraitClip[0]), cb = g.indexAt(cfg.portraitClip[1]), pts = [];
        if (cfg.portraitOver) {
          // Along the band's inner edge, from where it passes over his
          // shoulder to the right, then round the top. (The same side all
          // the way: picking the upper edge point by point jumped to the
          // outer one where the band turns, and cut the shoulder flat.)
          var A, B, sg = g.frames[cb].ny < 0 ? 1 : -1;
          for (var k = ca; k <= cb; k++) {
            var f = g.frames[k], h = f.w / 2;
            var q = [f.x + f.nx * h * sg, f.y + f.ny * h * sg];
            if (k === ca) A = q; B = q;
            pts.push(q[0].toFixed(1) + "," + q[1].toFixed(1));
          }
          pts.push((B[0] + 400).toFixed(1) + "," + B[1].toFixed(1), (B[0] + 400).toFixed(1) + ",-300",
            (A[0] - 400).toFixed(1) + ",-300", (A[0] - 400).toFixed(1) + "," + A[1].toFixed(1));
        } else {
          for (var k2 = ca; k2 <= cb; k2++) pts.push(g.frames[k2].x.toFixed(1) + "," + g.frames[k2].y.toFixed(1));
          pts.push("-300," + (g.frames[cb].y + 60).toFixed(1), "-300,-300", g.frames[ca].x.toFixed(1) + ",-300");
        }
        var clip = el("clipPath", { id: "ribbon-portrait" }, defs);
        el("polygon", { points: pts.join(" ") }, clip);
        img.setAttribute("clip-path", "url(#ribbon-portrait)");
        marks.push({ k: Math.round((ca + cb) / 2), el: shade(img, g, ca, cb, cfg, map, defs), station: true });
      }
    }

    (cfg.bounds || []).forEach(function (b) {
      var k = g.indexAt(b), f = g.frames[k], h = f.w / 2 + 2;
      var line = el("line", {
        class: "ribbon__divider",
        x1: (f.x + f.nx * h).toFixed(1), y1: (f.y + f.ny * h).toFixed(1),
        x2: (f.x - f.nx * h).toFixed(1), y2: (f.y - f.ny * h).toFixed(1)
      }, layer);
      marks.push({ k: k, el: line, divider: true });
    });

    cfg.segments.forEach(function (seg) {
      var k = g.indexAt(seg.at), f = g.frames[k], lines = seg.label, r = seg.ring || cfg.ring, lh = seg.lh || cfg.lineHeight;
      var group = el("g", { class: "seg", "data-icon": seg.icon }, svg);
      var iconY = -(2 * r + 10 + lines.length * lh) / 2 + r;
      var anchor = el("g", { transform: "translate(" + f.x.toFixed(1) + " " + f.y.toFixed(1) + ") scale(" + map.s.toFixed(4) + ")" }, group);
      var icon = el("g", { class: "seg__icon" }, anchor);
      var badge = el("g", { class: "seg__badge" }, icon);
      el("circle", { class: "ribbon__ring", cx: 0, cy: iconY, r: r }, badge);
      var size = r * 1.18, scale = size / 24, opt = OPTICAL[seg.icon] || [0, 0];
      var glyph = el("g", { class: "ribbon__glyph", transform: "translate(" + (-size / 2 + opt[0] * scale).toFixed(2) + " " + (iconY - size / 2 + opt[1] * scale).toFixed(2) + ") scale(" + scale.toFixed(3) + ")" }, badge);
      glyph.innerHTML = ICONS[seg.icon];
      var text = el("text", { class: "ribbon__label", "text-anchor": "middle" }, icon);
      lines.forEach(function (line, j) {
        el("tspan", { x: 0, y: (iconY + r + lh * (j + 1) - 2).toFixed(1) }, text).textContent = line;
      });
      marks.push({ k: k, el: group, seg: true });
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

  // Points are [x, y, width, face].
  // A straight run out of frame, in even steps: one long step followed by a
  // short one makes the spline overshoot well past its end, and the ribbon
  // would come back in only once the reading line had passed that dip.
  function offRun(x, y0, y1, w) {
    var pts = [], n = Math.max(1, Math.round((y1 - y0) / 500));
    for (var i = 0; i <= n; i++) pts.push([x, y0 + (y1 - y0) * i / n, w]);
    return pts;
  }

  // Out of the hero the ribbon leaves the screen (to the right; on tablets to
  // the left, where the hero's own drawing ends) and stays away: from there
  // every chapter draws its own (js/05-ache.js, 10-stories.js, 09-solution.js,
  // 08-scenes.js), so nothing of this one is kept under them.
  function wayOut(W, start, w, wide) {
    var right = wide || start.x - start.w / 2 > W, x = right ? W + w * 3 : -w * 3;
    var pts = right ? [] : [[20, start.y + 90, w]];
    return pts.concat(offRun(x, start.y + (wide ? 160 : 260), start.y + 1260, w)).map(function (p) { return [p[0], p[1], p[2], 1]; });
  }

  /* ---------- The page's ribbon ---------- */

  // A review that opens (js/11-reviews.js) only pushes down what comes after it,
  // and nothing here is measured from there: the page is taken as if they were
  // all closed, so a click neither rebuilds the ribbon nor moves the page.
  function opened(J) {
    var h = 0;
    J.querySelectorAll(".reviews [open] .reviews__more").forEach(function (n) { h += n.offsetHeight; });
    return h;
  }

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
      var banner = J.querySelector(".creds");
      if (banner) frameY = Math.max(0, Math.min(frameY, banner.getBoundingClientRect().top + window.scrollY - vh - 10));
      var len = vh * .95, dist = Math.min(len * .3, frameY);
      pin = { from: Math.round(frameY - dist), len: Math.round(len), shift: Math.round(len - dist) };
    }
    J.style.setProperty("--pin-space", pin.shift + "px");
    J.style.setProperty("--pin-shift", pin.shift + "px");
    J.style.setProperty("--pin-from", pin.from + "px");
    J.style.setProperty("--pin-to", pin.from + pin.len + "px");
    J.classList.toggle("is-pinning", pin.shift > 0);

    // The same slow stretch on the social proof: the page slows down while
    // the credentials, the stars and the moving reviews are on screen.
    J.style.setProperty("--proof-space", "0px");
    var proof = { from: 0, len: 0, shift: 0 }, bn = J.querySelector(".creds"), rv = J.querySelector(".praise__all") || J.querySelector(".reviews, .praise"), pr = J.querySelector("#problema");
    if (pin.len && bn && rv && pr) {
      var top = bn.getBoundingClientRect().top + window.scrollY, bottom = rv.getBoundingClientRect().bottom + window.scrollY - opened(J);
      // Starts once the credentials are up in the screen, ends as the ribbon
      // turns under the reviews (js/05-ache.js), which then moves with the page.
      var f2 = bottom - vh * .72;
      var from2 = Math.max(pin.from + pin.len, top - vh * .4), dist2 = f2 - from2;
      if (dist2 > 0) { var len2 = dist2 / .92; proof = { from: Math.round(from2), len: Math.round(len2), shift: Math.round(len2 - dist2) }; }
    }
    J.style.setProperty("--proof-space", proof.shift + "px");
    J.style.setProperty("--proof-shift", proof.shift + "px");
    J.style.setProperty("--proof-from", proof.from + "px");
    J.style.setProperty("--proof-to", proof.from + proof.len + "px");
    J.classList.toggle("is-pinning-proof", proof.shift > 0);
    pin.proof = proof;
    return pin;
  }

  function build(J, heroSvg) {
    // Apply layout before measuring; no scroll-time DOM reads are needed
    // for the three landmarks, even when fonts or viewport dimensions change.
    var svg = J.querySelector(".journey__ribbon");
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var wide = wideScreen(), pin = slowStretch(J, wide);
    var W = J.clientWidth, H = J.scrollHeight;
    svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    J.o = J.getBoundingClientRect();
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
    // Below the hero everything is measured in the final layout, where the
    // hero (and this ribbon) sit shifted down by the slow stretch.
    var route = wayOut(W, start, w, wide);
    pts = pts.concat(route.map(function (q) { return [q[0], q[1] - pin.shift, q[2], q[3]]; }));

    var g = geometry(pts.map(function (p) { return [p[0], p[1]]; }), pts.map(function (p) { return p[2]; }),
      { posSigma: 4.5, wSigma: 12 }, pts.map(function (p) { return p[3]; }));
    // Below the hero the tip follows the furthest sample above the reading line.
    var prefix = [], m = -Infinity;
    g.frames.forEach(function (f) { m = Math.max(m, f.y); prefix.push(m); });
    // It lightens a little on its way (over this many pixels it would go from
    // the one plum to the other).
    var span = wide ? W * 10.4 : W < 760 ? 9000 : 10000, tone = function (k) { return blend(FROM, TO, Math.min(1, k * g.step / span)); };
    var p = paint(svg, g, { tone: tone });
    backdrop(J);
    var heroEnd = heroCount ? Math.round(g.keyIdx[heroCount - 1]) : 0;
    var lineMarks = flowLines(J, g, heroEnd, W);
    var marks = map ? heroDecor(svg, g, cfg, map, p.layer, p.defs, heroSvg.getAttribute("data-portrait")) : [];
    marks = marks.concat(lineMarks);
    portraitFoot(J, g, map && cfg, marks);

    // The hero draws itself until the ribbon leaves the first screen; from
    // there the scroll takes over.
    var fold = window.innerHeight - (J.getBoundingClientRect().top + window.scrollY);
    // (On phones and tablets the ribbon sits below the first screen, so its
    // whole hero stretch plays once it comes into view.)
    var autoEnd = heroEnd;
    if (wide) for (var a = 0; a < heroEnd; a++) if (g.frames[a].y - g.frames[a].w / 2 > fold) { autoEnd = a; break; }

    // The hero's three benefits are stops on its own band (measured before the
    // stretch moves the stage).
    if (wide) J.querySelectorAll(".stop").forEach(function (node) {
      var r = rel(node, J.o);
      marks.push({ k: g.nearest(r.cx, r.cy), el: node, station: true });
    });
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
    return {
      g: g, paint: p, prefix: prefix, marks: marks, 
      // (`to` stops just short of the hero's end, which bends towards the
      // next section out of the frame.)
      unfurl: map && cfg.mark ? { to: g.indexAt(heroCount - 1.5), bowl: g.indexAt(cfg.mark[0]), knot: g.indexAt(cfg.mark[1]),
        // Riccardo, and the stretch of band that crosses in front of him.
        portrait: cfg.portrait && { x: map.x(cfg.portrait[0]), y: map.y(cfg.portrait[1]), w: cfg.portrait[2] * map.s, h: cfg.portrait[3] * map.s,
          over: !!cfg.portraitOver, from: g.indexAt(cfg.portraitClip[0]), to: g.indexAt(cfg.portraitClip[1]) } } : null,
      colourAt: tone,
      heroEnd: autoEnd, exitEnd: exitEnd, pin: pin, wide: wide,
      speed: map ? cfg.speed * map.s / g.step : 0 // samples per second
    };
  }

  /* ---------- Background: the story's colours and the flow lines ---------- */

  // The page is one light surface from the hero to the final step (the dark
  // problem chapter is gone, 2026-12-02).
  function backdrop(J) {
    J.style.setProperty("--story", "linear-gradient(var(--page-cream), var(--page-cream))");
  }

  // The hero's signature (2026-12-09): on a desktop with a mouse, the flow
  // lines part around the pointer like water round a finger and settle back
  // behind it. Only the few lines near the pointer are rewritten each frame,
  // and nothing runs while the pointer is away or the page is scrolled past.
  var warp = (function () {
    var list = [], group = null, raf = 0, px = 0, py = 0, cx = 0, cy = 0, amp = 0, want = 0, on = false, R = 190, PUSH = 42;
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    function draw(item, bend) {
      var d = "", most = 0;
      for (var i = 0; i < item.pts.length; i++) {
        var q = item.pts[i], x = q[0], y = q[1];
        if (bend) {
          var dx = x - cx, dy = y - cy, dd = Math.hypot(dx, dy);
          if (dd < R && dd > .01) { var t = 1 - dd / R, e = t * t * (3 - 2 * t), m = e * PUSH * amp; x += dx / dd * m; y += dy / dd * m; if (e > most) most = e; }
        }
        d += (q[2] ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      item.el.setAttribute("d", d);
      // and the parted lines catch a little light
      item.el.style.opacity = bend ? Math.min(.6, item.o + most * amp * .32).toFixed(3) : "";
    }
    function frame() {
      raf = 0;
      if (!group) return;
      cx += (px - cx) * .16; cy += (py - cy) * .16;
      amp += (want - amp) * .1;
      var reach = R + PUSH;
      list.forEach(function (it) {
        var near = amp > .01 && cx > it.x0 - reach && cx < it.x1 + reach && cy > it.y0 - reach && cy < it.y1 + reach;
        if (near) { draw(it, true); it.bent = true; }
        else if (it.bent) { it.el.setAttribute("d", it.d); it.el.style.opacity = ""; it.bent = false; }
      });
      // Settled (still pointer, or gone and faded): stop until the next move.
      if (Math.abs(want - amp) > .01 || Math.abs(px - cx) > .5 || Math.abs(py - cy) > .5) raf = requestAnimationFrame(frame);
    }
    var last = null;
    function move(e) {
      if (!group || !fine.matches) return;
      last = { clientX: e.clientX, clientY: e.clientY };
      var m = group.getScreenCTM();
      if (!m) return;
      var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      // Only over the hero's own stretch of lines.
      var inside = list.length && p.y > list.y0 - 40 && p.y < list.y1 + 40;
      if (!on && inside) { cx = p.x; cy = p.y; }
      on = inside; px = p.x; py = p.y; want = inside ? 1 : 0;
      if (!raf) raf = requestAnimationFrame(frame);
    }
    if (!reduceMotion) {
      window.addEventListener("pointermove", move, { passive: true });
      // A still pointer over a scrolling page: the lines part where it now is.
      window.addEventListener("scroll", function () { if (last && on) move(last); }, { passive: true });
      document.addEventListener("pointerleave", function () { want = 0; if (!raf) raf = requestAnimationFrame(frame); });
    }
    return {
      reset: function (g) { list = []; list.y0 = 1e9; list.y1 = -1e9; group = reduceMotion ? null : g; amp = 0; },
      add: function (path, pts, d) {
        if (!group) return;
        var xs = pts.map(function (q) { return q[0]; }), ys = pts.map(function (q) { return q[1]; });
        var it = { el: path, pts: pts, d: d, o: +path.getAttribute("opacity") || .2, bent: false, x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) };
        list.push(it); list.y0 = Math.min(list.y0, it.y0); list.y1 = Math.min(Math.max(list.y1, it.y1), 1600);
      }
    };
  })();

  // Thin, regular lines after Paolo's original reference, running alongside
  // the hero ribbon like ripples.
  function flowLines(J, g, heroEnd, W) {
    var svg = J.querySelector(".journey__lines");
    if (!svg) return [];
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("width", W); svg.setAttribute("height", J.scrollHeight);
    // The ribbon's own box stands a little to the side of this one
    // (.journey__ribbon in the CSS): the lines go where the ribbon is.
    var box = J.querySelector(".journey__ribbon").getScreenCTM(), dx = box ? box.e - J.getBoundingClientRect().left : 0;
    svg.setAttribute("viewBox", (-dx).toFixed(1) + " 0 " + W + " " + J.scrollHeight);
    var hero = el("g", { "class": "lines lines--hero" }, svg);
    warp.reset(hero);
    var wide = wideScreen(), gap = wide ? 15 : 10, n = wide ? 5 : 3, chunk = 45, marks = [];
    // Drawn in short pieces that fade in as the ribbon reaches them.
    for (var c0 = 0; c0 < heroEnd; c0 += chunk) {
      var piece = el("g", { "class": "lines__seg" }, hero);
      marks.push({ k: c0, el: piece });
      [-1, 1].forEach(function (side) {
        for (var i = 0; i < n; i++) {
          var d = "", prev = null, open = false, pts = [];
          for (var k = c0; k <= Math.min(heroEnd, c0 + chunk); k += 3) {
            var f = g.frames[k], off = side * (f.w / 2 + 20 + i * gap);
            var x = f.x + f.nx * off, y = f.y + f.ny * off;
            // Break the line where it would fold back on itself on the inside of a bend.
            var ok = !prev || ((x - prev[0]) * (f.x - prev[2]) + (y - prev[1]) * (f.y - prev[3])) > 0;
            d += (open && ok ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
            pts.push([x, y, open && ok]);
            open = ok; prev = [x, y, f.x, f.y];
          }
          var line = el("path", { d: d, opacity: (.2 - i * .035).toFixed(3) }, piece);
          if (wide) warp.add(line, pts, d);
        }
      });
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

  // The hero stretch is there whole (`show`: a repeat visit, a return from
  // another page), or the opening's logo becomes it (`hold`, `land`), or it
  // draws itself at a slow constant speed once the hero is on screen (`play`:
  // a first visit where the opening could not reach it). After that the
  // scroll drives the tip (and rewinds it, down to the end of the hero
  // stretch). The page is never held still for any of it (Paolo, 2026-12-23).
  function initRibbon(J, getHero) {
    var state = null, current = 0, heroStart = null, heroDone = reduceMotion, lastTick = 0;
    if (reduceMotion) J.classList.add("is-drawn");
    var holding = false, landing = null, STEP = 60;
    var heroClock = 0, lastNow = 0;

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
      // (offsetHeight, not scrollHeight: the ribbon's own SVG keeps the old
      // scroll height, so a shorter layout would go unnoticed and the
      // ribbon would meet the stages' edges lower than they are.)
      return [J.clientWidth,J.offsetHeight-opened(J),stage&&stage.clientWidth,stage&&stage.clientHeight,
        intro&&intro.offsetHeight].join(":");
    }
    var builtStamp = "";
    function rebuild() {
      // Font-ready and window-load often resolve after the ribbon has started
      // but without any geometry changing. Do not tear down and recreate its
      // SVG in that case.
      if (state && geometryStamp() === builtStamp) return;
      // Rebuilt marks take their state at once instead of popping in again.
      if (state) still();
      var previous=state;
      state = build(J, getHero());
      if (landing) cascade();
      builtStamp = geometryStamp();
      // A genuine reflow keeps the same place within the opening drawing,
      // even if the new geometry has a different number of sampled points.
      if (!heroDone && previous && previous.heroEnd && state.speed) {
        current = Math.min(state.heroEnd,current/previous.heroEnd*state.heroEnd);
        heroClock = current/state.speed*1000;
      } else if (heroDone && previous && Math.abs(current - previous.heroEnd) < 1) current = state.heroEnd;
      measure();
      if (reduceMotion) current = state.g.count;
      apply(current);
      kick();
    }
    // What is on the ribbon changes without its transitions for two frames.
    function still() {
      J.classList.add("is-rebuilding");
      requestAnimationFrame(function () { requestAnimationFrame(function () { J.classList.remove("is-rebuilding"); }); });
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
      return tipForY(state.prefix, window.innerHeight * f - (at.top - window.scrollY) - pinAt() * state.pin.shift);
    }
    function apply(tip) {
      state.paint.reveal(tip);
      state.marks.forEach(function (m) {
        // (Just landed from the opening: what sits on the ribbon comes in
        // along it, though the ribbon itself is already whole.)
        var on = landing && m.at !== undefined ? landing.t >= m.at : tip >= m.k;
        if (on !== m.el.classList.contains("is-in")) {
          m.el.classList.toggle("is-in", on);
          var c = on && m.station && m.el.querySelector(".count");
          if (c) countUp(c);
        }
      });
    }
    // After the opening the icons come in one by one, STEP apart, in the order
    // the ribbon meets them. A divider comes with the icon after it. The flow
    // lines are all there
    // at once and fade in as one layer (css): piece by piece they repainted
    // the whole drawing at every frame and the cascade stuttered.
    function cascade() {
      var seq = state.marks.filter(function (k) { return k.seg && k.k <= state.heroEnd; }).sort(function (a, b) { return a.k - b.k; });
      seq.forEach(function (s, i) { s.at = i * STEP; });
      var span = seq.length * STEP;
      state.marks.forEach(function (k) {
        if (k.seg || k.station || k.k > state.heroEnd) return;
        var next = seq.filter(function (s) { return s.k >= k.k; })[0];
        k.at = k.divider && next ? next.at : k.divider ? span : -1;
      });
      landing.end = span;
    }
    function frame(now) {
      if (!state || holding) return;
      if (landing) {
        if (!landing.t0) landing.t0 = now;
        landing.t = now - landing.t0;
        if (landing.t > landing.end) landing = null;
      }
      var target;
      if (!heroDone) {
        if (heroStart === null) return;
        heroClock += Math.max(0, Math.min(100, now - (lastNow || now)));
        lastNow = now;
        var t = heroClock / 1000 * state.speed;
        // Scrolled on past the hero before it has finished: it finishes out
        // of sight at once, so the rest of the ribbon is not held back.
        if (window.scrollY - at.top > state.g.frames[state.heroEnd].y) t = state.heroEnd;
        if (t >= state.heroEnd) { heroDone = true; t = state.heroEnd; J.classList.add("is-drawn"); }
        current = t;
      } else {
        var k = pinAt(), pinning = state.pin.len && k < 1;
        target = reduceMotion ? state.g.count
          : pinning ? state.heroEnd + k * (state.exitEnd - state.heroEnd)
          : Math.max(state.exitEnd, scrollTip());
        // Ease towards the scroll position so the ribbon glides rather than
        // jumps (the same feel at 60 or 120 Hz).
        var dt = lastTick ? Math.min(64, now - lastTick) : 16.7;
        current += (target - current) * (1 - Math.pow(1 - (pinning ? .3 : .16), dt / 16.7));
        if (Math.abs(target - current) < .5) current = target;
      }
      lastTick = now;
      apply(current);
      if (!heroDone || landing || current !== target) ticker.request(frame);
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
      var lastH = J.offsetHeight - opened(J);
      new ResizeObserver(function () {
        var h = J.offsetHeight - opened(J);
        if (Math.abs(h - lastH) < 2) return;
        lastH = h; clearTimeout(timer); timer = setTimeout(rebuild, 120);
      }).observe(J);
    }

    return {
      // Start the hero stretch (called when the hero comes into view).
      play: function () {
        if (heroStart !== null || heroDone) return;
        heroStart = performance.now();
        kick();
      },
      // The hero stretch, whole and still, from the first frame.
      show: function () {
        if (heroStart !== null || heroDone) return;
        heroDone = true; J.classList.add("is-drawn");
        if (!state) return;
        still(); current = state.heroEnd;
        apply(current); kick();
      },
      // The opening's way in (js/06-motion.js): the logo itself becomes the
      // hero's ribbon, so the ribbon does not draw itself. `path` is the hero's stretch on the screen right now
      // (null when it is out of view); `hold` keeps this ribbon back while
      // the logo unfurls over it, `land` puts it there, whole.
      path: function () {
        var u = state && state.unfurl;
        if (!u || heroDone) return null;
        var m = J.querySelector(".journey__ribbon").getScreenCTM(), seen = 0, pts = [];
        if (!m) return null;
        // (Every other sample is plenty to draw from.)
        for (var k = 0; k <= u.to; k += 2) {
          var f = state.g.frames[k], x = m.a * f.x + m.e, y = m.d * f.y + m.f;
          if (x > 0 && x < window.innerWidth && y > 0 && y < window.innerHeight) seen++;
          pts.push([x, y, f.w * m.a, state.colourAt(k)]);
        }
        var p = u.portrait;
        return { pts: pts, bowl: u.bowl / 2, knot: u.knot / 2, seen: seen / pts.length,
          portrait: p && { x: m.a * p.x + m.e, y: m.d * p.y + m.f, w: p.w * m.a, h: p.h * m.a, over: p.over, from: p.from / 2, to: p.to / 2 } };
      },
      hold: function () {
        if (heroDone || heroStart !== null) return;
        holding = true; heroStart = performance.now();
      },
      land: function () {
        if (!holding) return;
        holding = false; heroDone = true; landing = { t0: 0, t: -1 };
        cascade();
        current = state.heroEnd; J.classList.add("is-drawn");
        apply(current); kick();
      }
    };
  }

  // Elements that rise in once they come on screen (credentials, the large review).
  function initRise() {
    var nodes = [].slice.call(document.querySelectorAll(".rise, [data-banner]"));
    if (!("IntersectionObserver" in window) || reduceMotion) { nodes.forEach(function (n) { n.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: .35 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------- The three benefits below wide screens ---------- */

  // On wide screens they are stops on the hero's own ribbon (see build).
  // Below that the hero's ribbon has already left the page, so a short one of
  // theirs comes in from the left edge, runs through the three rings (down on
  // phones, across on tablets) and leaves on the right, drawn by the scroll.
  function initStops() {
    var svg = document.querySelector(".stops"), list = document.querySelector(".cards--hero");
    if (!svg || !list) return;
    var stage = svg.parentNode, path = svg.querySelector("path"), fill = svg.querySelector("linearGradient");
    var stops = [].slice.call(list.querySelectorAll(".stop")), marks = null, top = 0, raf = 0;
    function lay() {
      marks = null;
      if (getComputedStyle(svg).display === "none") return;
      var o = stage.getBoundingClientRect(), W = document.documentElement.clientWidth;
      top = o.top + window.scrollY;
      var c = stops.map(function (n) { var r = rel(n, o); return [r.cx + o.left, r.cy]; });
      var across = c[2][1] - c[0][1] < 20, y = c[0][1], x = c[0][0], end = c[2][1], k;
      // Knots with their tangents: x, y, tx, ty.
      if (across) {
        var t = (c[1][0] - x) * .4;
        k = [[-60, y - 34, 40, 0], [x, y, 60, 20], [c[1][0], y, t, -26], [c[2][0], y, t, 26], [W + 60, y + 4, 70, -20]];
      } else {
        k = [[-40, y - 58, 34, 0], [x, y, 0, 30], [x, c[1][1], 12, 40], [x, end, -10, 48], [x + 130, end + 134, 74, 2], [W + 50, end + 104, 50, -10]];
      }
      var d = "M" + k[0][0] + " " + k[0][1], len = [0], total = 0;
      for (var i = 1; i < k.length; i++) {
        var a = k[i - 1], b = k[i], x1 = a[0] + a[2], y1 = a[1] + a[3], x2 = b[0] - b[2], y2 = b[1] - b[3], px = a[0], py = a[1];
        d += "C" + [x1, y1, x2, y2, b[0], b[1]].map(function (v) { return v.toFixed(1); }).join(" ");
        for (var s = 1; s <= 24; s++) {
          var u = s / 24, v = 1 - u;
          var qx = v * v * v * a[0] + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * b[0];
          var qy = v * v * v * a[1] + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * b[1];
          total += Math.hypot(qx - px, qy - py); px = qx; py = qy;
        }
        len.push(total);
      }
      svg.style.left = -o.left + "px"; svg.setAttribute("width", W); svg.setAttribute("height", Math.ceil(o.height));
      path.setAttribute("d", d);
      fill.setAttribute("y1", (y - 60).toFixed(0)); fill.setAttribute("y2", (end + 90).toFixed(0));
      if (across) { fill.setAttribute("x2", W); fill.setAttribute("y2", (y - 60).toFixed(0)); } else fill.setAttribute("x2", 0);
      // Where the page's reading line has to be for the tip to reach each knot.
      marks = len.map(function (l, i) {
        var f = l / total;
        return { f: f, y: across ? y - 60 + 300 * f : i === 0 ? k[0][1] : i <= 3 ? c[i - 1][1] : end + 60 + (i - 3) * 60 };
      });
      draw();
    }
    function draw() {
      raf = 0;
      if (!marks) return;
      var y = window.scrollY + window.innerHeight * .72 - top, f = 1;
      if (!reduceMotion) {
        if (y <= marks[0].y) f = 0;
        else for (var i = 1; i < marks.length; i++) if (y < marks[i].y) {
          f = marks[i - 1].f + (marks[i].f - marks[i - 1].f) * (y - marks[i - 1].y) / (marks[i].y - marks[i - 1].y);
          break;
        }
      }
      path.style.strokeDashoffset = (1 - f).toFixed(4);
      stops.forEach(function (n, i) { n.classList.toggle("is-in", f >= marks[i + 1].f - .012); });
    }
    onPageResize(lay);
    lay();
    window.addEventListener("scroll", function () { if (marks && !raf) raf = requestAnimationFrame(draw); }, { passive: true });
  }

  /* ---------- Testimonial videos ---------- */

  // Three portraits riding a stretch of ribbon (Paolo's choice, 2026-12-24;
  // a turning cube before). `pos` says which one is in the middle and may lie
  // between two while they move: each card's place, size and shade follow from
  // its distance to it, along the ribbon's slope. The arrows, a click on a side
  // card, or a drag (finger or mouse) move them, never by themselves. Only the
  // middle one plays and can be reached with the keyboard (data-visible, which
  // initGallery honours).
  function initReel() {
    var reel = document.querySelector("[data-reel]");
    if (!reel) return;
    var stage = reel.querySelector(".reel__stage"), path = reel.querySelector(".reel__band path");
    var faces = [].slice.call(reel.querySelectorAll(".reel__face")), n = faces.length;
    var now = reel.querySelector("[data-reel-now]");
    var pos = 0, goal = 0, raf = 0, last = 0, front = -1, m = null, drag = null;
    function mod(k) { return ((k % n) + n) % n; }
    function lay() {
      var W = stage.clientWidth, cw = faces[0].offsetWidth, ch = faces[0].offsetHeight, phone = window.matchMedia("(max-width: 759.98px)").matches;
      if (!W || !cw || m && m.W === W && m.cw === cw) return;
      var side = phone ? .69 : .667;
      m = { W: W, cw: cw, ch: ch, side: side, dx: phone ? W / 2 + cw * side / 2 - 46 : Math.min(W * .314, cw * 1.9) };
      // The band, from the middle card's centre: x in shares of the width, y
      // in shares of the card's height.
      var c = phone ? [[-.6, .26], [-.38, .26, -.32, .5, -.1, .54], [.24, -.02, .38, -.03], [.52, -.06, .6, -.05]]
        : [[-.54, .13], [-.417, .13, -.361, .336, -.208, .336], [-.014, .438, .097, .2], [.278, -.19, .361, -.14], [.486, .05, .56, -.02]];
      path.setAttribute("d", c.map(function (p, i) {
        return (i === 0 ? "M" : p.length > 4 ? "C" : "S") + p.map(function (v, j) { return (j % 2 ? ch * (.5 + v) : W * (.5 + v)).toFixed(1); }).join(" ");
      }).join(""));
      draw();
    }
    function draw() {
      faces.forEach(function (face, i) {
        var u = mod(i - pos + n / 2) - n / 2, a = Math.min(1, Math.abs(u)), s = (1 - Math.cos(Math.PI * a)) / 2;
        // Past its resting place a card goes on outwards and fades: there it
        // changes over to the other end.
        face.style.transform = "translate3d(" + (u * m.dx).toFixed(2) + "px," + (m.ch * (.012 * u * u - .077 * u)).toFixed(2) + "px,0) scale(" + (1 - (1 - m.side) * s).toFixed(4) + ")";
        face.style.opacity = Math.max(0, Math.min(1, (1.5 - Math.abs(u)) * 2.6)).toFixed(3);
        face.style.setProperty("--shade", s.toFixed(3));
      });
      var f = mod(Math.round(pos));
      if (f === front) return;
      front = f;
      faces.forEach(function (face, i) {
        var on = i === f, btn = face.querySelector(".vid");
        face.classList.toggle("is-front", on);
        btn.inert = !on;
        btn.dataset.visible = on ? "true" : "false";
        if (!on) btn.querySelector("video").pause();
      });
      if (now) now.textContent = ("0" + (f + 1)).slice(-2);
    }
    function tick(t) {
      raf = 0;
      var dt = Math.min(.05, (t - last) / 1000); last = t;
      pos += (goal - pos) * (1 - Math.exp(-dt * 6.5));
      if (Math.abs(goal - pos) < .0008) pos = goal;
      draw();
      if (pos !== goal) raf = requestAnimationFrame(tick);
    }
    function go(to) {
      goal = to;
      if (reduceMotion) { pos = goal; draw(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    reel.querySelector("[data-reel-next]").addEventListener("click", function () { go(Math.round(goal) + 1); });
    reel.querySelector("[data-reel-prev]").addEventListener("click", function () { go(Math.round(goal) - 1); });
    // (A side card's button is inert: the click lands on the card.)
    faces.forEach(function (face, i) {
      face.addEventListener("click", function () {
        var u = Math.round(mod(i - Math.round(goal) + 1) - 1);
        if (u) go(Math.round(goal) + u);
      });
    });
    // Drag: the cards follow the hand and settle on the nearest, one at a time.
    stage.addEventListener("dragstart", function (e) { e.preventDefault(); });
    stage.addEventListener("pointerdown", function (e) {
      if (e.button || !e.isPrimary) return;
      drag = { id: e.pointerId, x: e.clientX, from: pos, at: Math.round(goal), moved: false, v: 0, lx: e.clientX, lt: e.timeStamp };
    });
    stage.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 8) return;
        drag.moved = true; drag.x = e.clientX; drag.from = pos; dx = 0;
        cancelAnimationFrame(raf); raf = 0;
        stage.setPointerCapture(drag.id); reel.classList.add("is-dragging");
      }
      drag.v = .7 * drag.v + .3 * (e.clientX - drag.lx) / Math.max(1, e.timeStamp - drag.lt); drag.lx = e.clientX; drag.lt = e.timeStamp;
      pos = goal = Math.max(drag.at - 1, Math.min(drag.at + 1, drag.from - dx / m.dx));
      draw();
    });
    function drop(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.moved) return;
      reel.classList.remove("is-dragging");
      if (e.type === "pointerup") {
        // The click that ends a drag is not a choice.
        stage.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(function () { stage.removeEventListener("click", stop, true); }, 60);
      }
      go(Math.max(d.at - 1, Math.min(d.at + 1, Math.round(pos - d.v * 160 / m.dx))));
    }
    function stop(e) { e.stopPropagation(); e.preventDefault(); }
    stage.addEventListener("pointerup", drop);
    stage.addEventListener("pointercancel", drop);
    if (!("IntersectionObserver" in window) || reduceMotion) reel.classList.add("is-in");
    else new IntersectionObserver(function (entries, io) {
      if (entries[0].isIntersecting) { io.disconnect(); reel.classList.add("is-in"); }
    }, { threshold: .3 }).observe(stage);
    lay();
    onPageResize(lay);
  }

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
  // Two steps and the message they write. The site sends and keeps nothing:
  // the message opens in the person's own WhatsApp, and what they said of
  // their symptoms goes into it only if they add it themselves.
  function quizMessage(a) {
    var where = { "In studio a Siena": " Preferisco in studio a Siena.", "Online": " Preferisco online.", "Non lo so ancora": " Non so ancora se in studio o online." }[a.where] || "";
    var text = "Ciao Riccardo, sono " + a.name.trim() + ". Ho compilato il questionario sul sito e vorrei fissare la prima call." + where;
    if (!a.withAnswers) return text;
    var said = [];
    if (a.what.length) said.push("Cosa mi porta qui: " + a.what.join(", ").toLowerCase() + ".");
    if (a.time) said.push("Da quanto tempo: " + a.time.toLowerCase() + ".");
    return said.length ? text + "\n\n" + said.join("\n") : text;
  }
  function initQuiz() {
    var dlg = document.getElementById("questionario");
    if (!dlg || !dlg.showModal) return;
    var form = dlg.querySelector("form"), steps = [].slice.call(dlg.querySelectorAll(".quiz__step")), last = steps.length - 1;
    var back = dlg.querySelector("[data-back]"), next = dlg.querySelector("[data-next]"), wa = dlg.querySelector("#quiz-wa");
    var title = dlg.querySelector("#quiz-title"), bar = dlg.querySelector(".quiz__progress span"), err = dlg.querySelector(".quiz__error");
    var bubble = dlg.querySelector("#quiz-text"), add = dlg.querySelector("#q-add");
    var at = 0, sent = false;

    function show(i) {
      at = i;
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      title.textContent = steps[i].getAttribute("data-title");
      back.hidden = i === 0; next.hidden = i === last; wa.hidden = i !== last;
      bar.style.width = Math.min(1, (i + 1) / last) * 100 + "%";
      err.hidden = true;
      if (i === last) write();
      // (The title, so a screen reader says where we are and no phone opens
      // its keyboard over the questions.)
      title.focus({ preventScroll: true });
      form.scrollTop = 0;
    }
    function picked(name) { return [].map.call(form.querySelectorAll('[name="' + name + '"]:checked'), function (f) { return f.value; }); }
    function write() {
      var what = picked("Cosa"), time = picked("Tempo")[0];
      add.closest("label").hidden = !what.length && !time;
      var text = quizMessage({ name: form.elements.Nome.value, where: picked("Dove")[0], what: what, time: time, withAnswers: add.checked });
      bubble.textContent = text;
      wa.href = "https://wa.me/393513123512?text=" + encodeURIComponent(text);
    }
    function mark(f, bad) {
      f.classList.toggle("is-invalid", bad);
      if (bad) f.setAttribute("aria-invalid", "true"); else f.removeAttribute("aria-invalid");
    }
    function valid(step) {
      var wrong = [].filter.call(step.querySelectorAll("[required]"), function (f) {
        var bad = !f.checkValidity() || f.type !== "checkbox" && !f.value.trim();
        mark(f, bad);
        return bad;
      });
      if (wrong[0]) wrong[0].focus();
      return !wrong.length;
    }
    next.addEventListener("click", function () { if (valid(steps[at])) show(at + 1); else err.hidden = false; });
    back.addEventListener("click", function () { show(at - 1); });
    add.addEventListener("change", write);
    wa.addEventListener("click", function () { sent = true; });
    form.addEventListener("input", function (e) { err.hidden = true; mark(e.target, false); });
    // (Enter in the name goes on, as the button does.)
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    form.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "q-nome") { e.preventDefault(); next.click(); } });
    dlg.querySelector("[data-close]").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

    document.querySelectorAll("[data-open-quiz]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        // Closed halfway it is found as it was left; once sent, it starts again.
        if (sent) { sent = false; form.reset(); at = 0; }
        dlg.showModal();
        show(at);
      });
    });
  }

  /* ---------- Boot ---------- */

  function init() {
    if (document.querySelector(".pg")) return;
    document.documentElement.classList.add("has-ribbon");
    var heroes = [].slice.call(document.querySelectorAll("svg[data-ribbon]"));
    function visibleHero() {
      for (var i = 0; i < heroes.length; i++) if (heroes[i].getBoundingClientRect().width) return heroes[i];
      return null;
    }
    // The opening plays once per visit. Without it (a repeat visit, a return
    // from another page, reduced motion) the hero is simply there, finished:
    // ribbon, icons, copy and numbers, with nothing to wait for (Paolo,
    // 2026-12-23).
    var finished = !document.documentElement.classList.contains("is-opening");
    var journey = document.getElementById("journey");
    if (journey) {
      var ribbon = initRibbon(journey, visibleHero);
      window.heroRibbon = ribbon;
      var stage = document.querySelector(".stage");
      // After the opening, when there is one (site plan, step 3).
      var play = function () { if (window.rlOpening) window.rlOpening.then(function () { ribbon.play(); }); else ribbon.play(); };
      if (finished) ribbon.show();
      else if (!("IntersectionObserver" in window) || !stage) play();
      else {
        // (Tablets: the photo, which waits for the band to go by.)
        var watched = [stage.querySelector(".hero__portrait-mobile"), visibleHero()].filter(function (n) { return n && n.getBoundingClientRect().width; })[0] || stage, started = false;
        var start = function () {
          if (started) return; started = true;
          io.disconnect(); window.removeEventListener("scroll", past); play();
        };
        var io = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) start();
        }, { threshold: .15 });
        // A jump past the hero (a menu link, a restored scroll position)
        // never shows it: start it anyway, so it finishes out of sight and
        // the rest of the ribbon is drawn.
        var past = function () { if (watched.getBoundingClientRect().bottom < 0) start(); };
        window.addEventListener("scroll", past, { passive: true });
        io.observe(watched);
        past();
      }
    }
    // His numbers, beside the credentials, count up as they come on screen.
    // (Until then they hold their real values, for whoever does not see them.)
    var tally = document.querySelector(".tally");
    if (tally && !reduceMotion && "IntersectionObserver" in window) {
      tally.classList.add("is-waiting");
      new IntersectionObserver(function (entries, io) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        tally.querySelectorAll(".count").forEach(function (c) {
          c.style.minWidth = c.offsetWidth + "px"; // the labels keep still
          countUp(c);
        });
        tally.classList.remove("is-waiting");
      }, { threshold: .6 }).observe(tally);
    }
    if (finished) document.documentElement.classList.add("is-finished");
    // One primary "Parliamone" in view: the header's fills in only once the
    // hero's own button has left the screen.
    var heroCta = document.querySelector(".hero__cta"), siteHeader = document.querySelector(".site-header");
    if (heroCta && siteHeader) {
      if (!("IntersectionObserver" in window)) siteHeader.classList.add("is-loud");
      else new IntersectionObserver(function (entries) {
        siteHeader.classList.toggle("is-loud", !entries[entries.length - 1].isIntersecting);
      }).observe(heroCta);
    }
    var drawn =[].slice.call(document.querySelectorAll(".proof__lines"));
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
    initRise();
    initStops();
    initReel();
    initGallery();
    initQuiz();

    var header = document.querySelector(".site-header");
    var scrolled = null;
    function onScroll() { var on = window.scrollY > 8; if (on !== scrolled) { scrolled = on; header.classList.toggle("is-scrolled", on); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    var ready = function () { requestAnimationFrame(function () { document.body.classList.add("is-ready"); }); };
    if (window.rlOpening) window.rlOpening.then(ready); else ready();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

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
      // 25 Dec: ovaio policistico first; the gut's four stood here before).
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

  // After the hero the ribbon leaves the scene under "Dal sintomo a un nuovo
  // equilibrio" and travels out of frame past the social proof and the
  // problem. It comes back in the solution section, relaxed, guides the
  // steps and ends calm and straight at the final button. Points are
  // [x, y, width, face].
  // A straight run out of frame, in even steps: one long step followed by a
  // short one makes the spline overshoot well past its end, and the ribbon
  // would come back in only once the reading line had passed that dip.
  // A lane that wanders (site plan, ribbon pass, 2026-12-02; after two26's
  // line): two waves of different lengths make gentle curves with an uneven
  // rhythm, still where the band must meet something exactly (`hold`: the
  // knot's edges, the ends), and a small loop where one section hands over
  // to the next (`loops`, the loop to the left of the lane; its extra length
  // is also what makes the drawing hesitate, then rush on).
  function meander(pts, x, y0, y1, w, amp, o) {
    o = o || {};
    var holds = (o.hold || []).concat([y0, y1]), loops = (o.loops || []).slice().sort(function (a, b) { return a - b; });
    var r = o.r || Math.max(w * .9, 30), seed = o.seed || 0;
    function env(y) {
      var e = 1;
      holds.forEach(function (h) { var t = Math.min(1, Math.abs(y - h) / 240); e = Math.min(e, t * t * (3 - 2 * t)); });
      return e;
    }
    function xAt(y) {
      var t = y - y0;
      return x + amp * env(y) * (.68 * Math.sin(t / 290 + 1.3 + seed) + .32 * Math.sin(t / 113 + .4 + seed * 2));
    }
    for (var y = y0 + 110; y < y1 - 40; y += 110) {
      if (loops.length && y >= loops[0] - 2 * r) {
        var ly = loops.shift(), lx = xAt(ly);
        pts.push([lx, ly - 2 * r, w, 1]);
        for (var a = 0; a <= 12; a++) {
          var th = a / 12 * Math.PI * 2;
          pts.push([lx - r + r * Math.cos(th), ly + r * Math.sin(th), w, 1]);
        }
        pts.push([lx, ly + 2 * r, w, 1]);
        y = ly + 2 * r;
        continue;
      }
      pts.push([xAt(y), y, w, 1]);
    }
    pts.push([x, y1, w, 1]);
    return pts;
  }

  function offRun(x, y0, y1, w) {
    var pts = [], n = Math.max(1, Math.round((y1 - y0) / 500));
    for (var i = 0; i <= n; i++) pts.push([x, y0 + (y1 - y0) * i / n, w]);
    return pts;
  }
  // From node to node with a twirl halfway (the compact method, after
  // two26's services list): a small loop tangent to the way between them,
  // on alternating sides. `nodes` are [x, y]; the first is where it starts.
  // `back`: the loop sits that far before the next node instead of halfway
  // (phones: in the gap above the next step, clear of the words).
  function twirlRun(pts, nodes, w, r, firstSide, oneSide, back) {
    var side = firstSide || 1;
    for (var i = 1; i < nodes.length; i++) {
      var a = nodes[i - 1], b = nodes[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      var d = [dx / len, dy / len], n = [-d[1] * side, d[0] * side], m = back ? [b[0] - d[0] * back, b[1] - d[1] * back] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (len > 4.6 * r) {
        pts.push([m[0] - d[0] * 2.2 * r, m[1] - d[1] * 2.2 * r, w, 1]);
        for (var k = 0; k <= 14; k++) {
          var th = k / 14 * Math.PI * 2;
          pts.push([m[0] + d[0] * r * Math.sin(th) + n[0] * r * (1 - Math.cos(th)), m[1] + d[1] * r * Math.sin(th) + n[1] * r * (1 - Math.cos(th)), w, 1]);
        }
        pts.push([m[0] + d[0] * 2.2 * r, m[1] + d[1] * 2.2 * r, w, 1]);
      }
      pts.push([b[0], b[1], w, 1]);
      if (!oneSide) side = -side;
    }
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

  function wideRoute(J, W, w, from, plans) {
    var q = function (sel) { return rel(J.querySelector(sel), J.o); };
    var sol = q("#metodo"), intro = q(".solution__intro");
    var hasProc = !!J.querySelector(".process"), proc = hasProc ? q(".process") : null, head = hasProc ? q(".process__head") : null;
    var startEl = J.querySelector("#come-iniziare.start"), start = startEl ? rel(startEl, J.o) : null;
    var cases = q("#casi"), fin = q("#parliamone"), btn = q("[data-anchor=end]");
    var calm = w * .85, off = W + w * 3, lap = laptopAt(J);
    var nums = [].map.call(J.querySelectorAll(".pstep__node"), function (n) { return rel(n, J.o); });
    // Stages above the solution (the stories, since 2026-12-05) are passed on
    // the lane down from the proof; those below it (the method) after it.
    var early = plans.filter(function (pl) { return pl.top < sol.top; }), late = plans.filter(function (pl) { return pl.top >= sol.top; });
    var p0 = late[0], entry = p0 ? p0.entry : W * .96;
    var endY = p0 ? p0.top - 72 : sol.bottom - 72;
    var startY = lap ? lap.scr.top - 260 : sol.top - 360;
    // The lane (site plan, step 2, 2026-12-02): after the hero the ribbon
    // comes back in from the right before the proof and runs down a slim
    // lane by the right edge (behind the cards), through «Ti riconosci?»
    // (whose held screen covers it and draws the knot with the same lane:
    // js/05-ache.js) and on into the solution, so it never leaves you.
    // The cut (Paolo, 2026-12-05): after the hero's cards the ribbon leaves
    // the screen and stays away past the reviews. It comes back in from the
    // right behind «Ti riconosci?», whose ground covers it (the ribbon that
    // turns into that ground is the chapter's own: js/05-ache.js). The knot lets go of it exactly where the before/after
    // gallery takes it (the lane is the gallery's entry), and out of the
    // gallery it carries on beside the solution.
    var acheEl = J.querySelector("#problema"), lane = null, pts, from2 = null;
    if (!lap && acheEl) {
      var ar = rel(acheEl, J.o), L = Math.round(W * .93), wl = 44, e0 = early[0];
      var knotIn = !!e0 && Math.abs(e0.top - ar.bottom) < 60;
      if (knotIn) { L = Math.round(e0.entry); wl = Math.round(e0.seamW || wl); e0.fromLane = true; }
      lane = { x: L, w: wl };
      if (knotIn) {
        // (Paolo, 2026-12-05: no ribbon beside the words.)
        // Out of sight on the right past the reviews and into «Ti riconosci?»,
        // whose held screen draws its own ribbon (in from the left, out to
        // the right); behind that screen it crosses over (zero width) and
        // comes down out of sight on the left, where the gallery takes it:
        // in from the left edge, under the opening note, to the first photo.
        var offL = -Math.round((e0.seamW || w) * 3), cy = ar.top + 500, sw = e0.seamW || w;
        pts = offRun(off, from.y + 160, cy, w).map(function (p) { return p.concat(1); });
        pts.push([off, cy + 60, 0, 1], [off, cy + 120, 0, 1], [offL, cy + 180, 0, 1], [offL, cy + 240, 0, 1], [offL, cy + 400, sw, 1]);
        offRun(offL, cy + 900, e0.top - 400, sw).forEach(function (p) { if (p[1] > cy + 500) pts.push(p.concat(1)); });
        e0.entry = offL; e0.fromLeft = true; e0.fromLane = false; lane.x = offL;
        var ey = seamRun(pts, early, w);
        from2 = { x: pts[pts.length - 1][0], y: ey, w: w };
      } else {
        // (Nothing beside the reviews: it comes back in behind the chapter.)
        var y1 = Math.max(from.y + 260, ar.top + 40);
        pts = offRun(off, from.y + 160, y1, w).map(function (p) { return p.concat(1); });
        pts.push([W + wl * 2, y1 + 100, wl, 1], [L, y1 + 300, wl, 1]);
        meander(pts, L, y1 + 300, startY, wl, W * .03, { hold: [ar.top, ar.bottom], seed: 1.1 });
      }
    } else {
      pts = offRun(off, from.y + 160, startY, w).map(function (p) { return p.concat(1); });
      pts.push([off, startY + 100, 0, 1]);
    }
    J.lane = lane;
    // (Paolo, 2026-12-05) The page ribbon ends with the gallery: its own
    // band leaves through the right edge and «La soluzione» lifts over it
    // on a panel of its own, with no ribbon.
    if (from2) return pts;
    function onward(p, width) { if (p[1] > pts[pts.length - 1][1] + 60) pts.push([p[0], p[1], width, 1]); }
    if (late.length) {
      pts.push([p0.entry, p0.top - 36, w, 1]);
      seamRun(pts, late, w);
    } else if (!hasProc && start) {
      // «Come iniziare» draws its own ribbon (js/05-ache.js, after the
      // reference): the page ribbon slips out through the right edge above
      // it and comes back in from the right below it.
      var sx = pts[pts.length - 1][0];
      onward([sx, start.top - 280], w);
      pts.push([W + w * 3, start.top + 60, w, 1]);
      // (2026-12-05) The page ribbon ends here: below the four steps the
      // page goes on without it.
      return pts;
    } else {
      // The compact method (2026-12-05): down beside the heading, then
      // through the zigzag of steps with a twirl between each, and out to
      // the right past the closing lines.
      var last = nums[nums.length - 1], end = q(".process__end"), tw = Math.max(26, Math.round(w * .36));
      pts.push([entry, head.top, w, 1], [entry, head.bottom, (w + tw) / 2, 1]);
      twirlRun(pts, [[entry, head.bottom]].concat(nums.map(function (nu) { return [nu.cx, nu.cy]; })), tw, Math.max(52, tw * 1.8), -1);
      pts.push([last.cx + W * .06, last.cy + 150, tw, 1], [W * .93, Math.max(last.cy + 300, end.top + 60), (tw + calm) / 2, 1], [W * .95, proc.bottom, calm, 1]);
    }
    // From the method down to the final step: a wandering lane, with a
    // loop where the questions begin.
    var faqEl = J.querySelector("#domande"), fy0 = Math.max(pts[pts.length - 1][1] + 160, proc.bottom);
    if (fy0 < fin.top - 300) {
      pts.push([W * .95, fy0, calm, 1]);
      meander(pts, W * .95, fy0, fin.top + 20, calm, W * .026, { loops: faqEl ? [rel(faqEl, J.o).top - 40] : [], r: Math.max(calm * .95, 56), seed: 1.7 });
    } else {
      onward([W * .95, fin.top + 20], calm);
    }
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
    var sol = q("#metodo"), intro = q(".solution__intro");
    var early = plans.filter(function (pl) { return pl.top < sol.top; }), late = plans.filter(function (pl) { return pl.top >= sol.top; });
    var btn = q("[data-anchor=end]"), lap = laptopAt(J), p0 = late[0];
    var startY = lap ? lap.scr.top - 260 : sol.top - 360;
    var entry = p0 ? p0.entry : W - 26, endY = p0 ? p0.top - 72 : sol.bottom - 72;
    // The lane (site plan, step 2): out of the hero on the left, the ribbon
    // crosses over out of sight (zero width) just above the proof and comes
    // back in from the right, then runs down its right-hand lane, the one it
    // keeps through the solution, so it never leaves you.
    // The cut (2026-12-05): out of the hero on the left, the ribbon stays out
    // of sight past the reviews, crosses over (zero width) behind «Ti
    // riconosci?» and comes back in from the right, down its lane into the knot, which
    // lets go of it at the gallery's entry.
    var acheEl = J.querySelector("#problema"), handover = null, pts, from2 = null;
    // (Phones: the hero's ribbon leaves through the right edge. It crosses
    // over out of sight, at zero width, to the left, where the route goes on.)
    var lead = start.x - start.w / 2 > W
      ? [[start.x + 40, start.y + 80, 0], [off, start.y + 160, 0], [off, start.y + 220, w]]
      : [[20, start.y + 90, w]];
    if (!lap && acheEl) {
      var ar = rel(acheEl, J.o), e0 = early[0], knotIn = !!e0 && Math.abs(e0.top - ar.bottom) < 60;
      var y1 = Math.max(start.y + 300, ar.top + 40);
      var L = knotIn ? e0.entry : entry, slim = knotIn ? Math.round(e0.seamW || w * .7) : Math.round(w * .7);
      if (knotIn) {
        // (2026-12-05: out of sight on the left all the way down to the
        // gallery, which brings it in from the left edge.)
        pts = lead.concat(offRun(off, start.y + 260, e0.top - 300, w));
        e0.entry = off; e0.fromLeft = true; e0.fromLane = false;
        var ey = seamRun(pts, early, w);
        from2 = { x: pts[pts.length - 1][0], y: ey };
        handover = { x: off, w: slim };
      } else {
        pts = lead.concat(offRun(off, start.y + 260, y1, w));
        pts.push([off, y1 + 20, 0], [W + w * 2, y1 + 40, 0], [W + w, y1 + 100, slim], [L, y1 + 220, slim]);
        meander(pts, L, y1 + 300, startY, slim, 7, { hold: [ar.top, ar.bottom], seed: .9 });
        handover = { x: L, w: slim };
      }
    } else {
      pts = lead.concat(offRun(off, start.y + 260, startY, w));
      pts.push([off, startY + 100, 0]);
      if (!lap) pts.push([W + w * 2, startY + 140, 0]);
    }
    J.lane = handover;
    // (2026-12-05) The page ribbon ends with the gallery, as on wide screens.
    if (from2) return pts.map(function (p) { return [p[0], p[1], p[2], 1]; });
    if (late.length) {
      pts.push([p0.entry, p0.top - 36, w]);
      var y = seamRun(pts, late, w), last = late[late.length - 1];
      if (Math.abs(last.exit - lane) > 1) {
        pts.push([(last.exit + lane) / 2, y + .14 * last.V, w], [lane, y + .26 * last.V, w]);
        y += .26 * last.V;
      }
      laneRun(pts, lane, y + 200, btn.cy - 160, w, []);
    } else if (!J.querySelector(".process") && J.querySelector("#come-iniziare.start")) {
      // «Come iniziare» draws its own ribbon: out through the right edge
      // above it, back in from the right below it.
      var st = q("#come-iniziare"), ly = pts[pts.length - 1][1];
      if (st.top - 200 > ly + 60) pts.push([lane, st.top - 200, w]);
      pts.push([W + w * 3, st.top + 60, w]);
      // (2026-12-05) The page ribbon ends here, as on wide screens.
      return pts.map(function (p) { return [p[0], p[1], p[2], 1]; });
    } else {
      // The compact method: the nodes stand in the lane, a small twirl
      // between each, the words to their left.
      var proc = q(".process"), head = q(".process__head"), end = q(".process__end");
      var nums = [].map.call(J.querySelectorAll(".pstep__node"), function(n) { return rel(n,J.o); });
      // (A thinner band here, every twirl on the left: the right is the edge.)
      var tw = Math.max(18, Math.round(w * .62));
      pts.push([entry, head.top, w], [entry, head.bottom + 12, tw]);
      twirlRun(pts, [[entry, head.bottom + 12]].concat(nums.map(function (n) { return [n.cx, n.cy]; })), tw, Math.max(32, tw * 1.3), 1, true, 84);
      pts.push([nums[3].cx, end.bottom + 40, tw], [lane, Math.max(end.bottom + 120, proc.bottom + 20), w]);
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
    var proof = { from: 0, len: 0, shift: 0 }, bn = J.querySelector(".creds"), rv = J.querySelector(".reviews") || J.querySelector(".praise__all, .praise"), pr = J.querySelector("#problema");
    if (pin.len && bn && rv && pr) {
      var top = bn.getBoundingClientRect().top + window.scrollY, bottom = rv.getBoundingClientRect().bottom + window.scrollY;
      // Starts once the credentials are up in the screen, ends as the ribbon
      // turns under the reviews (js/05-ache.js), which then moves with the page.
      var f2 = bottom - vh * .72;
      var from2 = Math.max(pin.from + pin.len, top - vh * .4), dist2 = f2 - from2;
      if (dist2 > 0) { var len2 = dist2 / .82; proof = { from: Math.round(from2), len: Math.round(len2), shift: Math.round(len2 - dist2) }; }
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
    var hide = [], releases = [], covers = [], tone = null, chainTop = 0;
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
    }
    var p = paint(svg, g, { tone: tone });
    backdrop(J);
    // Hand the lane and its colours where «Ti riconosci?» begins and ends
    // to the knot (js/05-ache.js), which draws the ribbon on that stretch.
    var acheEl = J.querySelector("#problema.is-live");
    if (J.lane && acheEl) {
      var ar = rel(acheEl, J.o), colourAt = function (k) { k = Math.min(k, g.count - 1); return tone ? rgb(tone(k), 1) : mix(k / (g.count - 1), 1); };
      window.ribbonLane = { x: J.lane.x, w: J.lane.w,
        top: colourAt(tipForY(prefix, ar.top - pin.shift)), bottom: colourAt(tipForY(prefix, ar.bottom - pin.shift)) };
    } else window.ribbonLane = null;
    document.dispatchEvent(new CustomEvent("ribbon:lane", { detail: window.ribbonLane }));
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
      // (`to` stops just short of the hero's end, which bends towards the
      // next section out of the frame.)
      unfurl: map && cfg.mark ? { to: g.indexAt(heroCount - 1.5), bowl: g.indexAt(cfg.mark[0]), knot: g.indexAt(cfg.mark[1]),
        // Riccardo, and the stretch of band that crosses in front of him.
        portrait: cfg.portrait && { x: map.x(cfg.portrait[0]), y: map.y(cfg.portrait[1]), w: cfg.portrait[2] * map.s, h: cfg.portrait[3] * map.s,
          over: !!cfg.portraitOver, from: g.indexAt(cfg.portraitClip[0]), to: g.indexAt(cfg.portraitClip[1]) } } : null,
      colourAt: function (k) { return tone ? tone(k) : blend(FROM, TO, k / (g.count - 1)); },
      heroEnd: autoEnd, exitEnd: exitEnd, gone: gone, backIn: backIn, pin: pin, wide: wide,
      hide: hide, releases: releases, covers: covers,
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
  function flowLines(J, g, heroEnd, W, passage) {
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
    // Along the solution's broad curve (wide screens): one line each side,
    // clear of the service labels in the curve's pockets.
    if (passage && wide) {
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

  // The hero stretch is there whole (`show`: a repeat visit, a return from
  // another page), or the opening's logo becomes it (`hold`, `land`), or it
  // draws itself at a slow constant speed once the hero is on screen (`play`:
  // a first visit where the opening could not reach it). After that the
  // scroll drives the tip (and rewinds it, down to the end of the hero
  // stretch). The page is never held still for any of it (Paolo, 2026-12-23).
  function initRibbon(J, getHero, stages) {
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
      // Rebuilt marks take their state at once instead of popping in again.
      if (state) still();
      var previous=state;
      state = build(J, getHero(), stages);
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
    var covered = false;
    function frame(now) {
      if (!state || holding) return;
      if (landing) {
        if (!landing.t0) landing.t0 = now;
        landing.t = now - landing.t0;
        if (landing.t > landing.end) landing = null;
      }
      // Under the pinned stages (from where the first pins to where the last
      // lets go) nothing of this ribbon shows: it is not drawn there at all.
      var y = window.scrollY - at.top, c = false;
      state.covers.forEach(function (r) { if (y > r[0] + 2 && y < r[1] - 2) c = true; });
      if (c !== covered) { covered = c; J.classList.toggle("is-covered", c); }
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
        // Out of frame nothing would show, so the tip waits where it left
        // and skips that stretch (redrawing the ribbon there every frame
        // only takes time from the stages).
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
      // With reduced motion the rows scroll by hand: reachable by keyboard too.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { row.tabIndex = 0; row.setAttribute("role", "region"); row.setAttribute("aria-label", "Recensioni" + (rows.length > 1 ? ", riga " + (r + 1) : "")); }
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
            '<span><strong>' + name + '</strong><small><span class="review__stars" role="img" aria-label="5 stelle">★★★★★</span> Google</small></span></header>';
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
      for (var k = a; k <= b; k += step) {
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
      // (A section that the next one covers as a panel holds one more
      // screen after its own run: data-cover.)
      at.run = Math.max(1, sec.offsetHeight - pin.clientHeight * (sec.hasAttribute("data-cover") ? 2 : 1));
    }
    function frame(now) {
      if (!st) return;
      var raw = (ticker.y - at.top) / at.run;
      var target = Math.max(0, Math.min(1, raw));
      var dt = lastTick !== null ? Math.max(0, Math.min(64, now - lastTick)) : 16.7;
      var offscreen = ticker.y > at.top + at.run + st.V || ticker.y + st.V < at.top;
      if (current === null || offscreen) current = target;
      else current += (target - current) * (1 - Math.exp(-dt / (window.siteLenis ? 45 : 85)));
      if (Math.abs(target - current) < .000015) current = target;
      lastTick = current === target ? null : now;
      var p = current;
      // (A stage whose ribbon comes in from the left edge, kEdge, draws it
      // in from that edge as the stage arrives, not by height.)
      var come = Math.max(0, Math.min(1, 1 - (at.top - ticker.y) / (st.V * .62)));
      // (Paolo, 2026-12-07: the ribbon stopped dead under the opening note
      // as the gallery took hold.) Its entry from the edge now ends at the
      // speed the gallery picks it up with (st.v0), so it never pauses.
      var tip = raw <= 0 && p === 0
        ? (st.kEdge != null ? st.kEdge + (st.kStart - st.kEdge) * (come * come * (3 - 2 * come) + (come * come * come - come * come) * Math.max(0, Math.min(3, st.v0 * st.V * .62 / at.run / Math.max(1, st.kStart - st.kEdge))))
          : Math.min(st.kStart, tipForY(st.prefix, READ * st.V - (at.top - ticker.y))))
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
        st = { prefix: prefix, band: band, side: side, K: K, tip: t.tip, cam: t.cam, leave: t.leave, kStart: t.kStart, kEdge: t.kEdge, v0: (keyed(t.tip, .001) - keyed(t.tip, 0)) / .001, V: V, after: o.after, cameraProgress: !!t.cameraProgress };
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

  // `opts.compact` (Paolo, 2026-12-05: the four steps took too much room):
  // no held stage; the steps stand in a short zigzag and the page ribbon
  // itself runs through their nodes with a twirl between each (wideRoute,
  // narrowRoute). The programme switch still changes the words.
  function initProcess(opts) {
    var sec = document.querySelector(".process"), M = window.RiccardoProgrammeMotion;
    if (!sec || !M) return null;
    var pin = sec.querySelector(".process__pin"), world = sec.querySelector(".process__world");
    var under = sec.querySelector(".process__under"), svg = sec.querySelector(".process__path"), head = sec.querySelector(".process__head");
    var items = [].slice.call(sec.querySelectorAll(".pstep")), closing = sec.querySelector(".process__end");
    var selector = sec.querySelector(".programme-switch"), buttons = [].slice.call(sec.querySelectorAll("[data-programme]"));
    var status = sec.querySelector(".process__status");
    if (!pin || !world || !svg || !head || items.length !== 4) return null;
    // «Come iniziare» (2026-12-05): fixed words, no programmes to switch.
    if (opts && opts.compact && !sec.querySelector("[data-programme]")) { sec.classList.add("is-compact"); return null; }
    var animated = !reduceMotion && window.innerHeight >= 480;
    var choice = "intestino", mix = 0, morph = null, copyAt = null, plan = null;
    // (A pathway page shows one programme: its shape and words, no switch.)
    if (opts && opts.fixed && M.data[opts.fixed]) { choice = opts.fixed; mix = choice === "ormoni" ? 1 : 0; }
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
    if (opts && opts.compact) { sec.classList.add("is-compact"); return null; }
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
  function talesPace(keys, moving) {
    var d = [], h = [], m = [0], n = keys.length;
    for (var i = 0; i < n - 1; i++) { h[i] = keys[i+1][0] - keys[i][0]; d[i] = (keys[i+1][1] - keys[i][1]) / h[i]; }
    for (i = 1; i < n - 1; i++) {
      var w1 = 2*h[i]+h[i-1], w2 = h[i]+2*h[i-1];
      m[i] = d[i-1] > 0 && d[i] > 0 ? (w1+w2)/(w1/d[i-1]+w2/d[i]) : 0;
    }
    m[n-1] = 0;
    // (moving: the first key is passed at speed, not started from rest.)
    if (moving && d[0] > 0) m[0] = d[0];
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
    // (Paolo, 2026-12-05) Once the gallery is done it holds still while
    // «La soluzione» lifts up over it as a panel (css: .tales[data-cover]).
    sec.setAttribute("data-cover", "");
    sec.style.setProperty("--n", items.length);
    // Only eight small WebPs; eager loading prevents native lazy loading
    // from overlooking photographs translated outside the viewport.
    items.forEach(function (li) { [].forEach.call(li.querySelectorAll("img"), function (im) { im.loading = "eager"; }); });
    var stage = pinnedStage(sec, pin, track, under, svg, items, "tales");
    var voices = window.RiccardoVoices ? window.RiccardoVoices.create(sec, function (p) { stage.seek(p); }) : null;
    var voiceTiming = voices ? window.RiccardoVoices.timing : null;
    var counter = sec.querySelector("[data-story-position]"), shown = -2, shownEnter = "";

    function layout(J, W, wide, w) {
      // The first patient's photographs stand beside the opening note from the
      // start (they used to peek in at the right edge, on a screen that was
      // otherwise empty; Paolo's shorter home, 26 Dec). The rest of the editorial field
      // keeps its varied spacing and diagonal rail.
      var V = pin.clientHeight, x = W * (wide ? .40 : W < 760 ? .62 : .50), cams = [], stories = [];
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
      // The band leaves through the right edge (2026-12-05), out of sight
      // before the next section lifts up over the gallery.
      var exit=W+bandWidth(w||40,wide)*3,worldW=Math.ceil(exit-camEnd[0]+W*.2);
      track.style.width=worldW+"px";
      // The page ribbon takes over where the covering panel begins, a
      // screen before the section's end.
      var box=rel(sec,J.o);
      return {top:box.top,bottom:box.bottom-V,V:V,W:W,worldW:worldW,worldH:V-camEnd[1]+V*.1,wide:wide,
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
      var first=sts[0].anchors[0],x0=plan.entry,mi=plan.entrySlope||0,mid=(2*s+first.y)/2,startPt=null;
      if(plan.fromLeft){
        // In from the left edge (Paolo, 2026-12-05), one gentle curve under
        // the opening note, then on to the first photograph. It is drawn up
        // to the note's end as the gallery scrolls in; the rest with the hold.
        var nb=V*(plan.wide?.34:.3)+(plan.wide?118:86);
        // (It tapers in from the edge, a ribbon's tail, not a cut end.)
        pts.push([x0*.5,nb-80,wi*.3],[W*.02,nb-30,wi*.45],[W*.14,nb+4,wi*.85]);
        startPt=[W*(plan.wide?.3:.5),nb+(plan.wide?2:6)];
        pts.push([startPt[0],startPt[1],wi]);
      }
      else pts.push([mi ? x0+mi*mid : x0+(first.x-x0)*.3,mid,plan.joined||plan.fromLane?wi:half]);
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
      // ...and runs on out through the right edge in one gentle descent
      // (2026-12-05: it used to turn down to the bottom edge); out of sight
      // it drops to the corner where the page ribbon takes over.
      var xr=W-plan.camEnd[0],ym=Math.max(ay+.04*V,Math.min(ay+.14*V,top-.3*V));
      if(!(ax===last.x&&ay===last.y))pts.push([ax,ay,wi]);
      pts.push([ax+(xr-ax)*.5,ay+(ym-ay)*.45,wi],[xr+wi*1.2,ym,wi],[x1,ym+.08*V,wi],[x1,top-.08*V,wi],[x1,top,half]);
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
          var kStart = startPt ? g.nearest(startPt[0], startPt[1]) : g.nearest(pts[0][0], pts[0][1]);
          // (From the left the tip keeps moving as the gallery takes hold.)
          var tip = startPt ? [[0,kStart]] : [[0,kStart],[startAt,kStart]], kEdge = null;
          // From the left: the first frame on screen, where the drawing starts.
          if (startPt) for (var e = 0; e < kStart; e++) if (g.frames[e].x >= 0 && g.frames[e].y > 0) { kEdge = Math.max(0, e - 2); break; }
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
          // (From the left the way to the first photograph is long: it is
          // drawn over the hold's first stretch, not all at once.)
          if(startPt&&visits.length>1)visits[0].p=Math.max(visits[0].p,Math.min(startAt+.06,(startAt+visits[1].p)/2));
          visits.forEach(function(v,j) {
            // (From the left it runs on through the first photograph in
            // one even stretch: a pause there followed a burst.)
            if (startPt && !j && visits.length > 1) return;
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
            tip.push([voiceTiming.arrive,kv]); talesPace(tip, !!startPt); tip.push([.67,kv]);
            tip.push([.72, kv + (kEnd - kv) * .2, true], [.78, kv + (kEnd - kv) * .2]);
            tip.push([.83, kv + (kEnd - kv) * .4, true], [.88, kv + (kEnd - kv) * .4]);
            tip.push([.93, kv + (kEnd - kv) * .6, true], [.97, kv + (kEnd - kv) * .6]);
            tip.push([endAt,kEnd,true]);
          } else { tip.push([endAt,kEnd]); talesPace(tip, !!startPt); }
          tip.push([1,kEnd]);
          plan.ribbonVisits=visits;
          return { tip: tip, cam: [cx, cy], cameraProgress: true, leave: [], kStart: kStart, kEdge: kEdge };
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

  // The pathway pages (2026-12-05): the programme's animated path on its own,
  // without the home page's ribbon. Its band comes in and leaves in the lane
  // of the inner pages' ribbon (js/07-page.js), which runs on beneath it.
  function initPageProcess() {
    var sec = document.querySelector(".process[data-programme-fixed]");
    if (!sec) return;
    var proc = initProcess({ fixed: sec.getAttribute("data-programme-fixed") });
    if (!proc) return;
    function lay() {
      var W = sec.clientWidth, wide = wideScreen();
      if (!W) return;
      var plan = proc.layout({ o: sec.getBoundingClientRect() }, W, wide);
      var lane = W >= 1000 ? W * .92 : W - 26;
      plan.entry = lane; plan.exit = lane;
      proc.path(null, plan, W >= 1000 ? 44 : 28, [81, 57, 79]);
    }
    lay();
    onPageResize(lay);
    window.addEventListener("load", lay);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
  }

  function init() {
    if (document.querySelector(".pg")) { initPageProcess(); return; }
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
      var ribbon = initRibbon(journey, visibleHero, [initProcess({ compact: true }), initTales()].filter(Boolean));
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
    initReviews();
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

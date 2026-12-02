/* Shared programme geometry and motion. The same centreline changes shape;
 * no duplicated ribbons, bitmap blur or CSS scale reflection is involved. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RiccardoProgrammeMotion = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smoothstep(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeLiquid(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  var timing = { nodeProgress: [.18, .38, .58, .78], settle: .065, morphSeconds: .72 };

  // Seconds in, world units out. The cap prevents a fast scroll from leaving
  // the drawing several screens behind. A steady target is frame-rate invariant.
  function follow(current, target, dt, tau, maxLag) {
    if (!Number.isFinite(current)) return target;
    if (!Number.isFinite(target) || !(dt > 0)) return current;
    if (!(tau > 0)) return target;
    var lag = maxLag > 0 ? maxLag : Infinity;
    current = clamp(current, target - lag, target + lag);
    var value = target + (current - target) * Math.exp(-dt / tau);
    return Math.abs(value - target) < .00001 ? target : value;
  }

  // Smooth curves through the anchors (Paolo, 2026-10-18: "smooth the
  // curves of the ribbon"). An anchor between its neighbours takes the
  // direction from one to the other, so the band turns gradually through
  // it instead of standing upright there; the first and last two anchors
  // keep the seams' own directions. Handles are a share of each chord, shortened
  // where needed so every segment still only goes down the page (the reveal
  // mask follows world Y).
  function curves(anchors, tangents) {
    var k = .38, out = [];
    for (var i = 0; i < anchors.length - 1; i++) {
      var a = anchors[i], b = anchors[i + 1], ta = tangents[i], tb = tangents[i + 1];
      var chord = Math.hypot(b.x - a.x, b.y - a.y), dy = Math.max(0, b.y - a.y);
      var ha = chord * k, hb = chord * k, rise = ha * Math.max(0, ta.y) + hb * Math.max(0, tb.y);
      if (rise > dy * .96) { var f = dy * .96 / (rise || 1); ha *= f; hb *= f; }
      out.push([a.x, a.y, a.x + ta.x * ha, a.y + Math.max(0, ta.y) * ha,
        b.x - tb.x * hb, b.y - Math.max(0, tb.y) * hb, b.x, b.y]);
    }
    return out;
  }
  // Where the band may start across: just below the closing copy.
  function clearY(plan) {
    var last = plan.nodes[plan.nodes.length - 1], exitY = Math.max(last.y, plan.worldH - plan.s);
    return clamp(plan.close.bottom + (plan.close.room || 0), last.y + .2 * plan.V, exitY - .2 * plan.V);
  }
  function unit(x, y) { var l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; }

  // Fixed seams join the surrounding page. Only internal X coordinates morph.
  // Optional headBottom lets the caller keep mobile crossings below all copy.
  // Each variant has identical cubic topology, including halfway through a switch.
  // `exitSlope` (dx per dy) leans the outgoing seam: on desktops the band
  // leaves the method on the same straight diagonal the stories continue.
  // `close` ({ left0, left1, width, bottom }) is the closing copy's box; the
  // band stays beside it until it has passed below.
  function route(plan, mix) {
    mix = clamp(Number.isFinite(mix) ? mix : 0, 0, 1);
    var W = plan.W, V = plan.V, s = plan.s, m = Number.isFinite(plan.exitSlope) ? plan.exitSlope : 0;
    var nodes = plan.nodes.map(function (n) {
      return { x: n.x + (W - 2 * n.x) * mix, y: n.y };
    });
    if (!nodes.length) return [];
    var start = { x: plan.entry, y: -3 * s };
    var entry = { x: plan.entry, y: 2 * s };
    var headY = Number.isFinite(plan.headBottom) ? plan.headBottom : nodes[0].y - .32 * V;
    var head = { x: plan.entry, y: clamp(headY, entry.y, nodes[0].y) };
    var exitY = Math.max(nodes[nodes.length - 1].y, plan.worldH - s);
    var exit = { x: plan.exit - m * (plan.worldH - exitY), y: exitY };
    var end = { x: plan.exit + m * 3 * s, y: Math.max(exit.y, plan.worldH + 3 * s) };
    // Below the final phase the band starts towards the shared exit, but
    // only as far as the closing copy allows until it is past its bottom.
    var last = nodes[nodes.length - 1], tail;
    if (plan.close) {
      var c = plan.close, left = c.left0 + (c.left1 - c.left0) * mix, room = c.room || 0;
      var tailY = clearY(plan), x = plan.exit - m * (plan.worldH - tailY);
      if (left > last.x) x = Math.min(x, left - room);
      else x = Math.max(x, left + c.width + room);
      tail = { x: x, y: tailY };
    } else tail = { x: last.x, y: Math.min(exit.y - s, last.y + .72 * V) };
    var anchors = [start, entry, head].concat(nodes, [tail, exit, end]);
    var down = { x: 0, y: 1 }, seam = unit(m, 1);
    var tangents = anchors.map(function (a, i) {
      if (i < 2) return down;
      if (i >= anchors.length - 2) return seam;
      var p = anchors[i - 1], q = anchors[i + 1], a = anchors[i];
      // A node at the outer end of its swing stays upright there, so the
      // band never bulges past it before turning back.
      if ((a.x - p.x) * (a.x - q.x) > 0) return down;
      return unit(q.x - p.x, q.y - p.y);
    });
    // Without the copy's box the tail keeps a clear vertical lane below the
    // final phase.
    if (!plan.close) tangents[anchors.length - 3] = tangents[anchors.length - 4] = down;
    return curves(anchors, tangents);
  }

  function path(segments) {
    if (!segments.length) return "";
    function n(x) { return String(Math.round(x * 1000) / 1000); }
    return "M" + n(segments[0][0]) + " " + n(segments[0][1]) + segments.map(function (c) {
      return "C" + c.slice(2).map(n).join(" ");
    }).join("");
  }

  function cubic(c, t) {
    var q = 1 - t, a = q * q * q, b = 3 * q * q * t, d = 3 * q * t * t, e = t * t * t;
    return { x: a * c[0] + b * c[2] + d * c[4] + e * c[6],
      y: a * c[1] + b * c[3] + d * c[5] + e * c[7] };
  }

  // Arc-length samples keep stroke progress stable while the path changes shape.
  // `at` takes normalized arc length; `atY` converts a world Y to that same scale.
  function sample(segments, steps) {
    steps = Math.max(4, Math.round(steps || 32));
    var points = [], total = 0;
    segments.forEach(function (segment, si) {
      for (var i = si ? 1 : 0; i <= steps; i++) {
        var p = cubic(segment, i / steps), prev = points[points.length - 1];
        if (prev) total += Math.hypot(p.x - prev.x, p.y - prev.y);
        p.length = total; points.push(p);
      }
    });
    points.forEach(function (p) { p.t = total ? p.length / total : 0; });
    function bracket(value, key) {
      var lo = 0, hi = points.length - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (points[mid][key] < value) lo = mid; else hi = mid; }
      return [points[lo], points[hi]];
    }
    function at(t) {
      if (!points.length) return { x: 0, y: 0, t: 0, length: 0 };
      t = clamp(t, 0, 1);
      var pair = bracket(t, "t"), a = pair[0], b = pair[1];
      var f = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, t: t, length: t * total };
    }
    function atY(y) {
      if (!points.length || y <= points[0].y) return 0;
      if (y >= points[points.length - 1].y) return 1;
      var pair = bracket(y, "y"), a = pair[0], b = pair[1];
      var f = b.y > a.y ? (y - a.y) / (b.y - a.y) : 0;
      return a.t + (b.t - a.t) * f;
    }
    return { points: points, total: total, at: at, atY: atY };
  }

  // Monotone cubic interpolation provides shallow reading intervals without
  // freezing or intercepting the page scroll. The mapping is stateless/reversible.
  function monotone(xs, ys, x) {
    var n = xs.length, delta = [], slopes = [];
    for (var i = 0; i < n - 1; i++) delta.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    slopes[0] = slopes[n - 1] = 0;
    for (i = 1; i < n - 1; i++) {
      if (delta[i - 1] * delta[i] <= 0) slopes[i] = 0;
      else {
        var before = xs[i] - xs[i - 1], after = xs[i + 1] - xs[i];
        var w1 = 2 * after + before, w2 = after + 2 * before;
        slopes[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i]);
      }
    }
    i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    var h = xs[i + 1] - xs[i], u = clamp((x - xs[i]) / h, 0, 1), u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * slopes[i] +
      (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * slopes[i + 1];
  }
  function pacing(progress, nodeYs, startY, endY, viewport) {
    progress = clamp(progress, 0, 1);
    if (!nodeYs.length) return startY + (endY - startY) * smoothstep(progress);
    var xs = [0], ys = [startY];
    var creep = .015 * (viewport > 0 ? viewport : (endY - startY) / 4.25);
    nodeYs.slice(0, 4).forEach(function (y, i) {
      var next = i + 1 < nodeYs.length ? nodeYs[i + 1] : endY;
      xs.push(timing.nodeProgress[i], timing.nodeProgress[i] + timing.settle);
      ys.push(y, Math.min(next, y + Math.max(0, creep)));
    });
    xs.push(1); ys.push(endY);
    return monotone(xs, ys, progress);
  }

  var programmes = {
    intestino: { label: "Intestino", steps: [
      { title: "Individuare i trigger", body: "Individuazione dei fattori alimentari coinvolti e modifiche iniziali personalizzate." },
      { title: "Reintrodurre e osservare", body: "Reintroduzioni guidate per osservare la risposta ai diversi alimenti e preparare la fase successiva." },
      { title: "Ampliare e consolidare", body: "Combinazioni alimentari e aumento graduale delle fibre, adattati alla risposta individuale." },
      { title: "Stabilizzare e gestire", body: "Consolidamento del percorso e indicazioni per gestire l’alimentazione nella quotidianità con maggiore autonomia." }
    ] },
    ormoni: { label: "Ormoni e dimagrimento", steps: [
      { title: "Avviare il percorso", body: "Una prima fase alimentare mirata al dimagrimento, definita sulla situazione individuale." },
      { title: "Stabilizzare e adattare", body: "Una fase di stabilizzazione, con adattamenti del piano in base alla risposta individuale." },
      { title: "Proseguire con gradualità", body: "Il percorso di dimagrimento prosegue con un ritmo più sostenibile e indicazioni aggiornate." },
      { title: "Consolidare nel tempo", body: "Una fase dedicata alla stabilizzazione e alla gestione dell’alimentazione nel tempo." }
    ] }
  };
  return { route: route, clearY: clearY, path: path, sample: sample, smoothstep: smoothstep, easeLiquid: easeLiquid,
    follow: follow, pacing: pacing, timing: timing, programmes: programmes, data: programmes };
});

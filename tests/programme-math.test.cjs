"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const motion = require("../js/03-programme-geometry.js");

function plan(W, V) {
  const wide = W > 700, s = wide ? 66 : 30;
  return { W, V, s, worldH: V * 4.8, entry: W * .92, exit: wide ? W * .9 : 26,
    wide, headBottom: V * .75,
    nodes: (wide ? [.7, .3, .7, .3] : [.88, .92, .92, .88]).map((x, i) => ({ x: x * W, y: V * (1.05 + i) })) };
}

test("every device has one finite, continuous, vertically monotone route throughout the liquid morph", () => {
  for (const [W, V] of [[1440, 900], [1920, 1080], [1024, 768], [390, 844], [320, 568]]) {
    const p = plan(W, V), a = motion.route(p, 0), b = motion.route(p, 1);
    for (const mix of [0, .1, .37, .5, .78, 1]) {
      const segments = motion.route(p, mix), arc = motion.sample(segments, 64);
      assert.equal(segments.length, a.length);
      assert.deepEqual(segments[0].slice(0, 2), a[0].slice(0, 2));
      assert.deepEqual(segments.at(-1).slice(-2), a.at(-1).slice(-2));
      for (let i = 0; i < segments.length; i++) {
        assert(segments[i].every(Number.isFinite));
        if (i) assert.deepEqual(segments[i].slice(0, 2), segments[i - 1].slice(-2));
      }
      for (let i = 1; i < arc.points.length; i++) {
        assert(arc.points[i].y >= arc.points[i - 1].y - 1e-8);
        assert(arc.points[i].length >= arc.points[i - 1].length);
      }
      assert(!/NaN|Infinity/.test(motion.path(segments)));
      assert.equal((motion.path(segments).match(/M/g) || []).length, 1);
      p.nodes.forEach((node, i) => {
        const end = segments[i + 2].slice(-2);
        assert(Math.abs(end[0] - (node.x + (p.W - 2 * node.x) * mix)) < 1e-8);
        assert.equal(end[1], node.y);
      });
    }
    p.nodes.forEach((node, i) => {
      assert(Math.abs(a[i + 2][6] + b[i + 2][6] - W) < 1e-8);
      assert.equal(a[i + 2][7], b[i + 2][7]);
    });
  }
});

test("arc conversion follows the same world Y while a partially drawn ribbon morphs", () => {
  const p = plan(390, 844);
  for (let mix = 0; mix <= 1.0001; mix += .1) {
    const arc = motion.sample(motion.route(p, mix), 64);
    let previous = -1;
    for (let y = 0; y <= p.worldH; y += 13) {
      const t = arc.atY(y), point = arc.at(t);
      assert(t >= previous); previous = t;
      assert(Math.abs(point.y - y) < 1e-7);
    }
  }
});

test("both programme tails clear the final reading area before crossing back to the shared exit", () => {
  for (const [W, V] of [[1440, 900], [390, 844], [320, 568]]) {
    const p = plan(W, V), last = p.nodes.at(-1);
    p.worldH = last.y + 1.42 * V;
    p.exit = W * (p.wide ? .90 : .94);
    const variants = [0, 1].map(mix => motion.route(p, mix));
    variants.forEach((segments, mix) => {
      const arc = motion.sample(segments, 64), expectedX = mix ? W - last.x : last.x;
      for (let step = 0; step <= 72; step++) {
        const y = last.y + V * step / 100;
        const point = arc.at(arc.atY(y));
        assert(Math.abs(point.x - expectedX) < 1e-7, 'last phase and closing line have a clear vertical lane through .72V');
        assert(Math.abs(point.y - y) < 1e-7);
      }
      const tail = segments[p.nodes.length + 2].slice(-2);
      assert.equal(tail[1], last.y + .72 * V);
    });
    const a = variants[0][p.nodes.length + 2].slice(-2);
    const b = variants[1][p.nodes.length + 2].slice(-2);
    assert(Math.abs(a[0] + b[0] - W) < 1e-8, 'tail anchors mirror around the same centre');
    assert.equal(a[1], b[1]);
  }
  const compact = plan(390, 844);
  compact.worldH = compact.nodes.at(-1).y + .25 * compact.V;
  const segments = motion.route(compact, 1);
  assert.equal(segments[compact.nodes.length + 2][7], compact.worldH - 2 * compact.s,
    'shorter generic plans clamp the reading tail before the exit');
});

test("with the closing copy's box, both tails lean towards the exit but stay beside the copy until below it", () => {
  for (const [W, V] of [[1440, 900], [1920, 1080], [1280, 680], [390, 844], [320, 568]]) {
    const p = plan(W, V), wide = p.wide, last = p.nodes.at(-1), tw = wide ? 510 : W - 112;
    const inset = wide ? W * .111 : 24, top = last.y + (wide ? .36 : .48) * V, height = V * .26;
    p.worldH = last.y + 1.22 * V;
    p.exit = W * (wide ? .70 : .94); p.exitSlope = wide ? .85 : 0;
    const left0 = last.x > W / 2 ? inset : W - inset - tw, left1 = last.x > W / 2 ? W - inset - tw : inset;
    p.close = { left0, left1, width: tw, bottom: top + height, room: wide ? 84 : 30 };
    [0, 1].forEach(mix => {
      const segments = motion.route(p, mix), arc = motion.sample(segments, 64);
      const nodeX = mix ? W - last.x : last.x, left = left0 + (left1 - left0) * mix;
      for (let y = top; y <= top + height; y += 6) {
        const x = arc.at(arc.atY(y)).x;
        assert(left > nodeX ? x + 20 < left : x - 20 > left + tw, 'band stays beside the closing copy');
      }
      for (let i = 1; i < arc.points.length; i++) assert(arc.points[i].y >= arc.points[i - 1].y - 1e-8, 'still only goes down');
      // The last stretch lies on the leaning seam, so the next stage meets it exactly.
      const end = segments.at(-1), slope = (end[6] - end[0]) / (end[7] - end[1]);
      assert(Math.abs(slope - p.exitSlope) < 1e-9 && Math.abs(end[0] + p.exitSlope * (p.worldH - end[1]) - p.exit) < 1e-6);
      assert(Math.abs((end[2] - end[0]) / (end[3] - end[1]) - p.exitSlope) < 1e-9, 'handles run along the seam');
    });
  }
});

test("node pacing is reversible, monotone and pauses gently without a scroll trap", () => {
  const p = plan(1440, 900), ys = p.nodes.map(n => n.y), begin = 0, end = p.worldH;
  let previous = begin;
  for (let i = 0; i <= 10000; i++) {
    const value = motion.pacing(i / 10000, ys, begin, end, p.V);
    assert(value >= previous - 1e-8);
    assert(value >= begin && value <= end);
    previous = value;
  }
  motion.timing.nodeProgress.forEach((arrival, i) => {
    assert(Math.abs(motion.pacing(arrival, ys, begin, end, p.V) - ys[i]) < 1e-8);
    const settleEnd = motion.pacing(arrival + motion.timing.settle, ys, begin, end, p.V);
    assert(Math.abs(settleEnd - ys[i] - .015 * p.V) < 1e-8);
    const before = motion.pacing(arrival - .02, ys, begin, end, p.V);
    const after = motion.pacing(arrival + .02, ys, begin, end, p.V);
    assert(ys[i] - before > after - ys[i]);
  });
  assert.equal(motion.pacing(0, ys, begin, end), begin);
  assert.equal(motion.pacing(1, ys, begin, end), end);
});

test("liquid easing has calm endpoints and interrupted direction changes can start at the current shape", () => {
  assert.equal(motion.easeLiquid(0), 0);
  assert.equal(motion.easeLiquid(1), 1);
  assert(motion.easeLiquid(.001) < .000001);
  assert(1 - motion.easeLiquid(.999) < .000001);
  const partial = motion.easeLiquid(.43);
  const restarted = partial + (0 - partial) * motion.easeLiquid(0);
  assert.equal(restarted, partial);
  const a = motion.route(plan(1440, 900), partial);
  const b = motion.route(plan(1440, 900), restarted);
  assert.deepEqual(a, b);
});

test("bounded follow converges equally at 30/60/120 Hz and never overshoots", () => {
  const results = [];
  for (const hz of [30, 60, 120]) {
    let value = 0;
    for (let i = 0; i < hz; i++) {
      const next = motion.follow(value, 1000, 1 / hz, .18, 150);
      assert(next >= value && next <= 1000); value = next;
    }
    results.push(value);
    for (let i = 0; i < hz; i++) {
      const next = motion.follow(value, 0, 1 / hz, .18, 150);
      assert(next <= value && next >= 0); value = next;
    }
    assert(value < 1);
  }
  assert(Math.max(...results) - Math.min(...results) < 1e-8);
  assert.equal(motion.follow(20, 40, 0, .18, 3), 20);
  assert.equal(motion.follow(20, 40, .1, 0), 40);
});

test("both programmes contain exactly four approved phases", () => {
  assert.deepEqual(Object.keys(motion.programmes), ["intestino", "ormoni"]);
  assert.equal(motion.programmes.intestino.label, "Intestino");
  assert.equal(motion.programmes.ormoni.label, "Ormoni e dimagrimento");
  for (const programme of Object.values(motion.programmes)) {
    assert.equal(programme.steps.length, 4);
    assert(programme.steps.every(step => step.title && step.body));
  }
});

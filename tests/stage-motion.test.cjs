'use strict';
// Run the production initStage closure with deterministic geometry and RAF.
// These checks compare transform/cue behavior, not browser rendering FPS.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zoomMotion = require('../js/01-scroll-motion.js');
const source = fs.readFileSync(path.join(__dirname, '../js/04-ribbon.js'), 'utf8');
const start = source.indexOf('  var STAGE = {');
const end = source.indexOf('  /* ---------- Frame sequences played by the scroll ---------- */', start);
assert.ok(start >= 0 && end > start);
function fixture(phone = false, config = {}) {
  const g = Object.assign(phone
    ? { W: 390, H: 844, artTop: 86, artHeight: 260, band: 346, textTop: 0, titleInset: 34, heights: [528, 560, 528], header: 64, pageTop: 3200, sw: 210.6, sh: 131.625, sx: 23.4, sy: 410, rise: .3 }
    : { W: 1440, H: 900, artTop: 120, artHeight: 680, band: 820, textTop: 0, titleInset: 42, heights: [380, 400, 380], header: 72, pageTop: 3200, sw: 412.9, sh: 258.0625, sx: 743.95, sy: 367, rise: .66 }, config.geometry);
  const queue = new Set(), events = {}, pageResize = [], layoutResize = [], classes = new Set(), attrs = {};
  let now = 0, observer, fontReady, calls = 0;
  const style = () => ({ setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } });
  const node = () => ({ style: style() });
  const win = { scrollY: g.pageTop + (config.initial ?? -1000), matchMedia: () => ({ matches: phone }), addEventListener(name, fn) { (events[name] ||= []).push(fn); } };
  if (config.motion !== false) win.RiccardoZoomMotion = zoomMotion;
  const rect = (top, height = 0, width = g.W) => ({ top, bottom: top + height, height, width });
  const translation = () => Number((track.style.transform || '').match(/translate3d\(0,([^p]+)px,0\)/)?.[1] || 0);
  const track = { style: style(), querySelectorAll: () => screens, getBoundingClientRect: () => rect(g.textTop + translation()) };
  const screenTop = i => g.heights.slice(0, i).reduce((a, b) => a + b, 0) + i * 52 + screens.slice(0, i + 1).reduce((a, s) => a + (parseFloat(s.style.marginTop) || 0), 0);
  const screens = g.heights.map((_, i) => ({ style: style(), get offsetTop() { return screenTop(i); }, get offsetHeight() { return g.heights[i]; }, querySelector: () => ({ getBoundingClientRect: () => rect(g.textTop + translation() + screenTop(i) + g.titleInset, 100) }) }));
  const art = { getBoundingClientRect: () => rect(g.artTop, g.artHeight) };
  const bloom = { getBoundingClientRect: () => rect(0, g.band) };
  const text = Object.assign(node(), { getBoundingClientRect: () => rect(g.textTop) });
  const stage = Object.assign(node(), { get clientHeight() { return g.H; }, getBoundingClientRect: () => rect(0, g.H), querySelector: s => ({ '.problem__track': track, '.problem__text': text, '.bloom__art': art, '.bloom': bloom })[s] });
  const wall = node(), dark = node(), desk = Object.assign(node(), { querySelector: () => null });
  const screenBox = { get offsetWidth() { return g.sw; }, get offsetHeight() { return g.sh; }, get offsetLeft() { return g.sx; }, get offsetTop() { return g.sy; } };
  const laptop = Object.assign(node(), { querySelector: () => screenBox });
  const next = {};
  const sec = { style: style(), nextElementSibling: next, classList: { add: c => classes.add(c), toggle(c, on) { if (on) classes.add(c); else classes.delete(c); } }, setAttribute: (k, v) => { attrs[k] = v; }, querySelector: s => ({ '.problem__stage': stage, '.problem__wall': wall, '.problem__desk': desk, '.problem__laptop': laptop, '.problem__dark': dark })[s], getBoundingClientRect: () => rect(g.pageTop - win.scrollY) };
  const ticker = { y: win.scrollY, request: fn => queue.add(fn) };
  win.ResizeObserver = class { constructor(fn) { observer = fn; } observe() {} };
  const context = vm.createContext({ window: win, RiccardoZoomMotion: win.RiccardoZoomMotion,
    document: { documentElement: {}, querySelector: () => sec, fonts: { ready: { then: fn => { fontReady = fn; } } } },
    getComputedStyle: n => n === next ? { marginTop: String(-g.rise * g.H) } : { getPropertyValue: () => String(g.header) },
    ResizeObserver: win.ResizeObserver, onPageResize: fn => pageResize.push(fn), onLayoutResize: fn => layoutResize.push(fn),
    reduceMotion: !!config.reduced, ticker, performance: { now: () => now } });
  vm.runInContext(source.slice(start, end) + '\nthis.api = initStage();', context);
  const api = context.api;
  if (api) api.onMove(() => { calls++; });
  function flush(dt = 1000 / 60) { now += dt; ticker.y = win.scrollY; const batch = Array.from(queue); queue.clear(); batch.forEach(fn => fn(now)); }
  function set(s) { win.scrollY = g.pageTop + s; (events.scroll || []).forEach(fn => fn()); }
  function move(s, dt) { set(s); flush(dt); return snap(); }
  function settle(limit = 1000, dt = 1000 / 60) { let n = 0; while (queue.size && n < limit) { flush(dt); n++; } assert.ok(n < limit, 'RAF settles'); return n; }
  function snap() { return { t: translation(), transform: stage.style.transform, laptop: laptop.style.transform, room: Number(desk.style.opacity || 0), bloom: api?.open(win.scrollY), desk: classes.has('is-desk'), queued: queue.size }; }
  flush();
  return { g, api, stage, wall, desk, laptop, text, attrs, sec, screens, classes, queue, move, set, settle, flush, snap,
    total: () => parseFloat(sec.style.height) - g.H,
    calls: () => calls, resize() { layoutResize.forEach(fn => fn()); flush(); }, fonts() { fontReady(); flush(); },
    remeasure() { pageResize.forEach(fn => fn()); flush(); }, screenY: i => g.textTop + translation() + screenTop(i) + g.titleInset };
}
function near(a, b, label, epsilon = .02) { assert.ok(Math.abs(a - b) <= epsilon, `${label}: ${a} vs ${b}`); }
function scale(t) { return Number(t?.match(/scale\(([^)]+)\)/)?.[1] || 1); }
function zoomStart(f) {
  let lo = 0, hi = f.total();
  for (let n = 0; n < 40; n++) { const mid = (lo + hi) / 2; if (f.move(mid).desk) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
for (const phone of [false, true]) {
  const raw = fixture(phone, { motion: false }), smooth = fixture(phone);
  const total = raw.total(), start = zoomStart(raw), span = 1.2 * raw.g.H;
  // Identical settled poses and bloom cues; this adds no new timeline.
  for (const s of [0, total * .12, total * .34, total * .67, start, start + span * .33, start + span * .78, total]) {
    const expected = raw.move(s); smooth.move(s); smooth.settle(); const actual = smooth.snap();
    near(actual.t, expected.t, 'settled text matches native mapping');
    near(actual.bloom, expected.bloom, 'settled flower cue matches', 1e-9);
    assert.equal(actual.transform, expected.transform, 'same camera composition');
    assert.equal(actual.laptop, expected.laptop, 'laptop remains registered to camera');
    assert.equal(actual.room, expected.room, 'same room lighting at rest');
  }
  // Wheel impulse during the text: no raw 120 px jump, no runaway/autoplay.
  const at = total * .28; raw.move(at); smooth.move(at); smooth.settle();
  const previous = smooth.snap().t, expected = raw.move(at + 120), first = smooth.move(at + 120);
  assert.ok(Math.abs(first.t - previous) < Math.abs(expected.t - previous) * .2, 'wheel text step is absorbed');
  const wakeCount = smooth.calls(); smooth.settle();
  assert.ok(smooth.calls() > wakeCount, 'flower player is woken while text settles without scroll events');
  near(smooth.snap().t, expected.t, 'stops at partial scroll target');
  const stopped = smooth.snap(); smooth.flush(); smooth.flush(); assert.deepEqual(smooth.snap(), stopped, 'no end autoplay and no idle RAF');
  // Flower cannot lead its title's cue: rendered scroll, not future target.
  raw.move(0); smooth.move(0); smooth.settle();
  let lo = 0, hi = start;
  for (let n = 0; n < 40; n++) { const m = (lo + hi) / 2; if (raw.move(m).bloom > 0) hi = m; else lo = m; }
  smooth.move(lo - 100); smooth.settle(); smooth.move(hi + 100);
  assert.equal(smooth.snap().bloom, 0, 'opening waits for rendered text cue');
  smooth.settle(); assert.ok(smooth.snap().bloom > 0);
  // A slow wheel pulse during exponential pullback has lower peak motion.
  const a = start + span * .32, b = a + 120;
  raw.move(a); smooth.move(a); smooth.settle();
  const rawBefore = Math.log(scale(raw.snap().laptop)); const rawAfter = Math.log(scale(raw.move(b).laptop));
  let previousLog = Math.log(scale(smooth.snap().laptop)), peak = 0;
  smooth.set(b);
  for (let n = 0; n < 90; n++) { smooth.flush(); const next = Math.log(scale(smooth.snap().laptop)); peak = Math.max(peak, Math.abs(next - previousLog)); previousLog = next; }
  assert.ok(peak < Math.abs(rawAfter - rawBefore) * .25, 'camera pulse peak reduced at least 75%');
  near(scale(smooth.snap().laptop), scale(raw.snap().laptop), 'camera settles to requested zoom', 1e-4);
  assert.ok(smooth.snap().room < 1, 'partial camera target does not finish by itself');
  // Reverse a moving camera, then return to full flower without stale crop.
  smooth.move(start + span * .8); for (let n = 0; n < 5; n++) smooth.flush();
  smooth.move(start - 50); smooth.settle();
  assert.equal(smooth.snap().transform, ''); assert.equal(smooth.stage.style.clipPath, '');
  assert.equal(smooth.text.style.opacity, ''); assert.ok(!smooth.snap().desk);
  // Jump past the sticky exit/above its start: native layout is authoritative.
  smooth.move(start + span * .4); smooth.settle(); smooth.move(total + 400);
  assert.equal(scale(smooth.snap().laptop), 1); assert.equal(smooth.snap().room, 1); assert.equal(smooth.queue.size, 0);
  smooth.move(-400); assert.ok(!smooth.snap().desk); assert.equal(smooth.queue.size, 0);
  // A reload at a partial pullback starts at that pose, not a catch-up move.
  const restored = fixture(phone, { initial: b });
  assert.equal(restored.snap().laptop, raw.snap().laptop); assert.equal(restored.queue.size, 0);
  // Layout/font remeasurement doesn't accumulate margins or restart motion.
  const margins = restored.screens.map(n => n.style.marginTop), height = restored.sec.style.height;
  restored.resize(); restored.fonts();
  assert.equal(restored.sec.style.height, height); assert.deepEqual(restored.screens.map(n => n.style.marginTop), margins);
  assert.equal(restored.snap().laptop, raw.snap().laptop);
  restored.g.pageTop += 230; restored.remeasure(); restored.settle();
  assert.ok(Number.isFinite(scale(restored.snap().laptop)));
}
// Same elapsed time, same path across ordinary display refresh rates.
function cadence(hz) { const f = fixture(false); f.move(1000); f.settle(); f.set(1400); for (let n = 0; n < hz / 2; n++) f.flush(1000 / hz); return f.snap().t; }
near(cadence(30), cadence(60), '30/60 Hz', .02); near(cadence(60), cadence(120), '60/120 Hz', .02);
// A background pause must not instantaneously finish the pullback.
const pausedRaw = fixture(false, { motion: false }), z0 = zoomStart(pausedRaw);
const paused = fixture(false, { initial: z0 + 100 }); paused.set(z0 + 500); const before = scale(paused.snap().laptop); paused.flush(4000);
assert.ok(Math.abs(scale(paused.snap().laptop) - before) < 1, 'long RAF gap is clamped');
const reduced = fixture(false, { reduced: true }); assert.equal(reduced.api, null); assert.equal(reduced.queue.size, 0); assert.ok(!reduced.classes.has('is-staged'));
console.log('stage-motion: actual desktop/mobile stage; bounded wheel text/camera, coherent flower cue, partial pause, reverse, exit/jump, restored positions, font/reflow, 30/60/120 Hz, long gaps, reduced-motion fallback passed');

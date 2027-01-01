'use strict';
// The four rings of «03 La soluzione» (js/10-stories.js), run for real against
// a small stand-in for the page: what it draws, when, and what it hands over.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const at = (f) => path.join(__dirname, '..', f), source = fs.readFileSync(at('js/10-stories.js'), 'utf8'), resting = fs.readFileSync(at('js/03-rest.js'), 'utf8');
const SIZES = [[506, 1048, 504, 1048], [402, 858, 345, 858], [359, 912, 361, 912], [430, 668, 430, 668]];

function node(more) {
  const cl = new Set(), attrs = {}, events = {};
  return Object.assign({
    style: { setProperty(k, v) { this[k] = String(v); } }, attrs, events, textContent: '',
    classList: { toggle(k, on) { if (on) cl.add(k); else cl.delete(k); }, contains: (k) => cl.has(k) },
    setAttribute(k, v) { attrs[k] = v; }, removeAttribute(k) { delete attrs[k]; if (k === 'style') for (const s of Object.keys(this.style)) if (s !== 'setProperty') delete this.style[s]; },
    addEventListener(k, fn) { (events[k] ??= []).push(fn); },
    querySelector: () => null, querySelectorAll: () => [],
  }, more);
}
function page(W, H, o = {}) {
  const calls = [], queue = [];
  let now = 0, scroll = 0, held = [];
  const ink = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { calls.push([k, ...a]); return k === 'createLinearGradient' ? { addColorStop() {} } : undefined; }), set: (t, k, v) => ((t[k] = v), true) });
  const pin = node({ clientWidth: W, clientHeight: H }), canvas = node({ getContext: () => ink }), track = node(), counter = node(), mark = node({ offsetLeft: W * .05, offsetTop: 98, offsetWidth: 140, offsetHeight: 24 });
  const people = SIZES.map(([aw, ah, bw, bh], i) => {
    const who = o.who ? node() : null, img = [[aw, ah], [bw, bh]].map(([w, h], k) => node({ complete: true, naturalWidth: w, naturalHeight: h, who: i + '-' + k })), tag = [node(), node()];
    return node({ img, tag, who, querySelector: () => who, querySelectorAll: (q) => (q === 'img' ? img : tag) });
  });
  // (As large as the widest of them really is.)
  const narrow = W < 1000 || W / H <= .95, says = [0, 1, 2, 3].map((i) => node({ offsetWidth: narrow ? W - 48 : i === 1 ? W * .5 : W * .3, offsetHeight: narrow ? Math.min(H * .1, 90) : i === 1 ? H * .07 : H * .2 }));
  const sec = node({
    querySelector: (q) => ({ '.tales__pin': pin, '.tales__ink': canvas, '.tales__track': track, '[data-story-position]': counter, '.stage-mark': mark })[q] || null,
    querySelectorAll: (q) => ({ '.tales__say': says, '.tale': people })[q] || [],
    getBoundingClientRect: () => ({ top: -scroll * H }),
  });
  const events = {}, tall = W < 1000 || W / H <= .95;
  const win = { innerHeight: H, devicePixelRatio: 1, addEventListener(k, fn) { (events[k] ??= []).push(fn); }, matchMedia: (q) => ({ matches: q.includes('reduced-motion') ? !!o.reduced : tall }) };
  const ctx = vm.createContext({ window: win, document: { querySelector: () => sec }, getComputedStyle: () => ({ getPropertyValue: () => (W >= 1180 ? '72px' : '64px') }), requestAnimationFrame: (fn) => queue.push(fn), Math, parseFloat, console });
  if (o.rest) vm.runInContext(resting, ctx);
  vm.runInContext(source, ctx);
  function run(max = 400) { let n = 0; while (queue.length) { assert.ok(n++ < max, 'it comes to rest'); now += 60; queue.shift()(now); } return n; }
  // Everything on the canvas at one place of the scroll, once settled.
  function look(u) {
    scroll = u; (events.scroll || []).forEach((f) => f()); run();
    // (Nothing drawn: the canvas still shows what it did.)
    if (!calls.length) calls.push(...held); else held = calls.slice(calls.map((c) => c[0]).lastIndexOf('clearRect'));
    const last = calls.map((c) => c[0]).lastIndexOf('clearRect'), shot = calls.splice(0).slice(last), i0 = shot.map((c) => c[0]).lastIndexOf('beginPath');
    const line = shot.slice(i0).filter((c) => c[0] === 'moveTo' || c[0] === 'lineTo').map((c) => [c[1], c[2]]);
    let long = 0; for (let i = 1; i < line.length; i++) long += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    return { long, tip: line[line.length - 1], line, photos: shot.filter((c) => c[0] === 'drawImage'), cam: -parseFloat((track.style.transform || '0,').split('(')[1]), tags: people.map((q) => q.tag.map((t) => +t.style.opacity)), says: says.map((n) => ({ on: n.classList.contains('is-said'), x: parseFloat(n.style.left), y: parseFloat(n.style.top), w: n.offsetWidth, h: n.offsetHeight })), counter: counter.textContent, mark: +mark.style.opacity, enter: +sec.style['--story-enter'], width: ink.lineWidth, ring: win.lastStoryRing() };
  }
  return { sec, look, win, people, says, queue, counter, run: +sec.style['--run'], tall };
}

let frames = 0, aside = 0;
for (const [W, H] of [[2560, 1200], [1920, 1080], [1440, 900], [1280, 580], [1024, 768], [820, 1180], [390, 844], [320, 568]]) {
  const p = page(W, H), name = `${W}x${H}: `, RUN = p.run;
  assert.ok(p.sec.classList.contains('is-pinned') && 'data-cover' in p.sec.attrs, name + 'the screen holds still');
  assert.ok(RUN > 1.8 && RUN < 2.3, name + 'four people in little over two screens');
  let was = null; const seen = new Set();
  for (let u = -.7; u <= RUN + 1e-9; u += .02) {
    const f = p.look(u); frames++;
    assert.ok(f.line.every((q) => q.every(Number.isFinite)), name + 'every point is a number');
    if (was) {
      assert.ok(f.cam >= was.cam - .01, name + 'the camera never turns back');
      assert.ok(f.cam - was.cam < W * .09, name + 'nor jumps');
      // (While the third loop is pulled tight the line gets shorter: there the
      // tip may only go forward along it.)
      if (u < 1.1 || u > 1.42) assert.ok(f.long >= was.long - 1, name + 'the ribbon never goes back, at ' + u.toFixed(2));
    }
    // There is always something to follow: the tip on the screen, or, while it
    // runs ahead to the next person, a third of a photograph or the next words.
    if (u > 0 && u < RUN - .05) {
      const tip = f.tip[0] - f.cam, ahead = tip > W * 1.02;
      const shown = f.photos.some((c) => Math.min(c[6] + c[8] - f.cam, W) - Math.max(c[6] - f.cam, 0) > c[8] / 3) || f.says.some((t) => t.on && t.x - f.cam > 0 && t.x - f.cam + t.w < W + 1);
      assert.ok(tip > -20 && tip < W * 1.85 && (!ahead || shown), name + 'nothing to follow at ' + u.toFixed(2) + ': ' + (tip | 0));
    }
    // The ribbon never runs through the chapter mark while it is showing.
    if (f.line.some(([x, y]) => Math.hypot(Math.max(W * .05 - x + f.cam, 0, x - f.cam - W * .05 - 140), Math.max(98 - y, 0, y - 122)) < f.width / 2 - 2)) { assert.ok(f.mark < .05, name + 'the mark steps aside at ' + u.toFixed(2)); aside++; }
    f.photos.forEach((c) => {
      seen.add(c[1].who);
      const [, im, sx, sy, sw, sh, , , dw, dh] = c;
      assert.ok(sx >= 0 && sy >= 0 && sx + sw <= im.naturalWidth + .5 && sy + sh <= im.naturalHeight + .5, name + 'only the photograph itself is drawn: ' + im.who);
      assert.ok(Math.abs(dw / sw - dh / sh) / (dw / sw) < .01, name + 'and never stretched: ' + im.who);
    });
    was = f;
  }
  assert.equal(seen.size, 8, name + 'all eight photographs are shown');
  assert.ok(p.look(.3).mark === 1 && p.look(RUN).mark === 1 && p.look(1.5).enter === 1, name + 'and comes back');
  // Each of the four is whole, with both labels, before the next one starts.
  [.28, .84, 1.44, RUN].forEach((u, i) => {
    const f = p.look(u), box = f.photos.filter((c) => c[1].who[0] === String(i));
    assert.equal(box.length, 2, name + 'before and after are both there: ' + (i + 1));
    assert.deepEqual(f.tags[i], [1, 1], name + 'and both named');
    assert.equal(f.counter, '0' + (i + 1), name + 'the counter agrees');
    box.forEach((c) => assert.ok(c[6] - f.cam > -2 && c[6] + c[8] - f.cam < W + 2 && c[7] > 60 && c[7] + c[9] < H, name + 'inside the screen: ' + c[1].who));
    assert.ok(Math.abs(box[0][8] - box[1][8]) < .01, name + 'at the same size: ' + (i + 1));
    if (!(p.tall && i === 1)) assert.ok(Math.abs(box[0][7] - box[1][7]) < .01, name + 'and height: ' + (i + 1));
  });
  // Nobody stands alone: the words of each are there with them, on the screen
  // and clear of the pictures.
  [.28, .84, 1.44, RUN].forEach((u, i) => {
    const f = p.look(u), t = f.says[i], x = t.x - f.cam, box = f.photos.filter((c) => c[1].who[0] === String(i));
    assert.ok(t.on, name + 'the words are in: ' + (i + 1));
    assert.ok(x > 0 && x + t.w < W + 1 && t.y > 60, name + 'and on the screen: ' + (i + 1));
    box.forEach((c) => assert.ok(x + t.w < c[6] - f.cam + 2 || x > c[6] + c[8] - f.cam - 2 || t.y + t.h < c[7] + 2, name + 'beside the picture, not over it: ' + (i + 1)));
  });
  // The last ring is where «La soluzione» starts: in the middle, inside the screen.
  const end = p.look(RUN), r = end.ring;
  assert.ok(Math.abs(r.x - W * (p.tall ? .5 : .73)) < 1 && r.y - r.r > 60 && r.y + r.r < H - 40 && r.w > 10, name + 'the last ring is handed over');
  assert.ok(end.line.slice(-40).every(([x, y]) => Math.abs(Math.hypot(x - end.cam - r.x, y - r.y) - r.r) < 1), name + 'and closed where it says');
  // The same place looks the same on the way back; standing still, nothing runs.
  const one = p.look(1.1); p.look(2); const two = p.look(1.1);
  assert.ok(Math.abs(one.cam - two.cam) < .5 && Math.abs(one.long - two.long) < 2, name + 'it rewinds');
  assert.equal(p.queue.length, 0, name + 'no idle loop');
}

// The four gestures are four: how the first photograph of each comes in.
{
  const p = page(1440, 900), clip = (u, i) => p.look(u).photos.filter((c) => c[1].who === i + '-0');
  assert.equal(clip(-.2, 0).length, 0); assert.equal(clip(.1, 0).length, 1);
  const lift = clip(1.28, 2)[0][7], rest = clip(1.44, 2)[0][7];
  assert.ok(lift > rest + 50, 'the third comes in from below');
  assert.ok(p.look(1.28).photos.filter((c) => c[1].who === '2-1')[0][7] < rest - 50, 'and its other half from above');
}

// Wherever the page is left standing, one of the four is there, whole and
// named; the same with a sentence of their own under each (js/03-rest.js).
let stops = 0;
for (const [W, H] of [[1440, 900], [390, 844]]) for (const who of [false, true]) {
  const p = page(W, H, { rest: true, who });
  for (let u = .02; u <= p.run + 1e-9; u += .06) {
    const f = p.look(u); stops++;
    const whole = [0, 1, 2, 3].some((i) => f.tags[i].every((t) => t === 1) && f.says[i].on && f.photos.filter((c) => c[1].who[0] === String(i) && c[6] - f.cam > -2 && c[6] + c[8] - f.cam < W + 2).length === 2);
    assert.ok(whole, `${W}x${H}: left at ${u.toFixed(2)} it rests on a whole picture`);
  }
  if (who) assert.ok(p.people.every((q) => +q.who.style.opacity === 1), 'their own words come with the second label');
}

// Without motion, or without room, it stands in order: nothing held, nothing hidden.
for (const p of [page(1440, 900, { reduced: true }), page(844, 390)]) {
  assert.ok(!p.sec.classList.contains('is-pinned') && !('data-cover' in p.sec.attrs) && p.queue.length === 0);
  assert.equal(p.win.lastStoryRing(), null);
}

const html = fs.readFileSync(at('index.html'), 'utf8'), pos = (id) => html.indexOf('id="' + id + '"'), pos2 = (f) => html.indexOf('<script src="js/' + f + '.js"');
assert.ok(['fiducia', 'problema', 'casi', 'metodo', 'come-iniziare', 'recensioni', 'domande'].every((id, i, a) => pos(id) > 0 && (!i || pos(a[i - 1]) < pos(id))), 'reviews, problem, stories, solution, how to start, videos, questions');
assert.ok(pos2('03-rest') < pos2('05-ache') && pos2('05-ache') < pos2('09-solution') && pos2('09-solution') < pos2('10-stories') && pos2('10-stories') < pos2('04-ribbon'), 'the scripts load in order');
const list = html.slice(html.indexOf('<ol class="tales__list">'), html.indexOf('</ol>', html.indexOf('<ol class="tales__list">')));
assert.deepEqual([...list.matchAll(/src="assets\/img\/(story-[^"]+)"[^>]*alt="([^"]+)" width="(\d+)" height="(\d+)"/g)].map((m) => [m[1], m[2], +m[3], +m[4]]),
  SIZES.flatMap(([aw, ah, bw, bh], i) => [['story-' + (i + 1) + '-before.webp', `Storia ${i + 1}, prima del percorso`, aw, ah], ['story-' + (i + 1) + '-after.webp', `Storia ${i + 1}, dopo il percorso`, bw, bh]]), 'eight photographs, in order, with their texts and true sizes');
assert.deepEqual([...list.matchAll(/<small>([^<]+)<\/small>/g)].map((m) => m[1]), Array(4).fill(['Prima', 'Dopo']).flat());
assert.ok(!/\[|ph\(|DA COMPLETARE/.test(list), 'what is still missing is not drawn');
console.log(`stories-motion: ${frames} frames at 8 sizes; ribbon and camera only go forward, tip in view, photographs whole, aligned and never stretched, words beside them, ${stops} resting places, chapter mark stepping aside (${aside} frames), last ring handed over, rewind, rest and still versions passed`);

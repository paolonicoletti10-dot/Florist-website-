'use strict';
// Execute the production programme controller with deterministic DOM geometry
// and RAF. This verifies choreography/state; it does not claim browser FPS.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const path = require('node:path'), motion = require('../js/03-programme-geometry.js');
const source = fs.readFileSync(path.join(__dirname, '../js/04-ribbon.js'), 'utf8');
const seamCode = source.slice(source.indexOf('  function seamRun('), source.indexOf('  // Down the phone'));
const stageCode = source.slice(source.indexOf('  var READ ='), source.indexOf('  /* ---------- Real stories:'))
  .replace('var moving=current!==target||tipY!==desired||morph||copyAt!==null;',
    'globalThis.__renderedProcess={current:current,target:target,tipY:tipY,desired:desired,mix:mix,active:active};var moving=current!==target||tipY!==desired||morph||copyAt!==null;');
assert.ok(stageCode.includes('__renderedProcess'), 'state observation is attached to the actual production frame');

function node() {
  const attrs = {}, classes = new Set(), events = {};
  return { style: { setProperty(k, v) { this[k] = v; } }, attrs, children: [], dataset: {}, events, textContent: '',
    classList: { add(k) { classes.add(k); }, remove(k) { classes.delete(k); }, toggle(k, on) { if (on) classes.add(k); else classes.delete(k); }, contains: k => classes.has(k) },
    addEventListener(k, fn) { (events[k] ||= []).push(fn); },
    dispatch(k, event = {}) { (events[k] || []).forEach(fn => fn(event)); },
    focus() { this.focused = true; },
    setAttribute(k, v) { attrs[k] = String(v); }, getAttribute(k) { return attrs[k]; },
    appendChild(n) { this.children.push(n); }, get firstChild() { return this.children[0]; },
    removeChild(n) { this.children.splice(this.children.indexOf(n), 1); }
  };
}
function fixture(W, H, config = {}) {
  const wide = W >= 1180, top = 6400, run = (wide ? 4.2 : 3.8) * H, queue = new Set(), events = {}, resizes = [];
  let now = 1;
  const items = Array.from({length: 4}, () => {
    const li = node(), dot = node(), title = node(), text = node(), body = node();
    dot.classList.add('station');
    li.querySelector = q => ({'.pstep__node': dot, '.pstep__text': text, 'h3': title, '.pstep__text p': body}[q]);
    Object.assign(li, {dot, title, text, body}); return li;
  });
  const sec = node(), pin = Object.assign(node(), {clientHeight: H}), world = node(), under = node(), svg = node();
  const header = 72;
  const head = Object.assign(node(), {offsetTop: header + (wide ? 28 : W < 360 ? 120 : 104), offsetHeight: 220});
  const closing = node(), selector = node(), status = node();
  // The closing copy (eyebrow, two-line title, lead) is about a fifth of a screen tall.
  closing.offsetHeight = Math.round(H * .2);
  const buttons = ['intestino', 'ormoni'].map((name, i) => {
    const b = node(); b.dataset.programme = name; b.tabIndex = i ? -1 : 0;
    b.setAttribute('aria-checked', i ? 'false' : 'true'); return b;
  });
  sec.querySelector = q => ({'.process__pin': pin, '.process__world': world, '.process__under': under,
    '.process__path': svg, '.process__head': head, '.process__end': closing,
    '.programme-switch': selector, '.process__status': status}[q]);
  sec.querySelectorAll = q => q === '.pstep' ? items : q === '[data-programme]' ? buttons : [];
  sec.offsetHeight = run + H;
  const win = {scrollY: config.initial ?? top - 2 * H, innerHeight: H, RiccardoProgrammeMotion: motion,
    addEventListener(k, fn) { (events[k] ||= []).push(fn); }, scrollCalls: 0,
    scrollTo() { this.scrollCalls++; }};
  sec.getBoundingClientRect = () => ({top: top - win.scrollY, bottom: top - win.scrollY + run + H});
  const ticker = {y: win.scrollY, request: fn => queue.add(fn)};
  const context = vm.createContext({window: win, document: {querySelector: q => q === '.process' ? sec : null},
    reduceMotion: !!config.reduced, ticker, performance: {now: () => now}, onPageResize: fn => resizes.push(fn),
    getComputedStyle: () => ({getPropertyValue: key => key === '--header-h' ? String(header) : ''}),
    rel: () => ({top, bottom: top + run + H}),
    el: (name, attr, parent) => { const n = node(); n.tagName = name; Object.assign(n.attrs, attr); if (parent) parent.appendChild(n); return n; }
  });
  vm.runInContext(seamCode + stageCode + '\nthis.api=initProcess();this.processConfig=PROCESS;', context);
  const api = context.api;
  let plan;
  if (api) {
    plan = api.layout({o: {}}, W, wide);
    const route = [], previous = {top: top - 4 * H, bottom: top, V: H, entry: plan.entry, exit: plan.entry, s: .1 * H};
    for (let i = 3; i >= 1; i--) route.push([previous.entry, previous.top - i * previous.s, 40]);
    const next = {top: plan.bottom, bottom: plan.bottom + 7 * H, V: H, entry: wide ? .90 * W : .94 * W, exit: 26, s: .065 * H};
    context.route = route; context.plans = [previous, plan, next]; vm.runInContext('seamRun(route,plans,40)', context);
    assert.equal(plan.joined, true, 'solution-to-method handoff shares one seam');
    assert.equal(next.joined, true, 'method-to-stories handoff shares one seam');
    api.path(route, plan, 40, [81, 57, 79]);
  }
  function flush(dt = 1000 / 60) { now += dt; ticker.y = win.scrollY; const batch = [...queue]; queue.clear(); batch.forEach(fn => fn(now)); }
  function set(p) { win.scrollY = top + p * run; (events.scroll || []).forEach(fn => fn()); }
  function move(p, dt) { set(p); flush(dt); }
  function settle(dt = 1000 / 60) { let n = 0; while (queue.size && n++ < 600) flush(dt); assert.ok(n < 600, 'controller settles without an idle RAF loop'); }
  function active() { return items.flatMap((li, i) => li.classList.contains('is-active') ? [i] : []); }
  function cam() { return Number(world.style.transform?.match(/translate3d\(0,([^p]+)px,0\)/)?.[1] || 0); }
  function band() { return svg.children.find(n => n.tagName === 'path'); }
  function click(choice) { buttons[choice === 'ormoni' ? 1 : 0].dispatch('click'); }
  function key(index, key) { let prevented = false; buttons[index].dispatch('keydown', {key, preventDefault() { prevented = true; }}); return prevented; }
  function state() { return context.__renderedProcess; }
  flush();
  return {api, plan, items, sec, world, closing, selector, status, buttons, svg, under, queue, move, set, flush, settle,
    active, cam, band, click, key, state, top, run, win, header, config: context.processConfig, resizes};
}

const sizes = [[1440,900], [1920,1080], [1280,720], [1180,820], [1440,500], [1024,768], [390,844], [375,667], [320,568], [390,500]];
for (const [W, H] of sizes) {
  const f = fixture(W, H), wide = W >= 1180;
  assert.ok(f.api); assert.equal(f.plan.entry, wide ? W * .50 : W - 26);
  assert.equal(f.plan.exit, W * (wide ? .90 : .94));
  assert.ok(f.items.every(li => !li.dot.classList.contains('station')), 'programme controller owns each node');
  assert.equal(f.svg.children.filter(n => n.tagName === 'path').length, 1, 'one visible band');
  assert.equal(f.under.children.length, 0, 'no duplicated under-track');
  const band = f.band();
  function descendant(n,id){if(n.attrs.id===id)return n;for(const child of n.children){const hit=descendant(child,id);if(hit)return hit;}return null;}
  const ink=descendant(f.svg,'programme-ribbon-reveal');
  assert.ok(ink,'one progressive ink mask owns the visible/future route');
  assert.ok(+ink.children[2].attrs['stop-opacity']>0&&+ink.children[2].attrs['stop-opacity']<.2,'upcoming route remains visible and secondary');
  let previousInk=0;
  for (let i = 0; i < 4; i++) {
    f.move(f.config.arrive[i] + .04); f.settle();
    const painted=+ink.children[1].attrs.offset;
    assert.ok(painted>previousInk,'the coloured passage advances to each next numbered stage');previousInk=painted;
    const inkBefore=ink.children.map(n=>n.attrs.offset);
    assert.deepEqual(f.active(), [i], `${W}×${H}: phase ${i+1} receives primary hierarchy`);
    assert.ok(f.state().tipY >= f.plan.nodes[i].y, 'visible ribbon has actually reached the active node');
    for (let j = 0; j < 4; j++) assert.equal(f.items[j].classList.contains('is-done'), j < i);
    const camera = f.cam(), scroll = f.win.scrollY, before = band.attrs.d;
    const next = i % 2 ? 'intestino' : 'ormoni';
    f.click(next);
    for (let tick = 0; tick < 45; tick++) {
      f.flush();
      assert.equal(f.band(), band, 'liquid switch retains the original SVG path node');
      assert.deepEqual(f.active(), [i], 'switch keeps the same reached phase');
      assert.equal(f.cam(), camera, 'switch cannot move the camera');
      assert.equal(f.win.scrollY, scroll, 'switch preserves page scroll');
      assert.ok(!/NaN|Infinity/.test(band.attrs.d), 'every intermediate path is finite');
      assert.deepEqual(ink.children.map(n=>n.attrs.offset),inkBefore,'morph preserves the drawn/future boundary');
    }
    f.settle();
    assert.notEqual(band.attrs.d, before, 'the existing band genuinely changes shape');
    assert.equal(f.sec.dataset.programme, next);
    assert.equal(f.items[i].title.textContent, motion.data[next].steps[i].title);
    assert.equal(f.items[i].body.textContent, motion.data[next].steps[i].body);
    assert.equal(f.state().mix, next === 'ormoni' ? 1 : 0);
    f.plan.nodes.forEach((n, j) => {
      const expected = next === 'ormoni' ? W - n.x : n.x;
      assert.ok(Math.abs(parseFloat(f.items[j].style['--x']) - expected) < .011, 'node mirrors with its ribbon');
      assert.equal(parseFloat(f.items[j].style['--y']), n.y, 'phase vertical position stays fixed');
    });
    const finalNodeX = parseFloat(f.items[3].style['--x']);
    const finalTextX = finalNodeX + parseFloat(f.items[3].text.style.left);
    const closingX = parseFloat(f.closing.style['--x']), closingWidth = parseFloat(f.closing.style['--tw']);
    const nodeRadius = wide ? 36 : 23;
    assert.ok(Math.abs(closingX - finalTextX) < .011, 'closing line follows the final phase text column in either programme');
    assert.equal(closingWidth, parseFloat(f.items[3].style['--tw']), 'closing and phase-four text have matching width');
    assert.ok(closingX + closingWidth < finalNodeX - nodeRadius || closingX > finalNodeX + nodeRadius,
      'closing text column stays outside the final node and vertical ribbon lane');
    const closingY = parseFloat(f.closing.style['--y']);
    assert.ok(Math.abs(closingY-f.plan.nodes[3].y-(wide?.36:.48)*H) < .001, 'closing copy receives the approved vertical spacing');
    // Below the final phase the band may already lean towards the exit, but
    // stays clear of the closing copy until it has passed below it.
    const arc = motion.sample(motion.route(f.plan, f.state().mix)), half = 20;
    for (let y = closingY; y <= closingY + f.closing.offsetHeight; y += 8) {
      const x = arc.at(arc.atY(y)).x;
      assert.ok(closingX > finalNodeX ? x + half < closingX : x - half > closingX + closingWidth,
        'the outgoing ribbon stays beside the closing copy until it has passed below it');
    }
  }
  assert.equal(f.win.scrollCalls, 0, 'selector never forces scroll');
  f.move(0); f.settle();
  for (let p = 0; p <= 1; p += .009) { f.move(p); assert.ok(f.active().length <= 1, 'at most one active phase during wheel movement'); }
  f.move(1); f.settle();
  assert.ok(+ink.children[1].attrs.offset>(f.plan.worldH+3*f.plan.s)/(f.plan.worldH+6*f.plan.s),'paint reaches beyond the outgoing visible edge');
  assert.equal(f.state().tipY, f.plan.worldH + 3 * f.plan.s, 'ribbon completes the outgoing seam');
  assert.equal(f.cam(), f.plan.camEnd[1]);
  assert.ok(f.closing.classList.contains('is-in'));
  const closingTop = parseFloat(f.closing.style['--y']) + f.cam();
  assert.ok(closingTop >= f.header + 23.5, `${W}×${H}: closing copy stays below the header as stories enter`);
  assert.ok(closingTop + 110 < H - 24, `${W}×${H}: closing copy remains inside the final viewport`);
  for (let i = 3; i >= 0; i--) {
    const beforeInk=+ink.children[1].attrs.offset;
    f.move(f.config.arrive[i] + .04); f.settle();
    assert.ok(+ink.children[1].attrs.offset<beforeInk,'reverse scroll rewinds ink while retaining the faint guide');
    assert.deepEqual(f.active(), [i], 'reverse scroll restores each phase');
  }
  assert.ok(!f.closing.classList.contains('is-in'));
  const stopped = [f.cam(), f.band().attrs.d]; f.flush(); f.flush();
  assert.deepEqual([f.cam(), f.band().attrs.d], stopped); assert.equal(f.queue.size, 0, 'no autoplay or idle RAF');
}

// The two followers have separate response times; a small wheel increment
// stays below the catch-up cap so their different damping can be measured.
const independent = fixture(1440, 900);
independent.move(.22); independent.settle();
const previous = {...independent.state()};
independent.move(.24);
const first = independent.state();
const cameraFraction = (first.current - previous.current) / (first.target - previous.current);
const ribbonFraction = (first.tipY - previous.tipY) / (first.desired - previous.tipY);
assert.ok(cameraFraction > ribbonFraction * 1.7 && cameraFraction < .25, 'camera and ribbon use separate smooth followers');
independent.settle();
function pose(p) { independent.move(p); independent.settle(); return {camera: independent.cam(), ribbon: independent.state().tipY}; }
function ratio(p) { const a = pose(p-.002), b = pose(p+.002); return (b.ribbon-a.ribbon)/(a.camera-b.camera); }
assert.ok(Math.abs(ratio(.21)-ratio(.32)) > .2, 'ribbon pacing differs from the camera rail rather than sharing a single animation cursor');
independent.move(.75);
assert.ok(Math.abs(independent.state().tipY-independent.state().desired) <= .18*independent.plan.V, 'fast scrolling bounds ribbon lag to the visible composition');
independent.settle();

// Reverse a switch midway twice. Last intent wins; it starts from the shape
// already rendered instead of jumping to the previous endpoint.
const rapid = fixture(390, 844); rapid.move(.42); rapid.settle();
const camera = rapid.cam(), band = rapid.band();
rapid.click('ormoni'); for (let i=0;i<13;i++) rapid.flush();
const partial = rapid.state().mix, partialD = band.attrs.d;
assert.ok(partial > 0 && partial < 1);
rapid.click('intestino');
assert.equal(band.attrs.d, partialD, 'retargeting itself does not replace or reset the visible path');
rapid.flush(1);
assert.ok(Math.abs(rapid.state().mix-partial) < .001, 'interrupted switch resumes from its current curve');
for (let i=0;i<7;i++) rapid.flush();
rapid.click('ormoni'); rapid.settle();
assert.equal(rapid.state().mix, 1); assert.equal(rapid.sec.dataset.programme, 'ormoni');
assert.equal(rapid.cam(), camera); assert.deepEqual(rapid.active(), [1]); assert.equal(rapid.band(), band);
assert.equal(rapid.buttons[1].attrs['aria-checked'], 'true'); assert.equal(rapid.buttons[0].attrs['aria-checked'], 'false');
assert.equal(rapid.buttons[1].tabIndex, 0); assert.equal(rapid.buttons[0].tabIndex, -1);
assert.ok(rapid.status.textContent.startsWith('Ormoni e dimagrimento'));
assert.equal(rapid.queue.size, 0);

// Keyboard and native reduced-motion/short-height layouts retain both plans.
for (const f of [fixture(390,844,{reduced:true}), fixture(844,390)]) {
  assert.equal(f.api, null); assert.equal(f.queue.size, 0);
  assert.equal(f.items[0].title.textContent, motion.data.intestino.steps[0].title);
  assert.equal(f.key(0,'ArrowRight'), true); assert.ok(f.buttons[1].focused);
  assert.equal(f.sec.dataset.programme, 'ormoni'); assert.equal(f.items[3].body.textContent, motion.data.ormoni.steps[3].body);
  assert.equal(f.key(1,'Home'), true); assert.equal(f.sec.dataset.programme, 'intestino');
  assert.equal(f.key(0,'End'), true); assert.equal(f.sec.dataset.programme, 'ormoni');
  assert.equal(f.key(1,'ArrowLeft'), true); assert.equal(f.sec.dataset.programme, 'intestino');
  assert.equal(f.key(0,'Tab'), false); assert.equal(f.queue.size, 0, 'static selection starts no animation');
  assert.equal(f.win.scrollCalls, 0);
}
const restored = fixture(1440,900,{initial:6400+.42*4.2*900}); restored.settle();
assert.deepEqual(restored.active(), [1], 'deep reload starts at the requested phase');
restored.move(2); assert.equal(restored.queue.size, 0, 'offscreen jump sleeps');
function cadence(hz) {
  const f=fixture(1440,900); f.move(.22); f.settle(); f.set(.5);
  for(let i=0;i<hz/2;i++)f.flush(1000/hz);
  return [f.cam(),f.state().tipY];
}
const thirty = cadence(30), fast = cadence(120);
thirty.forEach((value,i)=>assert.ok(Math.abs(value-fast[i])<1, '30/120 Hz cadence produces the same visible pose'));
console.log('process-motion: 10 viewport plans; compact closing clear of the header, one liquid band, mirrored nodes, preserved phase/camera, rapid reversal, independent pacing and lag, continuous seams, keyboard/static fallbacks, rewind, sleep, restored scroll and 30/120 Hz passed');

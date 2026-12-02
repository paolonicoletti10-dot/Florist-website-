'use strict';
// Actual initKnot/initProblemTone with deterministic sticky-layout and RAF
// mocks. Tests choreography and geometry; not browser/GPU performance.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ZoomMotion = require('../js/01-scroll-motion.js');
const source = fs.readFileSync(path.join(__dirname, '../js/04-ribbon.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../css/styles.css'), 'utf8');
const block = source.slice(source.indexOf('  var KNOT = {'), source.indexOf('  /* ---------- Problem: the stage ---------- */'));
const headerCode = source.slice(source.indexOf('  var headerTone ='), source.indexOf('  // Phones fire'));
function classes(initial = []) {
  const set = new Set(initial);
  return { add: n => set.add(n), contains: n => set.has(n), toggle(n, on) { on ? set.add(n) : set.delete(n); } };
}
function styles() {
  return { writes: 0, setProperty(name, value) { this[name] = value; this.writes++; }, removeProperty(name) { delete this[name]; } };
}
function rig({ reduced = false, initialHold = 0, initialKnot = 0, phone = false } = {}) {
  let clock = 0, playerOptions, resizeCalls = 0, requests = 0;
  const g = { H: phone ? 800 : 1000, W: phone ? 390 : 1900, top: 1000, problemHeight: 6000 };
  const queue = new Set(), microtasks = [], events = {}, pageCallbacks = [], layoutCallbacks = [], tones = {}, headerChanges = [];
  const win = { innerWidth: g.W, scrollY: g.top + initialHold * g.H * 2,
    RiccardoZoomMotion: ZoomMotion, addEventListener(name, fn) { (events[name] ||= []).push(fn); } };
  const rect = (top, left, width, height) => ({ top, left, width, height, bottom: top + height, right: left + width });
  const canvas = {}, zoom = { style: styles() }, fill = { style: styles() }, depth = { style: styles() };
  const beats = [{ style: styles() }, { style: styles() }], around = Array.from({length:5},()=>({style:styles()}));
  const scene = {style:styles()};
  function sceneMatrix() {
    const t=scene.style.transform||'',translation=t.match(/translate(?:3d)?\(\s*([-+.\d]+)px,\s*([-+.\d]+)px/),sc=t.match(/scale\(([-+.\d]+)\)/);
    const origin=(scene.style.transformOrigin||'50% 50%').split(/\s+/);
    const unit=(v,size)=>String(v).endsWith('%')?parseFloat(v)/100*size:parseFloat(v)||0;
    return {x:translation?+translation[1]:0,y:translation?+translation[2]:0,scale:sc?+sc[1]:1,ox:unit(origin[0],g.W),oy:unit(origin[1],g.H-72)};
  }
  function stageTop() { return box.classList.contains('is-holding-handoff')?0:Math.min(Math.max(g.top-win.scrollY,0),g.top-win.scrollY+g.H*2); }
  function worldRect(left,top,width,height) {
    const m=sceneMatrix();return rect(stageTop()+72+m.y+m.oy+(top-m.oy)*m.scale,m.x+m.ox+(left-m.ox)*m.scale,width*m.scale,height*m.scale);
  }
  scene.getBoundingClientRect=()=>worldRect(0,0,g.W,g.H-72);
  scene.querySelector=s=>s==='.knot__depth'?depth:null;
  scene.querySelectorAll=()=>around;
  const art = { getBoundingClientRect: () => {
    const aw=Math.min(g.W*(phone?1.4:.45),g.H*.72),ah=aw*816/1440;
    return worldRect((g.W-aw)/2,g.H*.25-72,aw,ah);
  }};
  const stage = { get clientHeight() { return g.H; }, getBoundingClientRect: () => rect(stageTop(), 0, g.W, g.H) };
  const box = { classList: classes(), get offsetHeight() { return g.H * 3; }, getBoundingClientRect: () => rect(g.top - win.scrollY, 0, g.W, g.H * 3),
    querySelector: s => ({ '.knot__canvas': canvas, '.knot__stage': stage, '.knot__fill': fill, '.knot__art': art, '.knot__zoom': zoom, '.knot__scene':scene, '.knot__depth':depth })[s],
    querySelectorAll:s=>s==='.knot__beat'?beats:around };
  function problemTop() { return g.top + box.offsetHeight + (parseFloat(problem.style['--knot-overlap']) || -g.H * .08); }
  const problem = { classList: classes(), style: styles(), attrs:{}, getAttribute(k){return this.attrs[k]??null;}, get offsetHeight() { return g.problemHeight; },
    getBoundingClientRect: () => rect(problemTop() - win.scrollY, 0, g.W, g.problemHeight) };
  const header = { offsetHeight: 72, classList: classes() };
  const toggleHeader = header.classList.toggle;
  header.classList.toggle = (name,on) => { toggleHeader(name,on); headerChanges.push({ clock, name, on }); };
  const ticker = { y: win.scrollY, request: fn => queue.add(fn) };
  const context = vm.createContext({ window: win, document: { querySelector: s => ({ '.knot': box, '.problem': problem, '.site-header': header })[s],fonts:{ready:{then(){}}} },
    reduceMotion: reduced, ticker, performance: { now: () => clock }, RiccardoZoomMotion: ZoomMotion,
    queueMicrotask: fn => microtasks.push(fn), recordTone: (key, value) => { tones[key] = value; },
    onPageResize: fn => pageCallbacks.push(fn), onLayoutResize: fn => layoutCallbacks.push(fn),
    framePlayer: (settings, options) => { playerOptions = options; options.onMove(initialKnot); return { request: () => requests++, resize: () => resizeCalls++ }; } });
  vm.runInContext(headerCode + '\nvar originalHeaderSet=headerTone.set;headerTone.set=function(key,value){recordTone(key,value);originalHeaderSet(key,value);};\n' + block + '\nthis.knot = initKnot();this.settings=KNOT;', context);
  problem.classList.add('is-staged');
  vm.runInContext('initProblemTone();', context);
  function tick() { clock += 1000 / 60; ticker.y = win.scrollY; const q = [...queue]; queue.clear(); q.forEach(fn => fn(clock)); while(microtasks.length) microtasks.shift()(); }
  function settle() { for (let n = 0; n < 1200 && queue.size; n++) tick(); assert.equal(queue.size, 0, 'RAF sleeps after settling'); }
  function scroll(hold) { win.scrollY = g.top + g.H * 2 * hold; (events.scroll || []).forEach(fn => fn()); }
  function resize() { win.innerWidth = g.W; layoutCallbacks.forEach(fn => fn()); pageCallbacks.forEach(fn => fn()); }
  return { g, box, problem, zoom, fill, depth, scene, art, stage, around, beats, settings:context.settings, sceneMatrix, tones, headerChanges, headerDark:()=>header.classList.contains('is-dark'), tick, settle, scroll, resize, problemTop, refresh: () => context.knot.refresh(),
    reveal: () => Number(problem.style['--knot-reveal']), knot: value => playerOptions.onMove(value),
    progress: () => playerOptions.progress(win.scrollY), pinned: () => Math.max(0, problemTop() - win.scrollY),
    get queued() { return queue.size; }, get requests() { return requests; }, get resizeCalls() { return resizeCalls; } };
}
function near(a, b, label, tolerance = 1e-8) { assert.ok(Math.abs(a - b) < tolerance, `${label}: ${a} vs ${b}`); }
for (const phone of [false, true]) {
  const r = rig({ phone }); r.settle();
  assert.ok(r.problem.classList.contains('has-knot-handoff'));
  near(r.problemTop(), r.g.top + r.g.H * 2 * .88, 'problem begins at the dive/fade boundary');
  r.scroll(.88); r.settle();
  near(r.pinned(), 0, 'flower stage already pinned before reveal');
  near(r.reveal(), 0, 'unfinished fade cannot expose problem wall');
  assert.equal(r.problem.classList.contains('is-knot-visible'), false);
  r.scroll(.95);
  let visibleFrames = 0;
  for (let n = 0; n < 1200 && r.queued; n++) {
    r.tick();
    const f = r.reveal(), knot = Number(r.zoom.style.opacity);
    near(f + knot, 1, 'both sides share the exact same rendered fade');
    if (f > 0) { visibleFrames++; near(r.pinned(), 0, 'no blank unpinned reveal'); assert.ok(r.problem.classList.contains('is-knot-visible')); }
  }
  assert.ok(visibleFrames > 5, 'reveal spans frames');
  near(r.reveal(), 1, 'flower fully visible when knot disappears');
  near(Number(r.zoom.style.opacity), 0, 'knot dissolved');
  assert.equal(r.headerDark(), true);
  r.scroll(.7); r.tick();
  assert.ok(r.reveal() > 0, 'reverse fades continuously rather than hiding at raw target');
  r.settle(); near(r.reveal(), 0, 'reverse hides problem before zoom retracts');
  assert.equal(r.progress(), 0, 'knot stays tied during reverse dive');
  r.scroll(.2); r.settle(); assert.ok(r.progress() > 0, 'reverse releases knot after dive');
  // Repeat page measurements do not re-write overlap or alter geometry.
  const before = r.problem.style.writes, top = r.problemTop();
  for (let n = 0; n < 4; n++) { r.resize(); r.settle(); }
  assert.equal(r.problem.style.writes, before, 'repeat measurement has no style feedback');
  near(r.problemTop(), top, 'stable repeated overlap');
  r.g.H -= 150; r.g.W -= phone ? 20 : 200; r.resize(); r.settle();
  near(r.problemTop(), r.g.top + r.g.H * 2 * .88, 'resized overlap follows stage height', .011);
}
const waiting = rig({ initialHold: 1, initialKnot: .4 }); waiting.settle();
near(waiting.reveal(), 0, 'slow knot frames hold both camera and flower');
waiting.knot(0); waiting.settle(); near(waiting.reveal(), 1, 'ready knot permits coordinated reveal');
const restored = rig({ initialHold: .97 }); restored.tick();
near(restored.reveal(), 1, 'restored scroll shows flower immediately, no replay');
near(restored.pinned(), 0, 'restored stage is pinned');
restored.scroll(6); restored.settle(); assert.equal(restored.headerDark(), false, 'tone released after problem');
// The real stage assigns its height AFTER initKnot. Its explicit callback
// refreshes cached bounds even when ResizeObserver does not exist.
const lateHeight = rig({ initialHold: .97 }); lateHeight.settle();
lateHeight.g.problemHeight = 10000;
lateHeight.refresh(); lateHeight.scroll(5.4); lateHeight.settle();
assert.equal(lateHeight.headerDark(), true, 'post-layout refresh includes final problem height without ResizeObserver');
lateHeight.g.problemHeight = 3000;
lateHeight.resize(); lateHeight.refresh(); lateHeight.settle();
assert.equal(lateHeight.headerDark(), false, 'post-resize stage callback updates the header exit without ResizeObserver');
const reduced = rig({ reduced: true, initialHold: .97 }); reduced.settle();
assert.equal(reduced.problem.classList.contains('has-knot-handoff'), false);
assert.equal(reduced.problem.style['--knot-overlap'], undefined);
assert.equal(reduced.problem.style['--knot-reveal'], undefined);
assert.equal(reduced.zoom.style.transform, 'none');
assert.ok(css.includes('.problem.is-staged.has-knot-handoff'), 'CSS is conditional on staged handoff only');
const boot = source.slice(source.indexOf('  function init() {'));
assert.ok(boot.indexOf('var knot = initKnot();') < boot.indexOf('var problem = initStage(knot && knot.refresh);'), 'overlap precedes stage measurement');
assert.ok(boot.indexOf('var problem = initStage(knot && knot.refresh);') < boot.indexOf('initRibbon('), 'ribbon measures final stage geometry');
const stageLayout = source.slice(source.indexOf('  function initStage(onLayout)'), source.indexOf('  /* ---------- Frame sequences played by the scroll ---------- */'));
assert.ok(stageLayout.indexOf('sec.style.height =') < stageLayout.indexOf('if (onLayout) onLayout();'), 'stage callback runs after the final height assignment');
// Pure pose: align before most enlargement, then keep a fixed destination.
assert.equal(typeof ZoomMotion.inwardPose,'function');
for(const maximum of [1,2,40,100]) {
  let previous=ZoomMotion.inwardPose(0,maximum,false);
  assert.equal(previous.scale,1);assert.equal(previous.depth,0);assert.equal(previous.align,0);assert.equal(previous.shade,0);assert.equal(previous.context,1);
  for(let n=1;n<=100;n++) {
    const p=n/100,pose=ZoomMotion.inwardPose(p,maximum,false);
    assert.ok(Object.values(pose).every(Number.isFinite),'finite camera pose');
    assert.ok(pose.align>=previous.align&&pose.depth>=previous.depth&&pose.scale>=previous.scale&&pose.shade>=previous.shade&&pose.context<=previous.context,'controlled monotonic camera and atmosphere');
    assert.ok(pose.scale<=maximum+1e-10&&pose.shade<=1&&pose.context>=0);
    if(p>=.22)assert.equal(pose.align,1,'destination is framed before sustained immersion');
    if(p<=.22)assert.ok(pose.depth<.04,'less than 4% of log-scale before alignment completes');
    const reducedPose=ZoomMotion.inwardPose(p,maximum,true);
    assert.equal(reducedPose.depth,0);assert.equal(reducedPose.align,0);assert.equal(reducedPose.scale,1);assert.equal(reducedPose.shade,0);
    previous=pose;
  }
  assert.equal(previous.scale,maximum);assert.equal(previous.shade,1);assert.equal(previous.context,0);
}
function moveDive(r,p) {r.scroll(r.settings.dive[0]+p*(r.settings.dive[1]-r.settings.dive[0]));r.settle();}
function targetPoint(r) {const ar=r.art.getBoundingClientRect(),T=r.settings.target;return [ar.left+ar.width*T[0],ar.top+ar.height*T[1]];}
for(const phone of [false,true]) {
  const r=rig({phone});r.settle();
  assert.deepEqual(Array.from(r.settings.target),[.500,.500,.039],'camera targets the reviewed dark fold');
  moveDive(r,.10);near(r.sceneMatrix().scale,1,'initial move reframes without enlarging',1e-6);
  assert.equal(r.zoom.style.transform,'none','frame layer never flies forward independently');
  assert.ok(r.around.every(n=>Number(n.style.opacity)>0),'surrounding scene supplies context during entry');
  for(const p of [.22,.45,.72,1]) {
    moveDive(r,p);const point=targetPoint(r);
    near(point[0],r.g.W/2,'inner fold remains at horizontal viewport centre',.002);
    near(point[1],r.g.H/2,'inner fold remains at vertical viewport centre',.002);
    assert.equal(r.zoom.style.transform,'none','one camera transforms the whole scene');
    near(Number(r.depth.style.opacity),ZoomMotion.inwardPose(p,1,false).shade,'depth veil follows camera progress',.0001);
    const pose=r.scene.style.transform,origin=r.scene.style.transformOrigin,core=r.zoom.style['--knot-core-x'];
    for(let n=0;n<3;n++){r.resize();r.settle();}
    assert.equal(r.scene.style.transform,pose,'repeat measurement at partial/full dive preserves camera pose');
    assert.equal(r.scene.style.transformOrigin,origin,'no transformed-bounds feedback');
    assert.equal(r.zoom.style['--knot-core-x'],core,'fold gradient retains its physical size');
  }
  assert.equal(r.reveal(),0,'full immersion precedes flower reveal');
  assert.equal(Number(r.depth.style.opacity),1);assert.equal(Number(r.fill.style.opacity),1,'dark atmosphere is established before dissolve');
  const fullScale=r.sceneMatrix().scale;r.scroll(.95);
  for(let n=0;n<1200&&r.queued;n++) {r.tick();near(r.reveal()+Number(r.zoom.style.opacity),1,'shade and frame layer share outgoing opacity');near(r.sceneMatrix().scale,fullScale,'camera remains at full depth throughout dissolve',1e-6);}
  near(r.reveal(),1,'flower fully replaces shaded knot');
  r.scroll(.70);r.settle();assert.equal(r.reveal(),0);assert.ok(r.sceneMatrix().scale<fullScale,'reverse retreats from fixed inner fold');
  moveDive(r,.45);r.g.W-=phone?24:160;r.resize();r.settle();const resized=targetPoint(r);
  near(resized[0],r.g.W/2,'width resize keeps fold centred',.002);near(resized[1],r.g.H/2,'width resize keeps vertical aim',.002);
  r.g.H-=90;r.resize();r.settle();const reheight=targetPoint(r);near(reheight[0],r.g.W/2,'height resize keeps horizontal aim',.002);near(reheight[1],r.g.H/2,'height resize keeps vertical aim',.002);
  r.scroll(-.1);r.tick();assert.equal(r.scene.style.transform,'none','jump above knot releases world transform');assert.ok(!r.box.classList.contains('is-holding-handoff'));
}
assert.equal(reduced.scene.style.transform,'none');assert.equal(Number(reduced.depth.style.opacity),0);
const headerExit=rig({initialHold:.97});headerExit.problem.attrs['data-dark-until']='400';headerExit.refresh();headerExit.settle();headerExit.scroll(1.2);headerExit.settle();assert.equal(headerExit.headerDark(),false,'rendered handoff respects desk header exit');
// Entry must respond from its first rendered frame: the former phase>.03
// deadband held for ten frames, then jumped about 6px into alignment.
for(const phone of [false,true]) {
  const entry=rig({phone});entry.settle();entry.scroll(.8);
  entry.tick();let m=entry.sceneMatrix();
  assert.notEqual(entry.scene.style.transform,'none','first wheel-response frame starts alignment');
  assert.ok(Math.hypot(m.x,m.y)<.05,'first alignment increment is subpixel, with no deadband jump');
  assert.equal(m.scale,1,'alignment begins before scene enlargement');
  let previous=m,largestEarlyStep=0;
  for(let i=1;i<10;i++) {
    entry.tick();m=entry.sceneMatrix();
    largestEarlyStep=Math.max(largestEarlyStep,Math.hypot(m.x-previous.x,m.y-previous.y));previous=m;
  }
  assert.ok(largestEarlyStep<2,'early alignment builds continuously instead of jumping after a threshold');
  assert.equal(entry.progress(),0,'independent readiness gate keeps knot tied during entry');
  entry.scroll(.2);entry.settle();assert.ok(entry.progress()>0,'reverse still releases the frame sequence');
}
// The real header controller sees one continuous owner across knot/flower.
for(const phone of [false,true]) {
  const r=rig({phone});r.settle();r.scroll(.95);
  let darkStarted=false;
  for(let n=0;n<1200&&r.queued;n++) {
    r.tick();if(r.headerDark())darkStarted=true;
    if(darkStarted)assert.ok(r.headerDark(),'header never flashes light during forward dissolve');
  }
  assert.deepEqual(r.headerChanges.map(c=>c.on),[true],'one tone switch through whole knot/flower entry');
  r.resize();r.settle();assert.deepEqual(r.headerChanges.map(c=>c.on),[true],'same-geometry remeasure preserves header');
  r.g.H+=80;r.resize();r.settle();assert.ok(r.headerDark(),'viewport resize keeps header dark over the handoff');
  r.scroll(.95);r.settle();r.scroll(.2);r.settle();
  assert.deepEqual(r.headerChanges.map(c=>c.on),[true,false],'one reverse switch with no disappearing/reappearing pulse');
  const unique=new Set(r.headerChanges.map(c=>c.clock));assert.equal(unique.size,r.headerChanges.length,'at most one header mutation per rendered frame');
  assert.equal(r.tones.handoff,undefined);assert.equal(r.tones.knot,undefined,'enhanced scenes have one coverage owner');
  r.scroll(-.2);r.settle();assert.ok(!r.headerDark(),'header is light after returning above knot');
}
console.log('knot-immersion: actual scene camera keeps reviewed fold centred, aligns before enlargement, shares depth/dissolve, reverses, survives transformed remeasure/resize and respects reduced motion');
console.log('knot-handoff: desktop/mobile alignment, shared reveal, reverse, load gate, restore, stable resize, header and reduced-motion passed');

'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const s = fs.readFileSync(require('node:path').join(__dirname, '../js/04-ribbon.js'), 'utf8');
const geometryCode = s.slice(s.indexOf('  function spline('), s.indexOf('  function paint('));
const stageCode = s.slice(s.indexOf('  var READ ='), s.indexOf('  /* ---------- Testimonial videos'))
  .replace('var t = o.timeline(K, kEnd, g);', 'var t = o.timeline(K, kEnd, g); globalThis.__taleTimeline = t;');
const seamCode = s.slice(s.indexOf('  function seamRun('), s.indexOf('  // Down the phone'));
function node() {
  const values = {}, cl = new Set();
  const events={};
  return { style: { setProperty(k,v) { this[k]=v; } }, attrs: values, children: [], dataset:{}, events,
    addEventListener(k,fn){(events[k]??=[]).push(fn);},
    dispatch(k){(events[k]||[]).forEach(fn=>fn());},
    classList: {add(k) {cl.add(k);}, toggle(k,on) {if(on)cl.add(k);else cl.delete(k);}, contains:k=>cl.has(k)},
    setAttribute(k,v) {values[k]=v;}, hasAttribute(k) {return k in values;}, removeAttribute(k) {delete values[k];},
    appendChild(n) {this.children.push(n);}, get firstChild(){return this.children[0];},removeChild(n){this.children.splice(this.children.indexOf(n),1);} };
}
function fixture(W,H,config={}) {
  const top=2400, queue=new Set(), events={}, layouts=[];
  let now=1, geo, tip=0, fullTip=0;
  const sourceSizes=[[[506,1048],[504,1048]],[[402,858],[345,858]],[[359,912],[361,912]],[[430,668],[430,668]]];
  const items=sourceSizes.map(sizes=>{
    const li=node(), nd=node(), media=node();
    const shots=sizes.map(([w,h])=>{const sh=node(),im=node();im.attrs.width=w;im.attrs.height=h;im.getAttribute=k=>im.attrs[k];sh.querySelector=()=>im;return sh;});
    li.querySelector=q=>({'.tale__media':media,'.tale__node':nd}[q]);
    li.querySelectorAll=q=>q==='img'?shots.map(sh=>sh.querySelector()):shots;
    li.shots=shots;li.nd=nd;return li;
  });
  const sec=node(), pin=Object.assign(node(),{clientHeight:H}), track=node(), under=node(), svg=node(),head=node(),counter=node();
  const voice=config.voices?node():null, cube=node(), focus=node(), wash=node(), nav=node(), prev=node(), next=node();
  const faces=Array.from({length:4},(_,i)=>{const face=node(),button=node(),video={pauses:0,pause(){this.pauses++;}};face.video=video;face.querySelector=q=>i>0?(q==='video'?video:q==='.vid'?button:null):null;return face;});
  if(voice){voice.querySelector=q=>({'.voices__cube':cube,'.voices__focus':focus,'.voices__heading':node(),'.voices__nav':nav,'[data-voice-caption]':node(),'[data-voice-prev]':prev,'[data-voice-next]':next}[q]);voice.querySelectorAll=()=>faces;}
  // (The gallery holds one more screen while the next section covers it.)
  const height=(config.voices?7:4)*H+H, run=height-2*H;
  sec.querySelector=q=>({'.tales__pin':pin,'.tales__track':track,'.tales__under':under,'.tales__path':svg,'.tales__head':head,'[data-story-position]':counter,'.voices':voice,'.tales__isolation':wash}[q]);
  sec.querySelectorAll=()=>items; sec.offsetHeight=height;
  const win={scrollY:config.initial??top-H*2,innerHeight:H,addEventListener(k,fn){(events[k]??=[]).push(fn);},scrollTo(o){this.requested=o;this.scrollY=o.top;(events.scroll||[]).forEach(fn=>fn());}};
  sec.getBoundingClientRect=()=>({top:top-win.scrollY,height,bottom:top-win.scrollY+height});
  const ticker={y:win.scrollY,request:fn=>queue.add(fn)};
  const context=vm.createContext({window:win,document:{querySelector:()=>sec},performance:{now:()=>now},reduceMotion:!!config.reduced,ticker,
    onPageResize:fn=>layouts.push(fn),getComputedStyle:()=>({getPropertyValue:()=>W>=1180?'72':'64'}),
    rel:()=>({top,bottom:top+height}),CORAL:[217,119,99],
    blend:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),
    el:(name,attr,parent)=>{const n=node();n.attrs={...attr};if(parent)parent.appendChild(n);return n;},
    paint:(_,g)=>{geo=g;fullTip=g.count-1;return{reveal:v=>tip=v};},
    tipForY:(prefix,y)=>{const i=prefix.findIndex(x=>x>y);return i<0?prefix.length:i;}
  });
  if(config.voices)vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../js/02-offer-testimonials.js'),'utf8'),context);
  vm.runInContext(geometryCode+seamCode+stageCode+'\nthis.api=initTales();',context);
  const api=context.api;
  let plan;
  if(api) {
    plan=api.layout({o:{}},W,W>=1180);
    // As on the page (wideRoute in js/04-ribbon.js): the ribbon joins from
    // past the left edge, the first photographs stand well inside.
    if(W>=760){plan.entry=-3*plan.seamW;plan.fromLeft=true;}
    const route=[];
    for(let i=3;i>=1;i--)route.push([plan.entry,plan.top-i*plan.s,40]);
    // A following process at the matching seam exercises real seamRun.
    const next={top:plan.bottom,bottom:plan.bottom+5*H,entry:plan.exit,exit:26,s:H*.1};
    context.route=route;context.plans=[plan,next];vm.runInContext('seamRun(route,plans,40)',context);
    assert.equal(next.joined,true,'stories/process share one seam');
    api.path(route,plan,40,[74,40,62]);
  }
  function flush(dt=1000/60){now+=dt;ticker.y=win.scrollY;let batch=[...queue];queue.clear();batch.forEach(fn=>fn(now));}
  function set(p){win.scrollY=top+p*run;(events.scroll||[]).forEach(fn=>fn());}
  function move(p,dt){set(p);flush(dt);}
  function settle(dt=1000/60){let n=0;while(queue.size&&n++<500)flush(dt);assert.ok(n<500,'settles, no permanent RAF');}
  function camXY(){return (track.style.transform?.match(/translate3d\(([^p]+)px,([^p]+)px/)||[]).slice(1).map(Number);}
  function cam(){return camXY()[0]||0;}
  function active(){return items.flatMap((li,i)=>li.classList.contains('is-active')?[i]:[]);}
  flush();return {api,plan,items,sec,queue,move,set,flush,settle,cam,camXY,active,timeline:context.__taleTimeline,tip:()=>tip,fullTip:()=>fullTip,geo:()=>geo,top,counter,layouts,voice,cube,focus,wash,nav,prev,next,faces,win,run};
}
function verifyPhotoRoute(f,H) {
  const anchors=f.plan.stories.flatMap(st=>Array.from(st.anchors));
  const K=anchors.map(a=>f.geo().nearest(a.x,a.y));
  f.plan.stories.slice(0,-1).forEach((st,i)=>{
    const within=st.shots[1].x-(st.shots[0].x+st.shots[0].width);
    const between=f.plan.stories[i+1].left-st.right;
    assert.ok(between>within,'separate photo pairs have more space than their before/after gap');
  });
  f.plan.stories.forEach(st=>st.anchors.forEach((a,j)=>{
    const sh=st.shots[j];
    assert.ok(a.x>=sh.x&&a.x<=sh.x+sh.width&&a.y>=sh.top&&a.y<=sh.top+sh.height,'ribbon visits the real photo bounds');
    if(j)assert.ok(sh.x+sh.width-a.x<sh.width*.2&&sh.top+sh.height-a.y<sh.height*.1,'ribbon grazes the after-photo edge');
  }));
  anchors.forEach((a,i)=>{
    const p=f.geo().frames[K[i]];
    assert.ok(Math.hypot(p.x-a.x,p.y-a.y)<=p.w/2,'rendered ribbon band reaches every photo anchor');
    if(i){assert.ok(a.x>anchors[i-1].x,'anchors advance through the field');assert.ok(K[i]>K[i-1],'route reaches each photograph once in order');}
  });
  const piece=f.geo().frames.slice(K[0],K[K.length-1]+1);
  piece.slice(1).forEach((p,i)=>assert.ok(p.x>=piece[i].x-.01,'continuous photo path has no horizontal loopback'));
  const ys=piece.map(p=>p.y);assert.ok(Math.max(...ys)-Math.min(...ys)>H*.3,'ribbon follows the scattered vertical field');
}
function pose(f,p) { f.move(p);f.settle();return {cam:f.camXY(),tip:f.tip()}; }
function verifyIndependentTravel(f,W,H,voices=false) {
  const start=voices?.009:.018,end=voices?.5:.91,visits=f.plan.ribbonVisits;
  assert.equal(visits.length,8,'independent ribbon visits all eight photographs');
  const anchors=f.plan.stories.flatMap(st=>Array.from(st.anchors));
  visits.forEach((v,i)=>{
    assert.ok(v.p>start&&v.p<(voices?.5:.97),'photo visits occur before offer/exit');
    if(i)assert.ok(v.p>visits[i-1].p&&v.k>visits[i-1].k,'each source photo reached once in order');
    assert.equal(v.k,f.geo().nearest(anchors[i].x,anchors[i].y),'visit is anchored to actual photograph');
  });
  const intervals=visits.slice(1).map((v,i)=>v.p-visits[i].p);
  assert.ok(Math.max(...intervals)/Math.min(...intervals)>1.3,'ribbon timing is deliberately irregular');
  const pairGaps=f.plan.stories.map(st=>st.shots[1].x-st.shots[0].x-st.shots[0].width);
  assert.ok(new Set(pairGaps.map(x=>x.toFixed(2))).size>=3,'close pairs use varied spacing');

  // Sample actual settled renderer output, not a parallel implementation of
  // talesCruise. Every interior camera step advances; no photo/node pauses.
  const samples=[];
  for(let i=0;i<=100;i++)samples.push(pose(f,start+(end-start)*i/100));
  for(let i=1;i<samples.length;i++) {
    assert.ok(samples[i].cam[0]<samples[i-1].cam[0],'camera progresses continuously along rail');
    assert.ok(samples[i].cam[1]<=samples[i-1].cam[1],'vertical camera travel never reverses');
  }
  const cruise=samples.slice(22,75).map((x,i)=>samples[i+21].cam[0]-x.cam[0]);
  assert.ok(Math.max(...cruise)-Math.min(...cruise)<.003,'middle camera speed stays even across ribbon slow/fast passages');
  const entryStep=samples[1].cam[0]-samples[0].cam[0],exitStep=samples[100].cam[0]-samples[99].cam[0];
  assert.ok(Math.abs(entryStep)<cruise[0]*.05&&Math.abs(exitStep)<cruise[0]*.05,'camera eases into and out of its continuous rail');

  function speed(p,e=.0002){const a=pose(f,p-e),b=pose(f,p+e);return {camera:(a.cam[0]-b.cam[0])/(2*e),ribbon:(b.tip-a.tip)/(2*e)};}
  const slow=visits.map(v=>speed(v.p));
  const fast=visits.slice(1).map((v,i)=>speed((v.p+visits[i].p)/2));
  // From the left it runs through the first photograph in one even stretch
  // (a pause there followed a burst), so the slow passages start at the second.
  const paced=f.plan.fromLeft?1:0;
  slow.forEach((v,i)=>{
    assert.ok(v.ribbon>0,'ribbon creeps through each photo rather than freezing');
    // Fallback intentionally finishes the final edge after its camera exit.
    if(i>=paced&&visits[i].p<end-.01)assert.ok(v.camera>Math.abs(f.plan.camEnd[0])*.2,'camera keeps moving while ribbon slows');
  });
  fast.forEach((v,i)=>i<paced||assert.ok(v.ribbon>Math.max(slow[i].ribbon,slow[i+1].ribbon)*3,'ribbon accelerates clearly between neighbouring slow passages'));
  assert.ok(Math.max(...slow.map(x=>x.ribbon))/Math.min(...slow.map(x=>x.ribbon))>1.25,'slow passages have varied pacing');

  // Every production timing join has continuous position and velocity.
  // Observing the generated timeline adds no alternative motion model.
  const keys=f.timeline.tip;
  keys.forEach((k,i)=>{if(i)assert.ok(k[0]>keys[i-1][0],'timing keys strictly advance');});
  for(let i=1;i<keys.length-1;i++){
    const p=keys[i][0],e=Math.min(p-keys[i-1][0],keys[i+1][0]-p)*.0001;
    const a=pose(f,p-e).tip,b=pose(f,p).tip,c=pose(f,p+e).tip;
    assert.ok(a<=b+1e-7&&b<=c+1e-7,'ribbon never overshoots or rewinds across a timing join');
    // Second-order one-sided estimates remove acceleration bias at zero-velocity joins.
    const aa=pose(f,p-2*e).tip,cc=pose(f,p+2*e).tip;
    const left=(3*b-4*a+aa)/(2*e),right=(-3*b+4*c-cc)/(2*e);
    assert.ok(Math.abs(left-right)<Math.max(.1,Math.max(Math.abs(left),Math.abs(right))*.001),`ribbon speed is continuous through timing joins ${W}x${H} voices=${voices}, i=${i}, p=${p}, e=${e}, left=${left}, right=${right}`);
  }
  // Pausing stops both; rewind reproduces both independent poses exactly.
  const points=[.12,.19,.27,.36,.44].map(p=>p*(voices?1:1.8)).filter(p=>p<end);
  const forward=points.map(p=>pose(f,p));
  points.slice().reverse().forEach((p,i)=>{
    const actual=pose(f,p),expected=forward[points.length-1-i];
    assert.deepEqual(actual.cam,expected.cam,'reverse restores camera position');
    assert.ok(Math.abs(actual.tip-expected.tip)<1e-8,'reverse restores independent ribbon position');
    const stopped=pose(f,p);f.flush();assert.deepEqual({cam:f.camXY(),tip:f.tip()},stopped,'pause holds both systems at current scroll pose');
    assert.equal(f.queue.size,0,'no autoplay or idle RAF');
  });
}
for(const [W,H] of [[1440,900],[1920,1080],[1280,720],[1024,768],[768,1024],[390,844],[375,667],[320,568],[390,500]]) {
  const f=fixture(W,H);assert.ok(f.api);
  assert.equal(f.items.length,4);verifyPhotoRoute(f,H);
  const first=f.plan.stories[0], firstShot=first.shots[0];
  assert.ok(firstShot.x<W && Math.min(W,firstShot.x+firstShot.width)-firstShot.x>Math.min(70,W*.09),
    'the first real photograph is already visible at the gallery entrance');
  if(W>=760)assert.ok(first.anchors[0].x>f.plan.entry,`${W}×${H}: joining ribbon travels forward into first photograph (${first.anchors[0].x} > ${f.plan.entry})`);
  else{
    // Phones: the first photograph stands whole on the first screen, left of
    // the lane; the band turns into it behind it, out of sight.
    assert.ok(firstShot.x>=18&&firstShot.x+firstShot.width<=W-18,`${W}×${H}: the first photograph stands whole at the entrance`);
    const g=f.geo(),k0=g.nearest(first.anchors[0].x,first.anchors[0].y);
    let turn=0;for(let k=1;k<=k0;k++)if(g.frames[k].x<g.frames[turn].x)turn=k;
    const t=g.frames[turn],r=t.w/2;
    assert.ok(t.x-r>=firstShot.x&&t.x+r<=firstShot.x+firstShot.width&&t.y-r>=firstShot.top&&t.y+r<=firstShot.top+firstShot.height,`${W}×${H}: the band's turn into the first photograph is hidden behind it`);
  }
  for(let i=0;i<4;i++){
    const p=f.plan.focusAt[i];
    f.move(p);f.settle();assert.deepEqual(f.active(),[i],'exactly central story active');
    const st=f.plan.stories[i];assert.ok(Math.abs((st.left+st.right)/2+f.cam()-W/2)<1,'photo set centred at camera focus');
    const li=f.items[i], camera=f.camXY(), header=W>=1180?72:64;
    for(const sh of li.shots){
      const left=st.left+parseFloat(sh.style.left)+camera[0],top=parseFloat(sh.style.top)+camera[1],height=parseFloat(sh.style.height),width=parseFloat(sh.style.width);
      assert.ok(left>=18&&left+width<=W-18,`photo inside ${W}px viewport`);
      assert.ok(top>=header+38&&top+height<=H-44,`staggered photo clears header/footer in ${H}px viewport`);
      assert.ok(height>0&&height/H<=.421,'photographs are smaller spatial objects');
      if(W<1180)assert.ok(height<=255,'mobile photographs remain compact');
    }
    assert.ok(Math.abs(parseFloat(li.shots[0].style.top)-parseFloat(li.shots[1].style.top))>H*.05,'pair remains subtly staggered while staying together');
    assert.equal(li.attrs['aria-current'],'step');
    assert.equal(f.counter.textContent,('0'+(i+1)).slice(-2));
    assert.ok(Math.abs(f.tip()-f.geo().nearest(st.node.x,st.node.y))>.1,'camera centre is independent of ribbon reaching pair end');
  }
  verifyIndependentTravel(f,W,H);
  // A wheel pulse changes emphasis from rendered camera, not raw scroll.
  f.move(f.plan.focusAt[0]);f.settle();const before=f.camXY();
  f.move(f.plan.focusAt[1]);assert.deepEqual(f.active(),[0],'one wheel pulse leaves rendered story active');
  f.settle();assert.deepEqual(f.active(),[1]);assert.ok(f.cam()<before[0]);assert.ok(f.camXY()[1]<before[1],'travel is diagonal in x and y');
  f.move(f.plan.focusAt[0]);f.settle();assert.deepEqual(f.active(),[0],'rewind restores earlier central story');
  // Camera completes first; ribbon finishes the final bend before release.
  f.move(.98);f.settle();const exit=f.camXY(),endTip=f.tip();f.move(1);f.settle();assert.deepEqual(f.camXY(),exit);assert.equal(f.tip(),endTip);assert.equal(endTip,f.fullTip());
  const stopped=f.camXY();f.flush();assert.deepEqual(f.camXY(),stopped);assert.equal(f.queue.size,0,'no autoplay / idle loop');
  assert.ok(f.geo().frames.every(p=>[p.x,p.y,p.w].every(Number.isFinite)));
}
// Reload/deep link resolves at requested pose; offscreen jump sleeps.
const restored=fixture(1440,900,{initial:2400+900*3*.375});restored.settle();assert.equal(restored.active().length,1);
restored.move(2);assert.equal(restored.queue.size,0);
const reduced=fixture(390,844,{reduced:true});assert.equal(reduced.api,null);assert.equal(reduced.queue.size,0);
const short=fixture(844,390);assert.equal(short.api,null);
function cadence(hz){const f=fixture(1440,900);f.move(.2);f.settle();f.set(.4);for(let i=0;i<hz/2;i++)f.flush(1000/hz);return f.cam();}
assert.ok(Math.abs(cadence(30)-cadence(120))<1,'refresh-rate-independent travel');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
// Page order since 2026-12-05 (Paolo's third pass): proof → problem → stories (the gallery lands on the solution) → solution → how to start → video testimonials.
const at=id=>html.indexOf('id="'+id+'"');
assert.ok(['fiducia','problema','casi','metodo','come-iniziare','recensioni','domande'].every((id,i,a)=>at(id)>0&&(!i||at(a[i-1])<at(id))),'proof → problem → stories → solution → how to start → videos → questions');
const photographs=html.slice(html.indexOf('<ol class="tales__list">'),html.indexOf('</ol>',html.indexOf('<ol class="tales__list">')));
const expected=[1,2,3,4].flatMap(n=>['story-'+n+'-before.webp','story-'+n+'-after.webp']);
assert.deepEqual(Array.from(photographs.matchAll(/src="assets\/img\/(story-[^"]+)"/g)).map(m=>m[1]),expected,'all eight approved source photographs remain in original order');
assert.deepEqual(Array.from(photographs.matchAll(/<small>([^<]+)<\/small>/g)).map(m=>m[1]),Array(4).fill(['Prima','Dopo']).flat(),'only before/after labels remain');
assert.deepEqual(Array.from(photographs.matchAll(/width="(\d+)" height="(\d+)"/g)).map(m=>[+m[1],+m[2]]),[[506,1048],[504,1048],[402,858],[345,858],[359,912],[361,912],[430,668],[430,668]],'original image dimensions stay intact');
assert.ok(!/Durante|tale__text|\[Nome|\[Breve storia|<h3|<p[ >]/.test(photographs),'no invented description/name or intermediate label');
expected.forEach(file=>assert.ok(fs.statSync(require('node:path').join(__dirname,'../assets/img',file)).size>0));
console.log('stories-motion: 9 viewport geometries; independent continuous camera, irregular ribbon speed, 8 anchors, smooth joins, photo fit, source preservation, reverse, pause, exit, reload and 30/120Hz passed');

// Full extension: actual initTales + pinnedStage + voices, one shared cursor.
for(const [W,H] of [[1440,900],[390,844],[375,667],[768,1024],[320,600]]){
  const f=fixture(W,H,{voices:true});assert.ok(f.api&&f.plan.voice);
  assert.equal(f.plan.nodes.length,5,'offer follows four photo nodes on same path');verifyPhotoRoute(f,H);
  for(let i=0;i<4;i++){
    const p=f.plan.focusAt[i];
    f.move(p);f.settle();assert.deepEqual(f.active(),[i],'independent camera centres each story before offer');
    const st=f.plan.stories[i];assert.ok(Math.abs((st.left+st.right)/2+f.cam()-W/2)<1);
  }
  verifyIndependentTravel(f,W,H,true);
  const front=()=>f.faces.flatMap((face,i)=>!face.inert?[i]:[]);
  f.move(.52);f.settle();assert.deepEqual(front(),[0]);assert.equal(+f.wash.style.opacity,0);
  assert.equal(f.active().length,0,'photos lose primary hierarchy when offer arrives');
  const cx=f.cam(),cy=f.camXY()[1];assert.ok(Math.abs((f.plan.voice.left+f.plan.voice.right)/2+cx-W/2)<.01,'offer centred horizontally');
  const header=W>=1180?72:64;
  assert.ok(Math.abs(parseFloat(f.voice.style.top)+cy)<.01,'offer root counters diagonal world offset');
  assert.ok(Math.abs(parseFloat(f.voice.style.top)+parseFloat(f.focus.style.top)+parseFloat(f.focus.style.height)/2+cy-(header+H)/2)<.01,'offer focus remains vertically centered');
  assert.ok(Math.abs(parseFloat(f.wash.style.top)+cy)<.01,'isolation remains at viewport top');
  f.move(.65);f.settle();assert.equal(f.cam(),cx);assert.equal(f.focus.style.transform,'scale(1.140000)');
  assert.equal(+f.wash.style.opacity,.96,'other gallery isolated');assert.deepEqual(front(),[0]);
  f.move(.695);f.settle();assert.deepEqual(front(),[],'turning faces cannot play');
  const half=f.cube.style.transform;f.flush();assert.equal(f.cube.style.transform,half,'partial turn stops with scroll');
  assert.equal(f.queue.size,0);
  for(const [p,face] of [[.75,1],[.85,2],[.95,3],[.85,2],[.75,1],[.65,0]]){
    f.move(p);f.settle();assert.equal(f.cam(),cx,'horizontal camera stays locked while cube turns');assert.equal(f.camXY()[1],cy,'vertical camera stays locked while cube turns');
    assert.deepEqual(front(),[face]);assert.ok(f.cube.style.transform.endsWith(`rotateY(${(-face*90).toFixed(6)}deg)`));
  }
  f.next.dispatch('click');f.settle();assert.equal(f.win.requested.top,f.top+.75*f.run);assert.deepEqual(front(),[1]);
  f.move(.995);f.settle();assert.equal(+f.wash.style.opacity,0,'ribbon visible again on release');
  const end=f.tip();f.move(1);f.settle();assert.equal(f.cam(),cx);assert.equal(f.camXY()[1],cy);assert.equal(f.tip(),end);assert.equal(end,f.fullTip());
  f.move(2);assert.deepEqual(front(),[],'offscreen faces are inert');assert.equal(f.queue.size,0);
}
const voiceRestore=fixture(390,844,{voices:true,initial:2400+6*844*.85});voiceRestore.settle();
assert.ok(voiceRestore.faces[2].classList.contains('is-front'),'deep reload restores correct face');
assert.equal(fixture(390,844,{voices:true,reduced:true}).api,null);
assert.equal(fixture(390,599,{voices:true}).api,null,'short screen preserves native flow');
console.log('stories+voices: complete shared scroll timeline passes 5 geometries, diagonal photo/offer continuity, x/y-centered focus, quarter-turns, holds, reversal, controls, ribbon exit, restored pose and native fallbacks');

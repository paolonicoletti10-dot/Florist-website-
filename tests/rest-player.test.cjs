'use strict';
// The resting places of the pinned scenes (js/03-rest.js) and the video
// player's controls (js/12-player.js), run for real without a browser.
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');

function resting(gaps){const window={};vm.runInNewContext(read('js/03-rest.js'),{window,Math});const r=window.rlRest();r.gaps=gaps;let t=0;
  // Left at y for two seconds; what is shown at the end.
  return{r,go(y){let v;for(let i=0;i<120;i++)v=r(y,t+=16.7);return v;},at:(y)=>r(y,t+=16.7)};}

test('left in a gap it settles on the nearest whole picture, going on rather than back',()=>{
  const a=resting([[.2,.6]]);
  assert.equal(a.go(.1),.1);assert.ok(Math.abs(a.go(.4)-.6)<1e-6,'on');
  const b=resting([[.2,.6]]);b.go(.1);assert.ok(Math.abs(b.go(.25)-.2)<1e-6,'it had only just set off');
  const c=resting([[.2,.6]]);c.go(.9);assert.ok(Math.abs(c.go(.4)-.2)<1e-6,'and on the way up, up');
  const d=resting([[.2,.6,1]]);d.go(.1);assert.ok(Math.abs(d.go(.22)-.6)<1e-6,'always on, where there is nothing to go back to');
});
test('scrolling on from there nothing jumps or turns back, and outside the gaps it is the scroll itself',()=>{
  const a=resting([[.2,.6]]);a.go(.1);let was=a.go(.4);
  for(let y=.4;y<.8;y+=.005){const v=a.at(y);assert.ok(v>=was-1e-9&&v-was<.02,'at '+y.toFixed(3));was=v;}
  assert.ok(Math.abs(was-a.at(.8))<.02);assert.ok(!a.r.busy);
  const h=resting([[.2,.6]]);h.go(.1);h.r.hold=true;assert.equal(h.go(.4),.4,'a hand on it is left alone');
});

test('the player: play, the way along, sound, subtitles, and back to nothing',()=>{
  const el=(more)=>Object.assign({on:{},attrs:{},dataset:{},hidden:false,title:'',style:{setProperty(k,v){this[k]=v;}},classList:{set:new Set(),toggle(k,v){v?this.set.add(k):this.set.delete(k);}},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){(this.on[k]??=[]).push(f);},emit(k,e={}){(this.on[k]||[]).forEach(f=>f(e));}},more);
  const keys=['play','seek','time','sound','cc','full'],b=Object.fromEntries(keys.map(k=>[k,el({value:'0'})])),bar=el({hidden:true,querySelector:q=>b[/data-(\w+)/.exec(q)[1]]});
  let muted=false;const tracks=el({});
  const v=el({controls:true,paused:true,ended:false,duration:NaN,currentTime:0,textTracks:tracks,requestFullscreen(){this.full=true;},play(){this.paused=false;this.ended=false;this.emit('play');},pause(){this.paused=true;this.emit('pause');}});
  Object.defineProperty(v,'muted',{get:()=>muted,set(x){muted=x;v.emit('volumechange');}});
  const document=el({getElementById:()=>({querySelector:q=>q==='video'?v:bar})});
  vm.runInNewContext(read('js/12-player.js'),{document,window:{},Math,isFinite});
  assert.ok(!v.controls&&!bar.hidden,'ours take the place of the browser’s');assert.ok(b.cc.hidden,'no subtitles, no button');assert.equal(b.time.textContent,'0:00');
  v.duration=66;v.emit('durationchange');assert.equal(b.time.textContent,'0:00 / 1:06');
  b.play.emit('click');assert.equal(bar.dataset.state,'playing');assert.equal(b.play.attrs['aria-label'],'Metti in pausa');
  v.currentTime=33;v.emit('timeupdate');assert.equal(+b.seek.value,500);assert.equal(b.seek.style['--p'],'0.5000');assert.equal(b.seek.attrs['aria-valuetext'],'0:33 di 1:06');
  let held=false;b.seek.emit('keydown',{key:'ArrowRight',preventDefault(){held=true;}});assert.ok(held);assert.equal(v.currentTime,38);
  b.seek.value='250';b.seek.emit('input');assert.equal(v.currentTime,16.5);b.seek.emit('change');
  b.sound.emit('click');assert.ok(v.muted&&bar.classList.set.has('is-muted'));assert.equal(b.sound.attrs['aria-label'],'Attiva l’audio');
  tracks[0]={mode:'showing'};tracks.emit('addtrack');assert.ok(!b.cc.hidden);b.cc.emit('click');assert.equal(tracks[0].mode,'hidden');assert.equal(b.cc.attrs['aria-pressed'],'false');
  v.emit('click');assert.ok(v.paused);v.ended=true;v.emit('ended');assert.equal(b.play.attrs['aria-label'],'Guarda di nuovo');
  b.full.emit('click');assert.ok(v.full);document.fullscreenElement=v;document.emit('fullscreenchange');assert.ok(v.controls,'in full screen the browser’s come back');
});
test('each video says something of its own, and nothing that waits for a yes is on the page',()=>{
  const html=read('index.html'),lines=[...html.matchAll(/video-\d-line:start -->(.*?)<!--/g)].map(m=>m[1]);
  assert.equal(lines.length,3);assert.equal(new Set(lines).size,3);assert.ok(!/\[|ph\(|DA COMPLETARE/.test(lines.join()));
  assert.ok(!html.includes('data-captions='),'no subtitles before they are approved');
});

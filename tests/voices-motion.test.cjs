'use strict';
// Actual four-face module with deterministic DOM nodes; no browser claims.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../js/02-offer-testimonials.js'), 'utf8');
function node() {
  const attrs={},classes=new Set(),events={};
  return { style:{setProperty(k,v){this[k]=v;}},dataset:{},attrs,inert:false,disabled:false,
    classList:{add:k=>classes.add(k),toggle(k,on){if(on)classes.add(k);else classes.delete(k);},contains:k=>classes.has(k)},
    setAttribute(k,v){attrs[k]=v;},addEventListener(k,fn){(events[k]??=[]).push(fn);},
    emit(k,e={}){if(this.disabled&&k==='click')return;(events[k]||[]).forEach(fn=>fn(e));},querySelector:()=>null };
}
function fixture(W,H) {
  const root=node(),cube=node(),focus=node(),wash=node(),heading=node(),caption=node(),nav=node(),prev=node(),next=node(),sec=node(),selected=[];
  const faces=Array.from({length:4},(_,i)=>{const face=node();if(i){const btn=node(),v=node();v.pauses=0;v.playing=false;v.pause=()=>{v.pauses++;v.playing=false;};face.btn=btn;face.video=v;face.querySelector=q=>q==='.vid'?btn:q==='video'?v:null;}return face;});
  sec.querySelector=q=>q==='.voices'?root:q==='.tales__isolation'?wash:null;
  root.querySelector=q=>({'.voices__cube':cube,'.voices__focus':focus,'.voices__heading':heading,'[data-voice-caption]':caption,'.voices__nav':nav,'[data-voice-prev]':prev,'[data-voice-next]':next}[q]);root.querySelectorAll=()=>faces;
  const header=W>=1180?72:64,context=vm.createContext({module:{exports:{}},getComputedStyle:()=>({getPropertyValue:()=>String(header)})});
  vm.runInContext(source,context);const mod=context.module.exports,api=mod.create(sec,p=>selected.push(p));
  const x=W*5,plan=api.layout(x,W,H,W>=1180);
  const front=()=>faces.flatMap((f,i)=>f.classList.contains('is-front')?[i]:[]);
  return{mod,api,sec,root,cube,focus,wash,heading,caption,nav,prev,next,faces,selected,plan,header,x,front};
}
for(const [W,H] of [[1440,900],[390,844],[375,667],[768,1024],[390,600]]) {
  const f=fixture(W,H),m=f.mod.layout(W,H,f.header),T=f.mod.timing;
  assert.ok(f.sec.classList.contains('has-voices'));
  assert.ok(m.width>0&&m.height>0&&m.zoom>=1&&m.zoom<=1.14);
  assert.ok(Math.abs(m.width/m.height-9/16)<1e-10,'source-shaped vertical frame');
  assert.ok(Math.abs(f.plan.cam+f.x+m.width/2-W/2)<1e-7,'one offer panel is centered');
  assert.equal(+parseFloat(f.wash.style.left),-f.plan.cam,'isolation follows the same translated world');
  assert.equal(+parseFloat(f.nav.style.top)+34<=H-20,true,'navigation stays visible');
  f.api.render(.49,true);assert.deepEqual(f.front(),[]);assert.ok(f.nav.inert);
  for(let i=0;i<4;i++) {
    const p=T.stops[i];f.api.render(p,true);
    assert.deepEqual(f.front(),[i],'one face at each settled quarter turn');
    assert.ok(f.cube.style.transform.endsWith(`rotateY(${(-i*90).toFixed(6)}deg)`));
    assert.equal(f.prev.disabled,i===0);assert.equal(f.next.disabled,i===3);assert.ok(!f.nav.inert);
    for(let j=0;j<4;j++){assert.equal(f.faces[j].inert,j!==i);assert.equal(f.faces[j].attrs['aria-hidden'],j===i?'false':'true');if(j)assert.equal(f.faces[j].btn.dataset.visible,j===i?'true':'false');}
    assert.equal(f.caption.textContent,i?'Testimonianza '+('0'+i).slice(-2)+' / 03':'Il tuo percorso, in pratica.');
    const transform=f.cube.style.transform;for(let n=0;n<20;n++)f.api.render(p,true);assert.equal(f.cube.style.transform,transform,'partial stop never advances without scroll');
  }
  for(let i=0;i<3;i++) {
    f.api.render(T.stops[i],true);if(i)f.faces[i].video.playing=true;
    const mid=(T.turns[i][0]+T.turns[i][1])/2;f.api.render(mid,true);
    assert.deepEqual(f.front(),[],'rotating faces cannot be clicked or focused');
    assert.ok(f.faces.every(face=>face.inert));assert.ok(f.faces.slice(1).every(face=>!face.video.playing),'leaving a front face pauses its preview');
    assert.ok(f.cube.style.transform.endsWith(`rotateY(${(-90*(i+.5)).toFixed(6)}deg)`),'continuous midpoint, no snapped quarter turn');
    f.api.render(T.stops[i+1],true);assert.deepEqual(f.front(),[i+1]);
    f.api.render(mid,true);f.api.render(T.stops[i],true);assert.deepEqual(f.front(),[i],'reverse restores prior face');
  }
  // A page remeasure/redraw at unchanged progress must not erase the
  // current quarter-turn behind the module's unchanged-style cache.
  f.api.render(T.stops[2],true);const rotation=f.cube.style.transform;
  f.api.layout(f.x,W,H,W>=1180);f.api.render(T.stops[2],true);
  assert.equal(f.cube.style.transform,rotation,'same-size relayout preserves video 2 rotation');
  assert.deepEqual(f.front(),[2],'same-size relayout preserves active face');
  f.api.render(T.stops[2],true);f.faces[2].video.playing=true;f.api.render(T.stops[2],false);
  assert.ok(f.faces.every(face=>face.inert));assert.ok(!f.faces[2].video.playing);assert.ok(f.nav.inert,'offscreen chapter is inert');
  f.api.render(T.stops[1],true);f.next.emit('click');assert.equal(f.selected.pop(),T.stops[2]);f.prev.emit('click');assert.equal(f.selected.pop(),T.stops[0]);
  f.api.render(T.stops[3],true);f.next.emit('click');assert.equal(f.selected.length,0,'disabled final next button does not request nonexistent face');
  // Project actual cube corners through its 1200px perspective, including
  // the widest 45-degree pose. The fit must hold throughout every turn.
  for(let p=.5;p<=1;p+=.0025) {
    const sample=f.mod.sample(p),a=-sample.turn*Math.PI/2,zScale=1+(m.zoom-1)*sample.focus;
    for(const x of [-m.width/2,m.width/2])for(const z of [-m.width/2,m.width/2])for(const y of [-m.height/2,m.height/2]) {
      const xx=x*Math.cos(a)+z*Math.sin(a),zz=-x*Math.sin(a)+z*Math.cos(a)-m.width/2;
      const perspective=1200/(1200-zz),sx=W/2+xx*perspective*zScale,sy=m.cy+y*perspective*zScale;
      assert.ok(sx>=20&&sx<=W-20,`cube stays inside ${W}px viewport through turns`);
      assert.ok(sy>=f.header+20&&sy<=H-44,`cube clears header/navigation in ${H}px viewport`);
    }
  }
  f.api.render(1,true);assert.equal(+f.wash.style.opacity,0,'isolation resolves before the next chapter');
}
const f=fixture(390,844);assert.equal(f.mod.create({querySelector:()=>null},()=>{}),null,'missing enhancement preserves native layout');
// HTML: the previews begin with no source requests, and the three genuine
// sources/posters exist locally. No duplicated video face or inferred names.
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const videos=Array.from(html.matchAll(/<video\b([^>]*)>/g)).map(m=>m[1]).filter(a=>a.includes('data-src='));
assert.equal(videos.length,3);videos.forEach(a=>{assert.ok(/preload="none"/.test(a));assert.ok(!/(?:^|\s)src=/.test(a));const poster=a.match(/poster="([^"]+)"/)[1],media=a.match(/data-src="([^"]+)"/)[1];assert.ok(fs.statSync(path.join(__dirname,'..',poster)).size>0);assert.ok(fs.statSync(path.join(__dirname,'..',media)).size>0);});
console.log('voices-motion: actual create/render passes 5 geometries, perspective fit, quarter turns, exclusive focus/inert, preview pause, reverse/partial stops, navigation, exit and lazy local media markup');

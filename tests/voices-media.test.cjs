'use strict';
// Exercise production initGallery event handling without decoding media.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'../js/04-ribbon.js'),'utf8');
const code=s.slice(s.indexOf('  function initGallery()'),s.indexOf('  /* ---------- Questionnaire ---------- */'));
function node() {
  const attrs={},classes=new Set(),events={};
  return{attrs,classes,events,dataset:{},children:[],hidden:false,open:false,
    classList:{add:c=>classes.add(c),contains:c=>classes.has(c)},
    addEventListener(k,fn){(events[k]??=[]).push(fn);},emit(k,e={}){e.target??=this;(events[k]||[]).forEach(fn=>fn(e));},
    setAttribute(k,v){attrs[k]=v;},getAttribute:k=>attrs[k]??null,removeAttribute(k){delete attrs[k];},
    appendChild(child){if(child.parent)child.parent.children.splice(child.parent.children.indexOf(child),1);this.children.push(child);child.parent=this;},querySelector:()=>null,querySelectorAll:()=>[]};
}
function video() {
  const v=node();Object.assign(v,{muted:true,controls:false,poster:'poster.webp',plays:0,pauses:0,loads:0,playing:false,
    load(){this.loads++;},pause(){this.pauses++;this.playing=false;},play(){this.plays++;this.playing=true;return{catch(){}};}});
  Object.defineProperty(v,'src',{get(){return this.attrs.src||'';},set(x){this.attrs.src=x;}});return v;
}
function fixture({reduced=false,dialogs=true,observer=true}={}) {
  const buttons=Array.from({length:3},(_,i)=>{const btn=node(),v=video();btn.v=v;btn.dataset={src:`assets/video/video-${i+1}.mp4`,visible:i===0?'true':'false'};btn.querySelector=q=>q==='video'?v:null;return btn;});
  const box=node(),big=video(),error=node(),close=node();error.hidden=true;box.querySelector=q=>q==='video'?big:q==='.lightbox__error'?error:q==='[data-close]'?close:null;
  const details=node(),body=node(),offer=node(),offerContent=node(),offerClose=node(),link=node();details.appendChild(body);details.querySelector=()=>body;offer.querySelector=q=>q==='.offer-dialog__content'?offerContent:offerClose;
  for(const d of [box,offer]){d.close=function(){this.open=false;this.emit('close');};if(dialogs)d.showModal=function(){this.open=true;};}
  const document=node();document.hidden=false;document.getElementById=id=>({'video-lightbox':box,'offerta-dettagli':details,'offer-dialog':offer}[id]);
  document.querySelectorAll=q=>q==='.vid'?buttons:q==='[data-open-offer]'?[link]:[];
  let io;const IO=class{constructor(fn){this.fn=fn;this.targets=[];io=this;}observe(n){this.targets.push(n);}};
  const win={riccardoEmbeddedAsset:p=>p};if(observer)win.IntersectionObserver=IO;
  vm.runInNewContext(code+'\ninitGallery();',{document,window:win,IntersectionObserver:IO,reduceMotion:reduced});
  return{buttons,box,big,error,close,details,body,offer,offerContent,offerClose,link,document,io};
}
const f=fixture();
assert.ok(f.buttons.every(b=>!b.v.getAttribute('src')&&b.v.loads===0&&b.v.plays===0),'initialization requests no testimonial media');
assert.equal(f.io.targets.length,3);
f.buttons[1].emit('mouseenter');f.buttons[1].emit('click');assert.equal(f.buttons[1].v.loads,0);assert.equal(f.big.plays,0,'inactive face cannot play or open');
const first=f.buttons[0];first.emit('mouseenter');assert.equal(first.v.loads,1);assert.equal(first.v.src,first.dataset.src);assert.equal(first.v.plays,1);assert.ok(first.v.muted);
first.v.emit('loadeddata');assert.ok(first.classList.contains('has-video'));first.emit('mouseleave');assert.ok(!first.v.playing);
first.emit('mouseenter');assert.equal(first.v.loads,1,'returning hover reuses already requested video');
f.buttons[1].dataset.visible='true';f.buttons[1].emit('mouseenter');assert.ok(!first.v.playing);assert.ok(f.buttons[1].v.playing,'only one inline preview plays');
f.buttons[1].emit('click');assert.ok(f.box.open);assert.equal(f.big.src,f.buttons[1].dataset.src);assert.equal(f.big.poster,f.buttons[1].v.poster);assert.ok(!f.big.muted);assert.ok(f.big.playing);assert.ok(f.buttons.every(b=>!b.v.playing),'dialog pauses every preview');
f.big.emit('error');assert.ok(!f.error.hidden,'real source failure exposes retry information');
f.close.emit('click');assert.ok(!f.box.open);assert.ok(!f.big.playing);assert.equal(f.big.getAttribute('src'),null);assert.equal(f.big.loads,1,'dialog close releases source/decoder');
f.buttons[1].emit('click');assert.ok(f.error.hidden,'new playback clears stale source error');f.box.emit('click',{target:f.box});assert.ok(!f.box.open,'backdrop closes dialog');
first.emit('mouseenter');f.io.fn([{target:first,isIntersecting:false}]);assert.ok(!first.v.playing,'offscreen preview pauses');
f.buttons[1].emit('click');f.document.hidden=true;f.document.emit('visibilitychange');assert.ok(!f.big.playing);assert.ok(f.buttons.every(b=>!b.v.playing),'hidden tab pauses all players');
f.document.hidden=false;f.document.emit('visibilitychange');assert.ok(!f.big.playing,'tab return never auto-resumes audio');
assert.ok(f.details.hidden);assert.equal(f.offerContent.children[0],f.body);assert.equal(f.details.children.length,0,'offer disclosure moves original content without duplication');
let prevented=false;f.link.emit('click',{preventDefault(){prevented=true;}});assert.ok(prevented&&f.offer.open);f.offerClose.emit('click');assert.ok(!f.offer.open);f.link.emit('click',{preventDefault(){}});f.offer.emit('click',{target:f.offer});assert.ok(!f.offer.open);
const reduced=fixture({reduced:true});reduced.buttons[0].emit('mouseenter');assert.equal(reduced.buttons[0].v.loads,0,'reduced motion skips hover previews');reduced.buttons[0].emit('click');assert.ok(reduced.big.playing,'explicit playback remains available');
const fallback=fixture({dialogs:false,observer:false});fallback.link.emit('click');assert.ok(fallback.details.open);assert.ok(!fallback.details.hidden,'native disclosure remains accessible');fallback.buttons[0].emit('click');assert.ok(fallback.buttons[0].v.controls);assert.ok(!fallback.buttons[0].v.muted);assert.ok(fallback.buttons[0].v.playing,'no-dialog fallback allows deliberate native playback');
fallback.buttons[0].emit('mouseleave');fallback.buttons[0].emit('mouseenter');assert.ok(fallback.buttons[0].v.muted,'hover preview remutes after deliberate no-dialog audio playback');assert.ok(fallback.buttons[0].v.playing);
console.log('voices-media: actual initGallery passes lazy requests, inactive gating, one preview, dialog audio/close/release/error, offscreen/hidden pause, reduced motion, native fallback and single offer-content identity');

'use strict';
// Geometric regression of the production Catmull–Rom + Gaussian ribbon.
// Fixture boxes follow CSS sizing/padding and vary estimated text heights;
// they are NOT browser-measured typography or visual/FPS QA.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict'), test = require('node:test');
const source = fs.readFileSync(path.join(__dirname, '../js/04-ribbon.js'), 'utf8');
const ctx = vm.createContext({});
vm.runInContext(source.slice(source.indexOf('  function spline('), source.indexOf('  function outline(')) +
  source.slice(source.indexOf('  function seamRun('), source.indexOf('  // Down the phone')) +
  source.slice(source.indexOf('  function solutionPassage('), source.indexOf('  function wideRoute(')) +
  '\nthis.api={geometry,solutionPassage,seamRun};', ctx);
const {geometry, solutionPassage, seamRun} = ctx.api;
const motion = require('../js/03-programme-geometry.js');
// Include the production global branches too: reduced motion never initializes
// a pinned method plan, and must still join the readable static list safely.
vm.runInContext(source.slice(source.indexOf('  function meander('), source.indexOf('  // Into each pinned stage')) +
  source.slice(source.indexOf('  function laneRun('), source.indexOf('  function solutionPassage(')) +
  source.slice(source.indexOf('  function wideRoute('), source.indexOf('  /* ---------- One ribbon for the whole page')) +
  '\nthis.staticApi={wideRoute,narrowRoute};',ctx);
ctx.rel = node => node;

const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
function box(left,top,width,height) { return {left,top,width,height,right:left+width,bottom:top+height}; }
function fixture(W,V,extraHeight=0) {
  const wide=W>=1180, phone=W<760, header=72;
  const ricW=wide?Math.min(.46*W,.74*V):phone?W:Math.min(.78*W,.70*V);
  const eyes=Math.max((phone?.25:.22)*V,header+ricW*.25);
  const ricTop=eyes-ricW*.227, sw=ricW*(wide?.62:phone?.54:.56), bezel=Math.max(6,sw*.022);
  const sx=wide?.66*W-sw/2:phone?.06*W:.10*W, sy=ricTop+ricW*.58+bezel;
  const base=box(sx-bezel-sw*.05,sy+sw*.625+bezel,sw*1.1+2*bezel,Math.max(6,sw*.036));
  base.cx=base.left+base.width/2;
  const lap={base,scr:{left:sx,cx:sx+sw/2,w:sw,top:sy,h:sw*.625}};
  const top=wide?.34*V:Math.max((phone?.70:.92)*V,base.bottom+104);
  // Conservative full text blocks including intro CTA and service list.
  const intro=box(wide?.08*W:24,top,wide?.37*W:W-88,
    (wide?420:phone?565:320)+extraHeight);
  const gap=wide?clamp(.26*V,220,280):112;
  const serviceWidth=wide?Math.min(620,.46*W):Math.min(620,W-88);
  const serviceRight=wide?.92*W:W-64;
  const copyHeight=(wide?180:phone?230:180)+extraHeight*.25;
  const serviceHeight=wide?Math.max(clamp(.40*V,360,440),copyHeight):copyHeight+288;
  const service=box(serviceRight-serviceWidth,intro.bottom+gap,serviceWidth,serviceHeight);
  const copy=box(service.left,wide?service.top+(service.height-copyHeight)/2:service.top,service.width,copyHeight);
  const pad=wide?clamp(.16*V,128,176)+68:clamp(.07*V,48,80);
  const s=Math.round(.10*V),entry=wide?.50*W:W-26,w=wide?96*W/1536:40;
  const plan={top:service.bottom+pad,bottom:service.bottom+pad+5.2*V,s,entry,exit:wide?.90*W:.94*W,V};
  return {W,V,wide,lap,intro,service,copy,plan,w,bezel};
}
function outlineCrossesRect(frame,rect,pad=0) {
  let x=frame.x-frame.nx*frame.w/2,y=frame.y-frame.ny*frame.w/2;
  const dx=frame.nx*frame.w,dy=frame.ny*frame.w;
  let lo=0,hi=1;
  for (const [p,q] of [[-dx,x-rect.left+pad],[dx,rect.right+pad-x],[-dy,y-rect.top+pad],[dy,rect.bottom+pad-y]]) {
    if(Math.abs(p)<1e-12){if(q<0)return false;continue;}
    const r=q/p;
    if(p<0){if(r>hi)return false;lo=Math.max(lo,r);}else{if(r<lo)return false;hi=Math.min(hi,r);}
  }
  return true;
}
function route(f) {
  const {W,w,wide,lap,intro,service,copy,plan}=f;
  const pts=solutionPassage(W,w,lap,intro,service,plan.entry,plan.top-72,wide,copy);
  pts.push([plan.entry,plan.top-36,w,1]);seamRun(pts,[plan],w);
  const g=geometry(pts.map(p=>p.slice(0,2)),pts.map(p=>p[2]),{posSigma:4.5,wSigma:12},pts.map(p=>p[3]));
  return {pts,g};
}
function staticRoute(f) {
  const {W,V,w,wide,intro,service,copy,plan}=f;
  ctx.window={innerHeight:V};
  const sol=box(0,intro.top,W,plan.top-intro.top);
  const head=box(wide?W*.10:24,plan.top+120,wide?Math.min(670,W*.64):W-88,wide?220:340);
  // Unpinned/reduced motion retains its readable right-hand list lane.
  // (The compact method, 2026-12-05: 128px between steps on phones, a twirl in each gap.)
  const nodes=Array.from({length:4},(_,i)=>({cx:wide?.96*W:W-26,cy:head.bottom+84+i*(wide?240:340)}));
  const stepCopy=nodes.map(n=>box(head.left,n.cy-18,wide?Math.min(480,head.width):head.width,wide?160:210));
  const end=box(head.left,nodes[3].cy+110,head.width,64);
  const proc=box(0,plan.top,W,end.bottom-plan.top+(wide?112:56));
  const cases=box(0,proc.bottom,W,600),fin=box(0,cases.bottom,W,500);
  const talesHead=box(wide?W*.08:64,cases.top,wide?W*.76:W-84-Math.max(44,W*.06+20),wide?300:340);
  const btn=box(W*.22,fin.top+240,W*.48,48);btn.cx=btn.left+btn.width/2;btn.cy=btn.top+btn.height/2;
  const lookup={'#metodo':sol,'.solution__intro':intro,'.solution__service':service,'.solution__service-copy':copy,
    '.process':proc,'.process__head':head,'.process__end':end,'#casi':cases,'#parliamone':fin,'[data-anchor=end]':btn};
  const J={o:{},querySelector:sel=>lookup[sel]||null,querySelectorAll:sel=>sel==='.pstep__node'?nodes:[]};
  const start={x:wide?W+3*w:20,y:intro.top-1600,w};
  const pts=wide?ctx.staticApi.wideRoute(J,W,w,start,[]):ctx.staticApi.narrowRoute(J,W,start,w,[]);
  const g=geometry(pts.map(p=>p.slice(0,2)),pts.map(p=>p[2]),{posSigma:4.5,wSigma:12},pts.map(p=>p[3]));
  return {pts,g,head,nodes,stepCopy,end,talesHead,markers:J.serviceMarks};
}
function markerBoxes(f,g,markers) {
  return markers.map((mark,i)=>{
    // Production projects each target onto the smoothed centerline before
    // positioning the actual DOM landmark; do the same here.
    const p=g.frames[g.nearest(mark.x,mark.y)];
    const content=box(p.x-16,p.y-16,32,32);
    const label=f.wide?box(p.x+86,p.y+(mark.labelShift||0)-25,164,50):
      box(p.x-38-Math.min(220,f.W-104),p.y-17.5,Math.min(220,f.W-104),35);
    return {i,content,label};
  });
}
function ribbonPolygon(frames) {
  const a=[],b=[];
  for(const p of frames){a.push([p.x+p.nx*p.w/2,p.y+p.ny*p.w/2]);b.push([p.x-p.nx*p.w/2,p.y-p.ny*p.w/2]);}
  return a.concat(b.reverse());
}
function insidePolygon(x,y,poly) {
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
}
function overlaps(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}
// Exclude only cross-sections entirely concealed by the actual screen/base.
function concealedByLaptop(p,f){
  const sc=f.lap.scr,b=f.lap.base,bezel=f.bezel;
  const cover=[box(sc.left-bezel,sc.top-bezel,sc.w+2*bezel,sc.h+2*bezel),b];
  return [-1,0,1].every(t=>{const x=p.x+t*p.nx*p.w/2,y=p.y+t*p.ny*p.w/2;
    return cover.some(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);});
}
function exportSvg(f,label,staticMode=false){
  const result=staticMode?staticRoute(f):route(f),{g}=result,a=[],b=[];
  const markers=staticMode?result.markers:result.pts.markers;
  const height=staticMode?result.end.bottom+60:f.plan.top+240;
  for(const p of g.frames){if(p.y>height)break;
    a.push(`${(p.x+p.nx*p.w/2).toFixed(2)},${(p.y+p.ny*p.w/2).toFixed(2)}`);
    b.push(`${(p.x-p.nx*p.w/2).toFixed(2)},${(p.y-p.ny*p.w/2).toFixed(2)}`);}
  const rect=(r,color,text)=>`<rect x="${r.left}" y="${r.top}" width="${r.width}" height="${r.height}" fill="none" stroke="${color}" stroke-width="2"/><text x="${r.left+8}" y="${r.top+22}" font-family="sans-serif" font-size="14" fill="${color}">${text}</text>`;
  const marks=markerBoxes(f,g,markers).map(m=>rect(m.content,'#EEE59A',`MARK ${m.i+1}`)+(m.label?rect(m.label,'#b66c45',`LABEL ${m.i+1}`):'')).join('');
  const method=staticMode?rect(result.head,'#4d82b4','STATIC METHOD HEADING')+result.stepCopy.map((r,i)=>rect(r,'#4d82b4',`PHASE ${i+1}`)).join('')+rect(result.end,'#4d82b4','METHOD CLOSING'):'';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${f.W}" height="${height}" viewBox="0 0 ${f.W} ${height}"><rect width="100%" height="100%" fill="#FFF8EE"/><text x="24" y="32" font-family="sans-serif" font-size="16" fill="#3F243B">${label}: fixture geometry — not browser layout</text><path d="M${a.join('L')}L${b.reverse().join('L')}Z" fill="#51394F"/>${rect(f.intro,'#bd3c47','INTRO incl CTA')}${rect(f.service,'#a9cabb','SERVICE COMPOSITION')}${rect(f.copy,'#218d71','SERVICE COPY')}${staticMode?'':rect(f.lap.base,'#888','LAPTOP BASE')}${marks}${method}<line x1="0" y1="${f.plan.top}" x2="${f.W}" y2="${f.plan.top}" stroke="#aaa" stroke-dasharray="6 6"/><text x="80" y="${f.plan.top+24}" font-family="sans-serif" font-size="14" fill="#777">${staticMode?'STATIC':'PINNED'} METHOD TOP</text></svg>`;
  const dir=path.join(__dirname,'../../qa');fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,`solution-${label}.svg`),svg);
}
if(process.env.SOLUTION_QA_EXPORT){
  for(const [W,V]of[[1440,900],[1180,820],[1024,768],[768,1024],[390,844],[320,568]])exportSvg(fixture(W,V),`${W}x${V}`);
  for(const [W,V]of[[1440,900],[390,844]])exportSvg(fixture(W,V),`${W}x${V}-static`,true);
}
const sizes=[[1920,1080],[1920,500],[1440,900],[1440,600],[1440,500],[1280,720],[1180,820],[1024,768],[768,1024],[390,844],[375,667],[320,568],[390,500]];
test('solution passage: smoothed full-width ribbon clears intro and service fixture bounds',()=>{
  const failures=[];
  for(const [W,V] of sizes) for(const extra of [0,150]) {
    const f=fixture(W,V,extra),{g}=route(f);
    for(const name of ['intro','copy']){
      const hit=g.frames.find(p=>p.w>1&&outlineCrossesRect(p,f[name])&&!concealedByLaptop(p,f));
      if(hit) failures.push(`${W}x${V}, +${extra}px ${name}: ribbon (${hit.x.toFixed(1)},${hit.y.toFixed(1)}) width ${hit.w.toFixed(1)}, box ${JSON.stringify(f[name])}`);
    }
  }
  assert.equal(failures.length,0,failures.join('\n'));
});
test('service landmarks remain inside the smoothed band with separate narrow labels clear of copy',()=>{
  const failures=[];
  for(const [W,V]of sizes)for(const staticMode of [false,true]){
    const f=fixture(W,V),result=staticMode?staticRoute(f):route(f),{g}=result;
    const marks=markerBoxes(f,g,staticMode?result.markers:result.pts.markers);
    const poly=ribbonPolygon(g.frames.filter(p=>p.y<=f.plan.top));
    assert.equal(marks.length,3);
    for(const mark of marks){
      const r=mark.content;
      // The glyph stays inside the band, while its two-line desktop label
      // occupies cream between the curves. Narrow screens put words to the
      // left of the ribbon lane.
      for(let j=0;j<=4;j++)for(const [x,y]of [[r.left+r.width*j/4,r.top],[r.left+r.width*j/4,r.bottom],[r.left,r.top+r.height*j/4],[r.right,r.top+r.height*j/4]]){
        if(!insidePolygon(x,y,poly))failures.push(`${W}x${V} ${staticMode?'static':'pinned'} mark ${mark.i+1} outside band at ${x.toFixed(1)},${y.toFixed(1)}`);
      }
      for(const b of [r,mark.label].filter(Boolean)){
        assert.ok(b.left>=0&&b.right<=W,`${W} landmark remains in viewport`);
        assert.ok(!overlaps(b,f.copy),`${W} landmark clear of service copy`);
      }
      if(f.wide&&mark.label) {
        const l=mark.label;
        for(const [x,y]of [[l.left,l.top],[l.left,l.bottom],[l.right,l.top],[l.right,l.bottom]])
          if(insidePolygon(x,y,poly))failures.push(`${W} label ${mark.i+1} crosses ribbon at ${x.toFixed(1)},${y.toFixed(1)}`);
      }
    }
  }
  assert.equal(failures.length,0,failures.join('\n'));
});
test('solution passage: sampled incoming seam remains vertically tangent and width-continuous',()=>{
  for(const [W,V] of sizes){
    const f=fixture(W,V),{g}=route(f), near=g.frames.filter(p=>Math.abs(p.y-f.plan.top)<18);
    assert.ok(near.length>5);
    for(const p of near){
      assert.ok(Math.abs(p.x-f.plan.entry)<.1,`${W} seam X`);
      assert.ok(Math.abs(p.ny)<.01,`${W} seam tangent`);
    }
    // The taper may still be settling before the edge. Compare the actual
    // join, not an arbitrary 18px-wide strip above it, to the pinned width.
    const i=g.frames.findIndex(p=>p.y>=f.plan.top),a=g.frames[i-1],b=g.frames[i];
    const t=(f.plan.top-a.y)/(b.y-a.y),atWidth=a.w+(b.w-a.w)*t;
    assert.ok(Math.abs(atWidth-f.w)<.1,`${W} width at the exact seam`);
  }
});
test('method entry has clearance from heading and selector at every representative width',()=>{
  for(const [W,V] of sizes){
    const f=fixture(W,V),headLeft=f.wide?.10*W:24;
    const headTop=72+(f.wide?28:W<360?120:104),headHeight=f.wide?220:340;
    const head=box(headLeft,headTop,f.wide?Math.min(670,W*.36-24):W-88,headHeight);
    assert.ok(f.plan.entry-f.w/2-head.right>=16,`${W} method heading clearance`);
    const selectorRight=f.wide?W*.92:W-64;
    const selector=box(selectorRight-Math.min(432,f.wide?432:W-88),92,Math.min(432,f.wide?432:W-88),W<360?88:72);
    assert.ok(f.wide?selector.left-(f.plan.entry+f.w/2)>=8:f.plan.entry-f.w/2-selector.right>=8,
      `${W} selector remains clear of the ribbon lane`);
    assert.ok(!overlaps(head,selector),`${W} heading and selector have separate reading areas`);
    assert.ok(f.wide?selector.left-head.right>=24:head.top-selector.bottom>=12,`${W} heading keeps breathing room beside/below selector`);
    const first=Math.max(V*.76,head.bottom+V*.22),gap=Math.max(V*.72,f.wide?520:420);
    const xs=f.wide?[.69,.30,.72,.32]:[.88,.92,.92,.88],spaces=[0,.94,2.04,3];
    const nodes=xs.map((x,i)=>({x:W*x,y:first+gap*spaces[i]}));
    const closingClearance=Math.max(0,72+24-V*(f.wide?.14:.26));
    const plan={...f.plan,W,V,nodes,worldH:Math.round(nodes[3].y+V*1.22-closingClearance),headBottom:head.bottom+24};
    for(const mix of [0,.5,1]){
      const samples=motion.sample(motion.route(plan,mix),64).points;
      for(let i=0;i<samples.length;i++){
        const p=samples[i],a=samples[Math.max(0,i-1)],b=samples[Math.min(samples.length-1,i+1)];
        if(p.y>first)break;
        const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
        const inner=f.wide?Math.min(36,f.w*.52):Math.min(22,f.w*.65);
        const width=f.w+(inner-f.w)*motion.smoothstep((p.y-2*plan.s)/Math.max(1,first-2*plan.s));
        assert.ok(!outlineCrossesRect({...p,nx:-dy/len,ny:dx/len,w:width},head),`${W} sampled programme heading / morph ${mix}`);
      }
    }
  }
});

test('reduced-motion fallback: actual unpinned routes clear copy and connect every numbered node',()=>{
  const failures=[];
  for(const [W,V]of sizes){
    const f=fixture(W,V),{g,head,nodes,stepCopy,end,talesHead}=staticRoute(f);
    for(const [name,rect]of [['intro',f.intro],['service copy',f.copy],['method heading',head],['closing',end],['stories heading',talesHead],...stepCopy.map((r,i)=>['phase '+(i+1),r])]){
      const hit=g.frames.find(p=>p.w>1&&outlineCrossesRect(p,rect));
      if(hit)failures.push(`${W}x${V} static ${name}: ribbon (${hit.x.toFixed(1)},${hit.y.toFixed(1)}) width ${hit.w.toFixed(1)}`);
    }
    for(const p of g.frames)assert.ok([p.x,p.y,p.w,p.nx,p.ny].every(Number.isFinite),`${W} static route is finite`);
    for(const n of nodes){const p=g.frames[g.nearest(n.cx,n.cy)];
      assert.ok(Math.hypot(p.x-n.cx,p.y-n.cy)<8,`${W} static node remains attached`);}
  }
  assert.equal(failures.length,0,failures.join('\n'));
});

test('solution passage: visible curve avoids an inner-edge fold after smoothing',()=>{
  for(const [W,V]of sizes)for(const extra of [0,150]){
    const f=fixture(W,V,extra),{g}=route(f);
    // Three-point curvature on a 6px stencil; a bend tighter than half
    // the local width causes an offset ribbon edge to reverse/fold.
    for(let i=2;i<g.frames.length-2;i++){
      const a=g.frames[i-2],b=g.frames[i],c=g.frames[i+2];
      if(b.y<f.lap.base.bottom+32||b.y>f.plan.top)continue;
      const ab=Math.hypot(b.x-a.x,b.y-a.y),bc=Math.hypot(c.x-b.x,c.y-b.y),ac=Math.hypot(c.x-a.x,c.y-a.y);
      const twiceArea=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
      const radius=twiceArea?ab*bc*ac/(2*twiceArea):Infinity;
      assert.ok(radius>=b.w/2,`${W}x${V} +${extra}: radius ${radius.toFixed(2)} < half-width ${(b.w/2).toFixed(2)} at ${b.x.toFixed(1)},${b.y.toFixed(1)}`);
    }
  }
});

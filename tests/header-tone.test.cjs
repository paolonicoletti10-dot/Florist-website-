'use strict';
// Production header ownership and CSS contrast rules; no browser/GPU claims.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../js/04-ribbon.js'),'utf8');
const code=source.slice(source.indexOf('  var headerTone ='),source.indexOf('  // Phones fire'));
function rig() {
  const jobs=[],writes=[];let dark=false,available=true;
  const header={classList:{toggle(name,on){assert.equal(name,'is-dark');writes.push(on);dark=on;}}};
  const context=vm.createContext({document:{querySelector:()=>available?header:null},queueMicrotask:fn=>jobs.push(fn),requestAnimationFrame(){throw Error('header must not request another RAF');}});
  vm.runInContext(code+'\nthis.api=headerTone;',context);
  return{set:context.api.set,writes,jobs,dark:()=>dark,available:on=>available=on,flush(){while(jobs.length)jobs.shift()();}};
}
const r=rig();r.set('journey',0);r.set('problem',0);assert.equal(r.jobs.length,1,'all scene inputs share one pending commit');r.flush();assert.deepEqual(r.writes,[]);
r.set('journey',.57);r.flush();assert.ok(!r.dark());r.set('journey',.58);assert.ok(!r.dark(),'tone committed after scene callbacks');r.flush();assert.ok(r.dark());
for(const v of [.57,.51,.43,.52,.579,.45]){r.set('journey',v);r.flush();assert.ok(r.dark(),'small stopped/reverse opacity changes do not flicker');}
assert.deepEqual(r.writes,[true]);r.set('journey',.42);r.flush();assert.ok(!r.dark());
for(const v of [.43,.50,.57,.49]){r.set('journey',v);r.flush();assert.ok(!r.dark(),'light state also has hysteresis');}
r.set('journey',1);r.flush();const before=r.writes.length;
// Regardless of callback order, handing ownership over produces no false
// intermediate class mutation that could restart foreground/surface paints.
r.set('journey',0);r.set('problem',1);assert.equal(r.jobs.length,1);r.flush();assert.equal(r.writes.length,before);assert.ok(r.dark());
r.set('problem',0);r.set('journey',1);r.flush();assert.equal(r.writes.length,before);assert.ok(r.dark());
for(let i=0;i<10;i++){r.set('journey',1);r.set('problem',0);r.flush();}assert.equal(r.writes.length,before,'unchanged tone never rewrites DOM');assert.equal(r.jobs.length,0,'no perpetual work');
r.set('journey',0);r.flush();assert.ok(!r.dark());
const late=rig();late.available(false);late.set('journey',1);late.flush();assert.equal(late.writes.length,0);late.available(true);late.set('journey',1);late.flush();assert.ok(late.dark(),'late header availability retains requested tone');
const css=fs.readFileSync(path.join(__dirname,'../css/styles.css'),'utf8');
function rule(selector){const escaped=selector.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const m=css.match(new RegExp('(?:^|\\n)'+escaped+'\\s*\\{([^}]+)\\}'));assert.ok(m,selector);return m[1];}
const header=rule('.site-header'),surface=rule('.site-header::before'),dark=rule('.site-header.is-dark::before'),cta=rule('.site-header .btn');
assert.ok(/position:\s*sticky/.test(header)&&/top:\s*0/.test(header)&&/height:\s*var\(--header-h\)/.test(header),'persistent header layout preserved');
assert.ok(/isolation:\s*isolate/.test(header)&&/z-index:\s*-1/.test(surface)&&/z-index:\s*1/.test(rule('.site-header__inner')),'blur surface isolated behind navigation');
assert.ok(/backdrop-filter:/.test(surface)&&!/backdrop-filter:/.test(header),'text layer does not own backdrop filter');
const transitions=(header.match(/transition:\s*([^;]+)/)||[])[1].split(',').map(v=>v.trim().split(/\s+/)[0]);assert.ok(transitions.every(p=>!['background','background-color','color','opacity','transform'].includes(p)),'header does not animate visibility or opposing color changes');
assert.ok(!/transition/.test(surface+dark),'surface tone switches atomically');
assert.ok(!/transition[^;]*(?:background|color)/.test(cta),'header CTA overrides global button color fade');
assert.ok(!/\.brand__name[^{}]*\{[^}]*transition:\s*color/.test(css),'brand text does not disappear halfway through inverse color fade');
function rgba(r){return r.match(/rgba\(([^)]+)\)/)[1].split(',').map(Number);}
function composite(c,bg){return c.slice(0,3).map((v,i)=>v*c[3]+bg[i]*(1-c[3]));}
function lum(c){return c.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);}
function contrast(a,b){const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
// Worst opposing backdrops: dark imagery beneath the light header, then
// white imagery beneath the dark header. Both retain readable primary type.
assert.ok(contrast([57,34,54],composite(rgba(surface),[0,0,0]))>7,'light surface keeps strong text contrast over dark moving scene');
assert.ok(contrast([247,238,232],composite(rgba(dark),[255,255,255]))>7,'dark surface keeps strong text contrast over light moving scene');
console.log('header-tone: actual ownership batching, hysteresis, forward/reverse transfer, idle/late availability, isolated persistent header, atomic foreground/surface/CTA changes and worst-backdrop contrast passed');

'use strict';
// The four Google reviews on the home: what a closed row says is what that person
// wrote, the list works without its script, and the ribbon stays on its rule.
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),list=html.slice(html.indexOf('<ul class="reviews"'),html.indexOf('</ul>',html.indexOf('<ul class="reviews"')));
const rows=list.split('<li').slice(1),words=(s)=>s.replace(/<[^>]+>/g,'').replace(/[«»]/g,'').trim();
const source=read('js/11-reviews.js'),box={Math};
vm.runInNewContext(source.slice(source.indexOf('  function clamp'),source.indexOf('  var rows'))+'\nout=ribbon;',box);

test('the line of a row is in its own passage, word for word',()=>{
  assert.equal(rows.length,4);
  for(const r of rows){
    const line=words(/reviews__line">(.*?)<\/span>/.exec(r)[1]).replace(/\.$/,''),said=/<blockquote><p>(.*?)<\/p>/.exec(r)[1];
    assert.equal(words(/<b>(.*?)<\/b>/.exec(said)[1]).toLowerCase(),line.toLowerCase());
    assert.ok(words(said).length>line.length*2,'the passage says more than the line');
  }
});
test('plain details, one of them open, first name and initial only',()=>{
  for(const r of rows){assert.ok(/<details[^>]*>\s*<summary>/.test(r));assert.match(/reviews__who">(.*?)</.exec(r)[1],/^\p{Lu}\p{Ll}+ \p{Lu}\.$/u);}
  assert.equal(rows.filter(r=>/<details[^>]* open>/.test(r)).length,1);
});
test('one ribbon for all: it starts from nothing, grows, and ends on its ring within the row',()=>{
  assert.ok(!list.includes('data-ribbon'));
  for(const w of [272,343,706,1026,1500]){
    assert.equal(box.out(w,0),'');
    let before=0,round=0;
    for(let t=1;t<=60;t++){
      const d=box.out(w,t/60),line=+/^M0 0L([\d.]+) 0/.exec(d)[1],ring=d.split('M')[2];
      assert.ok(!/NaN|Infinity/.test(d)&&line>=before,'the line never goes back while it is drawn');before=line;
      if(!ring) continue;
      // How much of the ring is really drawn: each arc from where the pen is to
      // where it ends (one that ends where it starts draws nothing).
      let pen=ring.split('A')[0].trim().split(' ').map(Number),sum=0,r=0;const x0=pen[0];
      for(const a of ring.split('A').slice(1)){
        const n=a.trim().split(' ').map(Number);r=n[0];const mid=x0+r,ang=(p)=>Math.atan2(p[1],p[0]-mid),end=[n[5],n[6]];
        assert.ok(Math.abs(Math.hypot(end[0]-mid,end[1])-r)<.05,'on the ring');
        sum+=(ang(end)-ang(pen)+4*Math.PI)%(2*Math.PI);pen=end;
      }
      assert.ok(sum>=round-.02,'it closes one way');round=sum;assert.ok(x0+2*r<=w-1,'within the row');
    }
    assert.ok(round>2*Math.PI-.02,`a whole ring at ${w}: ${round}`);
  }
});
test('an open row changes nothing the page ribbon measures',()=>{
  const s=read('js/04-ribbon.js');
  assert.ok(s.includes('.reviews [open] .reviews__more'));
  assert.equal((s.match(/opened\(J\)/g)||[]).length,5,'the stretch, the stamp and the observer take it off');
});
test('one open at a time, and the chosen row is never left under the header',()=>{
  const el=(more)=>Object.assign({attrs:{},on:{},style:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.on[k]=f;},classList:{set:new Set(),add(){},toggle(k,v){v?this.set.add(k):this.set.delete(k);}}},more);
  const details=[0,1,2,3].map(i=>{const box=el({offsetHeight:200}),sum=el({});return el({open:i===0,top:0,box,sum,parentNode:{insertBefore(){}},querySelector:q=>q==='summary'?sum:box,getBoundingClientRect(){return{top:this.top};}});});
  const ul=el({clientWidth:700,querySelectorAll:()=>details,querySelector:()=>el({})}),moved=[];
  const window={matchMedia:()=>({matches:true}),scrollY:5000,scrollTo:o=>moved.push(o.top),addEventListener(){}};
  const document={querySelector:q=>q==='.reviews'?ul:{offsetHeight:72},createElementNS:()=>el({querySelector:()=>el({})})};
  vm.runInNewContext(source,{window,document,Math,requestAnimationFrame(){}});
  const open=()=>details.map(d=>+d.open).join(''),press=i=>details[i].sum.on.click({preventDefault(){}});
  details[2].top=600;press(2);assert.equal(open(),'0010');assert.deepEqual(moved,[],'it stays where it can be read');
  details[3].top=150;press(3);assert.equal(open(),'0001');assert.deepEqual(moved,[5000-(72+24-(150-200))],'the page goes along');
  press(3);assert.equal(open(),'0000');
  details[1].open=true;details[1].on.toggle();assert.equal(open(),'0100');details[0].open=true;details[0].on.toggle();assert.equal(open(),'1000','also when the browser opens one itself');
});

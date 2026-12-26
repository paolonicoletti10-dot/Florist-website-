'use strict';
// The four Google reviews on the home: what a closed row says is what that person
// wrote, the list works without its script, and each ribbon stays on its rule.
const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),list=html.slice(html.indexOf('<ul class="reviews"'),html.indexOf('</ul>',html.indexOf('<ul class="reviews"')));
const rows=list.split('<li').slice(1),words=(s)=>s.replace(/<[^>]+>/g,'').replace(/[«»]/g,'').trim();
const source=read('js/11-reviews.js'),box={Math};
vm.runInNewContext(source.slice(source.indexOf('  function clamp'),source.indexOf('  /* ---------- The rows'))+'\nout=RIBBON;',box);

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
test('four rows, four different ribbons, all in the script',()=>{
  const kinds=rows.map(r=>/data-ribbon="(\w+)"/.exec(r)[1]);
  assert.equal(new Set(kinds).size,4);
  kinds.forEach(k=>assert.ok(box.out[k],k));
});
test('a ribbon starts from nothing, grows, and ends within its row',()=>{
  let frames=0;
  for(const [name,kind] of Object.entries(box.out)) for(const w of [272,343,706,1026,1500]){
    const h=Math.max(8,Math.min(16,w*.0125)),draw=kind.lay(w,h);
    let before=0;
    assert.equal(draw(0,0).join(''),'',name+' closed');
    if(!kind.back) assert.equal(draw(1,1).join(''),'',name+' gone');
    for(let b=1;b<=60;b++){
      const d=draw(0,b/60).join(''),n=(d.match(/-?\d+(\.\d+)?/g)||[]).map(Number);frames++;
      assert.ok(!/NaN|Infinity/.test(d),name);
      let far=0;
      for(let i=0;i<n.length;i+=2){far=Math.max(far,n[i]);assert.ok(n[i]>=-1&&n[i]<=w+1,`${name} ${w}: x ${n[i]}`);assert.ok(Math.abs(n[i+1])<=h*1.6,`${name} ${w}: y ${n[i+1]}`);}
      assert.ok(far>=before-1,name+' never goes back while it is drawn');before=far;
    }
    assert.ok(before>w-12,`${name} ${w} reaches the end: ${before}`);
  }
  assert.equal(frames,4*5*60);
});
test('an open row changes nothing the page ribbon measures',()=>{
  const s=read('js/04-ribbon.js');
  assert.ok(s.includes('.reviews [open] .reviews__more'));
  assert.equal((s.match(/opened\(J\)/g)||[]).length,5,'the stretch, the stamp and the observer take it off');
});

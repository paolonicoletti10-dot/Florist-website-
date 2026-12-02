/* Offer → focus → four-face testimonial turntable.
   Motion is a pure function of the chapter's shared scroll cursor. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RiccardoVoices = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  var T = { photoScale: .5, arrive: .50, zoom: [.56, .63],
    turns: [[.67,.72],[.78,.83],[.88,.93]], stops: [.65,.75,.85,.95], exit: [.97,.995] };
  function clamp(x,a,b) { return Math.max(a,Math.min(b,x)); }
  function ease(a,b,p) { var t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t); }
  function sample(p) {
    p=clamp(p,0,1);
    var focus=ease(T.zoom[0],T.zoom[1],p), turn=0;
    T.turns.forEach(function (r) { turn+=ease(r[0],r[1],p); });
    var nearest=Math.round(turn), face=Math.abs(turn-nearest)<.0001?nearest:-1;
    return {focus:focus,turn:turn,face:p>=T.arrive?face:-1,exit:ease(T.exit[0],T.exit[1],p)};
  }
  function layout(W,H,header) {
    var height=Math.min(560,H*.59,(W-48)*16/9/(1.14*1.5),(H-header-164)/1.14), width=height*9/16;
    var zoom=Math.min(1.14,(H-header-88)/height,(W-42)/width);
    zoom=Math.max(1,zoom);
    return {width:width,height:height,zoom:zoom,cy:(header+H)/2};
  }
  function create(sec, select) {
    var root=sec.querySelector('.voices');
    if(!root) return null;
    var cube=root.querySelector('.voices__cube'), focus=root.querySelector('.voices__focus');
    var faces=[].slice.call(root.querySelectorAll('.voice-face'));
    var wash=sec.querySelector('.tales__isolation'), heading=root.querySelector('.voices__heading');
    var caption=root.querySelector('[data-voice-caption]'), nav=root.querySelector('.voices__nav');
    var prev=root.querySelector('[data-voice-prev]'), next=root.querySelector('[data-voice-next]');
    var note=root.querySelector('.note--offer');
    var model=null, state=null, last=-2, css=new WeakMap();
    function style(n,k,v) { if(!n)return;var m=css.get(n)||{};if(m[k]!==v){m[k]=v;css.set(n,m);n.style[k]=v;} }
    function go(delta) { if(state)select(T.stops[clamp(Math.round(state.turn)+delta,0,3)]); }
    if(prev)prev.addEventListener('click',function(){go(-1);});
    if(next)next.addEventListener('click',function(){go(1);});
    function render(p, onscreen) {
      state=sample(p);
      if(!model)return;
      var zoom=1+(model.zoom-1)*state.focus;
      style(focus,'transform','scale('+zoom.toFixed(6)+')');
      style(cube,'transform','translateZ('+(-model.width/2)+'px) rotateY('+(-state.turn*90).toFixed(6)+'deg)');
      // The isolation layer sits in the same translated world, behind the
      // one real offer panel; there is no screenshot swap or duplicated card.
      style(wash,'opacity',(state.focus*.96*(1-state.exit)).toFixed(4));
      if(heading)heading.style.opacity=(ease(.635,.67,p)).toFixed(4);
      // The note beside the offer leads on to the videos, and goes as the cube turns.
      if(note)style(note,'opacity',(state.focus*(1-clamp(state.turn*4,0,1))*(1-state.exit)).toFixed(4));
      if(nav){nav.style.opacity=state.focus.toFixed(4);nav.inert=state.focus<.99||!onscreen;}
      sec.style.setProperty('--voice-focus',state.focus.toFixed(4));
      var active=onscreen?state.face:-1;
      if(active!==last){
        last=active;
        faces.forEach(function(face,i){
          var on=i===active;
          face.inert=!on;face.setAttribute('aria-hidden',on?'false':'true');
          face.classList.toggle('is-front',on);
          var button=face.querySelector('.vid');
          if(button) button.dataset.visible=on?'true':'false';
          var v=face.querySelector('video');
          if(v&&!on)v.pause();
        });
        if(caption)caption.textContent=active>0?'Testimonianza '+('0'+active).slice(-2)+' / 03':active===0?'Il tuo percorso, in pratica.':'Continua a scorrere';
      }
      if(prev)prev.disabled=state.turn<.001;
      if(next)next.disabled=state.turn>2.999;
    }
    sec.classList.add('has-voices');
    return {layout:function(x,W,H,wide){
      var header=parseFloat(getComputedStyle(sec).getPropertyValue('--header-h'))||72;
      model=layout(W,H,header);
      root.style.left=x+'px';root.style.top='0px';root.style.width=model.width+'px';root.style.height=H+'px';
      focus.style.top=(model.cy-model.height/2)+'px';focus.style.width=model.width+'px';focus.style.height=model.height+'px';
      cube.style.setProperty('--depth',(model.width/2)+'px');
      // render() owns the parent transform, including after layout refresh.
      // Each settled face stays at z=0 with no perspective size jump.
      faces.forEach(function(face,i){face.style.transform='rotateY('+(i*90)+'deg) translateZ('+(model.width/2)+'px)';});
      var cam=(W-model.width)/2-x;
      if(wash){wash.style.left=(-cam)+'px';wash.style.width=W+'px';wash.style.height=H+'px';}
      if(heading){heading.style.width=(W-48)+'px';heading.style.left=((model.width-W+48)/2)+'px';heading.style.top=(header+28)+'px';}
      if(nav){nav.style.top=Math.min(H-56,model.cy+model.height*model.zoom/2+22)+'px';nav.style.width=(W-48)+'px';nav.style.left=((model.width-W+48)/2)+'px';}
      // The band reaches the offer behind its upper half and leaves from the
      // focused card's right side (`card`, as it stands once zoomed).
      var h=model.height*model.zoom;
      return {cam:cam,left:x,right:x+model.width,node:{x:x+model.width/2,y:model.cy-h*.2},
        card:{right:x+model.width/2+model.width*model.zoom/2,top:model.cy-h/2,h:h}};
    },render:render};
  }
  return {timing:T,sample:sample,layout:layout,create:create};
});

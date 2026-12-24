/* Savary maneuver lessons: shared deck engine. No outside requests.
   Keys: arrows / space / PageUp / PageDown move, Home/End, N notes, O overview, F fullscreen, R replay animation.
   Components built from markup:
     <div class="fig fp" data-dur="12" data-glyph="top|side" data-steps="#id" [data-loop="0"] [data-pfd="#pfdid"]> <svg>…<path class="route" d=…/> …<g class="cue" data-at=".3">…</g></svg></div>
       An airplane flies the .route path, drawing a magenta trail. Cues appear at their fraction of the route.
       <ol class="steps" id=…><li data-at=".2">…</li></ol> lights up step by step as the airplane passes.
     <div class="pfd" data-keys='[{"t":0,"p":0,"b":0,"ias":95,"alt":3000,"hdg":360,"vs":0},…]' data-dur="12">
       A live primary flight display interpolating between keyframes (t is 0..1 of the cycle).
     <div class="lfcalc" data-vs="50"> bank slider with load factor 1/cos(bank) and stall speed Vs*sqrt(n).
*/
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
var stage=document.getElementById('stage'), vp=document.getElementById('vp');
var slides=[].slice.call(document.querySelectorAll('.s'));
var cur=-1, raf=0, reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
/* The fixed "All lessons" link (#lib-back) sits top-left over the viewport. When the letterbox above the stage
   is shorter than the link, the stage is scaled into the space below it so the link never covers slide text. */
function fit(){var w=innerWidth,h=innerHeight,k=Math.min(w/1920,h/1080),top=(h-1080*k)/2;
  var lb=document.getElementById('lib-back'),band=0;
  if(lb&&getComputedStyle(lb).display!=='none'){var r=lb.getBoundingClientRect();band=Math.ceil(r.bottom+6);}
  if(band&&top<band){k=Math.min(w/1920,(h-band)/1080);top=band+(h-band-1080*k)/2;}
  stage.style.transform='translate('+((w-1920*k)/2)+'px,'+top+'px) scale('+k+')';}
addEventListener('resize',fit);fit();

/* ---------- background: night terrain grid ---------- */
var sky=document.getElementById('sky');
if(sky&&sky.getContext&&sky.getContext('2d')){
  var cx=sky.getContext('2d'),st=[];sky.width=1920;sky.height=1080;
  for(var i=0;i<140;i++)st.push([Math.random()*1920,Math.random()*560,Math.random()*1.6+.2,Math.random()*6.28]);
  var t0=performance.now();
  (function bg(now){
    var t=(now-t0)/1000;cx.clearRect(0,0,1920,1080);
    var g=cx.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#03050a');g.addColorStop(.55,'#071121');g.addColorStop(.56,'#06100c');g.addColorStop(1,'#020403');
    cx.fillStyle=g;cx.fillRect(0,0,1920,1080);
    for(var i=0;i<st.length;i++){var s=st[i];cx.globalAlpha=.35+.35*Math.sin(t*1.3+s[3]);cx.fillStyle='#cfe6ff';cx.fillRect(s[0],s[1],s[2],s[2]);}
    cx.globalAlpha=1;var hz=600;cx.strokeStyle='#26dcf2';
    for(var k=0;k<26;k++){var z=((k+(t*.35)%1)/26);var y=hz+Math.pow(z,2.2)*480;cx.globalAlpha=.05+z*.22;cx.beginPath();cx.moveTo(0,y);cx.lineTo(1920,y);cx.stroke();}
    for(var j=-24;j<=24;j++){cx.globalAlpha=.12;cx.beginPath();cx.moveTo(960+j*12,hz);cx.lineTo(960+j*160,1080);cx.stroke();}
    cx.globalAlpha=.5;var hg=cx.createLinearGradient(0,hz-40,0,hz+20);hg.addColorStop(0,'rgba(38,220,242,0)');hg.addColorStop(1,'rgba(38,220,242,.25)');cx.fillStyle=hg;cx.fillRect(0,hz-40,1920,60);cx.globalAlpha=1;
    if(!reduce)requestAnimationFrame(bg);
  })(t0);
}

/* ---------- shared SVG defs ---------- */
function defs(svg){
  if(svg.querySelector('#glowmg'))return;
  var d=document.createElementNS(NS,'defs');
  d.innerHTML='<filter id="glowmg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
  '<marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#26dcf2"/></marker>'+
  '<marker id="arwm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff4fd8"/></marker>'+
  '<marker id="arwa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffb21e"/></marker>'+
  '<g id="acTop"><path d="M0-26 C3-26 4-20 4-12 L4-4 L30 4 L30 10 L4 7 L3 20 L11 25 L11 29 L0 27 L-11 29 L-11 25 L-3 20 L-4 7 L-30 10 L-30 4 L-4 -4 L-4-12 C-4-20 -3-26 0-26Z" fill="#fff" stroke="#000" stroke-width="1.5"/><circle r="2.5" cy="-14" fill="#26dcf2"/></g>'+
  '<g id="acSide"><path d="M30 0 C30-4 24-7 14-7 L4-8 L-2-15 L-8-15 L-6-7 L-26-6 L-34-18 L-40-18 L-37-3 C-37 2 -30 3 -20 3 L16 4 C25 4 30 3 30 0Z" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M8-6 L-8-5" stroke="#26dcf2" stroke-width="3"/><rect x="28" y="-9" width="3" height="18" fill="#8d9aab"/></g>';
  svg.insertBefore(d,svg.firstChild);
}

/* ---------- flight path figures ---------- */
function FP(el){
  var svg=el.querySelector('svg');defs(svg);
  var route=svg.querySelector('.route');this.el=el;this.ok=!!route;if(!route)return;
  this.route=route;this.L=route.getTotalLength();
  var tr=document.createElementNS(NS,'path');tr.setAttribute('class','trail');tr.setAttribute('d',route.getAttribute('d'));
  tr.style.strokeDasharray=this.L+' '+this.L;tr.style.strokeDashoffset=this.L;route.parentNode.insertBefore(tr,route.nextSibling);this.trail=tr;
  var ac=document.createElementNS(NS,'g');ac.setAttribute('class','ac');
  var u=document.createElementNS(NS,'use');var side=el.getAttribute('data-glyph')==='side';
  u.setAttribute('href',side?'#acSide':'#acTop');var sc=parseFloat(el.getAttribute('data-scale')||'1');
  u.setAttribute('transform','scale('+sc+')');ac.appendChild(u);svg.appendChild(ac);this.ac=ac;this.side=side;
  this.dur=parseFloat(el.getAttribute('data-dur')||'10')*1000;this.loop=el.getAttribute('data-loop')!=='0';
  this.cues=[].slice.call(svg.querySelectorAll('.cue'));
  var sid=el.getAttribute('data-steps');this.steps=sid?[].slice.call(document.querySelectorAll(sid+' li')):[];
  var pid=el.getAttribute('data-pfd');this.pfd=pid?document.querySelector(pid):null;
  this.bank=el.getAttribute('data-bank');
}
FP.prototype.set=function(f){
  if(!this.ok)return;var L=this.L,p=this.route.getPointAtLength(f*L),q=this.route.getPointAtLength(Math.min(L,f*L+1)),q0=this.route.getPointAtLength(Math.max(0,f*L-1));
  var a=Math.atan2(q.y-q0.y,q.x-q0.x)*180/Math.PI;var rot=this.side?a:a+90;
  if(this.side&&q.x<q0.x){this.ac.setAttribute('transform','translate('+p.x+','+p.y+') rotate('+(a+180)+') scale(-1,1)');}
  else this.ac.setAttribute('transform','translate('+p.x+','+p.y+') rotate('+rot+')');
  this.trail.style.strokeDashoffset=L*(1-f);
  for(var i=0;i<this.cues.length;i++){var at=parseFloat(this.cues[i].getAttribute('data-at')||'0');this.cues[i].classList.toggle('on',f>=at);}
  var n=-1;for(var j=0;j<this.steps.length;j++){var s=parseFloat(this.steps[j].getAttribute('data-at')||'0');if(f>=s)n=j;}
  for(var k=0;k<this.steps.length;k++){this.steps[k].classList.toggle('now',k===n);this.steps[k].classList.toggle('done',k<n);}
  if(this.pfd&&this.pfd._pfd)this.pfd._pfd.set(f);
};
FP.prototype.tick=function(now){
  if(!this.start)this.start=now;var f=(now-this.start)/this.dur;
  if(f>=1){if(this.loop&&f>=1+1500/this.dur){this.start=now;f=0;}else f=1;}
  this.set(f);
};

/* ---------- PFD ---------- */
function lerp(a,b,u){return a+(b-a)*u}
function angLerp(a,b,u){var d=((b-a)%360+540)%360-180;return (a+d*u+360)%360}
function PFD(el){
  var keys;try{keys=JSON.parse(el.getAttribute('data-keys'))}catch(e){keys=[{t:0,p:0,b:0,ias:100,alt:3000,hdg:360,vs:0}]}
  this.keys=keys;this.el=el;this.dur=parseFloat(el.getAttribute('data-dur')||'10')*1000;this.loop=el.getAttribute('data-loop')!=='0';
  var W=640,H=520;
  var s='<svg viewBox="0 0 '+W+' '+H+'"><defs><clipPath id="pc'+PFD.n+'"><rect x="110" y="40" width="420" height="400" rx="14"/></clipPath></defs>'+
  '<rect x="0" y="0" width="'+W+'" height="'+H+'" rx="18" fill="#05080d" stroke="#2a3646" stroke-width="2"/>'+
  '<g clip-path="url(#pc'+PFD.n+')"><g class="hz"><rect x="-500" y="-1400" width="1640" height="1640" fill="#2b7de0"/><rect x="-500" y="240" width="1640" height="1640" fill="#8c5a2c"/><line x1="-500" y1="240" x2="1140" y2="240" stroke="#fff" stroke-width="3"/><g class="lad"></g></g></g>'+
  '<g class="bk" transform="translate(320,240)"></g>'+
  '<path d="M200 240 h70 v14 M440 240 h-70 v14" stroke="#ffb21e" stroke-width="7" fill="none"/><rect x="314" y="234" width="12" height="12" fill="#ffb21e"/>'+
  '<polygon points="320,96 310,114 330,114" fill="#ffb21e"/>'+
  '<rect x="18" y="40" width="84" height="400" rx="8" fill="#0b1017" stroke="#2a3646"/><g class="spd"></g><rect x="14" y="220" width="92" height="40" rx="6" fill="#000" stroke="#fff"/><text class="ias" x="98" y="249" fill="#fff" font-size="26" text-anchor="end"></text>'+
  '<rect x="538" y="40" width="96" height="400" rx="8" fill="#0b1017" stroke="#2a3646"/><g class="altt"></g><rect x="534" y="220" width="104" height="40" rx="6" fill="#000" stroke="#fff"/><text class="alt" x="630" y="249" fill="#fff" font-size="24" text-anchor="end"></text>'+
  '<text class="vs" x="586" y="474" fill="#3dff8f" font-size="20" text-anchor="middle"></text><text x="586" y="500" fill="#8d9aab" font-size="13" text-anchor="middle">FPM</text>'+
  '<rect x="240" y="452" width="160" height="44" rx="6" fill="#000" stroke="#26dcf2"/><text class="hdg" x="320" y="483" fill="#26dcf2" font-size="26" text-anchor="middle"></text>'+
  '<text x="60" y="474" fill="#8d9aab" font-size="13" text-anchor="middle">KIAS</text><text class="ball" x="320" y="430" fill="#fff" font-size="14" text-anchor="middle"></text></svg>';
  PFD.n++;el.innerHTML=s;var q=function(c){return el.querySelector(c)};
  this.hz=q('.hz');this.lad=q('.lad');this.bk=q('.bk');this.spd=q('.spd');this.altt=q('.altt');
  this.tIas=q('.ias');this.tAlt=q('.alt');this.tVs=q('.vs');this.tHdg=q('.hdg');
  var l='';for(var p=-30;p<=30;p+=5){if(!p)continue;var y=240-p*8,w=p%10?40:80;l+='<line x1="'+(320-w/2)+'" y1="'+y+'" x2="'+(320+w/2)+'" y2="'+y+'" stroke="#fff" stroke-width="2"/>'+(p%10?'':'<text x="'+(320+w/2+8)+'" y="'+(y+6)+'" fill="#fff" font-size="16">'+Math.abs(p)+'</text>');}
  this.lad.innerHTML=l;
  var b='<path d="M-150,0 A150 150 0 0 1 150 0" transform="rotate(-90) rotate(0)" fill="none"/>';
  [-60,-45,-30,-20,-10,0,10,20,30,45,60].forEach(function(a){var r=150,ln=(a%30===0)?22:(Math.abs(a)===45?16:12);b+='<line x1="0" y1="'+(-r)+'" x2="0" y2="'+(-r-ln)+'" stroke="#fff" stroke-width="3" transform="rotate('+a+')"/>';});
  this.bk.innerHTML=b;this.set(0);el._pfd=this;
}
PFD.n=0;
PFD.prototype.at=function(f){
  var k=this.keys,i=0;if(f<=k[0].t)return k[0];if(f>=k[k.length-1].t)return k[k.length-1];
  while(i<k.length-1&&k[i+1].t<f)i++;var a=k[i],c=k[i+1],u=(f-a.t)/((c.t-a.t)||1);u=u*u*(3-2*u);
  return {p:lerp(a.p,c.p,u),b:lerp(a.b,c.b,u),ias:lerp(a.ias,c.ias,u),alt:lerp(a.alt,c.alt,u),hdg:angLerp(a.hdg,c.hdg,u),vs:lerp(a.vs||0,c.vs||0,u)};
};
PFD.prototype.set=function(f){
  var v=this.at(f);
  this.hz.setAttribute('transform','rotate('+(-v.b)+' 320 240) translate(0 '+(v.p*8)+')');
  var tk='';var base=Math.round(v.ias/10)*10;for(var s=base-30;s<=base+30;s+=10){var y=240-(s-v.ias)*5;if(y<50||y>430||s<0)continue;tk+='<line x1="84" y1="'+y+'" x2="102" y2="'+y+'" stroke="#fff" stroke-width="2"/><text x="78" y="'+(y+7)+'" fill="#cfd8e2" font-size="18" text-anchor="end">'+s+'</text>';}
  this.spd.innerHTML=tk;
  var ta='';var ab=Math.round(v.alt/100)*100;for(var a=ab-300;a<=ab+300;a+=100){var y2=240-(a-v.alt)*0.6;if(y2<50||y2>430)continue;ta+='<line x1="538" y1="'+y2+'" x2="556" y2="'+y2+'" stroke="#fff" stroke-width="2"/><text x="628" y="'+(y2+7)+'" fill="#cfd8e2" font-size="17" text-anchor="end">'+a+'</text>';}
  this.altt.innerHTML=ta;
  this.tIas.textContent=Math.round(v.ias);this.tAlt.textContent=Math.round(v.alt/10)*10;
  var vs=Math.round(v.vs/50)*50;this.tVs.textContent=(vs>0?'+':'')+vs;
  var h=Math.round(v.hdg)%360;if(h===0)h=360;this.tHdg.textContent=('00'+h).slice(-3)+'°';
};
PFD.prototype.tick=function(now){if(!this.start)this.start=now;var f=(now-this.start)/this.dur;if(f>=1){if(this.loop){this.start=now;f=0}else f=1}this.set(f)};

/* ---------- load factor calculator ---------- */
function LF(el){
  var vs=parseFloat(el.getAttribute('data-vs')||'0');
  el.innerHTML='<div class="lbl2"><span>Bank angle</span><b class="bv">45°</b></div><input type="range" min="0" max="75" step="1" value="45" aria-label="Bank angle">'+
  '<div class="grid2" style="margin-top:14px"><div class="card cy"><small class="dim">LOAD FACTOR 1/cos(bank)</small><div class="big lfv"></div></div><div class="card am"><small class="dim">STALL SPEED RISE √n</small><div class="big vsv"></div></div></div>';
  var r=el.querySelector('input'),bv=el.querySelector('.bv'),lv=el.querySelector('.lfv'),sv=el.querySelector('.vsv');
  function up(){var b=+r.value,n=1/Math.cos(b*Math.PI/180);bv.textContent=b+'°';lv.innerHTML=n.toFixed(2)+'<small>G</small>';
    sv.innerHTML=vs?Math.round(vs*Math.sqrt(n))+'<small>KT (from '+vs+')</small>':'+'+Math.round((Math.sqrt(n)-1)*100)+'<small>%</small>';}
  r.addEventListener('input',up);r.addEventListener('keydown',function(e){e.stopPropagation()});up();
}

/* ---------- build ---------- */
var fps=[],pfds=[];
slides.forEach(function(sl){
  sl._fp=[].slice.call(sl.querySelectorAll('.fp')).map(function(e){return new FP(e)});
  sl._pfd=[].slice.call(sl.querySelectorAll('.pfd[data-keys]')).map(function(e){return new PFD(e)});
  [].slice.call(sl.querySelectorAll('.lfcalc')).forEach(function(e){LF(e)});
  sl._frags=[].slice.call(sl.querySelectorAll('.f'));
});
// a PFD driven by a flight path is not animated on its own
slides.forEach(function(sl){sl._fp.forEach(function(fp){if(fp.pfd){sl._pfd=sl._pfd.filter(function(p){return p.el!==fp.pfd})}})});

/* ---------- chrome ---------- */
var total=slides.length,title=document.title;
slides.forEach(function(sl,i){var pg=document.createElement('div');pg.className='pg';pg.innerHTML='<span>PAGE</span><b>'+('0'+(i+1)).slice(-2)+'/'+('0'+total).slice(-2)+'</b>';sl.appendChild(pg)});
var barf=document.getElementById('barf'),notes=document.getElementById('notesp'),ov=document.getElementById('ov'),ovg=document.getElementById('ovg');
slides.forEach(function(sl,i){var b=document.createElement('button');b.innerHTML='<span class="n">'+(i+1)+'</span><span class="h"></span>';b.querySelector('.h').textContent=sl.getAttribute('data-title')||('Slide '+(i+1));b.addEventListener('click',function(){ov.classList.remove('on');go(i)});ovg.appendChild(b)});

function loop(now){
  var sl=slides[cur];if(!sl)return;
  sl._fp.forEach(function(f){f.tick(now)});sl._pfd.forEach(function(p){p.tick(now)});
  raf=requestAnimationFrame(loop);
}
function restart(sl){sl._fp.forEach(function(f){f.start=0});sl._pfd.forEach(function(p){p.start=0});
  if(reduce){sl._fp.forEach(function(f){f.set(1)});return;}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function go(i,back){
  if(i<0||i>=total||i===cur)return;var old=slides[cur];
  if(old){old.classList.remove('on','enter','back');old.classList.add('leave');setTimeout(function(){old.classList.remove('leave')},450);}
  cur=i;var sl=slides[i];sl.classList.add('on','enter');if(back)sl.classList.add('back');
  setTimeout(function(){sl.classList.remove('enter')},1100);
  sl._frags.forEach(function(f){f.classList.toggle('vis',!!back)});
  barf.style.width=((i+1)/total*100)+'%';
  var n=sl.querySelector('.notes');notes.innerHTML='<h4>SPEAKER NOTES · '+(i+1)+'/'+total+'</h4>'+(n?n.innerHTML:'<p class="dim">No notes for this slide.</p>');
  [].slice.call(ovg.children).forEach(function(b,k){b.classList.toggle('cur',k===i)});
  try{if(history.replaceState)history.replaceState(null,'','#'+(i+1))}catch(e){}
  restart(sl);
}
function next(){var sl=slides[cur],h=sl._frags.filter(function(f){return !f.classList.contains('vis')});if(h.length){h[0].classList.add('vis');return}go(cur+1)}
function prev(){var sl=slides[cur],v=sl._frags.filter(function(f){return f.classList.contains('vis')});if(v.length){v[v.length-1].classList.remove('vis');return}go(cur-1,true)}
document.addEventListener('keydown',function(e){
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
  var k=e.key;
  if(k==='ArrowRight'||k===' '||k==='PageDown'||k==='ArrowDown'){e.preventDefault();next()}
  else if(k==='ArrowLeft'||k==='PageUp'||k==='ArrowUp'){e.preventDefault();prev()}
  else if(k==='Home')go(0,true);else if(k==='End')go(total-1);
  else if(k==='n'||k==='N')notes.classList.toggle('on');
  else if(k==='o'||k==='O')ov.classList.toggle('on');
  else if(k==='r'||k==='R')restart(slides[cur]);
  else if(k==='f'||k==='F'){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen()}
  else if(k==='Escape'){ov.classList.remove('on');notes.classList.remove('on')}
});
var tx=0,ty=0;
vp.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
vp.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){dx<0?next():prev()}},{passive:true});
function bind(id,fn){var b=document.getElementById(id);if(b)b.addEventListener('click',fn)}
bind('bPrev',prev);bind('bNext',next);bind('bNotes',function(){notes.classList.toggle('on')});bind('bOv',function(){ov.classList.toggle('on')});bind('bReplay',function(){restart(slides[cur])});
bind('ovClose',function(){ov.classList.remove('on')});
/* ---------- keep every slide inside the frame ----------
   Measures each slide's laid-out content (ignoring animations and transforms). If anything
   would run past the bottom or right edge, the slide's content is zoomed down just enough
   to fit. Nothing is cut and no text is removed. Results: window.deckFit, data-fit on each slide. */
var FIT_BOTTOM=975, FIT_RIGHT=1860, FIT_TOP=84;
function offs(el,root){var t=0,l=0,e=el;while(e&&e!==root){t+=e.offsetTop;l+=e.offsetLeft;e=e.offsetParent;if(e&&!root.contains(e))return null}return e===root?[t,l]:null}
function fitSlide(sl){
  sl.style.zoom='';var on=sl.classList.contains('on');
  sl.classList.add('measure');if(!on)sl.classList.add('on');
  var maxB=0,maxR=0,els=sl.querySelectorAll('*');
  for(var i=0;i<els.length;i++){var el=els[i];
    if(!(el instanceof HTMLElement)||!el.offsetParent)continue;
    if(el.closest('.notes,.src,.pg'))continue;
    var cs=getComputedStyle(el);if(cs.position==='absolute'||cs.position==='fixed')continue;
    if(cs.display==='inline'){/* an inline box that wraps reports offsetLeft of its first line plus the full width of all lines, which is not a real edge; measure its line boxes instead */
      var sr=sl.getBoundingClientRect(),sc=sr.width/1920||1,rs=el.getClientRects();
      for(var j=0;j<rs.length;j++){maxB=Math.max(maxB,(rs[j].bottom-sr.top)/sc);maxR=Math.max(maxR,(rs[j].right-sr.left)/sc);}
      continue;}
    var o=offs(el,sl);if(!o)continue;
    maxB=Math.max(maxB,o[0]+el.offsetHeight);maxR=Math.max(maxR,o[1]+el.offsetWidth);
  }
  if(!on)sl.classList.remove('on');sl.classList.remove('measure');
  var k=1;
  if(maxB>FIT_BOTTOM)k=Math.min(k,(FIT_BOTTOM-FIT_TOP)/(maxB-FIT_TOP));
  if(maxR>FIT_RIGHT)k=Math.min(k,FIT_RIGHT/maxR);
  if(k<1)k=Math.max(.6,Math.floor(k*0.985*1000)/1000);
  if(k<1){sl.style.zoom=k;sl.setAttribute('data-fit',k)}else sl.removeAttribute('data-fit');
  return {slide:slides.indexOf(sl)+1,title:sl.getAttribute('data-title')||'',bottom:Math.round(maxB),right:Math.round(maxR),zoom:k};
}
function fitAll(){window.deckFit=slides.map(fitSlide).filter(function(r){return r.zoom<1})}
fitAll();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);
addEventListener('load',fitAll);
var h=parseInt((location.hash||'').slice(1),10);go(h>0&&h<=total?h-1:0);
var help=document.getElementById('help');if(help)setTimeout(function(){help.classList.add('off')},4500);
})();

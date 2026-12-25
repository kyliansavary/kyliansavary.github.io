/* SAVARY FLIGHT DECK ENGINE — see AUTHORING.md for the slide vocabulary. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const body=document.body;

/* ---------- airplane sprites (Piper PA-28-181 style, low wing) ---------- */
const SPR=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker>
<marker id="arw-mg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff4fd8"/></marker>
<marker id="arw-cy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2ad8f0"/></marker>
<marker id="arw-wh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#f7f4ec"/></marker>
<marker id="arw-am" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffb21f"/></marker>
<marker id="arw-rd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff4d5e"/></marker>
<marker id="arw-gr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#3fe08f"/></marker>
<g id="ac-top" fill="currentColor"><path d="M0-30c2.6 0 3.6 3 3.6 8V-6l27 3v6L3.6 5V18l9 2.5V25H-12.6v-4.5l9-2.5V5L-31 3v-6l27.4-3V-22c0-5 1-8 3.6-8z"/><circle cy="-22" r="1.6" fill="#0b1424"/></g>
<g id="ac-side" fill="currentColor"><path d="M-34-4h8l6-9h4l3 7h30c6 0 11 2 13 5c-2 3-7 4-13 4H-30z"/><path d="M-6 3h20l-1 2H-6z" opacity=".75"/><path d="M14-6l7-1v5h-7z" fill="#0b1424" opacity=".7"/><circle cx="2" cy="9" r="2.4"/><circle cx="20" cy="9" r="2.4"/><path d="M2 5v3M20 5v3" stroke="currentColor" stroke-width="1.4"/><path d="M27-8v14" stroke="currentColor" stroke-width="1.2" opacity=".6"/></g>
<g id="ac-front" fill="currentColor"><path d="M-48 0L-7-3H7L48 0v3L7 1H-7L-48 3z"/><circle r="7.5"/><path d="M-1.6-19h3.2v12h-3.2z"/><path d="M-12-17h24v2.4h-24z" opacity=".8"/><path d="M-14 6v7M14 6v7" stroke="currentColor" stroke-width="2"/><circle cx="-14" cy="14" r="2.6"/><circle cx="14" cy="14" r="2.6"/></g>
</defs></svg>`;
body.insertAdjacentHTML('afterbegin',SPR);

/* ---------- chrome ---------- */
const meta=$('#deck-meta')?JSON.parse($('#deck-meta').textContent):{};
const slides=$$('#slides>section');
slides.forEach((s,i)=>{s.classList.add('s');s.dataset.i=i});
const stage=$('#stage'),vp=$('#vp');
stage.insertAdjacentHTML('afterbegin',`<canvas id="amb"></canvas><div id="hud"><span class="nm">${(meta.title||'').replace(/ \(Seminole\)$/,'')}</span><span class="ac">· ${meta.aircraft||'Piper Pilot 100i · PA-28-181'}</span><span class="codes">${(meta.codes||[]).map(c=>`<span>${c}</span>`).join('')}</span></div><div id="pg"></div>`);
slides.forEach((s,i)=>{s.dataset.pg=`${meta.title||document.title} · ${i+1} / ${slides.length}`;stage.appendChild(s)});
/* '100i' keeps its small i inside capitalised labels */
(()=>{const w=document.createTreeWalker(stage,NodeFilter.SHOW_TEXT),hit=[];while(w.nextNode()){const n=w.currentNode;if(/100i/.test(n.data)&&n.parentElement&&!n.parentElement.closest('svg,script,style,aside'))hit.push(n)}
 hit.forEach(n=>{if(getComputedStyle(n.parentElement).textTransform!=='uppercase')return;const o=document.createElement('x-t');n.data.split(/(P?100i)/).forEach(t=>{if(/100i/.test(t)){const c=document.createElement('x-c');c.textContent=t;o.appendChild(c)}else if(t)o.appendChild(document.createTextNode(t))});n.replaceWith(o)})})();
/* SVG children with a build class and their own transform attribute: move that transform onto a wrapper <g>,
   otherwise the CSS build transform overrides it (rotated labels would lose their rotation) */
document.querySelectorAll('#stage svg .b[transform], #stage svg .step[transform]').forEach(el=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform',el.getAttribute('transform'));el.removeAttribute('transform');el.parentNode.insertBefore(g,el);g.appendChild(el)});
const TOUCH=matchMedia('(pointer:coarse)').matches;
body.insertAdjacentHTML('beforeend',`<div id="bar"><div id="barf"></div></div>
<div id="nav" role="group" aria-label="Slide controls"><button class="nv" id="bo" title="All slides (O)" aria-label="All slides" aria-expanded="false">▦</button><button class="nv" id="bn" title="Speaker notes (N)" aria-label="Speaker notes" aria-expanded="false">✎</button><button class="nv" id="bf" title="Fullscreen (F)" aria-label="Fullscreen">⛶</button><button class="nv" id="br" title="Replay animation (R)" aria-label="Replay animation">↻</button><button class="nv" id="bm" title="More" aria-label="More controls" aria-expanded="false">⋯</button><button class="nv" id="prev" title="Back" aria-label="Previous">‹</button><button class="nv" id="next" title="Next" aria-label="Next">›</button></div>
<div id="notes" role="region" aria-label="Speaker notes" tabindex="-1"><div class="ph"><h4></h4><button class="cl" type="button" aria-label="Close notes">×</button></div><div id="notesb"></div></div>
<div id="ov" role="dialog" aria-modal="true" aria-label="All slides"><div class="ph"><h2>All slides</h2><button class="cl" type="button" aria-label="Close all slides">×</button></div><div id="ovg"></div></div>
<div id="toast">${TOUCH?'Swipe to move · tap ✎ for notes':'→ next · ← back · N notes · O all slides · F fullscreen · R replay · ? help'}</div>`);
stage.insertAdjacentHTML('beforeend',`<a href="${meta.back||'../../#maneuvers'}" id="lib-back" aria-label="All lessons">←<span> All lessons</span></a>`);
setTimeout(()=>{const t=$('#toast');if(t)t.style.opacity=0},4200);

function fit(){const W=innerWidth,H=innerHeight;let s=Math.min(W/1920,H/1080),x=(W-1920*s)/2,y=(H-1080*s)/2;
  /* controls on touch screens: in the empty band under the slide, or in a column in the side margin; if neither exists, make a margin */
  const small=s<.75&&TOUCH,under=small&&y>=60,side=small&&!under;
  if(side&&x<58){s=Math.min((W-58)/1920,s);x=Math.max(0,Math.min(x,W-58-1920*s));y=(H-1080*s)/2}
  stage.style.transform=`translate(${x}px,${y}px) scale(${s})`;
  body.classList.toggle('nav-under',under);body.classList.toggle('nav-side',side);if(!side)more(false);
  /* with a mouse, keep the row (seven with Help) inside the empty bottom border and right of the source line */
  $('#nav').style.setProperty('--nb',(under?44:side?48:Math.max(32,Math.min(48,Math.floor(y+96*s-12),Math.floor((x+530*s-70)/7))))+'px');
  /* the back link shrinks with the slide: on small touch screens move it to the empty band above or beside the slide */
  const b=$('#lib-back'),m=small?(y>=60?'above':x>=56?'beside':''):'';
  const home=m?body:stage;if(b.parentNode!==home)m?body.prepend(b):stage.appendChild(b);b.className=m;b.style.setProperty('--tap',`${Math.max(0,(44/s-42)/2)}px`)}
function more(on){body.classList.toggle('nav-more',on);$('#bm').setAttribute('aria-expanded',String(on))}
addEventListener('resize',fit);fit();

/* ---------- ambient: slow clouds + stars ---------- */
(()=>{const c=$('#amb'),x=c.getContext('2d');c.width=1920;c.height=1080;
 const st=[...Array(140)].map(()=>({x:Math.random()*1920,y:Math.random()*620,r:Math.random()*1.3+.2,p:Math.random()*6.28}));
 const cl=[...Array(7)].map((_,i)=>({x:Math.random()*1920,y:640+Math.random()*380,w:300+Math.random()*500,v:.05+Math.random()*.12}));
 let t=0;function f(){t+=.016;x.clearRect(0,0,1920,1080);
  for(const s of st){x.globalAlpha=.25+.25*Math.sin(t*.8+s.p);x.fillStyle='#cfe3ff';x.beginPath();x.arc(s.x,s.y,s.r,0,6.28);x.fill()}
  for(const k of cl){k.x+=k.v;if(k.x-k.w>1920)k.x=-k.w;const g=x.createRadialGradient(k.x,k.y,0,k.x,k.y,k.w/2);g.addColorStop(0,'rgba(60,90,140,.10)');g.addColorStop(1,'rgba(60,90,140,0)');x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.ellipse(k.x,k.y,k.w/2,k.w/6,0,0,6.28);x.fill()}
  if(!RM)requestAnimationFrame(f)}f()})();

/* ---------- animation primitives ---------- */
const timers=new Set();const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id)};
const raf=new Set();
function stopAll(){timers.forEach(clearTimeout);timers.clear();raf.forEach(o=>o.dead=true);raf.clear()}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const delay=el=>parseFloat(el.dataset.d||0)*1000;

function drawOn(p){ // stroke draw-on for .draw (path/line/polyline/circle/rect)
  let L;try{L=p.getTotalLength()}catch(e){return}
  const dur=parseFloat(p.dataset.dur||1.6);
  p.style.transition='none';p.style.strokeDasharray=L+' '+L;p.style.strokeDashoffset=L;p.getBoundingClientRect();
  later(()=>{p.style.transition=`stroke-dashoffset ${RM?0.01:dur}s cubic-bezier(.45,.05,.3,1)`;p.style.strokeDashoffset=0;
    if(p.dataset.keepdash!==undefined)later(()=>{p.style.strokeDasharray=''},dur*1000+50)},delay(p))}

function fly(u){ // <use href="#ac-top" class="fly" data-path="#id" data-dur="6" data-loop data-scale="1" data-rot="90">
  const svg=u.ownerSVGElement,p=svg.querySelector(u.dataset.path);if(!p)return;
  const L=p.getTotalLength(),dur=parseFloat(u.dataset.dur||5)*1000,sc=parseFloat(u.dataset.scale||1),rot=parseFloat(u.dataset.rot??90),loop=u.dataset.loop!==undefined,side=u.dataset.side!==undefined;
  const o={dead:false,el:u};raf.add(o);u.style.opacity=0;
  later(()=>{if(o.dead)return;u.style.opacity=1;let t0=null;const step=ts=>{if(o.dead)return;if(t0===null)t0=ts;let k=(ts-t0)/dur;
    if(k>=1){if(loop){t0=ts;k=0}else k=1}
    const s=(u.dataset.ease==='none'?k:ease(k))*L,a=p.getPointAtLength(Math.max(0,Math.min(L,s))),b=p.getPointAtLength(Math.max(0,Math.min(L,s+1)));
    let ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;if(s+1>L){const c=p.getPointAtLength(L-1);ang=Math.atan2(a.y-c.y,a.x-c.x)*180/Math.PI}
    u.setAttribute('transform',side?`translate(${a.x} ${a.y}) rotate(${ang}) scale(${sc})`:`translate(${a.x} ${a.y}) rotate(${ang+rot}) scale(${sc})`);
    if(k<1||loop)requestAnimationFrame(step)};
    if(RM){const e=p.getPointAtLength(L);u.setAttribute('transform',`translate(${e.x} ${e.y}) scale(${sc})`)}else requestAnimationFrame(step)},delay(u))}

function countUp(el){const to=parseFloat(el.dataset.to),dec=(el.dataset.to.split('.')[1]||'').length,dur=1200,o={dead:false,el};raf.add(o);
  later(()=>{let t0=null;const f=ts=>{if(o.dead)return;if(t0===null)t0=ts;const k=Math.min(1,(ts-t0)/dur);el.textContent=(to*ease(k)).toFixed(dec);if(k<1)requestAnimationFrame(f)};if(o.dead)return;RM?el.textContent=to.toFixed(dec):requestAnimationFrame(f)},delay(el))}

/* attitude indicator: <div class="ai" data-pitch="5" data-bank="45" data-seq="0,0;5,-45;0,0" data-cap="45° bank, left"></div>  bank + = right wing down */
function aiBuild(el){if(el._ai)return el._ai;
  el.innerHTML=`<svg viewBox="-200 -200 400 400"><defs><clipPath id="c${aiN}"><circle r="170"/></clipPath></defs>
  <circle r="196" fill="#111a2b" stroke="#2a3a58" stroke-width="4"/>
  <g clip-path="url(#c${aiN})"><g class="hz"><rect x="-600" y="-600" width="1200" height="600" fill="#2b74c9"/><rect x="-600" y="0" width="1200" height="600" fill="#7a4a1f"/>
  <line x1="-600" x2="600" y1="0" y2="0" stroke="#fff" stroke-width="3"/>
  ${[-20,-15,-10,-5,5,10,15,20].map(p=>`<line x1="${Math.abs(p)%10?-22:-44}" x2="${Math.abs(p)%10?22:44}" y1="${-p*6}" y2="${-p*6}" stroke="#fff" stroke-width="2.4"/>${Math.abs(p)%10?'':`<text x="54" y="${-p*6+7}" font-size="18" fill="#fff" font-family="B612 Mono">${Math.abs(p)}</text>`}`).join('')}
  </g></g>
  <g class="bk">${[-60,-45,-30,-20,-10,0,10,20,30,45,60].map(a=>`<line x1="0" y1="-170" x2="0" y2="${a%30===0?-150:a===45||a===-45?-156:-160}" stroke="#fff" stroke-width="${a===0?0:3}" transform="rotate(${a})"/>`).join('')}
  <path d="M0-170l-11-18h22z" fill="#fff"/></g>
  <g class="ptr"><path d="M0-168l-10 17h20z" fill="#ffb21f"/></g>
  <g fill="none" stroke="#ffb21f" stroke-width="8" stroke-linecap="round"><path d="M-110 0h62l14 18M110 0h-62l-14 18"/></g><circle r="6" fill="#ffb21f"/>
  </svg><div class="cap"></div>`;aiN++;
  const o={hz:$('.hz',el),bk:$('.bk',el),cap:$('.cap',el),p:0,b:0};
  o.set=(p,b)=>{o.p=p;o.b=b;o.hz.setAttribute('transform',`rotate(${-b}) translate(0 ${p*6})`);o.bk.setAttribute('transform',`rotate(${-b})`)};
  el._ai=o;o.set(0,0);return o}
let aiN=0;
function aiRun(el){const o=aiBuild(el);const seq=(el.dataset.seq||`${el.dataset.pitch||0},${el.dataset.bank||0}`).split(';').map(s=>s.split(',').map(Number));
  const caps=(el.dataset.caps||'').split('|');const hold=parseFloat(el.dataset.hold||1.6)*1000;const loop=el.dataset.loop!==undefined;
  const st={dead:false,el};raf.add(st);o.set(0,0);o.cap.textContent=el.dataset.cap||caps[0]||'';
  let i=0;const go=()=>{if(st.dead)return;const [tp,tb]=seq[i];const fp=o.p,fb=o.b;let t0=null;if(caps.length>1)o.cap.textContent=caps[i]||'';
    const f=ts=>{if(st.dead)return;if(t0===null)t0=ts;const k=Math.min(1,(ts-t0)/1300),e=ease(k);o.set(fp+(tp-fp)*e,fb+(tb-fb)*e);
      if(k<1)requestAnimationFrame(f);else{i++;if(i>=seq.length){if(!loop)return;i=0}later(go,hold)}};
    RM?(o.set(tp,tb),i++,i<seq.length&&later(go,hold)):requestAnimationFrame(f)};
  later(go,delay(el)+300)}

function activate(root,within){ // run every animated thing in root that is not inside a still-hidden step
  const ok=el=>{const st=el.closest('.step');return !st||st.classList.contains('vis')&&(within?root.contains(st)||st===root:true)};
  const els=[root,...$$('*',root)];
  for(const el of els){if(!ok(el))continue;
    if(el.classList?.contains('b')&&!el.classList.contains('vis'))later(()=>el.classList.add('vis'),delay(el)||(+el.dataset.k||0));
    if(el.classList?.contains('draw'))drawOn(el);
    if(el.classList?.contains('fly'))fly(el);
    if(el.classList?.contains('count'))countUp(el);
    if(el.classList?.contains('ai'))aiRun(el);}
}
function autoStagger(s){let k=0;$$('.b',s).forEach(el=>{if(!el.dataset.d){el.dataset.k=150+k*110;k++}})}

/* ---------- navigation ---------- */
let cur=-1,built=false;const total=slides.length; /* built: a step was revealed by Next since this slide opened */
const fire=(n,d)=>document.dispatchEvent(new CustomEvent(n,{detail:d}));
function steps(s){return $$('.step',s)}
function show(n,dir=1,allSteps=false){
  n=Math.max(0,Math.min(total-1,n));if(n===cur&&!allSteps)return;
  stopAll();const old=slides[cur],nw=slides[n];
  if(old&&old!==nw){old.classList.remove('tin','back');old.classList.add('tout');if(dir<0)old.classList.add('back');
    const o=old;setTimeout(()=>{if(slides[cur]!==o)o.classList.remove('on','tout','back')},560)}
  $$('.b,.step',nw).forEach(e=>e.classList.remove('vis','past'));
  if(allSteps)steps(nw).forEach(e=>e.classList.add('vis'));
  nw.classList.remove('tout');nw.classList.add('on','tin');nw.classList.toggle('back',dir<0);
  setTimeout(()=>nw.classList.remove('tin'),900);
  cur=n;built=false;autoStagger(nw);activate(nw);
  $('#pg').innerHTML=`<b>${String(n+1).padStart(2,'0')}</b> / ${String(total).padStart(2,'0')}`;
  $('#barf').style.width=((n+1)/total*100)+'%';
  history.replaceState(null,'','#'+(n+1));
  const nt=$('aside.notes',nw);$('#notes h4').textContent=`Speaker notes · slide ${n+1}`;$('#notesb').innerHTML=nt?nt.innerHTML:'<p class="dim">No notes for this slide.</p>';$('#notesb').scrollTop=0;
  $$('#ovg button').forEach((b,i)=>{b.classList.toggle('cur',i===n);i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});
  fire('lesson:slide',{i:n});
}
function next(){const s=slides[cur],h=steps(s).filter(e=>!e.classList.contains('vis'));
  if(h.length){steps(s).forEach(e=>e.classList.contains('vis')&&e.classList.add('past'));h[0].classList.add('vis');built=true;activate(h[0],true);return}
  if(cur<total-1)show(cur+1,1);else fire('lesson:end')}
function prev(){const v=built?steps(slides[cur]).filter(e=>e.classList.contains('vis')):[];
  if(v.length){const e=v.pop();e.classList.remove('vis','past');$$('.b,.step',e).forEach(x=>x.classList.remove('vis','past'));
    raf.forEach(o=>{if(o.el&&e.contains(o.el)){o.dead=true;raf.delete(o)}});
    if(v.length)v[v.length-1].classList.remove('past');else built=false;return}
  if(cur>0)show(cur-1,-1,true)}
function go(n){n=Math.max(0,Math.min(total-1,n|0));show(n,n<cur?-1:1,true)}
function replay(){const n=cur;cur=-1;slides[n].classList.remove('on');show(n,1)}

/* ---------- panels: notes and all slides ---------- */
let from=null; // the control that opened a panel gets the focus back
function panel(id,on){const p=$(id),btn=$(id==='#notes'?'#bn':'#bo'),was=p.classList.contains('open');if(was===on)return;
  if(on){panel(id==='#notes'?'#ov':'#notes',false);from=document.activeElement&&document.activeElement!==body?document.activeElement:null}
  p.classList.toggle('open',on);if(on)$('#toast').style.opacity=0;btn.setAttribute('aria-expanded',String(on));more(false);
  if(on){if(id==='#ov'){const c=$('#ovg .cur');if(c){c.focus({preventScroll:true});c.scrollIntoView({block:'center'})}}else p.focus({preventScroll:true})}
  else if(p.contains(document.activeElement)){if(from&&from.isConnected&&from.offsetParent!==null)from.focus({preventScroll:true});else document.activeElement.blur()}}
const toggle=id=>panel(id,!$(id).classList.contains('open'));
function ovKey(e){const B=$$('#ovg button'),i=B.indexOf(document.activeElement),k=e.key;let n=-1;
  if(k==='ArrowRight')n=i+1;else if(k==='ArrowLeft')n=i-1;else if(k==='Home')n=0;else if(k==='End')n=B.length-1;
  else if(k==='ArrowDown'||k==='ArrowUp'){const cols=getComputedStyle($('#ovg')).gridTemplateColumns.split(' ').length;n=i+(k==='ArrowDown'?cols:-cols);if(i<0)n=0}
  else if(k==='Tab'){const c=$('#ov .cl'),f=e.shiftKey?c:B[B.length-1];if(document.activeElement===f){e.preventDefault();(e.shiftKey?B[B.length-1]:c).focus()}return}
  else return;
  e.preventDefault();if(B[n])B[n].focus()}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented||body.classList.contains('lt-open'))return;const k=e.key,t=e.target,ov=$('#ov').classList.contains('open');
  if(t.closest?.('input,select,textarea,[contenteditable]'))return;
  if((k==='Enter'||k===' ')&&t.closest?.('button,a,summary'))return;
  if(k==='Escape'){panel('#ov',false);panel('#notes',false);more(false);return}
  if(k==='o'||k==='O'){toggle('#ov');return}
  if(ov){ovKey(e);return}
  if(['ArrowRight','ArrowDown',' ','PageDown','Enter'].includes(k)){e.preventDefault();next()}
  else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k)){e.preventDefault();prev()}
  else if(k==='Home'){e.preventDefault();go(0)}else if(k==='End'){e.preventDefault();go(total-1)}
  else if(k==='n'||k==='N')toggle('#notes');
  else if(k==='f'||k==='F')fs();else if(k==='r'||k==='R')replay()});
function fs(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}
$('#next').onclick=next;$('#prev').onclick=prev;$('#bn').onclick=()=>toggle('#notes');$('#bo').onclick=()=>toggle('#ov');$('#bf').onclick=()=>{more(false);fs()};$('#br').onclick=()=>{more(false);replay()};$('#bm').onclick=()=>more(!body.classList.contains('nav-more'));
$('#notes .cl').onclick=()=>panel('#notes',false);$('#ov .cl').onclick=()=>panel('#ov',false);
/* a mouse click must not leave the focus on a button, or the next Space would press it again */
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail>0&&document.activeElement===b)b.blur()});
const zoomed=()=>!!window.visualViewport&&visualViewport.scale>1.05;
vp.addEventListener('click',e=>{if(e.target.closest('a,button,input,select,textarea,label,summary,details')||zoomed()||body.classList.contains('lt-open'))return;
  if(body.classList.contains('nav-more')){more(false);return}
  (e.clientX>innerWidth*.3?next:prev)()});
/* swipe: one finger, not zoomed, mostly sideways, started on the slide */
let tp=null;
addEventListener('touchstart',e=>{const t=e.touches[0];tp=e.touches.length===1&&!zoomed()&&e.target.closest?.('#vp')?{x:t.clientX,y:t.clientY}:null},{passive:true});
addEventListener('touchcancel',()=>{tp=null},{passive:true});
addEventListener('touchend',e=>{const a=tp;tp=null;if(!a||e.touches.length||zoomed()||body.classList.contains('lt-open'))return;
  const c=e.changedTouches[0],dx=c.clientX-a.x,dy=c.clientY-a.y;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))(dx<0?next:prev)()},{passive:true});
/* fullscreen only: the buttons step back after 3 s without movement */
let idle;const wake=()=>{clearTimeout(idle);body.classList.remove('nav-idle');if(document.fullscreenElement)idle=setTimeout(()=>body.classList.add('nav-idle'),3000)};
['mousemove','keydown','touchstart','fullscreenchange'].forEach(n=>document.addEventListener(n,wake,{passive:true}));
const title=i=>{const h=slides[i]&&$('h1,h2',slides[i]);if(!h)return '';const c=h.cloneNode(true);$$('br',c).forEach(b=>b.replaceWith(' '));return c.textContent.replace(/\s+/g,' ').trim()};
$('#ovg').innerHTML=slides.map((s,i)=>{return `<button type="button" data-i="${i}"><i>${String(i+1).padStart(2,'0')} · ${({aero:'knowledge'}[s.dataset.part]||s.dataset.part||'').toUpperCase()}</i><span></span></button>`}).join('');
$$('#ovg button').forEach((b,i)=>{b.lastChild.textContent=title(i);b.onclick=()=>{panel('#ov',false);go(i)}});

/* ---------- printing: one slide per page, everything shown and in its final place ---------- */
const THEME='2ad8f0 ffb21f 3fe08f ff4d5e ff4fd8 5b8cff 9db8ff 7fa6ff'.split(' ');
const trueColor=s=>{ // paper is printed light by inverting it; not where a sign, light or instrument must keep its real colour
  const c=s.cloneNode(true);$$('aside',c).forEach(a=>a.remove());
  return /\b(red|green|yellow|blue|magenta|amber|orange|white)\b/i.test(c.textContent)||(c.innerHTML.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi)||[]).some(h=>{h=h.slice(1).toLowerCase();if(h.length===3)h=h.replace(/./g,'$&$&');if(THEME.includes(h))return false;const v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),M=Math.max(...v);return M>115&&(M-Math.min(...v))/M>.5})};
addEventListener('beforeprint',()=>{stopAll();slides.forEach(s=>s.classList.toggle('truecolor',trueColor(s)));
  $$('.count',stage).forEach(e=>{const d=(e.dataset.to.split('.')[1]||'').length;e.textContent=parseFloat(e.dataset.to).toFixed(d)});
  $$('.draw',stage).forEach(e=>{e.style.transition='none';e.style.strokeDasharray='';e.style.strokeDashoffset=0});
  $$('.ai',stage).forEach(e=>{const o=aiBuild(e),q=(e.dataset.seq||`${e.dataset.pitch||0},${e.dataset.bank||0}`).split(';').map(x=>x.split(',').map(Number));
    let j=0;q.forEach((v,i)=>{if(Math.abs(v[1])+Math.abs(v[0])>Math.abs(q[j][1])+Math.abs(q[j][0]))j=i});o.set(...q[j]);o.cap.textContent=e.dataset.cap||(e.dataset.caps||'').split('|')[j]||''});
  $$('.fly',stage).forEach(u=>{const p=u.ownerSVGElement.querySelector(u.dataset.path);if(!p)return;let L;try{L=p.getTotalLength()}catch(x){return}
    const closed=u.dataset.loop!==undefined,at=closed?L*.35:L,a=p.getPointAtLength(Math.max(0,at-1)),c=p.getPointAtLength(at),g=Math.atan2(c.y-a.y,c.x-a.x)*180/Math.PI,rot=u.dataset.side!==undefined?0:parseFloat(u.dataset.rot??90);
    u.style.opacity=1;u.setAttribute('transform',`translate(${c.x} ${c.y}) rotate(${g+rot}) scale(${parseFloat(u.dataset.scale||1)})`)})});
addEventListener('afterprint',()=>{const n=cur;if(n>=0)go(n)});

/* ---------- start: #20 and #s20 both open slide 20, fully shown ---------- */
const fromHash=()=>{const m=/^#s?(\d+)$/.exec(location.hash);return m?+m[1]-1:-1};
const unscroll=()=>{[document.documentElement,body,vp,stage].forEach(e=>{e.scrollTop=0;e.scrollLeft=0})}; // an element with that id must not scroll the stage
addEventListener('hashchange',()=>{const n=fromHash();if(n>=0){panel('#ov',false);go(n)}unscroll()});
window.__deck={show,next,prev,total};
window.__lesson={engine:'flight',total,cur:()=>cur,go,next,prev,title,notes:i=>{const a=slides[i]&&$('aside.notes',slides[i]);return a?a.innerHTML:''},el:i=>slides[i]||null};
const h=fromHash();h>=0?go(h):show(0,1);unscroll();addEventListener('load',unscroll);
fire('lesson:ready');
})();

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
stage.insertAdjacentHTML('afterbegin',`<canvas id="amb"></canvas><div id="hud"><span class="nm">${meta.title||''}</span><span>· ${meta.aircraft||'Piper Pilot 100i · PA-28-181'}</span><span class="codes">${(meta.codes||[]).map(c=>`<span>${c}</span>`).join('')}</span></div><div id="pg"></div>`);
slides.forEach(s=>stage.appendChild(s));
/* SVG children with a build class and their own transform attribute: move that transform onto a wrapper <g>,
   otherwise the CSS build transform overrides it (rotated labels would lose their rotation) */
document.querySelectorAll('#stage svg .b[transform], #stage svg .step[transform]').forEach(el=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform',el.getAttribute('transform'));el.removeAttribute('transform');el.parentNode.insertBefore(g,el);g.appendChild(el)});
body.insertAdjacentHTML('beforeend',`<div id="bar"><div id="barf"></div></div>
<div id="nav"><button class="nv" id="bo" title="Overview (O)" aria-label="Overview">▦</button><button class="nv" id="bn" title="Speaker notes (N)" aria-label="Speaker notes">✎</button><button class="nv" id="bf" title="Fullscreen (F)" aria-label="Fullscreen">⛶</button><button class="nv" id="br" title="Replay animation (R)" aria-label="Replay">↻</button><button class="nv" id="prev" aria-label="Previous">‹</button><button class="nv" id="next" aria-label="Next">›</button></div>
<div id="notes"></div><div id="ov"><h2>All slides</h2><div id="ovg"></div></div>
<div id="toast">→ next · ← back · N notes · O overview · F fullscreen · R replay</div>`);
stage.insertAdjacentHTML('beforeend',`<a href="${meta.back||'../../#maneuvers'}" id="lib-back" aria-label="All lessons">←<span> All lessons</span></a>`);
setTimeout(()=>{const t=$('#toast');if(t)t.style.opacity=0},4200);

function fit(){const s=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`;
  /* the back link shrinks with the slide: on small touch screens move it to the empty band above or beside the slide */
  const b=$('#lib-back'),top=(innerHeight-1080*s)/2,left=(innerWidth-1920*s)/2,m=s<.75&&matchMedia('(pointer:coarse)').matches?(top>=60?'above':left>=56?'beside':''):'';
  const home=m?body:stage;if(b.parentNode!==home)m?body.prepend(b):stage.appendChild(b);b.className=m;b.style.setProperty('--tap',`${Math.max(0,(44/s-42)/2)}px`)}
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
  const o={dead:false};raf.add(o);u.style.opacity=0;
  later(()=>{u.style.opacity=1;let t0=null;const step=ts=>{if(o.dead)return;if(t0===null)t0=ts;let k=(ts-t0)/dur;
    if(k>=1){if(loop){t0=ts;k=0}else k=1}
    const s=(u.dataset.ease==='none'?k:ease(k))*L,a=p.getPointAtLength(Math.max(0,Math.min(L,s))),b=p.getPointAtLength(Math.max(0,Math.min(L,s+1)));
    let ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;if(s+1>L){const c=p.getPointAtLength(L-1);ang=Math.atan2(a.y-c.y,a.x-c.x)*180/Math.PI}
    u.setAttribute('transform',side?`translate(${a.x} ${a.y}) rotate(${ang}) scale(${sc})`:`translate(${a.x} ${a.y}) rotate(${ang+rot}) scale(${sc})`);
    if(k<1||loop)requestAnimationFrame(step)};
    if(RM){const e=p.getPointAtLength(L);u.setAttribute('transform',`translate(${e.x} ${e.y}) scale(${sc})`)}else requestAnimationFrame(step)},delay(u))}

function countUp(el){const to=parseFloat(el.dataset.to),dec=(el.dataset.to.split('.')[1]||'').length,dur=1200,o={dead:false};raf.add(o);
  later(()=>{let t0=null;const f=ts=>{if(o.dead)return;if(t0===null)t0=ts;const k=Math.min(1,(ts-t0)/dur);el.textContent=(to*ease(k)).toFixed(dec);if(k<1)requestAnimationFrame(f)};RM?el.textContent=to.toFixed(dec):requestAnimationFrame(f)},delay(el))}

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
  const st={dead:false};raf.add(st);o.set(0,0);o.cap.textContent=el.dataset.cap||caps[0]||'';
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
let cur=-1;const total=slides.length;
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
  cur=n;autoStagger(nw);activate(nw);
  $('#pg').innerHTML=`<b>${String(n+1).padStart(2,'0')}</b> / ${String(total).padStart(2,'0')}`;
  $('#barf').style.width=((n+1)/total*100)+'%';
  history.replaceState(null,'','#'+(n+1));
  const nt=$('aside.notes',nw);$('#notes').innerHTML=`<h4>Speaker notes · slide ${n+1}</h4>`+(nt?nt.innerHTML:'<p class="dim">No notes for this slide.</p>');
  $$('#ovg button').forEach((b,i)=>b.classList.toggle('cur',i===n));
}
function next(){const s=slides[cur],h=steps(s).filter(e=>!e.classList.contains('vis'));
  if(h.length){steps(s).forEach(e=>e.classList.contains('vis')&&e.classList.add('past'));h[0].classList.add('vis');activate(h[0],true);return}
  if(cur<total-1)show(cur+1,1)}
function prev(){if(cur>0)show(cur-1,-1,true)}
function replay(){const n=cur;cur=-1;slides[n].classList.remove('on');show(n,1)}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;if(k==='Enter'&&e.target.id==='lib-back')return;
  if(['ArrowRight','ArrowDown',' ','PageDown','Enter'].includes(k)){e.preventDefault();next()}
  else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k)){e.preventDefault();prev()}
  else if(k==='Home')show(0,-1);else if(k==='End')show(total-1,1,true);
  else if(k==='n'||k==='N')$('#notes').classList.toggle('open');
  else if(k==='o'||k==='O')$('#ov').classList.toggle('open');
  else if(k==='f'||k==='F')fs();else if(k==='r'||k==='R')replay();
  else if(k==='Escape'){$('#ov').classList.remove('open');$('#notes').classList.remove('open')}});
function fs(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}
$('#next').onclick=next;$('#prev').onclick=prev;$('#bn').onclick=()=>$('#notes').classList.toggle('open');$('#bo').onclick=()=>$('#ov').classList.toggle('open');$('#bf').onclick=fs;$('#br').onclick=replay;
vp.addEventListener('click',e=>{if(e.target.closest('a,button,input,details'))return;(e.clientX>innerWidth*.3?next:prev)()});
let tx=null;addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
addEventListener('touchend',e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)(d<0?next:prev)();tx=null},{passive:true});
$('#ovg').innerHTML=slides.map((s,i)=>{const h=$('h1,h2',s);return `<button data-i="${i}"><i>${String(i+1).padStart(2,'0')} · ${(s.dataset.part||'').toUpperCase()}</i>${h?h.textContent:''}</button>`}).join('');
$$('#ovg button').forEach(b=>b.onclick=()=>{$('#ov').classList.remove('open');show(+b.dataset.i,1,true)});
const h=parseInt(location.hash.slice(1));show(isNaN(h)?0:h-1,1);
window.__deck={show,next,prev,total};
})();

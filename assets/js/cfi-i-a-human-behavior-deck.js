{
/* ---------- shared helpers ---------- */
const S = [];
const NOTES = window.__NOTES || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const $ = (el, q) => el.querySelector(q);
const $$ = (el, q) => [...el.querySelectorAll(q)];

/* ---------- deck engine ---------- */
const DECK = (function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = { chrome:null, fx:{}, amb:null, ambFps:8 };
let cur = -1, curEl = null, kill = [], busy = false;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

function ambient(){ const c=document.getElementById('amb'); if(!c||!H.amb) return; const g=c.getContext('2d'); c.width=960; c.height=540; let last=0;
  (function loop(t){ if(t-last>1000/H.ambFps){ H.amb(g,t,960,540); last=t; } requestAnimationFrame(loop); })(0); }

function ctx(){ return {
  every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;},
  after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f,o)=>{ if(!el) return; el.addEventListener(ev,f,o); kill.push(()=>el.removeEventListener(ev,f,o)); },
  rm:RM }; }

function build(i){
  const sl=S[i], el=document.createElement('section'); el.className='s '+(sl.cls||'');
  el.setAttribute('aria-label', `Slide ${i+1}: ${sl.title||''}`);
  el.innerHTML = (H.chrome ? H.chrome(sl,i,S.length) : '') + sl.html();
  return el;
}
function notes(i){
  const sl=S[i]; const n = NOTES[sl.id] || '';
  const box=document.getElementById('notes');
  box.innerHTML = `<h4>Speaker notes · slide ${i+1}: ${esc(sl.title||'')}</h4>` + (n ? n.split(/\n+/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join('') : '<p class="dim">No notes on this slide.</p>');
}
function go(n, dir){
  n=Math.max(0,Math.min(S.length-1,n)); if(n===cur||busy) return;
  dir = dir || (n>cur?1:-1);
  kill.forEach(f=>{ try{f();}catch(e){} }); kill=[];
  const old=curEl, el=build(n); stage.appendChild(el);
  const fx = RM||!old ? 'none' : (dir<0 ? 'back' : (S[n].fx||'next'));
  cur=n; curEl=el; busy=!!old;
  try{ if(location.hash!=='#s'+(n+1)) history.replaceState(null,'','#s'+(n+1)); }catch(e){}
  document.getElementById('barf').style.width=((n+1)/S.length*100)+'%';
  notes(n); markOv();
  let fin=false; const done=()=>{ if(fin) return; fin=true; if(old&&old.parentNode) old.remove(); busy=false; };
  if(old) setTimeout(done, 2200);
  transit(old,el,fx,done);
  if (S[n].init) { try{ S[n].init(el, ctx()); }catch(e){ console.error('init',n+1,e); } }
}
const E='cubic-bezier(.65,0,.25,1)';
const an=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:E},o));
function transit(a,b,fx,done){
  if(fx==='none'||!a){ done(); return; }
  if(typeof b.animate!=='function'){ done(); return; }
  const f = H.fx[fx];
  if(f){ try{ f(a,b,done,an,fxl); return; }catch(e){ console.error(e); } }
  const s = fx==='back' ? -1 : 1;
  an(a,[{transform:'none',opacity:1},{transform:`translateX(${-s*14}%)`,opacity:0}],{duration:560});
  an(b,[{transform:`translateX(${s*14}%)`,opacity:0},{transform:'none',opacity:1}],{duration:560}).onfinish=done;
}
/* overview */
const ovg=document.getElementById('ovg');
function buildOv(){ ovg.innerHTML=S.map((s,i)=>`<button data-i="${i}"><span class="n">${i+1} · ${esc(s.part||'')}</span><span class="h">${esc(s.title||'')}</span></button>`).join(''); }
function markOv(){ ovg.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',i===cur)); }
ovg.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; toggle('ov',false); go(+b.dataset.i); });
function toggle(id,v){ document.getElementById(id).classList.toggle('on',v); }
function tog(id){ document.getElementById(id).classList.toggle('on'); }
function full(){ try{ if(!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); }catch(e){} }
addEventListener('keydown',e=>{
  const tg = (e.target && e.target.matches) ? e.target : document.body;
  if(tg.matches('input,textarea,select')) { if(e.key==='Escape') tg.blur(); else return; }
  const k=e.key;
  if(['ArrowRight','PageDown',' '].includes(k)||(k==='Enter'&&!tg.matches('button,a,[role=button]'))){ e.preventDefault(); go(cur+1); }
  else if(['ArrowLeft','PageUp','Backspace'].includes(k)){ e.preventDefault(); go(cur-1); }
  else if(k==='Home') go(0); else if(k==='End') go(S.length-1);
  else if(k==='n'||k==='N') tog('notes');
  else if(k==='o'||k==='O'||k==='g'||k==='G') tog('ov');
  else if(k==='f'||k==='F') full();
  else if(k==='Escape'){ toggle('ov',false); toggle('notes',false); }
});
document.getElementById('prev').addEventListener('click',()=>go(cur-1));
document.getElementById('next').addEventListener('click',()=>go(cur+1));
document.getElementById('bn').addEventListener('click',()=>tog('notes'));
document.getElementById('bo').addEventListener('click',()=>tog('ov'));
document.getElementById('bf').addEventListener('click',full);
let tx=null, ty=null; vp.addEventListener('touchstart',e=>{tx=e.touches[0].clientX; ty=e.touches[0].clientY;},{passive:true});
vp.addEventListener('touchend',e=>{ if(tx==null)return; const d=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty; if(Math.abs(d)>60&&Math.abs(d)>Math.abs(dy)*1.3&&!e.target.closest('input')) go(cur+(d<0?1:-1)); tx=null; });
addEventListener('hashchange',()=>{ const m=/^#s(\d+)$/.exec(location.hash); if(m&&+m[1]-1!==cur) go(+m[1]-1); });
return { go, H, start(){ buildOv(); ambient(); const m=/^#s(\d+)$/.exec(location.hash); go(m?(+m[1]-1):0); const t=document.getElementById('toast'); setTimeout(()=>{t.style.opacity=0;},5200); } };
})();

/* ---------- reusable interactive: multiple-choice quiz ---------- */
function quizHTML(title){ return `<div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="t sm in">${title}</h2><div class="read" id="qn"></div></div>
<div class="card qz" style="flex:1;display:flex;flex-direction:column;gap:22px;padding:38px 44px">
 <div id="qq" class="qq"></div>
 <div id="qa" style="display:flex;flex-direction:column;gap:14px"></div>
 <div id="qf" class="qf"></div>
 <div class="ctl" style="margin-top:auto"><button class="btn" id="qp">Previous</button><button class="btn" id="qx">Next question</button></div>
</div>`; }
function quizInit(Q){ return function(el,k){ let i=0; const show=()=>{ const [q,a,c,why]=Q[i]; $(el,'#qn').textContent=`${i+1} / ${Q.length}`; $(el,'#qq').textContent=q; $(el,'#qf').innerHTML='';
   const box=$(el,'#qa'); box.innerHTML=a.map((x,j)=>`<button class="btn opt" data-j="${j}">${String.fromCharCode(65+j)} · ${esc(x)}</button>`).join('');
   $$(box,'button').forEach(b=>k.on(b,'click',()=>{ const j=+b.dataset.j; $$(box,'button').forEach((bb,jj)=>{ bb.classList.toggle('ok',jj===c); bb.classList.toggle('bad',jj===j&&j!==c); });
     $(el,'#qf').innerHTML=(j===c?'<b class="okt">Correct.</b> ':'<b class="badt">Not quite.</b> ')+esc(why); })); };
  k.on($(el,'#qx'),'click',()=>{ i=(i+1)%Q.length; show(); }); k.on($(el,'#qp'),'click',()=>{ i=(i-1+Q.length)%Q.length; show(); }); show(); }; }
/* ================= AREA I TASK A: HUMAN BEHAVIOR AND COMMUNICATION ================= */
const AIH = 'AIH FAA-H-8083-9B';
DECK.H.chrome = (sl,i,n) => {
  let h='';
  if (sl.part && !sl.bare) h += `<div class="kick in"><span class="ch">AREA I · TASK A</span>${sl.el?`<span class="el">${sl.el}</span>`:''}<span class="tx">${sl.part}</span></div>`;
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="pg">TX ${String(i+1).padStart(2,'0')}<span>/${n}</span></div>`;
  return h;
};
/* ambient: faint oscilloscope traces */
DECK.H.amb = (g,t,W,H) => { g.clearRect(0,0,W,H); const T=t/1000;
  [[.22,'#45f0a0',1.2,.9],[.5,'#5ccbf2',.7,1.7],[.8,'#ffb547',.5,2.4]].forEach(([y,c,a,f],k)=>{ g.strokeStyle=c; g.globalAlpha=.10+.05*k; g.lineWidth=1.4; g.beginPath();
    for(let x=0;x<=W;x+=6){ const v=Math.sin(x/W*Math.PI*2*f+T*(.6+k*.2))*a*18+Math.sin(x/37+T*2)*a*3; x?g.lineTo(x,H*y+v):g.moveTo(x,H*y+v);} g.stroke(); }); g.globalAlpha=1; };
/* transitions */
DECK.H.fx.tune = (a,b,done,an,fxl) => { const c=document.createElement('canvas'); c.width=480; c.height=270; c.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated'; const g=c.getContext('2d'); const im=g.createImageData(480,270);
  for(let i=0;i<im.data.length;i+=4){ const v=Math.random()*255; im.data[i]=v*.4; im.data[i+1]=v; im.data[i+2]=v*.75; im.data[i+3]=Math.random()<.5?150:40; } g.putImageData(im,0,0); fxl.appendChild(c);
  an(c,[{opacity:0},{opacity:.9,offset:.35},{opacity:0}],{duration:820,easing:'linear'});
  an(a,[{opacity:1,filter:'none'},{opacity:0,filter:'blur(6px)'}],{duration:420});
  an(b,[{opacity:0,transform:'scaleY(.96)'},{opacity:0,offset:.4},{opacity:1,transform:'none'}],{duration:820}).onfinish=()=>{c.remove();done();}; };
DECK.H.fx.sweep = (a,b,done,an,fxl) => { const l=document.createElement('div'); l.style.cssText='position:absolute;top:0;bottom:0;left:0;width:6px;background:#45f0a0;box-shadow:0 0 40px 10px #45f0a088'; fxl.appendChild(l);
  an(l,[{transform:'translateX(-10px)'},{transform:'translateX(1930px)'}],{duration:820});
  an(a,[{opacity:1},{opacity:.1}],{duration:820});
  an(b,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:820}).onfinish=()=>{l.remove();done();}; };

/* drawing helpers */
const card = (h,p,d=1,cls='',hc='g') => `<div class="card in d${d} ${cls}"><h3 class="${hc}">${h}</h3><p>${p}</p></div>`;
const memo = t => `<span class="memo">MEMORY AID · ${t}</span>`;
function wave(c, k, o={}){ /* animated trace on a canvas */ const g=c.getContext('2d'); const W=c.width=o.w||1200, H=c.height=o.h||300;
  k.raf(t=>{ const T=t/1000; g.clearRect(0,0,W,H); g.strokeStyle='#1b2b40'; g.lineWidth=1; for(let x=0;x<W;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();} for(let y=0;y<H;y+=60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
    g.strokeStyle=o.col||'#45f0a0'; g.lineWidth=4; g.shadowColor=o.col||'#45f0a0'; g.shadowBlur=14; g.beginPath(); for(let x=0;x<=W;x+=4){ const y=H/2+Math.sin(x/W*Math.PI*2*(o.f||3)+T*2.2)*H*.28*(o.amp||1); x?g.lineTo(x,y):g.moveTo(x,y);} g.stroke(); g.shadowBlur=0; }); }
function divider(id,n,title,sub){ return { id, part:`Part ${n}`, title:`Part ${n}: ${title}`, fx:'tune', bare:true,
  html:()=>`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px">
    <div class="in"><span class="ch" style="font-size:30px">CHANNEL ${n}</span></div>
    <h1 class="in d1" style="font-family:'Chakra Petch';font-size:132px;line-height:.95;margin:0;font-weight:700;letter-spacing:-.02em">${title}</h1>
    <div class="in d2" style="height:150px;position:relative"><canvas id="dw" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
    <p class="lead in d3" style="font-size:30px">${sub}</p></div>`,
  init(el,k){ wave($(el,'#dw'),k,{w:1700,h:150,f:5,amp:.9}); } }; }

/* ---------- learning blocks: styles copied from maneuvers/_deck/deck.css (LEARNING BLOCKS) plus the shared sprite, because this deck does not load deck.css ---------- */
(function(){
  const st=document.createElement('style'); st.id='lrn-css';
  st.textContent=String.raw`/* ======================================================================
   LEARNING BLOCKS.
   New classes only: .check .recap .wx .chartpath .ce .lrn-defs .acg, text helpers .lift .drag .weight .thrust .path, and colour tokens.
   Nothing above this line was changed.
   ====================================================================== */
/* force colours: lift cyan, drag magenta, weight amber, thrust green; flight path light blue on any slide that shows forces */
:root{--lift:#26dcf2;--drag:#ff4fd8;--weight:#ffb21e;--thrust:#3dff8f;--path:#9fd3ff}
.lift{color:var(--lift)}.drag{color:var(--drag)}.weight{color:var(--weight)}.thrust{color:var(--thrust)}.path{color:var(--path)}
/* shared SVG sprite (markers + airplane symbols), placed once per page; must not be display:none or markers vanish */
svg.lrn-defs{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}
/* inline airplane icon: <svg class="acg" viewBox="-32 -32 64 64"><use href="#ac-top" x="-32" y="-32" width="64" height="64"/></svg> */
svg.acg{display:inline-block;width:1.4em;height:1.4em;vertical-align:-.3em;overflow:visible;margin:0 .15em}

/* ---------- .check: check-yourself card (native details/summary; works without JS and in print) ---------- */
details.check{display:block;background:#04121acc;border:1.5px dashed #26dcf288;border-radius:14px;padding:16px 24px 18px;max-width:1400px;transition:border-color .3s,background .3s}
details.check[open]{border-style:solid;border-color:#3dff8f88;background:#04140ccc}
details.check>summary{display:block;list-style:none;cursor:pointer;position:relative;padding:26px 0 0 62px;min-height:44px;font-size:27px;line-height:1.35;color:#eef3f7}
details.check>summary::-webkit-details-marker{display:none}
details.check>summary::before{content:"?";position:absolute;left:0;top:4px;width:42px;height:42px;border-radius:50%;border:2px solid var(--cy);color:var(--cy);background:#000;font:700 24px/38px "B612 Mono",monospace;text-align:center;box-shadow:0 0 12px #26dcf244}
details.check>summary::after{content:"CHECK YOURSELF \00B7  CLICK OR ENTER TO REVEAL";position:absolute;left:62px;top:0;font:700 14px "B612 Mono",monospace;letter-spacing:.18em;color:#26dcf2aa;white-space:nowrap}
details.check[open]>summary::before{content:"\2713";border-color:var(--gn);color:#001a0a;background:var(--gn);box-shadow:0 0 12px #3dff8f66}
details.check[open]>summary::after{content:"CHECK YOURSELF \00B7  ANSWER";color:#3dff8faa}
details.check>summary:hover::before{box-shadow:0 0 18px #26dcf2aa}
details.check>summary:focus-visible{outline:3px solid var(--mg);outline-offset:6px;border-radius:6px}
details.check>summary b{color:#fff}
details.check>:not(summary){margin:12px 0 0 62px;font-size:24px;line-height:1.4;color:var(--gn);max-width:1250px}
details.check>:not(summary) b{color:#fff}
/* the answer keeps its space while closed, so opening it never moves the slide and the fit engine measures it */
details.check::details-content{content-visibility:visible}
details.check:not([open])>:not(summary){visibility:hidden}
details.check.sm{padding:12px 18px 14px}
details.check.sm>summary{font-size:22px;padding-left:54px;padding-top:24px}details.check.sm>summary::before{width:36px;height:36px;font-size:20px;line-height:32px}
details.check.sm>summary::after{left:54px;font-size:13px}
details.check.sm>:not(summary){margin-left:54px;font-size:21px}

/* ---------- .recap: "What you now know" ---------- */
.recap{display:flex;flex-direction:column;gap:28px;max-width:1500px}
.recap>ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;counter-reset:rc}
.recap>ol>li{counter-increment:rc;position:relative;padding:15px 24px 15px 88px;background:#0b1017e8;border:1px solid var(--ln);border-left:4px solid var(--gn);border-radius:12px;font-size:29px;line-height:1.3;color:#e3eaf1}
.recap>ol>li::before{content:counter(rc,decimal-leading-zero);position:absolute;left:24px;top:15px;font:700 28px/1.3 "B612 Mono",monospace;color:var(--gn);text-shadow:0 0 10px #3dff8f66}
.recap>ol>li b{color:#fff}
.recap.two{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;align-items:start;max-width:none}
.recap.sm>ol>li{font-size:24px;padding:11px 20px 11px 76px}.recap.sm>ol>li::before{font-size:23px;left:20px;top:11px}

/* ---------- .wx: worked example, numbered steps (operation | result), final row highlighted, source line ---------- */
figure.wx{margin:0;max-width:1500px}
.wx table{border-collapse:separate;border-spacing:0;width:100%;font-size:25px;counter-reset:wx;background:#0b1017e8;border:1px solid var(--ln);border-radius:14px;overflow:hidden}
.wx thead th{font-family:"Chakra Petch",sans-serif;font-weight:600;text-align:left;color:#9fb0c2;font-size:20px;letter-spacing:.04em;padding:11px 18px;border-bottom:2px solid #2a3646;background:#0f141c}
.wx tbody th,.wx tbody td{padding:13px 18px;border-bottom:1px solid #1b2430;vertical-align:middle;line-height:1.3;text-align:left}
.wx tbody th{counter-increment:wx;position:relative;padding-left:70px;font-weight:700;color:#fff;width:28%}
.wx tbody th::before{content:counter(wx);position:absolute;left:18px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:2px solid #3c4a5c;color:#9fb0c2;font:700 18px/30px "B612 Mono",monospace;text-align:center}
.wx td.op{font-family:"B612 Mono",monospace;color:#cfd8e2;font-size:23px}
.wx td.res{font-family:"B612 Mono",monospace;font-weight:700;color:var(--cy);text-align:right;white-space:nowrap;width:1%}
.wx tbody tr:last-child>*{background:#3dff8f14;border-bottom:0}
.wx tbody tr:last-child th{color:var(--gn)}
.wx tbody tr:last-child th::before{border-color:var(--gn);background:var(--gn);color:#001a0a}
.wx tbody tr:last-child td.res{color:var(--gn);font-size:30px;text-shadow:0 0 12px #3dff8f55}
.wx figcaption{margin-top:10px;font-size:18px;color:#7d8898;line-height:1.35}
.wx figcaption::before{content:"SOURCE  ";font-family:"B612 Mono",monospace;color:#26dcf2aa;letter-spacing:.1em}
.wx.sm table{font-size:21px}.wx.sm tbody th,.wx.sm tbody td{padding:9px 14px}.wx.sm tbody th{padding-left:60px}.wx.sm tbody th::before{left:14px;width:30px;height:30px;font-size:16px;line-height:26px}.wx.sm td.op{font-size:20px}.wx.sm tbody tr:last-child td.res{font-size:25px}

/* ---------- .chartpath: annotated POH chart redraw (SVG) ---------- */
svg.chartpath{display:block;width:100%;height:auto;overflow:visible}
svg.chartpath text{font-family:B612,sans-serif}
.chartpath .panel{fill:#070b11;stroke:#2a3646;stroke-width:1.5}
.chartpath .grid{stroke:#1a2330;stroke-width:1;fill:none}
.chartpath .grid.maj{stroke:#263142}
.chartpath .axis{stroke:#5b6878;stroke-width:2;fill:none}
.chartpath .curve{stroke:#5f7186;stroke-width:1.6;fill:none}
.chartpath .curve.ref{stroke:#8d9aab;stroke-dasharray:7 6}
.chartpath .tk{fill:#8d9aab;font:500 15px "B612 Mono",monospace}
.chartpath .ttl{fill:#cfd8e2;font-size:17px;font-weight:700}
.chartpath .rd{fill:none;stroke:var(--weight);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;marker-end:url(#lrn-arw-am);filter:drop-shadow(0 0 4px #ffb21e88)}
.chartpath .dot{fill:var(--weight)}
.chartpath .pill circle{fill:var(--weight)}
.chartpath .pill .n{fill:#1a1000;font:700 17px "B612 Mono",monospace;text-anchor:middle;dominant-baseline:central}
.chartpath .pill rect{fill:#000;stroke:var(--weight);stroke-width:1.5}
.chartpath .pill .v{fill:#fff;font:700 17px "B612 Mono",monospace;text-anchor:middle;dominant-baseline:central}
.chartpath .pill.fin circle{fill:var(--gn)}.chartpath .pill.fin rect{stroke:var(--gn)}.chartpath .pill.fin .v{fill:var(--gn)}
/* optional: legs draw in order when the slide opens; give each .rd pathLength="1" and style="--i:0", "--i:1", ... */
@keyframes lrnDraw{from{stroke-dashoffset:1;opacity:0}8%{opacity:1}to{stroke-dashoffset:0;opacity:1}}
.s.on .chartpath .rd[pathLength]{stroke-dasharray:1 1;animation:lrnDraw .7s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(var(--i,0)*.55s + .3s)}
@keyframes lrnFade{from{opacity:0}to{opacity:1}}
.s.on .chartpath .pill[style*="--i"]{animation:lrnFade .45s ease both;animation-delay:calc(var(--i,0)*.55s + .7s)}

/* ---------- .ce: cause-and-effect diagram (SVG) ---------- */
svg.ce{display:block;width:100%;height:auto;overflow:visible}
svg.ce text{font-family:B612,sans-serif}
.ce .nd rect{fill:#0b1017;stroke:#3a4656;stroke-width:1.5}
.ce .nd text{fill:#eef3f7;font-size:22px;font-weight:700;text-anchor:middle;dominant-baseline:central}
.ce .nd .sub{fill:#8d9aab;font-size:16px;font-weight:400}
.ce .nd.lift rect{stroke:var(--lift)}.ce .nd.drag rect{stroke:var(--drag)}.ce .nd.weight rect{stroke:var(--weight)}.ce .nd.thrust rect{stroke:var(--thrust)}.ce .nd.path rect{stroke:var(--path)}.ce .nd.rd rect{stroke:var(--rd);fill:#1a0809}
.ce .ar{fill:none;stroke:#cfd8e2;stroke-width:2;stroke-linecap:round;marker-end:url(#lrn-arw)}
.ce .ar.lift{stroke:var(--lift);marker-end:url(#lrn-arw-lift)}
.ce .ar.drag{stroke:var(--drag);marker-end:url(#lrn-arw-drag)}
.ce .ar.weight{stroke:var(--weight);marker-end:url(#lrn-arw-weight)}
.ce .ar.thrust{stroke:var(--thrust);marker-end:url(#lrn-arw-thrust)}
.ce .ar.path{stroke:var(--path);marker-end:url(#lrn-arw-path)}
.ce .ar.rd{stroke:var(--rd);marker-end:url(#lrn-arw-rd)}
.ce .ar.dash{stroke-dasharray:8 7}
.ce .ar.force{stroke-width:5}
.ce .lb rect{fill:#04060a;stroke:#3a4656;stroke-width:1.2}
.ce .lb text{fill:#cfd8e2;font:700 15px "B612 Mono",monospace;text-anchor:middle;dominant-baseline:central;letter-spacing:.04em}
.ce .lb.lift text{fill:var(--lift)}.ce .lb.drag text{fill:var(--drag)}.ce .lb.weight text{fill:var(--weight)}.ce .lb.thrust text{fill:var(--thrust)}.ce .lb.path text{fill:var(--path)}.ce .lb.rd text{fill:var(--rd)}
.ce .lb.lift rect{stroke:#26dcf266}.ce .lb.drag rect{stroke:#ff4fd866}.ce .lb.weight rect{stroke:#ffb21e66}.ce .lb.thrust rect{stroke:#3dff8f66}.ce .lb.rd rect{stroke:#ff454566}
.ce .note{fill:#8d9aab;font-size:16px}
@media print{details.check:not([open])>:not(summary){visibility:visible}}

/* tokens deck.css defines and this page does not */
:root{--ln:#213149;--cy:#26dcf2;--mg:#ff4fd8;--gn:#3dff8f;--am:#ffb21e;--rd:#ff4545}
/* this deck's type */
details.check>summary,.recap>ol>li,.wx table,svg.ce text,.ce .nd text{font-family:Barlow,"Segoe UI",sans-serif}
.wx thead th{font-family:"Chakra Petch",sans-serif;font-size:21px}
.wx td.op,.wx td.res,.ce .lb text,.recap>ol>li::before,details.check>summary::before,details.check>summary::after,.chartpath .pill .n{font-family:"JetBrains Mono",monospace}
.ce .nd text{font-size:25px}.ce .nd .sub{font-size:19px;fill:#a9bed6}.ce .note{font-size:19px;fill:#a9bed6}
.ce .nd.nm rect{stroke:#45f0a0;fill:#07130e}.ce .nd.nm text{fill:#45f0a0}
.ce .note.hd{font:700 19px "JetBrains Mono",monospace;letter-spacing:.08em}
.ce .lb text{font-size:16px}
.wx.txt td.op{font-family:Barlow,sans-serif;font-size:25px}
.wx.txt td.res{white-space:normal;width:30%;text-align:left;font-family:Barlow,sans-serif;font-size:24px}
.wx.txt tbody tr:last-child td.res{font-size:26px}
/* eight defense-mechanism tiles, misconception checks, warning-sign tags */
.memo{white-space:nowrap}
.dmg{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.miss{display:grid;grid-template-columns:1fr 1fr;gap:16px 28px}.miss details.check{max-width:none}
.tg{display:inline-block;padding:10px 16px;border:1px solid #ff5d6c66;border-radius:10px;background:#2d0f15;font-size:25px;font-weight:600;margin:0 10px 12px 0;color:#ffd5da}
`;
  document.head.appendChild(st);
  document.body.insertAdjacentHTML('afterbegin',String.raw`<svg class="lrn-defs" aria-hidden="true" focusable="false">
  <defs>
    <!-- arrowheads (fixed 16 px, user units) for .ce arrows and .chartpath reading paths -->
    <marker id="lrn-arw" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#cfd8e2"/></marker>
    <marker id="lrn-arw-lift" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#26dcf2"/></marker>
    <marker id="lrn-arw-drag" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff4fd8"/></marker>
    <marker id="lrn-arw-weight" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffb21e"/></marker>
    <marker id="lrn-arw-thrust" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#3dff8f"/></marker>
    <marker id="lrn-arw-path" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#9fd3ff"/></marker>
    <marker id="lrn-arw-rd" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff4545"/></marker>
    <marker id="lrn-arw-am" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffb21e"/></marker>
  </defs>
  <!-- airplane, top view, nose toward -y -->
  <symbol id="ac-top" viewBox="-32 -32 64 64" overflow="visible">
    <path d="M0-26 C3-26 4-20 4-12 L4-4 L30 4 L30 10 L4 7 L3 20 L11 25 L11 29 L0 27 L-11 29 L-11 25 L-3 20 L-4 7 L-30 10 L-30 4 L-4 -4 L-4-12 C-4-20 -3-26 0-26Z" style="fill:var(--ac-fill,#fff)" stroke="#000" stroke-width="1.5"/>
    <circle r="2.5" cy="-14" style="fill:var(--ac-mark,#26dcf2)"/>
  </symbol>
  <!-- airplane, side view, nose toward +x -->
  <symbol id="ac-side" viewBox="-42 -21 84 42" overflow="visible">
    <path d="M30 0 C30-4 24-7 14-7 L4-8 L-2-15 L-8-15 L-6-7 L-26-6 L-34-18 L-40-18 L-37-3 C-37 2 -30 3 -20 3 L16 4 C25 4 30 3 30 0Z" style="fill:var(--ac-fill,#fff)" stroke="#000" stroke-width="1.5"/>
    <path d="M8-6 L-8-5" style="stroke:var(--ac-mark,#26dcf2)" stroke-width="3"/>
    <rect x="28" y="-9" width="3" height="18" fill="#8d9aab"/>
  </symbol>
</svg>`);
})();
/* learning-block markup helpers */
const chk=(q,a,cls='')=>`<details class="check ${cls}"><summary>${q}</summary><p>${a}</p></details>`;
const wxT=(rows,cap,cls='',hd=['Step','Working','Result'])=>`<figure class="wx ${cls}"><table><thead><tr>${hd.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([h,o,r])=>`<tr><th scope="row">${h}</th><td class="op">${o}</td><td class="res">${r}</td></tr>`).join('')}</tbody></table><figcaption>${cap}</figcaption></figure>`;
const nd=(x,y,w,h,t,sub='',cls='')=>`<g class="nd ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14"/><text y="${sub?-14:0}">${t}</text>${sub?`<text class="sub" y="20">${sub}</text>`:''}</g>`;
const ar=(d,cls='')=>`<path class="ar ${cls}" d="${d}"/>`;
const lb=(x,y,w,t,cls='')=>`<g class="lb ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="-17" width="${w}" height="34" rx="17"/><text>${t}</text></g>`;
/* "What you now know" recap slide: three lines and one check */
function recap(id,title,h2,items,q,a,src,el){
  return { id, title, part:'What you now know', el, src,
    html:()=>`<h2 class="t sm in">${h2}</h2>
<div class="recap two in d1" style="margin-top:10px"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div>` };
}

/* 1 ---------- TITLE ---------- */
S.push({ id:'title', title:'Effects of Human Behavior and Communication on the Learning Process', part:'Title', bare:true,
html:()=>`<div class="fig" style="position:absolute;inset:0"><canvas id="tc"></canvas></div>
<div style="position:relative;display:flex;flex-direction:column;gap:26px;margin-top:30px;max-width:1250px">
 <div class="in"><span class="ch">FAA-S-ACS-25 · AREA I · TASK A</span></div>
 <h1 class="in d1" style="font-family:'Chakra Petch';font-size:96px;line-height:1;margin:0;font-weight:700">Effects of Human Behavior <span class="g">&amp; Communication</span> on the Learning Process</h1>
 <p class="lead in d3">Fundamentals of Instructing. Every lesson is a transmission: what the instructor sends, what the learner receives, and the human noise in between.</p>
</div>`,
init(el,k){ const c=$(el,'#tc'), g=c.getContext('2d'); c.width=1920; c.height=1080;
  k.raf(t=>{ const T=t/1000; g.clearRect(0,0,1920,1080);
    const sx=1180, rx=1760, y0=840; // source and receiver
    g.strokeStyle='#1b2b40'; g.lineWidth=1; for(let x=0;x<1920;x+=96){g.beginPath();g.moveTo(x,600);g.lineTo(x,1080);g.stroke();}
    for(let band=0;band<3;band++){ g.strokeStyle=['#45f0a0','#5ccbf2','#ffb547'][band]; g.globalAlpha=band?0.45:1; g.lineWidth=band?2:4; g.shadowColor=g.strokeStyle; g.shadowBlur=band?0:16; g.beginPath();
      for(let x=sx;x<=rx;x+=3){ const p=(x-sx)/(rx-sx); const noise=band===2?Math.sin(x*.9+T*9)*12*Math.sin(p*Math.PI):0; const y=y0+Math.sin(p*Math.PI*8-T*4+band)*60*Math.sin(p*Math.PI)+noise+band*14; x===sx?g.moveTo(x,y):g.lineTo(x,y);} g.stroke(); }
    g.globalAlpha=1; g.shadowBlur=0;
    [[sx,'INSTRUCTOR','#45f0a0'],[rx,'LEARNER','#5ccbf2']].forEach(([x,l,c])=>{ g.fillStyle='#0a101a'; g.strokeStyle=c; g.lineWidth=3; g.beginPath(); g.arc(x,y0,46,0,7); g.fill(); g.stroke(); g.fillStyle=c; g.font='700 22px "JetBrains Mono"'; g.textAlign='center'; g.fillText(l,x,y0+86); g.beginPath(); g.arc(x,y0-8,14,0,7); g.fill(); g.fillRect(x-20,y0+10,40,22); });
  }); }
});

/* 2 ---------- LESSON PLAN 1 ---------- */
S.push({ id:'lp1', title:'Lesson Plan: Objective, Equipment, Elements', part:'Lesson plan', fx:'sweep',
src:`FAA-S-ACS-25, Area I, Task A (objective quoted) · ${AIH}, Ch. 2 and 4`,
html:()=>`<h2 class="t sm in">Why learners act as they do, and how the message gets through</h2>
<div class="row" style="gap:28px">
 <div class="col grow" style="gap:18px">
  ${card('Objective (FAA-S-ACS-25)','“To determine the applicant understands human behavior and effective communication, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.”',1)}
  <div class="card in d2"><h3 class="g">Equipment</h3><p>This presentation, whiteboard, AIH</p></div>
 </div>
 <div class="card in d3" style="flex:.75"><h3 class="g">Elements: four channels</h3>${pts(['1 · Human behavior (K1, S1, S2b)','2 · Emotional reactions and the adult learner (K2, K3)','3 · Effective communication (K4, S3)','4 · Risk management and serious abnormal behavior (R1, R2, S2a)'],'sm')}</div>
</div>`});

/* 3 ---------- LESSON PLAN 2 ---------- */
S.push({ id:'lp2', title:'Lesson Plan: Actions, Completion Standards, References', part:'Lesson plan', fx:'sweep',
src:'FAA-S-ACS-25, Area I, Task A references: FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25',
html:()=>`<h2 class="t sm in">The learner is done when they can explain it, spot it and fix it</h2>
<div class="grid2" style="flex:1;gap:24px;align-content:start">
 <div class="card in d1"><h3 class="g">Actions</h3><p>The instructor teaches each element with the AIH’s own examples and open-ended questions; the learner explains each element back in their own words.</p></div>
 <div class="card in d2"><h3 class="a">Completion standard</h3><p>Explains every knowledge element, gives examples of how behavior affects motivation and learning, and describes how to identify, assess and mitigate the behavior and communication risks.</p></div>
 <div class="card in d3" style="grid-column:1/-1"><h3 class="c">References</h3><p>FAA-S-ACS-25 · AIH FAA-H-8083-9B · PHAK FAA-H-8083-25C · RMH FAA-H-8083-2A</p></div>
</div>`});

/* 4 ---------- ACS (exact element wording, FAA-S-ACS-25 p. 2-3) ---------- */
const acsRow=(c,t,sub=false,col='#45f0a0')=>`<div style="display:flex;gap:16px;align-items:baseline;padding:${sub?'5px 0 5px 34px':'9px 0 5px'};border-top:${sub?'0':'1px solid #213149'}"><span class="mono" style="flex:none;width:${sub?132:150}px;font-size:${sub?19:21}px;font-weight:700;color:${col}">${c}</span><span style="font-size:${sub?26:28}px;line-height:1.28;color:${sub?'#c6d1dd':'#fff'};font-weight:${sub?500:700}">${t}</span></div>`;
S.push({ id:'acs', title:'What the ACS Expects: FI.I.A Knowledge', part:'Standard', el:'K1–K4', fx:'sweep', src:'FAA-S-ACS-25, Area of Operation I, Task A, p. 2 (element wording quoted exactly)',
html:()=>`<h2 class="t sm in">Knowledge: the applicant understands and explains…</h2>
<div class="row in d1" style="gap:40px">
 <div class="card grow" style="padding:14px 26px">${acsRow('FI.I.A.K1','Elements of human behavior, including:')}${[['K1a','a. Definitions of human behavior'],['K1b','b. Instructor and learner relationship'],['K1c','c. Motivation'],['K1d','d. Human needs'],['K1e','e. Defense mechanisms']].map(([c,t])=>acsRow('FI.I.A.'+c,t,true)).join('')}${acsRow('FI.I.A.K3','Teaching the adult learner.')}</div>
 <div class="card grow" style="padding:14px 26px">${acsRow('FI.I.A.K2','Learner emotional reactions, including:')}${[['K2a','a. Anxiety and stress'],['K2b','b. Impatience'],['K2c','c. Worry or lack of interest'],['K2d','d. Physical discomfort, illness, fatigue, and dehydration'],['K2e','e. Apathy due to inadequate instruction']].map(([c,t])=>acsRow('FI.I.A.'+c,t,true)).join('')}${acsRow('FI.I.A.K4','Effective communication, including:')}${[['K4a','a. Basic elements of communication'],['K4b','b. Barriers to effective communication'],['K4c','c. Developing communication skills']].map(([c,t])=>acsRow('FI.I.A.'+c,t,true)).join('')}</div>
</div>`});
S.push({ id:'acs2', title:'What the ACS Expects: FI.I.A Risk Management and Skills', part:'Standard', el:'R1–S3', fx:'sweep', src:'FAA-S-ACS-25, Area of Operation I (note) and Task A, pp. 2–3 (quoted exactly)',
html:()=>`<h2 class="t sm in">Risk management and skills: identify, assess, mitigate, then show it</h2>
<div class="row in d1" style="gap:40px;flex:none">
 <div class="card grow" style="padding:14px 26px"><h3 class="a" style="font-size:24px;margin:4px 0 6px">Risk management: identify, assess, and mitigate risk associated with:</h3>${acsRow('FI.I.A.R1','Recognizing and accommodating human behavior.',false,'#ffb547')}${acsRow('FI.I.A.R2','Barriers to communication.',false,'#ffb547')}</div>
 <div class="card grow" style="padding:14px 26px"><h3 class="c" style="font-size:24px;margin:4px 0 6px">Skills: the applicant exhibits the skill to:</h3>${acsRow('FI.I.A.S1','Give examples of how human behavior affects motivation and learning.',false,'#5ccbf2')}${acsRow('FI.I.A.S2','Describe what the instructor can do to deal with:',false,'#5ccbf2')}${acsRow('FI.I.A.S2a','a. Serious abnormal emotional behavior',true,'#5ccbf2')}${acsRow('FI.I.A.S2b','b. Defense mechanisms',true,'#5ccbf2')}${acsRow('FI.I.A.S3','Use effective communication in ground and flight instruction.',false,'#5ccbf2')}</div>
</div>
<div class="card in d3" style="margin-top:24px;padding:16px 26px"><p style="font-size:24px"><b class="w">Area I note:</b> “The evaluator must select Task E, Task F, and at least one other Task for initial flight instructor applicants.” For an added rating or reinstatement, the evaluator has discretion to evaluate Fundamentals of Instructing. <span class="dim">Task references: FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25.</span></p></div>`});

/* 5 ---------- PART 1 ---------- */
S.push(divider('d1',1,'Human behavior','Definitions · Instructor and learner · Motivation · Human needs · Defense mechanisms'));

/* 6 ---------- DEFINITIONS ---------- */
S.push({ id:'def', title:'Definitions of Human Behavior', part:'Human behavior', el:'K1a', src:`${AIH}, Ch. 2, p. 2-1 (quoted and paraphrased). CFII PTS FAA-S-8081-9E, Area I, Task B, item 1a, p. 23 (quoted)`,
html:()=>`<h2 class="t sm in">Human behavior has several definitions; each one helps the instructor plan</h2>
<div class="card in d1 hot" style="margin-bottom:22px;padding:16px 26px"><p style="font-size:26px;color:#fff">“The study of human behavior is an attempt to explain how and why humans function the way they do.” It is “a product both of innate human nature and of individual experience and environment.”</p></div>
<div class="grid3" style="gap:22px;flex:1">
 <div class="card in d2" style="border-top:4px solid #5ccbf2"><h3 class="c">1 · Predictable factors</h3><p>In the scientific world, behavior is “the product of factors that cause people to act in predictable ways.” Example: fear triggers innate responses such as a faster breathing rate; how a person handles it depends on experience.</p></div>
 <div class="card in d3" style="border-top:4px solid #ffb547"><h3 class="a">2 · Satisfying needs</h3><p>Behavior is “the result of attempts to satisfy certain needs”: simple (food, water) or complex (respect, acceptance). Fear makes humans fight or flee.</p></div>
 <div class="card in d4" style="border-top:4px solid #45f0a0"><h3 class="g">3 · The life course</h3><p>Human development: as an individual matures, “his or her mode of action moves from dependency to self-direction,” so the learner’s age shapes the curriculum.</p></div>
</div>
<p class="in d5" style="font-size:25px;color:#d3dce7;margin:18px 0 0">“Understanding human behavior leads to successful instruction.”</p>
<p class="in d6" style="font-size:23px;line-height:1.35;color:#c6d1dd;margin:12px 0 0"><span class="el" style="font-size:18px;padding:3px 10px">CFII PTS I.B.1a</span> “control of human behavior.” The AIH frames this as the effective instructor using “knowledge of human behavior, basic human needs, the defense mechanisms humans use that prevent learning, and how adults learn in order to organize and conduct productive learning activities,” the Chapter 2 content taught in this part.</p>`});

/* 10 ---------- MASLOW ---------- */
const MAS=[
 ['Self-actualization','A person’s need “to be and do that which the person was ‘born to do’.” Self-actualized people are problem-focused, keep a fresh appreciation of life, care about personal growth, and can have peak experiences.','Helping a learner achieve his or her individual potential offers the greatest challenge, and reward, to the instructor.','#b892ff'],
 ['Cognitive & aesthetic','Added by Maslow in later years. Cognitive: the need to know and understand. Aesthetic: “the emotional need of the artist”; it connects directly with emotions.','AIH: a person who understands what is going on can control the situation or make informed choices; the first solo is a typical “eureka!” moment. Aesthetic needs factor into the relationship: if an instructor does not “like” a learner, it may affect the ability to teach.','#5ccbf2'],
 ['Esteem','A stable, high level of self-respect and respect from others, earned internally or externally. Met: self-confident and valuable. Frustrated: inferior, weak, helpless, worthless.','Esteem needs strongly influence the instructor–learner relationship and may be the main reason for the learner’s interest in aviation.','#45f0a0'],
 ['Belonging','Giving and receiving love, affection and a sense of belonging; overcoming loneliness and alienation. Aviation learners are usually out of their normal surroundings, so this need is more pronounced.','Make every effort to help new learners feel at ease, and reinforce their decision to pursue aviation.','#9be36a'],
 ['Security','All humans need to feel safe; security is about keeping oneself from harm. “If a learner does not feel safe, he or she cannot concentrate.”','Stress flight safety in training. Know the learner’s fear of certain flight regions and ease them into those situations carefully.','#ffb547'],
 ['Physiological','Biological needs: air, food, water, and maintenance of the human body. Unless they are met, a person cannot concentrate fully on learning.','Monitor learners to make sure their basic physical needs are met: a hungry or tired learner may not perform as expected.','#ff8a5c']];
S.push({ id:'maslow', title:'Human Needs: Maslow’s Hierarchy', part:'Human behavior', el:'K1d', src:`${AIH}, Ch. 2, pp. 2-5 to 2-7. Levels in the AIH text order; Cognitive & aesthetic are not drawn in AIH Figure 2-3`,
html:()=>`<div style="display:flex;align-items:baseline;gap:24px"><h2 class="t sm in">Needs come before learning: read the pyramid bottom up</h2>${memo('PSBECS')}</div>
<div class="row">
 <div class="fig in d1" style="flex:1"><svg viewBox="0 0 820 700" id="mp">${MAS.map((m,i)=>{ const y=40+i*104, w=220+i*110, x=410-w/2; return `<g data-i="${i}" style="cursor:pointer" tabindex="0" role="button" aria-label="${m[0]}"><path d="M${x+18} ${y}H${x+w-18}L${x+w} ${y+96}H${x}Z" fill="#0f1826" stroke="${m[3]}" stroke-width="3"/><text x="410" y="${y+58}" text-anchor="middle" fill="${m[3]}" font-family="Chakra Petch" font-weight="700" font-size="${i===0?17:i===1?22:30}">${m[0].toUpperCase()}</text></g>`; }).join('')}</svg></div>
 <div class="col" style="flex:1">
  <div class="card in d2 hot" style="flex:1"><h3 id="mh" class="g"></h3><p id="md" style="font-size:27px"></p><p class="mono" style="margin-top:18px;font-size:19px;color:#7d92aa">WHAT THE INSTRUCTOR DOES</p><p id="me" style="font-size:27px;color:#e9f1f8"></p></div>
  <p class="dim in d3" style="font-size:22px;margin:0">Tap a level. Most needs met, in any order, is enough (AIH 2-6).</p>
 </div>
</div>`,
init(el,k){ const sel=i=>{ const m=MAS[i]; $(el,'#mh').textContent=m[0]; $(el,'#mh').style.color=m[3]; $(el,'#md').textContent=m[1]; $(el,'#me').textContent=m[2]; $$(el,'#mp g').forEach((g,j)=>g.firstElementChild.setAttribute('fill',j===i?m[3]+'33':'#0f1826')); };
  $$(el,'#mp g').forEach(g=>{ k.on(g,'click',()=>sel(+g.dataset.i)); k.on(g,'keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); e.stopPropagation(); sel(+g.dataset.i);} }); });
  let i=5; sel(i); let auto=k.every(2600,()=>{ i=(i+5)%6; sel(i); }); k.on(el,'pointerdown',()=>{ if(auto){ clearInterval(auto); auto=null; } }); }
});

/* 10a ---------- MASLOW: WHAT THE AIH SAYS ABOUT THE MODEL (Figure 2-3) ---------- */
S.push({ id:'maslowfig', title:'Maslow’s Hierarchy: What the AIH Says About the Model', part:'Human behavior', el:'K1d', src:`${AIH}, Ch. 2, pp. 2-5 to 2-6 (quoted); Figure 2-3`,
html:()=>`<h2 class="t sm in">Needs need not be met 100 percent, or in order: most of them must be met</h2>
<div class="row" style="gap:40px">
 <figure class="in d1" style="margin:0;flex:.75;display:flex;flex-direction:column;gap:10px;min-height:0"><div style="flex:1;min-height:0;background:#f2f2f2;border-radius:14px;display:flex;align-items:center;justify-content:center;padding:10px"><img src="img/aih-fig2-3-maslow.webp" alt="AIH Figure 2-3: Maslow’s pyramid from physiological needs at the base through safety and security, love and belongingness and self-esteem to self-actualization at the top" style="max-width:100%;max-height:100%;object-fit:contain"></div><figcaption style="font-size:19px;color:#a9bed6"><b class="w">Figure 2-3.</b> Maslow’s Hierarchy of Needs. AIH p. 2-6</figcaption></figure>
 <div class="col grow" style="gap:16px">
  ${card('Maslow (1954)','Human needs are satisfied in order of importance; once a need is satisfied, humans work to satisfy the next level.',2,'','c')}
  ${card('Later research','Humans “can experience higher levels of motivation while not having lower basic needs met.” A 2011 University of Illinois study found the hierarchy was not universal.',3,'','a')}
  ${card('For the instructor','“It does not matter which order the needs are met.” What matters is that the instructor verifies that most of the needs have been met (law of readiness), then focuses the learner’s perception on the lesson.',4,'hot','g')}
 </div>
</div>`});

/* 10b ---------- MASLOW: AN UNMET NEED BLOCKS THE LESSON (cause and effect) ---------- */
S.push({ id:'mblock', title:'An Unmet Need Blocks the Lesson', part:'Human behavior', el:'K1d · S1', src:`${AIH}, Ch. 2, pp. 2-5 to 2-6 (both examples and the quote are the AIH’s)`,
html:()=>{ let py=''; const C=['#b892ff','#5ccbf2','#45f0a0','#9be36a','#ffb547','#ff5d6c'];
  ['SELF-ACTUALIZATION','COGNITIVE & AESTHETIC','ESTEEM','BELONGING','SECURITY','PHYSIOLOGICAL'].forEach((n,i)=>{ const y=20+i*100, w=170+i*86, x=300-w/2, base=i===5||i===4, les=i===1;
    py+=`<g opacity="${base||les?1:.38}"><path d="M${x+16} ${y}H${x+w-16}L${x+w} ${y+92}H${x}Z" fill="${base?'#ff5d6c2e':les?'#5ccbf222':'#0f1826'}" stroke="${C[i]}" stroke-width="${base||les?4:2}"/><text x="300" y="${y+55}" text-anchor="middle" fill="${C[i]}" font-family="Chakra Petch" font-weight="700" font-size="${i===0?13:i===1?21:25}">${n}</text></g>`; });
  py+=lb(300,640,120,'UNMET','rd')+lb(568,166,210,'TODAY’S LESSON','lift');
  py+=`<path class="ar rd dash" d="M590 186 C660 300 660 500 560 560"/>`+lb(640,380,170,'ATTENTION','rd');
  const ch=(t,s1,s2,s3,y)=>nd(160,y,300,110,t,'','rd')+ar(`M312 ${y}H362`,'rd')+nd(530,y,320,110,s1,s2,'weight')+ar(`M692 ${y}H742`,'rd')+nd(905,y,320,110,s3,'','rd');
  return `<h2 class="t sm in">An unmet lower need pulls attention away from the lesson</h2>
<div class="row" style="gap:34px">
 <div class="fig in d1" style="flex:.6"><svg class="ce" viewBox="0 0 690 670" role="img" aria-label="Maslow pyramid: an unmet physiological or security need pulls attention away from today’s lesson">${py}</svg></div>
 <div class="col grow" style="gap:22px;justify-content:center">
  <div class="in d2"><svg class="ce" viewBox="0 0 1070 290" role="img" aria-label="Two AIH examples: a hungry learner and a learner who feels unsafe in a first full stall">${ch('Hungry','Focus goes to the need','not the instructor','Subject not received',70)+ch('Feels unsafe','“Flee” response','first full stall','Skill not acquired',220)}</svg></div>
  <div class="card in d3" style="padding:16px 24px"><p style="font-size:25px;color:#fff">“Learners tend to show little to no motivation or attention if most of their needs are not met.”</p></div>
  <p class="in d4" style="font-size:24px;color:#d3dce7;margin:0">What matters is the learner’s <b class="w">focus of perception</b>, and the instructor’s ability to concentrate the learner’s senses on the subject.</p>
 </div>
</div>`; }});

/* 11 ---------- READINESS CHECK ---------- */
const RDY=[['Fed, watered, rested and well?','Physiological'],['Any fear of today’s flight regions or maneuvers to ease into?','Security'],['At ease here, and supported in the decision to fly?','Belonging'],['Progress so far recognized?','Esteem'],['Knows what we will do today, and why?','Cognitive']];
S.push({ id:'ready', title:'Readiness Check Before the Lesson', part:'Human behavior', el:'K1d · R1', src:`${AIH}, Ch. 2, pp. 2-6 to 2-7 (pre-assessment; instructor actions per level); Ch. 3, p. 3-11 (law of readiness). Checklist wording: the instructor’s summary`,
html:()=>`<h2 class="t sm in">Law of readiness: verify that most needs are met before the lesson begins</h2>
<div class="row">
 <div class="col grow">
  <div class="col in d2" id="rl" style="gap:12px;margin-top:10px">${RDY.map((r,i)=>`<button class="btn" data-i="${i}" style="text-align:left;display:flex;gap:18px;align-items:center;font-size:25px;font-weight:600"><span class="mono" style="width:34px;height:34px;border:3px solid #45f0a0;border-radius:6px;display:grid;place-items:center;flex:none" aria-hidden="true"></span><span style="flex:1">${r[0]}</span><span class="tagx">${r[1]}</span></button>`).join('')}</div></div>
 <div class="col in d3" style="flex:.6;align-items:center;justify-content:center;gap:18px"><div class="fig" style="width:100%;min-height:440px"><canvas id="rm"></canvas></div><div class="read" id="rt"></div></div>
</div>`,
init(el,k){ const on=new Set(), c=$(el,'#rm'), g=c.getContext('2d'); c.width=520; c.height=460; let shown=0;
  const txt=()=>{ $(el,'#rt').innerHTML = on.size===RDY.length?'<span class="g">Ready to learn</span>':`<span class="a">${RDY.length-on.size} need${RDY.length-on.size>1?'s':''} unchecked</span>`; };
  $$(el,'#rl button').forEach(b=>k.on(b,'click',()=>{ const i=+b.dataset.i; on.has(i)?on.delete(i):on.add(i); b.firstElementChild.textContent=on.has(i)?'✓':''; b.firstElementChild.style.background=on.has(i)?'#45f0a0':''; b.firstElementChild.style.color='#04110b'; txt(); }));
  k.raf(()=>{ const tgt=on.size/RDY.length; shown+=(tgt-shown)*.08; g.clearRect(0,0,520,460); const cx=260,cy=270,R=180; g.lineWidth=28; g.lineCap='round';
    g.strokeStyle='#1b2b40'; g.beginPath(); g.arc(cx,cy,R,Math.PI*.8,Math.PI*2.2); g.stroke();
    g.strokeStyle=shown>.99?'#45f0a0':'#ffb547'; g.shadowColor=g.strokeStyle; g.shadowBlur=18; g.beginPath(); g.arc(cx,cy,R,Math.PI*.8,Math.PI*(.8+1.4*shown)); g.stroke(); g.shadowBlur=0;
    g.fillStyle='#e6edf5'; g.font='700 64px "Chakra Petch"'; g.textAlign='center'; g.fillText(Math.round(shown*100)+'%',cx,cy+20); g.font='600 20px "JetBrains Mono"'; g.fillStyle='#8ea3ba'; g.fillText('READINESS',cx,cy+60); }); txt(); }
});

/* 12 ---------- DEFENSE MECHANISMS: WHAT (eight tiles) ---------- */
const DMS=[['Repression','pushes uncomfortable thoughts out of reach'],['Denial','refuses a threatening reality'],['Compensation','stresses a strength elsewhere'],['Projection','puts own impulses on others'],['Rationalization','justifies the unacceptable'],['Reaction formation','fakes the opposite belief'],['Fantasy','daydreams instead of acting'],['Displacement','shifts emotion to a safer target']];
S.push({ id:'dmwhat', title:'Defense Mechanisms: What They Are', part:'Human behavior', el:'K1e', src:`${AIH}, Ch. 2, pp. 2-9 to 2-11 (quoted, p. 2-9; tiles are one-line paraphrases, the AIH definitions are on the next two slides)`,
html:()=>`<div style="display:flex;align-items:baseline;gap:24px"><h2 class="t sm in">Defense mechanisms protect self-image: they ease the symptoms, not the cause</h2>${memo('DR DR F CPR')}</div>
<div class="row" style="gap:22px;flex:none;margin-bottom:20px">
 <div class="card in d1 hot grow" style="padding:16px 24px"><p style="font-size:24px;color:#fff">The ego defense mechanism (Freud, 1894) is “an unconscious mental process to protect oneself from anxiety, unpleasant emotions, or to provide a refuge from a situation with which the individual cannot currently cope.”</p></div>
 <div class="card in d2" style="flex:.7;padding:16px 24px"><h3 class="a" style="font-size:24px">Two common properties</h3><p style="font-size:23px">They often appear unconsciously. They tend to distort, transform, or otherwise falsify reality.</p></div>
</div>
<div class="dmg">${DMS.map(([n,d],i)=>`<div class="card in d${Math.min(i+2,8)}" style="padding:16px 22px"><h3 class="g" style="font-size:27px">${n}</h3><p style="font-size:22px">${d}</p></div>`).join('')}</div>
<p class="in d8" style="font-size:22px;color:#a9bed6;margin:14px 0 0">Repression and denial are the two primary mechanisms. Biological defense: the “fight or flight” response.</p>`});

/* 13-14 ---------- DEFENSE MECHANISMS: AIH definition and AIH example ---------- */
const dmTable=rows=>`<div class="col in d1" style="gap:12px">${rows.map(([n,d,e],i)=>`<div class="card" style="display:grid;grid-template-columns:230px 1fr 1fr;gap:24px;align-items:center;padding:14px 22px"><h3 class="g" style="margin:0;font-size:27px">${n}</h3><p style="font-size:25px">${d}</p><p style="font-size:25px;color:#ffe2b3">${e}</p></div>`).join('')}</div>`;
const dmHead=`<div class="mono in" style="display:grid;grid-template-columns:230px 1fr 1fr;gap:24px;padding:0 22px 6px;font-size:19px;font-weight:700;letter-spacing:.08em"><span class="g">MECHANISM</span><span class="c">AIH DEFINITION</span><span class="a">AIH EXAMPLE</span></div>`;
S.push({ id:'dm1', title:'Defense Mechanisms: Repression, Denial, Compensation, Projection', part:'Human behavior', el:'K1e · S1', src:`${AIH}, Ch. 2, pp. 2-9 to 2-10 (definitions quoted or closely paraphrased; examples are the AIH’s)`,
html:()=>`<h2 class="t sm in">Repression, denial, compensation, projection</h2>${dmHead}${dmTable([
 ['Repression','Places uncomfortable thoughts “into inaccessible areas of the unconscious mind.” Repressed memories do not disappear.','A learner pilot may have a repressed fear of flying that inhibits the ability to learn to fly.'],
 ['Denial','“A refusal to accept external reality because it is too threatening.” Related: minimization, accepting it in a diluted form.','A water bottle found under the rudder pedal after a solo: the learner denies being inattentive, or says nothing bad happened.'],
 ['Compensation','Counterbalancing perceived weaknesses “by emphasizing strength in other areas.”','“I’m not a fighter, I’m a lover.”'],
 ['Projection','Places one’s own unacceptable impulses onto someone else; blames others for one’s shortcomings.','“I failed because I had a poor examiner.”']])}`});
S.push({ id:'dm2', title:'Defense Mechanisms: Rationalization, Reaction Formation, Fantasy, Displacement', part:'Human behavior', el:'K1e · S1', src:`${AIH}, Ch. 2, pp. 2-10 to 2-11 (definitions quoted or closely paraphrased; examples are the AIH’s)`,
html:()=>`<h2 class="t sm in">Rationalization, reaction formation, fantasy, displacement</h2>${dmHead}${dmTable([
 ['Rationalization','“A subconscious technique for justifying actions that otherwise would be unacceptable”; the excuses seem real to the learner.','A learner mechanic blames a poor test grade on too little time, not on skipping the study group and the quiz.'],
 ['Reaction formation','A person “fakes a belief opposite to the true belief because the true belief causes anxiety.”','A who-cares-how-other-people-feel attitude covers loneliness and a hunger for acceptance.'],
 ['Fantasy','Daydreams “about how things should be rather than doing anything about how things are.”','A transitioning pilot struggling with a complex aircraft dreams of the airline career instead of working toward it.'],
 ['Displacement','An unconscious shift of emotion to “a more acceptable, less threatening substitute.”','An avionics learner angry at the instructor over a grade directs the anger at a different object.']])}`});

/* 16 ---------- WHAT THE INSTRUCTOR DOES (S2b) ---------- */
S.push({ id:'dmact', title:'What the Instructor Can Do About Defense Mechanisms', part:'Human behavior', el:'S2b', src:`${AIH}, Ch. 2, pp. 2-11 to 2-12 (quoted, p. 2-12)`,
html:()=>`<h2 class="t sm in">S2b: spot excessive reliance, discuss it, and restore motivation and self-confidence</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:1;gap:16px">
  <div class="card in d1" style="border-color:#ff5d6c66"><h3 class="r">Warning signs of excessive reliance</h3><p style="margin-bottom:12px">Usually caused by a personal crisis or stressful event: a death in the family, a divorce, a failing grade on an important test.</p><div>${['Change in personality','Angry outbursts','Depression','General lack of interest','Drug or alcohol abuse','Social withdrawal','Preoccupation with certain ideas','Inability to concentrate'].map(x=>`<span class="tg" style="font-size:22px">${x}</span>`).join('')}</div></div>
 </div>
 <div class="col in d2" style="flex:.9;gap:14px">
  <div class="proc" style="display:flex;flex-direction:column;gap:12px">${[['Know them','Be familiar with typical defense mechanisms and related behavioral problems.'],['Discuss it','Use common sense and discuss the problem with the learner.'],['Aim','“The main objective should be to restore motivation and self-confidence.”'],['Severe cases','The psyche is fragile; inept measures can damage it. Recommend a professional counselor.']].map(([h,t],i)=>`<div class="card ${i===2?'hot':''}" style="display:flex;gap:18px;align-items:flex-start;padding:14px 20px"><span class="ch" style="flex:none;font-size:22px;padding:2px 12px">${i+1}</span><p style="font-size:23px"><b class="w">${h}.</b> ${t}</p></div>`).join('')}</div>
 </div>
</div>`});

/* 8 ---------- MOTIVATION ---------- */
const MOT=[['“I want to pass my checkride.”','Positive · goal / achievement'],['“If I fail again, everyone will know.”','Negative · fear'],['A first-solo celebration in front of the other learners','Positive · reward: public recognition and group approval'],['A pay raise once the certificate is issued','Positive · tangible reward'],['“If you blow this, you’ll never get endorsed.”','Negative · threat: avoid it except with the most overconfident, impulsive learners'],['Feeling competent after a smooth landing','Positive · intangible (favorable self-image)']];
S.push({ id:'mot', title:'Motivation', part:'Human behavior', el:'K1c', src:`${AIH}, Ch. 2, pp. 2-2 to 2-4 (quoted). Example statements: the instructor’s, classified per the AIH`,
html:()=>`<h2 class="t sm in">Motivation is probably the dominant force that governs the learner’s progress</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:.62;gap:14px"><div class="card in d1"><p style="font-size:24px">Motivation is “the reason one acts or behaves in a certain way and lies at the heart of goals.”</p></div><div class="card in d2 hot"><p style="font-size:24px;color:#fff">“Positive motivation is essential to true learning.” Negative motivation “should be avoided with all but the most overconfident and impulsive learners.”</p></div><div class="card in d3"><p style="font-size:22px"><b class="c">Tangible:</b> financial, self-esteem, public recognition. <b class="a">Intangible:</b> comfort and security, group approval, a favorable self-image.</p></div></div>
 <div class="col in d3" style="flex:1"><div class="dim mono" style="font-size:20px">EXAMPLES, CLASSIFIED PER THE AIH</div>
  <div class="grid2" id="mg" style="gap:14px">${MOT.map((m,i)=>`<div class="card" style="text-align:left;font-size:23px;font-weight:600;min-height:120px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;padding:14px 20px;border:2px solid ${m[1].startsWith('Negative')?'#ff5d6c':'#45f0a0'}"><span>${m[0]}</span><span class="mono" style="font-size:17px;color:${m[1].startsWith('Negative')?'#ff5d6c':'#45f0a0'}">${m[1]}</span></div>`).join('')}</div></div>
</div>`,
});

/* 9 ---------- KEEPING MOTIVATION: the AIH summary of instructor actions ---------- */
S.push({ id:'motkeep', title:'Maintaining Motivation', part:'Human behavior', el:'K1c · S1', src:`${AIH}, Ch. 2, pp. 2-4 to 2-5 (Summary of Instructor Actions, quoted)`,
html:()=>{ const A=[['1','Ask new learners about their aviation training goals.','#5ccbf2'],['2','Reward incremental successes in learning.','#45f0a0'],['3','Present new challenges.','#9be36a'],['4','Occasionally remind learners about their own stated goals for aviation training.','#ffb547'],['5','Assure learners that learning plateaus are normal and that improvement will resume with continued effort.','#b892ff']];
  return `<h2 class="t sm in">Motivation drops are natural: five instructor actions keep learners working hard</h2>
<div class="row" style="gap:34px">
 <div class="col" style="flex:1.15;gap:12px">${A.map(([n,t,c],i)=>`<div class="card in d${i+1}" style="display:flex;gap:20px;align-items:center;padding:14px 22px;border-left:6px solid ${c}"><span style="font-family:'Chakra Petch';font-size:44px;font-weight:700;color:${c};width:34px">${n}</span><p style="font-size:25px;color:#e6edf5">${t}</p></div>`).join('')}</div>
 <div class="col in d6" style="flex:.85;gap:16px">
  ${card('When motivation drops','After the initial excitement of the first days, or between major events such as solo, evaluations or practical tests. Learners come unprepared or act as if training is no longer a priority.',6,'','a')}
  ${card('Rewarding success','Praise incremental successes, relate daily accomplishments to lesson objectives, comment favorably on progress: first time alone, near ACS standard, at ACS standard, above it.',7,'','g')}
 </div>
</div>`; }});

/* 7 ---------- INSTRUCTOR AND LEARNER RELATIONSHIP ---------- */
S.push({ id:'rel', title:'Instructor and Learner Relationship', part:'Human behavior', el:'K1b', src:`${AIH}, Ch. 2, pp. 2-1 to 2-2 (paraphrased). Overlap drawing: a memory aid, not an FAA figure`,
html:()=>`<h2 class="t sm in">Meet the learner in the middle: a style match drives satisfaction</h2>
<div class="row">
 <div class="col grow" style="gap:22px;justify-content:center">${pts(['Personality type influences how one learns <b>and how one teaches</b> (MBTI; Keirsey’s four groups)','Compatible styles: learners <b>retain longer, apply more effectively, learn more</b>, and have a more positive attitude','You cannot change your preferred style, but you can <b>actively bridge the differences</b>','AIH example: a step-by-step instructor builds an adventure scenario for a thrill-seeking learner'],'sm')}</div>
 <div class="col" style="flex:1"><div class="fig in d3" style="min-height:420px"><canvas id="rc"></canvas></div>
  <div class="in d4"><div class="dim mono" style="font-size:20px;margin-bottom:4px">INSTRUCTOR ADAPTS →</div><input type="range" id="rs" min="0" max="100" value="15" aria-label="How far the instructor adapts"></div>
  <div class="read in d5" id="rr"></div></div>
</div>`,
init(el,k){ const c=$(el,'#rc'), g=c.getContext('2d'); c.width=760; c.height=440; const s=$(el,'#rs'), out=$(el,'#rr');
  const draw=()=>{ const v=+s.value/100; g.clearRect(0,0,760,440); const r=150, lx=230+v*130, rx=530;
    g.globalCompositeOperation='lighter'; [[lx,'#45f0a0','YOUR STYLE'],[rx,'#5ccbf2','LEARNER']].forEach(([x,c2,l])=>{ g.fillStyle=c2+'33'; g.strokeStyle=c2; g.lineWidth=4; g.beginPath(); g.arc(x,220,r,0,7); g.fill(); g.stroke(); });
    g.globalCompositeOperation='source-over'; g.font='700 22px "JetBrains Mono"'; g.textAlign='center'; g.fillStyle='#45f0a0'; g.fillText('YOUR STYLE',lx-60,60); g.fillStyle='#5ccbf2'; g.fillText('LEARNER',rx+60,60);
    const d=rx-lx, ov=clamp((2*r-d)/(2*r),0,1); out.innerHTML = ov<.35?'<span class="a">Mismatch: contributes to dissatisfaction.</span>':ov<.6?'<span class="c">Bridging the differences.</span>':'<span class="g">Compatible: better retention, application and attitude.</span>'; };
  k.on(s,'input',draw); draw(); }
});

/* 17 ---------- PART 2 ---------- */
S.push(divider('d2',2,'Emotional reactions','Anxiety and stress · Impatience · Worry or lack of interest · Physical discomfort, illness, fatigue, dehydration · Apathy · The adult learner'));

/* 18 ---------- ANXIETY (cause and effect) ---------- */
S.push({ id:'anx', title:'Anxiety', part:'Emotional reactions', el:'K2a', src:`${AIH}, Ch. 2, p. 2-12 (quoted and paraphrased)`,
html:()=>{ const s=nd(260,80,440,124,'A threat, real or imagined','an uncertain outcome','weight')+ar('M482 80H648','weight')+nd(850,80,380,124,'Anxiety','worry, nervousness, unease','rd')+ar('M1042 80H1208','rd')+nd(1450,80,460,124,'Hesitates, freezes, or acts','without rational thought','rd')
   +nd(850,262,700,84,'Treat fears as a normal reaction, not ignored','','thrust')+ar('M850 219V146','thrust')+lb(1290,262,150,'INSTRUCTOR','thrust');
  return `<h2 class="t sm in">Anxiety is probably the most significant psychological factor affecting flight instruction</h2>
<div class="in d1"><svg class="ce" viewBox="0 0 1700 310" role="img" aria-label="A real or imagined threat causes anxiety, which leads to hesitating, freezing, or acting without rational thought; the instructor treats fears as normal">${s}</svg></div>
<div class="grid3 in d3" style="margin-top:22px;gap:20px">
 ${card('Why','Flying is potentially threatening to those not accustomed to it, and “the fear of falling is universal in human beings.”',3,'','a')}
 ${card('Introduce with care','Anxiety is usually tied to certain operations and maneuvers. Stalls: review the aerodynamics, then describe the sensations and the recovery.',4,'','c')}
 ${card('Minimize it','Emphasize the benefits and pleasure of flying, not the unhappy consequences of faulty performance. Normal and abnormal reactions both matter.',5,'hot','g')}
</div>`; }});

/* 19 ---------- STRESS ---------- */
const SP=x=>{ const u=x/100; return u<.45 ? .2+.75*Math.sin(u/.45*Math.PI/2) : .95*Math.exp(-Math.pow((u-.45)/.32,2)*1.2)+.03; };
S.push({ id:'stress', title:'Stress and Performance', part:'Emotional reactions', el:'K2a · R1', src:'AIH FAA-H-8083-9B, Ch. 1, p. 1-23 (quoted) · PHAK FAA-H-8083-25C, pp. 2-21, 17-12 (acute and chronic). Curve drawn from the AIH text; not an FAA figure.',
html:()=>`<h2 class="t sm in">Performance rises with stress, peaks, then falls off rapidly</h2>
<div class="row">
 <div class="col" style="flex:.8">
  <div class="card in d1 hot"><p style="font-size:27px;color:#fff">Stress: “The body’s response to demands placed upon it.”</p></div>
  ${pts(['A certain amount keeps a person <b>alert</b> and prevents <b>complacency</b>','Effects are <b>cumulative</b>: they can add up to an intolerable burden','<b>Acute</b> (short term): an immediate threat perceived as danger, “fight or flight”','<b>Chronic</b> (long term): exceeds the ability to cope; performance falls sharply'],'xs')}
 </div>
 <div class="col" style="flex:1.2"><div class="fig in d2" style="min-height:470px"><canvas id="sc"></canvas></div>
  <div class="in d3"><div class="dim mono" style="font-size:20px">DEMAND ON THE LEARNER</div><input type="range" id="ss" min="0" max="100" value="30" aria-label="Stress level"></div>
  <div class="in d4" id="st" style="font-size:26px;min-height:72px;line-height:1.35"></div></div>
</div>`,
init(el,k){ const c=$(el,'#sc'), g=c.getContext('2d'), W=c.width=980, H=c.height=480, s=$(el,'#ss');
  const P=SP;
  const msg=v=> v<18?'<span class="c">Little stress: a certain amount keeps a person alert and prevents complacency.</span>': v<45?'<span class="g">Performance increases with the onset of stress.</span>': v<55?'<span class="g">Near the peak.</span>':'<span class="r">Stress exceeds the ability to cope: performance falls off rapidly.</span>';
  k.raf(t=>{ const v=+s.value; g.clearRect(0,0,W,H); const x0=70,y0=420,w=870,h=360;
    g.strokeStyle='#2a3d57'; g.lineWidth=2; g.beginPath(); g.moveTo(x0,y0-h); g.lineTo(x0,y0); g.lineTo(x0+w,y0); g.stroke();
    g.fillStyle='#8ea3ba'; g.font='600 20px "JetBrains Mono"'; g.textAlign='left'; g.fillText('PERFORMANCE',x0+10,y0-h+4); g.textAlign='right'; g.fillText('STRESS →',x0+w,y0+36);
    
    g.strokeStyle='#45f0a0'; g.lineWidth=5; g.shadowColor='#45f0a0'; g.shadowBlur=14; g.beginPath(); for(let i=0;i<=100;i++){ const X=x0+i/100*w, Y=y0-P(i)*h; i?g.lineTo(X,Y):g.moveTo(X,Y);} g.stroke(); g.shadowBlur=0;
    const X=x0+v/100*w, Y=y0-P(v)*h, jit=v>70?Math.sin(t/40)*4*(v-70)/30:0; g.fillStyle=v<55?'#45f0a0':'#ff5d6c'; g.beginPath(); g.arc(X+jit,Y,16,0,7); g.fill(); g.strokeStyle='#fff'; g.lineWidth=3; g.stroke();
    $(el,'#st').innerHTML=msg(v); }); }
});

/* 20 ---------- NORMAL / ABNORMAL ---------- */
S.push({ id:'react', title:'Normal and Abnormal Reactions to Stress', part:'Emotional reactions', el:'K2a', src:`${AIH}, Ch. 2, p. 2-15 (quoted)`,
html:()=>`<h2 class="t sm in">Normal stress reactions are fast and accurate; abnormal ones need evaluation</h2>
<div class="row" style="gap:26px;flex:none">
 <div class="card in d1" style="flex:.6;border-color:#45f0a066"><h3 class="g">Normal</h3><p style="font-size:25px">Respond “rapidly and exactly, within the limits of their experience and training.” Many responses are automatic: train for emergencies before they happen.</p></div>
 <div class="card in d2 grow" style="border-color:#ff5d6c66"><h3 class="r">Abnormal: warning signs</h3><div>${['Extreme over-cooperation','Painstaking self-control','Inappropriate laughter or singing','Very rapid changes in emotion','Marked changes in mood on different lessons','Severe anger toward the instructor, service personnel, and others'].map(x=>`<span class="tg">${x}</span>`).join('')}</div></div>
</div>
<p class="lead in d4" style="font-size:26px;margin-top:22px">Abnormal: response “completely absent or at least inadequate,” random or illogical, or more than the situation calls for. None is an absolute indication, but any of them under stress is “reason for careful instructor evaluation.” Instructors are normally the only ones who see learners under pressure.</p>`});

/* 20b ---------- STRESS AND ADM ---------- */
S.push({ id:'stradm', title:'Stress and Decision-Making', part:'Emotional reactions', el:'K2a · R1', src:'AIH FAA-H-8083-9B, Ch. 1, p. 1-23 (quoted) · PHAK FAA-H-8083-25C, p. 2-21 (quoted), p. 17-12 (stressors, chronic stress)',
html:()=>`<h2 class="t sm in">Stress can impair decisions in flight, so stress management is an ADM tool</h2>
<div class="card in d1 hot" style="margin-bottom:22px;padding:16px 26px"><p style="font-size:28px;color:#fff">“The ability to make effective decisions during flight can be impaired by stress.” Stressors “can increase a pilot’s risk of error in the flight deck.”</p></div>
<div class="grid3" style="gap:22px">
 ${card('Stressors','Physical (noise or vibration), physiological (fatigue), and psychological (difficult work or personal situations).',2,'','a')}
 ${card('The key','“The key to stress management is to stop, think, and analyze before jumping to a conclusion.” Manage time to avoid schedule pressure.',3,'','g')}
 ${card('Chronic stress','Pilots at this level “are not safe and should not exercise their airman privileges”; suspected chronic stress: consult a physician.',4,'','r')}
</div>`});

/* 22 ---------- IMPATIENCE ---------- */
S.push({ id:'imp', title:'Impatience', part:'Emotional reactions', el:'K2b', src:`${AIH}, Ch. 2, p. 2-12 (quoted and paraphrased)`,
html:()=>{ const s=nd(320,70,560,118,'Early solo or cross-country','seeks only the ultimate objective','weight')+ar('M320 131V205','weight')+nd(320,268,560,118,'Impatience','fails to see the need for the basics','rd')+ar('M320 329V403','thrust')+nd(320,466,560,118,'One step at a time','clearly stated goals for each step','thrust');
  return `<h2 class="t sm in">Impatience comes from not seeing the value of each step</h2>
<div class="row" style="gap:34px">
 <div class="col grow" style="gap:22px">
  <div class="card in d1 hot"><p style="font-size:28px;color:#fff">“Impatience is a greater deterrent to learning pilot skills than is generally recognized.”</p></div>
  ${pts(['Correct it: present preliminary training <b>one step at a time</b>, with clearly stated goals for each step','Can come from pacing a <b>fast, motivated learner</b> like a slow one','Goal attained? <b>Advance promptly</b>: “Disinterest grows rapidly” with unnecessary repetition and drill'],'xs')}
 </div>
 <div class="fig in d3" style="flex:.75"><svg class="ce" viewBox="0 0 640 540" role="img" aria-label="Seeing only the end goal leads to impatience; showing progress step by step answers it">${s}</svg></div>
</div>`; }});

/* 22b ---------- WORRY OR LACK OF INTEREST ---------- */
S.push({ id:'worry', title:'Worry or Lack of Interest', part:'Emotional reactions', el:'K2c', src:`${AIH}, Ch. 2, p. 2-13 (quoted and paraphrased)`,
html:()=>`<h2 class="t sm in">A worried learner is not ready to learn: divert attention, and prevent it</h2>
<div class="card in d1 hot" style="margin-bottom:24px"><p style="font-size:29px;color:#fff">“Learners who are worried or emotionally upset are not ready to learn and derive little benefit from instruction.”</p></div>
<div class="grid3" style="gap:22px">
 ${card('Outside worries','Training and outside life “cannot be separated.” Key instruction to the learner’s interests, and divert attention from worries to the task at hand.',2,'','c')}
 ${card('Prevent it','“The most effective cure is prevention”: learners understand each step’s objectives and know, after each lesson, how well they progressed and what deficiencies are apparent.',3,'','g')}
 ${card('Causes from training','Worries from the course itself are often due to inadequacies of the course or of the instructor; upsets are rare when nothing is withheld or neglected.',4,'','a')}
</div>`});

/* 23 ---------- PHYSICAL ---------- */
S.push({ id:'phys', title:'Physical Discomfort, Illness, Fatigue, and Dehydration', part:'Emotional reactions', el:'K2d', src:`${AIH}, Ch. 2, pp. 2-13 to 2-14; Ch. 1, pp. 1-7 to 1-8 (IMSAFE, Figure 1-3)`,
html:()=>`<h2 class="t sm in">Discomfort, illness, fatigue and dehydration all slow the rate of learning</h2>
<div class="row" style="gap:26px">
 <div class="col grow" style="justify-content:center">${pts(['<b>Discomfort</b> (temperature extremes, poor ventilation, lighting, noise) and <b>illness</b> slow the rate of learning','<b>Airsickness</b>: terminate the flight as soon as incipient sickness is experienced','<b>Fatigue</b> is the primary consideration for the length and frequency of flight lessons','<b>Acute</b> fatigue: inattention, distractibility, errors in timing, neglect of secondary tasks, loss of accuracy, irritability','<b>Chronic</b> fatigue: rest alone may not resolve it','<b>Dehydration</b>: first effect is fatigue; carry ample water, use it at frequent intervals on long flights'],'xs')}</div>
 <div class="col in d4" style="flex:.55;gap:12px"><div class="dim mono" style="font-size:20px">IMSAFE · AIH FIGURE 1-3</div>
  ${[['I','Illness'],['M','Medication'],['S','Stress'],['A','Alcohol'],['F','Fatigue'],['E','Emotion']].map(([l,w])=>`<div class="card" style="padding:10px 18px;display:flex;gap:16px;align-items:center"><span class="ch" style="font-size:26px;padding:2px 12px">${l}</span><span style="font-size:27px;font-weight:700">${w}</span></div>`).join('')}</div>
</div>`});

/* 24 ---------- APATHY ---------- */
S.push({ id:'apathy', title:'Apathy Due to Inadequate Instruction', part:'Emotional reactions', el:'K2e', src:`${AIH}, Ch. 2, pp. 2-14 to 2-15 (quoted and paraphrased; Figure 2-7 caption); Ch. 4, p. 4-10`,
html:()=>`<h2 class="t sm in">Disorganized or insincere instruction turns learners off fast</h2>
<div class="row">
 <div class="col grow">
  <div class="card in d1 hot"><p style="font-size:28px;color:#fff">“Nothing destroys a learner’s interest as quickly as a poorly organized period of instruction.”</p></div>
  ${pts(['Apathy follows instruction that is poorly prepared, <b>deficient, contradictory, or insincere</b>','Teach for the level of the learner: not overly complicated, too elementary, or too general','<b>Talking down</b> to the learner is one of the fastest ways to lose confidence and attention'],'xs')}
 </div>
 <div class="col in d3" style="flex:.8;gap:16px">
  ${card('Also from the instructor','Distracting mannerisms, personal untidiness, or the appearance of irritation with the learner. Once learner confidence is lost, it is difficult to regain.',3,'','a')}
  ${card('Always have a plan','Poor preparation leads to spotty coverage, misplaced emphasis, unnecessary repetition, and a lack of learner confidence (Figure 2-7).',4,'','c')}
  ${card('A question you can’t answer','Research the answer and get back to the learner (AIH 4-10).',5,'hot','g')}
 </div>
</div>`});

/* 25 ---------- ADULT LEARNER ---------- */
S.push({ id:'adult', title:'Teaching the Adult Learner', part:'Adult learner', el:'K3', src:`${AIH}, Ch. 2, pp. 2-17 to 2-18 (Knowles’ adult learner characteristics and instructor actions, paraphrased; quote p. 2-17)`,
html:()=>`<h2 class="t sm in">Adults learn for a use: “Learning is a means to an end, not an end in itself”</h2>
<div class="row" style="gap:26px">
 <div class="card in d1 grow"><h3 class="c">Adults as learners (Dr. Malcolm Knowles)</h3>${pts(['Learn because they have a <b>use</b> for the knowledge or skill','Ready to learn when they assume <b>new roles</b> (marriage, divorce, a new job)','<b>Autonomous and self-directed</b>; need independence and control','Draw on a reservoir of <b>life experience</b> and knowledge','<b>Goal-</b> and <b>relevancy-oriented</b>, practical; want to apply it immediately','Need to be shown <b>respect</b>; self-esteem is a strong secondary motivator'],'xs')}</div>
 <div class="card in d2 grow"><h3 class="g">What the instructor does</h3>${pts(['Provide an <b>organized syllabus</b> with clearly defined objectives','Help integrate new ideas with what they <b>already know</b>','Clarify and articulate <b>all learner expectations early</b>','Recognize the learner’s need to <b>control pace</b> and start/stop time','Give frequent <b>scenario-based training</b>; self-direction is not isolation','No “spoon-feeding”; a <b>cooperative climate</b> and mutual planning'],'xs')}</div>
</div>`});

/* 26 ---------- PART 3 ---------- */
S.push(divider('d3',3,'Effective communication','Basic elements · Barriers · Role playing · Instructional communication · Listening · Questioning · Instructional enhancement'));

/* 27 ---------- BASIC ELEMENTS: the SSR loop, COIL as noise on the channel ---------- */
S.push({ id:'elem', title:'Basic Elements of Communication', part:'Communication', el:'K4a · K4b', src:`${AIH}, Ch. 4, pp. 4-2 to 4-6 (quoted, p. 4-2). COIL drawn as noise on the channel: a memory aid.`,
html:()=>{ const zz=x=>`<polyline points="${x-10},150 ${x+8},172 ${x-8},192 ${x+10},214 ${x-6},242" fill="none" stroke="#ff5d6c" stroke-width="3"/>`;
  let s=`<path id="ssrch" d="M412 196H1288" fill="none"/>`+ar('M412 196H666','thrust')+ar('M1034 196H1286','thrust')
   +nd(230,196,360,150,'SOURCE','instructor','thrust')+nd(850,196,360,150,'SYMBOLS','words, visuals, touch','weight')+nd(1470,196,360,150,'RECEIVER','learner','lift')
   +zz(490)+zz(590)+zz(1110)+zz(1210)+lb(490,118,50,'C','rd')+lb(590,118,50,'O','rd')+lb(1110,118,50,'I','rd')+lb(1210,118,50,'L','rd')
   +`<circle r="9" fill="#45f0a0"><animateMotion dur="3.2s" repeatCount="indefinite"><mpath href="#ssrch"/></animateMotion></circle>`
   +ar('M1470 274C1470 470 230 470 230 278','lift dash')+lb(850,425,460,'FEEDBACK: THE LEARNER EXPLAINS IT BACK','lift')
   +`<text class="note" x="850" y="70" text-anchor="middle" style="fill:#ff8a96">NOISE ON THE CHANNEL: confusion · overuse of abstractions · interference · lack of common experience</text>`;
  return `<div style="display:flex;align-items:baseline;gap:24px"><h2 class="t sm in">Communication works when the idea received matches the idea sent</h2>${memo('SSR')}</div>
<p class="in d1" style="font-size:25px;color:#d3dce7;margin:0 0 8px">Effectiveness “is measured by the similarity between the idea transmitted and the idea received.”</p>
<div class="in d2"><svg class="ce" viewBox="0 0 1700 470" role="img" aria-label="Source to symbols to receiver, with the four COIL barriers as noise on the channel and feedback returning to the source">${s}</svg></div>`; }});

/* 28 ---------- SOURCE, SYMBOLS, RECEIVER ---------- */
S.push({ id:'ssr', title:'Source, Symbols, Receiver, and Feedback', part:'Communication', el:'K4a · S3', src:`${AIH}, Ch. 4, pp. 4-2 to 4-4`,
html:()=>`<h2 class="t sm in">Each element can make or break the message</h2>
<div class="grid3" style="flex:1;gap:22px">
 <div class="card in d1"><h3 class="g">Source</h3>${pts(['<b>Language</b> this listener knows','<b>Self-revelation</b>: confident, it matters','<b>Content</b>: accurate, current'],'xs')}</div>
 <div class="card in d2"><h3 class="a">Symbols</h3>${pts(['<b>Visual, auditory, kinesthetic</b>: use several','Trim: let them <b>feel</b> the pressure change'],'xs')}</div>
 <div class="card in d3"><h3 class="c">Receiver</h3>${pts(['Decides success','<b>Abilities, attitudes, experiences</b> differ'],'xs')}</div>
</div>
<div class="card in d4" style="margin-top:20px"><h3 class="v" style="font-size:26px">Feedback, both ways</h3><p>Ask the learner to explain new information back. Praise builds self-confidence; give negative feedback only in private, as a nonjudgmental description of actual performance.</p></div>`});

/* 29 ---------- BARRIERS (interactive) ---------- */
const BAR=[
 ['C · Confusion between symbol and object','A word is confused with what it is meant to represent. The AIH example: “mechanic” may call up a person laboring over an automobile, not the training and skill of an aviation maintenance technician.','#ffb547'],
 ['O · Overuse of abstractions','Abstract words are general, not specific: “aircraft” may mean an airplane, a helicopter or an airship. Link them to specific experiences, or use concrete terms.','#b892ff'],
 ['I · Interference (external factors)','Physiological (hearing loss, illness), environmental (noise, vibration) and psychological (fear, mistrust) factors outside the instructor’s control. The message can be “disrupted, truncated, or added to.”','#5ccbf2'],
 ['L · Lack of common experience','“Probably the greatest single barrier.” Words are only stimuli: they mean what the learner’s experience lets them mean. To a new learner, “time the magnetos” may suggest a stopwatch.','#ff5d6c']];
S.push({ id:'barr', title:'Barriers to Effective Communication', part:'Communication', el:'K4b · R2', fx:'tune', src:`${AIH}, Ch. 4, pp. 4-4 to 4-6 (headings: External Factors, Interference); Glossary (Interference)`,
html:()=>`<div style="display:flex;align-items:baseline;gap:24px"><h2 class="t sm in">Four barriers, COIL, change the idea before it arrives</h2>${memo('COIL')}</div>
<div class="row" style="gap:30px">
 <div class="col" style="flex:.9;gap:12px"><p class="in d1" style="font-size:25px;margin:0;color:#d3dce7">Switch each barrier on and watch the received signal.</p>
  <div class="col in d2" id="bb" style="gap:10px">${BAR.map((b,i)=>`<button class="btn" data-i="${i}" style="text-align:left;font-size:24px;border-left:8px solid ${b[2]}">${b[0]}</button>`).join('')}</div></div>
 <div class="col" style="flex:1.1;gap:14px"><div class="mono dim in d2" style="font-size:19px;display:flex;justify-content:space-between"><span>SENT</span><span id="bq">RECEIVED: 100%</span></div>
  <div class="fig in d2" style="min-height:330px"><canvas id="bw"></canvas></div>
  <div class="card in d3" style="min-height:190px"><h3 id="bh" class="g">All clear</h3><p id="bd">With no barriers active, the idea received matches the idea sent.</p></div></div>
</div>`,
init(el,k){ const on=new Set(), c=$(el,'#bw'), g=c.getContext('2d'), W=c.width=1000, H=c.height=330; let last=-1;
  $$(el,'#bb button').forEach(b=>k.on(b,'click',()=>{ const i=+b.dataset.i; on.has(i)?on.delete(i):on.add(i); b.classList.toggle('on',on.has(i)); last=on.has(i)?i:-1;
    if(last>=0){ $(el,'#bh').textContent=BAR[i][0]; $(el,'#bh').style.color=BAR[i][2]; $(el,'#bd').textContent=BAR[i][1]; } else if(!on.size){ $(el,'#bh').textContent='All clear'; $(el,'#bh').style.color='#45f0a0'; $(el,'#bd').textContent='With no barriers active, the idea received matches the idea sent.'; }
    $(el,'#bq').textContent='RECEIVED: '+Math.round(100*Math.pow(.72,on.size))+'%'; }));
  k.raf(t=>{ const T=t/1000; g.clearRect(0,0,W,H); const sig=x=>Math.sin(x/W*Math.PI*6+T*2)*60+Math.sin(x/W*Math.PI*14+T*3)*16;
    g.strokeStyle='#45f0a0'; g.globalAlpha=.35; g.lineWidth=3; g.beginPath(); for(let x=0;x<=W;x+=4){ const y=95+sig(x); x?g.lineTo(x,y):g.moveTo(x,y);} g.stroke(); g.globalAlpha=1;
    g.strokeStyle=on.size?'#ffb547':'#45f0a0'; g.lineWidth=4; g.shadowColor=g.strokeStyle; g.shadowBlur=12; g.beginPath();
    for(let x=0;x<=W;x+=4){ let y=sig(x); if(on.has(3)) y*=.35+.65*Math.abs(Math.sin(x/90)); if(on.has(0)) y=Math.round(y/40)*40; if(on.has(1)) y=y*.25+Math.sin(x/W*Math.PI*2+T)*40; if(on.has(2)){ y+=(Math.random()-.5)*46; if(((x+T*300)%260)<70) y=0; } y+=240; x?g.lineTo(x,y):g.moveTo(x,y);} g.stroke(); g.shadowBlur=0;
    g.fillStyle='#8ea3ba'; g.font='600 18px "JetBrains Mono"'; g.fillText('IDEA TRANSMITTED',10,22); g.fillText('IDEA RECEIVED',10,322); }); }
});

/* 30 ---------- BARRIER EXAMPLES: the AIH's own cases ---------- */
S.push({ id:'barrex', title:'Barriers to Communication: The AIH Examples', part:'Communication', el:'K4b · S3', src:`${AIH}, Ch. 4, pp. 4-4 to 4-6 (all four examples and fixes are the AIH’s)`,
html:()=>{ const R=[['L','“Time the magnetos”','A stopwatch or clock?','Spend time on the terminology'],['C','“Mechanic”','An automobile worker','Choose words that say what you intend'],['O','“Take appropriate measures”','No specific action','“Conduct a go-around”'],['I','Light-aircraft noise','Message lost; hearing damaged','Headsets and intercom, or earplugs']];
  const top=46, rh=104, gp=24; let s=`<text class="note hd" x="430" y="20" text-anchor="middle" style="fill:#ffb547">THE INSTRUCTOR SAYS</text><text class="note hd" x="960" y="20" text-anchor="middle" style="fill:#ff5d6c">WHAT MAY ARRIVE</text><text class="note hd" x="1475" y="20" text-anchor="middle" style="fill:#45f0a0">THE AIH FIX</text>`;
  R.forEach(([l,a,b,c],i)=>{ const y=top+i*(rh+gp)+rh/2; s+=lb(70,y,64,l,'rd')+nd(430,y,420,rh,a,'','weight')+ar(`M642 ${y}H741`,'rd')+nd(960,y,430,rh,b,'','rd')+ar(`M1177 ${y}H1246`,'thrust')+nd(1475,y,450,rh,c,'','thrust'); });
  return `<h2 class="t sm in">Each barrier changes the meaning that arrives; each has a fix</h2>
<div class="in d1"><svg class="ce" viewBox="0 0 1700 ${top+4*rh+3*gp+6}" role="img" aria-label="Four AIH examples: what the instructor says, what may arrive, and the fix">${s}</svg></div>`; }});

/* 30b ---------- EXTERNAL FACTORS AND INTERFERENCE (Figure 4-3) ---------- */
S.push({ id:'ext', title:'External Factors and Interference', part:'Communication', el:'K4b · R2', src:`${AIH}, Ch. 4, pp. 4-4 to 4-6 (quoted and paraphrased); Figure 4-3 (p. 4-4)`,
html:()=>`<h2 class="t sm in">External factors are outside your control: consider them and mitigate them where possible</h2>
<div class="row" style="gap:34px">
 <div class="grid2" style="flex:1.15;gap:14px;align-content:start">
  ${card('Physiological','Hearing loss, injury, illness: adapt, e.g. put off a lesson until the learner is over an illness. Multitasking reduces comprehension and recall.',1,'','c')}
  ${card('Environmental','Light-aircraft noise impairs communication and can damage hearing: headphones and an intercom, or earplugs.',2,'','a')}
  ${card('Psychological','If either is not committed, communication is impaired. Fear or mistrust “severely inhibits the flow of information.”',3,'','r')}
  ${card('Interference','The message is “disrupted, truncated, or added to.” Confirm it by observing its effect; more feedback reduces the harm.',4,'hot','g')}
 </div>
 <figure class="in d2" style="margin:0;flex:.85;display:flex;flex-direction:column;gap:10px;justify-content:flex-start"><img src="img/aih-fig4-3-barriers.webp" alt="AIH Figure 4-3: hurdles on a running track labeled 1 Interference, 2 Overuse of abstractions, 3 Confusion between the symbol and the symbolized object, 4 Lack of common experience" style="width:100%;border-radius:12px"><figcaption style="font-size:19px;color:#a9bed6"><b class="w">Figure 4-3.</b> Misunderstandings stem primarily from four barriers to effective communication. AIH p. 4-4. <span class="dim">The text calls the fourth barrier “external factors”; the figure and the glossary call it interference.</span></figcaption></figure>
</div>`});

/* 31 ---------- DEVELOPING SKILLS: ROLE PLAY ---------- */
S.push({ id:'dev', title:'Developing Communication Skills: Role Playing and Instructional Communication', part:'Communication', el:'K4c', src:`${AIH}, Ch. 4, pp. 4-6 to 4-7 (quoted and paraphrased)`,
html:()=>`<h2 class="t sm in">Communication is a skill you build: role-play it and teach the why</h2>
<div class="row" style="gap:26px">
 <div class="card in d1 grow"><h3 class="g">Role playing</h3>${pts(['Communication skills “need to be developed; they do not occur automatically”','A flight instructor plays the learner, <b>duplicates known learner responses</b>, then critiques the applicant','A non-threatening setting helps a new instructor find a comfortable style','More SBT means role playing matters more'],'xs')}</div>
 <div class="card in d2 grow"><h3 class="a">Instructional communication</h3>${pts(['Teach what you <b>know very well</b>: you perform better with confidence','Use your own experiences as examples, with <b>restraint</b>: no “there I was” war stories','Judge results by the <b>actual performance</b>; was it retained, or a one-time event?','The learner should know <b>how and why</b>, e.g. the reasons for different airspeeds'],'xs')}</div>
</div>`});

/* 32 ---------- LISTENING AND QUESTIONING ---------- */
const QT=[['“Did you understand the crosswind correction?”','Closed','Can be answered yes or no; evaluates understanding only at the rote level and tends to lead the learner toward the desired answer.'],['“How would you correct for a left crosswind on final?”','Open, focused','Concentrates on one area and invites a full answer from the learner’s own knowledge.'],['“Why do we fly a different airspeed on final than on downwind?”','Open','Open-ended “why” and “how” questions encourage full, meaningful answers from the learner’s own knowledge.'],['“So you’re saying you lost the runway when you looked at the GPS?”','Paraphrasing','Shows what the learner’s statement meant to the instructor, so the learner can correct or expand it.']];
S.push({ id:'listen', title:'Listening and Questioning', part:'Communication', el:'K4c · S3', src:`${AIH}, Ch. 4, pp. 4-8 to 4-10 (quoted and paraphrased). Example questions: the instructor’s, classified per the AIH`,
html:()=>`<h2 class="t sm in">Listen with comprehension, then ask questions that make them explain</h2>
<div class="row" style="gap:28px">
 <div class="col" style="flex:.7;justify-content:center">${pts(['Listening is “<b>hearing with comprehension</b>”','Ask <b>focused, open-ended</b> questions; avoid closed-ended ones','One idea per question, adapted to the learner’s ability, experience and stage of training','Confirm shared understanding: <b>paraphrasing</b> and <b>perception checking</b>'],'xs')}</div>
 <div class="col in d3" style="flex:1;gap:12px"><div class="dim mono" style="font-size:20px">EXAMPLE QUESTIONS, CLASSIFIED PER THE AIH</div>
  ${QT.map((q,i)=>`<div class="card" style="text-align:left;font-size:25px;font-weight:600;display:flex;flex-direction:column;gap:6px;align-items:flex-start;padding:12px 20px"><span class="q" style="color:#fff">${q[0]}</span><span style="font-family:Barlow;font-size:22px;color:#d3dce7;font-weight:500"><b style="color:${q[1]==='Closed'?'#ffb547':'#45f0a0'}">${q[1]}</b> · ${q[2]}</span></div>`).join('')}</div>
</div>`,
});

/* 32b ---------- LISTENING TOOLS (Figures 4-5, 4-6) ---------- */
S.push({ id:'listenfig', title:'Listening: Instructor Tools and Learner Steps', part:'Communication', el:'K4c · S3', src:`${AIH}, Ch. 4, pp. 4-8 to 4-9; Figures 4-5 and 4-6`,
html:()=>`<h2 class="t sm in">Good listening is a skill both the instructor and the learner can build</h2>
<div class="row" style="gap:30px">
 <figure class="in d1" style="margin:0;flex:1.05;display:flex;flex-direction:column;gap:8px;min-height:0"><div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center"><img src="img/aih-fig4-5-listening.webp" alt="AIH Figure 4-5: an instructor’s tool box of keys: do not interrupt, do not judge, think before answering, be close enough to hear, watch nonverbal behavior, beware of biases, look for underlying feelings, concentrate, avoid rehearsing answers while listening, do not insist on the last word" style="max-width:100%;max-height:100%;border-radius:12px;object-fit:contain"></div><figcaption style="font-size:18px;color:#a9bed6"><b class="w">Figure 4-5.</b> Instructors can use a number of tools to become better at listening. AIH p. 4-8</figcaption></figure>
 <figure class="in d2" style="margin:0;flex:.55;display:flex;flex-direction:column;gap:8px;min-height:0"><div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center"><img src="img/aih-fig4-6-listening.webp" alt="AIH Figure 4-6: steps from hearing to listening: ready to listen, listen to understand not refute, responsible for listening, take notes, be emotionally calm, listen for main ideas, guard against daydreaming" style="max-width:100%;max-height:100%;border-radius:12px;object-fit:contain"></div><figcaption style="font-size:18px;color:#a9bed6"><b class="w">Figure 4-6.</b> Steps to effective listening. AIH p. 4-9</figcaption></figure>
 <div class="col in d3" style="flex:.8;gap:14px;justify-content:center">
  ${card('Emotions interfere','A learner terrified of spins may not be able to listen to a spin lesson: allay the anxiety first.',3,'','a')}
  ${card('Teach learners to listen','Listen for main ideas, guard against daydreaming (repeat, paraphrase, summarize), and take notes in their own shorthand.',4,'','g')}
 </div>
</div>`});

/* 33 ---------- INSTRUCTIONAL ENHANCEMENT ---------- */
S.push({ id:'enh', title:'Instructional Enhancement', part:'Communication', el:'K4c', src:`${AIH}, Ch. 4, p. 4-10; Ch. 2, p. 2-16 (technology can outpace instructor knowledge)`,
html:()=>`<h2 class="t sm in">The more you know, the more clearly you teach</h2>
<div class="row">
 <div class="col grow">${pts(['“An instructor <b>never stops learning</b>”','More knowledge: better at conveying it, more <b>confidence</b> and depth','Technology can outpace instructor knowledge: <b>stay trained</b>','Can’t answer? <b>Research it and get back</b> to the learner; better still, be prepared','Present what is relevant to the <b>level of the learner</b>'],'sm')}</div>
 <div class="fig in d3" style="flex:.8"><canvas id="ic"></canvas></div>
</div>`,
init(el,k){ const c=$(el,'#ic'), g=c.getContext('2d'); c.width=700; c.height=600;
  k.raf(t=>{ const T=t/1000; g.clearRect(0,0,700,600); for(let r=0;r<6;r++){ const rr=((T*60+r*90)%540); g.strokeStyle=`rgba(69,240,160,${Math.max(0,1-rr/540)*.8})`; g.lineWidth=3; g.beginPath(); g.arc(350,300,rr,0,7); g.stroke(); }
    g.fillStyle='#0f1826'; g.strokeStyle='#45f0a0'; g.lineWidth=4; g.beginPath(); g.arc(350,300,90,0,7); g.fill(); g.stroke(); g.fillStyle='#45f0a0'; g.font='700 21px "Chakra Petch"'; g.textAlign='center'; g.fillText('KNOW MORE',350,294); g.fillText('TEACH CLEARER',350,322); }); }
});

/* 33b ---------- LOFI (memory aid) ---------- */
const LOFI=[['L','Listen to understand','Actually hear what the student is saying instead of waiting for your turn to correct them. Their question often shows exactly where the gap is. Listening is “hearing with comprehension” (AIH 4-8).','#45f0a0'],['O','Open-ended questions','“Why” and “how” questions make the student explain their reasoning. Not “Do you understand stalls?” but “Walk me through what happens to the angle of attack as you approach a stall.”','#5ccbf2'],['F','Feedback and paraphrasing','Repeat back what you heard (“So what you’re telling me is…”) to confirm you are on the same page before moving on.','#ffb547'],['I','Instructional depth','The deeper you know a subject, the easier it is to explain it simply and adjust your vocabulary, instead of hiding behind jargon.','#b892ff']];
S.push({ id:'lofi', title:'LOFI: A Communication Memory Aid', part:'Communication', el:'K4c · S3', src:`Memory aid (the instructor’s, not FAA wording), built on ${AIH}, Ch. 4, pp. 4-8 to 4-10 (listening, questioning, instructional enhancement)`,
html:()=>`<div style="display:flex;align-items:baseline;gap:24px"><h2 class="t sm in">LOFI: listen, ask, feed back, know it deeply</h2><span class="memo">MEMORY AID · NOT AIH WORDING</span></div>
<div class="row" style="gap:28px">
 <div class="col" style="flex:.55;gap:14px">${LOFI.map((l,i)=>`<button class="btn lf" data-i="${i}" style="display:flex;align-items:center;gap:20px;text-align:left;border-left:8px solid ${l[3]};min-height:96px"><span style="font-family:'Chakra Petch';font-size:54px;font-weight:700;color:${l[3]};width:52px">${l[0]}</span><span style="font-size:28px">${l[1]}</span></button>`).join('')}</div>
 <div class="card in d2 hot" style="flex:1;display:flex;flex-direction:column;gap:16px;padding:34px 40px"><h3 id="lh" style="font-size:40px"></h3><p id="ld" style="font-size:30px;line-height:1.4;color:#e6edf5"></p></div>
</div>`,
init(el,k){ const sel=i=>{ const l=LOFI[i]; $(el,'#lh').textContent=l[0]+' · '+l[1]; $(el,'#lh').style.color=l[3]; $(el,'#ld').textContent=l[2]; $$(el,'button.lf').forEach((b,j)=>{ b.classList.toggle('on',j===i); b.firstElementChild.style.color=j===i?'#04110b':LOFI[j][3]; }); };
  $$(el,'button.lf').forEach(b=>k.on(b,'click',()=>sel(+b.dataset.i))); sel(0); }
});

/* 34 ---------- PART 4 ---------- */
S.push(divider('d4',4,'Risk management','Recognizing and accommodating human behavior · Barriers to communication · Serious abnormal emotional behavior'));

/* 35 ---------- R1 ---------- */
S.push({ id:'r1', title:'R1: Recognizing and Accommodating Human Behavior', part:'Risk management', el:'R1', src:`${AIH}, Ch. 1, p. 1-3 (identify, assess, mitigate); Ch. 1, pp. 1-7 to 1-8 (IMSAFE); Ch. 2, pp. 2-5 to 2-16; Ch. 8, p. 8-2 (practical psychologist, quoted). CFII PTS FAA-S-8081-9E, Area I, Task B, item 1d, p. 23. Table: the instructor’s summary of those pages`,
html:()=>`<h2 class="t sm in">R1: identify the behavior, assess it, then mitigate it</h2>
<div class="card in d2" style="flex:none;padding:14px 26px"><table style="width:100%;border-collapse:collapse;font-size:26px;line-height:1.25">
 <thead><tr style="text-align:left;color:#45f0a0;font-family:'JetBrains Mono';font-size:20px"><th style="padding:12px 10px">IDENTIFY</th><th>ASSESS: what you see</th><th>MITIGATE</th></tr></thead>
 <tbody>${[['Unmet need','Little motivation or attention; hungry or tired','Pre-assessment before the lesson (law of readiness)'],['Anxiety','Hesitates, freezes, or acts without rational thought','Treat fears as normal; explain before you introduce'],['Defense mechanism','Excuses, blame, denial; excessive reliance after a crisis','Discuss it; restore motivation and self-confidence; counselor if severe'],['Fatigue, illness, airsickness','Inattention, timing errors, irritability','A break; end the flight at incipient airsickness'],['Abnormal stress reaction','Inappropriate laughter, severe anger, mood swings','Careful evaluation; S2a steps if a serious abnormality is suspected']].map((r,i)=>`<tr style="border-top:1px solid #213149"><td style="padding:13px 10px;font-weight:700;color:#fff">${r[0]}</td><td style="color:#c6d1dd">${r[1]}</td><td style="color:#d9f7e9">${r[2]}</td></tr>`).join('')}</tbody></table></div>
<div class="card in d3 hot" style="flex:none;margin-top:20px;padding:14px 26px"><p style="font-size:23px;line-height:1.36"><span class="el" style="font-size:18px;padding:3px 10px">CFII PTS I.B.1d</span> <b class="w">“the flight instructor as a practical psychologist.”</b> AIH: “In some ways, an aviation instructor serves as a practical psychologist.” An instructor can meet this responsibility “by becoming familiar and conversant in the fundamentals of instructing and through a careful analysis of and continuing interest in learners.”</p></div>`});

/* 36 ---------- R2 ---------- */
S.push({ id:'r2', title:'R2: Barriers to Communication', part:'Risk management', el:'R2', src:`${AIH}, Ch. 1, p. 1-3; Ch. 4, pp. 4-3 to 4-6 (quoted and paraphrased)`,
html:()=>`<h2 class="t sm in">R2: if the message doesn’t arrive as sent, learning is inhibited</h2>
<div class="row" style="gap:24px">
 <div class="card in d1 grow"><h3 class="r">Risk</h3>${pts(['Barriers “can inhibit learning”: the idea received is not the idea sent','Both sides may believe an intact message arrived, but “the assumption may be inaccurate”','Fear or mistrust “severely inhibits the flow of information”'],'xs')}</div>
 <div class="card in d2 grow hot"><h3 class="g">Mitigations</h3>${pts(['Speak the learner’s language; spend time on <b>necessary terminology</b>','Use <b>concrete, specific</b> terms: “conduct a go-around”','Mitigate external factors: <b>headsets and intercom</b>, postpone if ill','Ask the learner to <b>explain it back</b>; confirm by observing the effect'],'xs')}</div>
</div>`});

/* 21 ---------- SERIOUSLY ABNORMAL ---------- */
S.push({ id:'abn', title:'Serious Abnormal Emotional Behavior', part:'Risk management', el:'S2a', src:`${AIH}, Ch. 2, pp. 2-15 to 2-16 (quoted and paraphrased)`,
html:()=>`<h2 class="t sm in">Serious abnormal behavior: stop, get an unbiased evaluation, withhold endorsements</h2>
<p class="lead in d1" style="font-size:25px;margin:0">Instructors are normally the only ones who observe learners under pressure, so they may be able to detect potential psychological problems.</p>
<div class="fig in d1" style="flex:1"><svg viewBox="0 0 1700 560" id="af">
 ${[['Believe the learner may have a serious psychological abnormality','#ffb547',40],['Refrain from instructing that learner','#ff5d6c',380],['Another instructor, not acquainted with the learner, flies an evaluation flight','#5ccbf2',720],['The two instructors confer: is further action justified?','#5ccbf2',1060],['Still believed serious? Withhold solo endorsement and practical test recommendation','#ff5d6c',1400]].map(([t,c,x],i)=>`<g class="st" opacity=".15"><rect x="${x}" y="150" width="280" height="250" rx="18" fill="#0f1826" stroke="${c}" stroke-width="3"/><text x="${x+140}" y="120" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="${c}">STEP ${i+1}</text><foreignObject x="${x+16}" y="166" width="248" height="220"><div style="font:600 25px/1.3 Barlow;color:#e6edf5">${t}</div></foreignObject>${i<4?`<path d="M${x+284} 275h50" stroke="#8ea3ba" stroke-width="4" marker-end="url(#ah)"/>`:''}</g>`).join('')}
 <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8ea3ba"/></marker></defs>
 <text x="850" y="500" text-anchor="middle" font-family="Barlow" font-weight="600" font-size="28" fill="#c6d1dd">The instructor has a personal responsibility to make sure such a person does not continue flight training or become certificated.</text>
</svg></div>`,
init(el,k){ const g=$$(el,'#af g.st'); g.forEach((x,i)=>k.after(250+i*450,()=>x.setAttribute('opacity','1'))); }
});

/* slide order follows the ACS element order (K1a…K4c, then R1, R2, S2a) */
{ const ORDER=["title", "lp1", "lp2", "acs", "acs2", "d1", "def", "rel", "mot", "motkeep", "maslow", "maslowfig", "mblock", "ready", "dmwhat", "dm1", "dm2", "dmact", "d2", "anx", "stress", "stradm", "react", "imp", "worry", "phys", "apathy", "adult", "d3", "elem", "ssr", "barr", "barrex", "ext", "dev", "listen", "listenfig", "enh", "lofi", "d4", "r1", "r2", "abn"]; const by=Object.fromEntries(S.map(x=>[x.id,x])); const miss=S.filter(x=>!ORDER.includes(x.id)).map(x=>x.id); if(miss.length) console.warn('not ordered',miss); S.splice(0,S.length,...ORDER.map(id=>by[id])); }
DECK.start();
}

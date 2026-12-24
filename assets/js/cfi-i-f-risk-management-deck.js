{
/* ================= Risk Management and Accident Prevention · CFI Area I Task F ================= */
const S = [];
const NOTES = window.__NOTES || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const card = (h,p,cls='',d=1,extra='') => `<div class="card in d${d} ${cls}" style="${extra}"><h3>${h}</h3><p>${p}</p></div>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
const C = {cy:'#2fd6ff',mg:'#ff4fd8',gn:'#39e07a',am:'#ffb020',rd:'#ff4d4d',wh:'#e9eef2',dim:'#8a96a3',glass:'#0b0d10',bez:'#1a1e24',line:'#2c333c'};
const T = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||C.wh}" font-size="${o.s||22}" font-weight="${o.w||700}" text-anchor="${o.a||'middle'}" font-family="${o.f||'B612, sans-serif'}" ${o.x||''}>${t}</text>`;
const ann = (txt, col='c', cls='') => `<span class="ann ${col} ${cls}">${txt}</span>`;
const idx = id => S.findIndex(s=>s.id===id);
const LAMP = {K1:['K1 RISK','c'],K2:['K2 TOOLS','c'],K3:['K3 WHEN','m'],K4:['K4 PHASES','m'],K5:['K5 INSTRUCT','a'],K6:['K6 ADM','g'],R:['R RISK','a'],S:['S SKILL','g'],LP:['LESSON','c'],X:['CHECK','m']};

/* ---------- deck engine ---------- */
(function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = -1, curEl = null, kill = [], busy = false;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

/* ambient: a faint display grid with a slow radar-style sweep, the scan that never stops */
const amb=document.getElementById('amb'), ac=amb.getContext('2d'); amb.width=960; amb.height=540;
function ambDraw(t){ ac.clearRect(0,0,960,540);
  ac.globalAlpha=.07; ac.strokeStyle='#2fd6ff'; ac.lineWidth=1;
  for(let x=0;x<960;x+=40){ ac.beginPath(); ac.moveTo(x,0); ac.lineTo(x,540); ac.stroke(); }
  for(let y=0;y<540;y+=40){ ac.beginPath(); ac.moveTo(0,y); ac.lineTo(960,y); ac.stroke(); }
  const cx=860, cy=470, a=(t/5200)%(Math.PI*2);
  ac.globalAlpha=.10; for(let r=60;r<=360;r+=100){ ac.beginPath(); ac.arc(cx,cy,r,0,7); ac.stroke(); }
  const g=ac.createRadialGradient(cx,cy,0,cx,cy,360); g.addColorStop(0,'#2fd6ff55'); g.addColorStop(1,'#2fd6ff00');
  ac.globalAlpha=.35; ac.fillStyle=g; ac.beginPath(); ac.moveTo(cx,cy); ac.arc(cx,cy,360,a-.5,a); ac.closePath(); ac.fill(); ac.globalAlpha=1; }
let lastA=-1e9; if(RM) ambDraw(0); else (function loop(t){ if(t-lastA>60){ambDraw(t); lastA=t;} requestAnimationFrame(loop); })(0);

function ctx(){ return { every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;}, after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f)=>{el.addEventListener(ev,f); kill.push(()=>el.removeEventListener(ev,f));} }; }

function chrome(sl, i){
  let h='';
  if (sl.part && i>0 && !sl.bare){ const L=LAMP[sl.lamp||'K1']||LAMP.K1; h += `<div class="kick in">${ann(L[0],L[1])}<span>${sl.part}</span></div>`; }
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="pg"><span style="color:#8a96a3">PG</span> ${String(i+1).padStart(2,'0')}/${S.length}</div>`;
  return h;
}
function build(i){ const sl=S[i], el=document.createElement('section'); el.className='s '+(sl.cls||''); el.innerHTML = chrome(sl,i) + sl.html(); return el; }
function notes(i){
  const sl=S[i]; const n = NOTES[sl.id]||'';
  const box=document.getElementById('notes');
  box.innerHTML = `<h4>Speaker notes · slide ${i+1}: ${esc(sl.title||'')}</h4>` + (n ? n.split(/\n+/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join('') : '<p class="dim">No notes on this slide.</p>');
}
function go(n, dir){
  n=Math.max(0,Math.min(S.length-1,n)); if(n===cur||busy) return;
  dir = dir || (n>cur?1:-1);
  kill.forEach(f=>f()); kill=[];
  const old=curEl, el=build(n); stage.appendChild(el);
  const fx = RM||!old ? 'none' : (dir<0 ? 'back' : (S[n].fx||'slide'));
  cur=n; curEl=el; busy=!!old;
  try{ if(location.hash!=='#s'+(n+1)) history.replaceState(null,'','#s'+(n+1)); }catch(e){}
  document.getElementById('barf').style.width=((n+1)/S.length*100)+'%';
  notes(n); markOv();
  const done=()=>{ if(old&&old.parentNode) old.remove(); busy=false; };
  transit(old,el,fx,done);
  if (S[n].init) { try{ S[n].init(el, ctx()); }catch(e){ console.error('init',n+1,e); } }
}
const E='cubic-bezier(.65,0,.25,1)';
function transit(a,b,fx,done){
  if(fx==='none'){ done(); return; }
  const an=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:E},o));
  if(fx==='slide'||fx==='back'){ const s=fx==='back'?-1:1;
    an(a,[{transform:'none',opacity:1},{transform:`translateX(${-s*14}%)`,opacity:0}],{duration:520});
    an(b,[{transform:`translateX(${s*14}%)`,opacity:0},{transform:'none',opacity:1}],{duration:520}).onfinish=done; return; }
  if(fx==='page'){ /* MFD page change: a cyan scan line wipes down, the new page builds behind it */
    const ln=document.createElement('div'); ln.style.cssText='position:absolute;left:0;right:0;top:0;height:6px;background:#2fd6ff;box-shadow:0 0 30px 8px #2fd6ff88'; fxl.appendChild(ln);
    an(ln,[{transform:'translateY(-20px)'},{transform:'translateY(1090px)'}],{duration:760,easing:'cubic-bezier(.5,0,.3,1)'});
    an(a,[{opacity:1,clipPath:'inset(0 0 0 0)'},{opacity:.2,clipPath:'inset(100% 0 0 0)'}],{duration:760,easing:'cubic-bezier(.5,0,.3,1)'});
    an(b,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:760,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>{ln.remove();done();}; return; }
  an(a,[{opacity:1},{opacity:0}],{duration:320});
  an(b,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:680}).onfinish=done;
}
const ovg=document.getElementById('ovg');
function buildOv(){ ovg.innerHTML=S.map((s,i)=>`<button data-i="${i}"><span class="n">${i+1} · ${esc(s.part||'')}</span><span class="h">${esc(s.title||'')}</span></button>`).join(''); }
function markOv(){ ovg.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',i===cur)); }
ovg.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; toggle('ov',false); go(+b.dataset.i); });
function toggle(id,v){ document.getElementById(id).classList.toggle('on',v); }
function tog(id){ document.getElementById(id).classList.toggle('on'); }
function full(){ try{ if(!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); }catch(e){} }
addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select')) { if(e.key==='Escape') e.target.blur(); else return; }
  const k=e.key;
  if(['ArrowRight','PageDown',' '].includes(k)||k==='Enter'&&!e.target.matches('button,summary,a')){ e.preventDefault(); go(cur+1); }
  else if(['ArrowLeft','PageUp','Backspace'].includes(k)){ e.preventDefault(); go(cur-1); }
  else if(k==='Home') go(0); else if(k==='End') go(S.length-1);
  else if(k==='n'||k==='N') tog('notes');
  else if(k==='o'||k==='O'||k==='g'||k==='G') tog('ov');
  else if(k==='f'||k==='F') full();
  else if(k==='Escape'){ toggle('ov',false); toggle('notes',false); }
});
document.getElementById('prev').onclick=()=>go(cur-1);
document.getElementById('next').onclick=()=>go(cur+1);
document.getElementById('bn').onclick=()=>tog('notes');
document.getElementById('bo').onclick=()=>tog('ov');
document.getElementById('bf').onclick=full;
let tx=null; vp.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
vp.addEventListener('touchend',e=>{ if(tx==null)return; const d=e.changedTouches[0].clientX-tx; if(Math.abs(d)>60) go(cur+(d<0?1:-1)); tx=null; });
window.DECK={go,start(){ buildOv(); const m=/^#s(\d+)$/.exec(location.hash); go(m?(+m[1]-1):0); const t=document.getElementById('toast'); setTimeout(()=>t.style.opacity=0,5200); }};
addEventListener('hashchange',()=>{ const m=/^#s(\d+)$/.exec(location.hash); if(m&&+m[1]-1!==cur) go(+m[1]-1); });
})();

/* ---------- learning blocks: styles copied from maneuvers/_deck/deck.css (LEARNING BLOCKS) plus the shared sprite, because this deck does not load deck.css ---------- */
(function(){
  if(document.getElementById('lrn-css')) return;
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
:root{--ln:#212b38;--cy:#26dcf2;--mg:#ff4fd8;--gn:#3dff8f;--am:#ffb21e;--rd:#ff4545}
.ce .nd text{font-size:24px}.ce .nd .sub{font-size:18px;fill:#a9b4c8}.ce .note{font-size:19px;fill:#a9b4c8}
.ce .nd.ok rect{stroke:#3dff8f;fill:#06170d}.ce .nd.am rect{stroke:#ffb21e;fill:#1a1406}
.wx td.op b,.wx th b{color:#fff}
.recap>ol>li .k{font-family:"B612 Mono",monospace;font-size:.8em;color:#9fb0c2}
/* this deck: glass cockpit */
.recap>ol>li{background:#0e1114e8}
.wx table{background:#0b0d10f2}
.mxwx{display:grid;grid-template-columns:1fr;gap:20px}
.mxwx .wx td.op{font-size:21px}.mxwx .wx tbody th{width:19%}.mxwx .wx td.res{font-size:22px}
.cebox{background:#0b0d10;border:1px solid #2c333c;border-radius:12px;padding:14px 18px 6px}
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
const wxT=(rows,cap,cls='')=>`<figure class="wx ${cls}"><table><thead><tr><th>Step</th><th>Working</th><th>Result</th></tr></thead><tbody>${rows.map(([h,o,r])=>`<tr><th scope="row">${h}</th><td class="op">${o}</td><td class="res">${r}</td></tr>`).join('')}</tbody></table><figcaption>${cap}</figcaption></figure>`;
const ceN=(x,y,w,h,t,sub='',cls='')=>`<g class="nd ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14"/><text y="${sub?-14:0}">${t}</text>${sub?`<text class="sub" y="20">${sub}</text>`:''}</g>`;
const ceA=(d,cls='')=>`<path class="ar ${cls}" d="${d}"/>`;
const ceL=(x,y,w,t,cls='')=>`<g class="lb ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="-17" width="${w}" height="34" rx="17"/><text>${t}</text></g>`;

/* "What you now know" recap: three lines and one check-yourself */
function recap(id,title,h2,items,q,a,src){
  return { id, title, part:'What you now know', lamp:'X', src,
    html:()=>`<h2 class="t sm in">${h2}</h2>
<div class="recap two in d1" style="margin-top:10px"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div>` };
}

/* ---------- helpers ---------- */
function divider(id, lamp, part, big, sub, codes){
  const L=LAMP[lamp];
  return { id, lamp, part, title:`${part}: ${big.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()}`, fx:'page', bare:true,
    html:()=>`<div class="divs">
      <div class="in" style="display:flex;align-items:center;gap:30px">${ann(L[0],L[1],'big')}<span class="k">${part.toUpperCase()} · ${codes}</span></div>
      <h2 class="in d1">${big}</h2>
      <p class="lead in d3" style="font-size:30px;max-width:1300px">${sub}</p></div>` };
}
function tabs(el,k,data,boxSel,btnSel,render){ const box=el.querySelector(boxSel), bs=[...el.querySelectorAll(btnSel)];
  const set=i=>{ bs.forEach((b,j)=>b.classList.toggle('on',j===i)); box.innerHTML=render(data[i],i); box.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350}); };
  bs.forEach((b,i)=>k.on(b,'click',()=>set(i))); set(0); return set; }
function quizInit(el,k,Q){
  let i=0; const box=el.querySelector('#qa'), qt=el.querySelector('#qt'), qf=el.querySelector('#qf'), qn=el.querySelector('#qn');
  const show=()=>{ const [q,a,c,why]=Q[i]; qt.innerHTML=q; qn.textContent=`${i+1} / ${Q.length}`; qf.innerHTML='';
    box.innerHTML=a.map((x,j)=>`<button class="btn" data-j="${j}" style="text-align:left;font-size:24px;font-weight:400;min-height:64px">${String.fromCharCode(65+j)} · ${x}</button>`).join('');
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const j=+b.dataset.j; box.querySelectorAll('button').forEach((bb,jj)=>{ bb.style.borderColor= jj===c?C.gn:(jj===j?C.rd:'#3a434e'); bb.style.background= jj===c?'#0c2416':(jj===j?'#2a0f0f':'#14181d'); });
      qf.innerHTML=(j===c?'<b class="g">Correct.</b> ':'<b class="r">Not quite.</b> ')+why; }); };
  k.on(el.querySelector('#qx'),'click',()=>{ i=(i+1)%Q.length; show(); }); k.on(el.querySelector('#qp'),'click',()=>{ i=(i-1+Q.length)%Q.length; show(); }); show();
}

/* =====================================================================
   1 TITLE: a primary flight display that keeps flying
   ===================================================================== */
S.push({ id:'title', title:'Teaching Risk Management and Accident Prevention', part:'Title', fx:'none',
html:()=>`<div class="fig" style="position:absolute;inset:0"><canvas id="pfd"></canvas></div>
<div style="position:absolute;left:110px;top:96px;width:1000px">
 <div class="in" style="display:flex;gap:14px;align-items:center">${ann('CFI · FOI','c')}<span class="kick">Area I, Task F</span></div>
 <h1 class="in d1" style="font-family:'Chakra Petch';font-weight:700;font-size:118px;line-height:.95;margin:22px 0 20px">Teaching<br><span style="color:#2fd6ff">Risk Management</span><br>&amp; Accident Prevention</h1>
 <p class="in d2" style="font-size:30px;color:#cfd8e0;max-width:900px;margin:0">Identify, assess, mitigate: on every flight, from the first lesson, and from the instructor’s seat too.</p>
 <div class="in d3" style="display:flex;gap:14px;margin-top:34px">${ann('HAZARD','a')}${ann('RISK','r')}${ann('MITIGATE','g')}</div>
</div>
<div class="src">Sources: FAA-S-ACS-25 Area I Task F · AIH FAA-H-8083-9B Ch. 1, 2, 3, 7, 8, 9, 10 · RMH FAA-H-8083-2A · PHAK FAA-H-8083-25C Ch. 2 · AFH FAA-H-8083-3C</div>`,
init(el,k){ const c=el.querySelector('#pfd'), g=c.getContext('2d'); c.width=1920; c.height=1080;
  k.raf(t=>{ const T0=t/1000; g.clearRect(0,0,1920,1080);
    const cx=1450, cy=540, R=330, roll=Math.sin(T0*.35)*.32, pitch=Math.sin(T0*.27)*30;
    g.save(); g.beginPath(); g.arc(cx,cy,R,0,7); g.clip();
    g.translate(cx,cy); g.rotate(roll); g.translate(0,pitch*3);
    g.fillStyle='#1b6fd1'; g.fillRect(-800,-1200,1600,1200); g.fillStyle='#7a4a1f'; g.fillRect(-800,0,1600,1200);
    g.strokeStyle='#fff'; g.lineWidth=4; g.beginPath(); g.moveTo(-800,0); g.lineTo(800,0); g.stroke();
    g.lineWidth=3; g.font='700 22px "B612 Mono"'; g.fillStyle='#fff'; g.textAlign='center';
    for(let p=-30;p<=30;p+=5){ if(!p) continue; const y=-p*9, w=p%10?50:110; g.beginPath(); g.moveTo(-w,y); g.lineTo(w,y); g.stroke(); if(p%10===0){ g.fillText(Math.abs(p),-w-34,y+8); g.fillText(Math.abs(p),w+34,y+8);} }
    g.restore();
    g.strokeStyle='#2c333c'; g.lineWidth=18; g.beginPath(); g.arc(cx,cy,R+9,0,7); g.stroke();
    g.strokeStyle='#fff'; g.lineWidth=3; for(const d of [-60,-45,-30,-20,-10,0,10,20,30,45,60]){ const a=(d-90)*Math.PI/180; const r2=d%30===0?R-34:R-20; g.beginPath(); g.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R); g.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2); g.stroke(); }
    g.save(); g.translate(cx,cy); g.rotate(roll); g.fillStyle='#fff'; g.beginPath(); g.moveTo(0,-R+38); g.lineTo(-16,-R+64); g.lineTo(16,-R+64); g.fill(); g.restore();
    g.strokeStyle='#ffb020'; g.lineWidth=12; g.lineCap='round'; g.beginPath(); g.moveTo(cx-190,cy); g.lineTo(cx-70,cy); g.lineTo(cx-40,cy+30); g.moveTo(cx+190,cy); g.lineTo(cx+70,cy); g.lineTo(cx+40,cy+30); g.stroke(); g.lineCap='butt';
    g.fillStyle='#ffb020'; g.beginPath(); g.arc(cx,cy,9,0,7); g.fill();
    /* tapes */
    const tape=(x,val,step,lab)=>{ g.fillStyle='#000000aa'; g.fillRect(x,cy-300,120,600); g.strokeStyle='#2c333c'; g.lineWidth=2; g.strokeRect(x,cy-300,120,600);
      g.fillStyle='#e9eef2'; g.font='700 22px "B612 Mono"'; g.textAlign='center'; const base=Math.floor(val/step)*step;
      for(let v=base-step*6; v<=base+step*6; v+=step){ const y=cy-(v-val)/step*48; if(y<cy-290||y>cy+290) continue; g.fillText(v,x+60,y+8); }
      g.fillStyle='#000'; g.fillRect(x-6,cy-26,132,52); g.strokeStyle='#2fd6ff'; g.strokeRect(x-6,cy-26,132,52); g.fillStyle='#2fd6ff'; g.font='700 28px "B612 Mono"'; g.fillText(Math.round(val),x+60,cy+10);
      g.fillStyle='#8a96a3'; g.font='700 18px "B612 Mono"'; g.fillText(lab,x+60,cy-316); };
    tape(1010, 95+Math.sin(T0*.4)*4, 10, 'KIAS'); tape(1800, 3500+Math.sin(T0*.3)*60, 100, 'FT');
  }); }
});

/* 2 LESSON PLAN */
S.push({ id:'lp1', title:'Lesson Plan: Objective and Purpose', part:'Lesson plan', lamp:'LP', fx:'dip',
src:'FAA-S-ACS-25 Area I Task F · AIH 8083-9B Ch. 10 (Teaching Practical Risk Management during Flight Instruction)',
html:()=>`<h2 class="t sm in">Risk management is taught from the first lesson, and the right seat has hazards too</h2>
<div class="lp in d1">
 <div><h4>OBJECTIVE</h4><p>The learner understands how risk management and accident prevention are taught, can teach risk identification, assessment and mitigation with PAVE and a FRAT, manages the instructor’s own risks during flight instruction, and models the safety practices the ACS lists.</p></div>
 <div><h4>PURPOSE (ATTENTION)</h4><p>Risk management isn’t a separate lesson. The AIH says to teach it from the very beginning and in every brief. And the instructor’s seat brings hazards of its own.</p></div>
</div>`});
S.push({ id:'lp1b', title:'Lesson Plan: Elements and Equipment', part:'Lesson plan', lamp:'LP', fx:'dip',
src:'FAA-S-ACS-25 Area I Task F · AIH 8083-9B Ch. 10',
html:()=>`<h2 class="t sm in">Every FI.I.F element, and what you need to teach it</h2>
<div class="lp in d1">
 <div><h4>ELEMENTS</h4>${pts(['Teaching identification, assessment, mitigation; PAVE and FRATs','When and how to introduce RM; techniques by phase of instruction','Managing risk during flight instruction; takeoffs and landings','ADM, CRM and SRM','Instructor hazards, situational awareness, hazardous attitudes','Safety practices: collision avoidance, distractions, coordination, positive exchange, awareness'],'xs')}
 <div style="display:flex;gap:40px;margin-top:20px"><div><h4>EQUIPMENT</h4><p>This presentation<br>Whiteboard and markers<br>AIH, RMH, PHAK; a FRAT; the POH</p></div></div></div>
</div>`});

S.push({ id:'lp2', title:'Lesson Plan: Instructor and Student Actions', part:'Lesson plan', lamp:'LP', fx:'dip',
src:'FAA-S-ACS-25 Area I Task F (K1–K6, R1–R3, S1–S3) · references FAA-H-8083-2, -9, -25',
html:()=>`<h2 class="t sm in">The learner works every tool out loud</h2>
<div class="lp in d1">
 <div><h4>INSTRUCTOR ACTIONS</h4>${pts(['Open with the hook; state objective and completion standards','Teach each element with examples and interactive tools','Model the safety practices while teaching them','Have the learner lead the risk discussion; answer questions'],'sm')}</div>
 <div><h4>STUDENT ACTIONS</h4>${pts(['Work each tool on the examples, out loud','Lead the risk discussion where asked','Review AIH Ch. 1, 9 and 10'],'sm')}</div>
</div>`});
S.push({ id:'lp2b', title:'Lesson Plan: Completion Standards and References', part:'Lesson plan', lamp:'LP', fx:'dip',
src:'FAA-S-ACS-25 Area I Task F (K1–K6, R1–R3, S1–S3) · references FAA-H-8083-2, -9, -25',
html:()=>`<h2 class="t sm in">Done when the learner can teach, manage and model risk management</h2>
<div class="lp in d1">
 <div><h4>COMPLETION STANDARDS</h4>${pts(['Teaches identification, assessment and mitigation with PAVE, the risk matrix, TEAM and a FRAT','Explains when to introduce RM and how techniques change by phase','Explains common flight instruction risks and best practices, obstacles to SA and hazardous attitudes, with mitigations','Explains and models the S3 safety practices, including the positive exchange of flight controls','Uses a scenario to teach and assess RM and ADM inside an assigned Task'],'xs')}
 <h4 style="margin-top:20px">REFERENCES</h4><p style="font-size:22px">FAA-S-ACS-25 · AIH FAA-H-8083-9B · RMH FAA-H-8083-2A · PHAK FAA-H-8083-25C · AFH FAA-H-8083-3C · 14 CFR parts 61, 91 · Pilot 100i POH VB-2960 · Paragon Standards Manual P100i V1.6</p></div>
</div>`});

/* 4 ACS MAP */
const ACSK=[['K1','Teaching risk identification, assessment, and mitigation.','teachk1'],['K2','Teaching risk management tools, including:','pave'],['K2a','a. Pilot/Aircraft/enVironment/External Pressures (PAVE) checklist','pave'],['K2b','b. Flight Risk Assessment Tools (FRATs)','frat'],['K3','When and how to introduce risk management.','when'],['K4','Risk management teaching techniques by phase of instruction.','phases'],['K5','Managing risk during flight instruction, including:','fir'],['K5a','a. Common flight instruction risks','ipave'],['K5b','b. Best practices','bestp'],['K5c','c. Special considerations while teaching takeoffs and landings','takeoffs'],['K6','Aeronautical Decision-Making (ADM) to include using Crew Resource Management (CRM) or Single-Pilot Resource Management (SRM), as appropriate.','adm']];
const ACSR=[['R1','Hazards associated with providing flight instruction.','ipave'],['R2','Obstacles to maintaining situational awareness during flight instruction.','isa'],['R3','Recognizing and managing hazards arising from human behavior, including hazardous attitudes.','attitudes']];
const ACSS=[['S1','Use scenario-based training (SBT) to demonstrate, teach, and assess risk management and Aeronautical Decision-Making (ADM) skills in the context of a Task specified by the evaluator.','sbt'],['S2','Identify, assess, and mitigate risks commonly associated with flight instruction by maintaining:','lstate'],['S2a','a. Awareness and oversight of the learner’s actions, with timely and appropriate supervision, intervention, or mitigation as needed','limits'],['S2b','b. Awareness of the learner’s cognitive/physiological state, with timely action to mitigate anxiety, fatigue, or other obstruction to learning','lstate'],['S2c','c. Overall situational awareness of the aircraft’s dynamic state, its position in space, and vigilance for unexpected events or changing circumstances that occur in the environment','distract'],['S3','Model and teach safety practices, including maintaining:','pex'],['S3a','a. Collision avoidance while simultaneously providing instruction','collision'],['S3b','b. Avoidance of unnecessary distractions','distract'],['S3c','c. Coordinated flight','coord'],['S3d','d. Awareness of who is manipulating controls through positive exchange of flight controls','pex'],['S3e','e. Continuous awareness of the aircraft’s dynamic state and position in the NAS','distract']];
const acsRows=(a,d)=>`<div class="col in d${d}" style="gap:3px">${a.map(([c,t,id])=>{ const sub=/[a-z]$/.test(c); const col=c[0]==='K'?'c':c[0]==='R'?'a':'g'; return `<button class="chk" data-go="${id}" style="background:#0e1114;border-color:#2c333c;font-size:${sub?19:20}px;padding:3px 12px;line-height:1.25;${sub?'margin-left:56px;width:calc(100% - 56px)':''}"><span class="ann ${col}" style="min-width:${sub?104:104}px;height:30px;font-size:14px;flex:none">FI.I.F.${c}</span><span>${t}</span></button>`; }).join('')}</div>`;
function acsGo(el,k){ el.querySelectorAll('[data-go]').forEach(b=>k.on(b,'click',()=>{ const i=idx(b.dataset.go); if(i>=0) DECK.go(i); })); }
S.push({ id:'acs', title:'What the ACS Expects: FI.I.F Objective and Knowledge', part:'Standard', lamp:'LP',
src:'FAA-S-ACS-25, Area of Operation I, Task F (p. 7) · references FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25',
html:()=>`<h2 class="t sm in">FI.I.F: teach practical risk management, manage the risk, model the skills</h2>
<div class="panel in d1" style="padding:14px 22px;margin-bottom:14px;border-color:#2fd6ff"><div style="font:700 18px 'B612 Mono';color:#2fd6ff;margin-bottom:4px">TASK F. ELEMENTS OF EFFECTIVE TEACHING THAT INCLUDE RISK MANAGEMENT AND ACCIDENT PREVENTION · OBJECTIVE</div><p style="margin:0;font-size:22px;line-height:1.35">To determine the applicant understands teaching practical risk management, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.</p></div>
<div style="font:700 18px 'B612 Mono';color:#8a96a3;margin:0 0 6px" class="in d2">KNOWLEDGE · THE APPLICANT UNDERSTANDS AND EXPLAINS:</div>
${acsRows(ACSK,2)}`,
init(el,k){ acsGo(el,k); }
});
S.push({ id:'acs2', title:'What the ACS Expects: FI.I.F Risk Management and Skills', part:'Standard', lamp:'LP',
src:'FAA-S-ACS-25, Area of Operation I, Task F (pp. 7–8)',
html:()=>`<h2 class="t sm in" style="margin:10px 0 14px">Risk and skill elements, word for word</h2>
<div style="font:700 17px 'B612 Mono';color:#8a96a3;margin:0 0 4px" class="in d1">RISK MANAGEMENT · IDENTIFY, ASSESS, AND MITIGATE RISK ASSOCIATED WITH:</div>
${acsRows(ACSR,1)}
<div style="font:700 17px 'B612 Mono';color:#8a96a3;margin:10px 0 4px" class="in d2">SKILLS · THE APPLICANT EXHIBITS THE SKILL TO:</div>
${acsRows(ACSS,2)}`,
init(el,k){ acsGo(el,k); }
});
/* 5 ATTENTION */
const HOOK=[['LEARNER TIRED','a','After a full day of classes'],['TRAFFIC','a','Busy practice area, Saturday morning'],['XWIND','a','Gusty crosswind building'],['SCHED PRESS','a','Solo stage check is tomorrow'],['CFI FATIGUE','a','Instructor’s sixth flight of the day']];
S.push({ id:'hook', title:'Attention: The Panel Fills Up One Lamp at a Time', part:'Attention', lamp:'LP',
src:'AIH 8083-9B p. 9-9 (most stall/spin accidents occurred when the pilot’s attention was diverted) · AIH p. 1-10 (FRAT: assess before you are “in the thick”)',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">Small hazards stack up into a flight that needs a decision</h2>
 <p class="lead in d1">One ordinary training flight. None of these alone would cancel it. Press <b>Next hazard</b> and watch the caution panel.</p>
 <div class="ctl in d2" style="margin-top:20px"><button class="btn on" id="hn">Next hazard</button><button class="btn" id="hr">Reset</button></div>
 <p class="in d3" id="hx" style="font-size:27px;line-height:1.4;color:#cfd8e0;min-height:120px"></p>
</div>
<div class="fig grow"><div style="position:absolute;inset:40px 20px;display:grid;grid-template-columns:1fr 1fr;gap:20px;align-content:start;padding:30px;background:#0e1114;border:2px solid #2c333c;border-radius:10px" id="hp">
 ${HOOK.map((h,i)=>`<div class="ann" data-i="${i}" style="height:90px;font-size:24px;color:#3a434e;box-shadow:none">${h[0]}</div>`).join('')}
 <div class="ann r" id="hm" style="height:90px;font-size:24px;opacity:.12;box-shadow:none">MASTER CAUTION</div>
</div></div></div>`,
init(el,k){ let n=0; const L=[...el.querySelectorAll('#hp [data-i]')], x=el.querySelector('#hx'), m=el.querySelector('#hm');
  const upd=()=>{ L.forEach((l,i)=>{ const on=i<n; l.style.color=on?'#ffb020':'#3a434e'; l.style.boxShadow=on?'':'none'; });
    m.style.opacity=n>=4?1:.12; m.classList.toggle('blink',n>=4); m.style.boxShadow=n>=4?'':'none';
    x.innerHTML = n===0?'' : n<HOOK.length ? `<b class="y">${HOOK[n-1][0]}</b>: ${HOOK[n-1][2]}.` : '<b class="r">Each alone is manageable. Together they are the flight that needs a decision before takeoff, not in the middle of it.</b>'; };
  k.on(el.querySelector('#hn'),'click',()=>{ n=Math.min(HOOK.length,n+1); upd(); }); k.on(el.querySelector('#hr'),'click',()=>{ n=0; upd(); }); upd(); }
});

/* ---------- PART 1 ---------- */
S.push(divider('d1','K1','Part 1','Identify · assess ·<br><span style="color:#2fd6ff">mitigate</span>','Hazard and risk · the four principles · 3P · PAVE · the risk matrix · teaching each step · FRATs · CARE · TEAM','K1 · K2'));

/* 12 MIAMI SCENARIO (runs through the whole lesson) */
/* 7 HAZARD VS RISK */
S.push({ id:'haz', title:'Hazard Versus Risk', part:'K1 · Identification', lamp:'K1',
src:'AIH 8083-9B p. 1-3 · RMH 8083-2A p. 3-1 (hazard as defined in 14 CFR part 5; risk as the composite of predicted severity and likelihood) · PHAK 8083-25C p. 2-4',
html:()=>`<h2 class="t sm in">A hazard is what exists; risk is what it could do to us</h2>
<div class="row" style="gap:40px">
 <div class="col grow">${card('Hazard: what exists now','AIH: “a present condition, event, object, or circumstance that could lead to or contribute to an unplanned or undesired event.” RMH (from 14 CFR part 5): a condition that could foreseeably cause or contribute to an aircraft accident.','a2',1,'min-height:300px')}</div>
 <div class="col grow">${card('Risk: what it could do to us','The future impact of a hazard that isn’t controlled or eliminated. The RMH treats risk as the combination of how severe the outcome could be and how likely it is.','c2',2,'min-height:300px')}</div>
</div>`});
S.push({ id:'haz2', title:'Same Hazard, Different Risk', part:'K1 · Identification', lamp:'K1',
src:'RMH 8083-2A p. 3-7 (surface winds: a crosswind that exceeds the demonstrated maximum crosswind component or the pilot’s ability may result in LOC-G) · AIH 8083-9B p. 1-3 (risk management), p. 1-4 (10 kt crosswind experience as a personal limitation)',
html:()=>`<h2 class="t sm in">Same hazard, different risk: it depends on who is flying</h2>
<div class="row" style="gap:40px">
 <div class="col grow">${card('RMH: the hazard','Surface winds. A crosswind is there whether or not anyone flies.','a2',1)}
 ${card('RMH: the risk','A crosswind that exceeds the airplane’s demonstrated maximum crosswind component <b>or the pilot’s ability</b> may result in loss of control on the ground (LOC-G). The AIH’s pilot with 10 knots of crosswind experience has a different risk than one with more.','c2',2)}</div>
 <div class="col grow">${card('Risk management','The AIH: a decision-making process to identify hazards, assess the degree of risk, and determine the best course of action.','t2',3,'min-height:300px')}</div>
</div>`});

/* 8 FOUR PRINCIPLES */
S.push({ id:'principles', title:'Four Principles of Risk Management', part:'K1 · Identification', lamp:'K1',
src:'AIH 8083-9B p. 1-3 (Principles of Risk Management)',
html:()=>`<h2 class="t sm in">Take only the risk that buys something</h2>
<div class="grid4" style="margin-top:20px">
${[['1','Accept no unnecessary risk','Unnecessary risk carries no commensurate return in benefits or opportunities.','Flying a new airplane for the first time, an instructor might decide that doing it in low IFR conditions is unnecessary risk.'],['2','Make risk decisions at the appropriate level','Decisions belong to the person who can develop and implement risk controls.','Single pilot: the pilot decides which risk to accept; don’t let ATC or passengers make that decision for you.'],['3','Accept risk when benefits outweigh the costs','Compare all identified benefits against all identified costs.','A good-weather day is a much better time to fly an unfamiliar airplane for the first time than a low IFR day.'],['4','Integrate RM into planning at all levels','Risks are easier to assess and manage early in planning; later changes get harder and costlier.','Safety still improves whenever effective risk management takes place, even late.']].map(([n,h,p,e],i)=>`<div class="card in d${i+1}" style="min-height:560px;display:flex;flex-direction:column;gap:16px"><span style="font:700 90px/1 'Chakra Petch';color:#2fd6ff">${n}</span><h3 style="margin:0">${h}</h3><p>${p}</p><p style="color:#39e07a"><b>AIH:</b> ${e}</p></div>`).join('')}
</div>`});

/* 9 3P LOOP */
S.push({ id:'threep', title:'The 3P Model: Perceive, Process, Perform', part:'K1 · Identification', lamp:'K1',
src:'AIH 8083-9B p. 1-11 · PHAK 8083-25C pp. 2-15 to 2-17 (Perceive with PAVE, Process with CARE, Perform with TEAM)',
html:()=>`<div class="row"><div class="col" style="width:760px">
 <h2 class="t sm in">Perceive, process, perform: a loop, not a checklist</h2>
 <p class="lead in d1">The PHAK pairs each step with a tool. It’s a loop, run before and throughout the flight.</p>
 ${pts(['<b style="color:#ffb020">Perceive</b> the hazards: <b>PAVE</b>','<b style="color:#ff4fd8">Process</b> their impact: <b>CARE</b>','<b style="color:#39e07a">Perform</b> risk management: <b>TEAM</b>','Then perceive again: did the action create a new hazard?'],'sm')}
</div>
<div class="fig grow"><canvas id="p3"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#p3'), g=c.getContext('2d'); c.width=900; c.height=820;
  const N=[['PERCEIVE','PAVE','#ffb020'],['PROCESS','CARE','#ff4fd8'],['PERFORM','TEAM','#39e07a']];
  k.raf(t=>{ const a0=t/1600; g.clearRect(0,0,900,820); const cx=450,cy=410,R=270;
    g.strokeStyle='#2c333c'; g.lineWidth=6; g.beginPath(); g.arc(cx,cy,R,0,7); g.stroke();
    const p=a0%(Math.PI*2); g.strokeStyle='#2fd6ff'; g.lineWidth=6; g.beginPath(); g.arc(cx,cy,R,p-.8,p); g.stroke();
    g.fillStyle='#2fd6ff'; g.beginPath(); g.arc(cx+Math.cos(p)*R,cy+Math.sin(p)*R,12,0,7); g.fill();
    N.forEach(([a,b,col],i)=>{ const an=-Math.PI/2+i*2*Math.PI/3, x=cx+Math.cos(an)*R, y=cy+Math.sin(an)*R;
      let d=((p-an)%(2*Math.PI)+2*Math.PI)%(2*Math.PI); const hot=d<1.2;
      g.fillStyle='#0e1114'; g.strokeStyle=col; g.lineWidth=hot?6:3; g.shadowColor=col; g.shadowBlur=hot?30:0; g.beginPath(); g.arc(x,y,110,0,7); g.fill(); g.stroke(); g.shadowBlur=0;
      g.fillStyle=col; g.textAlign='center'; g.font='700 30px "Chakra Petch"'; g.fillText(a,x,y-6); g.fillStyle='#e9eef2'; g.font='700 34px "B612 Mono"'; g.fillText(b,x,y+38); });
    g.fillStyle='#8a96a3'; g.font='700 24px B612'; g.textAlign='center'; g.fillText('continuous loop',cx,cy+8); }); }
});

/* 10 PAVE + IMSAFE */
const PAVE=[
 ['P','Pilot in command','Am I ready for this flight? <b>IMSAFE</b> (illness, medication, stress, alcohol, fatigue, emotion), currency, proficiency, documents, personal minimums.','A healthy, well-rested private pilot with about 300 hours. Hazards: little overall and cross-country experience, and she has not flown at all in 2 months.'],
 ['A','Aircraft','Is this airplane suitable and legal? Required documents and inspections, required equipment (14 CFR 91.205), open squawks, avionics familiarity, performance and fuel. Memory aids for documents and inspections, SPARROW and AVIATES, are checked letter by letter in the airworthiness lesson.','A C182 with long-range tanks, in good mechanical condition with no inoperative equipment; no panel-mount GPS or weather avoidance gear; a standard “six-pack” panel.'],
 ['V','enVironment','Weather, terrain, airports, airspace, time of day. Gather all available information as 91.103 requires; the school’s memory aid is NWKRAFT.','A hot, hazy, humid summer day (density altitude 2,500 ft). The mountain destination is still IMC, forecast to improve; an AIRMET Sierra for pockets of IMC over the ridges.'],
 ['E','External pressures','Anything outside aviation pushing the flight: schedules, people waiting, “get-there-itis.” Would I still go if the pressure weren’t there? Do the benefits outweigh the cost?','A weekend with relatives she rarely sees. Her family is very excited and has made a number of plans for the visit.']];
const IMS=['Illness','Medication','Stress','Alcohol','Fatigue','Emotion'];
S.push({ id:'pave', title:'PAVE: Perceive the Hazards', part:'K2a · PAVE', lamp:'K2',
src:'AIH 8083-9B pp. 1-4 to 1-7 (PAVE, IMSAFE) · PHAK 8083-25C p. 2-8, p. 2-16 Fig. 2-11 (example) · 14 CFR 91.103, 91.205 · NWKRAFT: Paragon Standards Manual P100i V1.6 p. 97 (Ground Operations, Task A Preflight Planning, step 5)',
html:()=>`<h2 class="t sm in">PAVE sorts every hazard: pilot, aircraft, environment, external pressures</h2>
<div class="row"><div class="col" style="width:640px;gap:14px">${PAVE.map((p,i)=>`<button class="btn${i?'':' on'}" data-i="${i}" style="display:flex;align-items:center;gap:20px;text-align:left;font-size:28px"><span style="font:700 54px/1 'Chakra Petch';width:44px">${p[0]}</span>${p[1]}</button>`).join('')}</div>
<div class="col grow"><div class="panel in d2" id="pvd" style="min-height:330px;font-size:24px;line-height:1.42"></div>
 <div class="panel in d3" id="ims"><div style="font:700 22px 'B612 Mono';color:#2fd6ff;margin-bottom:10px">IMSAFE · THE PILOT’S PERSONAL CHECKLIST (AIH)</div><div class="ctl">${IMS.map(x=>`<span class="tag" style="font-size:22px;padding:8px 16px">${x}</span>`).join('')}</div></div></div></div>`,
init(el,k){ const d=el.querySelector('#pvd'), bs=[...el.querySelectorAll('[data-i]')];
  const set=i=>{ bs.forEach((b,j)=>b.classList.toggle('on',j===i)); d.innerHTML=`<div style="font:700 34px 'Chakra Petch';color:#ffb020;margin-bottom:10px">${PAVE[i][1]}</div>${PAVE[i][2]}<p style="color:#2fd6ff;margin:14px 0 0"><b>PHAK example (Fig. 2-11, Gayle’s cross-country to a mountain airport):</b> ${PAVE[i][3]}</p>`; };
  bs.forEach(b=>k.on(b,'click',()=>set(+b.dataset.i))); set(0); }
});

/* 11 RISK MATRIX */
const LIK=['Probable','Occasional','Remote','Improbable'], SEV=['Catastrophic','Critical','Marginal','Negligible'];
const CELL={'0,0':['HIGH','r'],'0,1':['HIGH','r'],'0,2':['SERIOUS','a'],'0,3':['MEDIUM','g'],'1,0':['HIGH','r'],'1,1':['SERIOUS','a'],'1,2':['MEDIUM','g'],'1,3':['LOW','w'],'2,0':['SERIOUS','a'],'2,1':['MEDIUM','g'],'2,2':['MEDIUM','g'],'2,3':['LOW','w'],'3,0':['MEDIUM','g'],'3,1':['MEDIUM','g'],'3,2':['MEDIUM','g'],'3,3':['LOW','w']};
const CCOL={r:['#ff4d4d','#3a1010'],a:['#ffb020','#3a2a08'],g:['#39e07a','#0d2a19'],w:['#e9eef2','#1a1e24']};
S.push({ id:'matrix', title:'Assess: Likelihood and Severity', part:'K1 · Assessment', lamp:'K1',
src:'AIH 8083-9B pp. 1-9 to 1-10 (categories), p. 1-4 (medium, low: normally no mitigation) · RMH 8083-2A p. 4-2, Fig. 4-1 (cells read from the figure: green = medium, white = low; high/serious = no-go unless re-assessed medium or low)',
html:()=>`<div class="row"><div class="col" style="width:720px">
 <h2 class="t sm in">Risk is likelihood against severity</h2>
 ${pts(['<b>Likelihood</b>: probable, occasional, remote, improbable. Probable means an event will occur several times','<b>Severity</b>: catastrophic, critical, marginal, negligible','Plot the hazard. <b class="r">High</b> or <b class="y">serious</b>: no-go unless mitigation brings the next assessment down to medium or low. <b class="g">Medium</b>: go, and still mitigate if possible'],'sm')}
 <p class="in d5" style="font-size:24px;color:#cfd8e0;margin-top:12px">The next slide scores an accident from AIH Chapter 10 on this matrix.</p>
 <div class="read in d6" id="mxr" style="margin-top:10px;font-size:26px"></div>
</div>
<div class="fig grow"><div id="mx" style="position:absolute;inset:10px 0 40px 0;display:grid;grid-template-columns:180px repeat(4,1fr);grid-template-rows:60px repeat(4,1fr);gap:8px">
 <div></div>${SEV.map(s=>`<div style="display:grid;place-items:center;font:700 20px 'B612 Mono';color:#8a96a3">${s.toUpperCase()}</div>`).join('')}
 ${LIK.map((l,r)=>`<div style="display:grid;place-items:center;font:700 20px 'B612 Mono';color:#8a96a3">${l.toUpperCase()}</div>`+SEV.map((s,c)=>{ const v=CELL[r+','+c]; return `<button data-rc="${r},${c}" style="border-radius:6px;border:2px solid ${CCOL[v[1]][0]};background:${CCOL[v[1]][1]};color:${CCOL[v[1]][0]};font:700 24px 'B612 Mono';cursor:pointer">${v[0]}</button>`; }).join('')).join('')}
</div></div></div>`,
init(el,k){ const r=el.querySelector('#mxr'); el.querySelectorAll('[data-rc]').forEach(b=>k.on(b,'click',()=>{ const [y,x]=b.dataset.rc.split(',').map(Number); const v=CELL[y+','+x];
  el.querySelectorAll('[data-rc]').forEach(o=>o.style.outline=''); b.style.outline='4px solid #2fd6ff';
  r.innerHTML=`${LIK[y]} × ${SEV[x]}: `+({r:'<span class="r">HIGH. No-go unless mitigated to medium or low.</span>',a:'<span class="y">SERIOUS. No-go unless mitigated to medium or low.</span>',g:'<span class="g">MEDIUM. Go; still mitigate if possible.</span>',w:'<span>LOW. Does not normally require mitigation (AIH p. 1-4).</span>'})[v[1]]; }));
  r.innerHTML='<span class="dim">Tap a cell</span>'; }
});


/* 11b WORKED EXAMPLE: the AIH Chapter 10 Mooney accident on the matrix */
const MXW=[['Hazards (PAVE)','A: vacuum pump failed · V: IMC ahead · E: possibly the desire to reach the destination · P: assuming he could control the aircraft with critical instruments inoperative','four PAVE hazards'],
 ['Severity','loss of control in IMC','Catastrophic'],
 ['Likelihood','loss of control after a vacuum pump failure','at least Occasional, or even Probable'],
 ['Matrix','Occasional × Catastrophic (AIH Fig. 10-2)','HIGH (red)'],
 ['Mitigation','the AIH: the most effective option may have been','divert and land while still in VMC']];
S.push({ id:'mxwx', title:'Worked Example: The AIH’s Mooney Accident on the Matrix', part:'K1 · Assessment', lamp:'K1',
src:'AIH 8083-9B pp. 10-1 to 10-2 (Fig. 10-1 NTSB accident report; PAVE analysis; Fig. 10-2: occasional × catastrophic falls in the high-risk area; most effective mitigation: divert and land in VMC)',
html:()=>`<h2 class="t sm in">The AIH scores a real accident: occasional × catastrophic is HIGH</h2>
<p class="lead in d1" style="font-size:24px;margin-bottom:12px">AIH Chapter 10 re-reads an NTSB report: a Mooney pilot knew the vacuum pump had failed and that IMC lay ahead, and continued. The NTSB called it loss of control. PAVE shows the decisions behind it.</p>
<div class="mxwx in d2">${wxT(MXW,'AIH p. 10-2: “the overall risk presented was high or red and needed mitigation of some kind.” Lack of risk management training may have created an inability to cope.','sm')}</div>`});
/* 11c CAUSE AND EFFECT: mitigate, then score again */
S.push({ id:'mxloop', title:'Mitigate, Then Score Again', part:'K1 · Mitigation', lamp:'K1',
src:'RMH 8083-2A p. 4-2 (high or serious: “no-go” unless the next iteration of risk assessment shows medium or low; medium: go, still reduce) · AIH 8083-9B p. 10-2 (Mooney example), p. 10-3 (be prepared to delay or terminate any flight)',
html:()=>`<h2 class="t sm in">Mitigate, then score again: only Medium or Low goes</h2>
<div class="cebox in d1"><svg class="ce" viewBox="0 0 1700 560" role="img" aria-label="Flow: a hazard is scored on likelihood and severity. If the result is high or serious, mitigate with TEAM and score again. Medium or low: go and keep reducing it. If mitigation cannot bring it down: no-go.">
 ${ceN(190,130,300,118,'Hazard (PAVE)','vacuum pump out, IMC ahead')}
 ${ceA('M342 130H462')}
 ${ceN(640,130,340,118,'Score L × S','Occasional × Catastrophic','am')}
 ${ceA('M812 130H932')}
 ${ceN(1100,130,320,118,'High or Serious?','HIGH','rd')}
 ${ceA('M1262 130H1352','thrust')}${ceL(1307,90,80,'NO','thrust')}
 ${ceN(1510,130,300,118,'Medium or Low: go','mitigate further if possible','ok')}
 ${ceA('M1100 191V352','rd')}${ceL(1150,270,86,'YES','rd')}
 ${ceN(1100,420,340,118,'Mitigate with TEAM','divert, land in VMC')}
 ${ceA('M928 420H760Q640 420 640 360V192','path')}${ceL(760,460,170,'RE-ASSESS','path')}
 ${ceA('M1272 420H1382','rd')}${ceL(1330,512,150,'CAN’T REDUCE','rd')}
 ${ceN(1540,420,300,118,'No-go','delay or terminate the flight','rd')}
</svg></div>`});
const TK1=[['Identify','c',['Coach the learner to use PAVE methodically, every sub-element in each “bucket”','The “P” covers the learner and the instructor: qualification, currency, proficiency; and IMSAFE','Show that some hazards are almost always red: a solid line of thunderstorms ahead; IMC before takeoff without a current instrument rating or an IFR-equipped aircraft','Acknowledge the learner’s own risk expertise from work, and involve them in the decisions']],
 ['Assess','a',['The hardest step: severity and likelihood can be subjective in flight operations','Accuracy improves with practice and experience','Lead learners through the assessment of each risk at first','Use an event with a low but generally fixed likelihood, such as an engine failure after takeoff; the learner weighs the outcomes of different responses to find the severity']],
 ['Mitigate','g',['Risk management begins days or even weeks before the flight, and continues through the flight','Transfer (an airline ticket) or eliminate (cancel, or no stalls below a set ceiling)','Mitigate every red and yellow risk; mitigate green ones too where possible','In flight: introduce simulated hazards; the instructor guards the controls, flies at a safe altitude, and consciously accepts what remains']]];
S.push({ id:'teachk1', title:'Teaching Identification, Assessment and Mitigation', part:'K1 · Teaching it', lamp:'K1',
src:'AIH 8083-9B p. 10-3 (Identifying, Assessing and Mitigating Risk), p. 10-4 (an unprepared learner is a serious hazard; TEAM and the risk matrix as primary teaching tools)',
html:()=>`<h2 class="t sm in">How the AIH says to teach each step</h2>
<div class="grid3" style="gap:20px;margin-top:4px">${TK1.map((c,i)=>`<div class="card in d${i+1}" style="padding:18px 22px;border-top:4px solid ${c[1]==='c'?C.cy:c[1]==='a'?C.am:C.gn}"><h3 style="margin:0 0 10px;color:${c[1]==='c'?C.cy:c[1]==='a'?C.am:C.gn}">${i+1} · ${c[0]}</h3>${pts(c[2],'xs')}</div>`).join('')}</div>
<div class="panel in d5" style="margin-top:16px;padding:12px 20px;font-size:22px;border-color:#ff4d4d"><b class="r">An unprepared learner is a serious hazard.</b> The mitigation: a syllabus, quality ground instruction, and a thorough briefing before each training flight. TEAM and the risk matrix are the primary teaching tools.</div>`});
/* 16 FRAT */
const FR=[['Pilot: less than 6 hours of sleep',3],['Pilot: not current in this airplane in the last 30 days',2],['Aircraft: inoperative equipment deferred under 14 CFR 91.213(d)',2],['Environment: crosswind near my personal minimum',3],['Environment: unfamiliar airport or airspace',2],['Environment: night',2],['External: a deadline to be somewhere',2]];
S.push({ id:'frat', title:'Flight Risk Assessment Tools', part:'K2b · FRATs', lamp:'K2',
src:'AIH 8083-9B pp. 1-10 to 1-11 (FRAT: “in the thick”; at least three score ranges; red, yellow, green actions), p. 10-4 (numerical FRATs used with caution) · RMH 8083-2A pp. 3-10 to 3-11',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">A FRAT scores the flight before you are “in the thick” of it</h2>
 ${pts(['Filled in during planning: “in the thick” is no time to try to mitigate a hazardous outcome','The pilot sets numerical thresholds; if every flight always comes out acceptable, the thresholds are wrong','At least three score ranges, often green, yellow and red','Numerical FRATs need caution: a hazard missing from the list, or one extreme hazard such as embedded thunderstorms on the route, can still score “go”'],'sm')}
</div>
<div class="col grow" style="gap:16px;padding-top:10px">
 ${[['RED · HIGH','r','Reduce likelihood and/or severity before departure. If it can’t be mitigated (different crew, better equipment, delayed launch), cancel.'],['YELLOW · SERIOUS','a','Reduce it before departure. Start with the higher-scoring items; consider consulting a flight instructor or mechanic if it stays yellow.'],['GREEN · MEDIUM','g','Depart or continue, but severity and/or likelihood may still be reduced.']].map((b,i)=>`<div class="panel in d${i+2}" style="display:flex;gap:20px;align-items:center;padding:16px 20px"><span class="ann ${b[1]}" style="min-width:250px;height:64px;font-size:18px;white-space:nowrap">${b[0]}</span><p style="margin:0;font-size:22px;line-height:1.38">${b[2]}</p></div>`).join('')}
</div></div>`});
S.push({ id:'frat2', title:'Try a FRAT', part:'K2b · FRATs', lamp:'K2',
src:'AIH 8083-9B p. 10-4 (a low numerical score can mislead) · items and scores below are an illustration, not an FAA or school form',
html:()=>`<div class="row"><div class="col" style="width:640px">
 <h2 class="t sm in">Small items add up, and one big one can hide in a low total</h2>
 <p class="lead in d1" style="font-size:27px">Tick a few items. Then tick only the thunderstorm item and read the total.</p>
</div>
<div class="col grow"><div class="panel in d2" style="padding:16px 20px">${FR.map((f,i)=>`<button class="chk" data-i="${i}" style="font-size:22px;padding:7px 10px"><span class="bx">✓</span><span style="flex:1">${f[0]}</span><span class="mono" style="color:#8a96a3">+${f[1]}</span></button>`).join('')}
 <button class="chk" id="frts" style="font-size:22px;padding:7px 10px;color:#ff4d4d"><span class="bx">✓</span><span style="flex:1">Thunderstorms forecast along the route</span><span class="mono">+3</span></button></div>
 <div class="in d3" style="margin-top:16px;display:flex;align-items:center;gap:24px"><span class="ann big" id="frl">GO</span><div><div class="read mono" id="frn"></div><div id="frm" style="font-size:22px;color:#cfd8e0;max-width:520px"></div></div></div>
 <div class="dim" style="font-size:19px;margin-top:8px">Illustrative thresholds: 0–4 green · 5–8 yellow · 9+ red</div></div></div>`,
init(el,k){ const bs=[...el.querySelectorAll('[data-i]')], ts=el.querySelector('#frts'), L=el.querySelector('#frl'), N=el.querySelector('#frn'), M=el.querySelector('#frm');
  const up=()=>{ let n=bs.reduce((a,b,i)=>a+(b.classList.contains('on')?FR[i][1]:0),0); const ts1=ts.classList.contains('on'); if(ts1) n+=3;
    const lv=n>=9?['RED','r','Reduce the risk or cancel.']:n>=5?['YELLOW','a','Reduce the risk, highest items first; consult a CFI or mechanic.']:['GREEN','g','Go, and reduce what you can.'];
    L.className='ann big '+lv[1]; L.textContent=lv[0]; N.textContent='SCORE '+n; M.innerHTML=lv[2]+(ts1&&n<9?' <b class="r">But one item alone is thunderstorms on the route. A low total doesn’t make that acceptable.</b>':''); };
  bs.forEach(b=>k.on(b,'click',()=>{ b.classList.toggle('on'); up(); })); k.on(ts,'click',()=>{ ts.classList.toggle('on'); up(); }); up(); }
});

/* 17 PARAGON DISPATCH */
S.push({ id:'dispatch', title:'Where Risk Management Starts at Our School', part:'K2 · Tools', lamp:'K2',
src:'Paragon Standards Manual P100i V1.6 p. 97 (Ground Operations, Task A Preflight Planning, steps 2–8 and completion standards: no aircraft without a dispatch sheet; squawks and inspections checked “to inform aircraft airworthiness and risk management decisions”; NWKRAFT for FAR 91.103; go/no-go decision) · 14 CFR 91.103',
html:()=>`<div class="row"><div class="col" style="width:880px">
 <h2 class="t sm in">At our school, risk management starts with the dispatch sheet</h2>
 ${pts(['The school’s standards manual requires a <b>dispatch sheet</b> before flight','It has the pilot check squawks and inspections specifically to inform <b>airworthiness and risk management decisions</b>: the A in PAVE','Preflight information under 14 CFR 91.103 is taught with the memory aid <b>NWKRAFT</b>','Teach these as risk tools, not paperwork: the go/no-go decision comes out of them'],'sm')}
</div>
<div class="fig grow">${svg('0 0 760 800',`<rect x="80" y="40" width="600" height="720" rx="10" fill="#0e1114" stroke="#2c333c" stroke-width="3"/>${T(380,100,'PARAGON PREFLIGHT PLANNING',{s:30,c:C.cy,f:'Chakra Petch, sans-serif'})}
 ${[['Check in with dispatch','2'],['Review weather data','3'],['Complete NWKRAFT (91.103)','5'],['Verify Hobbs and Tach','7'],['Check squawks','8'],['Required inspections','8'],['Go/no-go decision','CS']].map(([t,l],i)=>`<g class="in d${i+1}"><rect x="120" y="${140+i*82}" width="520" height="64" rx="6" fill="#14181d" stroke="#2c333c"/><rect x="134" y="${154+i*82}" width="36" height="36" rx="4" fill="none" stroke="#39e07a" stroke-width="3"/><path d="M140 ${172+i*82}l10 10 16-20" stroke="#39e07a" stroke-width="5" fill="none" stroke-dasharray="40" stroke-dashoffset="40"><animate attributeName="stroke-dashoffset" to="0" dur=".4s" begin="${.4+i*.3}s" fill="freeze"/></path>${T(190,184+i*82,t,{s:24,a:'start'})}${T(610,184+i*82,l,{s:26,c:C.am,f:'B612 Mono, monospace'})}</g>`).join('')}${T(380,738,'numbers = Paragon Task A steps · CS = completion standards',{s:17,c:C.dim})}`)}</div></div>`});

/* 13 CARE */
const CARE=[['C','Consequences','What happens if they go with this hazard unaddressed?','Gayle’s inexperience and lack of recent flight time create some risks for an accident, primarily because she plans to travel over mountains on a hazy day and land at an unfamiliar mountain airport that is still in IMC.'],
 ['A','Alternatives','What other options are there?','Gayle might mitigate the pilot-related risk by hiring a CFI to accompany her and provide dual cross-country instruction, which also broadens her experience in safe conditions.'],
 ['R','Reality','Am I honest about the actual risk, or minimizing it because I want the flight to happen?','Accepting the reality that limited experience can create additional risks is a key part of sound risk management and mitigation. The PHAK’s rule of thumb: if you hear yourself say it will “probably” be okay, it is time for a solid reality check.'],
 ['E','External factors','What’s pushing toward a riskier decision than I’d otherwise make? (PAVE says “external pressures”; the PHAK’s CARE term is external factors.)','Like many pilots, Gayle must contend with the emotional pressure of acknowledging that her skill and experience may be lower than she would like. Pride can be a powerful external factor.']];
S.push({ id:'care', title:'Process the Hazard: CARE', part:'K1 · Assessment', lamp:'K1',
src:'PHAK 8083-25C pp. 2-15 to 2-17, p. 2-16 (“probably” okay: reality check), Fig. 2-12 p. 2-17 (Gayle example, pilot column). CARE is in the PHAK, not the AIH',
html:()=>`<h2 class="t sm in">CARE: think each hazard through before you decide</h2>
<p class="lead in d1" style="margin-bottom:20px;font-size:27px">PAVE says what the hazards are. CARE is how you think them through. TEAM is what you do about them. CARE comes from the PHAK; the AIH doesn’t use it.</p>
<div class="ctl in d2" style="margin-bottom:20px">${CARE.map(c=>`<button class="btn" data-t="1" style="font-size:26px;min-width:240px"><b style="font-family:'Chakra Petch';font-size:34px">${c[0]}</b> · ${c[1]}</button>`).join('')}</div>
<div class="panel in d3" id="crx" style="min-height:360px"></div>`,
init(el,k){ tabs(el,k,CARE,'#crx','[data-t]',c=>`<div style="font:700 44px 'Chakra Petch';color:#ff4fd8">${c[1]}</div><p style="font-size:29px;line-height:1.4;margin:14px 0 18px">${c[2]}</p><p style="font-size:26px;line-height:1.45;color:#2fd6ff;margin:0"><b>PHAK example (Fig. 2-12, pilot hazards):</b> ${c[3]}</p>`); }
});

/* 14 TEAM */
const TEAM=[['T','Transfer','Should this risk decision be transferred to someone else? The PHAK’s example: consult the chief flight instructor. The AIH’s example: transfer the risk by getting an airline ticket.','Transfer the risk entirely by having another pilot act as PIC.'],
 ['E','Eliminate','Can the hazard be removed entirely?','Eliminate the risk by canceling the trip.'],
 ['A','Accept','Do the benefits of accepting the risk outweigh the costs? The AIH: accepting the remaining risk is a conscious step, taken on behalf of any passengers.','Accept the risk and fly anyway.'],
 ['M','Mitigate','What can I add to reduce the risk, without removing it?','Mitigate the risk by flying with another pilot. Gayle’s choice: she hires a CFI to accompany her and provide dual cross-country instruction.']];
S.push({ id:'team', title:'Perform: Manage the Risk With TEAM', part:'K1 · Mitigation', lamp:'K1',
src:'PHAK 8083-25C p. 2-16 (TEAM: Transfer, should this risk decision be transferred to someone else, e.g., the chief flight instructor; Eliminate; Accept, do the benefits outweigh the costs; Mitigate) · AIH 8083-9B p. 10-3 (airline ticket; accept remaining risk consciously; mitigate red and yellow, green where possible) · PHAK Fig. 2-13 p. 2-18 (Gayle example, pilot column)',
html:()=>`<h2 class="t sm in">TEAM: transfer, eliminate, accept or mitigate every risk</h2>
<p class="lead in d1" style="margin-bottom:20px;font-size:27px">The AIH: mitigate every high (red) and serious (yellow) risk; medium (green) risks may be mitigated too, following the principle of accepting no unnecessary risk.</p>
<div class="ctl in d2" style="margin-bottom:20px">${TEAM.map(c=>`<button class="btn" data-t="1" style="font-size:26px;min-width:240px"><b style="font-family:'Chakra Petch';font-size:34px">${c[0]}</b> · ${c[1]}</button>`).join('')}</div>
<div class="panel in d3" id="tmx" style="min-height:360px"></div>`,
init(el,k){ tabs(el,k,TEAM,'#tmx','[data-t]',c=>`<div style="font:700 44px 'Chakra Petch';color:#39e07a">${c[1]}</div><p style="font-size:29px;line-height:1.4;margin:14px 0 18px">${c[2]}</p><p style="font-size:26px;line-height:1.45;color:#2fd6ff;margin:0"><b>PHAK example (Fig. 2-13, pilot hazards):</b> ${c[3]}</p>`); }
});

/* ---------- PART 2 ---------- */
S.push(divider('d2','K3','Part 2','Teaching it:<br><span style="color:#ff4fd8">when and how</span>','Scenario-based training · introduce RM from the very first lesson · techniques by phase of instruction','K3 · K4 · S1'));

/* 19 SBT */
const GSC=['Is not a test','Will not have a single correct answer','Does not offer an obvious answer','Engages all three learning domains','Is interactive','Should not promote errors','Promotes situational awareness and decision-making','Requires time-pressured decisions'];
S.push({ id:'sbt', title:'Scenario-Based Training', part:'S1 · SBT', lamp:'K3',
src:'AIH 8083-9B pp. 1-27 to 1-28 (SBT for ADM and RM; what to establish; a good scenario), p. 3-6 (SBT; learner plans and leads), pp. 7-10 to 7-13 · FAA-S-ACS-25 FI.I.F.S1',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">Teach and assess RM and ADM through a realistic flight scenario</h2>
 ${pts(['SBT uses a structured script of real-world scenarios in an operational environment, and helps the instructor teach ADM and risk management','The learner plans and leads the scenario (except the first flight or two) and makes real-time decisions','Draw the learner into formulating solutions, evaluating them, deciding, judging the decision, and reflecting on the thinking behind it','First establish: destination(s), desired learning outcome(s), desired level of performance, possible in-flight changes'],'xs')}
</div>
<div class="col grow"><div class="panel in d2" style="padding:18px 24px"><div style="font:700 22px 'B612 Mono';color:#2fd6ff;margin-bottom:10px">A GOOD SCENARIO (AIH p. 1-27)</div><div class="col" style="gap:8px">${GSC.map((g,i)=>`<div class="in d${Math.min(i+2,8)}" style="display:flex;gap:14px;align-items:center;font-size:24px;line-height:1.3"><span style="flex:none;width:14px;height:14px;border-radius:3px;background:#39e07a"></span>${g}</div>`).join('')}</div>
 <p style="font-size:21px;color:#cfd8e0;margin:14px 0 0">Know in advance which outcomes are good and poor, and give the learner the freedom to make both, but never an unsafe decision or act.</p></div>
 <div class="panel in d6" style="font-size:22px;line-height:1.4;padding:16px 22px"><span class="ann m">THE LEARNER PLANS (AIH p. 1-27)</span><p style="margin:10px 0 0">Make it as realistic as possible: the learner plans the route, destination(s), weather, NOTAMs and possible emergency procedures.</p></div></div></div>`});

const TK=[['Steep turns','Collision avoidance and clearing turns; coordinated flight; altitude and bank awareness','Traffic appears mid-turn.'],['Soft-field takeoff','Performance and density altitude; obstacle clearance; when to abort','The runway is wetter than expected and the obstacle at the end is taller than the chart showed.'],['Emergency approach and landing','Prioritizing aircraft control; field selection; when to take the controls','Engine roughness over unfamiliar terrain on the way back from the practice area.'],['Navigation: diversion','Weather decision-making; workload; using ATC','Clouds building ahead on a cross-country; fuel is fine, daylight is limited.'],['Slow flight','Distractions, stall awareness, coordinated flight, the instructor’s intervention limit','A radio call from ATC while at minimum controllable airspeed.']];
S.push({ id:'s1', title:'Teaching RM Inside an Evaluator-Assigned Task', part:'S1 · S2 · S3', lamp:'S',
src:'FAA-S-ACS-25 FI.I.F.S1–S3 · AIH 8083-9B pp. 1-27 to 1-28 (scenarios; assessing SRM: Explain, Practice, Manage-Decide, Not observed), p. 9-12 (collaborative assessment) · Task-to-topic pairings are an illustration, not FAA',
html:()=>`<h2 class="t sm in">Weave risk management into whatever Task the evaluator assigns</h2>
<div class="ctl in d1" style="margin-bottom:18px"><span style="font-size:24px;color:#8a96a3">Evaluator assigns:</span><select id="tk">${TK.map(t=>`<option>${t[0]}</option>`).join('')}</select></div>
<div class="row"><div class="col grow"><div class="panel in d2" id="tkx" style="font-size:26px;line-height:1.45;min-height:330px"></div></div>
<div class="col" style="width:620px"><div class="panel in d3"><div style="font:700 22px 'B612 Mono';color:#2fd6ff;margin-bottom:12px">ASSESS THE LEARNER’S SRM (AIH)</div>${pts(['<b>Explain</b>: can describe the concept','<b>Practice</b>: can apply it with help','<b>Manage-Decide</b>: does it on their own','<b>Not observed</b>'],'xs')}<p style="font-size:21px;color:#cfd8e0;margin:12px 0 0">The AIH recommends a collaborative assessment: the learner rates themselves first, then we compare.</p></div></div></div>`,
init(el,k){ const s=el.querySelector('#tk'), x=el.querySelector('#tkx'); const up=()=>{ const t=TK.find(z=>z[0]===s.value)||TK[0]; x.innerHTML=`<div style="font:700 36px 'Chakra Petch';color:#39e07a">${esc(t[0])}</div><p style="margin:12px 0"><b class="y">RM to weave in:</b> ${t[1]}.</p><p class="dim" style="font-size:22px;margin-top:14px">While teaching: model the positive exchange, clear first, keep prompts short, and watch the learner’s state.</p>`; }; k.on(s,'change',up); up(); }
});

/* 20 WHEN AND HOW */
S.push({ id:'when', title:'When and How to Introduce Risk Management', part:'K3 · When and how', lamp:'K3',
src:'AIH 8083-9B pp. 10-2 to 10-3 (When to Teach Risk Management), p. 10-3 (involve the learner in risk decisions), p. 10-8 (prompt the learner to verbalize), p. 8-6 (learners imitate the instructor)',
html:()=>`<div class="row"><div class="col" style="width:880px">
 <h2 class="t sm in">Start before the first flight, and talk risk in every brief</h2>
 ${pts(['From the <b>very beginning</b> of flight training, integrated into every lesson, not taught as a separate subject','Even more effective with ground instruction on risk management before the first flight lesson, and in any formal ground school','Talk about risk in <b>every</b> preflight and postflight briefing','Learners need to <b>see</b> the instructor practice risk management','Increase their part over time until they <b>lead</b> the discussion','Not only initial training: recurrent, transition, flight reviews and IPCs include it too'],'xs')}
</div>
<div class="col grow" style="padding-top:30px;gap:20px">
 <div class="panel in d3" style="font-size:30px;line-height:1.4"><span class="ann c">ASK, DON’T TELL</span><p style="margin:16px 0 0">AIH example: before a ground reference maneuver, ask the learner to identify potential collision hazards and a safe place to make an emergency landing.</p></div>
 ${card('Why it works','The AIH: involve the learner in risk management decisions, and prompt them to identify hazards and verbalize their thinking and mitigations.','t2',4)}
</div></div>`});

/* 21 PHASES */
const PH=[['Pre-solo','Instructor-led and guided. Risk management in every preflight and postflight brief. The learner is introduced to a non-numerical FRAT, and the instructor demonstrates it during the first few flights. By the first solo, the learner can conduct a basic risk management analysis.','',''],
 ['Post-solo, before cross-country','On the first solo and dual flights after first solo, the learner performs a risk analysis of the planned flight, with occasional coaching. The instructor reviews the analysis for all solo flights and gives feedback; after each solo, the learner debriefs the instructor on its risk management aspects.','',''],
 ['Cross-country','The learner masters techniques that match the complexity of the flights: for a private certificate this could include night, complex airspace or unfamiliar airports. A full risk analysis for every dual and solo cross-country, with a FRAT or other method, which the instructor reviews and approves.','The instructor reviews and approves the risk analysis, just as for the other parts of the learner’s preflight preparation and calculations.','AIH'],
 ['Instrument','Vital, because of the hazards of IMC. Teach broad techniques to analyze complex weather and other risk sources.','Consider the risk of: single-engine aircraft, or terrain above a twin’s single-engine service ceiling; a single alternator or a single radio and navigation system; night; low IMC; icing conditions or altitudes above the freezing level.','AIH examples'],
 ['Transition training','More complex systems and avionics, more performance, more abnormal and emergency procedures; or, in a lighter, slower aircraft, less performance than the pilot expects. Before teaching in advanced aircraft, the instructor should ensure familiarity with the aircraft and equipment.','Scenarios in the National Airspace System that stress the advanced aircraft, plus automation management, task and workload management and situational awareness; usually evaluated under an IFR scenario.','AIH'],
 ['Recurrent, flight review, IPC','Emphasize risk management: many pilots certificated before the ACS never had formal risk management training. Use scenarios that mirror the pilot’s typical operating profile.','A pilot who flies between rural airports in Class E plans to start flying into Class B: address Mode C and ADS-B and the Class B environmental risk factors.','AIH example'],
 ['Operational flights','Pilots fly most flights with no instructor aboard: encourage risk management on every flight, scaled to the flight. An abbreviated PAVE review for a local flight; a FRAT for longer or more complex flights.','The goal: risk management becomes intuitive, part of preparing for every flight and continuous while it progresses.','AIH'],
 ['Professional pilots','Many operate as a crew and receive recurrent training at Part 142 centers, where instructors are likely proficient in subjects such as CRM and may meet concepts such as threat and error management (TEM). Flying their own aircraft as a single pilot, without their employer’s support, they may need to adapt their risk management.','In transition or other instruction for these pilots, emphasize risk management.','AIH']];
S.push({ id:'phases', title:'Risk Management Techniques by Phase of Instruction', part:'K4 · Phases', lamp:'K4',
src:'AIH 8083-9B pp. 10-4 to 10-6 (building block approach; risk management by phase of training; instrument: “vital”, p. 10-5)',
html:()=>`<h2 class="t sm in">A building block approach: the learner takes over the risk analysis</h2>
<div class="in d1" style="display:flex;gap:6px;margin:6px 0 20px" id="phb">${PH.map((p,i)=>`<button class="btn" data-t="1" style="flex:1;font-size:18px;padding:8px 5px;min-height:76px">${p[0]}</button>`).join('')}</div>
<div class="row"><div class="col grow"><div class="panel in d2" id="phx" style="min-height:420px"></div></div>
<div class="fig" style="width:560px"><svg viewBox="0 0 560 440" id="phg">
 ${T(280,30,'TRAINING TO THE PRIVATE PILOT LEVEL (AIH)',{s:17,c:C.dim,f:'B612 Mono, monospace'})}
 ${[['PRE-SOLO','CFI leads; demo FRAT',C.cy],['POST-SOLO','learner analyzes; CFI reviews',C.am],['CROSS-COUNTRY','full analysis; CFI approves',C.gn]].map((s,i)=>`<g class="in d${i+3}"><rect x="${20+i*180}" y="${300-i*100}" width="170" height="${125+i*100}" rx="8" fill="#14181d" stroke="${s[2]}" stroke-width="3"/>${T(105+i*180,340-i*100,s[0],{s:18,c:s[2],f:'B612 Mono, monospace'})}${T(105+i*180,372-i*100,s[1].split(';')[0],{s:16})}${T(105+i*180,396-i*100,s[1].split(';')[1].trim(),{s:16,c:C.dim})}</g>`).join('')}
</svg></div></div>`,
init(el,k){ tabs(el,k,PH,'#phx','#phb [data-t]',p=>`<div style="font:700 38px 'Chakra Petch';color:#ff4fd8">${p[0]}</div><p style="font-size:25px;line-height:1.42;margin:12px 0 16px">${p[1]}</p>${p[2]?`<p style="font-size:23px;line-height:1.42;color:#2fd6ff;margin:0"><b>${p[3]}:</b> ${p[2]}</p>`:''}`); }
});
/* ---------- PART 3 ---------- */
S.push(divider('d3','K5','Part 3','Managing risk<br><span style="color:#ffb020">from the right seat</span>','Managing risk while instructing · common risks · best practices · situational awareness · the learner’s state · takeoffs and landings','K5 · R1 · R2 · S2'));

const FIR=['Ask the learner to fly specific maneuvers only after giving appropriate training','Choose practice locations that provide safe options','Perform maneuvers with sufficient altitude','Stay alert for the unexpected, from the learner or from external elements','Be prepared to take over the control of the aircraft'];
const SAI=['Aircraft state','Traffic','Weather','Airspace','Surrounding area','The learner: doing and planning'];
S.push({ id:'fir', title:'Managing Risk During Flight Instruction', part:'K5 · Managing risk', lamp:'K5',
src:'AIH 8083-9B p. 10-6 (Managing Risk during Flight Instruction: same techniques as taught to learners, plus hazards unique to instruction; situational awareness of the aircraft, traffic, weather, airspace, surrounding area and the learner) · FAA-S-ACS-25 FI.I.F.K5',
html:()=>`<div class="row"><div class="col" style="width:860px">
 <h2 class="t sm in">Same techniques as you teach, plus the hazards unique to instructing</h2>
 <div class="col in d1" style="gap:10px">${FIR.map((f,i)=>`<div class="panel" style="display:flex;gap:18px;align-items:center;padding:12px 18px"><span style="font:700 40px/1 'Chakra Petch';color:#ffb020;width:34px">${i+1}</span><span style="font-size:25px;line-height:1.3">${f}</span></div>`).join('')}</div>
 <p class="in d6" style="font-size:22px;color:#cfd8e0;margin:6px 0 0">The AIH’s examples of identifying, assessing and mitigating instructional risk.</p>
</div>
<div class="fig grow"><svg viewBox="0 0 820 800">${T(410,40,'THE INSTRUCTOR’S SITUATIONAL AWARENESS',{s:22,c:C.dim,f:'B612 Mono, monospace'})}
 ${SAI.map((s,i)=>{ const a=-Math.PI/2+i*Math.PI/3, x=410+Math.cos(a)*270, y=420+Math.sin(a)*270, last=i===5; return `<g class="in d${i+2}"><path d="M410 420L${x} ${y}" stroke="#2c333c" stroke-width="3"/><circle cx="${x}" cy="${y}" r="96" fill="#0e1114" stroke="${last?C.mg:C.cy}" stroke-width="${last?5:3}"/>${s.split(': ').length>1?T(x,y-4,s.split(': ')[0],{s:24,c:C.mg,f:'Chakra Petch, sans-serif'})+T(x,y+26,s.split(': ')[1],{s:18,c:C.dim}):s.split(' ').length>1?T(x,y-4,s.split(' ')[0],{s:24,f:'Chakra Petch, sans-serif'})+T(x,y+24,s.split(' ').slice(1).join(' '),{s:22,f:'Chakra Petch, sans-serif'}):T(x,y+8,s,{s:24,f:'Chakra Petch, sans-serif'})}</g>`; }).join('')}
 <circle cx="410" cy="420" r="84" fill="#14181d" stroke="#ffb020" stroke-width="4"/>${T(410,412,'CFI',{s:34,c:C.am,f:'Chakra Petch, sans-serif'})}${T(410,444,'real time',{s:20,c:C.dim})}</svg></div></div>`});
/* 23 INSTRUCTOR PAVE */
const IP=[['P','Pilot: the learner','The learner will generally be less proficient than the instructor. Expect the mistakes the Airplane Flying Handbook lists, plan around current conditions, and leave enough time and space for the learner to practice and for you to take over before it deteriorates beyond your ability to fly the aircraft.',''],
 ['P','Pilot: the instructor','Your own qualification, currency and proficiency. Any unfamiliarity with the aircraft, avionics or procedures is a hazard. Watch your own aeromedical state as well as the learner’s.','14 CFR 61.195(a): no more than 8 hours of flight training in any 24-consecutive-hour period; IMSAFE applies to the instructor too.'],
 ['A','Aircraft','Training aircraft may not be under the instructor’s maintenance supervision: inoperative systems or overdue inspections may go unnoticed. Two-place trainers often have limited payload, forcing less fuel. Performance may be marginal at high density altitude.',''],
 ['V','Environment','Crowded training airspace and a collision hazard, made worse by haze or poor visibility; complex, restricted airspace. Maneuvers create hazards too: full stalls can become inadvertent spins; simulated engine failures done wrong have caused real emergencies; practice approaches without ATC surveillance concentrate aircraft on one path.','AIH p. 9-11: in the midair collisions studied, the vast majority occurred at or near nontowered airports below 1,000 feet, and most in VFR weather during weekend daylight hours.'],
 ['E','External pressures','Learners face scheduling problems, made worse by aircraft, weather and other events, and pressures from work, family and finances. These create distractions and anxiety that degrade learner performance.','']];
S.push({ id:'ipave', title:'Common Flight Instruction Risks: the Instructor’s PAVE', part:'K5a · R1 · Common risks', lamp:'K5',
src:'AIH 8083-9B pp. 10-6 to 10-7 (Common Flight Instruction Risks, sorted with PAVE), p. 9-11 (midair study) · 14 CFR 61.195(a) · FAA-S-ACS-25 FI.I.F.K5a, R1',
html:()=>`<h2 class="t sm in">Common flight instruction risks: run PAVE from the right seat</h2>
<p class="lead in d1" style="margin-bottom:16px;font-size:26px">The AIH sorts them with PAVE, and the “P” is both pilots. Always run this analysis before giving instruction.</p>
<div class="ctl in d2" style="margin-bottom:16px">${IP.map(c=>`<button class="btn" data-t="1" style="font-size:24px;min-width:230px"><b style="font-family:'Chakra Petch';font-size:30px">${c[0]}</b> · ${c[1]}</button>`).join('')}</div>
<div class="panel in d3" id="ipx" style="min-height:360px"></div>`,
init(el,k){ tabs(el,k,IP,'#ipx','[data-t]',c=>`<div style="font:700 40px 'Chakra Petch';color:#ffb020">${c[1]}</div><p style="font-size:27px;line-height:1.42;margin:14px 0 18px">${c[2]}</p>${c[3]?`<p style="font-size:25px;line-height:1.42;color:#2fd6ff;margin:0">${c[3]}</p>`:''}`); }
});
const BP=[['P','Pilot','Familiarize yourself with the aircraft model and avionics before instructing: from reviewing the POH or avionics manuals to flying the equipment first. Monitor your own aeromedical state with IMSAFE. Build enough trust that learners disclose their own aeromedical issues well before the flight, so it can be rescheduled.'],
 ['A','Aircraft','Determine the aircraft’s official airworthiness status before the scheduled flight and before the preflight. Know the operator’s procedure for reporting and correcting discrepancies, and review the current discrepancy report. Resolve any airworthiness question with maintenance before preflighting. Involve the learner.'],
 ['V','Environment','One of the most frequent causes of accidents: weather, terrain, night, airports, airspace. Involve the learner in every step. Example: marginal VFR on a stall and slow flight lesson. The learner identifies the risks (inadvertent IMC, stalls too low); options: stay in the pattern, use a simulation device or ground school, or reschedule.'],
 ['E','External pressures','The most insidious hazards. Ease the learner’s schedule concerns; know each learner’s schedule limits. Be ready to reschedule, switch to classroom instruction, or end a lesson early if the learner seems apprehensive about time or other outside concerns.']];
S.push({ id:'bestp', title:'Best Practices for Managing Risk During Flight Instruction', part:'K5b · Best practices', lamp:'K5',
src:'AIH 8083-9B pp. 10-7 to 10-8 (Best Practices for Managing Risk during Flight Instruction) · FAA-S-ACS-25 FI.I.F.K5b',
html:()=>`<h2 class="t sm in">Include the learner, then mitigate each PAVE risk</h2>
<div class="row"><div class="col" style="width:640px">
 <div class="panel in d1" style="font-size:23px;line-height:1.4;border-color:#39e07a;padding:16px 22px"><span class="ann g">ALWAYS</span><p style="margin:10px 0 0">Include the learner in risk management on every dual flight: you are <b>both</b> responsible for the lookout, and the learner helps resolve airworthiness status, airspace, NOTAMs and TFRs.</p></div>
 <div class="col in d2" style="gap:8px;margin-top:10px">${BP.map((b,i)=>`<button class="btn${i?'':' on'}" data-t="1" style="display:flex;align-items:center;gap:18px;text-align:left;font-size:24px;min-height:50px"><span style="font:700 36px/1 'Chakra Petch';width:40px">${b[0]}</span>${b[1]}</button>`).join('')}</div>
</div>
<div class="col grow"><div class="panel in d3" id="bpx" style="min-height:520px"></div></div></div>`,
init(el,k){ tabs(el,k,BP,'#bpx','[data-t]',b=>`<div style="font:700 44px 'Chakra Petch';color:#39e07a">${b[1]}: mitigation</div><p style="font-size:29px;line-height:1.45;margin:16px 0 0">${b[2]}</p>`); }
});
const FDN=[['Track the hazards','Identify relevant hazards systematically and keep track of them while maneuvering. The learner on the controls may be a significant hazard.','c'],['Teach at the right time and place','Don’t teach takeoff technique while entering the runway, or stalls below a cloud layer that leaves too little altitude to recover.','a'],['Brief in detail on the ground','Discuss hazards and risk mitigation in detail during the preflight and postflight briefings.','g'],['Make the learner say it','Prompt the learner to identify hazards on their own and to verbalize their thinking and mitigations: before a ground reference maneuver, ask the learner to identify potential collision hazards and a safe place to make an emergency landing.','m']];
S.push({ id:'fdnotes', title:'Instructional Risk Management in the Flight Deck', part:'K5b · Best practices', lamp:'K5',
src:'AIH 8083-9B p. 10-8 (Notes on Instructional Risk Management in the Flight Deck)',
html:()=>`<h2 class="t sm in">Four habits for teaching almost any maneuver</h2>
<p class="lead in d1" style="font-size:25px;margin-bottom:18px">The instructor manages risk on three levels at once: the phase of flight or maneuver, teaching risk management, and the risks of instructing in flight.</p>
<div class="grid2" style="gap:20px">${FDN.map((f,i)=>`<div class="card in d${i+2}" style="padding:22px 26px;border-left:6px solid ${C[f[2]==='c'?'cy':f[2]==='a'?'am':f[2]==='g'?'gn':'mg']}"><h3 style="margin:0 0 10px;color:${C[f[2]==='c'?'cy':f[2]==='a'?'am':f[2]==='g'?'gn':'mg']}"><span style="font-family:'Chakra Petch';margin-right:14px">${i+1}</span>${f[0]}</h3><p style="font-size:25px">${f[1]}</p></div>`).join('')}</div>`});
/* 25 SA WHILE INSTRUCTING */
const ISA=[['D','Divided attention','Conveying a lot of information while also verifying that the aircraft is flown safely can reduce attention to collision avoidance and cost situational awareness (AIH 10-9).'],
 ['F','Fixation','Fatigue, stress or work overload can make a pilot fixate on one item instead of the whole flight situation (AIH 1-13). Instructors fatigue and stress too.'],
 ['C','Complacency','Overconfidence from repeated experience on a specific activity; harder to recognize than fatigue because everything seems to go smoothly (AIH 1-14).'],
 ['O','Over the instructor’s limits','Learners should never be allowed to exceed the instructor’s limits; instructors should not exceed their own ability to perceive, decide and react (AIH 9-9).']];
S.push({ id:'isa', title:'Obstacles to Situational Awareness While Instructing (DFCO)', part:'R2 · Instructor SA', lamp:'R',
src:'FAA-S-ACS-25 FI.I.F.R2, S2c · AIH 8083-9B p. 10-6 (what the instructor’s SA covers), p. 10-9, pp. 1-13 to 1-14, p. 9-9 · DFCO is a memory aid for these AIH points (not FAA wording)',
html:()=>`<h2 class="t sm in">Teaching itself creates situational-awareness hazards</h2>
<p class="lead in d1" style="margin-bottom:18px;font-size:25px">The instructor’s SA covers the aircraft, traffic, weather, airspace and surroundings, and what the learner is doing and planning to do. Four things erode it; the memory aid is <b>DFCO</b>.</p>
<div class="grid2">${ISA.map((r,i)=>`<div class="card in d${i+2}" style="min-height:220px"><h3><span style="font-family:'Chakra Petch';color:#ffb020;margin-right:12px">${r[0]}</span>${r[1]}</h3><p>${r[2]}</p></div>`).join('')}</div>`
});
/* 24 LEARNER STATE */
S.push({ id:'lstate', title:'Oversight of the Learner and the Learner’s State', part:'S2 · Learner oversight', lamp:'S',
src:'FAA-S-ACS-25 FI.I.F.S2a–b · AIH 8083-9B p. 2-12 (anxiety: hesitancy, freezing, acting without thought), pp. 2-13 to 2-14 (illness, airsickness, acute fatigue signs; give a break), p. 8-5 (a sick learner may not have the capacity to learn), p. 10-8 (end a lesson early for time pressure)',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">Watch the learner, not just the airplane</h2>
 ${pts(['<b>S2a</b>: oversight of the learner’s actions, with timely supervision, intervention or mitigation','<b>S2b</b>: watch the learner’s cognitive and physiological state, and act on anxiety, fatigue or anything else blocking learning','Fatigue: continue only while the learner is alert, receptive and performing at their level; give a break when it appears','Airsickness: end the flight as soon as incipient sickness appears','Time pressure or worry: reschedule, move to the classroom, or end the lesson early'],'xs')}
</div>
<div class="col grow" style="gap:16px;padding-top:10px">
 <div class="panel in d3"><div style="font:700 20px 'B612 Mono';color:#ffb020;margin-bottom:8px">ACUTE FATIGUE · AIH SIGNS</div><div class="ctl" style="gap:8px">${['Inattention','Distractibility','Errors in timing','Neglect of secondary tasks','Loss of accuracy and control','Lack of awareness of error accumulation','Irritability'].map(x=>`<span class="tag" style="font-size:18px">${x}</span>`).join('')}</div></div>
 <div class="panel in d4"><div style="font:700 20px 'B612 Mono';color:#ff4fd8;margin-bottom:8px">ANXIETY · AIH RESPONSES</div><p style="margin:0;font-size:22px;line-height:1.4">From hesitancy to act, to freezing, to doing something even if it’s wrong. Treat fears as normal; introduce stalls and other feared maneuvers with care.</p></div>
</div></div>`});
/* 26 INTERVENTION LIMITS */
S.push({ id:'limits', title:'Takeoffs and Landings: When to Intervene', part:'K5c · S2a · Intervention', lamp:'K5',
src:'AIH 8083-9B p. 9-9 (“Sixty percent of stall/spin accidents occurred during takeoff and landing”; never let learners exceed the instructor’s limits; perceive, decide, react), p. 9-8 (first landing attempts: don’t hesitate to take control), p. 9-12 (correction of errors) · the graph is an illustration, not data',
html:()=>`<div class="row"><div class="col" style="width:800px">
 <h2 class="t sm in">Set your limit first, then step in early</h2>
 ${pts(['The AIH: <b>60%</b> of stall/spin accidents occurred during takeoff and landing','Correcting errors doesn’t mean taking over immediately: safety permitting, let the learner go part way into the mistake and find the way out','But never let the learner exceed <b>your</b> limits, and never exceed your own ability to <b>perceive</b> a problem, <b>decide</b> and physically <b>react</b>','On the first landing attempts, evaluate the need for help quickly and don’t hesitate to take control'],'xs')}
 <div class="panel in d5"><div style="font-size:22px;color:#8a96a3">I intervene at</div><input type="range" id="li" min="10" max="95" value="40"><div class="read" id="lr"></div></div>
</div>
<div class="fig grow"><canvas id="lc"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#lc'), g=c.getContext('2d'); c.width=1000; c.height=820; const s=el.querySelector('#li'), r=el.querySelector('#lr');
  k.raf(t=>{ const v=+s.value, T0=t/1000; g.clearRect(0,0,1000,820);
    const X=x=>80+x/100*860, Y=e=>700-e*6;
    g.fillStyle='#ff4d4d22'; g.fillRect(80,Y(100),860,Y(80)-Y(100)); g.fillStyle='#ff4d4d'; g.font='700 22px "B612 Mono"'; g.fillText('UNRECOVERABLE',90,Y(100)+30);
    g.strokeStyle='#3a434e'; g.lineWidth=2; g.beginPath(); g.moveTo(80,700); g.lineTo(940,700); g.moveTo(80,700); g.lineTo(80,80); g.stroke();
    g.fillStyle='#8a96a3'; g.fillText('time →',860,740); g.save(); g.translate(40,500); g.rotate(-Math.PI/2); g.fillText('size of the error →',0,0); g.restore();
    g.strokeStyle='#ffb020'; g.lineWidth=5; g.beginPath(); for(let x=0;x<=100;x+=1){ const e=Math.min(100,2+Math.pow(x/100,2.2)*110); x?g.lineTo(X(x),Y(e)):g.moveTo(X(x),Y(e)); } g.stroke();
    const react=14, ev=Math.min(100,2+Math.pow(v/100,2.2)*110), ev2=Math.min(100,2+Math.pow(Math.min(100,v+react)/100,2.2)*110);
    g.fillStyle='#2fd6ff22'; g.fillRect(X(v),Y(100),X(v+react)-X(v),700-Y(100)); g.strokeStyle='#2fd6ff'; g.setLineDash([8,8]); g.beginPath(); g.moveTo(X(v),80); g.lineTo(X(v),700); g.stroke(); g.setLineDash([]);
    g.fillStyle='#2fd6ff'; g.fillText('perceive · decide · react',X(v)+8,110);
    const ok=ev2<80; g.fillStyle=ok?'#39e07a':'#ff4d4d'; g.beginPath(); g.arc(X(Math.min(100,v+react)),Y(ev2),12+Math.sin(T0*6)*3,0,7); g.fill();
    r.innerHTML= v<35?'<span class="g">Early: still a teaching moment</span>':ok?'<span class="y">Recoverable, but the margin is shrinking</span>':'<span class="r">Too late: the error outruns the reaction</span>'; }); }
});
/* 27 TAKEOFFS */
S.push({ id:'takeoffs', title:'Special Considerations: Teaching Takeoffs', part:'K5c · Takeoffs and landings', lamp:'K5',
src:'AIH 8083-9B p. 10-8 (Managing Risk while Teaching Takeoffs) · p. 9-8 (be ready to take control on first attempts)',
html:()=>`<div class="row"><div class="col" style="width:860px">
 <h2 class="t sm in">Teach the takeoff before you call: keep the roll quiet</h2>
 ${pts(['Takeoff to climb takes seconds; information given during it may not be heard or processed, and it adds hazards such as a missed tower call','Teach airspeeds, pitch attitudes, visual references, control inputs and engine parameters <b>before</b> contacting the tower or announcing on the CTAF: a sterile flight deck, better SA and collision avoidance','Realistic scenarios: an imaginary obstacle at a realistic point, never a scenario that pushes an unsafe climb rate or pitch','Soft-field: watch the drift in ground effect, and the pitch and airspeed','Ensure spacing from landing and departing traffic: wake turbulence and separation'],'xs')}
</div>
<div class="fig grow"><canvas id="toc"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#toc'), g=c.getContext('2d'); c.width=900; c.height=800;
  k.raf(t=>{ const p=((t/1000)%7)/7; g.clearRect(0,0,900,800);
    g.fillStyle='#1b2027'; g.fillRect(80,560,740,90); g.strokeStyle='#e9eef2'; g.setLineDash([30,24]); g.lineWidth=3; g.beginPath(); g.moveTo(100,605); g.lineTo(800,605); g.stroke(); g.setLineDash([]);
    g.fillStyle='#8a96a3'; g.fillRect(700,420,26,140); g.fillStyle='#ff4d4d'; g.fillRect(700,410,26,12); g.font='700 20px "B612 Mono"'; g.fillText('IMAGINARY',650,390); g.fillText('OBSTACLE',660,412);
    const zones=[[0,.15,'BRIEF ON THE GROUND','#2fd6ff'],[.15,.55,'QUIET COCKPIT: ROLL','#ffb020'],[.55,1,'CLIMB & CLEAR','#39e07a']];
    const cur=zones.find(z=>p>=z[0]&&p<z[1]); g.fillStyle=cur[3]; g.font='700 30px "Chakra Petch"'; g.textAlign='center'; g.fillText(cur[2],450,120); g.textAlign='start';
    const x= p<.15?110 : p<.55?110+(p-.15)/.4*380 : 490+(p-.55)/.45*360, y= p<.55?595: 595-Math.pow((p-.55)/.45,1.2)*330;
    g.save(); g.translate(x,y); g.rotate(p>.55?-.25:0); g.fillStyle='#e9eef2'; g.beginPath(); g.moveTo(40,0); g.lineTo(-30,-8); g.lineTo(-40,-24); g.lineTo(-46,-24); g.lineTo(-42,0); g.lineTo(-30,8); g.closePath(); g.fill(); g.fillRect(-6,-4,14,8); g.restore();
    zones.forEach((z,i)=>{ g.fillStyle=z===cur?z[3]:'#2c333c'; g.fillRect(80+i*250,700,230,12); }); }); }
});
/* 28 LANDINGS */
S.push({ id:'landings', title:'Special Considerations: Teaching Landings', part:'K5c · Takeoffs and landings', lamp:'K5',
src:'AIH 8083-9B p. 10-9, p. 9-13 (first third) · Paragon P100i V1.6 p. 105 (300 ft AGL; final check; 66 KIAS) · POH VB-2960 p. 4-2 (66 KIAS, flaps 40) · AFH 8083-3C p. 9-6 (unstabilized below 300 ft AGL: go around)',
html:()=>`<div class="row"><div class="col" style="width:780px">
 <h2 class="t sm in">Teach what is happening on this approach, with concise prompts</h2>
 ${pts(['Don’t teach landings mechanically: convey problems and solutions (power, control, configuration) for what is actually happening on that approach','Teach how to pick aiming and touchdown points for the aircraft, landing type, conditions and expected performance','Excessive coaching on final can cause missed radio calls and less attention to collision avoidance: use concise prompts only','Anticipate likely errors, for example on a 180° power-off accuracy approach','Our school: no configuration change below <b>300 ft AGL</b>; a verbal final check by then (“GUMPS complete, Flaps (XX degrees), Stabilized”); <b>66 KIAS</b> final','Unstabilized below 300 ft AGL: go around (AFH). Not down in the first third of the runway: go around (AIH)'],'xs')}
</div>
<div class="fig grow"><svg viewBox="0 0 1000 820" id="ldg"></svg>
 <div class="ctl" style="position:absolute;left:0;right:0;bottom:0;justify-content:center"><button class="btn on" data-v="0">Stabilized</button><button class="btn" data-v="1">Fast at the gate</button><button class="btn" data-v="2">Long touchdown</button></div></div></div>`,
init(el,k){ const g=el.querySelector('#ldg'), bs=[...el.querySelectorAll('[data-v]')];
  const set=v=>{ bs.forEach((b,i)=>b.classList.toggle('on',i===v));
    const path = v===0 ? 'M60 140 L560 520 Q600 548 660 552' : v===1 ? 'M60 120 L560 500 Q640 540 760 552' : 'M60 140 L560 520 Q680 546 860 552';
    const col=v===0?C.gn:v===1?C.am:C.rd;
    g.innerHTML=`<rect x="520" y="552" width="440" height="40" fill="#1b2027"/><rect x="520" y="552" width="150" height="40" fill="#39e07a22"/>${T(595,620,'TOUCHDOWN ZONE',{s:18,c:C.gn,f:'B612 Mono, monospace'})}<path d="M666 552V600" stroke="#39e07a" stroke-width="3"/>${T(740,640,'first third',{s:18,c:C.dim})}<path d="M520 600H667" stroke="#8a96a3" stroke-width="2"/>
     <path d="M440 120V560" stroke="#ff4fd8" stroke-width="3" stroke-dasharray="10 10"/>${T(440,100,'300 FT AGL GATE',{s:22,c:C.mg,f:'B612 Mono, monospace'})}
     <path d="${path}" fill="none" stroke="${col}" stroke-width="6" stroke-dasharray="1400" stroke-dashoffset="1400"><animate attributeName="stroke-dashoffset" to="0" dur="1.6s" fill="freeze"/></path>
     <rect x="60" y="660" width="880" height="110" rx="8" fill="#0e1114" stroke="${col}" stroke-width="2"/>
     ${T(500,705,v===0?'At 300 ft: “GUMPS complete, Flaps (XX degrees), Stabilized.”':v===1?'Unstabilized below 300 ft AGL: go around (AFH).':'Past the first third and still floating: go around.',{s:24,c:col})}
     ${T(500,745,v===0?'Concise prompts only on final; the why in the debrief.':'Decided before the approach, not in the flare.',{s:20,c:C.dim})}`; };
  bs.forEach(b=>k.on(b,'click',()=>set(+b.dataset.v))); set(0); }
});
/* 29 WHEN TO TEACH: STERILE FLIGHT DECK */
const PHS=[['Preflight & brief','talk',1],['Taxi','quiet',0],['Takeoff & climb','quiet',0],['Cruise / practice area','talk',1],['Descent & pattern','quiet',0],['Landing','quiet',0],['Debrief','talk',1]];
S.push({ id:'sterile', title:'Know When to Teach (SKWPA)', part:'K5b · Best practices', lamp:'K5',
src:'AIH 8083-9B p. 9-9 (Sterile Flight Deck Rule: 14 CFR 121.542 critical phases are taxi, takeoff, landing and all other operations below 10,000 ft except cruise; instructors teach and model it), p. 10-8 (don’t teach at an inappropriate time) · SKWPA is a memory aid (not FAA wording)',
html:()=>`<div class="row"><div class="col" style="width:840px">
 <h2 class="t sm in">Teach in cruise; keep critical phases quiet</h2>
 ${pts(['<b style="color:#ffb020">S</b>terile cockpit: 121.542 is the airline rule. Critical phases are taxi, takeoff, landing, and all operations below 10,000 ft except cruise. The AIH says instructors should model it','<b style="color:#ffb020">K</b>now when to stay quiet: don’t teach at an inappropriate time, such as takeoff technique while entering the runway'],'sm')}
</div>
<div class="col grow" style="padding-top:20px"><div class="in d2" style="display:flex;flex-direction:column;gap:10px">${PHS.map((p,i)=>`<div style="display:flex;align-items:center;gap:16px"><span style="width:300px;font-size:24px">${p[0]}</span><div style="flex:1;height:44px;border-radius:6px;background:${p[2]?'#0d2a19':'#2a1d05'};border:2px solid ${p[2]?C.gn:C.am};display:flex;align-items:center;padding:0 16px;font:700 20px 'B612 Mono';color:${p[2]?C.gn:C.am}" data-p="${i}">${p[2]?'TEACH':'ESSENTIAL ONLY'}</div></div>`).join('')}</div>
<div class="panel in d4" style="margin-top:20px;font-size:24px" id="stx">The AIH: the rule grew out of airline accidents, but it holds true for the entire aviation community. Pilots improve safety significantly by reducing distractions in critical phases.</div></div></div>`,
init(el,k){ const ps=[...el.querySelectorAll('[data-p]')]; let i=0; k.every(1200,()=>{ ps.forEach((p,j)=>p.style.boxShadow=j===i?`0 0 22px ${PHS[j][2]?C.gn:C.am}`:'none'); i=(i+1)%ps.length; }); }
});
S.push({ id:'sterile2', title:'Know When to Teach: Corrections and Anticipation', part:'K5b · Best practices', lamp:'K5',
src:'AIH 8083-9B p. 10-9 (concise prompting; anticipate potential landing errors, e.g., a 180° power-off approach), p. 1-4 (personal minimums) · SKWPA is a memory aid (not FAA wording)',
html:()=>`<h2 class="t sm in">Keep corrections short, and expect the error before it happens</h2>
<div class="grid3" style="gap:22px;margin-top:20px">${[['W','When a correction is needed','The AIH: excessive coaching on final can cause missed radio transmissions and less attention to collision avoidance. Use concise prompting; the why comes in the debrief.','c'],['P','Personal minimums','Know them, and don’t train near them: next slide.','a'],['A','Anticipate likely errors','The AIH: anticipate potential landing errors, for example during a 180° power-off approach, so the correction is ready before it is needed.','g']].map((c,i)=>`<div class="card in d${i+1}" style="min-height:440px;padding:26px 28px;border-top:5px solid ${C[c[3]==='c'?'cy':c[3]==='a'?'am':'gn']}"><span style="font:700 110px/1 'Chakra Petch';color:${C[c[3]==='c'?'cy':c[3]==='a'?'am':'gn']}">${c[0]}</span><h3 style="margin:14px 0 12px">${c[1]}</h3><p style="font-size:25px;line-height:1.42">${c[2]}</p></div>`).join('')}</div>`});

/* 15 PERSONAL MINIMUMS: crosswind */
S.push({ id:'permin', title:'Personal Minimums: Don’t Train Near Them', part:'K5b · Best practices', lamp:'K5',
src:'AIH 8083-9B p. 1-4 (personal minimums example: 10 kt of crosswind experience; 15 kt maximum crosswind component in the AFM) · POH PA-28-181 (VB-2960) 4.3(f) p. 4-2: max demonstrated crosswind 17 KTS; 2.35 p. 2-21: placard DEMO X-WIND 17 KTS, and the note under it: not limitations',
html:()=>`<h2 class="t sm in">A personal minimum is stricter than what the airplane demonstrated</h2>
<p class="lead in d1" style="font-size:27px;margin-bottom:24px">A personal minimum is a limit set by your own experience, stricter than what the regulations or the airplane allow.</p>
<div class="grid3" style="gap:22px">${[['10','kt','AIH example: the crosswind the pilot has actually flown. That is the personal limitation until more training with a flight instructor.','gn'],['15','kt','AIH example: the maximum crosswind component listed in that aircraft’s AFM.','am'],['17','KTS','Our POH: maximum demonstrated crosswind (also on a placard in full view of the pilot). The POH note: demonstrated values are not limitations.','rd']].map((c,i)=>`<div class="panel in d${i+2}" style="text-align:center;padding:28px 30px;border-color:${C[c[3]]}"><div style="font:700 130px/1 'Chakra Petch';color:${C[c[3]]}">${c[0]}<small style="font-size:40px;margin-left:8px">${c[1]}</small></div><p style="font-size:24px;line-height:1.42;margin:18px 0 0">${c[2]}</p></div>`).join('')}</div>`});
S.push({ id:'permin2', title:'Personal Minimums: Check the Crosswind Component', part:'K5b · Best practices', lamp:'K5',
src:'POH PA-28-181 (VB-2960) 4.3(f) p. 4-2: max demonstrated crosswind 17 KTS · AIH 8083-9B p. 1-4 (personal limitation), p. 10-9 (strong winds: the instructor needs sufficient skill) · crosswind component = wind × sin(angle), calculated',
html:()=>`<div class="row"><div class="col" style="width:760px">
 <h2 class="t sm in">Compute the crosswind, then hold to the personal minimum</h2>
 ${pts(['Crosswind component = wind speed × sine of the angle between wind and runway (calculated)','Compare it with the personal minimum first, then with the airplane’s demonstrated 17 KTS','Instructing in strong winds: the AIH says the instructor should have the skill sufficient to deal with the wind conditions'],'xs')}
 <div class="panel in d5" style="margin-top:10px"><div class="ctl" style="gap:18px;font-size:22px">
  <label>Runway <select id="rw">${[...Array(36)].map((_,i)=>`<option value="${(i+1)*10}"${i===5?' selected':''}>${String(i+1).padStart(2,'0')}</option>`).join('')}</select></label>
  <label>Wind from <select id="wd">${[...Array(36)].map((_,i)=>`<option value="${(i+1)*10}"${i===9?' selected':''}>${String((i+1)*10).padStart(3,'0')}°</option>`).join('')}</select></label></div>
  <div style="font-size:22px;color:#8a96a3;margin-top:8px">Wind speed <b id="wsv" style="color:#e9eef2"></b></div><input type="range" id="ws" min="0" max="30" value="14">
  <div style="font-size:22px;color:#8a96a3">Personal minimum <b id="pmv" style="color:#e9eef2"></b></div><input type="range" id="pm" min="5" max="17" value="12"></div>
</div>
<div class="fig grow"><svg viewBox="0 0 900 880" id="xw"></svg></div></div>`,
init(el,k){ const rw=el.querySelector('#rw'), wd=el.querySelector('#wd'), ws=el.querySelector('#ws'), pm=el.querySelector('#pm'), g=el.querySelector('#xw');
  const up=()=>{ const R=+rw.value, W=+wd.value, V=+ws.value, P=+pm.value; el.querySelector('#wsv').textContent=V+' kt'; el.querySelector('#pmv').textContent=P+' kt';
    const ang=(W-R)*Math.PI/180, xw=Math.abs(V*Math.sin(ang)), hw=V*Math.cos(ang);
    const col = xw>17?C.rd : xw>P?C.rd : C.gn;
    const msg = xw>17?'Beyond what was demonstrated in this airplane':xw>P?'Above the personal minimum: don’t go':'Within the personal minimum';
    let s=`<g transform="translate(450 360)"><rect x="-50" y="-300" width="100" height="600" fill="#1b2027" stroke="#3a434e" stroke-width="3"/><path d="M0 -270V270" stroke="#e9eef2" stroke-width="4" stroke-dasharray="30 24"/>${T(0,270,String(R/10).padStart(2,'0'),{s:40,f:'B612 Mono, monospace'})}
      <g transform="rotate(${W-R})"><path d="M0 -330V-150" stroke="${C.cy}" stroke-width="10"/><path d="M-24 -180L0 -140L24 -180z" fill="${C.cy}"/></g></g>`;
    const bar=(y,lab,val,max,c)=>`${T(80,y-10,lab,{s:22,a:'start',c:C.dim,f:'B612 Mono, monospace'})}<rect x="80" y="${y}" width="740" height="34" rx="4" fill="#14181d" stroke="#2c333c"/><rect x="80" y="${y}" width="${Math.min(1,val/max)*740}" height="34" rx="4" fill="${c}"/>${T(830,y+28,val.toFixed(0)+' kt',{s:24,a:'end',c:'#fff',f:'B612 Mono, monospace'})}`;
    s+=bar(720,'CROSSWIND COMPONENT',xw,30,col)+`<path d="M${80+17/30*740} 708V766" stroke="${C.rd}" stroke-width="4"/>${T(80+17/30*740,700,'17 DEMO',{s:18,c:C.rd,f:'B612 Mono, monospace'})}<path d="M${80+P/30*740} 708V766" stroke="${C.am}" stroke-width="4"/>${T(80+P/30*740,790,'PERSONAL MIN',{s:18,c:C.am,f:'B612 Mono, monospace'})}`;
    s+=T(450,850,msg,{s:26,c:col})+T(450,680,(hw>=0?'Headwind ':'Tailwind ')+Math.abs(hw).toFixed(0)+' kt',{s:22,c:C.dim,f:'B612 Mono, monospace'});
    g.innerHTML=s; };
  [rw,wd].forEach(x=>k.on(x,'change',up)); [ws,pm].forEach(x=>k.on(x,'input',up)); up(); }
});
/* ---------- PART 4 ---------- */
S.push(divider('d4','S','Part 4','Model it,<br><span style="color:#39e07a">every flight</span>','Positive exchange of flight controls · collision avoidance while instructing · coordinated flight · no unnecessary distractions · continuous awareness','S3'));

/* 31 POSITIVE EXCHANGE */
const PEX=[[['INSTRUCTOR','“You have the flight controls.”','c'],['LEARNER','“I have the flight controls.”','g'],['INSTRUCTOR','“You have the flight controls.”','c']],
 [['LEARNER','“You have the flight controls.”','g'],['INSTRUCTOR','“I have the flight controls.”','c'],['LEARNER','“You have the flight controls.”','g']]];
const PXV=['the learner has the controls','the instructor has the controls'];
S.push({ id:'pex', title:'Positive Exchange of Flight Controls', part:'S3d · Positive exchange', lamp:'S',
src:'AFH FAA-H-8083-3C p. 1-16 (three-step exchange; visual check; returning control uses the same procedure) · AIH 8083-9B p. 9-8 (accidents from misunderstanding about who had control), p. 9-9, Fig. 9-8 (“There should never be any doubt about who is flying the aircraft”; take the controls and calmly announce “I have the flight controls”)',
html:()=>`<div class="row"><div class="col" style="width:780px">
 <h2 class="t sm in">Never any doubt about who is flying</h2>
 ${pts(['There must never be any doubt about who is flying','Three steps, every time, out loud, with a <b>visual check</b>','Returning control: the learner uses the same three steps and keeps flying until the instructor says “I have the flight controls”','Taking over when necessary: take the controls and calmly announce “I have the flight controls.” Numerous accidents have come from misunderstanding about who had control'],'xs')}
 <div class="ctl in d6" style="margin-top:14px"><button class="btn on" data-x="0">Handing over</button><button class="btn" data-x="1">Returning control</button></div>
</div>
<div class="fig grow"><div id="pxb" style="position:absolute;inset:20px 0;display:flex;flex-direction:column;gap:22px;justify-content:center"></div></div></div>`,
init(el,k){ const b=el.querySelector('#pxb'), xs=[...el.querySelectorAll('[data-x]')]; let run=0;
  const play=v=>{ const my=++run; xs.forEach((x,j)=>x.classList.toggle('on',j===v)); b.innerHTML=''; PEX[v].forEach((p,i)=>{ k.after(i*1300,()=>{ if(my!==run) return; const d=document.createElement('div'); d.style.cssText=`align-self:${p[0]==='LEARNER'?'flex-end':'flex-start'};max-width:80%;padding:24px 30px;border-radius:14px;background:#0e1114;border:3px solid ${p[2]==='c'?C.cy:C.gn};font-size:38px`; d.innerHTML=`<div style="font:700 20px 'B612 Mono';color:${p[2]==='c'?C.cy:C.gn};margin-bottom:8px">${i+1} · ${p[0]}</div>${p[1]}`; b.appendChild(d); d.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:400}); }); });
    k.after(PEX[v].length*1300,()=>{ if(my!==run) return; const d=document.createElement('div'); d.style.cssText='align-self:center;font:700 28px "B612 Mono";color:#ffb020;display:flex;gap:16px;align-items:center'; d.innerHTML=`<span class="ann a" style="flex:none;white-space:nowrap">VISUAL CHECK</span> ${PXV[v]}`; b.appendChild(d); d.animate([{opacity:0},{opacity:1}],{duration:400}); }); };
  xs.forEach((x,j)=>k.on(x,'click',()=>play(j))); play(0); }
});

/* 33 COORDINATED FLIGHT */
S.push({ id:'coord', title:'Coordinated Flight: Model It on Every Maneuver', part:'S3c · Coordinated flight', lamp:'S',
src:'AFH FAA-H-8083-3C Glossary (coordinated flight: “application of all appropriate flight and power controls to prevent slipping or skidding”; inclinometer) · AIH 8083-9B p. 8-6 (learners see the instructor as a role model whose habits they attempt to imitate)',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">Fly every demonstration coordinated: learners copy what you do</h2>
 ${pts(['The AFH: coordinated flight is using all the flight and power controls to prevent slipping or skidding','The inclinometer’s ball shows it','Fly every demonstration coordinated, not only the ones about coordination: the AIH says learners see the instructor as a role model whose habits they attempt to imitate','Move the rudder slider in this steady turn and center the ball'],'xs')}
 <div class="panel in d5"><div style="font-size:22px;color:#8a96a3">Rudder</div><input type="range" id="rd" min="-100" max="100" value="-45"><div class="read" id="rdr"></div></div>
</div>
<div class="fig grow"><svg viewBox="0 0 800 800" id="ball"></svg></div></div>`,
init(el,k){ const s=el.querySelector('#rd'), g=el.querySelector('#ball'), r=el.querySelector('#rdr'); const need=15;
  const up=()=>{ const v=+s.value, off=Math.max(-1,Math.min(1,(need-v)/80)), ok=Math.abs(off)<.08; const bx=400+off*150;
    g.innerHTML=`<rect x="120" y="300" width="560" height="200" rx="100" fill="#0e1114" stroke="#3a434e" stroke-width="4"/><path d="M150 360 Q400 470 650 360" fill="none" stroke="#2c333c" stroke-width="70" stroke-linecap="round"/><path d="M370 340V470M430 340V470" stroke="#e9eef2" stroke-width="5"/><circle cx="${bx}" cy="${415-Math.pow(off,2)*40}" r="30" fill="${ok?C.gn:C.am}"/>${T(400,200,ok?'COORDINATED':'NOT COORDINATED',{s:40,c:ok?C.gn:C.am,f:'Chakra Petch, sans-serif'})}${T(400,600,'steady turn, constant bank',{s:24,c:C.dim})}`;
    r.innerHTML=ok?'<span class="g">Ball centered</span>':'<span class="y">Ball off center: adjust rudder</span>'; };
  k.on(s,'input',up); up(); }
});

/* 32 COLLISION AVOIDANCE */
S.push({ id:'collision', title:'Collision Avoidance While Instructing', part:'S3a · Collision avoidance', lamp:'S',
src:'14 CFR 91.113(b) · AIH 8083-9B p. 9-11 (See and Avoid; instructors on board in 37% of midair collisions studied), p. 10-7 (both responsible for lookout), p. 10-9 · AFH 8083-3C pp. 1-10 to 1-12 (see and avoid, clearing turns)',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">Keep your eyes outside while you teach</h2>
 ${pts(['91.113(b): when weather permits, IFR or VFR, each person operating an aircraft maintains vigilance to see and avoid other aircraft','In the midair collisions the AIH cites, an instructor was on board in <b>37%</b>','Conveying a lot of information while monitoring the airplane can reduce attention to collision avoidance (AIH 10-9)','Both of us are responsible for the lookout: if learners think the instructor does all the scanning, they never build the habit','Before maneuvers: clearing turns, and short narration'],'xs')}
</div>
<div class="fig grow"><canvas id="sc"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#sc'), g=c.getContext('2d'); c.width=900; c.height=820; let tgt={a:-.6,d:300};
  k.raf(t=>{ const T0=t/1000; g.clearRect(0,0,900,820); const cx=450, cy=640;
    for(let i=0;i<9;i++){ const a0=-Math.PI+i*Math.PI/9; g.fillStyle=i%2?'#14181d':'#101317'; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,520,a0,a0+Math.PI/9); g.closePath(); g.fill(); }
    const sa=-Math.PI+((T0*0.9)%9)*Math.PI/9; g.fillStyle='#2fd6ff33'; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,520,Math.floor((sa+Math.PI)/(Math.PI/9))*Math.PI/9-Math.PI,Math.floor((sa+Math.PI)/(Math.PI/9))*Math.PI/9-Math.PI+Math.PI/9); g.closePath(); g.fill();
    g.fillStyle='#8a96a3'; g.font='700 20px "B612 Mono"'; g.textAlign='center'; g.fillText('SCAN IN SECTORS, PAUSE IN EACH',cx,60);
    tgt.d-= .4; if(tgt.d<120){ tgt={a:-Math.PI*(.15+Math.random()*.7),d:420}; }
    const tx=cx+Math.cos(tgt.a)*tgt.d, ty=cy+Math.sin(tgt.a)*tgt.d; g.fillStyle='#ffb020'; g.beginPath(); g.moveTo(tx,ty-14); g.lineTo(tx+14,ty); g.lineTo(tx,ty+14); g.lineTo(tx-14,ty); g.closePath(); g.fill(); g.fillText('TRAFFIC',tx,ty-24);
    g.fillStyle='#e9eef2'; g.beginPath(); g.moveTo(cx,cy-40); g.lineTo(cx+60,cy+10); g.lineTo(cx-60,cy+10); g.closePath(); g.fill(); g.textAlign='start'; }); }
});

/* 34 DISTRACTIONS AND AWARENESS */
S.push({ id:'distract', title:'Avoid Unnecessary Distractions; Keep the Big Picture', part:'S3b · S3e · Distractions and awareness', lamp:'S',
src:'AIH 8083-9B p. 9-9 (NTSB statistics: most stall/spin accidents occurred with attention diverted; 60% during takeoff and landing; 20% preceded by engine failure; sterile flight deck: reducing distractions during critical phases of flight) · FAA-S-ACS-25 FI.I.F.S3b, S3e',
html:()=>`<h2 class="t sm in">Most stall/spin accidents came with attention diverted: cut distractions</h2>
<div class="row" style="gap:40px"><div class="col grow">
 <div style="display:flex;gap:24px" class="in d1">
  <div class="panel" style="flex:1;text-align:center"><div style="font:700 110px/1 'Chakra Petch';color:#ff4d4d" id="n60">0%</div><p style="font-size:24px;margin:10px 0 0">of stall/spin accidents (NTSB statistics in the AIH) were during takeoff and landing</p></div>
  <div class="panel" style="flex:1;text-align:center"><div style="font:700 110px/1 'Chakra Petch';color:#ffb020" id="n20">0%</div><p style="font-size:24px;margin:10px 0 0">were preceded by an engine failure</p></div></div>
 <p class="lead in d2" style="margin-top:20px;font-size:27px">The AIH: most of those accidents happened when the pilot’s attention was diverted.</p></div>
<div class="col" style="width:760px">${pts(['<b>S3b</b>: no unnecessary distractions. The AIH: reducing distractions during critical phases of flight improves safety significantly (sterile flight deck)','<b>S3e</b>: continuous awareness of the airplane’s dynamic state and its position in the National Airspace System','Know where you are relative to airspace, terrain and the practice-area boundaries at all times'],'sm')}</div></div>`,
init(el,k){ const a=el.querySelector('#n60'), b=el.querySelector('#n20'); let i=0; k.every(30,()=>{ i=Math.min(60,i+1); a.textContent=i+'%'; b.textContent=Math.min(20,Math.round(i/3))+'%'; }); }
});

/* ---------- PART 5 ---------- */
S.push(divider('d5','K6','Part 5','Decisions:<br><span style="color:#39e07a">ADM, CRM, SRM</span>','DECIDE · the 5Ps · crew and single-pilot resource management · obstacles to SA · hazardous attitudes · stress and workload','K6 · R3'));

/* 36 ADM */
S.push({ id:'adm', title:'ADM, CRM and SRM', part:'K6 · ADM', lamp:'K6',
src:'PHAK 8083-25C pp. 2-1 to 2-2 (ADM; CRM “effective use of all available resources: human resources, hardware, and information”) · AIH 8083-9B pp. 1-15, 1-19',
html:()=>`<h2 class="t sm in">ADM is the decision; CRM and SRM are how you use every resource</h2>
<div class="grid3" style="margin-top:20px">
 ${card('ADM','A systematic approach to the mental process pilots use to determine the best course of action in a given set of circumstances. It’s what all the tools serve.','t2',1,'min-height:420px')}
 ${card('CRM','Crew resource management: the effective use of all available resources (human resources, hardware and information). Developed for crews; the skills carry over to everyone.','',2,'min-height:420px')}
 ${card('SRM','Single-pilot resource management: the art and science of managing all the resources, on board and outside, available to a single pilot before and during flight, to ensure the successful outcome of the flight.','s2',3,'min-height:420px')}
</div>`});

/* 37 DECIDE */
const DEC=[['D','Detect (the problem)','Recognize that a change occurred, or that an expected change did not occur. PHAK example: on final in a twin, a simulated right engine failure; the change detected was a yaw.'],['E','Estimate (the need to react)','Judge how much the problem matters now. On final, the yaw warranted a prompt solution. The same problem (an open cabin door) is minor on a clear day and a higher risk in IMC with a new clearance.'],['C','Choose (a course of action)','Determine the desirable outcome and choose a course of action. For the simulated engine failure: safely land the airplane.'],['I','Identify (solutions)','Formulate a plan that leads to the objective; sometimes only one course is available. Do not become fixated on the process to the exclusion of making a decision.'],['D','Do (the necessary actions)','Select the most suitable solution for the situation and carry it out.'],['E','Evaluate (the effect of the action)','After implementing a solution, evaluate whether the decision was correct. If it does not give the desired results, repeat the process.']];
S.push({ id:'decide', title:'The DECIDE Model', part:'K6 · ADM', lamp:'K6',
src:'PHAK 8083-25C pp. 2-18 to 2-20 (DECIDE: Detect, Estimate, Choose, Identify, Do, Evaluate; Piper Apache and open-cabin-door examples), Fig. 2-14 p. 2-19',
html:()=>`<h2 class="t sm in">DECIDE turns a changed situation into a deliberate decision</h2>
<div class="in d1" style="display:flex;gap:10px;margin:10px 0 26px">${DEC.map(d=>`<button class="btn" data-t="1" style="flex:1;min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px"><span style="font:700 56px/1 'Chakra Petch'">${d[0]}</span><span style="font-size:20px">${d[1]}</span></button>`).join('')}</div>
<div class="panel in d2" id="dcx" style="min-height:260px"></div>
`,
init(el,k){ tabs(el,k,DEC,'#dcx','[data-t]',d=>`<div style="font:700 44px 'Chakra Petch';color:#39e07a">${d[1]}</div><p style="font-size:30px;line-height:1.42;margin:14px 0 0">${d[2]}</p>`); }
});

/* 38 5P */
const FP=[['Plan','The mission: cross-country planning, weather, route, fuel, publications currency. Review and update it several times during the flight.'],['Plane','Mechanical and cosmetic issues, plus database currency, automation status and emergency backup systems.'],['Pilot','Late night, fatigue and sustained flight above 5,000 ft can make the pilot less discerning and more accepting, just as the critical phase approaches.'],['Passengers','They sit within arm’s reach and their goals enter the decision loop. Involve them; a factual description of the risks may lead them to choose an airline ticket or a rental car.'],['Programming','Displays, GPS and autopilot can capture attention for long periods: plan when and where to program, and when not to.']];
const DP=['Preflight','Before takeoff','Midpoint (hourly if over 2 hours)','Before descent','Before the final fix or pattern entry'];
S.push({ id:'fivep', title:'The 5Ps at Decision Points', part:'K6 · SRM', lamp:'K6',
src:'AIH 8083-9B pp. 1-16 to 1-18 (5P check: Plan, Plane, Pilot, Passengers, Programming; decision points: preflight, pretakeoff, hourly or midpoint, predescent, before the final approach fix or pattern entry)',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">Run the 5Ps at every decision point</h2>
 <div class="col in d2" style="gap:10px;margin-top:10px">${FP.map(f=>`<div class="panel" style="padding:12px 18px;font-size:23px;line-height:1.35"><b style="color:#39e07a;font-family:'Chakra Petch';font-size:28px">${f[0]}</b> · ${f[1]}</div>`).join('')}</div>
</div>
<div class="fig grow"><canvas id="fpc"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#fpc'), g=c.getContext('2d'); c.width=900; c.height=820;
  k.raf(t=>{ const p=((t/1000)%10)/10; g.clearRect(0,0,900,820);
    const P=x=>[60+x*780, x<.15?640: x<.35?640-(x-.15)/.2*360: x<.7?280: 280+(x-.7)/.3*360];
    g.strokeStyle='#ff4fd8'; g.lineWidth=5; g.beginPath(); for(let x=0;x<=1;x+=.01){ const [a,b]=P(x); x?g.lineTo(a,b):g.moveTo(a,b);} g.stroke();
    const xs=[.05,.15,.52,.7,.9]; g.font='700 20px "B612 Mono"'; g.textAlign='center';
    xs.forEach((x,i)=>{ const [a,b]=P(x); const hit=Math.abs(p-x)<.04; g.fillStyle=hit?'#39e07a':'#14181d'; g.strokeStyle='#39e07a'; g.lineWidth=3; g.beginPath(); g.arc(a,b,hit?22:16,0,7); g.fill(); g.stroke(); g.fillStyle=hit?'#39e07a':'#8a96a3'; const LB=[[['Preflight'],0,50,'center',[0,-40,'center']],[['Before takeoff'],26,8,'left',[-30,-40,'right']],[['Midpoint','(hourly if over 2 hours)'],0,-64,'center',[0,-112,'center']],[['Before descent'],30,-6,'left',[30,-34,'left']],[['Before the final fix','or pattern entry'],-30,14,'right',[28,8,'left']]][i]; g.textAlign=LB[3]; LB[0].forEach((s,j)=>g.fillText(s,a+LB[1],b+LB[2]+j*24)); if(hit){ g.textAlign=LB[4][2]; g.fillText('5P CHECK',a+LB[4][0],b+LB[4][1]); } g.textAlign='center'; });
    const [ax,ay]=P(p); g.fillStyle='#e9eef2'; g.beginPath(); g.arc(ax,ay,10,0,7); g.fill(); g.textAlign='start'; }); }
});

/* 39 CRM */
const CRMC=[['What CRM is','PHAK','Training focused on the effective use of all available resources (human resources, hardware and information) supporting ADM, to facilitate crew cooperation and improve decision-making. The AIH: the application of team management concepts in the flight deck.','c'],
 ['Who it includes','AIH glossary','Pilots, dispatchers, cabin crewmembers, maintenance personnel, air traffic controllers: everyone routinely involved in the decisions to operate a flight safely. It includes single pilots, as in most general aviation aircraft.','a'],
 ['Crew pilots flying alone','AIH p. 10-6','Many professional pilots operate as a crew and train at Part 142 centers, where instructors work with CRM and concepts such as threat and error management (TEM). Flying their own aircraft single-pilot, without their employer’s support, their risk management may need adaptation: emphasize it in their training.','m'],
 ['Single pilot: SRM','PHAK p. 2-4 · AIH pp. 1-15, 1-17','Many CRM principles apply to single-pilot flying and led to SRM. Using ATC and Flight Service replicates the principles of CRM. One key difference: passengers sit within arm’s reach and their goals enter the pilot’s decisions.','g']];
S.push({ id:'crm', title:'CRM or SRM, as Appropriate', part:'K6 · CRM and SRM', lamp:'K6',
src:'PHAK 8083-25C pp. 2-2, 2-4 · AIH 8083-9B Glossary (crew resource management), p. 1-15 (SRM; ATC and FSS replicate CRM), p. 1-17 (passengers: a key difference between CRM and SRM), p. 10-6 (professional pilots, Part 142, TEM)',
html:()=>`<h2 class="t sm in">CRM where there is a crew, SRM when one pilot flies: teach the one that fits</h2>
<div class="grid2" style="gap:18px;margin-top:6px">${CRMC.map((c,i)=>`<div class="card in d${i+1}" style="padding:20px 24px;border-left:6px solid ${C[c[3]==='c'?'cy':c[3]==='a'?'am':c[3]==='m'?'mg':'gn']}"><h3 style="margin:0 0 4px;color:${C[c[3]==='c'?'cy':c[3]==='a'?'am':c[3]==='m'?'mg':'gn']}">${c[0]}</h3><div style="font:700 16px 'B612 Mono';color:#8a96a3;margin-bottom:8px">${c[1].toUpperCase()}</div><p style="font-size:23px">${c[2]}</p></div>`).join('')}</div>`});

/* 40 SRM */
const SRM=[['ADM','A systematic approach to the mental process used to consistently determine the best course of action in response to a given set of circumstances (AIH p. 1-19).'],['Risk management','A decision-making process to systematically identify hazards, assess the degree of risk, and determine the best course of action (AIH p. 1-19).'],['Task management','Managing the many concurrent tasks: initiate, monitor, prioritize, allocate resources, interrupt and resume, terminate (AIH p. 1-18).'],['Automation management','Controlling and navigating by means of the automated systems; knowing when to use it and when not to (AIH p. 1-19).'],['CFIT awareness','Controlled flight into terrain awareness, one of the SRM concepts the AIH lists (p. 1-15).'],['Situational awareness','The accurate perception and understanding of all the factors and conditions within the four fundamental risk elements (AIH p. 1-13).']];
S.push({ id:'srm', title:'SRM: The Single Pilot Still Has Resources', part:'K6 · SRM', lamp:'K6',
src:'AIH 8083-9B p. 1-15 (SRM components; ATC and FSS replicate CRM), p. 1-26 (delegate, autopilot, ATC), p. 1-13 (SA), p. 1-18 (task management), p. 1-19 (ADM, RM, automation management)',
html:()=>`<div class="row"><div class="col" style="width:760px">
 <h2 class="t sm in">Alone in the cockpit you still have ATC, FSS and automation</h2>
 ${pts(['Almost all of our instruction is single-pilot, so SRM is what learners build flight after flight','Outside resources count: ATC and Flight Service; tasks can be delegated to another pilot or a passenger, or to the autopilot','The AIH: using ATC and FSS this way replicates the principles of CRM','Overloaded? Stop, think, slow down, prioritize, and ask ATC for help (AIH 1-26)'],'sm')}
</div>
<div class="fig grow"><svg viewBox="0 0 900 820" id="srg">${SRM.map((s,i)=>{ const a=-Math.PI/2+i*Math.PI/3, x=450+Math.cos(a)*290, y=410+Math.sin(a)*290; return `<g data-i="${i}" style="cursor:pointer"><path d="M450 410L${x} ${y}" stroke="#2c333c" stroke-width="3"/><circle cx="${x}" cy="${y}" r="92" fill="#0e1114" stroke="#2fd6ff" stroke-width="3"/>${T(x,y+8,s[0].split(' ')[0],{s:24,f:'Chakra Petch, sans-serif'})}${s[0].includes(' ')?T(x,y+36,s[0].split(' ').slice(1).join(' '),{s:20,c:C.dim}):''}</g>`; }).join('')}<circle cx="450" cy="410" r="80" fill="#14181d" stroke="#39e07a" stroke-width="4"/>${T(450,420,'SRM',{s:40,c:C.gn,f:'Chakra Petch, sans-serif'})}</svg>
 <div id="srx" style="position:absolute;left:0;right:0;bottom:-6px;text-align:center;font-size:21px;line-height:1.3;color:#cfd8e0;background:#0b0d10e6;border-radius:8px;padding:4px 10px"></div></div></div>`,
init(el,k){ const x=el.querySelector('#srx'); el.querySelectorAll('#srg [data-i]').forEach(g=>k.on(g,'click',()=>{ const s=SRM[+g.dataset.i]; x.innerHTML=`<b style="color:#2fd6ff">${s[0]}:</b> ${s[1]}`; })); x.innerHTML='<span class="dim">Tap a component</span>'; }
});

/* 41 OBSTACLES TO SA */
const OSA=[['Distraction','From inside or outside: a passenger, a busy frequency, the avionics. It pulls attention from flying the airplane. Many flight deck distractions begin as a minor problem.'],
 ['Fatigue','Impairs alertness and performance; the only effective treatment is adequate sleep. IMSAFE catches it before the flight.'],
 ['Complacency','Things going smoothly lowers vigilance. Harder to spot than fatigue, because everything seems fine; the AIH warns redundant advanced avionics can encourage it.'],
 ['Work overload','More tasks than the pilot can handle; task saturation means decisions on incomplete information. Stop, think, slow down, prioritize; delegate, use the autopilot or ATC.'],
 ['Stress','Fatigue, stress or work overload can make the pilot fixate on one item instead of the whole flight situation.']];
S.push({ id:'osa', title:'Obstacles to Maintaining Situational Awareness (DFCWS)', part:'K6 · R2', lamp:'K6',
src:'AIH 8083-9B pp. 1-13 to 1-14 (obstacles: fatigue, stress and work overload, distraction, complacency; advanced avionics and complacency), pp. 1-25 to 1-26 (work overload) · DFCWS is a memory aid (not FAA wording)',
html:()=>`<div class="row"><div class="col" style="width:860px">
 <h2 class="t sm in">Five things erode awareness; fixation follows</h2>
 <p class="lead in d1" style="font-size:25px">The AIH names fatigue, stress and work overload, distraction, and complacency. Taught here as five: <b>DFCWS</b>, a memory aid. Tap a lamp.</p>
 <div class="panel in d2" id="osx" style="margin-top:16px;min-height:330px;font-size:25px;line-height:1.4"></div>
</div>
<div class="col grow" style="gap:16px;padding-top:30px">${OSA.map((o,i)=>`<button class="ann a" data-i="${i}" style="height:96px;font-size:30px;width:100%;cursor:pointer">${o[0].toUpperCase()}</button>`).join('')}</div></div>`,
init(el,k){ const x=el.querySelector('#osx'), bs=[...el.querySelectorAll('[data-i]')]; const set=i=>{ bs.forEach((b,j)=>{ b.classList.toggle('r',j===i); b.classList.toggle('a',j!==i); }); x.innerHTML=`<b style="color:#ff4d4d">${OSA[i][0]}</b>: ${OSA[i][1]}`; }; bs.forEach(b=>k.on(b,'click',()=>set(+b.dataset.i))); set(0); }
});

/* 42 HAZARDOUS ATTITUDES */
const HA=[['Resignation','“What’s the use?”','I’m not helpless. I can make a difference.',''],['Anti-authority','“Don’t tell me.”','Follow the rules. They are usually right.','RMH (2022) wording: “Follow the rules. They help prevent accidents.”'],['Macho','“I can do it.”','Taking chances is foolish.',''],['Impulsivity','“Do it quickly.”','Not so fast. Think first.',''],['Invulnerability','“It won’t happen to me.”','It could happen to me.','']];
S.push({ id:'attitudes', title:'Hazardous Attitudes and Their Antidotes (RAMII)', part:'R3 · Human behavior', lamp:'R',
src:'PHAK 8083-25C p. 2-5, Fig. 2-4 · RMH 8083-2A Fig. 3-2 (anti-authority antidote wording) · AIH 8083-9B pp. 1-22 to 1-23 (recognize and correct immediately) · FAA-S-ACS-25 FI.I.F.R3 · RAMII is a memory aid (not FAA wording)',
html:()=>`<div class="row"><div class="col" style="width:700px">
 <h2 class="t sm in">Catch the thought; answer it with the antidote</h2>
 ${pts(['Five dangerous mindsets. Recognize the thought, label it, answer it with the antidote. Memory aid: <b>RAMII</b>','The AIH: when an instructor notices one, address it right away'],'xs')}
</div>
<div class="col grow" style="gap:12px">${HA.map((h,i)=>`<div class="card in d${i+2}" style="padding:16px 22px"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="margin:0">${h[0]}</h3><span style="font-size:26px;color:#ffb020">${h[1]}</span></div><p class="ant" style="color:#39e07a;font-size:26px;margin-top:8px">→ “${h[2]}”${h[3]?`<br><span class="dim" style="font-size:20px">${h[3]}</span>`:''}</p></div>`).join('')}</div></div>`
});

/* 43 STRESS CURVE */
S.push({ id:'stress', title:'Stress and Performance', part:'K6 · Stress', lamp:'K6',
src:'AIH 8083-9B p. 1-23 (“Stress is the body’s response to demands placed upon it”; a certain amount keeps a person alert and prevents complacency; effects are cumulative; performance rises, peaks, then falls off rapidly) · PHAK 8083-25C p. 2-21 · the curve is an illustration',
html:()=>`<div class="row"><div class="col" style="width:780px">
 <h2 class="t sm in">Some stress sharpens performance; too much makes it fall off fast</h2>
 ${pts(['The AIH: stress is the body’s response to demands placed upon it. Recognizing and coping with it is an ADM tool','A certain amount keeps a person alert and prevents complacency','Performance generally rises with stress, peaks, then falls off rapidly once stress exceeds the ability to cope','The effects are cumulative, and stress can impair decision-making in flight'],'xs')}
 <div class="panel in d5" style="margin-top:12px"><div style="font-size:22px;color:#8a96a3">Stress level</div><input type="range" id="sl" min="0" max="100" value="45"><div class="read" id="slr"></div></div>
</div>
<div class="fig grow"><canvas id="stc"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#stc'), g=c.getContext('2d'); c.width=900; c.height=760; const s=el.querySelector('#sl'), r=el.querySelector('#slr');
  const f=x=>Math.exp(-Math.pow((x-45)/24,2));
  k.raf(()=>{ const v=+s.value; g.clearRect(0,0,900,760); const X=x=>80+x/100*760, Y=y=>660-y*520;
    g.strokeStyle='#3a434e'; g.lineWidth=2; g.beginPath(); g.moveTo(80,80); g.lineTo(80,660); g.lineTo(860,660); g.stroke();
    g.fillStyle='#8a96a3'; g.font='700 20px "B612 Mono"'; g.fillText('STRESS →',740,700); g.save(); g.translate(46,460); g.rotate(-Math.PI/2); g.fillText('PERFORMANCE →',0,0); g.restore();
    g.fillStyle='#39e07a18'; g.fillRect(X(28),80,X(62)-X(28),580);
    g.strokeStyle='#2fd6ff'; g.lineWidth=5; g.beginPath(); for(let x=0;x<=100;x++){ const y=Y(f(x)); x?g.lineTo(X(x),y):g.moveTo(X(x),y);} g.stroke();
    const col=v<28?'#ffb020':v<=62?'#39e07a':'#ff4d4d'; g.fillStyle=col; g.beginPath(); g.arc(X(v),Y(f(v)),16,0,7); g.fill();
    r.innerHTML=v<28?'<span class="y">Too little: inattention, complacency</span>':v<=62?'<span class="g">Alert and performing</span>':'<span class="r">Overloaded: performance falling</span>'; }); }
});
/* 44 WORKLOAD */
S.push({ id:'workload', title:'Workload Management', part:'K6 · Workload', lamp:'K6',
src:'AIH 8083-9B pp. 1-25 to 1-26 (plan, prioritize and sequence; prepare during low workload; especially before Class B; first effect of high workload: working faster; when overloaded: stop, think, slow down, and prioritize; delegate, autopilot, ATC) · the graph is an illustration',
html:()=>`<div class="row"><div class="col" style="width:840px">
 <h2 class="t sm in">Prepare in the quiet part of the flight to stay under capacity</h2>
 ${pts(['Plan, prioritize and sequence. En route, have the learner explain the arrival: pattern entry, landing preparation, chart review, frequencies set, ATIS or AWOS, checklists done early','Especially important before high-density areas such as Class B airspace','Recognize overload: first the pilot works faster, then focuses on one item; task-saturated, decisions rest on incomplete information','When overloaded: <b>stop, think, slow down, and prioritize</b>. Delegate to another pilot or a passenger, use the autopilot, or ask ATC'],'xs')}
</div>
<div class="fig grow"><canvas id="wlc"></canvas>
 <div class="ctl" style="position:absolute;left:0;right:0;bottom:0;justify-content:center"><button class="btn on" data-v="1">Briefed early</button><button class="btn" data-v="0">Briefed late</button></div></div></div>`,
init(el,k){ const c=el.querySelector('#wlc'), g=c.getContext('2d'); c.width=900; c.height=720; let early=1; el.querySelectorAll('[data-v]').forEach(b=>k.on(b,'click',()=>{ early=+b.dataset.v; el.querySelectorAll('[data-v]').forEach(o=>o.classList.toggle('on',o===b)); }));
  k.raf(t=>{ g.clearRect(0,0,900,720); const X=x=>60+x*780, Y=y=>560-y*420;
    const cap=.8; g.strokeStyle='#ff4d4d'; g.setLineDash([10,8]); g.lineWidth=3; g.beginPath(); g.moveTo(60,Y(cap)); g.lineTo(840,Y(cap)); g.stroke(); g.setLineDash([]); g.fillStyle='#ff4d4d'; g.font='700 20px "B612 Mono"'; g.fillText('CAPACITY',70,Y(cap)-10);
    const w=x=>{ let base=.25+.15*Math.sin(x*6); const brief=early? Math.exp(-Math.pow((x-.35)/.06,2))*.35 : Math.exp(-Math.pow((x-.8)/.05,2))*.45; const app=Math.exp(-Math.pow((x-.82)/.08,2))*.42; return base+brief+app; };
    g.fillStyle='#2fd6ff22'; g.beginPath(); g.moveTo(X(0),Y(0)); for(let x=0;x<=1;x+=.005) g.lineTo(X(x),Y(w(x))); g.lineTo(X(1),Y(0)); g.closePath(); g.fill();
    g.strokeStyle='#2fd6ff'; g.lineWidth=4; g.beginPath(); for(let x=0;x<=1;x+=.005){ const y=Y(w(x)); x?g.lineTo(X(x),y):g.moveTo(X(x),y);} g.stroke();
    for(let x=0;x<=1;x+=.005) if(w(x)>cap){ g.fillStyle='#ff4d4d'; g.fillRect(X(x)-2,Y(w(x)),4,Y(cap)-Y(w(x))); }
    g.fillStyle='#8a96a3'; g.fillText('CRUISE',X(.3),600); g.fillText('APPROACH',X(.78),600); g.fillStyle=early?'#39e07a':'#ff4d4d'; g.fillText(early?'Briefing done in cruise: approach stays under capacity':'Briefing during the approach: over capacity',70,660); }); }
});
/* ---------- PART 6 ---------- */
/* 46 QUIZ */
/* 47 S1 PLANNER */
/* ACS COVERAGE CHECK */
function covInit(el,k){ el.querySelectorAll('[data-go]').forEach(b=>k.on(b,'click',()=>{ const i=idx(b.dataset.go); if(i>=0) DECK.go(i); })); }
function covCards(a){ return `<div class="grid2" style="gap:14px 24px">${a.map((c,i)=>`<button class="card in d${i+2}" data-go="${c[3]}" style="text-align:left;cursor:pointer;padding:16px 22px"><h3 style="margin:0 0 6px;font-size:28px"><span class="ann ${c[4]}" style="min-width:90px;height:32px;font-size:16px;margin-right:12px;vertical-align:middle">${c[0]}</span>${c[1]}</h3><p style="font-size:23px">${c[2]}</p></button>`).join('')}</div>`; }

/* 48 COMMON ERRORS */
/* 49 SUMMARY */
/* 50 REFERENCES */
DECK.start();
}

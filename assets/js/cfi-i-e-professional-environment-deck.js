{
/* ================= Teaching in a Professional Environment · CFI Area I Task E ================= */
const S = [];
const NOTES = window.__NOTES || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const card = (h,p,cls='',d=1,extra='') => `<div class="card in d${d} ${cls}" style="${extra}"><h3>${h}</h3><p>${p}</p></div>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
const T = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||'#f2efe6'}" font-size="${o.s||22}" font-weight="${o.w||700}" text-anchor="${o.a||'middle'}" font-family="${o.f||'Barlow, sans-serif'}" ${o.x||''}>${t}</text>`;
const ep = (n, big=false) => `<span class="ep${big?' big':''}">${'<i></i>'.repeat(Math.max(1,Math.min(4,n)))}</span>`;
const COL = {gold:'#d8ab4e',gold2:'#f1cf7f',teal:'#46c8b4',coral:'#ff7a66',sky:'#6aa7ff',ink:'#f2efe6',dim:'#93a0b8',violet:'#b49cff',navy:'#0a1324'};
const idx = id => S.findIndex(s=>s.id===id);
const WINGS = `<svg viewBox="0 0 120 50"><path d="M60 14c-6 0-9 4-9 9s3 9 9 9 9-4 9-9-3-9-9-9z" fill="#d8ab4e"/><path d="M50 22C38 12 18 10 2 12c10 4 18 8 26 12-8 0-16 2-22 4 10 2 22 2 32-2-6 3-10 6-12 10 10-2 18-6 24-12zM70 22c12-10 32-12 48-10-10 4-18 8-26 12 8 0 16 2 22 4-10 2-22 2-32-2 6 3 10 6 12 10-10-2-18-6-24-12z" fill="#d8ab4e" opacity=".85"/></svg>`;

/* ---------- deck engine ---------- */
(function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = -1, curEl = null, kill = [], busy = false;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

/* ambient: a faint logbook page, ruled columns, with one slow gold glint travelling down the rules */
const amb=document.getElementById('amb'), ac=amb.getContext('2d'); amb.width=960; amb.height=540;
function ambDraw(t){ ac.clearRect(0,0,960,540);
  ac.strokeStyle='#6aa7ff'; ac.globalAlpha=.06; ac.lineWidth=1;
  for(let y=40;y<540;y+=26){ ac.beginPath(); ac.moveTo(0,y); ac.lineTo(960,y); ac.stroke(); }
  ac.strokeStyle='#d8ab4e'; ac.globalAlpha=.07; [120,300,420,540,700,820].forEach(x=>{ ac.beginPath(); ac.moveTo(x,0); ac.lineTo(x,540); ac.stroke(); });
  const p=(t/14000)%1, y=40+Math.floor(p*19)*26, x=(t/9)%1100-70; const gr=ac.createLinearGradient(x-90,0,x+90,0); gr.addColorStop(0,'#d8ab4e00'); gr.addColorStop(.5,'#f1cf7f'); gr.addColorStop(1,'#d8ab4e00');
  ac.globalAlpha=.25; ac.strokeStyle=gr; ac.lineWidth=2; ac.beginPath(); ac.moveTo(x-90,y); ac.lineTo(x+90,y); ac.stroke(); ac.globalAlpha=1; }
let lastA=-1e9; if(RM) ambDraw(0); else (function loop(t){ if(t-lastA>60){ambDraw(t); lastA=t;} requestAnimationFrame(loop); })(0);

function ctx(){ return { every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;}, after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f)=>{el.addEventListener(ev,f); kill.push(()=>el.removeEventListener(ev,f));} }; }

function chrome(sl, i){
  let h='';
  if (sl.part && i>0 && !sl.bare) h += `<div class="kick in">${ep(sl.n||1)}<span>${sl.part}</span></div>`;
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="pg">${WINGS}<span>${i+1}</span></div>`;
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
    an(a,[{transform:'none',opacity:1},{transform:`translateX(${-s*18}%)`,opacity:0}],{duration:600});
    an(b,[{transform:`translateX(${s*18}%)`,opacity:0},{transform:'none',opacity:1}],{duration:600}).onfinish=done; return; }
  if(fx==='braid'){ const h=document.createElement('div'); h.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:34px';
    for(let i=0;i<4;i++){ const bar=document.createElement('div'); bar.style.cssText='height:46px;background:linear-gradient(90deg,#9c7426,#f1cf7f,#9c7426);box-shadow:0 0 30px #d8ab4e88;transform-origin:left'; h.appendChild(bar);
      an(bar,[{transform:'scaleX(0)'},{transform:'scaleX(1)',offset:.45},{transform:'scaleX(1)',opacity:1,offset:.6},{transform:'translateX(110%)',opacity:0}],{duration:1150,delay:i*70}); }
    fxl.appendChild(h);
    an(a,[{opacity:1},{opacity:0}],{duration:500});
    an(b,[{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:1300}).onfinish=()=>{h.remove();done();}; return; }
  an(a,[{opacity:1},{opacity:0}],{duration:350});
  an(b,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:700}).onfinish=done;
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

/* ---------- section divider ---------- */
function divider(id, n, part, big, sub, codes){
  return { id, n, part, title:`${part}: ${big.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()}`, fx:'braid', bare:true,
    html:()=>`<div class="divs">
      <div class="in" style="display:flex;align-items:center;gap:30px">${ep(n,true)}<span class="k">${part.toUpperCase()} · ${codes}</span></div>
      <h2 class="in d1">${big}</h2>
      <p class="lead in d3" style="font-size:30px;max-width:1300px">${sub}</p></div>` };
}
/* quiz helper: one question at a time, feedback with the reason */
function quizInit(el,k,Q){
  let i=0; const box=el.querySelector('#qa'), qt=el.querySelector('#qt'), qf=el.querySelector('#qf'), qn=el.querySelector('#qn');
  const show=()=>{ const [q,a,c,why]=Q[i]; qt.innerHTML=q; qn.textContent=`${i+1} / ${Q.length}`; qf.innerHTML='';
    box.innerHTML=a.map((x,j)=>`<button class="btn" data-j="${j}" style="text-align:left;font-size:25px;font-weight:600;min-height:66px">${String.fromCharCode(65+j)} · ${x}</button>`).join('');
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const j=+b.dataset.j; box.querySelectorAll('button').forEach((bb,jj)=>{ bb.style.borderColor= jj===c?'#46c8b4':(jj===j?'#ff7a66':'#34466e'); bb.style.background= jj===c?'#10302c':(jj===j?'#3a1a18':'#12203c'); });
      qf.innerHTML=(j===c?'<b class="g">Correct.</b> ':'<b class="r">Not quite.</b> ')+why; }); };
  k.on(el.querySelector('#qx'),'click',()=>{ i=(i+1)%Q.length; show(); }); k.on(el.querySelector('#qp'),'click',()=>{ i=(i-1+Q.length)%Q.length; show(); }); show();
}
const quizHTML = (title) => `<h2 class="t sm in">${title}</h2>
<div class="row"><div class="col grow">
 <div class="panel in d1" style="font-size:32px;line-height:1.35;min-height:150px" id="qt"></div>
 <div class="col in d2" id="qa" style="gap:12px"></div>
 <div class="in d3" id="qf" style="font-size:25px;line-height:1.4;color:#d6dae3;min-height:100px;max-width:1500px"></div>
 <div class="ctl in d4"><button class="btn" id="qp">‹ Previous</button><button class="btn on" id="qx">Next question ›</button><span class="dim" id="qn" style="font-size:24px"></span></div>
</div></div>`;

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
:root{--ln:#212b38;--cy:#26dcf2;--mg:#ff4fd8;--gn:#3dff8f;--am:#ffb21e;--rd:#ff4545}
/* this deck's type */
details.check>summary,.recap>ol>li,.wx table,svg.ce text,.ce .nd text{font-family:Barlow,"Segoe UI",sans-serif}
.wx thead th{font-family:"Barlow Condensed",sans-serif;font-size:22px}
.wx td.op,.wx td.res,.ce .lb text,.recap>ol>li::before,details.check>summary::before,details.check>summary::after{font-family:"JetBrains Mono",monospace}
.ce .nd text{font-size:24px}.ce .nd .sub{font-size:18px;fill:#a9b4c8}.ce .note{font-size:19px;fill:#a9b4c8}
.ce .nd.ok rect{stroke:#46c8b4;fill:#0d2420}.ce .nd.gd rect{stroke:#d8ab4e;fill:#1a1608}
/* five pillars */
.pil{display:flex;flex-direction:column;align-items:center;max-width:1500px;margin:6px auto 0;width:100%}
.pil-roof{width:100%;height:118px;clip-path:polygon(7% 100%,50% 0,93% 100%);background:linear-gradient(180deg,#f1cf7f,#d8ab4e 60%,#9c7426);display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px;font:800 34px/1 "Barlow Condensed",sans-serif;letter-spacing:.12em;color:#0a1324}
.pil-beam{width:88%;height:20px;background:#9c7426;margin-bottom:6px}
.pil-cols{display:grid;grid-template-columns:repeat(5,1fr);gap:34px;width:82%}
.pil-c{height:390px;border:0;border-radius:4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:16px;padding:24px 10px;text-align:center;background:repeating-linear-gradient(90deg,#16264b 0 18px,#1d3160 18px 22px);box-shadow:inset 0 10px 0 #2b3d66,inset 0 -10px 0 #2b3d66;transition:box-shadow .2s,transform .15s}
.pil-c:hover,.pil-c:focus-visible{box-shadow:inset 0 10px 0 #d8ab4e,inset 0 -10px 0 #d8ab4e;transform:translateY(-4px)}
.pil-c .pn{font:800 90px/.9 "Barlow Condensed",sans-serif;color:#d8ab4e}
.pil-c .ph{font:700 30px/1.15 "Barlow Condensed",sans-serif;color:#f2efe6;background:#0a1324d9;padding:8px 10px;border-radius:8px}
.pil-base{width:92%;height:52px;margin-top:6px;background:linear-gradient(180deg,#2b3d66,#16264b);border-radius:6px;display:grid;place-items:center;font:600 22px "JetBrains Mono",monospace;color:#c9b27a}
/* side-by-side verdict columns */
.vs{display:grid;grid-template-columns:1fr 1fr;gap:30px}
.vs .card p{font-size:27px}
.vs .card h3{font-size:38px}
.strip{display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-size:25px;color:#cdd3df}
.strip .tag{font-size:23px;padding:6px 14px;color:#f1cf7f}
.miss{display:grid;grid-template-columns:1fr 1fr;gap:16px 28px}
.miss details.check{max-width:none}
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
const nd=(x,y,w,h,t,sub='',cls='')=>`<g class="nd ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14"/><text y="${sub?-14:0}">${t}</text>${sub?`<text class="sub" y="20">${sub}</text>`:''}</g>`;
const ar=(d,cls='')=>`<path class="ar ${cls}" d="${d}"/>`;
const lb=(x,y,w,t,cls='')=>`<g class="lb ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="-17" width="${w}" height="34" rx="17"/><text>${t}</text></g>`;
/* a horizontal cause-and-effect chain of four boxes */
const chain4=(items,lbls,cls,aria,h=210)=>{ const xs=[190,630,1070,1510]; let s='';
  items.forEach(([t,sub,c],i)=>{ s+=nd(xs[i],h/2+25,340,118,t,sub,c); if(i<3){ s+=ar(`M${xs[i]+172} ${h/2+25}H${xs[i+1]-176}`,cls[i]||''); if(lbls[i]) s+=lb((xs[i]+xs[i+1])/2,30,Math.max(90,lbls[i].length*11+30),lbls[i],cls[i]||''); } });
  return `<svg class="ce" viewBox="0 0 1700 ${h+30}" role="img" aria-label="${aria}">${s}</svg>`; };
/* "What you now know" recap slide: three lines and one check */
function recap(id,n,title,h2,items,q,a,src){
  return { id, n, title, part:'What you now know', src,
    html:()=>`<h2 class="t sm in">${h2}</h2>
<div class="recap two in d1" style="margin-top:10px"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div>` };
}

/* FAA figure helper (figures cropped from AIH FAA-H-8083-9B) */
document.head.insertAdjacentHTML('beforeend',`<style>.ffig{margin:0;display:flex;flex-direction:column;gap:10px}.ffig .im{background:#f2efe6;border-radius:12px;padding:10px;box-shadow:0 10px 40px #0008}.ffig img{display:block;width:100%;height:auto}.ffig figcaption{font-size:20px;color:#a9b4c8;line-height:1.3}.ffig figcaption b{color:#f1cf7f}.acsr{display:flex;gap:14px;align-items:center;text-align:left;font-size:23px;line-height:1.25;padding:7px 14px;border-radius:10px;background:#0d1830;border:1px solid #26385c;cursor:pointer;color:#e8e4da;width:100%}.acsr:hover{border-color:#d8ab4e}.acsr .tag{flex:none;min-width:62px;text-align:center}.acsr.sub{margin-left:44px;width:calc(100% - 44px)}</style>`);
const FIG=(src,alt,cap,style='')=>`<figure class="ffig" style="${style}"><div class="im"><img src="img/${src}" alt="${alt}"></div><figcaption>${cap}</figcaption></figure>`;

/* =====================================================================
   1 TITLE
   ===================================================================== */
S.push({ id:'title', title:'Teaching in a Professional Environment', part:'Title', fx:'none',
html:()=>`<div class="fig" style="position:absolute;inset:0"><canvas id="tc"></canvas></div>
<div style="position:absolute;left:110px;top:150px;width:1150px">
 <div class="in" style="display:flex;align-items:center;gap:24px">${ep(4)}<span class="kick">CFI · Fundamentals of Instructing · Area I, Task E</span></div>
 <h1 class="in d1" style="font-family:'Barlow Condensed';font-size:156px;line-height:.88;letter-spacing:-.01em;margin:34px 0 26px;font-weight:800">Teaching in a<br><span class="y">Professional</span><br>Environment</h1>
 <p class="in d2" style="font-size:32px;color:#d6d2c6;margin:0;max-width:940px">The learner copies what the instructor does. Responsibilities, standards, professionalism, development and ethics are what they copy.</p>
 <svg class="in d3" viewBox="0 0 900 140" style="width:760px;height:118px;margin-top:30px"><path class="sig" d="M10 92c40-60 70-74 84-52 12 20-30 58-14 64 22 8 56-70 86-66 22 3-6 50 14 54 26 5 40-44 66-40 18 3-2 34 14 36 30 4 48-30 74-28 30 2 10 30 34 30 46 0 90-30 140-34 60-5 120 8 180 4 60-4 110-20 170-20" fill="none" stroke="#f1cf7f" stroke-width="4" stroke-linecap="round"/><path d="M10 120H880" stroke="#93a0b8" stroke-width="2" stroke-dasharray="6 8"/>${T(12,138,'INSTRUCTOR SIGNATURE · CFI NO. · EXP./RECENT EXPERIENCE',{s:15,c:'#93a0b8',a:'start',f:'JetBrains Mono, monospace',w:500})}</svg>
</div>
<div class="src">Sources: FAA-S-ACS-25 Area I Task E · AIH FAA-H-8083-9B Ch. 8 &amp; 9 · RMH FAA-H-8083-2A · PHAK FAA-H-8083-25C Ch. 1 · 14 CFR 61.189, 61.195, 61.197</div>`,
init(el,k){ const c=el.querySelector('#tc'), g=c.getContext('2d'); c.width=1920; c.height=1080;
  k.raf(t=>{ const T0=t/1000; g.clearRect(0,0,1920,1080);
    /* a big shoulder board on the right, four gold bars breathing light, a slow sweep of light across */
    const x0=1290,y0=250,w=520,h=560; g.save(); g.translate(x0,y0); g.rotate(-.08);
    const bg=g.createLinearGradient(0,0,w,0); bg.addColorStop(0,'#0f1b35'); bg.addColorStop(1,'#16264b'); g.fillStyle=bg;
    g.beginPath(); g.moveTo(0,0); g.lineTo(w*.62,0); g.quadraticCurveTo(w,h*.02,w,h*.5); g.quadraticCurveTo(w,h*.98,w*.62,h); g.lineTo(0,h); g.closePath(); g.fill(); g.strokeStyle='#2b3d66'; g.lineWidth=3; g.stroke();
    for(let i=0;i<4;i++){ const yy=110+i*95; const gr=g.createLinearGradient(30,0,w*.8,0); gr.addColorStop(0,'#7d5c1c'); gr.addColorStop(.5,'#f1cf7f'); gr.addColorStop(1,'#7d5c1c'); g.fillStyle=gr; g.globalAlpha=.85+.15*Math.sin(T0*1.4+i); g.fillRect(36,yy,w*.74,40);
      g.globalAlpha=.25; g.fillStyle='#000'; g.fillRect(36,yy+34,w*.74,6); g.globalAlpha=1; }
    g.fillStyle='#d8ab4e'; g.beginPath(); g.arc(w*.86,h*.5,22,0,7); g.fill(); g.fillStyle='#0a1324'; g.beginPath(); g.arc(w*.86,h*.5,9,0,7); g.fill();
    const sx=((T0*260)%1400)-300; const sh=g.createLinearGradient(sx-120,0,sx+120,0); sh.addColorStop(0,'#ffffff00'); sh.addColorStop(.5,'#ffffff22'); sh.addColorStop(1,'#ffffff00'); g.fillStyle=sh; g.fillRect(0,0,w,h);
    g.restore(); }); }
});

/* 2 LESSON PLAN (objective, elements, completion standard; actions and references in the notes) */
S.push({ id:'lp1', title:'Lesson Plan: Objective, Elements, Completion Standard', part:'Lesson plan', n:1, fx:'dip',
src:'FAA-S-ACS-25 (Nov. 2023) Area I Task E: objective, K1–K5, R1–R2, S1 · AIH FAA-H-8083-9B Ch. 8 (pp. 8-1 to 8-12), Ch. 9 (pp. 9-11 to 9-14)',
html:()=>`<h2 class="t sm in">A knowledge lesson on what learners copy from their instructor</h2>
<div class="lp in d1">
 <div><h4>OBJECTIVE (ACS)</h4><p style="font-size:26px">“To determine the applicant understands effects of instructor behavior on effective teaching, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.”</p>
 <h4 style="margin-top:28px">ACS REFERENCES</h4><p style="font-size:26px">FAA-H-8083-2 (RMH) · FAA-H-8083-9 (AIH) · FAA-H-8083-25 (PHAK)</p>
 <h4 style="margin-top:28px">EQUIPMENT</h4><p style="font-size:26px">This presentation, whiteboard, AIH, PHAK, RMH, 14 CFR part 61</p></div>
 <div><h4>ELEMENTS</h4>${pts(['Part 1 · Aviation instructor responsibilities (K1a–e)','Part 2 · Flight instructor responsibilities, supervision and surveillance (K2)','Part 3 · Qualifications and professionalism (K3)','Part 4 · Professional development (K4)','Part 5 · Ethics and conduct (K5)','Part 6 · Risk management (R1, R2) · Part 7 · The skill (S1)'],'sm')}
 <h4 style="margin-top:28px">COMPLETION STANDARD (S1)</h4><p style="font-size:26px">“Deliver ground or flight instruction on an evaluator-assigned Task in a manner consistent with instructor responsibilities and professional characteristics as stated in K1 through K5.”</p></div>
</div>`});

/* 3 ACS MAP */
const ACSE = [
 ['K1','Aviation instructor responsibilities, including:','resp5',0],
 ['K1a','a. Helping learners','resp-help',1],
 ['K1b','b. Providing adequate instruction','resp-adeq',1],
 ['K1c','c. Training to established standards of performance','resp-std',1],
 ['K1d','d. Emphasizing the positive','resp-pos',1],
 ['K1e','e. Minimizing learner frustrations','mackbag',1],
 ['K2','Flight instructor responsibilities, including supervision and surveillance during training.','fir',0],
 ['K3','Flight instructor qualifications and professionalism.','qual',0],
 ['K4','Professional development.','cerlas',0],
 ['K5','Instructor ethics and conduct.','ethics',0]];
const ACSR = [['R1','Fulfilling instructor responsibilities.','r1'],['R2','Exhibiting professionalism.','r2']];
const acsRow=([c,t,id,sub],i)=>`<button class="acsr in d${Math.min(8,i+1)}${sub?' sub':''}" data-go="${id}"><span class="tag" style="color:${c[0]==='K'?COL.gold2:c[0]==='R'?COL.coral:COL.teal}">${c}</span><span>${t}</span></button>`;
S.push({ id:'acs', title:'What the ACS Expects: FI.I.E', part:'Standard · FI.I.E', n:1,
src:'FAA-S-ACS-25 (Nov. 2023), Area of Operation I, Task E, exact wording · References: FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25',
html:()=>`<h2 class="t sm in">Five knowledge elements, two risks, one skill: the ACS wording</h2>
<div class="row" style="gap:44px">
 <div class="col" style="width:880px;gap:9px">
  <div class="in" style="font-size:22px;color:#93a0b8;letter-spacing:.04em">KNOWLEDGE · The applicant demonstrates understanding of:</div>
  ${ACSE.map(acsRow).join('')}
 </div>
 <div class="col grow" style="gap:9px">
  <div class="in" style="font-size:22px;color:#93a0b8;letter-spacing:.04em">RISK MANAGEMENT · The applicant is able to identify, assess, and mitigate risk associated with:</div>
  ${ACSR.map((r,i)=>acsRow([...r,0],i+2)).join('')}
  <div class="in d4" style="font-size:22px;color:#93a0b8;letter-spacing:.04em;margin-top:12px">SKILLS · The applicant exhibits the skill to:</div>
  ${acsRow(['S1','Deliver ground or flight instruction on an evaluator-assigned Task in a manner consistent with instructor responsibilities and professional characteristics as stated in K1 through K5.','s1',0],4)}
  <p class="in d6" style="font-size:22px;color:#93a0b8;margin:10px 0 0">Tap an element to jump to the slide that teaches it.</p>
 </div>
</div>`,
init(el,k){ el.querySelectorAll('[data-go]').forEach(b=>k.on(b,'click',()=>{ const i=idx(b.dataset.go); if(i>=0) DECK.go(i); })); }
});

/* 4 ATTENTION: THE COPY LOOP (cause and effect) */
S.push({ id:'mirror', title:'Attention: The Learner Copies You', part:'Attention', n:1,
src:'AIH 8083-9B p. 8-6 (Safety Practices and Accident Prevention: role model, safety glasses example) · AFH 8083-3C p. 1-7',
html:()=>`<div class="row"><div class="col" style="width:700px">
 <h2 class="t sm in">Learners copy your habits, good and bad</h2>
 <p class="lead in d1">The AIH: learners treat their instructor as a role model and imitate the instructor’s habits, consciously or not.</p>
 <p class="in d2" style="font-size:27px;line-height:1.4;color:#cdd3df;margin:0">Its example: an instructor who preaches safety but skips safety glasses teaches that the rules don’t really matter.</p>
</div>
<div class="fig grow in d2"><svg class="ce" viewBox="0 0 960 800" role="img" aria-label="Cause and effect loop: the instructor's habit is observed by the learner, the learner copies it, and the habit shows up in solo flight. Leading by example changes the habit at the start of the loop.">
 ${nd(480,90,380,118,'Instructor habit','skips safety glasses: “it’s quick”','rd')}
 ${ar('M672 110Q830 150 820 336')}${lb(850,190,150,'watched')}
 ${nd(800,400,300,118,'Learner observes','every flight, every shop visit')}
 ${ar('M790 462Q760 600 674 680')}${lb(840,580,140,'imitated')}
 ${nd(480,700,380,118,'Learner copies','consciously or not','')}
 ${ar('M288 690Q180 640 165 464')}${lb(110,600,150,'carried')}
 ${nd(160,400,290,118,'Solo-flight habit','no instructor to catch it','rd')}
 ${nd(480,400,280,100,'Lead by example','AIH 8-6: the fix','ok')}
 ${ar('M480 348V152','thrust')}
</svg></div></div>`});

/* 5 PREDICT: WHAT EACH HABIT TEACHES */
const MIRROR = [
 ['Runs the checklist every time, even on the fifth flight of the day','Checklists are part of flying, not a test item'],
 ['Clears the area before every maneuver','Clearing is part of the maneuver'],
 ['Skips safety glasses around shop equipment when “it’s quick”','Safety rules only matter when someone is watching'],
 ['Admits a mistake about airspace from last week','Honesty is normal here; I can say “I don’t know”'],
 ['Rides the controls through every flare','My landings aren’t really mine']];
S.push({ id:'mirror2', title:'What Each Habit Teaches', part:'Attention', n:1,
src:'AIH 8083-9B p. 8-6 (learners imitate the instructor’s habits; safety glasses example) · p. 8-4 (admit errors) · other habits are illustrations',
html:()=>`<h2 class="t sm in">Each habit teaches a lesson, whether you meant it or not</h2>
<div class="col in d1" style="gap:14px;margin-top:6px">
 <div style="display:grid;grid-template-columns:1fr 70px 1fr;gap:0 18px;font-family:'Barlow Condensed';font-size:28px;letter-spacing:.06em"><span style="color:#f1cf7f">WHAT THE INSTRUCTOR DOES</span><span></span><span style="color:#46c8b4">WHAT THE LEARNER LEARNS</span></div>
 ${MIRROR.map((m,i)=>{ const bad=(i===2||i===4); return `<div class="in d${i+2}" style="display:grid;grid-template-columns:1fr 70px 1fr;gap:0 18px;align-items:center"><div style="padding:18px 24px;border-radius:12px;background:#0d1830;border:1px solid #26385c;font-size:27px;line-height:1.3;color:#e8e4da;min-height:92px;display:flex;align-items:center">${m[0]}</div><svg viewBox="0 0 70 30" style="width:70px;height:30px"><path d="M4 15H54" stroke="#d8ab4e" stroke-width="4"/><path d="M52 5l14 10-14 10z" fill="#d8ab4e"/></svg><div style="padding:18px 24px;border-radius:12px;background:${bad?'#2a1820':'#0f2a2a'};border:1px solid ${bad?'#ff7a66':'#46c8b4'};font-size:27px;line-height:1.3;color:${bad?'#ffb3a8':'#bff0e6'};min-height:92px;display:flex;align-items:center">“${m[1]}”</div></div>`; }).join('')}
</div>`});

/* ---------- PART 1 ---------- */
S.push(divider('d1',1,'Part 1','Aviation instructor<br><span class="y">responsibilities</span>','Helping learners · Providing adequate instruction · Training to established standards of performance · Emphasizing the positive · Minimizing learner frustrations','K1 · R1'));

/* 6 FIVE RESPONSIBILITIES: FIVE PILLARS */
const PILL = [['a','Helping learners','resp-help'],['b','Providing adequate instruction','resp-adeq'],['c','Training to established standards of performance','resp-std'],['d','Emphasizing the positive','resp-pos'],['e','Minimizing learner frustrations','mackbag']];
S.push({ id:'resp5', title:'Five Aviation Instructor Responsibilities', part:'K1 · Instructor responsibilities', n:1,
src:'FAA-S-ACS-25 FI.I.E.K1a–e · AIH 8083-9B pp. 8-1 to 8-4, Figure 8-1 (p. 8-1), Safety Practices (p. 8-6) · HPTEM is my memory aid, not FAA wording',
html:()=>`<h2 class="t sm in">The ACS names five aviation instructor responsibilities</h2>
<p class="in d1" style="font-size:25px;color:#cdd3df;margin:0">FI.I.E.K1a–e. My memory aid: <b class="y">HPTEM</b>. Tap a pillar. <span class="dim">AIH Figure 8-1 lists five too, with “Ensuring aviation safety” (p. 8-6) where the ACS has minimizing frustrations (p. 8-4).</span></p>
<div class="pil in d2"><div class="pil-roof">SAFE, COMPETENT PILOT</div><div class="pil-beam"></div>
 <div class="pil-cols">${PILL.map(([n,h,id])=>`<button class="pil-c" data-go="${id}" style="height:360px"><span class="pn">${n}</span><span class="ph">${h}</span></button>`).join('')}</div>
 <div class="pil-base">FAA-S-ACS-25 · FI.I.E.K1</div></div>`,
init(el,k){ el.querySelectorAll('[data-go]').forEach(b=>k.on(b,'click',()=>{ const i=idx(b.dataset.go); if(i>=0) DECK.go(i); })); }
});

/* 7 HELPING LEARNERS */
S.push({ id:'resp-help', title:'Helping Learners: Enjoyable, Not Easy', part:'K1a · Helping learners', n:1,
src:'AIH 8083-9B p. 8-1 (Helping Learners) · p. 3-12 (law of effect: behaviors that lead to satisfying outcomes are likely to be repeated)',
html:()=>`<div class="row"><div class="col" style="width:900px">
 <h2 class="t sm in">Enjoyable does not mean easy: a real challenge is what satisfies</h2>
 <div class="quote in d1">“Learning should be an enjoyable experience.”</div>
 ${pts(['The AIH calls “make it easy” <b>a fallacy</b>','Satisfaction comes from meeting a real challenge','“The use of standards, and measurement against standards, is key to helping learners”','<b>Law of effect:</b> a satisfying outcome makes the behavior likely to be repeated'],'sm')}
</div>
<div class="fig grow">${svg('0 0 760 760',`
 ${[0,1,2,3,4].map(i=>`<g class="in d${i+2}"><rect x="${90+i*110}" y="${600-i*110}" width="110" height="${110+i*110}" fill="#13213e" stroke="#2b3d66" stroke-width="2"/></g>`).join('')}
 ${[['Preflight to standard',0],['Pattern with radio calls',1],['Crosswind landings',2],['First solo',3],['Solo cross-country',4]].map(([t,i])=>T(145+i*110,585-i*110,t,{s:17,c:'#cdd3df',x:`transform="rotate(-40 ${145+i*110} ${585-i*110})"`,a:'start'})).join('')}
 <circle r="18" fill="#d8ab4e"><animateMotion dur="6s" repeatCount="indefinite" path="M145 600L145 590L255 480L365 370L475 260L585 150L585 150"/></circle>
 ${T(380,720,'Each step is a real challenge with a clear objective',{s:24,c:COL.teal})}`)}</div></div>`});

/* 8 HELPING LEARNERS: INTERESTING */
S.push({ id:'resp-int', title:'Helping Learners: Interesting, Because the Objective Is Known', part:'K1a · Helping learners', n:1,
src:'AIH 8083-9B p. 8-1 (“Knowing the objective of each period of instruction gives meaning and interest”) · AFH 8083-3C pp. 5-9 to 5-11 (slow flight)',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">Knowing the objective gives a lesson meaning and interest</h2>
 ${pts(['That holds for the learner and the instructor (AIH 8-1)','Not knowing it breeds confusion and disinterest','<b>Example objective, slow flight (AFH 5-9 to 5-11):</b> this is flying slow at a high angle of attack in the landing configuration, as on approach and in a go-around, and where the first signs of a stall show up'],'sm')}
</div>
<div class="fig grow in d2"><svg class="ce" viewBox="0 0 900 560" role="img" aria-label="Two cause and effect chains. Objective stated leads to the learner seeing why, which leads to meaning and interest. No objective leads to guessing, which leads to confusion and disinterest.">
 ${nd(140,150,250,110,'Objective stated','before the lesson','ok')}${ar('M268 150H318','thrust')}
 ${nd(450,150,250,110,'Learner sees why','each step has a purpose')}${ar('M578 150H628','thrust')}
 ${nd(760,150,250,110,'Meaning, interest','AIH 8-1','ok')}
 ${nd(140,400,250,110,'No objective','“just follow me”','rd')}${ar('M268 400H318','rd')}
 ${nd(450,400,250,110,'Learner guesses','what matters here?')}${ar('M578 400H628','rd')}
 ${nd(760,400,250,110,'Confusion','and disinterest','rd')}
</svg></div></div>`});

/* 9 HELPING LEARNERS: KNOWN TO UNKNOWN */
S.push({ id:'resp-known', title:'Helping Learners: Known to Unknown', part:'K1a · Helping learners', n:1,
src:'AIH 8083-9B p. 5-10 (Known to Unknown: heading indicator lesson begins with the magnetic compass), p. 8-1 (Helping Learners)',
html:()=>`<div class="row"><div class="col" style="width:760px">
 <h2 class="t sm in">Start from what the learner already knows</h2>
 ${pts(['<b>Known to unknown</b> (AIH 5-10): what the learner knows is the point of departure for new ideas','<b>AIH example:</b> a lesson on heading indicators could begin with the magnetic compass','Then proceed to a description of gyroscopic indicators'],'sm')}
</div>
<div class="fig grow">${svg('0 0 860 520',`
 <g class="in d2"><rect x="40" y="60" width="360" height="300" rx="18" fill="#13213e" stroke="#46c8b4" stroke-width="3"/>${T(220,105,'WHAT THEY KNOW',{s:24,c:COL.teal,f:'Barlow Condensed'})}
 <circle cx="220" cy="215" r="78" fill="#0a1324" stroke="#cdd3df" stroke-width="4"/><path d="M220 145V285" stroke="#d8ab4e" stroke-width="3"/>
 ${T(220,170,'N',{s:28,c:COL.ink,f:'Barlow Condensed'})}${T(220,280,'S',{s:28,c:COL.ink,f:'Barlow Condensed'})}${T(164,225,'W',{s:28,c:COL.ink,f:'Barlow Condensed'})}${T(276,225,'E',{s:28,c:COL.ink,f:'Barlow Condensed'})}
 ${T(220,345,'the magnetic compass',{s:21,c:'#cdd3df',w:500})}</g>
 <path d="M410 210H470" stroke="#d8ab4e" stroke-width="6"/><path d="M470 196l22 14-22 14z" fill="#d8ab4e"/>
 <g class="in d4"><rect x="500" y="60" width="330" height="300" rx="18" fill="#13213e" stroke="#d8ab4e" stroke-width="3"/>${T(665,105,'WHAT IS NEW',{s:24,c:COL.gold2,f:'Barlow Condensed'})}
 <circle cx="665" cy="215" r="78" fill="#0a1324" stroke="#cdd3df" stroke-width="4"/>${Array.from({length:36},(_,k)=>{ const an=k*10*Math.PI/180, r1=k%3?70:62; return `<path d="M${(665+Math.sin(an)*r1).toFixed(1)} ${(215-Math.cos(an)*r1).toFixed(1)}L${(665+Math.sin(an)*76).toFixed(1)} ${(215-Math.cos(an)*76).toFixed(1)}" stroke="#cdd3df" stroke-width="2"/>`; }).join('')}
 <path d="M665 180V250M640 205H690M652 240H678" stroke="#d8ab4e" stroke-width="5" stroke-linecap="round"/>
 ${T(665,345,'a gyroscopic heading indicator',{s:21,c:'#cdd3df',w:500})}</g>
 ${T(430,450,'Known instrument → new instrument',{s:28,c:COL.gold2,f:'Barlow Condensed'})}`)}</div></div>`});

/* 10 PROVIDING ADEQUATE INSTRUCTION */
S.push({ id:'resp-adeq', title:'Providing Adequate Instruction', part:'K1b · Adequate instruction', n:1,
src:'AIH 8083-9B pp. 8-1 to 8-2 (Providing Adequate Instruction) · TSAI is my memory aid, not FAA wording',
html:()=>`<div class="row"><div class="col" style="width:880px">
 <h2 class="t sm in">Analyze the learner first, then fit the method</h2>
 <p class="lead in d1">My memory aid: <b class="y">TSAI</b>. Tailored instruction, Slow and fast learners, Awareness of errors, Instructor development.</p>
 ${pts(['Talk with them: background, interests, temperament, way of thinking','Adjust the method as they progress','A <b>quiet</b> learner is not necessarily a <b>slow</b> learner'],'sm')}
</div>
<div class="col grow" style="gap:22px;padding-top:60px">
 ${card('T · Same lesson, two learners','Traffic-pattern legs: one learns them from a whiteboard diagram, another flies a few extra patterns. Same standard.','',3)}
</div></div>`});

/* 11 SLOW AND FAST LEARNERS */
S.push({ id:'slowfast', title:'Slow and Fast Learners', part:'K1b · Adequate instruction', n:1,
src:'AIH 8083-9B p. 8-2 (slow learners: easier goals, S-turns with headings only first; fast learners: overconfidence, raise the standard; unfair criticism)',
html:()=>`<h2 class="t sm in">Slower learners get smaller steps; faster learners get a higher bar</h2>
<div class="ctl in d1" style="margin-bottom:26px"><button class="btn on" id="sl">Slower learner</button><button class="btn" id="fl">Faster learner</button></div>
<div class="row"><div class="col" style="width:820px" id="sfx"></div><div class="fig grow"><svg viewBox="0 0 860 620" preserveAspectRatio="xMidYMid meet" id="sfs"></svg></div></div>`,
init(el,k){ const box=el.querySelector('#sfx'), s=el.querySelector('#sfs'), b1=el.querySelector('#sl'), b2=el.querySelector('#fl');
  const slow=()=>{ box.innerHTML=pts(['Easier goals first; break the task into elements','AIH example: S-turns with <b>headings only</b> first','Then altitude control, drift correction and coordination, one at a time','As confidence and ability grow, goals increase in difficulty'],'sm');
    s.innerHTML=[['Headings',0],['+ Altitude',1],['+ Drift',2],['+ Coord.',3]].map(([t,i])=>`<g><rect x="${40+i*200}" y="${430-i*100}" width="170" height="${70+i*100}" rx="10" fill="${i<2?'#16264b':'#13213e'}" stroke="${i===3?COL.teal:'#2b3d66'}" stroke-width="3"><animate attributeName="opacity" from="0" to="1" dur=".5s" begin="${i*.3}s" fill="freeze"/></rect>${T(125+i*200,470-i*100,t,{s:24})}</g>`).join('')+T(430,590,'S-turns, one element at a time (AIH 8-2)',{s:26,c:COL.gold2}); };
  const fast=()=>{ box.innerHTML=pts(['Few mistakes can lead them to assume correcting errors is unimportant: <b>overconfidence</b>','Constantly raise the standard of performance for each lesson, demanding greater effort','Never invent faults: <b>unfair criticism immediately destroys</b> confidence in the instructor','Every element of the standard still applies'],'sm');
    s.innerHTML=`<path d="M60 520 C220 500 300 380 420 300 S640 140 820 90" fill="none" stroke="#46c8b4" stroke-width="6" stroke-dasharray="1200" stroke-dashoffset="1200"><animate attributeName="stroke-dashoffset" to="0" dur="1.4s" fill="freeze"/></path>${[[160,505,'Lesson standard'],[340,355,'raised'],[540,215,'raised again'],[760,105,'greater effort']].map(([x,y,t])=>`<circle cx="${x}" cy="${y}" r="12" fill="#d8ab4e"/>${T(x,y-28,t,{s:22})}`).join('')}${T(430,590,'Keep the bar moving up, honestly',{s:26,c:COL.gold2})}`; };
  k.on(b1,'click',()=>{b1.classList.add('on');b2.classList.remove('on');slow();}); k.on(b2,'click',()=>{b2.classList.add('on');b1.classList.remove('on');fast();}); slow(); }
});

/* 12 AWARENESS OF ERRORS, INSTRUCTOR DEVELOPMENT */
S.push({ id:'errors', title:'Awareness of Errors and Instructor Development', part:'K1b · Adequate instruction', n:1,
src:'AIH 8083-9B p. 8-2 (“Individuals learn only if aware of their errors”), p. 8-10 (Professional Development) · AFH 8083-3C p. 9-4 (pitch and power on approach; pitch alone increases AOA and decays airspeed)',
html:()=>`<div class="row"><div class="col" style="width:880px">
 <h2 class="t sm in">Learners can fix only the errors they know about</h2>
 ${pts(['<b>A · Awareness of errors:</b> individuals learn only if aware of their errors','<b>AFH example (9-4):</b> stretching a low final by raising the pitch attitude alone “is almost always a bad idea”: AOA rises and airspeed decays; pitch and power are integrated','<b>I · Instructor development:</b> don’t plateau after the checkride (Part 4)'],'sm')}
</div>
<div class="fig grow"><canvas id="erc"></canvas>
 <div class="ctl" style="position:absolute;left:0;right:0;bottom:0;justify-content:center"><button class="btn on" id="erp">Pitch alone</button><button class="btn" id="erb">Pitch and power</button></div></div></div>`,
init(el,k){ const c=el.querySelector('#erc'), g=c.getContext('2d'); c.width=860; c.height=760; let both=false; const a=el.querySelector('#erp'), b=el.querySelector('#erb');
  k.on(a,'click',()=>{both=false;a.classList.add('on');b.classList.remove('on');}); k.on(b,'click',()=>{both=true;b.classList.add('on');a.classList.remove('on');});
  k.raf(t=>{ const p=((t/1000)%6)/6; g.clearRect(0,0,860,760);
    g.fillStyle='#141c2c'; g.fillRect(560,560,280,40); g.strokeStyle='#e8e4da'; g.setLineDash([20,14]); g.lineWidth=3; g.beginPath(); g.moveTo(580,580); g.lineTo(830,580); g.stroke(); g.setLineDash([]);
    g.strokeStyle='#46c8b4'; g.lineWidth=3; g.setLineDash([8,10]); g.beginPath(); g.moveTo(40,180); g.lineTo(620,575); g.stroke(); g.setLineDash([]);
    g.font='600 22px Barlow'; g.fillStyle='#46c8b4'; g.fillText('glidepath',60,170);
    const x=40+p*560, gy=180+(x-40)*(395/580); let y, ias;
    if(!both){ const low=60*Math.min(1,p*2.2); y=gy+low-(p>.45?(p-.45)*60:0); ias=65-Math.max(0,(p-.3))*40; }
    else { const low=60*Math.min(1,p*2.2)*(1-Math.min(1,Math.max(0,(p-.3)*3))); y=gy+low; ias=65; }
    g.fillStyle=both?'#46c8b4':'#ff7a66'; g.beginPath(); g.arc(x,y,14,0,7); g.fill();
    g.font='700 30px Barlow Condensed'; g.fillStyle='#f2efe6'; g.fillText('Airspeed: '+(ias>=64?'approach speed':'below approach speed'),40,600); g.fillStyle='#93a0b8'; g.font='500 20px Barlow'; g.fillText('Illustration, not flight data',40,540);
    g.font='700 30px Barlow Condensed'; g.fillStyle=both?'#46c8b4':'#ff7a66'; g.fillText(both?'Back on the path, speed held':'Nose up only: airspeed decays',40,644); }); }
});

/* 13 STANDARDS OF PERFORMANCE: TOLERANCE BANDS */
S.push({ id:'resp-std', title:'Standards of Performance: Train Inside the Window', part:'K1c · Training to established standards of performance', n:1,
src:'AIH 8083-9B pp. 8-2, 8-5 · FAA-S-ACS-6C PA.V.A.S5 (steep turns: altitude ±100 ft, airspeed ±10 kt, bank ±5°, rollout ±10°) · the trace is an illustration, not data',
html:()=>`<div class="row"><div class="col" style="width:720px">
 <h2 class="t sm in">Train tighter than the ACS so checkride stress has room</h2>
 ${pts(['Train to established standards in every Task; the ACS “is a testing document, not a teaching document”','Meeting a standard leaves only a <b>limited margin</b> of safety','ACS steep turn: <span class="mono">±100 ft · ±10 kt · ±5° · rollout ±10°</span>','A habit trained well inside the window leaves room for stress'],'sm')}
 <div class="panel in d6" style="margin-top:8px"><div style="font-size:22px;color:#93a0b8">Illustration: slide to add checkride stress</div><input type="range" id="stress" min="0" max="70" value="0" aria-label="Checkride stress, illustration"><div class="read" id="sr"></div></div>
</div>
<div class="fig grow"><canvas id="tb"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#tb'), g=c.getContext('2d'); c.width=1000; c.height=820; const r=el.querySelector('#stress'), out=el.querySelector('#sr');
  const Y=v=>410-v*2.6;
  k.raf(t=>{ const st=+r.value, T0=t/1000; g.clearRect(0,0,1000,820);
    g.fillStyle='#ff7a6618'; g.fillRect(60,Y(100),900,Y(-100)-Y(100)); g.fillStyle='#46c8b41e'; g.fillRect(60,Y(50),900,Y(-50)-Y(50));
    g.strokeStyle='#ff7a66'; g.setLineDash([10,8]); g.lineWidth=2; [100,-100].forEach(v=>{g.beginPath();g.moveTo(60,Y(v));g.lineTo(960,Y(v));g.stroke();}); g.strokeStyle='#46c8b4'; [50,-50].forEach(v=>{g.beginPath();g.moveTo(60,Y(v));g.lineTo(960,Y(v));g.stroke();}); g.setLineDash([]);
    g.strokeStyle='#93a0b8'; g.beginPath(); g.moveTo(60,Y(0)); g.lineTo(960,Y(0)); g.stroke();
    g.font='600 22px Barlow'; g.fillStyle='#ff7a66'; g.fillText('ACS +100 ft',800,Y(100)-10); g.fillText('ACS −100 ft',800,Y(-100)+28); g.fillStyle='#46c8b4'; g.fillText('tighter habit',800,Y(50)-10);
    let b1=0,b2=0; const tr=(base,col,ph)=>{ g.strokeStyle=col; g.lineWidth=5; g.beginPath(); let mx=0; for(let x=0;x<=900;x+=6){ const s=x/900*Math.PI*6+ph+T0*.6; const v=base*Math.sin(s)*.85+ (st)*Math.sin(s*2.3+1)*Math.min(1,x/300); mx=Math.max(mx,Math.abs(v)); const yy=Y(v); x?g.lineTo(60+x,yy):g.moveTo(60+x,yy);} g.stroke(); return mx; };
    b1=tr(44,'#46c8b4',0); b2=tr(92,'#f1cf7f',1.7);
    g.fillStyle='#46c8b4'; g.fillText('trained well inside the window',70,60); g.fillStyle='#f1cf7f'; g.fillText('trained at the ACS edge',70,92);
    out.innerHTML=`Tight habit: <span class="${b1>100?'r':'g'}">${b1>100?'busts ±100':'stays inside'}</span> · edge habit: <span class="${b2>100?'r':'g'}">${b2>100?'busts ±100':'stays inside'}</span>`; }); }
});

/* 14 SIGNING OFF "CLOSE ENOUGH" (cause and effect) */
S.push({ id:'closeenough', title:'Accepting “Close Enough” Fails the Learner', part:'K1c · Training to established standards of performance', n:1,
src:'AIH 8083-9B p. 8-1 (not sacrificing standards to make things easy), p. 8-5 (limited margin of safety), p. 9-14 (endorsing a learner who is not proficient) · 14 CFR 61.195(d)(1)',
html:()=>`<div class="row"><div class="col" style="width:800px">
 <h2 class="t sm in">“Close enough” today becomes the habit on a short runway</h2>
 <p class="lead in d1">Accepting substandard performance sets the learner up to fail later: on a solo, a checkride or in real flying.</p>
 <p class="in d2" style="font-size:27px;line-height:1.4;color:#cdd3df;margin:0"><b class="y">61.195(d)(1):</b> no solo endorsement unless I gave the training and found the learner prepared to fly safely.</p>
</div>
<div class="fig grow in d2"><svg class="ce" viewBox="0 0 800 800" role="img" aria-label="Cause and effect chain: landing 400 feet long is signed off as close enough, so floating becomes the learner's normal, then a short or soft runway arrives, and there is no margin left.">
 ${nd(400,90,600,118,'Lands 400+ ft long: signed off','“at least they’re not bouncing it”','rd')}${ar('M400 152V250','rd')}${lb(560,200,200,'becomes normal','rd')}
 ${nd(400,310,600,118,'Floating long is the habit','long runways never punish it')}${ar('M400 372V470','rd')}${lb(560,420,200,'meets reality','rd')}
 ${nd(400,530,600,118,'A short or soft runway','no instructor aboard')}${ar('M400 592V690','rd')}
 ${nd(400,740,600,100,'No margin left','the habit decides the landing','rd')}
</svg></div></div>`});

/* 15 LOWERING THE STANDARD VS HOLDING IT (worked scenario) */
S.push({ id:'hold', title:'Lowering the Standard Versus Holding It', part:'K1c · Training to established standards of performance', n:1,
src:'FAA-S-ACS-6C PA.V.A.S3 (approximately 45° bank), S5 (altitude ±100 ft, airspeed ±10 kt, bank ±5°, rollout ±10°) · AIH 8083-9B p. 8-1, p. 8-10 (identify the deficient element and the corrective measure)',
html:()=>`<h2 class="t sm in">Hold the standard: name the element that is out, then re-fly</h2>
<div class="strip in d1"><span class="tag">ACS steep turn, about 45° bank</span><span class="tag">altitude ±100 ft</span><span class="tag">airspeed ±10 kt</span><span class="tag">bank ±5°</span><span class="tag">rollout ±10°</span></div>
<p class="in d2" style="font-size:29px;margin:22px 0 22px;color:#f2efe6">The learner’s turn: <span class="mono">130 ft low · +5 kt · 47° bank · rollout 6° off</span></p>
<div class="vs in d3">
 ${card('Lowering it','“Close enough.” Signed off. The learner now believes 130 ft is fine.','c2',3,'min-height:230px')}
 ${card('Holding it','Altitude is out; airspeed, bank and rollout are in. Debrief the element, give the fix, re-fly.','t2',4,'min-height:230px')}
</div>`});

/* 16 EMPHASIZING THE POSITIVE */
S.push({ id:'resp-pos', title:'Emphasizing the Positive', part:'K1d · Emphasizing the positive', n:1,
src:'AIH 8083-9B p. 8-2 (unfair criticism), pp. 8-2 to 8-3 (Emphasizing the Positive: instructor influence, fear and threat limit perception, first-lesson guidance)',
html:()=>`<div class="row"><div class="col" style="width:880px">
 <h2 class="t sm in">Fear narrows what a learner can take in</h2>
 <div class="quote in d1">“Emphasize the positive because positive instruction results in positive learning.”</div>
 ${pts(['Fear and a feeling of threat <b>limit what the learner can perceive</b>','First lessons: a perfectly normal flight, not a list of disasters','Stalls and emergencies still come, after the learner knows normal operations'],'sm')}
</div>
<div class="fig grow">${svg('0 0 760 760',`
 <circle cx="380" cy="360" r="300" fill="none" stroke="#2b3d66" stroke-width="2"/>
 <circle id="pf" cx="380" cy="360" r="260" fill="#46c8b414" stroke="#46c8b4" stroke-width="4"/>
 ${T(380,350,'Perceptual field',{s:34,c:COL.ink,f:'Barlow Condensed'})}${T(380,392,'what the learner can take in',{s:22,c:COL.dim,w:500})}
 <g id="pfl">${T(380,700,'',{s:24})}</g>`)}
 <div class="ctl" style="position:absolute;left:0;right:0;bottom:0;justify-content:center"><button class="btn on" id="pp">Supportive</button><button class="btn" id="pn">Fear &amp; ridicule</button></div></div></div>`,
init(el,k){ const c=el.querySelector('#pf'), l=el.querySelector('#pfl text'), a=el.querySelector('#pp'), b=el.querySelector('#pn');
  const set=neg=>{ c.setAttribute('r',neg?120:260); c.style.r=(neg?120:260)+'px'; c.setAttribute('stroke',neg?COL.coral:COL.teal); c.setAttribute('fill',neg?'#ff7a6614':'#46c8b414'); l.textContent=neg?'Threat narrows the field: less gets in':'Open field: new information gets in'; a.classList.toggle('on',!neg); b.classList.toggle('on',neg); };
  c.style.transition='r .8s, stroke .8s, fill .8s'; k.on(a,'click',()=>set(false)); k.on(b,'click',()=>set(true)); set(false); }
});

/* 17 DEBRIEF ORDER */
S.push({ id:'debrief', title:'The Debrief: Lead With What Went Right', part:'K1d · Emphasizing the positive', n:1,
src:'AIH 8083-9B p. 8-4 (give credit when due; criticize constructively: an earnest effort called unsatisfactory with no explanation causes frustration), p. 8-10 (point out the deficient elements and suggest corrective measures)',
html:()=>`<h2 class="t sm in">Debrief with earned credit, the deficient element, and the fix</h2>
<p class="lead in d1" style="margin-bottom:22px">A rough crosswind landing, debriefed two ways. Toggle to compare.</p>
<div class="ctl in d2" style="margin-bottom:24px"><button class="btn" id="dbn">Verdict only</button><button class="btn on" id="dbp">Credit, element, fix</button></div>
<div class="row" id="dbc" style="gap:26px;align-items:flex-start"></div>`,
init(el,k){ const box=el.querySelector('#dbc'), n=el.querySelector('#dbn'), p=el.querySelector('#dbp');
  const C=(h,t,cls,d)=>`<div class="card ${cls} in d${d}" style="flex:1;min-height:300px"><h3>${h}</h3><p style="font-size:27px">${t}</p></div>`;
  const pos=()=>{ box.innerHTML=C('1 · Credit, specific','“Nice job keeping the nosewheel off early and holding centerline on rollout.”','t2',1)+C('2 · The element to fix','“The drift started in the flare: the aileron correction came late.”','',2)+C('3 · How to fix it','“Next time, get the aileron in a little earlier.”','s2',3); };
  const neg=()=>{ box.innerHTML=C('The debrief','“That landing was unsatisfactory.”','c2',1)+C('AIH 8-4','An earnest effort called unsatisfactory, with no other explanation: frustration occurs.','c2',2)+C('What’s missing','No credit, no element named, no corrective measure (AIH 8-10).','',3); };
  k.on(n,'click',()=>{n.classList.add('on');p.classList.remove('on');neg();}); k.on(p,'click',()=>{p.classList.add('on');n.classList.remove('on');pos();}); pos(); }
});

/* 18 MINIMIZING FRUSTRATION (MACKBAG) */
const MACK = [
 ['M','Motivate learners','More is gained from wanting to learn than from being forced to learn.','When learners can see the benefits and purpose of the lesson or course, their enjoyment and their efforts increase.'],
 ['A','Approach learners as individuals','Deal with the person, not an imagined “average” learner.','Each individual within the group has a unique personality.'],
 ['C','Criticize constructively','Identify the mistake, explain it, give the correction.','Errors not identified will probably be perpetuated through faulty practice; briefed on the errors and how to correct them, the learner progresses.'],
 ['K','Keep learners informed','Learners feel insecure when they don’t know what’s expected.','An overview of the course, posted progress, and adequate notice of examinations, assignments, or other requirements.'],
 ['B','Be consistent','Standards that change day to day confuse learners who want to please.','If the same thing is acceptable one day and unacceptable the next, the learner becomes confused.'],
 ['A','Admit errors','Bluffing is quickly noticed and destroys confidence.','If in doubt about something, the instructor should admit it.'],
 ['G','Give credit when due','Praise given too freely loses its value.','Praise or credit from the instructor is usually ample reward and provides an incentive to do even better.']];
S.push({ id:'mackbag', title:'Minimizing Learner Frustration', part:'K1e · Minimizing learner frustrations', n:1,
src:'AIH 8083-9B p. 8-4 (Minimizing Learner Frustration, seven items) · MACKBAG is my memory aid, not FAA wording',
html:()=>`<div class="row"><div class="col" style="width:760px">
 <h2 class="t sm in">Seven habits keep frustration from blocking learning</h2>
 <p class="lead in d1" style="font-size:28px">AIH 8-4. My memory aid: <b class="y">MACKBAG</b>. Tap a letter.</p>
 <div class="panel in d2" style="margin-top:14px;min-height:400px" id="mkd"></div>
</div>
<div class="fig grow"><svg viewBox="0 0 860 860" preserveAspectRatio="xMidYMid meet" id="mkr">
 <circle cx="430" cy="430" r="300" fill="none" stroke="#2b3d66" stroke-width="2" stroke-dasharray="4 10"/>
 ${MACK.map((m,i)=>{ const a=-Math.PI/2+i*2*Math.PI/7, x=430+300*Math.cos(a), y=430+300*Math.sin(a); return `<g data-i="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="74" fill="#13213e" stroke="#d8ab4e" stroke-width="4"/>${T(x,y+30,m[0],{s:84,c:COL.gold2,f:'Barlow Condensed'})}</g>`; }).join('')}
 <g id="mkc">${T(430,420,'MINIMIZE',{s:40,f:'Barlow Condensed',c:COL.ink})}${T(430,466,'FRUSTRATION',{s:40,f:'Barlow Condensed',c:COL.ink})}</g>
</svg></div></div>`,
init(el,k){ const d=el.querySelector('#mkd'), gs=[...el.querySelectorAll('#mkr g[data-i]')];
  const set=i=>{ const m=MACK[i]; d.innerHTML=`<div style="font-family:'Barlow Condensed';font-size:44px;font-weight:800;color:#f1cf7f">${m[0]} · ${m[1]}</div><p style="font-size:26px;line-height:1.4;margin:14px 0">${m[2]}</p><p style="font-size:24px;line-height:1.4;color:#46c8b4;margin:0"><b>AIH 8-4:</b> ${m[3]}</p>`;
    gs.forEach((g,j)=>{ const c=g.querySelector('circle'); c.setAttribute('fill',j===i?'#d8ab4e':'#13213e'); g.querySelector('text').setAttribute('fill',j===i?'#0a1324':COL.gold2); }); };
  gs.forEach(g=>k.on(g,'click',()=>set(+g.dataset.i))); set(0);
  let i=0; const auto=k.every(4500,()=>{ i=(i+1)%7; set(i); }); gs.forEach(g=>k.on(g,'click',()=>clearInterval(auto))); }
});


/* ---------- PART 2 ---------- */
S.push(divider('d2',2,'Part 2','Flight instructor<br><span class="y">responsibilities</span>','Additional responsibilities · CFI duties · Skill set before solo · Physiological obstacles · See and avoid · Supervision and surveillance · Recommendations and endorsements · Progress','K2'));

/* 21 FLIGHT INSTRUCTOR RESPONSIBILITIES */
S.push({ id:'fir', title:'Flight Instructor Responsibilities', part:'K2 · Flight instructor responsibilities', n:2,
src:'FAA-S-ACS-25 FI.I.E.K2 · AIH 8083-9B p. 8-5 (Flight Instructor Responsibilities, Figure 8-5)',
html:()=>`<div class="row" style="gap:46px"><div class="col" style="width:820px">
 <h2 class="t sm in">A flight instructor molds a safe pilot, and carries extra responsibilities</h2>
 <div class="in d1" style="font-size:22px;color:#f1cf7f;font-family:'JetBrains Mono',monospace">K2 · “Flight instructor responsibilities, including supervision and surveillance during training.”</div>
 ${pts(['The job: “mold” the learner pilot into a safe pilot who takes a professional approach to flying','Flight instructors may evaluate learner pilots and decide when they are ready to solo','Be current and proficient in the aircraft you use; encourage each pilot to “raise the bar”','Explain why pilots train to standards, how standards are set, and that meeting the standard provides a limited margin of safety','Other duties: 14 CFR part 61 and FAA advisory circulars'],'sm')}
</div>
<div class="col grow in d3" style="justify-content:center">${FIG('fig8-5.webp','AIH Figure 8-5: Additional responsibilities of flight instructors: evaluation of learner piloting ability, pilot supervision, practical test recommendations, flight instructor endorsements, additional training and endorsements, pilot proficiency, see and avoid responsibility, learner’s pre-solo flight thought process.','<b>Figure 8-5.</b> The flight instructor has many additional responsibilities. AIH p. 8-5')}</div></div>`});

/* 21b CFI DUTIES (PHAK) */
const DUT = ['Orient the student to the scenario-based training system','Help the student become a confident planner and inflight manager of each flight and a critical evaluator of their own performance','Help the student understand the knowledge requirements present in real world applications','Diagnose learning difficulties and help the student overcome them','Evaluate student progress and maintain appropriate records','Provide continuous review of student learning'];
S.push({ id:'cfiduties', title:'Duties, Responsibilities and Authority of the CFI', part:'K2 · Flight instructor responsibilities', n:2,
src:'PHAK FAA-H-8083-25C pp. 1-19 to 1-20 (How To Choose a Certificated Flight Instructor: duties, responsibilities, and authority of the CFI)',
html:()=>`<h2 class="t sm in">The PHAK’s six CFI duties: guide, diagnose, evaluate, record, review</h2>
<p class="lead in d1" style="margin-bottom:26px;font-size:28px">PHAK 1-19 to 1-20: the flight instructor “assumes total responsibility for training an individual to meet the standards required for certification.” The CFI is “an advisor and guide for the learner.”</p>
<div class="grid3">${DUT.map((t,i)=>`<div class="card in d${i+2}" style="min-height:230px;display:grid;grid-template-columns:64px 1fr;gap:18px;align-items:start"><span style="font-family:'Barlow Condensed';font-size:84px;line-height:.85;font-weight:800;color:#d8ab4e">${i+1}</span><p style="font-size:28px;line-height:1.35;color:#e8e4da">${t}</p></div>`).join('')}</div>`});

/* 22 SKILL SET BEFORE SOLO */
const TDZ = {early:[[310,372],[520,395],[270,360],[610,388],[330,378],[480,356],[260,394],[560,370],[300,381],[650,362]], late:[[318,378],[332,370],[300,384],[344,377],[312,366],[326,388],[338,374],[306,372],[322,381],[316,376]]};
S.push({ id:'skill', title:'Ensuring the Learner’s Skill Set Before Solo', part:'K2 · Flight instructor responsibilities', n:2,
src:'AIH 8083-9B p. 8-5 (Ensuring Learner Skill Set) · p. 9-12 (First Solo Flight), p. 9-13 (Pilot Supervision)',
html:()=>`<div class="row"><div class="col" style="width:800px">
 <h2 class="t sm in">Solo readiness means consistent landings, not one good one</h2>
 ${pts(['Required skills shown <b>consistently</b>: takeoffs and landings, aircraft control, pattern, navigation, radio','Judged from preflight to engine shutdown, with no help','Solo is a joint decision; mastery is consistency and increasing accuracy'],'sm')}
</div>
<div class="fig grow">${svg('0 0 900 760',`<rect x="80" y="320" width="740" height="120" fill="#141c2c"/>${[0,1,2,3,4,5,6,7].map(i=>`<rect x="92" y="${330+i*13.5}" width="40" height="8" fill="#e8e4da"/>`).join('')}<path d="M150 380H800" stroke="#e8e4da" stroke-width="3" stroke-dasharray="30 22"/><rect x="250" y="324" width="150" height="112" fill="#46c8b422" stroke="#46c8b4" stroke-width="2"/>${T(325,306,'aim / touchdown zone',{s:20,c:COL.teal})}<g id="tdz"></g>${T(450,520,'',{s:26,x:'id="tdl"'})}`)}
 <div class="ctl" style="position:absolute;left:0;right:0;bottom:40px;justify-content:center"><button class="btn on" id="tde">Ten landings, early lessons</button><button class="btn" id="tdl2">Ten landings, ready to solo</button></div></div></div>`,
init(el,k){ const gz=el.querySelector('#tdz'), lb=el.querySelector('#tdl'), b1=el.querySelector('#tde'), b2=el.querySelector('#tdl2');
  const set=w=>{ const P=TDZ[w]; gz.innerHTML=P.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="10" fill="${w==='late'?COL.teal:(x<400?COL.gold2:COL.coral)}" opacity="0"><animate attributeName="opacity" to="1" dur=".3s" begin="${i*.15}s" fill="freeze"/></circle>`).join('');
    lb.textContent = w==='late'?'Consistent: ready to talk about solo':'One good landing in ten is not a skill'; lb.setAttribute('fill',w==='late'?COL.teal:COL.coral); b1.classList.toggle('on',w==='early'); b2.classList.toggle('on',w==='late'); };
  k.on(b1,'click',()=>set('early')); k.on(b2,'click',()=>set('late')); set('early'); }
});

/* 23 PHYSIOLOGICAL OBSTACLES */
S.push({ id:'phys', title:'Physiological Obstacles for Flight Learners', part:'K2 · Flight instructor responsibilities', n:2,
src:'AIH 8083-9B p. 8-5 (Physiological Obstacles for Flight Learners)',
html:()=>`<div class="row"><div class="col" style="width:840px">
 <h2 class="t sm in">Explain the cause, and a strange sensation stops being a threat</h2>
 ${pts(['Noise, vibration, G-forces or an uneasy stomach can cause a negative reaction','Never ignore it, and never ridicule a learner who is affected','These sensations can usually be overcome by understanding the nature of their causes','“A sick learner is preoccupied and may not have the mental or physical capacity to learn”'],'sm')}
</div>
<div class="fig grow"><canvas id="phc"></canvas>
 <div class="ctl" style="position:absolute;left:0;right:0;bottom:0;justify-content:center"><button class="btn on" id="phu">Unexplained</button><button class="btn" id="phe">Explained</button></div></div></div>`,
init(el,k){ const c=el.querySelector('#phc'), g=c.getContext('2d'); c.width=900; c.height=760; let exp=false; const bu=el.querySelector('#phu'), be=el.querySelector('#phe');
  k.on(bu,'click',()=>{exp=false;bu.classList.add('on');be.classList.remove('on');}); k.on(be,'click',()=>{exp=true;be.classList.add('on');bu.classList.remove('on');});
  const L=[['stall horn',0],['G in a steep turn',1],['engine note change',2],['bump of a thermal',3]];
  k.raf(t=>{ const T0=t/1000; g.clearRect(0,0,900,760); const cx=450, cy=320;
    for(let i=0;i<5;i++){ const r=((T0*90+i*70)%350)+20; g.strokeStyle=exp?'#46c8b4':'#ff7a66'; g.globalAlpha=(1-r/370)*(exp?.35:.8); g.lineWidth=exp?2:4; g.beginPath(); g.arc(cx,cy,r,0,7); g.stroke(); }
    g.globalAlpha=1; const jit=exp?0:Math.sin(T0*40)*4; g.fillStyle='#13213e'; g.strokeStyle=exp?'#46c8b4':'#ff7a66'; g.lineWidth=4; g.beginPath(); g.arc(cx+jit,cy,70,0,7); g.fill(); g.stroke();
    g.font='700 26px Barlow'; g.textAlign='center'; L.forEach(([s,i])=>{ const a=i*Math.PI/2+T0*.2, x=cx+Math.cos(a)*250, y=cy+Math.sin(a)*230; g.fillStyle=exp?'#cdd3df':'#ff9f90'; g.fillText(exp?s+': normal':s+' ?!',x,y); });
    g.fillStyle=exp?'#46c8b4':'#ff7a66'; g.font='700 30px Barlow Condensed'; g.fillText(exp?'Known cause: less threat, more learning':'Unknown cause: perceived threat',cx,650); g.textAlign='start'; }); }
});

/* 24 SEE AND AVOID */
S.push({ id:'seeavoid', title:'See and Avoid While Instructing', part:'K2 · Flight instructor responsibilities', n:2,
src:'AIH 8083-9B p. 8-6 (special emphasis items: collision avoidance), p. 9-11 (See and Avoid, midair collision study) · 14 CFR 91.113(b) · AFH 8083-3C p. 1-12 (clearing procedures)',
html:()=>`<div class="row"><div class="col" style="width:860px">
 <h2 class="t sm in">Both pilots scan: the learner builds the see-and-avoid habit from lesson one</h2>
 ${pts(['91.113(b): vigilance “so as to see and avoid other aircraft”','AIH 9-11: if learners believe the instructor does all the scanning, they never build the habit of constant vigilance','A maneuver entered without a careful traffic check gets corrected immediately','Collision avoidance is on the AIH list of special emphasis items (8-6)','Clearing turns: be certain the next maneuver does not proceed into another aircraft’s flightpath (AFH 1-12)'],'sm')}
</div>
<div class="fig grow">${svg('0 0 760 780',`
 <circle cx="380" cy="300" r="210" fill="none" stroke="#1f2d4d" stroke-width="56"/>
 <circle cx="380" cy="300" r="210" fill="none" stroke="#d8ab4e" stroke-width="56" stroke-dasharray="${(2*Math.PI*210*.37).toFixed(1)} 2000" transform="rotate(-90 380 300)"><animate attributeName="stroke-dasharray" from="0 2000" to="${(2*Math.PI*210*.37).toFixed(1)} 2000" dur="1.6s" fill="freeze"/></circle>
 ${T(380,300,'37%',{s:110,c:COL.gold2,f:'Barlow Condensed'})}${T(380,350,'instructor on board',{s:26,c:COL.ink,w:600})}
 ${T(380,580,'In the midair collisions studied, most were:',{s:24,c:COL.dim,w:500})}
 ${T(380,622,'at or near nontowered airports',{s:26})}${T(380,660,'below 1,000 feet',{s:26})}${T(380,698,'in VFR weather, in daylight',{s:26})}`)}</div></div>`});

/* 25 SUPERVISION AND SURVEILLANCE (cause and effect) */
S.push({ id:'superv', title:'Supervision and Surveillance During Training', part:'K2 · Supervision and surveillance', n:2,
src:'AIH 8083-9B p. 9-13 (Pilot Supervision), p. 9-12 (First Solo Flight), p. 8-5 · 14 CFR 61.195(d)(1)-(3), 61.189(a)-(c) (eCFR current to 12/18/2026)',
html:()=>`<h2 class="t sm in">Guiding and restraining solo flight is the most important instructor job</h2>
<p class="lead in d1" style="margin-bottom:40px">AIH 9-13: only the instructor can decide a learner is ready. Each step needs the one before it.</p>
<div class="in d2">${chain4([['Training given','61.195(d)'],['Consistent, unassisted','preflight to shutdown, AIH 8-5'],['Endorsement','61.195(d)(1)-(3)','gd'],['Signed and kept','61.189: at least 3 years','ok']],['then proof','then sign','then record'],['','','thrust'],'Chain: training given leads to consistent unassisted performance, which allows the endorsement, which is signed and kept for at least three years.')}</div>
<p class="in d3" style="font-size:26px;color:#cdd3df;margin-top:30px">Skip a box and the endorsement is a signature without evidence.</p>`});

/* 25b SUPERVISING THE FIRST SOLO */
S.push({ id:'solo1', title:'Surveillance of the First Solo', part:'K2 · Supervision and surveillance', n:2,
src:'AIH 8083-9B p. 9-12 (First Solo Flight, Post-Solo Debriefing), p. 9-13 (Practice Landings: full stop landings during the first solo)',
html:()=>`<div class="row"><div class="col" style="width:820px">
 <h2 class="t sm in">On the first solo the instructor is still on duty, on the ground</h2>
 ${pts(['Be present to answer questions or resolve issues during the flight','Pick the time of day: traffic congestion, possible winds, sun angles and reflection','If possible, have a portable radio: it lets you terminate the solo if a situation develops','Keep radio calls to a minimum; <b>do not talk to the learner on short final</b>','Require full stop landings on the first solo: you can stop the flight if necessary','Debrief immediately after the solo, while the flight is “vividly etched” in memory'],'sm')}
</div>
<div class="fig grow">${svg('70 150 780 600',`
 <path id="solopat" d="M300 520 H760 V200 H140 V520 H300" fill="none" stroke="#6aa7ff" stroke-width="4" stroke-dasharray="14 12" opacity=".75"/>
 <path d="M150 520 H300" stroke="#ff7a66" stroke-width="10" stroke-linecap="round" opacity=".85"/>
 ${T(215,578,'short final: silence',{s:24,c:COL.coral})}
 <rect x="280" y="500" width="400" height="40" rx="4" fill="#141c2c" stroke="#3a4f7a"/><path d="M300 520H660" stroke="#e8e4da" stroke-width="3" stroke-dasharray="22 16"/>
 ${T(460,190,'downwind',{s:20,c:'#93a0b8',w:500})}${T(790,360,'crosswind',{s:20,c:'#93a0b8',w:500,x:'transform="rotate(90 790 360)"'})}${T(110,360,'base',{s:20,c:'#93a0b8',w:500,x:'transform="rotate(-90 110 360)"'})}
 <g><animateMotion dur="12s" repeatCount="indefinite" rotate="auto"><mpath href="#solopat"/></animateMotion><use href="#ac-top" x="-24" y="-24" width="48" height="48" transform="rotate(90)" style="--ac-fill:#f2efe6;--ac-mark:#d8ab4e"/></g>
 <g transform="translate(480 660)"><circle cy="-34" r="16" fill="#16264b" stroke="#d8ab4e" stroke-width="3"/><path d="M-20 20c2-30 38-30 40 0z" fill="#16264b" stroke="#d8ab4e" stroke-width="3"/><rect x="18" y="-30" width="10" height="24" rx="3" fill="#d8ab4e"/>
 ${[0,1,2].map(i=>`<path d="M${38+i*14} -40 a${16+i*14} ${16+i*14} 0 0 1 0 ${24+i*6}" fill="none" stroke="#46c8b4" stroke-width="3" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="2s" begin="${i*.3}s" repeatCount="indefinite"/></path>`).join('')}</g>
 ${T(480,735,'Instructor with a portable radio (AIH 9-12)',{s:24,c:COL.teal})}`)}</div></div>`});

/* 25c PRACTICAL TEST RECOMMENDATIONS AND ENDORSEMENTS */
S.push({ id:'recs', title:'Practical Test Recommendations and Endorsements', part:'K2 · Flight instructor responsibilities', n:2,
src:'AIH 8083-9B pp. 9-13 to 9-14 (Practical Test Recommendations) · AC 61-65K (11/14/25), Appendix A, Sample Endorsements',
html:()=>`<div class="row"><div class="col" style="width:880px">
 <h2 class="t sm in">A recommendation is a signature that says the whole ACS was demonstrated</h2>
 ${pts(['Signing the recommendation “imposes a serious responsibility on the flight instructor”','The demonstration “should in no instance be less than the complete procedure prescribed in the applicable ACS/PTS”','The FAA Form 8710-1 recommendation and the logbook endorsement: the AIH says these two dates should be the same','Sample endorsements: AC 61-65, Appendix A. Wording may vary, but at minimum cite the 14 CFR part 61 section completed','Endorsing a pilot who does not meet the requirements is “a serious deficiency in performance”; the FAA may hold the instructor accountable'],'sm')}
</div>
<div class="fig grow">${svg('0 0 860 760',`
 <g class="in d2" transform="rotate(-3 220 330)"><rect x="60" y="90" width="330" height="440" rx="10" fill="#f2efe6"/>${T(225,140,'FAA Form 8710-1',{s:26,c:'#16264b',f:'Barlow Condensed'})}${[0,1,2,3,4,5,6].map(i=>`<path d="M90 ${190+i*34}H360" stroke="#c9d3e6" stroke-width="3"/>`).join('')}${T(225,450,'Instructor’s recommendation',{s:20,c:'#33415c'})}<path class="sig" d="M110 500c30-26 50-6 70-18s30-26 60-8 30 8 60-6" fill="none" stroke="#1c3d8f" stroke-width="4"/></g>
 <g class="in d3" transform="rotate(3 640 330)"><rect x="470" y="90" width="330" height="440" rx="10" fill="#f2efe6"/>${T(635,140,'Logbook',{s:26,c:'#16264b',f:'Barlow Condensed'})}${[0,1,2,3,4,5,6].map(i=>`<path d="M500 ${190+i*34}H770" stroke="#c9d3e6" stroke-width="3"/>`).join('')}${T(635,420,'Endorsement cites the',{s:20,c:'#33415c'})}${T(635,446,'14 CFR part 61 section',{s:20,c:'#33415c'})}<path class="sig" d="M520 500c30-26 50-6 70-18s30-26 60-8 30 8 60-6" fill="none" stroke="#1c3d8f" stroke-width="4"/></g>
 <path d="M300 600 C380 650 480 650 560 600" fill="none" stroke="#d8ab4e" stroke-width="4" marker-end="url(#lrn-arw-am)"/>
 ${T(430,690,'Same date on both (AIH 9-13)',{s:26,c:COL.gold2})}`)}</div></div>`});

/* 26 SUPERVISING PROGRESS */
S.push({ id:'progress', title:'Supervising Progress in Training', part:'K2 · Supervision and surveillance', n:2,
src:'PHAK FAA-H-8083-25C p. 1-19 (part 141 and part 61 training) · AIH 8083-9B p. 8-10 (Keeping the Learner Informed), p. 9-12 (stage checks at FAA-approved schools) · 14 CFR 61.189',
html:()=>`<div class="row"><div class="col" style="width:860px">
 <h2 class="t sm in">Under part 61, the progress structure is yours to supply</h2>
 ${pts(['Part 141 schools teach an established curriculum with an FAA-approved training course outline (TCO); learners are verified before each stage check (AIH 9-12)','Part 61 sets the minimum experience and knowledge but “does not stipulate how the training is to be organized”','An instructor who fails to organize the training can cost the learner time and expense; the PHAK’s answer is a well-documented training syllabus','Keep the learner informed of progress; critiques in writing, such as notes (AIH 8-10)'],'sm')}
</div>
<div class="fig grow">${svg('0 0 860 760',`
 ${T(430,70,'Part 141: FAA-approved TCO',{s:26,c:COL.sky,f:'Barlow Condensed'})}
 <path d="M60 150H800" stroke="#3a4f7a" stroke-width="8"/>${[0,1,2,3].map(i=>`<g class="in d${i+2}"><rect x="${90+i*190}" y="120" width="120" height="60" rx="10" fill="#13213e" stroke="#6aa7ff" stroke-width="3"/>${T(150+i*190,158,'Stage '+(i+1),{s:20})}</g>`).join('')}
 ${T(430,330,'Part 61: structure is mine to supply',{s:26,c:COL.gold2,f:'Barlow Condensed'})}
 <path d="M60 420H800" stroke="#3a4f7a" stroke-width="8" stroke-dasharray="14 14"/>${['Syllabus','Lesson notes','Next-lesson plan','61.189 records'].map((t,i)=>`<g class="in d${i+5}"><rect x="${70+i*190}" y="390" width="150" height="60" rx="10" fill="#13213e" stroke="#d8ab4e" stroke-width="3"/>${T(145+i*190,428,t,{s:19})}</g>`).join('')}
 ${T(430,600,'Same goal: the learner and I both know',{s:26,c:COL.teal})}${T(430,640,'where they stand and what comes next',{s:26,c:COL.teal})}`)}</div></div>`});


/* ---------- PART 3 ---------- */
S.push(divider('d3',3,'Part 3','Qualifications &amp;<br><span class="y">professionalism</span>','Know every system you teach · No expiration date, recent experience instead · Sincerity, acceptance, demeanor, appearance, language, safety practices','K3 · R2'));

/* 29 QUALIFICATIONS */
const QSRC=[['Periodicals','new periodicals and technical publications'],['FAA inspectors and DPEs','personal contacts'],['Instructor clinics','e.g. the FAASTeam/SAFE Flight Instructor Open Forums'],['Veteran flight instructors','additional information and teaching tips (Figure 8-6)']];
S.push({ id:'qual', title:'Flight Instructor Qualifications', part:'K3 · Qualifications', n:3,
src:'AIH 8083-9B pp. 8-6 to 8-7 (follow FAA procedures; Flight Instructor Qualifications) · POH VB-2960 Sect. 2 (G5 standby) · Paragon P100i V1.6 (Garmin G3X)',
html:()=>`<div class="row" style="gap:46px"><div class="col" style="width:900px">
 <h2 class="t sm in">Know every system you teach, and keep up with current requirements</h2>
 ${pts(['Be thoroughly familiar with the functions, characteristics, and proper use of all flight instruments, avionics, and other aircraft systems used for training','Our Pilot 100i: the Garmin G3X and the G5 standby instrument','Continued use of outmoded procedures or obsolete certification requirements “usually involves rationalization”','Follow procedures as the FAA prescribes; for help, ask a more experienced instructor, a DPE or the local FSDO'],'sm')}
</div>
<div class="col grow" style="gap:16px;padding-top:30px">
 <div class="in d2" style="font-family:'Barlow Condensed';font-size:30px;color:#f1cf7f">Stay familiar with current training techniques and certification requirements:</div>
 ${QSRC.map(([h,p],i)=>card(h,p,i%2?'t2':'',i+3)).join('')}
</div></div>`});

/* 29b TEACHING TIPS FROM VETERAN INSTRUCTORS */
S.push({ id:'tips', title:'Teaching Tips From Veteran Flight Instructors', part:'K3 · Qualifications', n:3,
src:'AIH 8083-9B p. 8-7 (Flight Instructor Qualifications, Figure 8-6)',
html:()=>`<div class="row" style="gap:46px;align-items:flex-start"><div class="col" style="width:520px">
 <h2 class="t sm in">Twelve tips the AIH collected from veteran flight instructors</h2>
 ${pts(['Tip 3 is K1c: a high standard of performance','Tip 4: legal does not mean safe; keep supervising','Tip 9: document every training event as though the NTSB were going to read it','Tip 11: each learner sets personal minimums'],'sm')}
</div>
<div class="in d2 grow" style="display:flex;justify-content:center">${FIG('fig8-6.webp','AIH Figure 8-6: Teaching tips from veteran flight instructors. 1 Use a video device to rehearse preflight briefings until delivery is polished. 2 Find a mentor to provide a second opinion on how well a learner is performing during critical phases of flight training, such as first solo, for the first few pilot trainings. 3 Encourage a high standard of performance. 4 Just because it is legal does not make it safe; maintain a high level of supervision of pilot training operations. 5 Develop a safety-culture environment. 6 Assign organized, specific, appropriate homework after each flight session. 7 Use all available tools to supplement teaching and assignments. 8 Know the background, credentials, security issues, medications, etc., of the learner before climbing into the cockpit. 9 Thoroughly and carefully document all training events as though the NTSB were going to read them. 10 Postflight debriefing after an FAA checkride is an excellent opportunity for additional learning. 11 Encourage each learner to establish personal minimums. 12 Include a review of NTSB accident reports during advanced instructional activity.','<b>Figure 8-6.</b> Teaching tips from veteran flight instructors. AIH p. 8-7','width:1020px')}</div></div>`});

/* 30 CFI CERTIFICATE DURATION: TIMELINE (61.197 window, 61.199) */
const TLX = m => 100+m*40;
S.push({ id:'cfidur', title:'Qualifications: No Expiration Date, Recent Experience Instead', part:'K3 · Qualifications', n:3,
src:'14 CFR 61.19(d) · 61.197(a)-(c), (e) · 61.199(a)(1)-(2) · 61.56(c)-(d) (eCFR current to 12/18/2026) · drawing not to scale',
html:()=>`<h2 class="t sm in">No expiration date, but privileges run on recent experience</h2>
${pts(['<b>61.19(d)(1):</b> issued on or after <b>Dec. 1, 2024</b>: no expiration date. <b>(d)(2):</b> issued before: expires 24 calendar months from the month issued, renewed or reinstated; renew by meeting 61.197(b) before the expiration month (61.197(e))','Acting as PIC still needs a 61.56 flight review; a flight instructor practical test passed in that period replaces it (61.56(d)(2))'],'sm')}
<div class="in d3" style="margin-top:26px"><svg class="ce" viewBox="0 0 1700 430" role="img" aria-label="Timeline: the month recent experience is met starts a 24 calendar month period. The 3 calendar months before the last month are an early renewal window. After the last month, privileges lapse: within 3 calendar months a refresher course reinstates them, after that a practical test.">
 <rect x="${TLX(0)}" y="150" width="${TLX(24)-TLX(0)}" height="56" rx="8" fill="#13213e" stroke="#2b3d66"/>
 <rect x="${TLX(21)}" y="150" width="${TLX(24)-TLX(21)}" height="56" fill="#46c8b444" stroke="#46c8b4" stroke-width="2"/>
 <rect x="${TLX(24)}" y="150" width="40" height="56" fill="#d8ab4e" />
 <rect x="${TLX(25)}" y="150" width="120" height="56" fill="#ff7a6633" stroke="#ff7a66" stroke-width="2"/>
 <rect x="${TLX(28)}" y="150" width="${1640-TLX(28)}" height="56" fill="#ff454522" stroke="#ff4545" stroke-width="2" stroke-dasharray="8 6"/>
 <circle cx="${TLX(0)}" cy="178" r="14" fill="#d8ab4e"/>
 ${T(TLX(0),120,'Month met: period starts',{s:24,c:COL.gold2,a:'start'})}${T(TLX(0),240,'61.197(a)(1) or (2)',{s:19,c:COL.dim,a:'start',w:500})}
 ${T((TLX(0)+TLX(21))/2,186,'recent-experience period: preceding 24 calendar months',{s:24,c:COL.ink})}
 ${ar(`M${TLX(21)+60} 112V142`,'thrust')}${T(TLX(21)+60,60,'3 calendar months preceding the last month',{s:22,c:COL.teal})}${T(TLX(21)+60,92,'met here: new period starts from the last month',{s:19,c:COL.teal,w:500})}
 ${T(TLX(24)+20,240,'Last month',{s:22,c:COL.gold2})}${T(TLX(24)+20,266,'61.197(a)(3)',{s:19,c:COL.dim,w:500})}
 ${T(TLX(25)+60,310,'≤ 3 calendar months:',{s:21,c:COL.coral})}${T(TLX(25)+60,338,'refresher course or test',{s:21,c:COL.coral})}${T(TLX(25)+60,364,'61.199(a)(1)',{s:19,c:COL.dim,w:500})}
 ${T((TLX(28)+1640)/2,310,'> 3 calendar months:',{s:21,c:'#ff8a80'})}${T((TLX(28)+1640)/2,338,'practical test',{s:21,c:'#ff8a80'})}${T((TLX(28)+1640)/2,364,'61.199(a)(2)',{s:19,c:COL.dim,w:500})}
 ${T((TLX(25)+1640)/2,120,'Lapsed: no instructor privileges, 61.197(c)',{s:22,c:'#ff8a80'})}
 ${ar(`M${TLX(25)+60} 214V280`,'rd')}${ar(`M${(TLX(28)+1640)/2} 214V280`,'rd')}
</svg></div>`});

/* 31 THE SIX 61.197(b) ITEMS */
const OPT197 = [
 ['(b)(1)','Practical test for an instructor rating, or an additional one'],
 ['(b)(2)(i)','Endorse 5+ applicants, 80% passing on the first attempt'],
 ['(b)(2)(ii)','Check pilot, chief instructor or similar evaluator role'],
 ['(b)(2)(iii)','Approved refresher course in the preceding 3 calendar months'],
 ['(b)(2)(iv)','Military instructor or examiner proficiency check'],
 ['(b)(2)(v)','Instructor in an FAA-sponsored pilot proficiency program: a phase in the preceding 12 calendar months, 15+ flight activities, 5+ different pilots']];
S.push({ id:'opt197', title:'Six Ways to Meet 61.197 Recent Experience', part:'K3 · Qualifications', n:3,
src:'14 CFR 61.197(b)(1), (b)(2)(i)-(v) (eCFR current to 12/18/2026) · AFH 8083-3C p. 1-7 (Wings program)',
html:()=>`<h2 class="t sm in">Any one of six items in the 24 months keeps privileges alive</h2>
<div class="grid2 in d1" style="gap:16px 26px;margin-top:10px">${OPT197.map(([c,t],i)=>`<div class="in d${i+1}" style="display:flex;gap:18px;align-items:center;padding:18px 22px;border-radius:12px;background:#0d1830;border:1px solid #26385c;min-height:110px"><span class="tag" style="flex:none;font-size:21px;color:${i===5?COL.teal:COL.gold2}">${c}</span><span style="font-size:27px;line-height:1.3;color:#e8e4da">${t}</span></div>`).join('')}</div>
<p class="in d7" style="font-size:24px;color:#93a0b8;margin-top:22px">Each (b)(2) item needs documentation submitted “in a form and manner acceptable to the Administrator.” The AFH calls the FAA proficiency program the Wings program (AFH 1-7).</p>`});

/* 32 PROFESSIONALISM */
const PRO = [['S','Sincerity','Honest; never pretend to knowledge'],['A','Acceptance','Take learners as they are; never ridicule'],['D','Demeanor','Calm, thoughtful, disciplined'],['P','Appearance and habits','Neat, clean, appropriate'],['P','Proper language','No profanity: it breeds distrust']];
S.push({ id:'pro', title:'Professionalism', part:'K3 · Professionalism', n:3,
src:'AIH 8083-9B pp. 8-7 to 8-9 (Professionalism: Sincerity, Acceptance of the Learner, Personal Appearance and Habits, Demeanor, Proper Language) · SAD PPS is my memory aid',
html:()=>`<h2 class="t sm in">Five traits make an instructor someone a learner can trust</h2>
<p class="lead in d1" style="margin-bottom:26px;font-size:28px">AIH 8-7 to 8-9: the instructor is “the central figure in aviation training” and needs to be a professional. My memory aid: <b class="y">SAD PPS</b>; the last S is safety practices (8-6).</p>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:20px">${PRO.map(([l,h,p],i)=>`<div class="card in d${i+2}" style="min-height:400px;display:flex;flex-direction:column;gap:14px"><span style="font-family:'Barlow Condensed';font-size:110px;line-height:.85;font-weight:800;color:#d8ab4e">${l}</span><h3 style="margin:0;font-size:34px">${h}</h3><p style="font-size:25px">${p}</p></div>`).join('')}</div>`});

/* 32b INSTRUCTOR DO'S AND DON'TS */
S.push({ id:'dos', title:'Professional Behavior: Instructor Do’s and Don’ts', part:'K3 · Professionalism', n:3,
src:'AIH 8083-9B pp. 8-6 to 8-8 (FAASTeam; Professionalism; Figure 8-7, Guidelines for an aviation instructor)',
html:()=>`<div class="row" style="gap:34px"><div class="col" style="width:440px">
 <h2 class="t sm in">Being a professional means behaving like one</h2>
 ${pts(['Strive for the highest level of knowledge, training, and currency','Commit to lifelong learning through study, service, and membership in professional organizations (SAFE, NAFI)','Partner with the FAA Safety Team (FAASTeam) to advocate safety','Practice the Instructor Do’s list when teaching a learner'],'xs')}
</div>
<div class="grow in d3" style="display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start">
 ${FIG('fig8-7a.webp','AIH Figure 8-7, Instructor Do’s: be professional at all times, be sincere, present a professional appearance and personal habits, maintain a calm demeanor, practice safety and accident prevention at all times, avoid profanity, define common terms, continue professional development, minimize learner frustration, motivate the learner, keep the learner informed, approach each learner as an individual, give credit when due, criticize constructively, be consistent, admit errors.','<b>Figure 8-7.</b> Guidelines for an aviation instructor (Do’s). AIH p. 8-8')}
 ${FIG('fig8-7b.webp','AIH Figure 8-7, Instructor Don’ts: ridicule the learner’s performance, use profanity, model irresponsible flight behaviors, say one thing but do another, forget personal hygiene, disrespect the learner, demand unreasonable progress, forget the learner is new to aviation jargon, set the learner up for failure, correct errors without an explanation of what went wrong.','<b>Figure 8-7.</b> (Don’ts). AIH p. 8-8')}
</div></div>`});

/* 33 SAFETY PRACTICES */
S.push({ id:'safety', title:'Safety Practices: The Way I Fly Is the Way They Fly', part:'K3 · Professionalism', n:3,
src:'AIH 8083-9B p. 8-6 (Safety Practices and Accident Prevention; the instructor as role model) · AFH 8083-3C p. 1-7 (flying habits of the flight instructor)',
html:()=>`<div class="row"><div class="col" style="width:980px">
 <h2 class="t sm in">Safety practices are taught every flight, by example</h2>
 ${pts(['AIH 8-6: safety practices “mean little to a learner if the instructor does not demonstrate them consistently”','“One of the best actions … is to emphasize safety by example”','AFH 1-7: learners see their instructor as “a paragon of flying proficiency”; a good instructor “meticulously observes the safety practices taught”','Every checklist, clearing turn and briefing shows the learner what normal looks like'],'sm')}
</div>
<div class="col grow" style="justify-content:center"><button class="card in d3" data-go="mirror" style="text-align:left;cursor:pointer;border-color:#46c8b4"><h3 style="color:#46c8b4">S · Safety practices ›</h3><p>Back to the copy loop</p></button></div></div>`,
init(el,k){ el.querySelectorAll('[data-go]').forEach(b=>k.on(b,'click',()=>{ const i=idx(b.dataset.go); if(i>=0) DECK.go(i); })); }
});

/* 34 DEMEANOR DETAIL */
S.push({ id:'demeanor', title:'Demeanor: What Erodes It', part:'K3 · Professionalism', n:3,
src:'AIH 8083-9B p. 8-9 (Demeanor, Proper Language)',
html:()=>`<div class="row"><div class="col" style="width:800px">
 <h2 class="t sm in">A predictable demeanor lets the learner focus on flying</h2>
 <p class="lead in d1">AIH 8-9: calm, thoughtful and disciplined. These work against it.</p>
</div>
<div class="col grow" style="gap:14px;padding-top:24px">
 ${['Contradictory directions','Inconsistent reactions to the same thing','Unreasonable demands','Unfair criticism','An overbearing manner','A flippant attitude','Profanity: it leads to distrust'].map((x,i)=>`<div class="in d${Math.min(8,i+1)}" style="display:flex;align-items:center;gap:18px;font-size:30px;padding:14px 20px;border-radius:12px;background:#0d1830;border:1px solid #26385c"><span style="width:16px;height:16px;border-radius:50%;background:#ff7a66;flex:none"></span>${x}</div>`).join('')}
</div></div>`});

/* 35 EVALUATION OF LEARNER ABILITY */
S.push({ id:'evalab', title:'Evaluating Learner Ability and Keeping Them Informed', part:'K3 · Professionalism', n:3,
src:'AIH 8083-9B pp. 8-9 to 8-10 (Evaluation of Learner Ability, Demonstrated Ability, Keeping the Learner Informed)',
html:()=>`<h2 class="t sm in">Evaluate element by element, then say exactly what to fix</h2>
<div class="row" style="margin-top:20px">
 <div class="col grow">${card('Demonstrated ability','Judge against the standard, element by element, not on an overall impression.','',1,'min-height:320px')}</div>
 <div class="col grow">${card('Keeping them informed','They always know where they stand and what comes next.','t2',2,'min-height:320px')}</div>
 <div class="col grow">${card('Explaining an error','“High from the base turn because the power came out late” beats “bad approach.”','s2',3,'min-height:320px')}</div>
</div>`});


/* ---------- PART 4 ---------- */
S.push(divider('d4',4,'Part 4','Professional<br><span class="y">development</span>','Continuing education · Exchange of ideas · Reflective teaching · Library · Additional ratings · Staying up to date','K4'));

/* 38 CERLAS OVERVIEW */
const CER = [['C','Continuing education','WINGS, seminars, refresher courses','dev'],['E','Exchange of ideas','How others explain hard concepts','reflect'],['R','Reflective teaching','What I did, what I learned','reflect'],['L','Library','Current FAA publications','library'],['A','Additional ratings','CFII, MEI; also the Gold Seal','reflect'],['S','Staying up to date','Rules and procedures change','cfidur']];
S.push({ id:'cerlas', title:'Professional Development: CERLAS', part:'K4 · Professional development', n:4,
src:'AIH 8083-9B pp. 8-6 (self-evaluate), 8-7 (library; veteran instructors), 8-10 to 8-12 (Professional Development, Continuing Education, Sources of Material) · AFH 1-7 (Wings) · CERLAS is my memory aid',
html:()=>`<h2 class="t sm in">Six habits keep an instructor from plateauing</h2>
<p class="lead in d1" style="margin-bottom:24px">AIH 8-10: professional instructors don’t become complacent. My memory aid: <b class="y">CERLAS</b>. Tap one.</p>
<div class="grid3">${CER.map(([l,h,p,id],i)=>`<button class="card in d${i+2}" data-go="${id}" style="text-align:left;cursor:pointer;display:flex;gap:20px;align-items:flex-start;min-height:200px"><span style="font-family:'Barlow Condensed';font-size:90px;line-height:.85;font-weight:800;color:#d8ab4e">${l}</span><span><h3>${h}</h3><p style="font-size:26px">${p}</p></span></button>`).join('')}</div>`,
init(el,k){ el.querySelectorAll('[data-go]').forEach(b=>k.on(b,'click',()=>{ const i=idx(b.dataset.go); if(i>=0) DECK.go(i); })); }
});

/* 39 CONTINUING EDUCATION */
S.push({ id:'dev', title:'Continuing Education', part:'K4 · Professional development', n:4,
src:'AIH 8083-9B pp. 8-10 to 8-11 (Professional Development, Continuing Education: Government, Educational/Training Institutions, Commercial Organizations, Industry Organizations)',
html:()=>`<h2 class="t sm in">Continuing education comes from four kinds of source</h2>
<p class="lead in d1" style="margin-bottom:24px">AIH 8-10 to 8-11. It’s easy to plateau after the checkride.</p>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px">
 ${card('Government','FAA safety seminars; regulations, ACs and notices on faa.gov; the Pilot Proficiency Awards Program; Gold Seal Flight Instructor Certificate (AC 61-65); FAA-approved refresher courses, FIRCs (AC 61-83)','',2,'min-height:380px')}
 ${card('Educational institutions','Community colleges, technical schools and universities: degree programs or single-subject courses','s2',3,'min-height:380px')}
 ${card('Commercial organizations','Publishers and training providers; courses such as mountain flying, spin training, upset prevention and recovery; additional category and class ratings','t2',4,'min-height:380px')}
 ${card('Industry organizations','Publications, local chapters, safety symposiums and training clinics: a chance to exchange information with other instructors','',5,'min-height:380px')}
</div>`});

/* 40 LIBRARY */
const LIB = [['14 CFR','regulations pertinent to pilot qualification and certification'],['AIM','Aeronautical Information Manual'],['ACS / PTS','the standards for each certificate'],['Training manuals','pilot training manuals and FAA handbooks'],['Advisory Circulars','current ACs on faa.gov; many are references'],['Periodicals','aviation periodicals and technical journals']];
S.push({ id:'library', title:'Keep a Current Library', part:'K4 · Professional development', n:4,
src:'AIH 8083-9B p. 8-6 (“maintain a current library”), p. 8-7 (“Professionals build a library of resources”), pp. 8-11 to 8-12 (Sources of Material, Printed Material, Electronic Sources)',
html:()=>`<div class="row"><div class="col" style="width:760px">
 <h2 class="t sm in">Check the edition before you teach from it</h2>
 ${pts(['Two reasons (AIH 8-11): fresh material keeps instruction interesting and up to date, and it keeps the instructor well informed','Printed material is portable but takes space and is slow to keep current; most FAA material is also electronic'],'sm')}
</div>
<div class="fig grow">${svg('0 0 960 760',`<path d="M40 700H920" stroke="#3a4f7a" stroke-width="8"/>${LIB.map(([t,s],i)=>{ const x=80+i*140, h=340+((i*53)%140); return `<g class="in d${i+1}"><rect x="${x}" y="${700-h}" width="120" height="${h}" rx="6" fill="${['#16264b','#1b2c52','#13213e','#203259'][i%4]}" stroke="#d8ab4e" stroke-width="2"/><rect x="${x}" y="${700-h+24}" width="120" height="6" fill="#d8ab4e"/>${T(x+60,700-h/2+10,t,{s:30,f:'Barlow Condensed',x:`transform="rotate(-90 ${x+60} ${700-h/2+10})"`})}</g>`; }).join('')}
`)}<div id="libd" style="position:absolute;left:0;right:0;top:0;font-size:26px;color:#cdd3df;text-align:center"></div></div></div>`,
init(el,k){ const d=el.querySelector('#libd'); el.querySelectorAll('.fig g').forEach((g,i)=>{ if(!LIB[i]) return; g.style.cursor='pointer'; const sh=()=>{ d.innerHTML=`<b class="y">${LIB[i][0]}</b> · ${LIB[i][1]}`; }; k.on(g,'mouseenter',sh); k.on(g,'click',sh); }); d.innerHTML='<span class="dim">Tap a book</span>'; }
});

/* 43 LEARNING FROM OTHERS AND FROM YOURSELF */
S.push({ id:'reflect', title:'Learning From Other Instructors, and From Yourself', part:'K4 · Professional development', n:4,
src:'AIH 8083-9B p. 8-7 (veteran flight instructors), p. 8-6 (successful instructors continue to self-evaluate), pp. 8-10 to 8-11 (Gold Seal; additional category and class ratings; exchange information) · 14 CFR 61.197(b)(1)',
html:()=>`<div class="row"><div class="col" style="width:900px">
 <h2 class="t sm in">Every lesson teaches the instructor too</h2>
 ${pts(['<b>Exchange ideas</b> with veteran instructors: how they explain the hard concepts','<b>Reflect</b> after each lesson: what worked, what I’ll change. The AIH asks instructors to keep evaluating themselves','<b>Additional ratings:</b> CFII, MEI (and the Gold Seal certificate); an added instructor rating also meets 61.197(b)(1)','<b>Stay up to date:</b> check the current text before you teach'],'sm')}
</div>
<div class="fig grow"><canvas id="rfc"></canvas></div></div>`,
init(el,k){ const c=el.querySelector('#rfc'), g=c.getContext('2d'); c.width=800; c.height=800; const L=['Plan','Teach','Debrief','Reflect','Adjust'];
  k.raf(t=>{ const a0=t/3000; g.clearRect(0,0,800,800); const cx=400,cy=400,R=250;
    g.strokeStyle='#2b3d66'; g.lineWidth=40; g.beginPath(); g.arc(cx,cy,R,0,7); g.stroke();
    g.strokeStyle='#d8ab4e'; g.lineWidth=40; g.lineCap='round'; g.beginPath(); g.arc(cx,cy,R,a0,a0+1.1); g.stroke(); g.lineCap='butt';
    g.font='700 36px Barlow Condensed'; g.textAlign='center'; L.forEach((l,i)=>{ const a=i/L.length*Math.PI*2-Math.PI/2; const on=Math.abs(((a-a0-.55)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI)<.6; g.fillStyle=on?'#f1cf7f':'#cdd3df'; g.fillText(l,cx+Math.cos(a)*(R+90),cy+Math.sin(a)*(R+90)+12); });
    g.fillStyle='#46c8b4'; g.font='800 46px Barlow Condensed'; g.fillText('Every lesson',cx,cy-6); g.fillStyle='#93a0b8'; g.font='600 28px Barlow'; g.fillText('teaches the instructor too',cx,cy+36); g.textAlign='start'; }); }
});


/* ---------- PART 5 ---------- */
S.push(divider('d5',4,'Part 5','Ethics &amp;<br><span class="y">conduct</span>','Safety first · Honest records · Endorse only what was demonstrated · Follow the rules you teach','K5 · R2'));

/* 46 ETHICS: WHAT THE FAA SAYS */
S.push({ id:'ethics', title:'Instructor Ethics and Conduct: The FAA Anchors', part:'K5 · Ethics and conduct', n:4,
src:'AIH 8083-9B p. 8-6 (Aviator’s Model Code of Conduct; Safety Practices and Accident Prevention) · AFH 8083-3C p. 1-7 (observes all regulations and recognized safety practices)',
html:()=>`<div class="row"><div class="col" style="width:880px">
 <h2 class="t sm in">Compliance can’t foresee everything, so instructors must be proactive</h2>
 ${pts(['In aviation training, <b>safety is paramount</b>','Regulations reduce hazards; instructors must still be <b>proactive</b>','AFH 1-7: a good instructor “carefully observes all regulations and recognized safety practices during all flight operations”','The AIH points to the <b>Aviator’s Model Code of Conduct</b>: broad guidance, “not a ‘standard’,” for your own practice and self-evaluation'],'sm')}
</div>
<div class="col grow" style="padding-top:20px">
 <div class="panel in d3"><div style="font-family:'Barlow Condensed';font-size:30px;color:#f1cf7f;margin-bottom:12px">The Code’s seven sections (as the AIH lists them)</div>
 ${pts(['General responsibilities of aviators','Passengers and people on the surface','Training and proficiency','Security','Environmental issues','Use of technology','Advancement and promotion of general aviation'],'xs')}</div>
</div></div>`});

/* 47 INTEGRITY IN RECORDS */
S.push({ id:'integrity', title:'Integrity: Records and Endorsements', part:'K5 · Ethics and conduct', n:4,
src:'14 CFR 61.189(a)-(c) · AIH 8083-9B p. 8-7 (Figure 8-6, tip 9), p. 8-8 (Sincerity), p. 9-14 (endorsing a pilot who is not proficient)',
html:()=>`<div class="row"><div class="col" style="width:860px">
 <h2 class="t sm in">A logbook entry is a signed statement of fact</h2>
 ${pts(['<b>61.189:</b> sign the logbook of each person you train; record each solo endorsement, and each knowledge or practical test endorsement with kind of test, date and result; keep the records <b>at least 3 years</b>','AIH Figure 8-6, tip 9: “Thoroughly and carefully document all training events as though the NTSB were going to read them”','Endorsing a learner who is not proficient: “a breach of faith with the learner” (AIH 9-14)','Log what happened: no inflated or backdated time'],'sm')}
</div>
<div class="fig grow">${svg('0 0 820 760',`<g transform="rotate(-4 410 380)"><rect x="80" y="80" width="660" height="600" rx="10" fill="#f2efe6"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<path d="M100 ${160+i*42}H720" stroke="#c9d3e6" stroke-width="2"/>`).join('')}${[220,330,440,560].map(x=>`<path d="M${x} 120V660" stroke="#e3c98f" stroke-width="2"/>`).join('')}
 ${T(110,140,'DATE',{s:18,c:'#33415c',a:'start',f:'JetBrains Mono, monospace'})}${T(230,140,'AIRCRAFT',{s:18,c:'#33415c',a:'start',f:'JetBrains Mono, monospace'})}${T(340,140,'DUAL',{s:18,c:'#33415c',a:'start',f:'JetBrains Mono, monospace'})}${T(450,140,'SOLO',{s:18,c:'#33415c',a:'start',f:'JetBrains Mono, monospace'})}${T(570,140,'REMARKS',{s:18,c:'#33415c',a:'start',f:'JetBrains Mono, monospace'})}
 ${T(380,202,'1.2',{s:24,c:'#33415c',a:'start',f:'JetBrains Mono, monospace'})}${T(380,244,'1.4',{s:24,c:'#33415c',a:'start',f:'JetBrains Mono, monospace'})}
 <g><text x="480" y="286" fill="#33415c" font-size="24" font-family="JetBrains Mono, monospace">1.0</text><path d="M470 278H530" stroke="#ff7a66" stroke-width="4" opacity="0"><animate attributeName="opacity" to="1" begin="1.4s" dur=".2s" fill="freeze"/></path><text x="540" y="290" fill="#ff7a66" font-size="22" font-family="Barlow" font-weight="700" opacity="0">never happened<animate attributeName="opacity" to="1" begin="1.6s" dur=".3s" fill="freeze"/></text></g>
 <path class="sig" d="M560 600c30-30 50-10 70-20s30-30 60-10" fill="none" stroke="#1c3d8f" stroke-width="4"/></g>
 ${T(410,735,'A record is a statement of fact, signed',{s:26,c:COL.gold2})}`)}</div></div>`});

/* 48 FLOWCHART: ASKED TO SIGN */
S.push({ id:'signflow', title:'Flowchart: Asked to Sign Something You Didn’t See', part:'K5 · Ethics and conduct', n:4,
src:'14 CFR 61.189(a), (c), 61.195(d) · AIH 8083-9B p. 9-13 (Pilot Supervision), p. 9-14 (endorsing a learner who is not proficient)',
html:()=>`<h2 class="t sm in">Asked to sign something you didn’t see? The answer is no</h2>
<div class="in d1" style="max-width:1700px"><svg class="ce" viewBox="0 0 1700 660" role="img" aria-label="Flowchart. Asked to sign or log training. Did I give the training and see it? No: don't sign, fly with them first. Yes: was it to standard? No: not yet, debrief and re-fly. Yes: sign, record and keep three years.">
 ${nd(200,100,340,118,'Asked to sign or log','endorsement, logbook, record')}
 ${ar('M372 100H498')}
 ${nd(760,100,520,118,'Did I give the training and see it?','61.189(a), 61.195(d)','gd')}
 ${ar('M1022 100H1278','rd')}${lb(1150,62,70,'NO','rd')}
 ${nd(1450,100,340,118,'Don’t sign','fly with them first','rd')}
 ${ar('M760 162V258','thrust')}${lb(810,210,76,'YES','thrust')}
 ${nd(760,320,520,118,'Was it to standard?','AIH 9-14: not proficient = no','gd')}
 ${ar('M1022 320H1278','rd')}${lb(1150,282,70,'NO','rd')}
 ${nd(1450,320,340,118,'Not yet','debrief the element, re-fly','rd')}
 ${ar('M760 382V478','thrust')}${lb(810,430,76,'YES','thrust')}
 ${nd(760,540,520,118,'Sign and record','keep the records 3 years, 61.189(c)','ok')}
 <text class="note" x="1450" y="210" text-anchor="middle">AIH 9-14: “a breach of faith”</text>
</svg></div>
<p class="in d3" style="font-size:26px;color:#cdd3df;margin-top:6px">Deadlines and friendship don’t change the answer.</p>`});

/* 49 MY CONDUCT COMMITMENTS */
const COMMIT = [
 ['M','Make safety the number one priority','Safety first','A line of storms is building on a learner’s solo cross-country route. I hold the flight, however disappointed they are.','AIH 8-6: safety is paramount'],
 ['D','Develop and exercise good judgment','Good judgment','On a marginal-weather preflight I talk through my go/no-go reasoning out loud: the weather, its movement, my outs.','AIH 1-19: ADM'],
 ['R','Recognize and manage risk effectively','Manage risk','PAVE, IMSAFE, a FRAT and a risk matrix. A learner arrives fatigued: I reschedule the demanding lesson.','AIH Ch. 1; RMH'],
 ['B','Be accountable for training outcomes','Accountable','I own whether the learner is ready. If one I signed off fails a maneuver, I look at my training first.','AIH 9-13 to 9-14; 61.195(d)'],
 ['A','Act with honesty and integrity','Honesty','Accurate entries and endorsements. Never backdate or inflate time to speed up a milestone.','AIH 8-8 sincerity; 14 CFR 61.189'],
 ['A','Act with responsibility and courtesy','Courtesy','Professional with learners, pilots and airport staff; patient when a nervous learner’s lesson runs long.','AIH 8-9: common courtesy, demeanor'],
 ['A','Adhere to prudent operating practices','Prudent practices','Checklists, procedures and personal minimums. A full preflight even on the fifth flight of the day.','AIH 8-6 role model; personal minimums AIH 1-4'],
 ['A','Adhere to applicable laws and regulations','Laws and regulations','No solo on an endorsement more than 90 days old until I’ve flown with them and re-endorsed them.','14 CFR 61.87(n), (p)']];
S.push({ id:'commit', title:'Instructor Ethics and Conduct: MDRBAAAA, My Summary', part:'K5 · Ethics and conduct', n:4,
src:'My own summary and memory aid (MDRBAAAA), not an FAA list; each anchor is its FAA source: AIH 8083-9B pp. 1-4, 1-19, 8-6, 8-8, 8-9, 9-13 to 9-14 · RMH · 14 CFR 61.87(n),(p), 61.189, 61.195(d)',
html:()=>`<h2 class="t sm in">Eight habits sum up ethical instructing: <span class="y">MDRBAAAA</span></h2>
<p class="lead in d1" style="margin-bottom:18px;font-size:26px">My own summary and memory aid, not an FAA list; each carries its FAA source.</p>
<div class="grid2" style="gap:12px 26px">${COMMIT.map((c,i)=>`<div class="in d${Math.min(8,i+2)}" style="display:grid;grid-template-columns:58px 1fr;gap:16px;align-items:center;padding:12px 18px;border-radius:12px;background:#0d1830;border:1px solid #26385c"><span style="font-family:'Barlow Condensed';font-size:58px;line-height:.9;font-weight:800;color:#d8ab4e;text-align:center">${c[0]}</span><span><span style="display:block;font-size:26px;line-height:1.25;color:#f2efe6;font-weight:700">${c[1]}</span><span class="tag" style="font-size:18px;margin-top:6px">FAA anchor: ${c[4]}</span></span></div>`).join('')}</div>`});


/* ---------- PART 6 ---------- */
S.push(divider('d6',4,'Part 6','Managing the<br><span class="y">instructor’s risks</span>','Identify, assess and mitigate the risks of fulfilling responsibilities and of exhibiting professionalism','R1 · R2'));

/* 52 R1 */
const R1 = [
 ['Pressure to solo a learner who is behind schedule','The learner and the syllabus both want it; consistency isn’t there yet.','Hold the standard; show the learner the evidence (their own landing record); set clear targets for the next lessons. 61.195(d)(1).'],
 ['Instructor fatigue','A long day of back-to-back lessons erodes judgment and supervision.','Plan within 61.195(a): no more than 8 hours of flight training in any 24 consecutive hours; run IMSAFE on myself; reschedule.'],
 ['Losing track of a learner’s progress','Several learners, part 61 flexibility, gaps between lessons.','Syllabus and written records each lesson; 61.189 records; brief the plan and debrief the result every time.'],
 ['Covering material instead of teaching it','The lesson plan gets “done” but the learner can’t perform.','Measure learning against the standard; repeat or re-sequence blocks; adjust the method to the learner.']];
const riskCards=(R,gid)=>`<div class="grid2" id="${gid}" style="gap:14px 22px">${R.map((r,i)=>`<div class="card in d${i+2}" style="padding:16px 22px"><h3 style="margin:0 0 6px;font-size:29px">${r[0]}</h3><p style="font-size:21px;line-height:1.3">${r[1]}</p><p style="font-size:21px;line-height:1.3;color:#46c8b4;margin-top:6px"><b>Mitigate:</b> ${r[2]}</p></div>`).join('')}</div>`;
S.push({ id:'r1', title:'Risk: Fulfilling Instructor Responsibilities', part:'R1 · Fulfilling responsibilities', n:4,
src:'FAA-S-ACS-25 FI.I.E.R1 · AIH 8083-9B pp. 1-7 (IMSAFE), 8-1 to 8-5, 9-13 to 9-14 · RMH 8083-2A Ch. 3 (hazards), p. 4-1 (likelihood and severity), Ch. 5 (mitigating) · 14 CFR 61.189, 61.195(a),(d)',
html:()=>`<h2 class="t sm in">Endorsing a learner who isn’t ready breaks faith, and the FAA may hold you accountable</h2>
<div class="in d1">${chain4([['Instructor shortcut','solo after one clean pattern','rd'],['Not proficient','consistency never shown (8-5)'],['Endorsed anyway','“a breach of faith” (9-14)'],['Accountable','the FAA may hold the instructor','rd']],['','',''],['rd','rd','rd'],'Cause and effect: an instructor shortcut leads to a learner who is not proficient being endorsed anyway, a breach of faith for which the FAA may hold the instructor accountable.',170)}</div>
<p class="in d2" style="font-size:25px;color:#cdd3df;margin:10px 0 14px"><b class="y">Identify</b> the hazard · <b class="y">assess</b> its likelihood and severity (RMH 4-1) · <b class="y">mitigate</b>.</p>
${riskCards(R1,'r1g')}`});

/* 53 R2 */
const R2 = [
 ['Complacency after the checkride','I stop studying; my knowledge drifts out of date.','Continuing education (FAASTeam, the Wings program), a current library, check the edition before teaching (AIH 8-7, 8-10).'],
 ['Bluffing an answer','A wrong answer stated with confidence gets learned.','Sincerity: “I’m not sure, let’s look it up together.” Admit errors at the next lesson.'],
 ['Frustration showing in the cockpit','Inconsistent reactions, unfair criticism, sarcasm.','Demeanor: calm and consistent; debrief later; take a break or end the lesson.'],
 ['Habits that undercut the message','Skipping steps “because I’m the instructor.”','Role model: do it the way I want it copied, every flight.']];
S.push({ id:'r2', title:'Risk: Exhibiting Professionalism', part:'R2 · Exhibiting professionalism', n:4,
src:'FAA-S-ACS-25 FI.I.E.R2 · AIH 8083-9B pp. 8-4, 8-6 (learners imitate the instructor’s habits), 8-7 to 8-10 · RMH 8083-2A p. 4-1 · AFH 1-7',
html:()=>`<h2 class="t sm in">Unsafe instructor habits transfer straight to the learner</h2>
<div class="in d1">${chain4([['I skip a checklist item','“I know this airplane”','rd'],['Learner copies it','consciously or not'],['Checklists feel optional','the lesson I never meant'],['Habit outlives training','long after I’m gone','rd']],['','',''],['rd','rd','rd'],'Cause and effect: the instructor skips a checklist item, the learner copies it, checklists come to feel optional, and the habit outlives training.',170)}</div>
<p class="in d2" style="font-size:25px;color:#cdd3df;margin:10px 0 14px"><b class="y">Identify</b> the hazard · <b class="y">assess</b> its likelihood and severity (RMH 4-1) · <b class="y">mitigate</b>.</p>
${riskCards(R2,'r2g')}`});

/* ---------- PART 7 ---------- */
S.push(divider('d7',4,'Part 7','Teaching it<br><span class="y">professionally</span>','Deliver ground or flight instruction on an evaluator-assigned Task, consistent with K1 through K5','S1'));

/* 57 S1: TEACH AN ASSIGNED TASK */
const S1T = ['Steep turns','Soft-field takeoff and climb','Weather information','Slow flight','Emergency approach and landing'];
const S1B = [['K1','State the objective and the standard'],['K1','Fit the explanation to this learner'],['K1','Debrief: credit, element, correction'],['K2','Eyes outside; clear first'],['K2','Next step decided by evidence'],['K3','Know the airplane’s “why”'],['K3','Calm, plain, honest “let me check”'],['K4','Cite the current edition'],['K5','Endorse or log only what happened'],['K3','Checklist every time']];
S.push({ id:'s1', title:'S1: Teaching an Evaluator-Assigned Task, Professionally', part:'S1 · Skill', n:4,
src:'FAA-S-ACS-25 FI.I.E.S1 · checklist items from AIH 8083-9B pp. 8-1 to 8-10, 9-11 to 9-14 (K1 to K5 as taught in this lesson)',
html:()=>`<h2 class="t sm in">Teach any assigned Task so the evaluator sees K1 to K5</h2>
<p class="in d1" style="font-size:24px;color:#f1cf7f;font-family:'JetBrains Mono',monospace;margin:0 0 18px;max-width:1650px">S1 · “Deliver ground or flight instruction on an evaluator-assigned Task in a manner consistent with instructor responsibilities and professional characteristics as stated in K1 through K5.”</p>
<div class="ctl in d1" style="margin-bottom:18px"><span style="font-size:24px;color:#93a0b8">Evaluator assigns:</span><select id="s1t" aria-label="Assigned Task">${S1T.map(t=>`<option>${t}</option>`).join('')}</select><span class="read" id="s1c" style="font-size:26px;margin-left:16px"></span></div>
<div class="grid2 in d2" style="gap:10px 30px" id="s1g">${S1B.map(([c,t],i)=>`<button class="chk" data-i="${i}" style="font-size:27px"><span class="bx">✓</span><span><span class="tag" style="margin-right:10px">${c}</span>${t}</span></button>`).join('')}</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#s1g [data-i]')], c=el.querySelector('#s1c'), t=el.querySelector('#s1t');
  const upd=()=>{ const n=bs.filter(b=>b.classList.contains('on')).length; c.innerHTML=`Teaching <span class="y">${esc(t.value)}</span>: ${n}/${bs.length} shown`; };
  bs.forEach(b=>k.on(b,'click',()=>{ b.classList.toggle('on'); upd(); })); k.on(t,'change',()=>{ bs.forEach(b=>b.classList.remove('on')); upd(); }); upd(); }
});

DECK.start();
}

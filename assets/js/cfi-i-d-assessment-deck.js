{
/* ======================================================================
   CFI Area I, Task D: Student Evaluation, Assessment, and Testing
   Deck engine + slides. Visual idea: the calibration bench (an assessment is an instrument).
   ====================================================================== */
const S = [];
const NOTES = window.__NOTES || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const card = (h,p,d=1,hc='g',extra='') => `<div class="card in d${d}" ${extra}><h3 class="${hc}">${h}</h3><p>${p}</p></div>`;
const ma = t => `<span class="ma">memory aid: ${t}</span>`;
const DEFS = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6fd8ff"/></marker>
<filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${DEFS}${inner}</svg>`;
const T = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||'#eceee8'}" font-size="${o.s||24}" font-weight="${o.w||400}" text-anchor="${o.a||'middle'}" font-family="${o.f||'B612 Mono,monospace'}" ${o.x||''}>${t}</text>`;
const L = (x1,y1,x2,y2,c='#6fd8ff',w=2.5,da='') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none"${da?` stroke-dasharray="${da}"`:''}/>`;
const idx = id => S.findIndex(s=>s.from===id);
/* analog dial: value 0..1, label, colour */
function dial(v,label,col='#4cff9a',sub=''){
  const a=Math.PI*(1-v), nx=150+108*Math.cos(a), ny=150-108*Math.sin(a);
  let ticks=''; for(let i=0;i<=10;i++){ const t=Math.PI*(1-i/10); ticks+=L(150+118*Math.cos(t),150-118*Math.sin(t),150+(i%5?106:98)*Math.cos(t),150-(i%5?106:98)*Math.sin(t),'#6f7a83',i%5?2:3); }
  return svg('0 0 300 210',`<path d="M24 150A126 126 0 0 1 276 150" fill="none" stroke="#2a333c" stroke-width="14"/><path d="M24 150A126 126 0 0 1 276 150" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="${396*v} 400" filter="url(#gl)"/>${ticks}<path class="ndl" d="M150 150L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="#f2efe6" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="150" r="12" fill="#f2efe6"/>${T(150,196,label,{s:22,c:col,w:700,f:'Chakra Petch,sans-serif'})}${sub?T(150,118,sub,{s:15,c:'#8d979f'}):''}`);
}

/* ---------- deck engine ---------- */
(function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = -1, curEl = null, kill = [], busy = false;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

/* ambient: a faint scope graticule with a slow trace */
const amb=document.getElementById('amb'), ac=amb.getContext('2d'); amb.width=960; amb.height=540;
function ambDraw(t){ ac.clearRect(0,0,960,540); ac.strokeStyle='rgba(76,255,154,0.05)'; ac.lineWidth=1;
  for(let x=0;x<=960;x+=96){ ac.beginPath(); ac.moveTo(x,0); ac.lineTo(x,540); ac.stroke(); } for(let y=0;y<=540;y+=90){ ac.beginPath(); ac.moveTo(0,y); ac.lineTo(960,y); ac.stroke(); }
  ac.strokeStyle='rgba(76,255,154,0.16)'; ac.lineWidth=1.5; ac.beginPath(); for(let x=0;x<=960;x+=6){ const y=470+18*Math.sin(x/60+t/1400)*Math.exp(-((x-(t/12)%1100)**2)/90000); x?ac.lineTo(x,y):ac.moveTo(x,y); } ac.stroke(); }
let lastA=0; (function loop(t){ if(t-lastA>90){ambDraw(t); lastA=t;} requestAnimationFrame(loop); })(0);

function ctx(){ const k={ every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;}, after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f)=>{el.addEventListener(ev,f); kill.push(()=>el.removeEventListener(ev,f));} }; return k; }

function chrome(sl, i){
  let h='';
  if (sl.tag){ const t=sl.tag[0]==='R'?' r':sl.tag[0]==='S'?' sk':(sl.tag[0]==='K'?'':' n'); h += `<div class="kick in"><span class="cal${t}"><i>CAL</i><b>${sl.tag}</b></span><span class="tx">${esc(sl.part||'')}</span></div>`; }
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="ro"><div><i>ACS</i><b>FI.I.D</b></div><div><i>CH</i><b>${String(i+1).padStart(2,'0')}/${S.length}</b></div></div>`;
  return h;
}
function build(i){ const sl=S[i], el=document.createElement('section'); el.className='s '+(sl.cls||''); el.innerHTML = chrome(sl,i) + sl.html(); return el; }
function notes(i){
  const sl=S[i]; const n = sl.notes!=null ? sl.notes : (NOTES[sl.from]||'');
  const box=document.getElementById('notes');
  box.innerHTML = `<h4>Speaker notes · slide ${i+1}: ${esc(sl.title||'')}</h4>` + (n ? n.split(/\n+/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join('') : '<p class="dim">No notes on this slide.</p>');
}
function go(n, dir){
  n=Math.max(0,Math.min(S.length-1,n)); if(n===cur||busy) return;
  dir = dir || (n>cur?1:-1);
  kill.forEach(f=>f()); kill=[];
  const old=curEl, el=build(n); stage.appendChild(el);
  const fx = RM||!old ? 'none' : (dir<0 ? 'back' : (S[n].fx||'scope'));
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
  if(fx==='back'){ an(a,[{transform:'none',opacity:1},{transform:'translateX(16%)',opacity:0}],{duration:600});
    an(b,[{transform:'translateX(-16%)',opacity:0},{transform:'none',opacity:1}],{duration:600}).onfinish=done; return; }
  if(fx==='scope'){ /* a phosphor trace flattens to a line, then opens onto the new slide */
    const l=document.createElement('div'); l.style.cssText='position:absolute;left:0;right:0;top:538px;height:4px;background:#4cff9a;box-shadow:0 0 24px #4cff9a,0 0 60px #4cff9a88';
    fxl.appendChild(l); an(l,[{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.45},{transform:'scaleX(1)',opacity:0}],{duration:900});
    an(a,[{clipPath:'inset(0 0 0 0)',opacity:1},{clipPath:'inset(50% 0 50% 0)',opacity:.4}],{duration:420});
    an(b,[{clipPath:'inset(50% 0 50% 0)'},{clipPath:'inset(50% 0 50% 0)',offset:.45},{clipPath:'inset(0 0 0 0)'}],{duration:900}).onfinish=()=>{l.remove();done();}; return; }
  if(fx==='tune'){ /* section break: an instrument coming into focus */
    an(a,[{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(14px)'}],{duration:500});
    an(b,[{opacity:0,filter:'blur(18px)',transform:'scale(1.04)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:1000}).onfinish=done; return; }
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
  if(e.target.matches('input,textarea')) { if(e.key==='Escape') e.target.blur(); else return; }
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
let tx=null, ty=null; vp.addEventListener('touchstart',e=>{tx=e.touches[0].clientX; ty=e.touches[0].clientY},{passive:true});
vp.addEventListener('touchend',e=>{ if(tx==null)return; const d=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty; if(Math.abs(d)>60&&Math.abs(d)>Math.abs(dy)) go(cur+(d<0?1:-1)); tx=null; });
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
/* this deck: phosphor bench */
.recap>ol>li{background:#0b0f12e8}
.wx table{background:#0a0d10f0}
.wxst{display:grid;grid-template-columns:1.32fr .68fr;gap:34px;align-items:start}
.wxst .wx td.op{font-size:21px}.wxst .wx tbody th{width:22%}
.cal.sk i{background:var(--cyn);color:#032433}
.cebox{background:#0a0d10;border:1px solid #2a333c;border-radius:12px;padding:14px 18px 6px}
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


/* ---------- upgrade helpers (Dec 2026 fact-check) ---------- */
const ACS={K1:'Purpose and characteristics of effective assessment.',K2:'Traditional assessments.',K3:'Authentic assessments, including:',K3a:'a. Learner-centered assessment',K3b:'b. Maneuver or procedure grades',K3c:'c. Assessing risk management skills',K4:'Choosing an effective assessment method.',K5:'Purposes and types of critiques.',K6:'Oral assessment, including:',K6a:'a. Characteristics of effective questions',K6b:'b. Types of questions to avoid',K6c:'c. Answering learner questions',K7:'Assessment of piloting ability.',R1:'Delivering an assessment.',S1:'Use appropriate methods and techniques to assess learner performance in ground or flight training.'};
const chip=c=>`<span class="cal${c[0]==='R'?' r':c[0]==='S'?' sk':''}" style="flex:none"><b style="font-size:19px;padding:4px 10px">${c}</b></span>`;
const elRow=(c,sz=24)=>`<div style="display:flex;gap:16px;align-items:center">${chip(c)}<span style="font-size:${sz}px;color:#e3e6e0">${ACS[c]}</span></div>`;
const fig=(src,alt,cap,st='')=>`<figure class="in d2" style="margin:0;${st}"><img src="img/${src}" alt="${alt}" style="display:block;width:100%;border-radius:8px;border:1px solid #2a333c;background:#fff"><figcaption style="font-size:18px;color:#8d979f;margin-top:8px;font-family:'B612 Mono',monospace">${cap}</figcaption></figure>`;
const defn=(lbl,txt,c='#4cff9a')=>`<div class="in d1" style="border-left:5px solid ${c};background:#ffffff08;padding:14px 22px;border-radius:0 8px 8px 0"><div class="mono" style="font-size:16px;letter-spacing:.14em;color:${c};margin-bottom:6px">${lbl}</div><div style="font-size:26px;line-height:1.4;color:#eceee8">${txt}</div></div>`;

/* section divider: number, title, and the exact ACS wording of the elements it covers */
function divider(n, l1, l2, sub, from, els){
  return { part:`Channel ${n}`, title:`Part ${n}: ${l1} ${l2}`.replace(/&amp;/g,'&'), fx:'tune', from,
    src:'FAA-S-ACS-25 (Nov. 2023), Area I, Task D · element wording quoted exactly',
    html:()=>`<div style="flex:1;display:flex;align-items:center;gap:80px">
      <div class="in lcd" style="font-size:150px;line-height:1;padding:20px 40px;min-width:280px;text-align:center">${String(n).padStart(2,'0')}</div>
      <div style="display:flex;flex-direction:column;gap:22px">
        <div class="mono dim in" style="font-size:22px;letter-spacing:.3em">CHANNEL ${n} · ${sub}</div>
        <div class="hd in d1" style="font-size:110px;font-weight:700;line-height:.95">${l1}<br><span class="g">${l2}</span></div>
        <div class="in d3" style="display:flex;flex-direction:column;gap:12px;margin-top:10px">${els.map(c=>elRow(c,27)).join('')}</div>
      </div></div>` };
}

/* ======================================================================
   SLIDES
   ====================================================================== */
/* 1 TITLE */
S.push({ title:'Student Evaluation, Assessment, and Testing', part:'Title', from:'title', fx:'tune',
html:()=>`<div class="fig" style="position:absolute;inset:0"><canvas id="tc"></canvas></div>
<div style="position:absolute;left:110px;top:140px;width:1000px">
  <div class="in" style="display:flex;gap:18px;align-items:center"><span class="cal"><i>CAL</i><b>I·D</b></span><span class="kick"><span class="tx">CFI · Fundamentals of Instructing · Area I, Task D</span></span></div>
  <h1 class="in d1 hd" style="font-size:124px;line-height:.94;margin:34px 0 26px;font-weight:700">Student<br>Evaluation,<br><span class="g">Assessment</span> &amp; Testing</h1>
  <p class="in d2" style="font-size:30px;color:#d7dbd4;margin:0;max-width:860px">An assessment is an instrument. If it isn’t valid, reliable and fair, the reading means nothing.</p>
</div>
<div class="src">FAA-S-ACS-25 (Nov. 2023), Area I Task D · AIH FAA-H-8083-9B, Ch. 2, 6, 9</div>`,
init(el,k){ const c=el.querySelector('#tc'), g=c.getContext('2d'); c.width=1920; c.height=1080;
  k.raf(t=>{ const T0=t/1000; g.clearRect(0,0,1920,1080);
    const x0=1080,x1=1840,y0=180,y1=900; g.fillStyle='#071009'; g.fillRect(x0,y0,x1-x0,y1-y0); g.strokeStyle='#1f3a28'; g.lineWidth=1;
    for(let x=x0;x<=x1;x+=76){ g.beginPath(); g.moveTo(x,y0); g.lineTo(x,y1); g.stroke(); } for(let y=y0;y<=y1;y+=72){ g.beginPath(); g.moveTo(x0,y); g.lineTo(x1,y); g.stroke(); }
    const mid=(y0+y1)/2; g.fillStyle='rgba(76,255,154,0.08)'; g.fillRect(x0,mid-50,x1-x0,100); g.strokeStyle='rgba(76,255,154,0.5)'; g.setLineDash([10,8]); g.beginPath(); g.moveTo(x0,mid-50); g.lineTo(x1,mid-50); g.moveTo(x0,mid+50); g.lineTo(x1,mid+50); g.stroke(); g.setLineDash([]);
    g.fillStyle='#4cff9a'; g.font='20px "B612 Mono", monospace'; g.fillText('STANDARD',x0+16,mid-60);
    const cyc=(T0%9)/9; g.strokeStyle='#4cff9a'; g.lineWidth=3; g.shadowColor='#4cff9a'; g.shadowBlur=14; g.beginPath();
    for(let x=x0;x<=x1;x+=3){ const p=(x-x0)/(x1-x0); const amp=300*Math.exp(-p*4*(0.4+cyc*1.6))+12; const y=mid+amp*Math.sin(p*40+T0*3)*Math.sin(p*7+1); x===x0?g.moveTo(x,y):g.lineTo(x,y); } g.stroke(); g.shadowBlur=0;
    g.fillStyle='#ffb547'; g.font='18px "B612 Mono", monospace'; g.fillText('DESCRIBE  →  EXPLAIN  →  PRACTICE  →  PERFORM',x0+16,y1+40);
    g.strokeStyle='#2a333c'; g.lineWidth=6; g.strokeRect(x0-3,y0-3,x1-x0+6,y1-y0+6); });
}});

/* 2-5 LESSON PLAN */
S.push({ title:'Lesson Plan: Objective and Purpose', part:'Lesson plan', tag:'LP', from:'lp1',
html:()=>`<h2 class="t sm in">A CFI who can’t assess can’t decide on solo or the practical test</h2>
<div class="lp in d1" style="max-width:1650px">
 <div>ACS objective</div><div>“To determine the applicant understands evaluation and testing, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.”</div>
 <div>Purpose</div><div>“Both instructor and learner need to know how well the learner is progressing.” Assessment gives the learner practical, specific feedback and the chance to self-evaluate; it gives the instructor immediate feedback on the quality of instruction.</div>
 <div>ACS task</div><div>FAA-S-ACS-25, Area I, Task D: Student Evaluation, Assessment, and Testing · FI.I.D.K1–K7 (with K3a–c, K6a–c), R1, S1 · task references: FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25</div>
 <div>Area note</div><div>“The evaluator must select Task E, Task F, and at least one other Task for initial flight instructor applicants.” Task D can be that other task.</div>
</div>
<div class="src">FAA-S-ACS-25 (Nov. 2023), Area I note and Task D objective · AIH FAA-H-8083-9B Ch. 6, p. 6-1</div>`});

S.push({ title:'Lesson Plan: Elements', part:'Lesson plan', tag:'LP', from:'lp2',
html:()=>`<h2 class="t sm in">Fifteen ACS elements, quoted exactly, in ACS order</h2>
<div class="grid2" style="align-content:start;gap:16px 56px">
 <div class="col in d1" style="gap:16px">${['K1','K2','K3','K3a','K3b','K3c','K4','K5'].map(c=>elRow(c,25)).join('')}</div>
 <div class="col in d2" style="gap:16px">${['K6','K6a','K6b','K6c','K7','R1','S1'].map(c=>elRow(c,25)).join('')}</div>
</div>
<div class="src">Elements: FAA-S-ACS-25 Area I Task D (exact wording)</div>`});

S.push({ title:'Lesson Plan: Equipment and Actions', part:'Lesson plan', tag:'LP', from:'lp3',
html:()=>`<h2 class="t sm in">The learner practices assessing, not only hearing about it</h2>
<div class="lp in d1" style="max-width:1650px">
 <div>Equipment</div><div>This deck · marker board · Aviation Instructor's Handbook FAA-H-8083-9B · FAA-S-ACS-25 · Private Pilot ACS FAA-S-ACS-6C · a blank maneuver rubric like AIH Figure 6-4</div>
 <div>Instructor actions</div><div>Lecture with guided discussion · ask prepared and impromptu oral questions · model a learner-centered (Replay, Reconstruct, Reflect, Redirect) debrief · assess the learner’s own mock debrief against the ACS elements</div>
 <div>Student actions</div><div>Answer questions · recall assessments they have received · grade sample performances on the rubric · run a mock debrief · self-assess first, then compare with the instructor (collaborative assessment)</div>
</div>
<div class="src">Instructor’s lesson plan · collaborative assessment and rubric: AIH FAA-H-8083-9B Ch. 6, p. 6-5 to 6-7 · prepared questions in the lesson plan: p. 6-11</div>`});

S.push({ title:'Lesson Plan: Completion Standards and References', part:'Lesson plan', tag:'LP', from:'lp4',
html:()=>`<h2 class="t sm in">Done when the learner explains Task D and runs a fair debrief</h2>
<div class="lp in d1" style="max-width:1650px">
 <div>Completion standards</div><div>The learner explains every knowledge element of Area I Task D, identifies, assesses and mitigates the risk of delivering an assessment (FI.I.D.R1), and uses appropriate methods and techniques to assess learner performance in ground or flight training (FI.I.D.S1).</div>
 <div>References</div><div style="font-size:23px">Aviation Instructor's Handbook <b>FAA-H-8083-9B</b> (Ch. 2, 6, 9) · Flight Instructor ACS <b>FAA-S-ACS-25</b> (Nov. 2023) · Risk Management Handbook <b>FAA-H-8083-2A</b> · Pilot's Handbook of Aeronautical Knowledge <b>FAA-H-8083-25C</b> · Private Pilot ACS <b>FAA-S-ACS-6C</b> · 14 CFR 61.39 · AC 61-65K · Piper Pilot POH VB-2960 · Paragon Standards Manual P100i V1.6</div>
</div>
<div class="src">FAA-S-ACS-25 Area I Task D (objective, R1, S1, references FAA-H-8083-2, -9, -25)</div>`});

/* PART 1 */
S.push(divider(1,'PURPOSE &amp;','CHARACTERISTICS','K1','div1',['K1']));

S.push({ title:'Purpose of Assessment', part:'Purpose & characteristics', tag:'K1', from:'purpose',
html:()=>`<div class="row">
 <div class="col" style="width:900px"><h2 class="t sm in">Assessment tells both of you where the learner stands</h2>
  ${pts(['“Both instructor and learner need to know how well the learner is progressing.”','Gives <b>practical and specific feedback</b>, with direction on how to raise the level of performance','Most importantly, gives the learner an opportunity for <b>self-evaluation</b> that builds aeronautical decision-making and judgment','Gives the instructor <b>immediate feedback on the quality of instruction</b>','Shows where more emphasis is needed: if several learners falter at the same step of a weight-and-balance problem, explain it again, demonstrate it again, or emphasize it next time'],'xs')}
 </div>
 <div class="fig grow">${svg('0 0 760 760',`
  <circle cx="380" cy="380" r="300" fill="#071009" stroke="#2a333c" stroke-width="10"/>
  ${[0,1,2,3,4].map(i=>`<circle cx="380" cy="380" r="${60*i+60}" fill="none" stroke="#1f3a28" stroke-width="2"/>`).join('')}
  ${L(80,380,680,380,'#1f3a28',2)}${L(380,80,380,680,'#1f3a28',2)}
  <g id="swp"><path d="M380 380L380 80A300 300 0 0 1 592 168Z" fill="#4cff9a" opacity=".12"/>${L(380,380,380,80,'#4cff9a',3)}</g>
  ${[[300,250,'INSTRUCTOR'],[480,480,'LEARNER']].map(([x,y,n],i)=>`<g class="in d${i+3}"><circle cx="${x}" cy="${y}" r="12" fill="#4cff9a" filter="url(#gl)"/>${T(x,y-24,n,{s:20,c:'#4cff9a'})}</g>`).join('')}
  ${T(380,720,'BOTH NEED THE READING',{s:22,c:'#ffb547'})}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-1 to 6-2 (introduction, purpose of assessment)</div>`,
init(el,k){ const s=el.querySelector('#swp'); k.raf(t=>s.setAttribute('transform',`rotate(${(t/20)%360} 380 380)`)); }});

S.push({ title:'Assessment Terminology', part:'Purpose & characteristics', tag:'K1', from:'terms',
html:()=>`<h2 class="t sm in">Formal or informal; diagnostic, formative or summative</h2>
<div class="grid3" style="align-content:start">
 ${card('Formal','Usually involves documentation, such as a quiz or written examination. Used periodically and at the end of a course to measure and document whether the course objectives have been met.',1)}
 ${card('Informal','Can include verbal critique. Generally occurs as needed and is not part of the final grade.',2)}
 ${card('Criteria / standard','Used interchangeably: the characteristics that define acceptable performance on a task. In authentic assessment, learners know them in advance.',3,'y')}
 ${card('Diagnostic','Assesses learner knowledge or skills <b>prior to</b> a course of instruction.',4,'c')}
 ${card('Formative','Not graded. A wrap-up of the lesson that sets the stage for the next one, limited to what transpired during that lesson; it tells the instructor what to reinforce.',5,'c')}
 ${card('Summative','Used periodically to measure how well learning has progressed to that point: a stage check, a chapter quiz, an end-of-course test.',6,'c')}
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-1 (assessment terminology)</div>`});

const CH=[['Objective','O','Based on the facts of the performance as they were, not as they could have been. Personal opinions, likes, dislikes, biases or a conflict of personalities can distort it; sympathy or over-identification with a learner that influences objectivity is the “halo error.”','Grade the crosswind landing you saw, even for a learner you like.'],['Flexible','F','Evaluate the entire performance in the context in which it was accomplished, and fit the tone, technique and content to the occasion and the learner: decide what to say, omit, stress and minimize.','A good learner can turn in a poor performance, and a poor learner a good one.'],['Acceptable','A','Learners need confidence in the instructor’s qualifications, teaching ability, sincerity, competence and authority. A certificate alone rarely suffices.','Present it fairly, with authority, conviction and sincerity.'],['Comprehensive','C','Not necessarily long. Includes strengths as well as weaknesses, in proportion to the situation: a few major points or a number of minor ones.','“Altitude was outside the band, but your bank and coordination were right on.”'],['Constructive','C','Pointless unless the learner benefits. Praise what was done well; for each mistake give positive guidance for correction. Omit praise for its own sake and negative comments that do not point toward improvement.','Name the error, then the correction.'],['Organized','O','Any logical pattern the learner can follow: the sequence of the performance, backward from the point of failure, a glaring deficiency as the core, or parts to whole.','Debrief a steep turn in order: entry, mid-turn, rollout.'],['Thoughtful','T','Respects the learner’s need for self-esteem, recognition and approval. No ridicule, anger or fun at the learner’s expense; try to deliver criticism in private.','Talk about the bounced landing away from the other learners.'],['Specific','S','Comments and recommendations the learner can act on. At the end the learner should have no doubt what they did well, what they did poorly and, most importantly, specifically how to improve.','Not “your second weld wasn’t as good as your first” (the handbook’s weak example): say why, and how to improve it.']];
S.push({ title:'Characteristics of an Effective Assessment', part:'Purpose & characteristics', tag:'K1', from:'chars',
html:()=>`<h2 class="t sm in">An effective assessment is factual and has eight characteristics</h2>
<div class="row">
 <div class="grid4 in d1" style="width:1000px;align-content:start" id="chg">${CH.map((c,i)=>`<button class="dial" data-i="${i}" aria-label="${c[0]}">${dial(.25+((i*37)%60)/100,c[0],'#4cff9a',c[1])}</button>`).join('')}</div>
 <div class="col grow in d2">
  <div class="card" style="flex:1"><h3 class="g" id="chh" style="font-size:40px"></h3><p id="chp" style="font-size:25px"></p><div class="lcd" id="che" style="margin-top:20px;font-size:21px;line-height:1.45"></div></div>
  <p class="dim" style="margin:0;font-size:20px">Assessment “needs to be factual, and it should align with the completion standards of the lesson.” Order shown is the handbook’s (Figure 6-1).</p>
 </div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-2 to 6-3, Figure 6-1 · examples in the green box are illustrations · dial positions are decorative</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#chg .dial')]; let i=0, man=false; const set=n=>{ i=n; el.querySelector('#chh').textContent=CH[n][0]; el.querySelector('#chp').textContent=CH[n][2]; el.querySelector('#che').textContent='EXAMPLE › '+CH[n][3]; bs.forEach((b,j)=>{ b.style.opacity=j===n?1:.5; }); };
  bs.forEach(b=>k.on(b,'click',()=>{ man=true; set(+b.dataset.i); })); set(0); k.every(4500,()=>{ if(!man) set((i+1)%8); }); }});

/* PART 2 */
S.push(divider(2,'TRADITIONAL','ASSESSMENT','K2','div2',['K2']));

S.push({ title:'Traditional Assessment', part:'Traditional assessment', tag:'K2', from:'trad',
html:()=>`<h2 class="t sm in">Traditional assessment checks facts with one right answer</h2>
<div class="row">
 <div class="col" style="flex:1">
  ${defn('DEFINITION','Generally refers to <b>written testing</b>, such as multiple choice, matching, true/false, fill in the blank. Completed within a specified time; a single, correct response for each item.')}
  ${pts(['Assumes all learners should learn the same thing and relies on <b>rote memorization</b>; usually assesses the rote and understanding levels of learning','Lends itself to <b>instructor-centered</b> teaching; often machine scored, little room to show critical thinking','A satisfactory grade for one lesson may not reflect the ability to apply knowledge in a different situation','Still has a place: it assesses the grasp of information, concepts, terms, processes and rules, the <b>foundation</b> for higher levels of learning','Carefully crafted scenario questions can assess higher levels'],'xs')}
 </div>
 <div class="col" style="width:760px;justify-content:center">${fig('fig6-2.webp','AIH Figure 6-2: traditional ways to grade learner performance: satisfactory or unsatisfactory; good, fair or poor; proficient or nonproficient','<b>Figure 6-2.</b> Traditional grading. AIH p. 6-4')}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-1, 6-3 to 6-4, Figure 6-2</div>`});

const TR=[['Reliability','The degree to which test results are consistent with repeated measurements: a written test gives consistent measurement to a particular individual or group.','Caution: knowledge can improve on a retake, because the first test serves as a learning device.'],['Validity','The extent to which a test measures what it is supposed to measure: <b>the most important consideration</b>.','To estimate it, several instructors read the test against the stated objectives; items that do not pertain are modified or eliminated.'],['Usability','The functionality of the test: easy to give and easy to grade.','Type large enough to read, clear and concise directions and items, clearly drawn graphics and charts.'],['Objectivity','Singleness of scoring: the grade does not depend on who scores it.','Essays are hard to grade objectively; selection-type items (true/false, multiple choice) are much easier.'],['Comprehensiveness','The degree to which a test measures the overall objectives: a representative cross-section.','Compression on one cylinder says nothing about the entire engine.'],['Discrimination','The degree to which a test distinguishes between learners: a wide range of scores, all levels of difficulty, items that separate levels of achievement.','Minimum standards are far more important in assessments leading to pilot certification.']];
const trCards=a=>`<div class="grid3" style="flex:1;align-content:start">${a.map((t,i)=>`<div class="card in d${i+2}"><h3 class="g">${t[0]}</h3><p style="font-size:24px">${t[1]}</p><p class="mono" style="font-size:19px;color:#ffb547;margin-top:12px;line-height:1.45">${t[2]}</p></div>`).join('')}</div>`;
S.push({ title:'Characteristics of a Good Test: Reliability, Validity, Usability', part:'Traditional assessment', tag:'K2', from:'trad2',
html:()=>`<h2 class="t sm in">A good test has six characteristics; validity matters most</h2>
<p class="lead in d1" style="margin-bottom:22px;max-width:1550px">A test item “measures a single objective and calls for a single response.” Figure 6-3 lists six characteristics of an effective test:</p>
${trCards(TR.slice(0,3))}
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-4 to 6-5, Figure 6-3 (handbook order)</div>`});
S.push({ title:'Characteristics of a Good Test: Objectivity, Comprehensiveness, Discrimination', part:'Traditional assessment', tag:'K2', from:'trad3',
html:()=>`<h2 class="t sm in">It also scores the same for any grader and samples every objective</h2>
<p class="lead in d1" style="margin-bottom:22px;max-width:1550px">The other three characteristics of a good test:</p>
${trCards(TR.slice(3))}
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-5, Figure 6-3 · Appendix B covers writing test items</div>`});

const TG=[['Reliable and valid','Consistent results that measure what the test is supposed to measure.',[0,0],8],['Reliable, not valid','Consistent results, but on the wrong thing: the same reading every time, off the objective. Validity is the most important consideration.',[110,-70],8]];
S.push({ title:'Reliability vs. Validity', part:'Traditional assessment', tag:'K2', from:'target',
html:()=>`<div class="row">
 <div class="col" style="width:720px"><h2 class="t sm in">A test can be consistent and still measure the wrong thing</h2>
  <p class="lead in d1" style="font-size:27px">Each dot is one administration of the same test. The bullseye is what the test is supposed to measure.</p>
  <div class="col in d2" style="gap:12px" id="tgb">${TG.map((t,i)=>`<button class="btn" data-i="${i}" style="text-align:left">${t[0]}</button>`).join('')}</div>
  <div class="card in d3"><p id="tgp" style="font-size:25px"></p></div>
 </div>
 <div class="fig grow">${svg('0 0 800 800',`${[300,230,160,90,30].map((r,i)=>`<circle cx="400" cy="400" r="${r}" fill="${i%2?'#151a1f':'#0d1013'}" stroke="#2a333c" stroke-width="3"/>`).join('')}<circle cx="400" cy="400" r="30" fill="#ff5468" opacity=".35"/>${L(80,400,720,400,'#2a333c',1)}${L(400,80,400,720,'#2a333c',1)}<g id="tgd"></g>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-4 (reliability, validity) · the target is an illustration of the two definitions</div>`,
init(el,k){ const d=el.querySelector('#tgd'); let s=7; const r=()=>(s=s*16807%2147483647)/2147483647;
  const set=n=>{ const [nm,tx,[ox,oy],sp]=TG[n]; s=11+n; el.querySelector('#tgp').textContent=tx; el.querySelectorAll('#tgb .btn').forEach((b,j)=>b.classList.toggle('on',j===n));
   d.innerHTML=Array.from({length:10},(_,i)=>{ const a=r()*6.28, rr=r()*sp; return `<circle cx="${400+ox+Math.cos(a)*rr}" cy="${400+oy+Math.sin(a)*rr}" r="11" fill="#4cff9a" filter="url(#gl)" style="opacity:0;transition:opacity .3s ${i*.08}s"/>`; }).join('');
   k.after(30,()=>d.querySelectorAll('circle').forEach(c=>c.style.opacity=1)); };
  el.querySelectorAll('#tgb .btn').forEach(b=>k.on(b,'click',()=>set(+b.dataset.i))); set(0); let n=0; k.every(5000,()=>set(n=(n+1)%2)); }});

/* PART 3 */
S.push(divider(3,'AUTHENTIC','ASSESSMENT','K3 · K3a · K3b · K3c','div3',['K3','K3a','K3b','K3c']));

S.push({ title:'Authentic Assessment', part:'Authentic assessment', tag:'K3', from:'auth',
html:()=>`<h2 class="t sm in">Authentic assessment has the learner do the real task, not pick an answer</h2>
<div class="row" style="gap:40px">
 <div class="col" style="flex:1">
  ${defn('DEFINITION','Asks the learner to <b>perform real-world tasks</b> and demonstrate a meaningful application of skills and competencies. The learner <b>generates</b> a response from skills and concepts learned instead of selecting from predetermined responses.')}
  ${defn('LEVELS OF LEARNING','Requires not just rote and understanding, but also the <b>application and correlation</b> levels of learning.','#6fd8ff')}
  ${defn('STANDARDS','Uses open-ended questions and <b>established performance criteria</b> that learners know in advance of the assessment.','#ffb547')}
 </div>
 <div class="col" style="width:700px">
  <div class="card in d2"><h3 class="g">By doing so, authentic assessment…</h3>${pts(['focuses on the <b>learning process</b>','enhances the development of <b>real-world skills</b>','encourages <b>higher order thinking</b> skills','teaches learners to <b>assess their own work</b> and performance'],'xs')}</div>
  <div class="lcd in d3" style="font-size:22px;line-height:1.5">“Authentic assessment lies at the heart of training today’s aviation learner to use critical thinking skills.”</div>
 </div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-1, 6-5 (authentic assessment)</div>`});
S.push({ title:'Traditional vs. Authentic Questions', part:'Authentic assessment', tag:'K3', from:'auth2',
html:()=>`<h2 class="t sm in">Same rule, two questions: recall it, or apply it to a decision</h2>
<div class="row">
 <div class="col in d3" style="width:1300px">
  <div class="card"><h3 class="dim" style="font-size:22px">TRADITIONAL · one right number</h3><p style="font-size:27px">“What is the minimum flight visibility for VFR in Class C airspace?”</p></div>
  <div class="card" style="border-color:#4cff9a88"><h3 class="g" style="font-size:22px">AUTHENTIC · apply it to a decision</h3><p style="font-size:27px">“You’re planning tomorrow’s flight into Class C and the forecast shows 3 miles visibility. What’s your go/no-go decision, and why?”</p></div>
  <p class="dim" style="font-size:24px;margin:0">The learner has to apply the rule, explain the reasoning and show ADM.</p>
 </div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-3 (traditional), p. 6-5 (authentic assessment) · both questions are illustrations</div>`});


/* LEARNER-CENTERED (K3a) */
const LC=[['Replay','The instructor asks the learner to verbally replay the flight or procedure. While the learner speaks, the instructor listens for areas where the account does not seem accurate and, at the right moment, discusses any discrepancy. The learner validates their own perceptions; the instructor gains critical insight into the learner’s judgment.',['“Walk me through the power-off stall, from the clearing turns to the recovery.” (illustration)']],
 ['Reconstruct','Encourages learning by identifying the key things the learner would have, could have, or should have done differently during the flight or procedure.',['“What would you have done differently?” (illustration)']],
 ['Reflect','Insights come from investing perceptions and experiences with meaning. The handbook’s questions:',['What was the most important thing you learned today?','What part of the session was easiest for you? What part was hardest?','Did anything make you uncomfortable? If so, when did it occur?','How would you assess your performance and your decisions?','How did your performance compare to the standards in the ACS?']],
 ['Redirect','Helps the learner relate lessons learned in this session to other experiences and consider how they might help in future sessions. The handbook’s questions:',['How does this experience relate to previous lessons?','What might be done to mitigate a similar risk in a future situation?','Which aspects of this experience might apply to future situations, and how?','What personal minimums should be established, and what additional proficiency flying and/or training might be useful?']]];
S.push({ title:'Learner-Centered Assessment', part:'Authentic assessment', tag:'K3a', from:'lca',
html:()=>`<h2 class="t sm in">Four open-ended questions let the learner assess the flight first</h2>
<p class="lead in d1" style="margin-bottom:16px;max-width:1600px">In a “collaborative critique,” a form of learner-centered grading, the instructor uses a <b>four-step series of open-ended questions</b> to guide the learner through a complete self-assessment.</p>
<div class="row">
 <div class="col in d2" style="width:470px;gap:12px" id="lcb">${LC.map((l,i)=>`<button class="btn" data-i="${i}" style="font-size:28px;min-height:84px;text-align:left;display:flex;gap:16px;align-items:center"><span class="lcd" style="padding:4px 12px;font-size:24px">${i+1}</span>${l[0]}</button>`).join('')}</div>
 <div class="col grow in d3"><div class="card" style="flex:1"><h3 class="g" id="lch" style="font-size:36px"></h3><p id="lcp" style="font-size:24px"></p><div class="lcd" id="lcq" style="margin-top:16px;font-size:20px;line-height:1.5"></div></div></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-5 to 6-6 (learner-centered assessment) · quoted questions are the handbook’s; items marked illustration are the instructor’s</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#lcb .btn')]; let i=0,man=false; const set=n=>{ i=n; el.querySelector('#lch').textContent=(n+1)+' · '+LC[n][0]; el.querySelector('#lcp').textContent=LC[n][1]; el.querySelector('#lcq').innerHTML=LC[n][2].map(q=>'› '+esc(q)).join('<br>'); bs.forEach((b,j)=>b.classList.toggle('on',j===n)); };
  bs.forEach(b=>k.on(b,'click',()=>{ man=true; set(+b.dataset.i); })); set(0); k.every(6000,()=>{ if(!man) set((i+1)%4); }); }});

S.push({ title:'Collaborative Assessment and Rubrics', part:'Authentic assessment', tag:'K3a', from:'collab',
html:()=>`<h2 class="t sm in">Compare both assessments, then decide progress together</h2>
<div class="row" style="gap:40px">
 <div class="col" style="width:760px">
  ${pts(['Any self-assessment stimulates growth in the learner’s thought processes and, in turn, behaviors','An in-depth discussion then <b>compares the instructor’s assessment to the learner’s self-assessment</b>; together they <b>jointly determine</b> the learner’s progress','The progress may be recorded on a <b>rubric</b>: “a guide for scoring performance assessments in a reliable, fair, and valid manner”','A rubric has <b>dimensions</b> for judging performance, a <b>scale</b> for rating each dimension, and <b>standards of excellence</b> for specified performance levels','Learner-centered grading uses <b>two broad rubrics</b>: maneuvers or procedures, and single-pilot resource management (SRM), the cognitive or decision-making side'],'xs')}
 </div>
 <div class="col grow" style="justify-content:center">${fig('fig6-4.webp','AIH Figure 6-4: rubric for assessing flight training maneuvers. Steep turns, slow flight, stalls and emergencies are graded Describe, Explain, Practice or Perform, with performance and comment columns','<b>Figure 6-4.</b> Rubric for assessing flight training maneuvers. AIH p. 6-7')}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-1, 6-6 to 6-7, Figure 6-4</div>`});
const MG=[['Describe','The learner can describe the physical characteristics and cognitive elements of the activity, but needs assistance to execute it.','“Steep turns are about 45° of bank, hold altitude, add back pressure.” Hasn’t flown one yet.'],['Explain','The learner can describe the activity and understands the underlying concepts and principles, but still needs assistance to execute it.','“We add back pressure because the vertical component of lift decreases as bank increases.” In the air, the instructor still catches the altitude deviations.'],['Practice','The learner can plan and execute the scenario; coaching, instruction or assistance corrects deviations and errors.','Flies the whole turn mostly alone but drifts 150 ft until the instructor points it out.'],['Perform','The learner performs the activity without instructor assistance, identifies and corrects errors and deviations in an expeditious manner. At no time is successful completion in doubt.','Notices the altitude loss mid-turn and corrects it unprompted, within ACS tolerances.'],['Not observed','Any event not accomplished or required.','Steep turns weren’t flown on this lesson.']];
S.push({ title:'Maneuver or Procedure Grades', part:'Authentic assessment', tag:'K3b', from:'mgrade',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">Maneuver grades climb from Describe to Perform as your help fades</h2><div class="in d1" style="margin-bottom:32px">${ma('DEPP')}</div></div>
<div class="row">
 <div class="col" style="width:760px">
  <input type="range" min="0" max="4" step="1" value="0" id="mgs" class="in d1" aria-label="Maneuver grade">
  <div class="ctl in d1" style="justify-content:space-between;margin-top:-10px">${MG.map((m,i)=>`<span class="mono" style="font-size:17px;color:${i===4?'#8d979f':'#4cff9a'}">${m[0].toUpperCase()}</span>`).join('')}</div>
  <div class="card in d2" style="flex:1"><h3 class="g" id="mgh" style="font-size:40px"></h3><p id="mgp" style="font-size:26px"></p><div class="lcd" id="mge" style="margin-top:18px;font-size:21px;line-height:1.45"></div></div>
 </div>
 <div class="fig grow"><canvas id="mgc"></canvas></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-6 (maneuver or procedure grades) · PHAK FAA-H-8083-25C Ch. 5, p. 5-23 · steep-turn examples are the instructor’s own</div>`,
init(el,k){ const s=el.querySelector('#mgs'), c=el.querySelector('#mgc'), g=c.getContext('2d'); c.width=860; c.height=760; let v=0;
  const set=()=>{ v=+s.value; const m=MG[v]; el.querySelector('#mgh').textContent=m[0]; el.querySelector('#mgp').textContent=m[1]; el.querySelector('#mge').textContent='STEEP TURN › '+m[2]; };
  k.on(s,'input',set); set();
  k.raf(t=>{ g.clearRect(0,0,860,760); g.fillStyle='#071009'; g.fillRect(20,20,820,720); g.strokeStyle='#1f3a28'; g.lineWidth=1; for(let y=20;y<=740;y+=72){g.beginPath();g.moveTo(20,y);g.lineTo(840,y);g.stroke();}
    const mid=380; g.fillStyle='rgba(76,255,154,.1)'; g.fillRect(20,mid-72,820,144); g.fillStyle='#4cff9a'; g.font='18px "B612 Mono",monospace'; g.fillText('±100 FT',30,mid-80); g.fillText('ALTITUDE TRACE · 360° TURN',30,60);
    if(v===4){ g.fillStyle='#8d979f'; g.font='28px "B612 Mono",monospace'; g.fillText('NOT OBSERVED',300,mid+10); return; }
    const amp=[330,250,150,45][v], help=[1,1,.7,0][v]; g.strokeStyle='#4cff9a'; g.lineWidth=4; g.shadowColor='#4cff9a'; g.shadowBlur=10; g.beginPath();
    for(let x=0;x<=800;x+=4){ const p=x/800; const y=mid+amp*Math.sin(p*6.28*1.5+t/900)*(0.6+0.4*Math.sin(p*9)); x?g.lineTo(30+x,y):g.moveTo(30+x,y);} g.stroke(); g.shadowBlur=0;
    if(help>0){ g.fillStyle='#ffb547'; g.font='20px "B612 Mono",monospace'; g.fillText(v<2?'INSTRUCTOR ASSISTS TO EXECUTE':'INSTRUCTOR COACHES THE CORRECTIONS',30,710); } else { g.fillStyle='#4cff9a'; g.font='20px "B612 Mono",monospace'; g.fillText('SELF-CORRECTS · WITHIN STANDARD',30,710); } }); }});


/* 19b WORKED EXAMPLE: grade one steep-turn pair against the ACS */
const WXST=[['Standard','PA.V.A.S5 tolerances','±100 ft · ±10 kt · ±5° · ±10°'],
 ['Altitude, left turn','3,000 − 2,850 ft','−150 ft ✕'],
 ['Airspeed','89 to 100 vs 95 KIAS','−6/+5 kt ✓'],
 ['Bank','42° to 48° vs 45°','±3° ✓'],
 ['Rollout heading','057° vs 050°','+7° ✓'],
 ['Grade','fixed only after the instructor’s prompt','Practice']];
S.push({ title:'Worked Example: Grading Steep Turns Against the ACS', part:'Authentic assessment', tag:'K3b', from:'wxst',
html:()=>`<h2 class="t sm in">Worked example: altitude left the band and was fixed only after a prompt, so the grade is Practice</h2>
<div class="wxst in d1">
 ${wxT(WXST.map(r=>[r[0],r[1],r[2]]),'FAA-S-ACS-6C PA.V.A.S5 · entry speed below V<sub>O</sub>, 95 to 100 KIAS: Paragon Standards Manual P100i V1.6, Steep Turns, p. 167 · grades: AIH FAA-H-8083-9B p. 6-6 · flight values are a teaching example','sm')}
 <div class="cebox in d3"><svg class="ce" viewBox="0 0 560 520" role="img" aria-label="Altitude trace through the left steep turn: it drops 150 feet below entry, outside the 100-foot band, until the instructor prompts, then returns">
  <rect x="40" y="150" width="500" height="160" fill="#4cff9a14" stroke="#4cff9a55" stroke-dasharray="6 6"/>
  <text x="48" y="140" style="fill:#4cff9a;font:700 17px 'B612 Mono',monospace">+100 FT</text>
  <text x="48" y="334" style="fill:#4cff9a;font:700 17px 'B612 Mono',monospace">−100 FT</text>
  <path d="M40 230H540" stroke="#4cff9a" stroke-width="1.5" stroke-dasharray="3 7"/>
  <text x="540" y="222" style="fill:#8d979f;font:700 16px 'B612 Mono',monospace;text-anchor:end">ENTRY 3,000 FT</text>
  <path d="M40 230 C110 232 150 260 200 300 S260 352 280 350 S330 300 360 262 S440 228 540 230" fill="none" stroke="#f2efe6" stroke-width="4"/>
  <circle cx="280" cy="350" r="8" fill="#ff5468"/>
  ${ceL(280,398,150,'−150 FT','rd')}
  ${ceA('M300 440 C330 420 330 390 312 368','rd')}
  <text x="300" y="462" style="fill:#ffb547;font:700 17px 'B612 Mono',monospace;text-anchor:middle">PROMPT: “ALTITUDE”</text>
  <text x="290" y="60" style="fill:#cfd8e2;font:700 20px 'Chakra Petch',sans-serif;text-anchor:middle">ALTITUDE THROUGH THE LEFT 360°</text>
  <text x="290" y="500" style="fill:#8d979f;font:16px 'B612 Mono',monospace;text-anchor:middle">time through the turn →</text>
 </svg></div>
</div>
<div class="src">FAA-S-ACS-6C PA.V.A.S5 · AIH FAA-H-8083-9B p. 6-6, Figure 6-4 (Perform = to ACS standards without assistance) · Paragon P100i V1.6 p. 167 · flight values are an illustration</div>`});

/* 20 RISK MANAGEMENT GRADES */
const RG=[['Explain','The learner can identify, describe and understand the risks, but needs to be prompted to identify them and make decisions.','Can explain personal minimums and why fuel reserves matter, but with marginal weather needs the instructor to ask “given this ceiling, what should you be considering?”'],['Practice','The learner identifies, understands and applies SRM principles to the actual flight: an active decision maker. Coaching corrects minor deviations and errors.','Runs the PAVE checklist on their own and decides to go, but misses that the forecast winds aloft put the fuel close to personal minimums; the instructor points out the gap and the plan is fixed before departure.'],['Manage-Decide','The learner gathers the most important data, identifies possible courses of action, evaluates the risk of each and makes the appropriate decision. Instructor intervention isn’t needed for a safe flight.','Notices fuel burn running high in a headwind, recalculates range, decides to land and refuel, and explains the reasoning afterward.']];
S.push({ title:'Assessing Risk Management Skills', part:'Authentic assessment', tag:'K3c', from:'rmgrade',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">Risk grades rise as the learner needs fewer prompts to decide</h2><div class="in d1" style="margin-bottom:32px">${ma('EPM')}</div></div>
<div class="row">
 <div class="col in d1" style="width:300px;gap:10px" id="rgb">${RG.map((r,i)=>`<button class="dial" data-i="${i}">${dial([.25,.6,.95][i],r[0].toUpperCase(),['#ffb547','#6fd8ff','#4cff9a'][i])}</button>`).join('')}</div>
 <div class="col grow in d2"><div class="card" style="flex:1"><h3 id="rgh" style="font-size:40px"></h3><p id="rgp" style="font-size:27px"></p><div class="lcd" id="rge" style="margin-top:20px;font-size:21px;line-height:1.5"></div></div></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-6 (risk management grades) · PAVE: PHAK FAA-H-8083-25C Ch. 2, p. 2-8 · examples are the instructor’s own</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#rgb .dial')]; const set=n=>{ el.querySelector('#rgh').textContent=RG[n][0]; el.querySelector('#rgh').style.color=['#ffb547','#6fd8ff','#4cff9a'][n]; el.querySelector('#rgp').textContent=RG[n][1]; el.querySelector('#rge').textContent='EXAMPLE › '+RG[n][2]; bs.forEach((b,j)=>b.style.opacity=j===n?1:.45); };
  bs.forEach(b=>k.on(b,'click',()=>set(+b.dataset.i))); set(0); }});

S.push({ title:'Why Performance-Level Grades Work', part:'Authentic assessment', tag:'K3', from:'lcgwhy',
html:()=>`<h2 class="t sm in">The learner can’t flunk a lesson: they show a level of performance</h2>
<div class="grid2" style="align-content:start;gap:22px">
 ${card('Involves the learner','It actively involves the learner in the assessment and builds the habit of healthy reflection and self-assessment that is critical to being a safe pilot.',1)}
 ${card('Not self-esteem related','The grades do not describe a level of prestige (such as A+ or “Outstanding”) but a level of performance. The learner cannot flunk a lesson.',2)}
 ${card('Not A through F','Instructors trained in traditional grading must not force the rubric into the A-to-F mold. Evaluation is progressive: flight one a “describe” item, flight three “practice,” flight five “manage-decide.”',3,'y')}
 ${card('Not extra time','Instructors may think it takes more time; it is merely a more structured, effective and collaborative version of a traditional postflight critique.',4,'y')}
 ${card('Both know where learning stands','“Both flight instructor and learner know exactly where the learning has progressed.”',5,'c')}
 ${card('Teach the learner to self-assess','A learner who has never self-assessed may be reluctant; the instructor may need to teach the learner how to be an active participant.',6,'c')}
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-7 (advantages of learner-centered grading)</div>`});

/* PART 4 */
S.push(divider(4,'CHOOSING THE','METHOD','K4','div4',['K4']));

const CHS=[['Determine level-of-learning objectives','State the individual objectives as general, level-of-learning objectives that measure one learning level of the cognitive, affective or psychomotor domain. A general objective defines the scope of the learning task.','Explain the soft-field takeoff (understanding level) before flying it to the ACS standard (application level).'],['List indicators of desired behaviors','Select the measurable behaviors that give the best evidence the objective was achieved. Not every aspect can be measured; carefully chosen samples give adequate evidence.','“…align the airplane on the runway centerline without stopping, while advancing the throttle smoothly to takeoff power” (S6) · “Establish and maintain a pitch attitude that transfers the weight of the airplane from the wheels to the wings as rapidly as possible” (S8) · “Lift off at the lowest possible airspeed and remain in ground effect while accelerating to VX or VY, as appropriate” (S9).'],['Establish criterion objectives','Performance-based objectives: the behavior expected, the conditions under which it is performed, and the criteria that must be met. If written in the lesson plan, they already exist.','“Establish a pitch attitude for VX or VY, as appropriate, and maintain selected airspeed +10/-5 knots during the climb” (PA.IV.C.S10).'],['Develop criterion-referenced test items','Write the items that measure the behaviors in the criterion objective. Results (questions missed) show areas not adequately covered.','Have the learner perform a soft-field takeoff and climb, scored against S6 to S10.']];
S.push({ title:'Choosing an Effective Assessment Method', part:'Choosing a method', tag:'K4', from:'choose',
html:()=>`<h2 class="t sm in">Build the assessment in four steps, from general to specific</h2>
<div class="row">
 <div class="col" style="width:640px;gap:12px">
  ${fig('fig6-5.webp','AIH Figure 6-5: test development steps. 1 determine level-of-learning objectives, 2 list indicators of desired behaviors, 3 establish criterion objectives, 4 develop criterion-referenced test items','<b>Figure 6-5.</b> Criterion-referenced test development, general to specific. AIH p. 6-8','width:520px')}
  <div class="col" style="gap:8px" id="chb">${CHS.map((c,i)=>`<button class="btn in d${i+1}" data-i="${i}" style="text-align:left;display:flex;gap:14px;align-items:center;min-height:52px;font-size:21px"><span class="lcd" style="padding:2px 10px;font-size:22px">${i+1}</span>${c[0]}</button>`).join('')}</div>
 </div>
 <div class="col grow in d3"><div class="card" style="flex:1"><h3 class="g" id="chh2" style="font-size:32px"></h3><p id="chp2" style="font-size:25px"></p><div class="lcd" id="che2" style="margin-top:18px;font-size:21px;line-height:1.5"></div></div>
  <p class="dim" style="margin:0;font-size:20px">Useful for the cognitive and affective domains, and for skill testing in the psychomotor domain.</p></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-7 to 6-9, Figure 6-5 · quoted criteria: FAA-S-ACS-6C PA.IV.C.S6, S8–S10 · step 1 and 4 examples are the instructor’s</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#chb .btn')]; let i=0,man=false; const set=n=>{ i=n; el.querySelector('#chh2').textContent=(n+1)+' · '+CHS[n][0]; el.querySelector('#chp2').textContent=CHS[n][1]; el.querySelector('#che2').textContent='SOFT-FIELD TAKEOFF › '+CHS[n][2]; bs.forEach((b,j)=>b.classList.toggle('on',j===n)); };
  bs.forEach(b=>k.on(b,'click',()=>{ man=true; set(+b.dataset.i); })); set(0); k.every(6000,()=>{ if(!man) set((i+1)%4); }); }});

S.push({ title:'Traditional or Authentic: Match the Stage of Training', part:'Choosing a method', tag:'K4', from:'types',
html:()=>`<h2 class="t sm in">Early on, test the facts; once the learner can analyze, assess authentically</h2>
<div class="row" style="gap:40px">
 <div class="col" style="flex:1">
  <div class="card in d1"><h3 class="c">Traditional · early in training</h3>${pts(['Recognize or reproduce memorized terms, formulas, data; one correct answer','Fits the <b>rote and understanding</b> levels: when exposed to a new topic, learners first acquire and memorize facts','Builds the factual foundation for higher levels of learning'],'xs')}</div>
  <div class="card in d2"><h3 class="g">Authentic · as learning progresses</h3>${pts(['Generate a solution; real-world tasks against known performance criteria','Fits the <b>application and correlation</b> levels: once learners can analyze, synthesize and evaluate, they participate fully','Includes learner-centered (collaborative) grading, a form of authentic assessment'],'xs')}</div>
 </div>
 <div class="col" style="width:640px">
  <div class="note in d3" style="border-color:#ffb547;background:#ffb54712;color:#ffe6c2;font-size:25px"><b style="color:#ffb547">Handbook caution:</b> authentic assessment “may not be as useful as traditional assessment in the early phases of training, because the learner does not have enough information about the concepts or knowledge to participate fully.”</div>
  <div class="lcd in d4" style="font-size:21px;line-height:1.55">TWO BROAD CATEGORIES › traditional and authentic<br>FORMAL › documented quiz or exam<br>INFORMAL › e.g. verbal critique, as needed</div>
 </div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-1, 6-3, 6-5, 6-8 (choosing an effective assessment method)</div>`});

S.push({ title:'Practical Tests Are Criterion-Referenced', part:'Choosing a method', tag:'K4', from:'crit-ref',
html:()=>`<h2 class="t sm in">The ACS is a criterion: evaluate every task before you recommend</h2>
<div class="grid2" style="align-content:start;gap:22px">
 ${card('Criterion-referenced','Practical tests defined in the ACS/PTS are criterion referenced “because the objective is for all successful applicants to meet the high standards of knowledge, skill, and safety required by the regulations.”',1)}
 ${card('The instructor’s job','The flight instructor does not administer the practical test; the job is to prepare the learner for it. Each element of the practical test should be evaluated before sending an applicant.',2)}
 ${card('Evaluate all the tasks','Evaluators may cover every task in the ACS/PTS, so the instructor should evaluate all of them before recommending. The evaluation need not be formal, but should adhere to criterion-referenced testing.',3,'y')}
 ${card('Knowledge tests too','A pre-solo knowledge test measures the regulations, local area, aircraft type and procedures. A test of readiness for the knowledge test should be based on the objectives of all the lessons received.',4,'c')}
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-9 (performance-based objectives and practical tests)</div>`});

/* PART 5 */
S.push(divider(5,'THE','CRITIQUE','K5','div5',['K5']));

S.push({ title:'Purpose of a Critique', part:'Critiques', tag:'K5', from:'crit',
html:()=>`<div class="row">
 <div class="col" style="width:930px"><h2 class="t sm in">Critique right after the performance, the good and the bad</h2>
  ${pts(['An <b>instructor-to-learner</b> assessment, used with either traditional or authentic assessment, individually or in a class','Not a chance to be overly critical: it considers <b>good as well as bad</b> performance, the individual parts, their relationships, and the overall performance','Oral, written, or both; it should come <b>immediately after</b> the performance, while the details are easy to recall','Private or before the class; in front of the class, <b>avoid embarrassing</b> the learner','The instructor resolves disagreements, corrects erroneous impressions, and reserves time at the end for areas omitted or worth repeating'],'xs')}
  <div class="lcd in d6" style="font-size:20px;line-height:1.5">EARLY IN SKILL ACQUISITION › “practical suggestions are more valuable to the learner than a grade.”</div>
 </div>
 <div class="fig grow"><canvas id="crc"></canvas></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-10 (critiques) · Ch. 3, p. 3-28 (evaluation versus critique) · fading-memory graphic is conceptual</div>`,
init(el,k){ const c=el.querySelector('#crc'), g=c.getContext('2d'); c.width=760; c.height=760;
  k.raf(t=>{ g.clearRect(0,0,760,760); const p=(t/5000)%1; g.fillStyle='#071009'; g.fillRect(20,20,720,720);
   g.fillStyle='#8d979f'; g.font='20px "B612 Mono",monospace'; g.fillText('DETAIL OF THE FLIGHT YOU CAN RECALL',40,60); g.fillText('TIME SINCE LANDING →',440,720);
   g.strokeStyle='#4cff9a'; g.lineWidth=4; g.beginPath(); for(let i=0;i<=680;i+=4){ const y=120+520*(1-Math.exp(-i/180)); i?g.lineTo(40+i,y):g.moveTo(40,y);} g.stroke();
   const x=40+p*680, y=120+520*(1-Math.exp(-p*680/180)); g.fillStyle=p<.2?'#4cff9a':(p<.5?'#ffb547':'#ff5468'); g.beginPath(); g.arc(x,y,14,0,7); g.fill();
   g.font='bold 26px "Chakra Petch",sans-serif'; g.fillText(p<.2?'Critique now':(p<.5?'Fading':'Details lost'),Math.min(x+20,560),y-24); }); }});

const CR=[['Instructor/learner critique','The instructor leads a group discussion in which members of the class are invited to offer criticism of a performance. Controlled carefully, directed with a clear purpose, organized, never a random free-for-all.'],['Learner-led critique','The instructor asks a learner to lead the assessment, specifying the pattern and techniques or leaving them to the leader. May not be efficient, but can generate learner interest and learning.'],['Small group critique','The class is divided into small groups, each assigned a specific area to analyze; each presents its findings. The instructor should furnish criteria and guidelines. Combined reports can give a comprehensive assessment.'],['Individual critique by another learner','Another learner presents the entire assessment, or the instructor asks several learners about the manner and quality of the performance. The group accepts more ownership; the instructor keeps firm control.'],['Self-critique','A learner critiques personal performance. Like all other methods, it receives control and supervision from the instructor.'],['Written critique','Three advantages: more time and thought than an oral assessment in class; learners can keep it and refer to it; when all learners write one, the performer has a permanent record of everyone’s suggestions. Disadvantage: other members of the class do not benefit.']];
S.push({ title:'Types of Critique', part:'Critiques', tag:'K5', from:'crtypes',
html:()=>`<h2 class="t sm in">Six ways to critique; the instructor stays in control of every one</h2>
<div class="row">
 <div class="grid2 in d1" style="width:900px;align-content:start" id="crb">${CR.map((c,i)=>`<button class="btn" data-i="${i}" style="text-align:left;min-height:110px;font-size:24px;display:flex;gap:14px;align-items:center"><span class="lcd" style="padding:4px 10px;font-size:22px">${i+1}</span>${c[0]}</button>`).join('')}</div>
 <div class="col grow in d2"><div class="card" style="flex:1"><h3 class="g" id="crh" style="font-size:34px"></h3><p id="crp" style="font-size:25px"></p></div>
  <div class="lcd" style="font-size:20px;line-height:1.5">WHATEVER THE TYPE › resolve disagreements, correct erroneous impressions, allow for the learners’ inexperience.</div></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-10 (ways to conduct a critique, handbook order)</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#crb .btn')]; const set=n=>{ el.querySelector('#crh').textContent=CR[n][0]; el.querySelector('#crp').textContent=CR[n][1]; bs.forEach((b,j)=>b.classList.toggle('on',j===n)); };
  bs.forEach(b=>k.on(b,'click',()=>set(+b.dataset.i))); set(0); }});

/* PART 6 */
S.push(divider(6,'ORAL','ASSESSMENT','K6 · K6a · K6b · K6c','div6',['K6','K6a','K6b','K6c']));

S.push({ title:'Oral Assessment', part:'Oral assessment', tag:'K6', from:'oral',
html:()=>`<h2 class="t sm in">Oral questioning is the most common way to assess</h2>
<div class="row" style="gap:40px">
 <div class="col" style="width:820px">
  ${defn('AIH 6-11','“The most common means of assessment is direct or indirect oral questioning of learners by the instructor.”')}
  <div class="grid2 in d2" style="gap:16px">
   <div class="card"><h3 class="c" style="font-size:25px">Fact question</h3><p style="font-size:22px">Answer based on memory or recall: usually who, what, when, where.</p></div>
   <div class="card"><h3 class="g" style="font-size:25px">HOTS question</h3><p style="font-size:22px">Why or how: combines facts with the ability to analyze situations, solve problems and arrive at conclusions.</p></div>
  </div>
 </div>
 <div class="card in d3" style="flex:1"><h3 class="y">Proper quizzing…</h3>${pts(['Reveals the effectiveness of the instructor’s training methods','Checks learner retention of what has been learned','Reviews material already presented','Retains learner interest and stimulates thinking','Emphasizes the important points of training','Identifies points that need more emphasis','Checks comprehension of what has been learned','Promotes active learner participation'],'xs')}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-11 (oral assessment; HOTS = higher-order thinking skills)</div>`});

const EQ=[['Apply to the subject of instruction','During a steep-turns lesson: “Why do we add back pressure in a steep turn?”, not a weight-and-balance question.'],['Brief and concise, but also clear and definite','“What is the power-off glide speed of the Pilot 100i at 2,550 lb, flaps up?” (POH: 76 KIAS), not “tell me about airspeeds.”'],['Adapted to the ability, experience, and stage of training','Pre-solo: “What do you check before entering the runway?” Near the checkride: a decision question on the same takeoff.'],['Center on only one idea','Limited to who, what, when, where, how, or why, not a combination: ask about load factor in the turn, then ask about stall speed separately.'],['Present a challenge','“Why is the stall speed lower with full flaps?” (POH: 45 KIAS full flaps vs 50 KIAS flaps up at 2,550 lb), not just “higher or lower?”']];
S.push({ title:'Characteristics of Effective Questions', part:'Oral assessment', tag:'K6a', from:'effq',
html:()=>`<h2 class="t sm in">To be effective, a question must meet five criteria</h2>
<div class="grid3" style="align-content:start">${EQ.map((e,i)=>`<div class="card in d${i+1}"><h3 class="g" style="font-size:26px"><span class="mono" style="color:#ffb547">${i+1}</span> · ${e[0]}</h3><p class="mono" style="font-size:20px;color:#ffb547;line-height:1.5;margin-top:8px">${e[1]}</p></div>`).join('')}
 <div class="card in d6" style="border-color:#6fd8ff88"><h3 class="c" style="font-size:26px">Prepare them</h3><p style="font-size:21px">Devise and write pertinent questions in advance, for example in the lesson plan, then add impromptu questions as the lesson goes. Objective questions have one correct answer; open-ended HOTS questions have several possible solutions.</p></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-11 (exact criteria; examples are illustrations) · POH VB-2960 Section 3, para. 3.3, p. 3-11 (power-off glide speed, stall speeds)</div>`});

const BQS=[['Yes/no questions','“Do you understand?” · “Do you have any questions?”','Effective quizzing does not include them.'],['Puzzle','“What is the first action you should take if a conventional gear airplane with a weak right brake is swerving left in a right crosswind during a full flap, power-on wheel landing?”','The handbook’s example.'],['Oversize','“What do you do before beginning an engine overhaul?”','The handbook’s example.'],['Toss-up','“In an emergency, should you squawk 7700 or pick a landing spot?”','The handbook’s example.'],['Bewilderment','“In reading the altimeter—you know you set a sensitive altimeter for the nearest station pressure—if you take temperature into account, as when flying from a cold air mass through a warm front, what precaution should you take when in a mountainous area?”','The handbook’s example.'],['Trick questions','Response options 1, 2, 3 and 4 listed as: A. 4 · B. 3 · C. 2 · D. 1','They make learners feel they are in a battle of wits with the instructor, and the significance of the subject is lost.'],['Irrelevant questions','A question about tire inflation during a test on the timing of magnetos.','Diversions that introduce unrelated facts and slow the learner’s progress; they don’t help evaluate knowledge of the subject at hand.']];
S.push({ title:'Types of Questions to Avoid', part:'Oral assessment', tag:'K6b', from:'badq',
html:()=>`<h2 class="t sm in">Avoid yes/no questions and six kinds that test luck or wits</h2>
<div class="row">
 <div class="col in d1" style="width:470px;gap:10px" id="bqb">${BQS.map((b,i)=>`<button class="btn${i?'':' on'}" data-i="${i}" style="text-align:left;min-height:62px;font-size:24px">${b[0]}</button>`).join('')}</div>
 <div class="col grow in d2"><div class="card" style="flex:1;padding:32px"><div class="mono dim" style="font-size:18px">HANDBOOK EXAMPLE</div><h3 class="r" id="bqh" style="font-size:36px;margin-top:6px"></h3><p id="bqq" style="font-size:29px;line-height:1.4;font-style:italic;color:#fff"></p><div class="lcd" id="bqf" style="margin-top:18px;font-size:21px;line-height:1.5"></div></div></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-11 to 6-12 (types of questions to avoid; all examples quoted from the handbook)</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#bqb .btn')]; let i=0,man=false; const set=n=>{ i=n; el.querySelector('#bqh').textContent=BQS[n][0]; el.querySelector('#bqq').textContent=BQS[n][1]; el.querySelector('#bqf').textContent='› '+BQS[n][2]; bs.forEach((b,j)=>b.classList.toggle('on',j===n)); };
  bs.forEach(b=>k.on(b,'click',()=>{ man=true; set(+b.dataset.i); })); set(0); k.every(6000,()=>{ if(!man) set((i+1)%BQS.length); }); }});

S.push({ title:'Answering Learner Questions', part:'Oral assessment', tag:'K6c', from:'answer',
html:()=>`<div class="row">
 <div class="col" style="width:900px"><h2 class="t sm in">Understand, answer directly, confirm; admit what you don’t know</h2>
  ${pts(['1 · Be sure you <b>clearly understand the question</b> before attempting to answer','2 · <b>Display interest</b> in the question and frame an answer as <b>direct and accurate</b> as possible','3 · After responding, <b>determine whether the learner is satisfied</b> with the answer','Too advanced for now: explain the question was good and pertinent, that a detailed answer would unnecessarily complicate things now, and <b>invite the learner to reintroduce it later</b>','Can’t answer: <b>freely admit</b> not knowing, promise to get the answer or, if practicable, help the learner look it up in available references'],'xs')}
 </div>
 <div class="fig grow">${svg('0 0 760 760',`
  ${[['UNDERSTAND',120,'#6fd8ff'],['ANSWER',290,'#4cff9a'],['CONFIRM',460,'#4cff9a'],['DON’T KNOW? FIND OUT',630,'#ffb547']].map(([n,y,c],i)=>`<g class="in d${i+2}"><rect x="120" y="${y-50}" width="520" height="100" rx="12" fill="#12161a" stroke="${c}" stroke-width="3"/>${T(380,y+10,n,{s:28,c,f:'Chakra Petch,sans-serif',w:700})}${i<3?`<path d="M380 ${y+52}V${y+116}" stroke="#6fd8ff" stroke-width="3" marker-end="url(#ah)"/>`:''}</g>`).join('')}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 6, p. 6-12 (answering learner questions)</div>`});

/* PART 7 */
S.push(divider(7,'PILOTING','ABILITY','K7','div7',['K7']));

S.push({ title:'Assessment of Piloting Ability: Overview and Demonstrated Ability', part:'Piloting ability', tag:'K7', from:'pilot',
html:()=>`<h2 class="t sm in">Judge piloting ability element by element, against a standard</h2>
<div class="grid2" style="align-content:start;gap:22px">
 ${card('Why assess','Assessment determines how, what and how well a learner is learning, and should give direction and guidance to raise the level of performance. Learners must understand its purpose, or they are unlikely to accept it.',1)}
 ${card('Tools','The flight instructor generally uses the <b>review</b>, <b>collaborative assessment (LCG)</b>, <b>written tests</b> and <b>performance-based tests</b> to ascertain knowledge or practical skill levels.',2)}
 ${card('Demonstrated ability','Must be based on established standards of performance, <b>suitably modified</b> to the learner’s experience and stage of development. It must consider the learner’s <b>mastery of the elements</b> of the maneuver, rather than merely the overall performance.',3,'y')}
 ${card('A tool for reteaching','When a deficiency shows a task needs reteaching: the instructor demonstrates the maneuver, lets the learner practice under direction, then evaluates by observing the performance.',4,'c')}
</div>
<div class="lcd in d5" style="font-size:20px;line-height:1.5;margin-top:18px">SOLO SIGN-OFF › based on the learner’s ability to demonstrate consistent proficiency on a number of flight maneuvers · verify proficiency before sending learners for any stage check</div>
<div class="src">AIH FAA-H-8083-9B Ch. 9, p. 9-11 to 9-12 (assessment of piloting ability, demonstrated ability)</div>`});

S.push({ title:'Postflight Evaluation', part:'Piloting ability', tag:'K7', from:'pilot2',
html:()=>`<h2 class="t sm in">Keep the learner informed, then assess the flight together</h2>
<div class="row" style="gap:40px">
 <div class="col" style="flex:1">
  ${defn('KEEP THE LEARNER INFORMED','As each procedure or maneuver is completed, or summarized during postflight critiques. Postflight critiques should be in a <b>written format, such as notes</b>, to help the instructor cover all areas noticed during the flight or lesson.')}
  <div class="grid2 in d2" style="gap:16px">
   <div class="card"><h3 class="dim" style="font-size:24px">Traditional</h3><p style="font-size:21px">Explain errors, point out where the deficiencies originated, suggest corrective measures. Grading scales such as “excellent, good, fair, poor” or “exceeds standards, meets standards, needs more training” often meet the instructor’s needs but not the learner’s.</p></div>
   <div class="card" style="border-color:#4cff9a88"><h3 class="g" style="font-size:24px">Collaborative (after SBT)</h3><p style="font-size:21px">Used whenever the learner has completed a scenario: learner self-assessment plus a detailed instructor assessment, followed by an in-depth discussion that compares the two.</p></div>
  </div>
 </div>
 <div class="lcd in d3" style="width:520px;align-self:flex-start;font-size:23px;line-height:1.6">POSTFLIGHT NOTES ›<br>maneuver · rubric level<br>SRM · rubric level<br>what went well<br>what to correct, and how<br>next lesson focus<br><span style="color:#8d979f;font-size:18px">(layout is an illustration)</span></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 9, p. 9-12 (postflight evaluation) · SBT = scenario-based training</div>`});

S.push({ title:'Pilot Supervision, First Solo and Post-Solo Debriefing', part:'Piloting ability', tag:'K7', from:'solo',
html:()=>`<h2 class="t sm in">Solo is earned by consistent fundamentals, then debriefed at once</h2>
<div class="grid3" style="align-content:start">
  ${card('Pilot supervision','Guidance and restraint for the learner’s solo operations is “by far the most important flight instructor responsibility.” Before endorsing solo, require consistent ability to perform all of the fundamental maneuvers.',1)}
  ${card('First solo','Be present to answer questions or resolve issues. Make it a positive, confidence-building experience: consider the time of day (traffic, winds, sun angles, reflection). If possible have a portable radio; keep calls to a minimum, and do not talk to the learner on short final.',2)}
  ${card('Post-solo debriefing','Debrief immediately after a solo flight, while it is vividly etched in the learner’s memory, and answer any questions the flight raised.',3)}
</div>
<div class="lcd in d4" style="font-size:20px;line-height:1.5;margin-top:18px">PRACTICE LANDINGS › full-stop landings during the first solo let the instructor stop the flight if necessary</div>
<div class="src">AIH FAA-H-8083-9B Ch. 9, p. 9-12 to 9-13 (first solo, post-solo debriefing, pilot supervision, practice landings)</div>`});

S.push({ title:'Correction of Learner Errors', part:'Piloting ability', tag:'K7', from:'solo2',
html:()=>`<h2 class="t sm in">Safety permitting, let the learner find the way out of the mistake</h2>
<div class="row">
 <div class="col" style="flex:1">
  ${card('Don’t take over immediately','Correction of learner errors does not include taking over from learners immediately when a mistake is made. Safety permitting, it is frequently better to let learners progress part of the way into the mistake and find a way out. It is difficult to learn a maneuver properly with few chances to correct an error.',1,'y')}
  ${card('Check real understanding','A learner may fly a maneuver correctly without understanding the principles. Then require the learner to vary the maneuver slightly, combine it with other operations, or apply the same elements to other maneuvers; without the principles, they probably can’t.',2,'c')}
 </div>
 <div class="col" style="flex:1.05">
  <div class="fig in d3" style="flex:1;min-height:420px">${svg('0 0 760 380',`<rect x="20" y="20" width="720" height="340" rx="12" fill="#071009" stroke="#2a333c" stroke-width="3"/>
   <rect x="20" y="60" width="720" height="60" fill="#ff5468" opacity=".12"/>${T(40,100,'SAFETY LIMIT · INSTRUCTOR INTERVENES',{s:18,a:'start',c:'#ff5468'})}
   <rect x="20" y="150" width="720" height="80" fill="#4cff9a" opacity=".08"/>${T(40,222,'TARGET',{s:18,a:'start',c:'#4cff9a'})}
   <path d="M40 190 C160 190 220 150 300 140 C360 132 400 170 460 186 C540 200 640 192 720 190" fill="none" stroke="#4cff9a" stroke-width="4" filter="url(#gl)"/>${T(300,128,'learner notices',{s:16,c:'#ffb547'})}${T(540,222,'learner corrects',{s:16,c:'#4cff9a'})}`)}</div>
 </div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 9, p. 9-12 (correction of learner errors) · trace is an illustration</div>`});

S.push({ title:'Practical Test Recommendations', part:'Piloting ability', tag:'K7', from:'ptr',
html:()=>`<div class="row">
 <div class="col" style="width:930px"><h2 class="t sm in">Recommend only after the full ACS procedure is demonstrated</h2>
  ${pts(['Signing the recommendation “imposes a serious responsibility on the flight instructor”','The demonstration “should in no instance be less than the complete procedure prescribed in the applicable ACS/PTS”','FAA inspectors and DPEs rely on it as evidence of qualification and proof that deficient knowledge-test areas were reviewed','An endorsement for a learner not meeting the requirements is a <b>serious deficiency</b> and a <b>breach of faith</b>; the FAA may hold that instructor accountable','14 CFR 61.39(a)(6): the instructor certifies the applicant (i) received and logged training time <b>within 2 calendar months preceding the month of application</b>, (ii) is prepared, and (iii) has demonstrated satisfactory knowledge of the subject areas deficient on the knowledge test'],'xs')}
 </div>
 <div class="fig grow">${svg('0 0 760 800',`
  <rect x="40" y="40" width="680" height="720" rx="8" fill="#f2efe6"/>
  ${T(70,96,'AC 61-65K · ENDORSEMENT A.1',{s:22,a:'start',c:'#111',w:700})}
  ${T(70,130,'Prerequisites for practical test:',{s:18,a:'start',c:'#333'})}${T(70,156,'14 CFR § 61.39(a)(6)(i) and (ii).',{s:18,a:'start',c:'#333'})}
  ${['I certify that [First name, MI, Last name]','has received and logged training time within','2 calendar months preceding the month of','application in preparation for the practical','test and they are prepared for the required','practical test for the issuance of [applicable]','certificate.'].map((l,i)=>T(70,220+i*42,l,{s:21,a:'start',c:'#1a1a1a',f:'B612,sans-serif'})).join('')}
  ${L(70,560,690,560,'#c7c2b4',2)}
  ${T(70,600,'/s/ [date] J. J. Jones 987654321CFI RE 12-31-2026',{s:17,a:'start',c:'#333'})}
  ${T(70,650,'A.2 covers 61.39(a)(6)(iii): review of',{s:17,a:'start',c:'#555'})}${T(70,676,'knowledge-test deficiencies, as required.',{s:17,a:'start',c:'#555'})}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 9, p. 9-13 to 9-14 · 14 CFR 61.39(a)(6)(i)–(iii) (eCFR current to 12/18/2026) · AC 61-65K App. A, A.1 sample wording (and its sample signature line)</div>`});

/* PART 8 */
S.push(divider(8,'RISK &amp;','SKILL','R1 · S1','div8',['R1','S1']));

S.push({ title:'Risk: Delivering an Assessment', part:'Risk management', tag:'R1', from:'r1',
html:()=>`<h2 class="t sm in">How you deliver it decides whether the correction is heard</h2>
<div class="cebox in d1" style="margin-top:6px"><svg class="ce" viewBox="0 0 1700 430" role="img" aria-label="Hazard: an assessment that is not objective, not thoughtful or not specific, late, or given in front of others. Risk: the learner does not accept it, turns defensive and the error stays. Mitigation: immediate, private, specific, two-way; the learner accepts it, hears the correction and performance improves.">
 ${ceL(110,28,160,'HAZARD','rd')}
 ${ceN(190,110,330,112,'Harsh, vague, late','or in front of others','rd')}
 ${ceA('M357 110H463','rd')}${ceL(410,72,92,'RISK','rd')}
 ${ceN(630,110,320,112,'Not accepted','learner turns defensive','rd')}
 ${ceA('M792 110H898','rd')}
 ${ceN(1070,110,330,112,'No benefit','learner can’t use it','rd')}
 ${ceA('M1237 110H1343','rd')}
 ${ceN(1510,110,330,112,'Error stays','uncorrected','rd')}
 ${ceL(130,248,200,'MITIGATION','thrust')}
 ${ceN(190,330,330,112,'Immediate, private,','specific, two-way','ok')}
 ${ceA('M357 330H463','thrust')}
 ${ceN(630,330,320,112,'Learner accepts it','trusts your competence','ok')}
 ${ceA('M792 330H898','thrust')}
 ${ceN(1070,330,330,112,'Knows how to improve','self-assesses first','ok')}
 ${ceA('M1237 330H1343','thrust')}
 ${ceN(1510,330,330,112,'Performance improves','next lesson','ok')}
</svg></div>
<div class="grid3 in d3" style="margin-top:18px;gap:16px">
 <div class="card" style="padding:16px 22px"><h3 class="r" style="font-size:24px">Identify</h3><p style="font-size:20px">Halo error, personality conflict, public criticism, praise for its own sake, a learner who doesn’t understand the purpose.</p></div>
 <div class="card" style="padding:16px 22px"><h3 class="y" style="font-size:24px">Assess</h3><p style="font-size:20px">Watch the reaction: defense mechanisms distort reality; the main objective is to restore motivation and self-confidence.</p></div>
 <div class="card" style="padding:16px 22px"><h3 class="g" style="font-size:24px">Mitigate</h3><p style="font-size:20px">Use the eight characteristics, learner self-assessment first, and agree on progress together.</p></div>
</div>
<div class="src">FAA-S-ACS-25 FI.I.D.R1 · AIH FAA-H-8083-9B Ch. 6, p. 6-2 to 6-3, 6-6, 6-10 · Ch. 9, p. 9-11 · Ch. 2, p. 2-9 to 2-12</div>`});

const HB=[['Timing','Immediately after the performance, while the details are easy to recall; debrief a solo flight at once.','6-10 · 9-12'],['Private','Try to deliver criticism in private; in front of a class, avoid embarrassing the learner.','6-3 · 6-10'],['Acceptable','The learner needs confidence in your qualifications, teaching ability, sincerity, competence and authority.','6-2'],['Objective','Grade the facts of the performance as they were; guard against the halo error and personality conflicts.','6-2'],['Two-way','Learner self-assessment first, then compare with your assessment and jointly determine progress.','6-6'],['Watch the reaction','A learner who rationalizes, projects or denies is protecting the self-image; restore motivation and self-confidence; in severe cases, recommend a professional counselor.','2-9 to 2-12']];
S.push({ title:'Delivering an Assessment: Six Habits', part:'Risk management', tag:'R1', from:'r1b',
html:()=>`<h2 class="t sm in">Six habits keep an assessment acceptable, objective and two-way</h2>
<div class="grid3" style="align-content:start">${HB.map((h,i)=>`<div class="card in d${i+1}"><h3 class="${i===5?'y':'g'}"><span class="mono" style="color:#ffb547">${i+1}</span> · ${h[0]}</h3><p>${h[1]}</p><p class="mono" style="font-size:17px;color:#8d979f;margin-top:10px">AIH p. ${h[2]}</p></div>`).join('')}</div>
<div class="src">FAA-S-ACS-25 FI.I.D.R1 · AIH FAA-H-8083-9B Ch. 2, 6, 9 (pages on each card) · grouping into six habits is the instructor’s</div>`});

const DM=[['Repression','Places uncomfortable thoughts into inaccessible areas of the unconscious mind.','A learner pilot may have a repressed fear of flying that inhibits learning to fly.'],['Denial','A refusal to accept external reality because it is too threatening. Related: minimization, accepting it in a diluted form.','A learner denies being inattentive after a water bottle is found under the rudder pedal, or says nothing bad happened.'],['Compensation','Disguises a weak or undesirable quality by emphasizing a more positive one.','“I’m not a fighter, I’m a lover.”'],['Projection','Places one’s own unacceptable impulses onto someone else; blames others for personal shortcomings.','“I failed because I had a poor examiner.”'],['Rationalization','A subconscious technique for justifying actions that otherwise would be unacceptable; the person sincerely believes the excuses.','A learner mechanic blames a poor grade on not enough time to learn the material.'],['Reaction formation','Fakes a belief opposite to the true belief because the true belief causes anxiety.','A who-cares attitude covering loneliness and a hunger for acceptance.'],['Fantasy','Daydreams about how things should be rather than doing anything about how things are.','Dreaming of the airline career instead of mastering the complex airplane.'],['Displacement','An unconscious shift of emotion to a more acceptable, less threatening substitute.','Angry at the instructor over a grade, the learner directs the anger elsewhere.']];
S.push({ title:'Recognizing Defense Mechanisms', part:'Risk management', tag:'R1', from:'defense',
html:()=>`<h2 class="t sm in">A defensive learner is protecting the self-image: recognize it, restore confidence</h2>
<p class="lead in d1" style="margin-bottom:18px;max-width:1600px;font-size:27px">Defense mechanisms often appear unconsciously and tend to distort, transform or falsify reality. Repression and denial are the two primary ones.</p>
<div class="row">
 <div class="grid2 in d2" style="width:860px;align-content:start" id="dmb">${DM.map((d,i)=>`<button class="btn" data-i="${i}" style="text-align:left;font-size:23px;min-height:70px">${d[0]}</button>`).join('')}</div>
 <div class="col grow in d3"><div class="card" style="flex:1"><h3 class="y" id="dmh" style="font-size:36px"></h3><p id="dmp" style="font-size:25px"></p><div class="lcd" id="dme" style="margin-top:20px;font-size:21px"></div></div></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 2, p. 2-9 to 2-12 (defense mechanisms; examples are the handbook’s)</div>`,
init(el,k){ const bs=[...el.querySelectorAll('#dmb .btn')]; let i=0,man=false; const set=n=>{ i=n; el.querySelector('#dmh').textContent=DM[n][0]; el.querySelector('#dmp').textContent=DM[n][1]; el.querySelector('#dme').textContent='HANDBOOK EXAMPLE › '+DM[n][2]; bs.forEach((b,j)=>b.classList.toggle('on',j===n)); };
  bs.forEach(b=>k.on(b,'click',()=>{ man=true; set(+b.dataset.i); })); set(0); k.every(5000,()=>{ if(!man) set((i+1)%DM.length); }); }});

S.push({ title:'Skill: Methods to Assess Learner Performance', part:'Skill', tag:'S1', from:'s1',
html:()=>`<h2 class="t sm in">Pick the method that fits the setting and the level of learning</h2>
<div class="row" style="gap:36px">
 <div class="card in d1" style="flex:1"><h3 class="c">Ground training</h3>${pts(['<b>Oral questioning</b>: fact and HOTS questions, prepared in the lesson plan','<b>Written tests</b> built to be valid, reliable, usable, objective, comprehensive, discriminating','<b>Criterion-referenced items</b> from level-of-learning and criterion objectives','<b>Critiques</b>: instructor/learner, learner-led, small group, by another learner, self, written'],'xs')}</div>
 <div class="card in d2" style="flex:1"><h3 class="g">Flight training</h3>${pts(['<b>Demonstrated ability</b> against established standards, suitably modified to the stage of training; the ACS before a recommendation','<b>Learner-centered assessment</b>: Replay, Reconstruct, Reflect, Redirect','<b>Two rubrics</b>: maneuver grades and risk management (SRM) grades','<b>Postflight critique</b> in a written format, such as notes'],'xs')}</div>
</div>
<div class="proc in d3" style="display:flex;gap:10px;margin-top:22px">${['Learner self-assesses','Instructor compares','Grade jointly on the rubric','Specific: what to improve, and how'].map((s,i)=>`<div class="lcd" style="flex:1;font-size:20px;line-height:1.4"><span style="color:#ffb547">${i+1} ›</span> ${s}</div>`).join('')}</div>
<div class="src">FAA-S-ACS-25 FI.I.D.S1 · AIH FAA-H-8083-9B Ch. 6, p. 6-3 to 6-11 · Ch. 9, p. 9-11 to 9-12</div>`});

DECK.start();
}

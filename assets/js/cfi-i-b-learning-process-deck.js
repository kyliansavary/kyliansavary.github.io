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
  if(['ArrowRight','PageDown',' '].includes(k)||(k==='Enter'&&!tg.matches('button,a,summary,[role=button]'))){ e.preventDefault(); go(cur+1); }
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
/* ================= AREA I TASK B: LEARNING PROCESS ================= */
const AIH = 'AIH FAA-H-8083-9B';
DECK.H.chrome = (sl,i,n) => {
  let h='';
  if (sl.part && !sl.bare) h += `<div class="kick in"><span class="tab">AREA I · TASK B</span>${sl.el?`<span class="el">${sl.el}</span>`:''}<span class="tx">${sl.part}</span></div>`;
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="pg">${i+1}</div>`;
  return h;
};
DECK.H.fx.page = (a,b,done,an) => { a.style.transformOrigin='0 50%'; b.style.transformOrigin='100% 50%';
  an(a,[{transform:'perspective(2400px) rotateY(0deg)',opacity:1},{transform:'perspective(2400px) rotateY(-28deg) translateX(-8%)',opacity:0}],{duration:640});
  an(b,[{transform:'perspective(2400px) rotateY(18deg) translateX(6%)',opacity:0},{transform:'none',opacity:1}],{duration:640}).onfinish=done; };
DECK.H.fx.wipe = (a,b,done,an,fxl) => { const l=document.createElement('div'); l.style.cssText='position:absolute;top:0;bottom:0;left:0;width:10px;background:#c63b2f;border-radius:5px;opacity:.85'; fxl.appendChild(l);
  an(l,[{transform:'translateX(-20px) rotate(2deg)'},{transform:'translateX(1940px) rotate(-2deg)'}],{duration:760});
  an(a,[{opacity:1},{opacity:.2}],{duration:760});
  an(b,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:760}).onfinish=()=>{l.remove();done();}; };

DECK.H.ambFps=6;
DECK.H.amb = (g,t,W,H) => { g.clearRect(0,0,W,H); const T=t/1000; g.strokeStyle='rgba(44,95,168,.07)'; g.lineWidth=2; for(let j=0;j<3;j++){ g.beginPath(); for(let x=0;x<=W;x+=8){ const y=H*(.25+.25*j)+Math.sin(x/90+T*.3+j*2)*18+Math.sin(x/37+j)*5; x?g.lineTo(x,y):g.moveTo(x,y);} g.stroke(); } };
const card = (h,p,d=1,cls='',hc='b') => `<div class="card in d${d} ${cls}"><h3 class="${hc}">${h}</h3><p>${p}</p></div>`;
const memo = t => `<span class="memo">MEMORY AID · ${t}</span>`;
const quote = (t,d=1) => `<div class="card note in d${d}"><p style="font-size:29px;color:#2a1d05">${t}</p></div>`;
/* ---------- learning blocks: styles copied from maneuvers/_deck/deck.css (LEARNING BLOCKS) and the shared sprite, injected here because this deck does not load deck.css ---------- */
const LRN_CSS="/* ======================================================================\n   LEARNING BLOCKS.\n   New classes only: .check .recap .wx .chartpath .ce .lrn-defs .acg, text helpers .lift .drag .weight .thrust .path, and colour tokens.\n   Nothing above this line was changed.\n   ====================================================================== */\n/* force colours: lift cyan, drag magenta, weight amber, thrust green; flight path light blue on any slide that shows forces */\n:root{--lift:#26dcf2;--drag:#ff4fd8;--weight:#ffb21e;--thrust:#3dff8f;--path:#9fd3ff}\n.lift{color:var(--lift)}.drag{color:var(--drag)}.weight{color:var(--weight)}.thrust{color:var(--thrust)}.path{color:var(--path)}\n/* shared SVG sprite (markers + airplane symbols), placed once per page; must not be display:none or markers vanish */\nsvg.lrn-defs{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}\n/* inline airplane icon: <svg class=\"acg\" viewBox=\"-32 -32 64 64\"><use href=\"#ac-top\" x=\"-32\" y=\"-32\" width=\"64\" height=\"64\"/></svg> */\nsvg.acg{display:inline-block;width:1.4em;height:1.4em;vertical-align:-.3em;overflow:visible;margin:0 .15em}\n\n/* ---------- .check: check-yourself card (native details/summary; works without JS and in print) ---------- */\ndetails.check{display:block;background:#04121acc;border:1.5px dashed #26dcf288;border-radius:14px;padding:16px 24px 18px;max-width:1400px;transition:border-color .3s,background .3s}\ndetails.check[open]{border-style:solid;border-color:#3dff8f88;background:#04140ccc}\ndetails.check>summary{display:block;list-style:none;cursor:pointer;position:relative;padding:26px 0 0 62px;min-height:44px;font-size:27px;line-height:1.35;color:#eef3f7}\ndetails.check>summary::-webkit-details-marker{display:none}\ndetails.check>summary::before{content:\"?\";position:absolute;left:0;top:4px;width:42px;height:42px;border-radius:50%;border:2px solid var(--cy);color:var(--cy);background:#000;font:700 24px/38px \"B612 Mono\",monospace;text-align:center;box-shadow:0 0 12px #26dcf244}\ndetails.check>summary::after{content:\"CHECK YOURSELF \\00B7  CLICK OR ENTER TO REVEAL\";position:absolute;left:62px;top:0;font:700 14px \"B612 Mono\",monospace;letter-spacing:.18em;color:#26dcf2aa;white-space:nowrap}\ndetails.check[open]>summary::before{content:\"\\2713\";border-color:var(--gn);color:#001a0a;background:var(--gn);box-shadow:0 0 12px #3dff8f66}\ndetails.check[open]>summary::after{content:\"CHECK YOURSELF \\00B7  ANSWER\";color:#3dff8faa}\ndetails.check>summary:hover::before{box-shadow:0 0 18px #26dcf2aa}\ndetails.check>summary:focus-visible{outline:3px solid var(--mg);outline-offset:6px;border-radius:6px}\ndetails.check>summary b{color:#fff}\ndetails.check>:not(summary){margin:12px 0 0 62px;font-size:24px;line-height:1.4;color:var(--gn);max-width:1250px}\ndetails.check>:not(summary) b{color:#fff}\n/* the answer keeps its space while closed, so opening it never moves the slide and the fit engine measures it */\ndetails.check::details-content{content-visibility:visible}\ndetails.check:not([open])>:not(summary){visibility:hidden}\ndetails.check.sm{padding:12px 18px 14px}\ndetails.check.sm>summary{font-size:22px;padding-left:54px;padding-top:24px}details.check.sm>summary::before{width:36px;height:36px;font-size:20px;line-height:32px}\ndetails.check.sm>summary::after{left:54px;font-size:13px}\ndetails.check.sm>:not(summary){margin-left:54px;font-size:21px}\n\n/* ---------- .recap: \"What you now know\" ---------- */\n.recap{display:flex;flex-direction:column;gap:28px;max-width:1500px}\n.recap>ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;counter-reset:rc}\n.recap>ol>li{counter-increment:rc;position:relative;padding:15px 24px 15px 88px;background:#0b1017e8;border:1px solid var(--ln);border-left:4px solid var(--gn);border-radius:12px;font-size:29px;line-height:1.3;color:#e3eaf1}\n.recap>ol>li::before{content:counter(rc,decimal-leading-zero);position:absolute;left:24px;top:15px;font:700 28px/1.3 \"B612 Mono\",monospace;color:var(--gn);text-shadow:0 0 10px #3dff8f66}\n.recap>ol>li b{color:#fff}\n.recap.two{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;align-items:start;max-width:none}\n.recap.sm>ol>li{font-size:24px;padding:11px 20px 11px 76px}.recap.sm>ol>li::before{font-size:23px;left:20px;top:11px}\n\n/* ---------- .wx: worked example, numbered steps (operation | result), final row highlighted, source line ---------- */\nfigure.wx{margin:0;max-width:1500px}\n.wx table{border-collapse:separate;border-spacing:0;width:100%;font-size:25px;counter-reset:wx;background:#0b1017e8;border:1px solid var(--ln);border-radius:14px;overflow:hidden}\n.wx thead th{font-family:\"Chakra Petch\",sans-serif;font-weight:600;text-align:left;color:#9fb0c2;font-size:20px;letter-spacing:.04em;padding:11px 18px;border-bottom:2px solid #2a3646;background:#0f141c}\n.wx tbody th,.wx tbody td{padding:13px 18px;border-bottom:1px solid #1b2430;vertical-align:middle;line-height:1.3;text-align:left}\n.wx tbody th{counter-increment:wx;position:relative;padding-left:70px;font-weight:700;color:#fff;width:28%}\n.wx tbody th::before{content:counter(wx);position:absolute;left:18px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:2px solid #3c4a5c;color:#9fb0c2;font:700 18px/30px \"B612 Mono\",monospace;text-align:center}\n.wx td.op{font-family:\"B612 Mono\",monospace;color:#cfd8e2;font-size:23px}\n.wx td.res{font-family:\"B612 Mono\",monospace;font-weight:700;color:var(--cy);text-align:right;white-space:nowrap;width:1%}\n.wx tbody tr:last-child>*{background:#3dff8f14;border-bottom:0}\n.wx tbody tr:last-child th{color:var(--gn)}\n.wx tbody tr:last-child th::before{border-color:var(--gn);background:var(--gn);color:#001a0a}\n.wx tbody tr:last-child td.res{color:var(--gn);font-size:30px;text-shadow:0 0 12px #3dff8f55}\n.wx figcaption{margin-top:10px;font-size:18px;color:#7d8898;line-height:1.35}\n.wx figcaption::before{content:\"SOURCE  \";font-family:\"B612 Mono\",monospace;color:#26dcf2aa;letter-spacing:.1em}\n.wx.sm table{font-size:21px}.wx.sm tbody th,.wx.sm tbody td{padding:9px 14px}.wx.sm tbody th{padding-left:60px}.wx.sm tbody th::before{left:14px;width:30px;height:30px;font-size:16px;line-height:26px}.wx.sm td.op{font-size:20px}.wx.sm tbody tr:last-child td.res{font-size:25px}\n\n/* ---------- .chartpath: annotated POH chart redraw (SVG) ---------- */\nsvg.chartpath{display:block;width:100%;height:auto;overflow:visible}\nsvg.chartpath text{font-family:B612,sans-serif}\n.chartpath .panel{fill:#070b11;stroke:#2a3646;stroke-width:1.5}\n.chartpath .grid{stroke:#1a2330;stroke-width:1;fill:none}\n.chartpath .grid.maj{stroke:#263142}\n.chartpath .axis{stroke:#5b6878;stroke-width:2;fill:none}\n.chartpath .curve{stroke:#5f7186;stroke-width:1.6;fill:none}\n.chartpath .curve.ref{stroke:#8d9aab;stroke-dasharray:7 6}\n.chartpath .tk{fill:#8d9aab;font:500 15px \"B612 Mono\",monospace}\n.chartpath .ttl{fill:#cfd8e2;font-size:17px;font-weight:700}\n.chartpath .rd{fill:none;stroke:var(--weight);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;marker-end:url(#lrn-arw-am);filter:drop-shadow(0 0 4px #ffb21e88)}\n.chartpath .dot{fill:var(--weight)}\n.chartpath .pill circle{fill:var(--weight)}\n.chartpath .pill .n{fill:#1a1000;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill rect{fill:#000;stroke:var(--weight);stroke-width:1.5}\n.chartpath .pill .v{fill:#fff;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill.fin circle{fill:var(--gn)}.chartpath .pill.fin rect{stroke:var(--gn)}.chartpath .pill.fin .v{fill:var(--gn)}\n/* optional: legs draw in order when the slide opens; give each .rd pathLength=\"1\" and style=\"--i:0\", \"--i:1\", ... */\n@keyframes lrnDraw{from{stroke-dashoffset:1;opacity:0}8%{opacity:1}to{stroke-dashoffset:0;opacity:1}}\n.s.on .chartpath .rd[pathLength]{stroke-dasharray:1 1;animation:lrnDraw .7s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(var(--i,0)*.55s + .3s)}\n@keyframes lrnFade{from{opacity:0}to{opacity:1}}\n.s.on .chartpath .pill[style*=\"--i\"]{animation:lrnFade .45s ease both;animation-delay:calc(var(--i,0)*.55s + .7s)}\n\n/* ---------- .ce: cause-and-effect diagram (SVG) ---------- */\nsvg.ce{display:block;width:100%;height:auto;overflow:visible}\nsvg.ce text{font-family:B612,sans-serif}\n.ce .nd rect{fill:#0b1017;stroke:#3a4656;stroke-width:1.5}\n.ce .nd text{fill:#eef3f7;font-size:22px;font-weight:700;text-anchor:middle;dominant-baseline:central}\n.ce .nd .sub{fill:#8d9aab;font-size:16px;font-weight:400}\n.ce .nd.lift rect{stroke:var(--lift)}.ce .nd.drag rect{stroke:var(--drag)}.ce .nd.weight rect{stroke:var(--weight)}.ce .nd.thrust rect{stroke:var(--thrust)}.ce .nd.path rect{stroke:var(--path)}.ce .nd.rd rect{stroke:var(--rd);fill:#1a0809}\n.ce .ar{fill:none;stroke:#cfd8e2;stroke-width:2;stroke-linecap:round;marker-end:url(#lrn-arw)}\n.ce .ar.lift{stroke:var(--lift);marker-end:url(#lrn-arw-lift)}\n.ce .ar.drag{stroke:var(--drag);marker-end:url(#lrn-arw-drag)}\n.ce .ar.weight{stroke:var(--weight);marker-end:url(#lrn-arw-weight)}\n.ce .ar.thrust{stroke:var(--thrust);marker-end:url(#lrn-arw-thrust)}\n.ce .ar.path{stroke:var(--path);marker-end:url(#lrn-arw-path)}\n.ce .ar.rd{stroke:var(--rd);marker-end:url(#lrn-arw-rd)}\n.ce .ar.dash{stroke-dasharray:8 7}\n.ce .ar.force{stroke-width:5}\n.ce .lb rect{fill:#04060a;stroke:#3a4656;stroke-width:1.2}\n.ce .lb text{fill:#cfd8e2;font:700 15px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central;letter-spacing:.04em}\n.ce .lb.lift text{fill:var(--lift)}.ce .lb.drag text{fill:var(--drag)}.ce .lb.weight text{fill:var(--weight)}.ce .lb.thrust text{fill:var(--thrust)}.ce .lb.path text{fill:var(--path)}.ce .lb.rd text{fill:var(--rd)}\n.ce .lb.lift rect{stroke:#26dcf266}.ce .lb.drag rect{stroke:#ff4fd866}.ce .lb.weight rect{stroke:#ffb21e66}.ce .lb.thrust rect{stroke:#3dff8f66}.ce .lb.rd rect{stroke:#ff454566}\n.ce .note{fill:#8d9aab;font-size:16px}\n@media print{details.check:not([open])>:not(summary){visibility:visible}}\n/* ---- this deck: paper theme for the learning blocks (the shared styles above assume a dark stage) ---- */\n#stage{--cy:#2c5fa8;--gn:#2f8a57;--ln:#c9c0aa;--mg:#c63b2f;--rd:#c63b2f;--am:#c97a12}\ndetails.check{background:#fffdf7;border:2px dashed #2c5fa899;box-shadow:3px 4px 0 #d8cfba}\ndetails.check[open]{background:#eef7f0;border-color:#2f8a57aa}\ndetails.check>summary{color:#14233a;font-family:Barlow,\"Segoe UI\",sans-serif;font-weight:600}\ndetails.check>summary b{color:#0b1830}\ndetails.check>summary::before{background:#fffdf7;box-shadow:none;font-family:\"B612 Mono\",monospace}\ndetails.check>summary::after{color:#2c5fa8;font-family:\"B612 Mono\",monospace}\ndetails.check[open]>summary::before{color:#fff;box-shadow:none}\ndetails.check[open]>summary::after{color:#2f8a57}\ndetails.check>summary:hover::before{box-shadow:0 0 0 4px #2c5fa822}\ndetails.check>:not(summary){color:#1d5a39}\ndetails.check>:not(summary) b{color:#0b1830}\n.recap>ol>li{background:#fffdf7;border-color:#c9c0aa;color:#14233a;box-shadow:3px 4px 0 #d8cfba;font-family:Barlow,\"Segoe UI\",sans-serif}\n.recap>ol>li::before{text-shadow:none;font-family:\"B612 Mono\",monospace}\n.recap>ol>li b{color:#0b1830}\n.wx table{background:#fffdf7;border-color:#c9c0aa;box-shadow:3px 4px 0 #d8cfba;font-family:Barlow,\"Segoe UI\",sans-serif}\n.wx thead th{background:#e9e2d2;color:#33445e;border-bottom-color:#c9c0aa;font-family:\"Barlow Condensed\",sans-serif;font-size:22px}\n.wx tbody th,.wx tbody td{border-bottom-color:#e2dac6}\n.wx tbody th{color:#14233a}\n.wx tbody th::before{border-color:#9aa8bb;color:#33445e}\n.wx td.op{color:#33445e;font-family:Barlow,\"Segoe UI\",sans-serif;font-size:24px}\n.wx td.res{color:#2c5fa8;font-family:\"B612 Mono\",monospace;font-size:21px;white-space:normal;width:24%}\n.wx tbody tr:last-child>*{background:#2f8a5714}\n.wx tbody tr:last-child th::before{color:#fff}\n.wx tbody tr:last-child td.res{font-size:23px;text-shadow:none}\n.wx figcaption{color:#5d6b80;font-family:\"B612 Mono\",monospace;font-size:17px}\n.wx figcaption::before{color:#2c5fa8}\nsvg.ce text{font-family:Barlow,\"Segoe UI\",sans-serif}\n.ce .nd rect{fill:#fffdf7;stroke:#14233a;stroke-width:2.5}\n.ce .nd text{fill:#14233a;font-size:25px}\n.ce .nd .sub{fill:#5d6b80;font-size:19px;font-weight:600}\n.ce .nd.ok rect{stroke:#2f8a57;fill:#e2f3e8}.ce .nd.bad rect{stroke:#c63b2f;fill:#fbe4e1}.ce .nd.key rect{stroke:#2c5fa8;fill:#eaf0f8}.ce .nd.amb rect{stroke:#c97a12;fill:#fbf0dc}\n.ce .nd.ok text:first-of-type{fill:#1d5a39}.ce .nd.bad text:first-of-type{fill:#8e2a21}\n.ce .ar{stroke:#33445e;stroke-width:3.5;marker-end:url(#lrn-arw-ink)}\n.ce .ar.ok{stroke:#2f8a57;marker-end:url(#lrn-arw-grn)}.ce .ar.bad{stroke:#c63b2f;marker-end:url(#lrn-arw-red)}.ce .ar.key{stroke:#2c5fa8;marker-end:url(#lrn-arw-blu)}\n.ce .lb rect{fill:#fffdf7;stroke:#9aa8bb}\n.ce .lb text{fill:#33445e;font:700 17px \"B612 Mono\",monospace}\n.ce .lb.ok rect{stroke:#2f8a57}.ce .lb.ok text{fill:#1d5a39}.ce .lb.bad rect{stroke:#c63b2f}.ce .lb.bad text{fill:#8e2a21}.ce .lb.key rect{stroke:#2c5fa8}.ce .lb.key text{fill:#2c5fa8}\n.ex{display:flex;gap:18px;align-items:flex-start;background:#fff7c4;border:1.5px solid #e3cf6a;border-radius:6px;padding:16px 22px;box-shadow:3px 4px 0 #d9c56a}\n.ex .exl{font:700 17px \"B612 Mono\",monospace;color:#c63b2f;white-space:nowrap;padding-top:6px}\n.ex p{margin:0;font-size:27px;line-height:1.35;color:#2a1d05}\n.lawq{font-size:25px;line-height:1.35;color:#33445e;margin:0;max-width:1600px}\n.lawq b{color:#14233a}\n.mgrid{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px}\n.mgrid details.check{max-width:none}\n/* ---- this deck: larger type now that the slides carry less text ---- */\n.s .card p{font-size:30px;line-height:1.38}\n.s .card h3{font-size:40px}\n.pts li{font-size:34px}.pts.sm li{font-size:31px}.pts.xs li{font-size:27px}\nfigure.wx{max-width:none}\n.wx table{font-size:30px}.wx thead th{font-size:24px;padding:14px 22px}.wx tbody th,.wx tbody td{padding:18px 22px}.wx tbody th{padding-left:80px}\n.wx tbody th::before{width:38px;height:38px;line-height:34px;font-size:19px}\n.wx td.op{font-size:28px}.wx td.res{font-size:23px}.wx tbody tr:last-child td.res{font-size:25px}.wx figcaption{font-size:18px;margin-top:14px}\n.recap>ol>li{font-size:32px;padding:18px 26px 18px 92px}.recap>ol>li::before{top:18px}\ndetails.check>summary{font-size:30px}details.check>:not(summary){font-size:28px}\ndetails.check.sm>summary{font-size:27px}details.check.sm>:not(summary){font-size:25px}\n.ce .nd text{font-size:30px}.ce .nd .sub{font-size:22px}.ce .lb text{font-size:20px}\n.lawq{font-size:29px}.ex p{font-size:31px}.ex .exl{font-size:18px;padding-top:8px;flex:none}\n.memo{white-space:nowrap;flex:none}\n";
const LRN_SPRITE="<svg class=\"lrn-defs\" aria-hidden=\"true\" focusable=\"false\">\n  <defs>\n    <!-- arrowheads (fixed 16 px, user units) for .ce arrows and .chartpath reading paths -->\n    <marker id=\"lrn-arw\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#cfd8e2\"/></marker>\n    <marker id=\"lrn-arw-lift\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#26dcf2\"/></marker>\n    <marker id=\"lrn-arw-drag\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4fd8\"/></marker>\n    <marker id=\"lrn-arw-weight\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n    <marker id=\"lrn-arw-thrust\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#3dff8f\"/></marker>\n    <marker id=\"lrn-arw-path\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#9fd3ff\"/></marker>\n    <marker id=\"lrn-arw-rd\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4545\"/></marker>\n    <marker id=\"lrn-arw-am\" viewBox=\"0 0 10 10\" refX=\"7\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"18\" markerHeight=\"18\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n  </defs>\n  <!-- airplane, top view, nose toward -y -->\n  <symbol id=\"ac-top\" viewBox=\"-32 -32 64 64\" overflow=\"visible\">\n    <path d=\"M0-26 C3-26 4-20 4-12 L4-4 L30 4 L30 10 L4 7 L3 20 L11 25 L11 29 L0 27 L-11 29 L-11 25 L-3 20 L-4 7 L-30 10 L-30 4 L-4 -4 L-4-12 C-4-20 -3-26 0-26Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <circle r=\"2.5\" cy=\"-14\" style=\"fill:var(--ac-mark,#26dcf2)\"/>\n  </symbol>\n  <!-- airplane, side view, nose toward +x -->\n  <symbol id=\"ac-side\" viewBox=\"-42 -21 84 42\" overflow=\"visible\">\n    <path d=\"M30 0 C30-4 24-7 14-7 L4-8 L-2-15 L-8-15 L-6-7 L-26-6 L-34-18 L-40-18 L-37-3 C-37 2 -30 3 -20 3 L16 4 C25 4 30 3 30 0Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <path d=\"M8-6 L-8-5\" style=\"stroke:var(--ac-mark,#26dcf2)\" stroke-width=\"3\"/>\n    <rect x=\"28\" y=\"-9\" width=\"3\" height=\"18\" fill=\"#8d9aab\"/>\n  </symbol>\n</svg>\n<svg class=\"lrn-defs\" aria-hidden=\"true\" focusable=\"false\"><defs><marker id=\"lrn-arw-ink\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#33445e\"/></marker><marker id=\"lrn-arw-red\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#c63b2f\"/></marker><marker id=\"lrn-arw-grn\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#2f8a57\"/></marker><marker id=\"lrn-arw-blu\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#2c5fa8\"/></marker></defs></svg>";
(function(){ const st=document.createElement('style'); st.id='lrn-css'; st.textContent=LRN_CSS; document.head.appendChild(st); document.body.insertAdjacentHTML('afterbegin',LRN_SPRITE); })();
/* learning-block markup helpers */
const chk=(q,a,cls='')=>`<details class="check ${cls}"><summary>${q}</summary><p>${a}</p></details>`;
const wxT=(rows,cap,cls='')=>`<figure class="wx ${cls}"><table><thead><tr><th>Step</th><th>Working</th><th>Result</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th><td class="op">${r[1]}</td><td class="res">${r[2]}</td></tr>`).join('')}</tbody></table><figcaption>${cap}</figcaption></figure>`;
const nd=(x,y,w,h,t,sub,cls='')=>{ const L=[].concat(t); const n=L.length+(sub?1:0); const y0=-(n-1)*18; return `<g class="nd ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14"/>${L.map((l,i)=>`<text y="${y0+i*36}">${l}</text>`).join('')}${sub?`<text class="sub" y="${y0+L.length*36}">${sub}</text>`:''}</g>`; };
const ar=(d,cls='')=>`<path class="ar ${cls}" d="${d}"/>`;
const lb=(x,y,t,cls='')=>{ const w=Math.max(90,t.length*12.5+40); return `<g class="lb ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="-19" width="${w}" height="38" rx="19"/><text>${t}</text></g>`; };
const ceSvg=(vb,label,inner,st='')=>`<svg class="ce" viewBox="${vb}" role="img" aria-label="${label}" style="${st}">${inner}</svg>`;
/* one cause, two outcomes: the same frame on every law-of-learning slide (only the words change) */
const fork=(cause,up,dn,aria)=>ceSvg('0 0 1700 420',aria,
  nd(200,210,390,180,cause[0],cause[1],'key')+
  ar('M398 172 C490 172 520 95 612 95','ok')+ar('M398 248 C490 248 520 325 612 325','bad')+
  nd(830,95,420,140,up.mid[0],up.mid[1],'ok')+nd(830,325,420,140,dn.mid[0],dn.mid[1],'bad')+
  ar('M1043 95 H1178','ok')+ar('M1043 325 H1178','bad')+
  nd(1440,95,500,140,up.end[0],up.end[1],'ok')+nd(1440,325,500,140,dn.end[0],dn.end[1],'bad')+
  lb(505,132,up.lab,'ok')+lb(505,288,dn.lab,'bad'));
/* a straight chain of three or four steps, left to right */
const chain=(items,lbls,aria,h=210)=>{ const n=items.length, W=1700, w=n===4?330:440, gap=(W-n*w)/(n-1); let s='';
  items.forEach(([t,sub,c],i)=>{ const x=w/2+i*(w+gap); s+=nd(x,h/2+30,w,h-36,t,sub,c||''); if(i<n-1){ s+=ar(`M${x+w/2+6} ${h/2+30}H${x+w/2+gap-10}`,(items[i+1][2]||'')); if(lbls[i]) s+=lb(x+w/2+gap/2,24,lbls[i],items[i+1][2]||''); } });
  return ceSvg(`0 0 ${W} ${h+40}`,aria,s); };
/* "What you now know": numbered lines and one check */
function recapS(id,title,h2,items,q,a,src,el=''){ return { id, title, part:'What you now know', el, src,
  html:()=>`<h2 class="t sm in">${h2}</h2><div class="recap two in d1" style="margin-top:6px"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div>` }; }
/* one slide per law of learning: quote, the cause-and-effect fork, a flight-training example */
function lawS(id,law,h2,q,cause,up,dn,ex,src){ return { id, title:`Law of ${law}`, part:'How we learn', el:'K5', src,
  html:()=>`<h2 class="t sm in">${h2}</h2><p class="lawq in d1">${q}</p><div class="in d2" style="margin:14px 0 20px">${fork(cause,up,dn,`Law of ${law}: cause and effect`)}</div><div class="ex in d3"><span class="exl">FROM THE AIH</span><p>${ex}</p></div>` }; }
function divider(id,n,title,sub){ return { id, part:`Part ${n}`, title:`Part ${n}: ${title}`, fx:'wipe', bare:true,
  html:()=>`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:30px">
    <div class="in"><span class="tab" style="font-size:28px">PART ${n}</span></div>
    <h1 class="in d1" style="font-family:'Barlow Condensed';font-size:150px;line-height:.92;margin:0;font-weight:800"><span class="hl">${title}</span></h1>
    <svg class="in d2" viewBox="0 0 1600 120" style="width:1600px;height:120px"><path class="ink-draw" d="M0 90 C 200 90, 260 20, 420 40 S 700 100, 900 60 S 1200 10, 1600 30" fill="none" stroke="#2c5fa8" stroke-width="6" stroke-linecap="round"/></svg>
    <p class="lead in d3" style="font-size:31px">${sub}</p></div>` }; }

/* ================= CONTENT (upgraded Dec 2026: fact-checked against AIH FAA-H-8083-9B and FAA-S-ACS-25) ================= */
(function(){ const st=document.createElement('style'); st.textContent=`
.ff{margin:0;display:flex;flex-direction:column;gap:8px;min-height:0;align-items:center}
.ff .im{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}
.ff img{max-width:100%;max-height:100%;object-fit:contain;background:#fff;border:1.5px solid #c9c0aa;box-shadow:3px 4px 0 #d8cfba;border-radius:4px;display:block}
.ff figcaption{font-family:"B612 Mono",monospace;font-size:17px;color:#5d6b80;line-height:1.3;text-align:center;max-width:900px}
.ff figcaption b{color:#14233a}
.defs{display:grid;grid-template-columns:1fr 1fr;gap:16px 22px}
.defs .card{padding:16px 22px;display:flex;gap:16px;align-items:flex-start}
.defs .n{font:700 30px "B612 Mono",monospace;color:#2c5fa8;flex:none;line-height:1.2}
.s .defs .card p{font-size:26px;line-height:1.32}
.acsl{display:flex;flex-direction:column;gap:6px}
.acsl .r{display:flex;gap:14px;align-items:baseline;font-size:26px;line-height:1.25;color:#14233a}
.acsl .r.sub{padding-left:84px;font-size:24px;color:#33445e}
.acsl .c{font:700 18px "B612 Mono",monospace;color:#2c5fa8;flex:none;width:118px}
.acsl .r.sub .c{width:118px;color:#66758a}
.s .card.tight{padding:14px 20px}.s .card.tight h3{font-size:34px;margin-bottom:8px}.s .card.tight p{font-size:27px;line-height:1.34}
.s .pts.xs li{font-size:29px}
.s .pts.xxs li{font-size:26px;padding-left:38px}.s .pts.xxs li::before{width:7px;height:14px;left:9px}
.tbl{width:100%;border-collapse:collapse;font-size:27px;line-height:1.3}
.tbl th{text-align:left;color:#2c5fa8;font:700 17px "B612 Mono",monospace;padding:8px 10px;letter-spacing:.04em}
.tbl td{padding:11px 10px;border-top:1.5px solid #c9c0aa;vertical-align:top;color:#33445e}
.tbl td:first-child{font-weight:700;color:#14233a}
`; document.head.appendChild(st); })();
const fig=(src,alt,cap,d=2,st='')=>{ const m=/height:(\d+)px/.exec(st); const ih=m?`style="height:${m[1]-40}px;width:auto"`:''; return `<figure class="ff in d${d}" style="${st}"><div class="im"><img src="img/${src}" alt="${alt}" ${ih}></div><figcaption>${cap}</figcaption></figure>`; };
const AIHp = p => `${AIH}, ${p}`;

/* 1 ---------- TITLE ---------- */
S.push({ id:'title', title:'Learning Process', part:'Title', bare:true,
html:()=>`<div class="fig" style="position:absolute;inset:0"><svg viewBox="0 0 1920 1080">
  <g transform="translate(1050 260)"><path d="M0 560 V0 M0 560 H760" stroke="#14233a" stroke-width="4"/>
   <text x="10" y="-14" font-family="B612 Mono" font-size="22" fill="#33445e" font-weight="700">PERFORMANCE</text><text x="760" y="600" text-anchor="end" font-family="B612 Mono" font-size="22" fill="#33445e" font-weight="700">PRACTICE →</text>
   <path class="ink-draw" d="M0 540 C 60 300, 140 200, 240 170 C 300 160, 360 168, 430 166 C 480 165, 520 120, 600 80 C 660 60, 720 52, 760 50" fill="none" stroke="#2c5fa8" stroke-width="7" stroke-linecap="round"/>
   <g class="in d6"><rect x="300" y="190" width="200" height="56" rx="6" fill="#fff7c4" stroke="#e3cf6a"/><text x="400" y="226" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="28" fill="#2a1d05">plateau: normal</text></g>
  </g></svg></div>
<div style="position:relative;display:flex;flex-direction:column;gap:24px;max-width:900px;margin-top:40px">
 <div class="in"><span class="tab">FAA-S-ACS-25 · AREA I · TASK B</span></div>
 <h1 class="in d1" style="font-family:'Barlow Condensed';font-size:170px;line-height:.88;margin:0;font-weight:800">The <span class="hl">Learning</span> Process</h1>
 <p class="lead in d3">Fundamentals of Instructing. How people learn, how skills grow, why they stall, and how memory keeps or loses what we teach.</p>
</div>`});

/* 2 ---------- LESSON PLAN ---------- */
S.push({ id:'lp1', title:'Lesson Plan: Objective, Elements, Equipment', part:'Lesson plan', fx:'page', src:`FAA-S-ACS-25 (Nov. 2023), Area I, Task B: objective quoted · ${AIH}, Ch. 3`,
html:()=>`<h2 class="t sm in">Lesson plan: the ACS objective for this ground lesson</h2>
<div class="row" style="gap:28px">
 <div class="col grow" style="gap:18px">
  ${card('Objective (FAA-S-ACS-25, FI.I.B)','“To determine the applicant understands the learning process, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.”',1,'pin')}
  <div class="card in d3"><h3 class="b">Equipment</h3>${pts(['This presentation','Whiteboard','AIH FAA-H-8083-9B'],'xs')}</div>
 </div>
 <div class="card in d4" style="flex:.8"><h3 class="b">Elements</h3>${pts(['Definitions, characteristics, learning theory','Perceptions, insight, acquiring knowledge, laws of learning','Domains of learning and scenario-based training','Skill: stages, results, practice, plateaus','Evaluation vs critique, attention, errors','Memory, forgetting, retention, transfer','Risk R1 to R3 · Skills S1 to S3'],'xs')}</div>
</div>`});

S.push({ id:'lp2', title:'Lesson Plan: Actions, Completion Standards, References', part:'Lesson plan', fx:'page', src:'FAA-S-ACS-25 (Nov. 2023), Task B references: FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25',
html:()=>`<h2 class="t sm in">The learner explains each element and applies it to real instruction</h2>
<div class="grid2" style="flex:1;gap:24px">
 <div class="card in d1"><h3 class="b">Instructor actions</h3>${pts(['State the objective and the ACS elements','Teach each element with the AIH’s own examples','Check understanding with open-ended questions','Restate the key points at the end (law of recency)'],'xs')}</div>
 <div class="card in d2"><h3 class="b">Learner actions</h3>${pts(['Take notes, ask questions','Explain each element in their own words','Apply each one to a lesson they will teach','Review the references afterward'],'xs')}</div>
 <div class="card in d3 pin"><h3 class="r">Completion standards</h3><p>Explains every FI.I.B knowledge element, identifies and mitigates R1 to R3, and can apply S1 to S3 to ground and flight instruction.</p></div>
 <div class="card in d4"><h3 class="b">References</h3>${pts(['FAA-S-ACS-25, Flight Instructor ACS (Nov. 2023)','Aviation Instructor’s Handbook FAA-H-8083-9B','Risk Management Handbook FAA-H-8083-2A','PHAK FAA-H-8083-25C (listed by the ACS)'],'xs')}</div>
</div>`});

/* 4-5 ---------- ACS (exact wording) ---------- */
const AK=[['FI.I.B.K1','Definitions of learning.'],['FI.I.B.K2','Learning theory as it applies to ground and flight instruction, including:'],['FI.I.B.K2a','a. Behaviorism',1],['FI.I.B.K2b','b. Cognitive Theory',1],['FI.I.B.K3','Perceptions and insight.'],['FI.I.B.K4','Acquiring knowledge.'],['FI.I.B.K5','Laws of learning.'],['FI.I.B.K6','Domains of learning, including:'],['FI.I.B.K6a','a. Cognitive',1],['FI.I.B.K6b','b. Affective',1],['FI.I.B.K6c','c. Psychomotor',1],['FI.I.B.K7','Characteristics of learning.'],['FI.I.B.K8','Scenario-based training (SBT).'],
 ['FI.I.B.K9','Acquiring skill knowledge, including:'],['FI.I.B.K9a','a. Stages',1],['FI.I.B.K9b','b. Knowledge of results',1],['FI.I.B.K9c','c. How to develop skills',1],['FI.I.B.K9d','d. Learning plateaus',1],['FI.I.B.K10','Types of practice.'],['FI.I.B.K11','Evaluation versus critique.'],['FI.I.B.K12','Distractions, interruptions, fixation, and inattention.'],['FI.I.B.K13','Errors.'],['FI.I.B.K14','Memory, including:'],['FI.I.B.K14a','a. Sensory',1],['FI.I.B.K14b','b. Short-Term Memory (STM) and Long-Term Memory (LTM)',1],['FI.I.B.K14c','c. How usage affects memory',1],['FI.I.B.K14d','d. Forgetting',1],['FI.I.B.K15','Retention of learning.'],['FI.I.B.K16','Transfer of learning.']];
const acsList=a=>`<div class="acsl">${a.map(([c,t,s])=>`<div class="r ${s?'sub':''}"><span class="c">${c}</span><span>${t}</span></div>`).join('')}</div>`;
S.push({ id:'acs', title:'FI.I.B Knowledge Elements (exact ACS wording)', part:'Standard', el:'K1–K16', fx:'page', src:'FAA-S-ACS-25 (Nov. 2023), Area of Operation I, Task B (element text quoted exactly)',
html:()=>`<h2 class="t sm in">Knowledge: “The applicant understands and explains:”</h2>
<div class="row in d1" style="gap:26px">
 <div class="card grow" style="padding:18px 24px">${acsList(AK.slice(0,13))}</div>
 <div class="card grow" style="padding:18px 24px">${acsList(AK.slice(13))}</div>
</div>`});
S.push({ id:'acsrs', title:'FI.I.B Objective, Risk Management and Skills (exact ACS wording)', part:'Standard', el:'R1–R3 · S1–S3', fx:'page', src:'FAA-S-ACS-25 (Nov. 2023), Area of Operation I, Task B (text quoted exactly). References listed: FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25',
html:()=>`<h2 class="t sm in">Risk management and skills: what the evaluator checks besides knowledge</h2>
${quote('<b>Objective:</b> “To determine the applicant understands the learning process, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.”',1)}
<div class="row" style="gap:26px;margin-top:22px">
 <div class="card in d2 grow"><h3 class="r">Risk management</h3><p style="font-size:22px;margin-bottom:10px">“The applicant is able to identify, assess, and mitigate risk associated with:”</p>${acsList([['FI.I.B.R1','Inadequate or incomplete instruction.'],['FI.I.B.R2','Lack of learner motivation.'],['FI.I.B.R3','Recognizing and correcting learner errors.']])}</div>
 <div class="card in d3 grow"><h3 class="g">Skills</h3><p style="font-size:22px;margin-bottom:10px">“The applicant exhibits the skill to:”</p>${acsList([['FI.I.B.S1','Apply educational theories to ground and flight instruction.'],['FI.I.B.S2','Recognize and correct conditions that undermine the learning process.'],['FI.I.B.S3','Plan for and use techniques, including realistic distractions that teach flight students how to manage a workload.']])}</div>
</div>`});

/* ---------- PART 1 ---------- */
S.push(divider('d1',1,'How we learn','Definitions · Characteristics · Learning theory: behaviorism and cognitive theory · Perceptions and insight · Acquiring knowledge · Laws of learning'));

S.push({ id:'def', title:'Definitions of Learning', part:'How we learn', el:'K1', src:AIHp('Ch. 3, p. 3-2 (“What is Learning?”, six definitions quoted)'),
html:()=>`<h2 class="t sm in">The AIH gives six definitions of learning; all tie learning to experience</h2>
<div class="defs in d1">${['A change in the behavior of the learner as a result of experience. The behavior can be physical and overt, or it can be intellectual or attitudinal.','The process by which experience brings about a relatively permanent change in behavior.','The change in behavior that results from experience and practice.','Gaining knowledge or skills, or developing a behavior, through study, instruction, or experience.','The process of acquiring knowledge or skill through study, experience, or teaching. It depends on experience and leads to long-term changes in behavior potential.','A relatively permanent change in cognition, resulting from experience and directly influencing behavior.'].map((t,i)=>`<div class="card"><span class="n">${i+1}</span><p>“${t}”</p></div>`).join('')}</div>
<p class="in d3" style="font-size:24px;color:#33445e;margin:18px 0 0"><b>Behavior potential</b>: “the possible behavior of an individual (not actual behavior) in a given situation in order to achieve a goal.”</p>`});

S.push({ id:'char', title:'Characteristics of Learning', part:'How we learn', el:'K7', src:AIHp('Ch. 3, pp. 3-19 to 3-20 (Characteristics of Learning)'),
html:()=>`<div style="display:flex;align-items:baseline;gap:24px"><h2 class="t sm in">Learning is purposeful, a result of experience, multifaceted and an active process</h2></div>
<div class="grid2" style="flex:1;gap:20px">
 ${card('Purposeful','Each learner has goals and learns from any activity that furthers them. “To be effective, aviation instructors need to find ways to relate new learning to the learner’s goals.”',1,'tight')}
 ${card('A result of experience','“Since learning is an individual process, the instructor cannot do it for the learner.” Pilots learn to fly only if their experiences include flying an aircraft.',2,'tight')}
 ${card('Multifaceted','Verbal, conceptual, perceptual, emotional and problem-solving elements happen at once; learners also pick up attitudes (incidental learning).',3,'tight')}
 ${card('An active process','Learners “do not soak up knowledge like a sponge”; they need to react and respond, outwardly or inwardly.',4,'tight')}
</div>`});

S.push({ id:'theory', title:'Learning Theory: Classical, Operant and Social', part:'How we learn', el:'K2', src:AIHp('Ch. 3, pp. 3-2 to 3-3 (Learning Theory; Pavlov’s metronome; Bandura’s four stages); Figure 3-2'),
html:()=>`<h2 class="t sm in">Learning theory: three primary theories, and two concepts behind modern theory</h2>
${fig('fig3-2-theories.webp','AIH Figure 3-2: three panels defining classical conditioning, operant conditioning and social learning','<b>Figure 3-2.</b> Learning theories of psychology. AIH p. 3-3',1,'flex:none;height:290px')}
<div class="row" style="gap:26px;margin-top:14px">
 <div class="col in d2" style="flex:1;gap:8px"><div class="fig" style="min-height:250px"><canvas id="pv"></canvas></div>
  <div class="ctl"><button class="btn" id="pm">♩ Metronome only</button><button class="btn" id="pp">♩ + food (pair)</button><button class="btn" id="pr">Reset</button></div>
  <div class="read" id="pt" style="font-size:24px"></div></div>
 <div class="col in d3" style="flex:1">${pts(['<b>Classical</b>: Pavlov paired a <b>beating metronome</b> with feeding until the sound alone brought a response','<b>Operant</b>: association between a behavior and its consequences','<b>Social (Bandura)</b>: attention, retention, reproduction, motivation','Modern theories grew out of <b>behaviorism</b> and <b>cognitive theory</b>'],'xxs')}</div>
</div>`,
init(el,k){ const c=$(el,'#pv'), g=c.getContext('2d'), W=c.width=900, H=c.height=300; let pairs=0, met=0, food=0, sal=0;
  const msg=()=>{ $(el,'#pt').innerHTML = pairs<3?`Paired trials: ${pairs}. The metronome alone means nothing yet.`:`Paired trials: ${pairs}. <span class="g">Now the metronome alone brings a response.</span>`; };
  k.on($(el,'#pm'),'click',()=>{ met=1; if(pairs>=3) sal=1; });
  k.on($(el,'#pp'),'click',()=>{ met=1; food=1; sal=1; pairs++; msg(); });
  k.on($(el,'#pr'),'click',()=>{ pairs=0; met=food=sal=0; msg(); }); msg();
  k.raf(t=>{ const T=t/1000; g.clearRect(0,0,W,H); met*=.985; food*=.99; sal*=.985;
    g.save(); g.translate(150,270); g.scale(.62,.62); g.fillStyle='#fffdf7'; g.strokeStyle='#14233a'; g.lineWidth=4; g.beginPath(); g.moveTo(-90,0); g.lineTo(90,0); g.lineTo(40,-250); g.lineTo(-40,-250); g.closePath(); g.fill(); g.stroke();
    const a=met>.05?Math.sin(T*7)*.5*met:0; g.rotate(a); g.strokeStyle='#c63b2f'; g.lineWidth=6; g.beginPath(); g.moveTo(0,-20); g.lineTo(0,-220); g.stroke(); g.fillStyle='#c63b2f'; g.fillRect(-14,-170,28,22); g.restore();
    g.font='700 18px "B612 Mono"'; g.fillStyle='#33445e'; g.textAlign='center'; g.fillText('METRONOME',150,294);
    g.save(); g.translate(610,170); g.scale(.75,.75); g.strokeStyle='#14233a'; g.lineWidth=5; g.fillStyle='#fffdf7';
    g.beginPath(); g.ellipse(0,40,150,70,0,0,7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(-170,-30,70,58,-.2,0,7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(-185,-80,22,44,-.6,0,7); g.fillStyle='#c9bfa8'; g.fill(); g.stroke(); g.fillStyle='#14233a'; g.beginPath(); g.arc(-195,-40,7,0,7); g.fill(); g.beginPath(); g.arc(-238,-24,10,0,7); g.fill();
    [-90,-30,40,100].forEach(x=>{ g.beginPath(); g.moveTo(x,95); g.lineTo(x,150); g.stroke(); }); g.beginPath(); g.moveTo(148,20); g.quadraticCurveTo(200,-30+Math.sin(T*8)*10,190,-60); g.stroke();
    if(sal>.1){ g.fillStyle='#2c5fa8'; for(let i=0;i<3;i++){ const yy=((T*90+i*30)%70); g.globalAlpha=sal*(1-yy/70); g.beginPath(); g.ellipse(-215,10+yy,6,9,0,0,7); g.fill(); } g.globalAlpha=1; }
    g.restore();
    if(food>.1){ g.globalAlpha=food; g.fillStyle='#c97a12'; g.beginPath(); g.ellipse(330,270,50,14,0,0,7); g.fill(); g.font='800 22px "Barlow Condensed"'; g.fillText('FOOD',330,250); g.globalAlpha=1; }
  }); }
});

S.push({ id:'behav', title:'Learning Theory: Behaviorism', part:'How we learn', el:'K2a · S1', src:AIHp('Ch. 3, p. 3-3 (Behaviorism; quotes)'),
html:()=>`<h2 class="t sm in">Behaviorism: observable responses, shaped by reinforcement the instructor provides</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:1.1">${quote('“Behaviorism explains animal and human behavior entirely in terms of observable and measurable responses to stimuli.”',1)}
  ${pts(['Classic behaviorist theory stressed rewards and punishment: the <b>“carrot and stick”</b> approach','Modern behaviorism: behavior <b>positively reinforced</b> by someone other than the learner who shapes what is learned','<b>“In aviation training, the instructor provides the reinforcement.”</b>','Today used more to break unwanted behaviors, such as smoking, than in teaching; its popularity waned because learning is more complex than a response to stimuli'],'xs')}</div>
 <div class="fig in d3" style="flex:.8">${ceSvg('0 0 760 560','Behaviorism: stimulus, response, reinforcement loop',
   nd(380,80,420,110,'Stimulus','a situation or task','key')+ar('M380 140 V215')+nd(380,280,420,110,'Response','observable, measurable')+ar('M380 340 V415','ok')+nd(380,480,420,110,'Reinforcement','the instructor provides it','ok')+
   '<path class="ar ok dash" d="M170 480 C40 480 40 80 165 80"/>'+lb(110,280,'repeated','ok'))}</div>
</div>`});

const COGT=[['Reflective thought (Dewey)','Learning improves to the degree it arises from reflection; reflection “leads the learner from the unclear to the clear.”'],['Assimilation and accommodation (Piaget)','Tension between old ideas meeting new situations and changing the old ideas; humans develop cognitive skills through active interaction with the world.'],['Known to unknown (Bruner)','Learn from the known to the unknown, concrete to abstract; the <b>spiral curriculum</b> revisits basic ideas and builds on them.'],['Bloom’s Taxonomy','Six levels, simplest to most complex: knowledge, comprehension, application, analysis, synthesis, evaluation.'],['Information processing','The brain as a computer: encode, retain, retrieve. Habits go unnoticed, like pressing the rudder in a turn.'],['Constructivism','Learners actively build knowledge from their experiences; a learner-centered environment, with an experienced teacher as guide.']];
S.push({ id:'cog', title:'Learning Theory: Cognitive Theory', part:'How we learn', el:'K2b · S1', src:AIHp('Ch. 3, pp. 3-4 to 3-6 (Cognitive Theory, Information Processing, Constructivism, HOTS)'),
html:()=>`<h2 class="t sm in">Cognitive theory looks at what happens inside the learner’s mind</h2>
${quote('“Cognitive theory focuses on what is going on inside the mind.” Learning is “a change in the way a learner thinks, understands, or feels.”',1)}
<div class="grid3" style="flex:1;gap:16px;margin-top:16px">${COGT.map((c,i)=>card(c[0],c[1],i+2,'tight')).join('')}</div>
<div class="card pin in d8" style="margin-top:14px;padding:12px 20px"><p style="font-size:24px"><b>HOTS</b> (higher order thinking skills): the last three Bloom levels, analysis, synthesis and evaluation; in aviation commonly called aeronautical decision-making (ADM).</p></div>`});

S.push({ id:'perc', title:'Perceptions', part:'How we learn', el:'K3', src:AIHp('Ch. 3, p. 3-7 (Perceptions; Figure 3-5)'),
html:()=>`<h2 class="t sm in">All learning starts with perceptions, and more than one sense learns fastest</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:1">${pts(['Perceptions reach the brain through the five senses: sight, hearing, touch, smell, taste','Learning occurs most rapidly when information comes through <b>more than one sense</b>','Perception also means <b>giving meaning</b> to sensations: an experienced AMT perceives an engine malfunction differently than a beginner','Beginners are overwhelmed by stimuli, so the instructor <b>directs their perceptions</b> to the relevant information'],'xs')}</div>
 ${fig('fig3-5-senses.webp','AIH Figure 3-5 pie chart: sight 75 percent, hearing 13, touch 6, smell 3, taste 3','<b>Figure 3-5.</b> Most learning occurs through sight; sight and hearing together account for about 88 percent of all perception. AIH p. 3-7',2,'flex:1')}
</div>`});

const PF=[
 ['Physical organism','“The physical organism provides individuals with the perceptual apparatus for sensing the world around them.”','Pilots need to see, hear, feel, and respond adequately while they are in the air.'],
 ['Goals and values','“Perceptions depend on one’s values and goals.” Things valued more highly are pursued; those valued less are not sought.','Spectators at a ball game may see the same foul differently depending on their team.'],
 ['Self-concept','“Self-concept is a powerful determinant in learning.” A negative self-concept puts up psychological barriers; a positive one makes the learner more receptive.','Negative experiences that contradict self-concept bring a tendency to reject additional training.'],
 ['Time and opportunity','“It takes time and opportunity to perceive.” Proper sequence and time are necessary.','A learner can stall on the first attempt, but stall recovery cannot really be learned until some experience in normal flight has been acquired.'],
 ['Element of threat','“The element of threat does not promote effective learning.” Fear narrows the perceptual field to the threat.','During initial steep turns Beverly may focus on the altimeter and disregard outside references.']];
S.push({ id:'pfac', title:'Factors That Affect Perception', part:'How we learn', el:'K3 · S2', src:AIHp('Ch. 3, pp. 3-7 to 3-8 (Factors that Affect Perception; quotes and examples)'),
html:()=>`<h2 class="t sm in">Five factors affect perception; threat narrows it</h2>
<div class="row" style="gap:26px">
 <div class="col in d1" style="flex:.55;gap:10px" id="pf">${PF.map((p,i)=>`<button class="btn" data-i="${i}" style="text-align:left;font-size:27px">${p[0]}</button>`).join('')}</div>
 <div class="col" style="flex:1"><div class="card pin in d2" style="flex:1"><h3 id="ph" class="b"></h3><p id="pd" style="font-size:29px;color:#14233a"></p><p class="mono" style="margin-top:22px;font-size:18px;color:#c63b2f">AIH EXAMPLE</p><p id="pe" style="font-size:28px"></p></div></div>
</div>`,
init(el,k){ const sel=i=>{ $(el,'#ph').textContent=PF[i][0]; $(el,'#pd').textContent=PF[i][1]; $(el,'#pe').textContent=PF[i][2]; $$(el,'#pf button').forEach((b,j)=>b.classList.toggle('on',j===i)); };
  $$(el,'#pf button').forEach(b=>k.on(b,'click',()=>sel(+b.dataset.i))); sel(4); }
});

S.push({ id:'insight', title:'Insight', part:'How we learn', el:'K3', src:AIHp('Ch. 3, p. 3-9 (Insight; fixed-pitch propeller example)'),
html:()=>`<h2 class="t sm in">Insight groups perceptions into meaningful wholes</h2>
${quote('“Insight involves the grouping of perceptions into meaningful wholes. Creating insight is one of the instructor’s major responsibilities.”',1)}
<div class="row" style="gap:30px;margin-top:18px">
 <div class="fig in d2" style="flex:1">${ceSvg('0 0 900 470','Engine speed, power setting, airspeed and attitude are all related: insight',
   nd(170,70,300,90,'Throttle','power setting','key')+nd(170,190,300,90,'Pitch attitude','','key')+nd(170,310,300,90,'Airspeed','','key')+nd(170,430,300,80,'Engine rpm','fixed-pitch prop','key')+
   ar('M325 70 C470 70 480 230 585 245','key')+ar('M325 190 C440 190 480 245 585 250','key')+ar('M325 310 C440 310 480 260 585 258','key')+ar('M325 430 C470 430 480 275 585 265','key')+nd(740,255,300,150,'INSIGHT','all related','ok'))}</div>
 <div class="col" style="flex:.9">${pts(['RPM rises when the throttle opens, but also changes with pitch attitude at the same power','“Engine speed, power setting, airspeed, and aircraft attitude are all related”','Insight occurs eventually anyway; instruction <b>speeds it</b> by teaching relationships as they occur','Foster it: point out relationships, keep a secure, nonthreatening environment, build a favorable self-concept'],'xxs')}</div>
</div>`});

S.push({ id:'acq', title:'Acquiring Knowledge', part:'How we learn', el:'K4', src:AIHp('Ch. 3, pp. 3-9 to 3-11 (Acquiring Knowledge, Concept Learning, schemas); Figure 3-6'),
html:()=>`<h2 class="t sm in">Knowledge grows from memorization to understanding to application</h2>
<div class="row" style="gap:30px">
 ${fig('fig3-6-knowledge.webp','AIH Figure 3-6: Beverly memorizes facts, organizes them into understanding, then uses them to solve problems','<b>Figure 3-6.</b> Memorization, understanding, application. AIH p. 3-10',1,'flex:.62')}
 <div class="col" style="flex:1;gap:12px">
  ${card('Memorization','Facts and steps, e.g. what the altimeter knob does. Gets the learner started quickly, but fails on questions the facts don’t cover.',2,'tight')}
  ${card('Understanding','Organizing facts into a “mental model”: the mixture control keeps fuel and air in balance as air density changes with altitude.',3,'tight')}
  ${card('Concept learning and schemas','Grouping things by shared attributes into categories; schemas let an experienced pilot expect the five key items of a clearance.',4,'tight')}
 </div>
</div>`});

const LAW=[['Readiness','Basic needs met, a reason to learn.'],['Exercise','Practice strengthens; disuse weakens.'],['Effect','Satisfying outcomes tend to be repeated.'],['Primacy','What is learned first sticks hardest.'],['Intensity','Real, exciting experience teaches more.'],['Recency','Most recently learned is best remembered.']];
S.push({ id:'laws', title:'Laws of Learning', part:'How we learn', el:'K5', src:AIHp('Ch. 3, p. 3-11 (Thorndike’s three laws; three added later)'),
html:()=>`<h2 class="t sm in">Six laws of learning: three from Thorndike, three added later</h2>
<div class="grid3" style="flex:1;gap:20px">${LAW.map((l,i)=>`<div class="card in d${i+1}" style="border-top:8px solid ${i<3?'#2c5fa8':'#c97a12'}"><h3 class="${i<3?'b':'a'}" style="font-size:40px">${l[0]}</h3><p style="font-size:29px;color:#14233a">${l[1]}</p><p class="mono" style="margin-top:12px;font-size:17px;color:#66758a">${i<3?'THORNDIKE':'ADDED LATER'}</p></div>`).join('')}</div>`});

S.push(lawS('lawready','Readiness','Readiness: a learner’s basic needs come first, then a clear reason to learn',
 '“The instructor can do little to motivate the learner if these needs have not been met.” <span class="dim">(AIH p. 3-11)</span>',
 ['Basic needs','and a clear reason'],
 {lab:'met, reason seen',mid:['Ready to learn'],end:['Learns readily']},
 {lab:'not met',mid:['Not ready'],end:['Little the instructor','can do']},
 'Beginners often ignore advice to use trim; once they must divert attention from the controls, they see why it matters. Keep readiness up: clear objectives, topics in logical order, and use “teachable moments.”',
 `${AIH}, Ch. 3, pp. 3-11 to 3-12 (readiness; trim example; teachable moment)`));
S.push(lawS('lawexercise','Exercise','Exercise: practice strengthens the connection, and disuse weakens it',
 '“Connections are strengthened with practice and weakened when practice is discontinued.” <span class="dim">(AIH p. 3-13)</span>',
 ['Practice',''],
 {lab:'continues',mid:['Connection strengthens'],end:['Understood and','remembered']},
 {lab:'stops',mid:['Connection weakens'],end:['“Use it or lose it”']},
 'Exercise is most meaningful and effective when a skill is learned within the context of a real-world application.',
 `${AIH}, Ch. 3, p. 3-13 (law of exercise)`));
S.push(lawS('laweffect','Effect','Effect: a satisfying outcome makes the behavior more likely to be repeated',
 '“Behaviors that lead to satisfying outcomes are likely to be repeated whereas behaviors that lead to undesired outcomes are less likely to recur.” <span class="dim">(AIH p. 3-12)</span>',
 ['Outcome of the','experience'],
 {lab:'satisfying',mid:['Success, motivation'],end:['Behavior repeated']},
 {lab:'undesired',mid:['Frustration'],end:['Forgetfulness or','avoidance']},
 'The AIH’s case: landings taught on a learner’s first flight leave her feeling inferior and frustrated. In the debrief, make positive comments on progress before areas that need improving.',
 `${AIH}, Ch. 3, pp. 3-12 to 3-13 (law of effect; first-flight landing and debrief examples)`));
S.push(lawS('lawprimacy','Primacy','Primacy: what is learned first is the hardest to change, so teach it right the first time',
 'What is learned first “often creates a strong, almost unshakable impression.” <span class="dim">(AIH p. 3-13)</span>',
 ['First exposure',''],
 {lab:'taught right',mid:['Correct foundation'],end:['Later learning builds','on it']},
 {lab:'taught wrong',mid:['Strong, wrong impression'],end:['Confusing, slow','to relearn']},
 'The AIH compares it to a concrete foundation: undoing an error is much harder than doing it right the first time. The first experience should be positive, functional, and lay the correct foundation.',
 `${AIH}, Ch. 3, p. 3-13 (law of primacy)`));
S.push(lawS('lawintensity','Intensity','Intensity: a real or realistic experience teaches more than a routine one',
 '“Immediate, exciting, or dramatic learning connected to a real situation teaches a learner more than a routine or boring experience.” <span class="dim">(AIH p. 3-13)</span>',
 ['How the learner meets it',''],
 {lab:'real or realistic',mid:['Vivid impression'],end:['Least likely','to forget']},
 {lab:'routine, boring',mid:['Weak impression'],end:['Learns less']},
 'Realistic scenarios have been shown to be effective in developing proficiency in flight maneuvers, tasks, and single-pilot resource management (SRM) skills.',
 `${AIH}, Ch. 3, p. 3-13 (law of intensity)`));
S.push(lawS('lawrecency','Recency','Recency: what was learned last is remembered best, so finish with the key points',
 '“Things most recently learned are best remembered.” <span class="dim">(AIH p. 3-13)</span>',
 ['When it was last learned',''],
 {lab:'recently',mid:['Easy to recall'],end:['Remembered']},
 {lab:'long ago',mid:['Harder to recall'],end:['May be impossible','to remember']},
 'Plan a summary for every ground lesson and postflight critique: repeat, restate, or reemphasize the important points at the end. In SBT, keep the training close in time to the real scenario.',
 `${AIH}, Ch. 3, p. 3-13 (law of recency)`));

S.push({ id:'lawuse', title:'The Laws of Learning in One Lesson', part:'How we learn', el:'K5 · S1', src:AIHp('Ch. 3, pp. 3-11 to 3-13 (each instructor action is from the law’s own paragraph)'),
html:()=>`<h2 class="t sm in">Applying the six laws to one lesson, from the brief to the debrief</h2>
<div class="fig in d1" style="flex:1"><svg viewBox="0 0 1680 600">
 <path class="ink-draw" d="M40 300 H1640" stroke="#14233a" stroke-width="5"/>
 ${[['Readiness','Brief: state the objectives',90,'#2c5fa8'],['Primacy','Teach it correctly the first time',360,'#c63b2f'],['Exercise','Practice in a real-world context',630,'#2f8a57'],['Intensity','A realistic scenario',900,'#c97a12'],['Effect','Praise progress first, then improvements',1170,'#6a4fb3'],['Recency','Summary: restate the key points',1440,'#14233a']].map(([n,d,x,c],i)=>`<g class="in d${i+2}"><circle cx="${x+70}" cy="300" r="22" fill="${c}"/><rect x="${x-30}" y="${i%2?340:90}" width="210" height="160" rx="8" fill="#fffdf7" stroke="${c}" stroke-width="3"/><text x="${x+75}" y="${(i%2?340:90)+50}" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="34" fill="${c}">${n}</text><foreignObject x="${x-20}" y="${(i%2?340:90)+62}" width="190" height="94"><div style="font:600 22px/1.2 Barlow;color:#33445e;text-align:center">${d}</div></foreignObject><path d="M${x+70} ${i%2?322:250}V${i%2?340:278}" stroke="${c}" stroke-width="3"/></g>`).join('')}
 <text x="40" y="570" font-family="B612 Mono" font-size="20" fill="#66758a">PREFLIGHT BRIEF → FLIGHT → DEBRIEF</text>
</svg></div>`});

/* ---------- PART 2 ---------- */
S.push(divider('d2',2,'What we learn','Domains of learning: cognitive, affective, psychomotor · Scenario-based training'));

S.push({ id:'domains', title:'Domains of Learning', part:'What we learn', el:'K6', src:AIHp('Ch. 3, pp. 3-13 to 3-14 (Domains of Learning); Figure 3-8'),
html:()=>`<h2 class="t sm in">Bloom’s three domains: cognitive (thinking), affective (feeling), psychomotor (doing)</h2>
${fig('fig3-8-domains.webp','AIH Figure 3-8: overview of the cognitive, affective and psychomotor domains with their levels','<b>Figure 3-8.</b> An overview of the three learning domains. AIH p. 3-14',1,'flex:none;height:440px')}
<div class="grid3" style="gap:20px;margin-top:18px">
 ${card('Cognitive · knowledge','Facts and concepts; Bloom’s six levels, plus the four practical levels used in aviation.',2,'tight','b')}
 ${card('Affective · attitude','Feelings, values, motivation; five levels, from awareness to integration.',3,'tight','r')}
 ${card('Psychomotor · skills','Physical movement and coordination; practical levels observation, imitation, practice, habit.',4,'tight','g')}
</div>`});

const COG=[['Rote','“The ability to repeat something which one has been taught, without understanding or being able to apply what has been learned.”','Beverly verbally repeats the five steps for entering a level left turn.'],['Understanding','To comprehend or grasp the nature or meaning of something.','With instruction on the controls and experience in straight-and-level flight, she gains insight into how to make a turn.'],['Application','The act of putting to use what has been learned and understood.','Turns demonstrated and practiced until consistent. The instructor is too often willing to stop here: piecemeal instruction.'],['Correlation','Associating an element with other blocks of learning. “Should be the objective of aviation instruction.”','She correlates turn entries with her performance in traffic patterns.']];
S.push({ id:'dom', title:'Cognitive Domain: Levels of Learning', part:'What we learn', el:'K6a', src:AIHp('Ch. 3, pp. 3-14 to 3-16 (Cognitive Domain; turn-entry example); Figure 3-10'),
html:()=>`<h2 class="t sm in">Cognitive domain: aim for correlation, not just application</h2>
<div class="row" style="gap:26px">
 ${fig('fig3-10-levels.webp','AIH Figure 3-10: rote, understanding, application and correlation stacked as progressive levels','<b>Figure 3-10.</b> Learning is progressive. AIH p. 3-15',1,'flex:.9')}
 <div class="col" style="flex:1;gap:10px">
  <div class="ctl in d2" id="cg">${COG.map((c,i)=>`<button class="btn" data-i="${i}">${c[0]}</button>`).join('')}</div>
  <div class="card pin in d3" style="flex:1"><h3 id="ch" class="b"></h3><p id="cd" style="font-size:27px;color:#14233a"></p><p class="mono" style="margin-top:16px;font-size:17px;color:#c63b2f">AIH EXAMPLE · ENTERING A TURN</p><p id="ce" style="font-size:26px"></p></div>
  <p class="in d4" style="font-size:22px;color:#33445e;margin:0">Bloom’s higher levels, analysis, synthesis and evaluation (HOTS), “can be acquired through SBT training.”</p>
 </div>
</div>`,
init(el,k){ const sel=i=>{ $(el,'#ch').textContent=COG[i][0]; $(el,'#cd').textContent=COG[i][1]; $(el,'#ce').textContent=COG[i][2]; $$(el,'#cg button').forEach((b,j)=>b.classList.toggle('on',j===i)); };
  $$(el,'#cg button').forEach(b=>k.on(b,'click',()=>sel(+b.dataset.i))); sel(3); }
});

S.push({ id:'aff', title:'Affective Domain', part:'What we learn', el:'K6b', src:AIHp('Ch. 3, p. 3-16 (Affective Domain); Figure 3-11'),
html:()=>`<h2 class="t sm in">Affective domain: attitudes grow from awareness to integration</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:1">${pts(['Addresses “a learner’s emotions toward the educational experience”: feelings, values, enthusiasms, motivations, attitudes','<b>Awareness</b>: open to learning, willing to listen','<b>Response</b>: participates actively','<b>Value</b>: decides the value of the training','<b>Organizing</b>: organizes it into a personal belief system','<b>Integration</b>: finally internalizes it','Harder to measure; e.g. a positive attitude toward safety and risk mitigation'],'xxs')}
 <p class="in d6" style="font-size:21px;color:#66758a;margin:0">Figure 3-11 labels the same five levels receiving, responding, valuing, organization, characterization.</p></div>
 ${fig('fig3-11-affective.webp','AIH Figure 3-11: affective domain levels from receiving to characterization','<b>Figure 3-11.</b> The affective domain. AIH p. 3-16',2,'flex:.85')}
</div>`});

S.push({ id:'psy', title:'Psychomotor Domain', part:'What we learn', el:'K6c', src:AIHp('Ch. 3, p. 3-17 (Psychomotor Domain); Figure 3-12'),
html:()=>`<h2 class="t sm in">Psychomotor domain: observation, imitation, practice, habit</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:1.2">${pts(['Skill based; measured in speed, precision, distance and techniques; developed by repetitive practice','<b>Observation</b>: watches a more experienced person perform the skill','<b>Imitation</b>: copies it under the instructor’s watchful eye','<b>Practice</b>: tries it over and over, e.g. touch-and-go landings after a successful solo','<b>Habit</b>: performs the skill in <b>twice the time</b> it takes the instructor or an expert'],'xs')}</div>
 ${fig('fig3-12-psychomotor.webp','AIH Figure 3-12: seven educational objective levels of the psychomotor domain','<b>Figure 3-12.</b> Seven educational objective levels. AIH p. 3-17',2,'flex:.7')}
</div>`});

S.push({ id:'sbt', title:'Scenario-Based Training', part:'What we learn', el:'K8 · S1', src:AIHp('Ch. 3, pp. 3-6 to 3-7, 3-31 (Scenario-Based Training)'),
html:()=>`<h2 class="t sm in">Scenario-based training puts the objective inside a real-world flight</h2>
${quote('SBT is “a training system that uses a structured script of ‘real-world’ scenarios to address flight-training objectives in an operational environment.”',1)}
<div class="row" style="gap:26px;margin-top:18px">
 <div class="card in d2" style="flex:1"><h3 class="b">A good scenario</h3>${pts(['Has a clear set of objectives','Is tailored to the needs of the learner','Capitalizes on the nuances of the local environment','Is planned and led by the learner (except the first flight or two)'],'xs')}</div>
 <div class="card in d3" style="flex:1"><h3 class="g">Best use: the learner…</h3>${pts(['Formulates possible solutions','Evaluates them','Decides on a solution','Judges that decision','Reflects on the mental process'],'xs')}</div>
</div>`});

S.push({ id:'sbt2', title:'The AIH Low-Fuel Scenario Progression', part:'What we learn', el:'K8 · S1', src:AIHp('Ch. 3, p. 3-31 (Bill and Beverly low-fuel scenarios)'),
html:()=>`<h2 class="t sm in">The AIH’s example: one problem, a series of scenarios, each teaching what she needs next</h2>
<div class="in d1">${wxT([
 ['Classroom','Objective: recall appropriate actions for a low-fuel emergency; repeated next lesson until consistent','Recall'],
 ['Home airport, in flight','Recall and carry out the steps; she forgets a few amid the excitement','Perform'],
 ['A different airport','Same scenario on the next flight; she performs admirably','Repeat'],
 ['Cross-country to a remote area','Emergency in concert with other duties: one hard-to-spot airport nearby','Integrate'],
 ['Home, eight airports in view','A different spin to generalize: she chooses one','Generalize']],
 'AIH FAA-H-8083-9B, Ch. 3, p. 3-31. “There is no list of ‘canned’ scenarios that can be used for all learners.”')}</div>`});

/* ---------- PART 3 ---------- */
S.push(divider('d3',3,'Building skill','Skill knowledge and its stages · Knowledge of results · Developing skills · Plateaus · Types of practice · Evaluation vs critique · Attention · Errors'));

S.push({ id:'stages', title:'Acquiring Skill Knowledge: Stages', part:'Building skill', el:'K9 · K9a', src:AIHp('Ch. 3, pp. 3-23 to 3-24 (Acquiring Skill Knowledge; Stages of Skill Acquisition; steep-turn examples)'),
html:()=>`<h2 class="t sm in">Skill knowledge shows in the doing, and grows through three stages</h2>
<p class="lead in d1" style="font-size:25px;max-width:1650px">Skill knowledge is “reflected in motor or manual skills and in cognitive or mental skills.” Unlike declarative knowledge, the learner usually cannot articulate it; evidence comes from observing performance.</p>
<div class="row" style="gap:22px;margin-top:16px">
 ${[['Cognitive','Memorizes the steps; often fixates on one aspect; the skill takes all attention, and distractions make performance deteriorate or stop. <b>Steep turn:</b> fixates on the attitude indicator, bank exceeds tolerances.',95,'#c63b2f'],['Associative','Associates steps with outcomes, assesses progress and adjusts; still needs deliberate attention but handles distractions better. <b>Steep turn:</b> catches a descent of almost 100 ft, corrects, ends the turn 80 ft high.',55,'#c97a12'],['Automatic response','Rapid and smooth, with much less deliberate attention; may carry on a conversation. <b>Steep turn:</b> answers unrelated questions and rolls out on altitude: “I have developed a feel for it.”',15,'#2f8a57']].map(([h,p,att,c],i)=>`<div class="card in d${i+2}" style="flex:1;display:flex;flex-direction:column;gap:12px;border-top:8px solid ${c};padding:16px 22px"><h3 style="color:${c};font-size:34px;margin:0">${i+1}. ${h}</h3><p style="font-size:27px">${p}</p><div style="margin-top:auto"><div class="mono" style="font-size:16px;color:#66758a">ATTENTION NEEDED (illustrative)</div><div style="height:22px;background:#e9e2d2;border-radius:4px;overflow:hidden"><div class="bar" data-w="${att}" style="height:100%;width:0;background:${c};transition:width 1.4s ${.3+i*.3}s"></div></div></div></div>`).join('')}
</div>`,
init(el,k){ k.after(60,()=>$$(el,'.bar').forEach(b=>b.style.width=b.dataset.w+'%')); }
});

S.push({ id:'kor', title:'Knowledge of Results and How to Develop Skills', part:'Building skill', el:'K9b · K9c', src:`${AIH}, Ch. 3, p. 3-25 (Knowledge of Results; How to Develop Skills; power law of practice). Curve is an illustration of a power law, not an FAA figure.`,
html:()=>`<h2 class="t sm in">Tell learners how they did right away, and skills develop through repeated practice</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:.95">${pts(['<b>Knowledge of results</b>: learners should be told “as soon after the performance as possible, and should not be allowed to practice mistakes”','Knowing when they are right matters as much as when they are wrong; repeat a demonstration and show the standard','<b>Developing skills</b>: progress depends on repeated practice; first trials are slow, each gives clues for the next','<b>Power law of practice</b>: speed improves as a power of the number of trials; fast early, gradual later'],'xxs')}</div>
 <div class="col in d2" style="flex:1;gap:10px"><div class="fig" style="min-height:430px"><canvas id="kc"></canvas></div>
  <div><div class="mono dim" style="font-size:19px">REPETITIONS</div><input type="range" id="ks" min="1" max="60" value="5" aria-label="Number of repetitions"></div><div class="read" id="kt" style="font-size:28px"></div></div>
</div>`,
init(el,k){ const c=$(el,'#kc'), g=c.getContext('2d'), W=c.width=900, H=c.height=450, s=$(el,'#ks'); const f=n=>100*Math.pow(n,-.45);
  const draw=()=>{ const n=+s.value; g.clearRect(0,0,W,H); const x0=70,y0=400,w=800,h=360;
    g.strokeStyle='#14233a'; g.lineWidth=3; g.beginPath(); g.moveTo(x0,y0-h); g.lineTo(x0,y0); g.lineTo(x0+w,y0); g.stroke();
    g.fillStyle='#33445e'; g.font='700 18px "B612 Mono"'; g.fillText('TIME PER TRIAL',x0+8,y0-h+4); g.textAlign='right'; g.fillText('REPETITIONS →',x0+w,y0+34); g.textAlign='left';
    g.strokeStyle='#2c5fa8'; g.lineWidth=5; g.beginPath(); for(let i=1;i<=60;i++){ const X=x0+(i-1)/59*w, Y=y0-f(i)/100*h; i===1?g.moveTo(X,Y):g.lineTo(X,Y);} g.stroke();
    const X=x0+(n-1)/59*w, Y=y0-f(n)/100*h; g.fillStyle='#c63b2f'; g.beginPath(); g.arc(X,Y,13,0,7); g.fill();
    $(el,'#kt').innerHTML= n<12?`Trial ${n}: big gains each trial.`:`Trial ${n}: <span class="a">smaller gains, but practice still improves performance.</span>`; };
  k.on(s,'input',draw); draw(); }
});

S.push({ id:'plat', title:'Learning Plateaus', part:'Building skill', el:'K9d · R2', src:AIHp('Ch. 3, pp. 3-25 to 3-26 (Learning Plateaus); Figure 3-17'),
html:()=>`<h2 class="t sm in">A plateau is normal and temporary; prepare the learner before it arrives</h2>
<div class="row" style="gap:30px">
 <div class="col" style="flex:1">${pts(['Once the curve levels off, it may stay level for a significant period; further improvement may even seem unlikely','It may mean capability limits, consolidation, waning interest, or the need for a better method','Lack of visible progress “does not necessarily mean that learning has ceased”; normal after rapid early gains in motor skills','<b>Instructor:</b> explain it is normal and temporary; move to a different part of the curriculum; give the task a break; avoid over-practice; better explain the lesson and its purpose'],'xxs')}</div>
 ${fig('fig3-17-plateau.webp','AIH Figure 3-17: percentage of correct performances rises, levels off at a plateau, then rises again','<b>Figure 3-17.</b> Learners will probably experience a learning plateau. AIH p. 3-25',2,'flex:.75')}
</div>`});

const PR={deliberate:{n:'Deliberate',d:'Aimed at a particular goal: the learner practices specific areas for improvement and gets specific feedback on the gap between performance and goal. Avoid distractions; keep feedback brief and explicit. Pilot examples: landings, stalls, steep turns, procedure flows.',seq:'SSSS'},blocked:{n:'Blocked',d:'The same drill until the movement becomes automatic. Better short-term performance, but poorer long-term learning; it “tends to fool not only the learner but the instructor.”',seq:'SSSSLLLLTTTT'},random:{n:'Random',d:'Skills mixed throughout the session. Better retention: blocked practice scores well during practice, “but on a test given the next day, random practice does better.” Well-written SBT encourages random practice.',seq:'SLTLSTTSLSLT'}};
S.push({ id:'prac', title:'Types of Practice', part:'Building skill', el:'K10', src:AIHp('Ch. 3, pp. 3-26 to 3-28 (Types of Practice)'),
html:()=>`<h2 class="t sm in">Three types of practice: deliberate, blocked and random</h2>
<div class="ctl in d1" id="pb">${Object.keys(PR).map(k2=>`<button class="btn" data-k="${k2}">${PR[k2].n}</button>`).join('')}</div>
<div class="row" style="gap:30px;margin-top:20px">
 <div class="col" style="flex:1"><div class="card pin in d2" style="flex:1"><h3 id="ph" class="b"></h3><p id="pd" style="font-size:28px;color:#14233a"></p></div>
  <p class="in d3" style="font-size:22px;color:#33445e;margin:0">Too much practice for a beginner is unproductive or harmful: errors increase, motivation declines. Practicing the same skill in different contexts (airplane, classroom model, video) adds perceptions and insight.</p></div>
 <div class="col in d3" style="flex:.9;gap:10px"><div class="mono dim" style="font-size:19px">ONE SESSION (illustration) · S steep turns · L landings · T stalls</div><div id="pq" style="display:flex;flex-wrap:wrap;gap:10px"></div></div>
</div>`,
init(el,k){ const col={S:'#2c5fa8',L:'#c97a12',T:'#c63b2f'}; const sel=key=>{ const p=PR[key]; $(el,'#ph').textContent=p.n; $(el,'#pd').textContent=p.d; $$(el,'#pb button').forEach(b=>b.classList.toggle('on',b.dataset.k===key));
   const q=$(el,'#pq'); q.innerHTML=''; [...p.seq].forEach((ch,i)=>k.after(i*120,()=>{ const s=document.createElement('div'); s.textContent=ch; s.style.cssText=`width:86px;height:86px;display:grid;place-items:center;font:800 44px "Barlow Condensed";color:#fff;background:${col[ch]};border-radius:6px;box-shadow:3px 4px 0 #0002`; s.className='in'; q.appendChild(s); })); };
  $$(el,'#pb button').forEach(b=>k.on(b,'click',()=>sel(b.dataset.k))); sel('random'); }
});

S.push({ id:'evcrit', title:'Evaluation Versus Critique', part:'Building skill', el:'K11 · S2', src:AIHp('Ch. 3, p. 3-28 (Evaluation Versus Critique; Overlearning of Knowledge)'),
html:()=>`<h2 class="t sm in">Early on, practical suggestions are worth more than a grade</h2>
${quote('“In the initial stages of skill acquisition, practical suggestions are more valuable to the learner than a grade.”',1)}
<div class="row" style="gap:26px;margin-top:20px">
 <div class="card in d2 grow"><h3 class="b">Evaluation</h3>${pts(['Early evaluation is usually <b>teacher oriented</b>','Checks teaching effectiveness and can predict learner outcomes','Locates special problem areas; identifies strengths and weaknesses, a prerequisite for constructive criticism'],'xxs')}</div>
 <div class="card in d3 grow"><h3 class="r">Critique</h3>${pts(['The instructor monitors practice and gives feedback so the skill is practiced correctly','Constructive criticism helps eliminate errors; compliments on what went right keep it positive','Letting the learner critique their own performance enhances learner-centered training'],'xxs')}</div>
</div>
<p class="in d4" style="font-size:23px;color:#33445e;margin:16px 0 0">Deviations from the intended method can develop at <b>any</b> stage of skill acquisition, so keep watching.</p>`});

const DFI=[['Distraction','An unexpected event that momentarily diverts attention; the learner decides whether it needs action, then returns or acts on it.','#2c5fa8'],['Interruption','An unexpected event for which the learner voluntarily suspends one task to complete another. A significant source of errors: resuming a checklist at a later step.','#c97a12'],['Fixation','Absorbed in one task to the exclusion of others, e.g. beginning instrument pilots fixating on one instrument. Often a sign the task lacks practice in isolation.','#c63b2f'],['Inattention','Failing to attend to an important task; “sometimes a natural by-product of fixation,” or from boredom, e.g. passively monitoring a GPS or autopilot.','#6a4fb3']];
S.push({ id:'dfi', title:'Distractions, Interruptions, Fixation, and Inattention', part:'Building skill', el:'K12', src:AIHp('Ch. 3, pp. 3-29 to 3-31 (Priorities of Task Management through How to Identify Fixation or Inattention Problems)'),
html:()=>`<h2 class="t sm in">Attention is limited: one focus at a time, so manage it</h2>
<div class="grid2" style="flex:1;gap:16px">${DFI.map((d,i)=>`<div class="card in d${i+1} tight" style="border-left:10px solid ${d[2]}"><h3 style="color:${d[2]}">${d[0]}</h3><p style="color:#14233a">${d[1]}</p></div>`).join('')}</div>
<div class="card pin in d6" style="margin-top:14px;padding:12px 20px"><p style="font-size:23px"><b>Spot it:</b> glance at the learner’s eyes. Long looks at one instrument suggest fixation; never looking at engine instruments suggests inattention. Looking is not the same as seeing.</p></div>`});

const ERR=[['Assigned runway 12 after many days on 30, turns to enter the runway 30 pattern out of habit','Slip','A routine procedure done in a slightly different way (AIH p. 3-33).'],['Simply neglects to do something','Slip','One of the most common forms of slips.'],['Uses a manual similar to the one really needed','Slip','Confusing two things that are similar.'],['An overly simplistic understanding of weather leads into an unexpected situation','Mistake','A gap or misconception in understanding: an error of thought.'],['Ignores a traffic alert, assuming the usual nuisance alert from an aircraft on the ground','Mistake','An expert categorized the case incorrectly (AIH p. 3-33).']];
S.push({ id:'err', title:'Errors: Slips and Mistakes', part:'Building skill', el:'K13 · R3', src:AIHp('Ch. 3, p. 3-33 (Kinds of Errors; definitions quoted; all five examples are the AIH’s)'),
html:()=>`<h2 class="t sm in">Two kinds of errors: a slip is an error of action, a mistake an error of thought</h2>
<div class="grid2 in d1" style="gap:20px;margin-bottom:14px">${quote('Slip: “A slip occurs when a person plans to do one thing, but then inadvertently does something else.”',1)}${quote('Mistake: “A mistake occurs when a person plans to do the wrong thing and is successful.”',2)}</div>
<div class="col in d3" id="es" style="gap:8px">${ERR.map((e,i)=>`<div class="card" style="display:flex;align-items:center;gap:14px;padding:9px 16px"><span style="flex:1;font-size:23px;font-weight:600">${e[0]}</span><span class="btn ${e[1]==='Slip'?'on':''}" style="${e[1]==='Slip'?'':'background:#c97a12;color:#fff;border-color:#c97a12;'}cursor:default;min-height:48px;width:140px;display:inline-flex;align-items:center;justify-content:center;box-shadow:none">${e[1]}</span><span class="fb" style="width:460px;font-size:20px;color:#33445e">${esc(e[2])}</span></div>`).join('')}</div>`
});

S.push({ id:'reduce', title:'Reducing Errors, Error Recovery and Learning from Error', part:'Building skill', el:'K13 · R3 · S2', src:AIHp('Ch. 3, pp. 3-33 to 3-35 (Reducing Error, Error Recovery, Learning from Error)'),
html:()=>`<h2 class="t sm in">Errors can’t be eliminated, but they can be reduced, recovered from and learned from</h2>
<div class="grid3" style="gap:14px">
 ${card('Learning and practicing','“The first line of defense against errors.”',1,'tight')}
 ${card('Taking time','Work deliberately at a comfortable pace; hurrying is not the same as skill.',2,'tight')}
 ${card('Checking for errors','Look actively for evidence of them.',3,'tight')}
 ${card('Using reminders','Checklists, heading bugs, notepads.',4,'tight')}
 ${card('Developing routines','Standardized procedures for routine tasks.',5,'tight')}
 ${card('Raising awareness','Changes in routine, time pressure, fatigue, lack of recent practice.',6,'tight')}
</div>
<div class="row" style="gap:16px;margin-top:14px;flex:none">
 ${card('Error recovery','Practice recovering from common or serious errors, as every learner practices a lost procedure.',7,'tight grow','g')}
 ${card('Learning from error','Don’t let them practice the wrong thing; ask why it happened and what to do differently. Beware “explaining away” errors: hindsight is 20/20.',8,'tight grow','r')}
</div>`});

/* ---------- PART 4 ---------- */
S.push(divider('d4',4,'Memory','Sensory memory · Short-term and long-term memory · How usage affects memory · Forgetting · Retention · Transfer'));

S.push({ id:'mem', title:'Memory: Sensory, Short-Term and Long-Term', part:'Memory', el:'K14 · K14a · K14b', src:AIHp('Ch. 3, pp. 3-35 to 3-37 (Memory, Sensory Memory, STM, LTM); Figure 3-22'),
html:()=>`<h2 class="t sm in">Memory encodes, stores and retrieves through three components</h2>
${fig('fig3-22-memory.webp','AIH Figure 3-22: sensory register, working or short-term memory, long-term memory','<b>Figure 3-22.</b> Memory systems. AIH p. 3-35',1,'flex:none;height:390px')}
<div class="grid3 in d2" style="gap:16px;margin-top:14px">
 ${card('Sensory memory','Receives stimuli and keeps what the individual judges important, within seconds (precoding: a fire alarm gets through no matter what).',2,'tight','b')}
 ${card('Short-term memory (STM)','Roughly <b>30 seconds</b>, about <b>seven</b> chunks; coding takes 5–10 seconds and is easily lost if interrupted. Kept by rehearsal and coding.',3,'tight','a')}
 ${card('Long-term memory (LTM)','Relatively permanent, unlimited. What reaches it has significance attached (your first solo) or is rehearsed; stored in schemas.',4,'tight','g')}
</div>`});

S.push({ id:'usage', title:'How Usage Affects Memory', part:'Memory', el:'K14c', src:AIHp('Ch. 3, p. 3-37 (How Usage Affects Memory: frequency and recency of use)'),
html:()=>`<h2 class="t sm in">Retrieval depends on how often and how recently knowledge has been used</h2>
<div class="grid3" style="flex:1;gap:20px">
 <div class="card in d1" style="border-top:8px solid #2f8a57"><h3 class="g">Frequency and recency</h3><p>Much used in the past and still used now: retrieved easily and quickly. “The ideal situation.”</p></div>
 <div class="card in d2" style="border-top:8px solid #c97a12"><h3 class="a">Frequency only</h3><p>Used much in the past, not recently: vulnerable to being forgotten, retrieved slowly or not at all. Add recent rehearsal or practice.</p></div>
 <div class="card in d3" style="border-top:8px solid #c63b2f"><h3 class="r">Recency only</h3><p>Recently acquired: particularly vulnerable, like “throw away” knowledge such as an hourly weather broadcast. Needs regular rehearsal to build frequency.</p></div>
</div>
<p class="in d4" style="font-size:23px;color:#33445e;margin:18px 0 0">The AIH also reports that shorter, regularly spaced study sessions far exceed the results of “cramming” (p. 3-41).</p>`});

S.push({ id:'forget', title:'Forgetting', part:'Memory', el:'K14d', src:AIHp('Ch. 3, pp. 3-37 to 3-38 (Forgetting: retrieval failure, fading, interference, repression or suppression)'),
html:()=>`<h2 class="t sm in">Forgetting is usually a failure to retrieve, not a loss</h2>
<p class="lead in d1" style="font-size:25px;max-width:1650px">“The information is not lost, per se, it is somewhere in the person’s LTM, but he or she is not able to retrieve and remember it.” Forgetting is not always bad: it keeps new information up to date.</p>
<div class="grid2 in d2" style="flex:1;gap:16px;margin-top:16px">
 ${card('Retrieval failure','The tip-of-the-tongue phenomenon; also information never encoded well enough to reach LTM (“failure to store”).',2,'tight','a')}
 ${card('Fading','Information not used for an extended period fades or decays.',3,'tight','b')}
 ${card('Interference','Another experience overshadows it, or similar learning intervenes. Similar material interferes more; material not well learned suffers most.',4,'tight','r')}
 ${card('Repression or suppression','A memory pushed out of reach to avoid its feelings: repression is unconscious, suppression conscious.',5,'tight','v')}
</div>`});

S.push({ id:'ret', title:'Retention of Learning', part:'Memory', el:'K15', src:AIHp('Ch. 3, pp. 3-38 to 3-39 (Retention of Learning: five principles; Mnemonics)'),
html:()=>`<h2 class="t sm in">Teach thoroughly and with meaning; five principles help remembering</h2>
${quote('“Material thoroughly learned is highly resistant to forgetting.” Meaningful learning goes deep; rote learning “is superficial and is not easily retained.”',1)}
<div class="grid3" style="flex:1;gap:14px;margin-top:14px">
 ${card('Praise stimulates remembering','Pleasurable returns tend to be repeated; negativism makes recall less likely.',2,'tight')}
 ${card('Recall is promoted by association','Each associated bit of information helps later recall.',3,'tight')}
 ${card('Favorable attitudes aid retention','“People learn and remember only what they wish to know.”',4,'tight')}
 ${card('Learning with all senses','Several senses together give fuller understanding and recall.',5,'tight')}
 ${card('Meaningful repetition','Mere repetition doesn’t guarantee retention; some research: three or four repetitions give the maximum effect.',6,'tight')}
 ${card('Mnemonics','Acronyms, acrostics, rhymes, chaining. AIH example: <b>ANDS</b> for a compass error (Accelerate North, Decelerate South).',7,'tight','g')}
</div>`});

S.push({ id:'transfer', title:'Transfer of Learning', part:'Memory', el:'K16', src:AIHp('Ch. 3, pp. 3-39 to 3-40 (Transfer of Learning, Habit Formation)'),
html:()=>`<h2 class="t sm in">Transfer: earlier learning can help or hinder the next skill</h2>
${quote('Transfer of learning: “the ability to apply knowledge or procedures learned in one context to new contexts.”',1)}
<div class="row" style="gap:18px;margin-top:16px">
 ${card('Positive transfer','Learning skill A helps skill B: slow flight helps Beverly learn short-field landings.',2,'grow tight','g')}
 ${card('Negative transfer','Learning A hinders B: landing approaches in an airplane may hinder approaches in a helicopter.',3,'grow tight','r')}
 ${card('Habit formation','Insist on correct techniques from the outset: “much easier to foster proper habits from the beginning … than to correct faulty ones later.”',4,'grow tight','b')}
</div>
<div class="card pin in d5" style="margin-top:14px;padding:12px 20px"><p style="font-size:23px"><b>Plan for transfer:</b> make it a primary objective; show learners information applies elsewhere; keep high-order standards; avoid unnecessary rote learning; give meaningful experiences; use material that forms valid concepts. Near transfer, far transfer, generativity.</p></div>`});

/* ---------- PART 5 ---------- */
S.push(divider('d5',5,'Risk management and instructor skills','R1 Inadequate instruction · R2 Lack of motivation · R3 Learner errors · S1 Apply theories · S2 Conditions that undermine learning · S3 Realistic distractions'));

const riskS=(id,code,title,h2,chainArgs,idf,mit,src,el)=>({ id, title, part:'Risk management', el:el||code, src,
 html:()=>`<h2 class="t sm in">${h2}</h2>
<div class="in d1">${chain(...chainArgs)}</div>
<div class="row" style="gap:22px;margin-top:16px">
 <div class="card in d2" style="flex:1"><h3 class="a">Identify and assess</h3>${pts(idf,'xxs')}</div>
 <div class="card pin in d3" style="flex:1.15"><h3 class="g">Mitigate</h3>${pts(mit,'xxs')}</div>
</div>` });
S.push(riskS('r1','R1','R1: Inadequate or Incomplete Instruction','R1: inadequate or incomplete instruction leaves gaps the learner carries forward',
 [[['Poor preparation','or wrong level','bad'],['Apathy, gaps','',''],['Faulty habits','hard to correct','bad']],['learner sees it','primacy'],'Inadequate instruction leads to apathy, gaps and faulty habits'],
 ['Learners become apathetic when instruction is poorly prepared, deficient, contradictory or insincere (AIH 2-14)','Instruction too complicated, too elementary, or too general (2-14)','Stopping at the application level: piecemeal instruction, usually inefficient (3-15)'],
 ['Well-planned, appropriate, accurate instruction; teach for the level of the learner (2-14)','Analyze each learner; be ready to change methods (8-1)','Teach correctly the first time; insist on correct habits from the outset (3-13, 3-40)','Carry each element to correlation (3-15)'],
 `${AIH}, Ch. 2, p. 2-14 (Apathy Due to Inadequate Instruction); Ch. 3, pp. 3-13, 3-15, 3-40; Ch. 8, p. 8-1 (Providing Adequate Instruction)`));
S.push(riskS('r2','R2','R2: Lack of Learner Motivation','R2: motivation drops are natural; recognize them and keep the learner working',
 [[['Plateau or','post-solo lull','bad'],['Discouragement','',''],['Unprepared, low','priority','bad']],['frustration','motivation drops'],'Lack of motivation leads to unprepared learners'],
 ['Motivation is “probably the dominant force” governing progress (2-2)','Drops are natural after the first days and between major events such as solo, evaluations, practical tests (2-5)','Signs: unprepared for lessons; training no longer a priority (2-5)'],
 ['Ask new learners about their goals; remind them of those goals (2-5)','Reward incremental successes; relate daily accomplishments to objectives (2-4)','Present new challenges (2-5)','Assure them plateaus are normal and improvement resumes (2-5, 3-26)'],
 `${AIH}, Ch. 2, pp. 2-2, 2-4 to 2-5 (Motivation, Maintaining Motivation, Drops in Motivation); Ch. 3, p. 3-26`));
S.push(riskS('r3','R3','R3: Recognizing and Correcting Learner Errors','R3: catch errors early, before practice turns them into habit',
 [[['Error missed','or corrected late','bad'],['Error practiced','',''],['Hard to unlearn','','bad']],['practiced','sticks'],'A missed error is practiced into a habit'],
 ['Mistakes are not always apparent in complex skills; the learner may know something is wrong but not how to fix it (3-25)','“It is more difficult to unlearn a mistake … than to learn correctly in the first place” (3-25)','Deviations can develop at any stage (3-28)'],
 ['Knowledge of results right after the performance (3-25)','Point out errors when they occur and ask the learner why (3-35)','Slips may need more practice; other errors point to methods or habits to improve (3-34)','Let learners practice recovering from common errors (3-35)'],
 `${AIH}, Ch. 3, pp. 3-25, 3-28, 3-33 to 3-35 (Knowledge of Results; Errors; Summary of Instructor Actions)`,'R3 · S2'));

const S1R=[['Behaviorism','The instructor provides the reinforcement (p. 3-3).'],['Bruner: known to unknown, spiral curriculum','Bill builds on Beverly’s store of aviation facts and revisits aerodynamics in later lessons (pp. 3-4 to 3-5).'],['HOTS and SBT','Planning an arrival at a nontowered airport, then discussing why and what else (pp. 3-15 to 3-16).'],['Laws of learning','Readiness, primacy, exercise, intensity, effect, recency built into the lesson (pp. 3-11 to 3-13).'],['Domains and levels','Carry each element to correlation; build attitudes; move skills from observation to habit (pp. 3-14 to 3-17).']];
S.push({ id:'s1', title:'S1: Apply Educational Theories to Ground and Flight Instruction', part:'Instructor skills', el:'S1', src:AIHp('Ch. 3, pp. 3-3 to 3-17, 3-42 (Chapter Summary quoted)'),
html:()=>`<h2 class="t sm in">S1: no single theory fits every situation, so combine them</h2>
${quote('“While educational theories facilitate learning, no one learning theory is good for all learning situations and all learners. Instruction in aviation should utilize a combination of learning theories.” (AIH p. 3-42)',1)}
<div class="card in d2" style="flex:1;margin-top:16px;padding:16px 24px"><table class="tbl"><thead><tr><th>THEORY</th><th>APPLIED IN THE AIH’S EXAMPLES</th></tr></thead><tbody>${S1R.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`});

const S2R=[['Element of threat','Fear narrows perception to the threat','Organize teaching to the learner’s psychological needs; keep the situation a challenge, not a threat (3-8)'],['Negative self-concept','Rejects further training','Experiences that support a favorable self-image (3-8, 3-9)'],['Unmet needs, no clear reason','Not ready to learn','Clear objectives, logical order, teachable moments (3-11 to 3-12)'],['Learning plateau','No visible progress','Explain it; change the task; avoid over-practice (3-26)'],['Interruptions, fixation, inattention','Skipped steps, deteriorating performance','Practice tasks in isolation first; teach how to handle interruptions; point it out (3-30 to 3-32)'],['Practicing errors','The same error repeating','Knowledge of results right away; ask why it happened (3-25, 3-35)']];
S.push({ id:'s2', title:'S2: Recognize and Correct Conditions That Undermine Learning', part:'Instructor skills', el:'S2', src:AIHp('Ch. 3, pp. 3-8 to 3-35 (pages per row)'),
html:()=>`<h2 class="t sm in">S2: recognize the condition that undermines learning, then correct it</h2>
<div class="card in d1" style="flex:1;padding:16px 24px"><table class="tbl"><thead><tr><th>CONDITION</th><th>WHAT YOU SEE</th><th>CORRECTION (AIH)</th></tr></thead><tbody>${S2R.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td style="color:#1d5a39">${r[2]}</td></tr>`).join('')}</tbody></table></div>`});

S.push({ id:'s3', title:'S3: Realistic Distractions and Workload Management', part:'Instructor skills', el:'S3 · K12', src:`${AIH}, Ch. 3, pp. 3-26 to 3-27, 3-30, 3-32; Ch. 9, pp. 9-9 to 9-10 (Use of Distractions; list quoted)`,
html:()=>`<h2 class="t sm in">S3: plan realistic distractions once the individual skills are practiced</h2>
<div class="row" style="gap:26px">
 <div class="col" style="flex:1;gap:14px">
  ${card('Why','NTSB statistics in the AIH: most stall/spin accidents occurred when attention was diverted from flying; “the real danger was inadvertent stalls induced by distractions during routine flight situations.”',1,'tight','r')}
  ${card('When','Ensure individual skills are reasonably well practiced first; don’t confuse distractions during skill learning with the legitimate use of distractions to teach attention management.',2,'tight','b')}
  ${card('Teach','Divide attention between the distracting task and maintaining aircraft control; teach how to deal with distractions and interruptions and give practice.',3,'tight','g')}
 </div>
 <div class="card note in d4" style="flex:.85"><h3 class="r">AIH examples of distractions</h3>${pts(['Drop a pencil; ask the learner to pick it up','Determine a heading to an airport using a chart','Reset the clock','Get something from the back seat','Read the outside air temperature','Compute true airspeed with a flight computer','Identify terrain or objects on the ground','Identify a field suitable for a forced landing','Climb 200 ft and maintain, then descend 200 ft and maintain','Reverse course after a series of S-turns'],'xxs')}</div>
</div>`});

DECK.start();
}

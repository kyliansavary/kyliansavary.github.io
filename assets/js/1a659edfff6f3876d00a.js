{
/* ---------- shared drawing helpers ---------- */
const S = [];
const NOTES = window.__NOTES || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ARR = {l:180,r:0,u:-90,d:90,ul:-135,ur:-45,dl:135,dr:45};
const arr = d => `<svg viewBox="-10 -10 20 20"><g transform="rotate(${ARR[d]??d})"><path d="M-8 0H5M0-6L7 0L0 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"/></g></svg>`;
const sg = (txt, t='m', size) => `<span class="sg ${t}"${size?` style="font-size:${size}px"`:''}>${txt}</span>`;
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const plane = (x,y,rot=0,sc=1,col='#f6f3ec',id='ga') => `<use href="#${id}" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" fill="${col}"/>`;
/* runway, horizontal, in plan view. o: {x,y,L,W,n1,n2,keys,cl,edge} */
function rwy(o){
  const {x,y,L,W=90,n1='',n2='',keys=true,cl=true,num=true,fill='#1a1d21'} = o;
  let s = `<rect x="${x}" y="${y-W/2}" width="${L}" height="${W}" fill="${fill}"/>`;
  s += `<path d="M${x} ${y-W/2+4}H${x+L}M${x} ${y+W/2-4}H${x+L}" stroke="#f6f3ec" stroke-width="3" opacity=".85"/>`;
  if (keys){ const k=8, kw=W/(k*2+1); for(let i=0;i<k;i++){ const yy=y-W/2+kw*(2*i+1)+ (i>=k/2?kw:0)*0; s+=`<rect x="${x+8}" y="${y-W/2+kw*(i*2+1)}" width="40" height="${kw*.9}" fill="#f6f3ec" opacity=".9"/><rect x="${x+L-48}" y="${y-W/2+kw*(i*2+1)}" width="40" height="${kw*.9}" fill="#f6f3ec" opacity=".9"/>`; } }
  if (num){ const fs=W*.42;
    s += `<text x="${x+80}" y="${y}" fill="#f6f3ec" font-size="${fs}" font-weight="800" text-anchor="middle" dominant-baseline="central" transform="rotate(90 ${x+80} ${y})">${n1}</text>`;
    s += `<text x="${x+L-80}" y="${y}" fill="#f6f3ec" font-size="${fs}" font-weight="800" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 ${x+L-80} ${y})">${n2}</text>`; }
  if (cl){ s += `<path d="M${x+130} ${y}H${x+L-130}" stroke="#f6f3ec" stroke-width="3" stroke-dasharray="34 26" opacity=".8"/>`; }
  return s;
}
/* runway holding position marking across a vertical taxiway; runway side 'up' or 'down' */
function hsm(cx, y, w, side='up', sc=1){
  const g=9*sc, lw=4*sc; let s='';
  const ys = side==='up' ? [y, y-g, y-2*g, y-3*g] : [y, y+g, y+2*g, y+3*g];
  s += `<path d="M${cx-w/2} ${ys[0]}H${cx+w/2}M${cx-w/2} ${ys[1]}H${cx+w/2}" stroke="#ffc629" stroke-width="${lw}"/>`;
  s += `<path d="M${cx-w/2} ${ys[2]}H${cx+w/2}M${cx-w/2} ${ys[3]}H${cx+w/2}" stroke="#ffc629" stroke-width="${lw}" stroke-dasharray="${10*sc} ${8*sc}"/>`;
  return s;
}
const ln = (x1,y1,x2,y2,c='#ffc629',w=3,da='') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none"${da?` stroke-dasharray="${da}"`:''} stroke-linecap="round"/>`;
const txt = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||'#ece8df'}" font-size="${o.s||24}" font-weight="${o.w||700}" text-anchor="${o.a||'middle'}" ${o.mono?'font-family="Overpass Mono,monospace"':''} ${o.extra||''} style="paint-order:stroke;stroke:#0c0e11;stroke-width:6px">${t}</text>`;
const lamp = (x,y,r,c,cls='',op=1) => `<g class="${cls}" opacity="${op}"><circle cx="${x}" cy="${y}" r="${r*3}" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/></g>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

/* ---------- deck engine ---------- */
(function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = -1, curEl = null, kill = [], busy = false;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

/* ambient airfield lights in the far background */
const amb=document.getElementById('amb'), ac=amb.getContext('2d'); amb.width=960; amb.height=540;
let seed=7; const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const L=[]; for(let i=0;i<70;i++){ const row=rnd()<.6; L.push({x:rnd()*960,y:row?470+rnd()*60:400+rnd()*140,r:.6+rnd()*1.6,c:['#3d7dff','#3d7dff','#2fe27f','#ffb200','#fff'][Math.floor(rnd()*5)],p:rnd()*6}); }
function ambDraw(t){ ac.clearRect(0,0,960,540); for(const l of L){ const a=.35+.35*Math.sin(t/900+l.p); ac.globalAlpha=a*.5; ac.fillStyle=l.c; ac.beginPath(); ac.arc(l.x,l.y,l.r*4,0,7); ac.fill(); ac.globalAlpha=a; ac.beginPath(); ac.arc(l.x,l.y,l.r,0,7); ac.fill(); } }
let lastA=0; (function loop(t){ if(t-lastA>120){ambDraw(t); lastA=t;} requestAnimationFrame(loop); })(0);

function ctx(){ const k={ every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;}, after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f)=>{el.addEventListener(ev,f); kill.push(()=>el.removeEventListener(ev,f));} }; return k; }

function chrome(sl, i){
  let h='';
  if (sl.tag) h += `<div class="kick in">${sg(sl.tag,'l',30)}<span class="tx">${sl.part||''}</span></div>`;
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="pg">${sg(String(i+1),'r',34)}</div>`;
  return h;
}
function build(i){
  const sl=S[i], el=document.createElement('section'); el.className='s '+(sl.cls||'');
  el.innerHTML = chrome(sl,i) + sl.html();
  return el;
}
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
  const fx = RM||!old ? 'none' : (dir<0 ? 'back' : (S[n].fx||'taxi'));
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
  if(fx==='taxi'||fx==='back'){ const s=fx==='back'?-1:1;
    an(a,[{transform:'none',opacity:1},{transform:`translateX(${-s*22}%)`,opacity:0}],{duration:650});
    an(b,[{transform:`translateX(${s*22}%)`,opacity:0},{transform:'none',opacity:1}],{duration:650}).onfinish=done; return; }
  if(fx==='hold'){ const h=document.createElement('div'); h.className='hl'; h.innerHTML='<i></i><i></i><i class="d"></i><i class="d"></i>'; fxl.appendChild(h);
    an(h,[{transform:'translateX(-170px)'},{transform:'translateX(1940px)'}],{duration:1000});
    an(b,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:1000});
    an(a,[{opacity:1},{opacity:.15}],{duration:1000}).onfinish=()=>{h.remove();done();}; return; }
  if(fx==='beacon'){ const o=document.createElement('div'); o.style.cssText='position:absolute;left:960px;top:540px;width:4400px;height:4400px;margin:-2200px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 290deg,#ffffff10 300deg,#fffde8cc 330deg,#2fe27f66 345deg,transparent 360deg)';
    fxl.appendChild(o); an(o,[{transform:'rotate(-40deg)',opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{transform:'rotate(300deg)',opacity:0}],{duration:1300,easing:'linear'});
    an(a,[{opacity:1},{opacity:0}],{duration:700});
    an(b,[{opacity:0,transform:'scale(1.03)'},{opacity:0,offset:.35},{opacity:1,transform:'none'}],{duration:1300}).onfinish=()=>{o.remove();done();}; return; }
  if(fx==='rush'){ const c=document.createElement('canvas'); c.width=1920;c.height=1080; c.style.cssText='position:absolute;inset:0'; const g=c.getContext('2d');
    for(let i=0;i<220;i++){ const t=Math.random()*Math.PI*2, r0=60+Math.random()*300, r1=r0+300+Math.random()*900; g.strokeStyle=['#fff','#ffb200','#2fe27f','#3d7dff'][i%4]; g.globalAlpha=.25+Math.random()*.5; g.lineWidth=1+Math.random()*3; g.beginPath(); g.moveTo(960+Math.cos(t)*r0,540+Math.sin(t)*r0*.6); g.lineTo(960+Math.cos(t)*r1,540+Math.sin(t)*r1*.6); g.stroke(); }
    fxl.appendChild(c); an(c,[{transform:'scale(.5)',opacity:0},{opacity:1,offset:.4},{transform:'scale(2.2)',opacity:0}],{duration:1000,easing:'ease-in'});
    an(a,[{transform:'none',opacity:1},{transform:'scale(1.35)',opacity:0}],{duration:600,easing:'ease-in'});
    an(b,[{transform:'scale(.82)',opacity:0},{opacity:0,offset:.4},{transform:'none',opacity:1}],{duration:1000}).onfinish=()=>{c.remove();done();}; return; }
  if(fx==='fog'){ const o=document.createElement('div'); o.style.cssText='position:absolute;inset:-200px;background:radial-gradient(40% 30% at 30% 40%,#c9ccd0,transparent 70%),radial-gradient(45% 35% at 70% 60%,#aeb3b9,transparent 70%),radial-gradient(60% 50% at 50% 50%,#8d939a,transparent 80%)';
    fxl.appendChild(o); an(o,[{opacity:0,transform:'translateX(-80px)'},{opacity:.95,offset:.5},{opacity:0,transform:'translateX(80px)'}],{duration:1600,easing:'ease-in-out'});
    an(a,[{opacity:1},{opacity:0}],{duration:800});
    an(b,[{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:1600}).onfinish=()=>{o.remove();done();}; return; }
  /* 'dip' */
  an(a,[{opacity:1},{opacity:0}],{duration:350});
  an(b,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:700}).onfinish=done;
}
/* overview */
const ovg=document.getElementById('ovg');
function buildOv(){ ovg.innerHTML=S.map((s,i)=>`<button data-i="${i}"><span class="n">${i+1} · ${esc(s.part||'')}</span><span class="h">${esc(s.title||'')}</span></button>`).join(''); }
function markOv(){ ovg.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',i===cur)); }
ovg.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; toggle('ov',false); go(+b.dataset.i); });
function toggle(id,v){ const el=document.getElementById(id); el.classList.toggle('on',v); }
function tog(id){ const el=document.getElementById(id); el.classList.toggle('on'); }
function full(){ try{ if(!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); }catch(e){} }
addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')) { if(e.key==='Escape') e.target.blur(); else return; }
  const k=e.key;
  if(['ArrowRight','PageDown',' '].includes(k)||k==='Enter'&&!e.target.matches('button')){ e.preventDefault(); go(cur+1); }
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

/* ---------- split-flap section dividers ---------- */
const FLAPCH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&-·/';
function flapHTML(lines){
  return `<div class="flap">${lines.map((l,r)=>`<div class="fr ${r===0?'y':''}">${[...l].map(c=>`<b data-c="${c===' '?' ':esc(c)}">${c===' '?'&nbsp;':' '}</b>`).join('')}</div>`).join('')}</div>`;
}
function flapInit(el,k){
  const cells=[...el.querySelectorAll('.flap b')];
  cells.forEach((b,i)=>{ const tgt=b.dataset.c; if(tgt===' ') return; let n=6+(i%9)+Math.floor(i/14)*2;
    const step=()=>{ if(n--<=0){ b.textContent=tgt; b.classList.add('ok'); return; } b.textContent=FLAPCH[Math.floor(Math.random()*FLAPCH.length)]; b.classList.remove('fl'); void b.offsetWidth; b.classList.add('fl'); k.after(55,step); };
    k.after(200+i*12,step); });
}
function divider(part, l1, l2, sub, from){
  return { part, title:`${part}: ${l2}`, fx:'beacon', from, cls:'div',
    html:()=>`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:40px">
      <div class="in">${sg(part.replace('PART ',''),'l',64)}</div>
      ${flapHTML([l1,l2])}
      <p class="lead in d4" style="font-size:30px">${sub}</p></div>`,
    init:flapInit };
}
const TITLE_INIT = function(el,k){
  const c=el.querySelector('#appr'), g=c.getContext('2d'); const W=1920,H=1080; c.width=W; c.height=H;
  const hy=470, vx=1300, f=1150; const st=[]; for(let i=0;i<160;i++) st.push([Math.random()*W,Math.random()*hy*.95,Math.random()]);
  k.raf(t=>{
    const T=t/1000, cyc=(T*0.07+0.45)%1, d=1700-cyc*1450, Hc=18+d*0.0524;
    const sky=g.createLinearGradient(0,0,0,hy); sky.addColorStop(0,'#04060b'); sky.addColorStop(1,'#16233a'); g.fillStyle=sky; g.fillRect(0,0,W,hy);
    for(const s of st){ g.globalAlpha=.25+.6*s[2]*(.6+.4*Math.sin(T*2+s[0])); g.fillStyle='#cfe0ff'; g.fillRect(s[0],s[1],1.6,1.6);} g.globalAlpha=1;
    const gr=g.createLinearGradient(0,hy,0,H); gr.addColorStop(0,'#0e1116'); gr.addColorStop(1,'#050607'); g.fillStyle=gr; g.fillRect(0,hy,W,H-hy);
    const P=(x,z)=>[vx+x*f/z, hy+Hc*f/z];
    const RL=8000, RW=150;
    // runway surface
    const z0=Math.max(d,4), z1=d+RL; let a=P(-RW/2,z0),b=P(RW/2,z0),cc=P(RW/2,z1),dd=P(-RW/2,z1);
    g.fillStyle='#14171c'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...cc); g.lineTo(...dd); g.fill();
    const dot=(x,z,r,col,glow=3)=>{ if(z<6) return; const p=P(x,z); const rr=Math.min(9,Math.max(.6,r*f/z)); if(p[1]>H+20) return; g.fillStyle=col; g.globalAlpha=.16; g.beginPath(); g.arc(p[0],p[1],rr*glow,0,7); g.fill(); g.globalAlpha=1; g.beginPath(); g.arc(p[0],p[1],rr,0,7); g.fill(); };
    // approach lights and the rabbit
    const rab=(T*2)%1; for(let i=1;i<=30;i++){ const z=d-i*100; for(let j=-2;j<=2;j++) dot(j*12,z,2.2,'#fff3d6');
      if(i%5===0) for(let j=-6;j<=6;j++) dot(j*12,z,2,'#fff3d6');
      if(Math.abs((1-rab)*30-i)<0.8) dot(0,z,6,'#ffffff',6); }
    for(let j=-10;j<=10;j++) dot(j*8,d,2.6,'#2fe27f',4);
    for(let z=d+100; z<d+RL; z+=200){ const amb=z>d+RL-2000; dot(-RW/2-6,z,2.4,amb?'#ffb200':'#fff7e6'); dot(RW/2+6,z,2.4,amb?'#ffb200':'#fff7e6'); }
    for(let z=d+60; z<d+RL; z+=100){ const rem=d+RL-z; dot(0,z,1.6, rem<1000?'#ff3b3b':(rem<3000&&Math.floor(z/100)%2?'#ff3b3b':'#ffffff'),2.2); }
    for(let j=-10;j<=10;j++) dot(j*8,d+RL,2.6,'#ff2b2b',4);
    // haze
    const hz=g.createLinearGradient(0,hy-60,0,hy+160); hz.addColorStop(0,'#1b2a4000'); hz.addColorStop(.4,'#22324a55'); hz.addColorStop(1,'#0000'); g.fillStyle=hz; g.fillRect(0,hy-60,W,220);
    const vg=g.createRadialGradient(W*.62,H*.45,200,W*.5,H*.5,1200); vg.addColorStop(0,'#0000'); vg.addColorStop(1,'#000c'); g.fillStyle=vg; g.fillRect(0,0,W,H); const fd=cyc>.9?(cyc-.9)/.1:cyc<.06?1-cyc/.06:0; if(fd>0){ g.fillStyle=`rgba(0,0,0,${fd})`; g.fillRect(0,0,W,H); }
  });
};
/* ---------- learning blocks: styles copied from maneuvers/_deck/deck.css (LEARNING BLOCKS) plus the shared sprite, because this ground deck does not load deck.css ---------- */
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
/* this deck's type (Overpass, like the rest of the night deck) */
details.check>summary,.recap>ol>li,.wx table,svg.ce text,.ce .nd text,.wx thead th{font-family:Overpass,"Segoe UI",sans-serif}
.wx td.op,.wx td.res,.ce .lb text,.recap>ol>li::before,details.check>summary::before,details.check>summary::after,.wx tbody th::before{font-family:"Overpass Mono",monospace}
.ce .nd text{font-size:24px}.ce .nd .sub{font-size:18px;fill:#a9b4c8}.ce .note{font-size:19px;fill:#a9b4c8}
/* three-nights timeline */
svg.tl{display:block;width:100%;height:auto;overflow:visible}
svg.tl text{font-family:Overpass,"Segoe UI",sans-serif}
.tl .tk{fill:#8f949c;font:600 20px "Overpass Mono",monospace;text-anchor:middle}
.tl .pill rect{fill:#0b0d10;stroke-width:2}
.tl .pill text{font:800 22px "Overpass Mono",monospace;text-anchor:middle;dominant-baseline:central}
.tl .lane{stroke-width:14;stroke-linecap:round}
.tl .ln{font-size:27px;font-weight:800}
.tl .rg{font:600 19px "Overpass Mono",monospace;fill:#a9b4c8}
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
/* "What you now know" recap slide: four lines and one check */
function recap(n,title,h2,items,q,a,notes,src){
  return { title, part:'What you now know', tag:String(n), fx:'taxi', notes, src,
    html:()=>`<h2 class="t sm in">${h2}</h2>
<div class="recap two in d1" style="margin-top:10px"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div>` };
}
/* ================= NIGHT OPERATIONS ================= */
const starsSVG = (n,w,h,seed=3,maxY=1) => { let s=seed, r=()=>(s=s*16807%2147483647)/2147483647, o='';
  for(let i=0;i<n;i++){ const x=r()*w, y=r()*h*maxY, rr=[1.2,1.6,2,2.6][Math.floor(r()*4)], op=(.3+r()*.6).toFixed(2);
    o+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr}" fill="#f6f3ec" opacity="${op}">${i%6===0?`<animate attributeName="opacity" values="${op};${(op*.25).toFixed(2)};${op}" dur="${(4+r()*4).toFixed(1)}s" repeatCount="indefinite"/>`:''}</circle>`; }
  return o; };
const card = (h,p,cls='',d=1,hc='y') => `<div class="card in d${d} ${cls}"><h3 class="${hc}">${h}</h3><p>${p}</p></div>`;
const chip = (t,c='#ffc629') => `<span class="tag" style="font-size:22px;background:#1b1f26;color:${c};border:1px solid ${c}55">${t}</span>`;
function starCanvas(c, n=260, seed=11){ let s=seed; const r=()=>(s=s*16807%2147483647)/2147483647; const a=[]; for(let i=0;i<n;i++) a.push([r()*c.width, r()*c.height, .6+r()*1.8, r()]); return a; }

/* ---------- upgrade (Dec 2026): ACS element rows, FAA figures, callouts ---------- */
(function(){ const st=document.createElement('style'); st.textContent=`
.elr{display:flex;gap:16px;align-items:flex-start;font-size:23px;line-height:1.3;color:#e4e0d7}
.elr .ec{flex:none;min-width:112px;text-align:center;font:800 19px "Overpass Mono",monospace;padding:6px 8px 3px;border-radius:6px;background:#0a0a0a;color:#ffcc00;box-shadow:inset 0 0 0 2px #ffcc00}
.elr .ec.rk2{background:#c8102e;color:#fff;box-shadow:inset 0 0 0 2px #000}
.elr .ec.sk{background:#ffcc00;color:#0a0a0a;box-shadow:inset 0 0 0 2px #000}
.elr b{color:#fff}
.elr .wh{display:block;font-size:19px;color:#9aa0a8;margin-top:3px}
figure.fg{margin:0;display:flex;flex-direction:column;gap:8px}
figure.fg img{display:block;width:100%;height:auto;border-radius:14px;border:1px solid #2a3038}
figure.fg figcaption{font-size:19px;color:#9aa0a8;line-height:1.3}
figure.fg figcaption b{color:#ece8df}
.call{border-left:5px solid #ffc629;background:#12151a;border-radius:0 14px 14px 0;padding:14px 20px;font-size:24px;line-height:1.35;color:#d9d5cc}
.call .lbl{display:block;font:800 17px "Overpass Mono",monospace;letter-spacing:.12em;color:#ffc629;margin-bottom:6px}
.call.poh{border-color:#78a6ff}.call.poh .lbl{color:#78a6ff}
.call.pf{border-color:#2fe27f}.call.pf .lbl{color:#2fe27f}
.call.rg{border-color:#ff4b5f}.call.rg .lbl{color:#ff4b5f}
.call b{color:#fff}
.rk{display:grid;grid-template-columns:repeat(2,1fr);gap:20px;flex:1}
.rk .card{display:flex;flex-direction:column;gap:10px;padding:22px 26px}
.rk .card h3{font-size:28px;line-height:1.25;margin:0}
.rk .card p{font-size:26px;line-height:1.4}
`; document.head.appendChild(st); })();
const elr=(c,t,k='',why='')=>`<div class="elr"><span class="ec ${k}">${c}</span><span><b>${t}</b>${why?`<span class="wh">${why}</span>`:''}</span></div>`;
const fgr=(src,alt,cap,d=2,style='')=>`<figure class="fg in d${d}" style="${style}"><img src="img/${src}" alt="${alt}"><figcaption>${cap}</figcaption></figure>`;
const call=(lbl,t,cls='',d=3)=>`<div class="call ${cls} in d${d}"><span class="lbl">${lbl}</span>${t}</div>`;
/* exact FAA-S-ACS-25 AI.II.M element text */
const ACS={K1:'Physiological aspects of vision related to night flying.',K2:'Lighting systems identifying airports, runways, taxiways and obstructions, as well as pilot controlled lighting.',K3:'Airplane equipment and lighting requirements for night operations.',K4:'Personal equipment essential for night flight.',K5:'Night orientation, navigation, chart reading techniques and methods for maintaining night vision effectiveness.',K6:'Use of instruments to verify the aircraft attitude at night.',K7:'Visual illusions at night.',K8:'Night taxi operations.',K9:'Interpretation of traffic position and direction based solely on position lights.',
 R1:'Inoperative equipment.',R2:'Weather considerations specific to night operations.',R3:'Collision hazards.',R4:'Distractions, task prioritization, loss of situational awareness, or disorientation.',R5:'Effect of visual illusions and night adaptation during all phases of night flying.',R6:'Runway incursion.',R7:'Night currency versus proficiency.',S1:'Teach at least one of the elements listed in K1 through K9.'};

/* 1 ---------- TITLE ---------- */
S.push({ title:'Night Operations', part:'Title', fx:'rush',
notes:`Night operations, CFI ACS task AI.II.M. The AFH opens its night chapter with the key idea: the airplane does not know whether it is dark; the pilot is the one affected, by physical limitations of the eye and by the equipment, procedures and emergencies that change at night (AFH p. 11-1). Today: how night vision works and how to protect it, the illusions, the instruments that verify attitude, the lighting systems, the airplane and personal equipment, night taxi and the flight itself, then the risks the ACS lists.`,
html:()=>`<div class="fig" style="position:absolute;inset:0"><canvas id="appr"></canvas></div>
<div style="position:absolute;left:110px;bottom:150px;width:1100px">
  <div class="in" style="display:flex;gap:16px;align-items:center">${sg('M','l',38)} <span class="kick"><span class="tx">FAA-S-ACS-25 · Area II Technical Subject Areas · Task M · AI.II.M</span></span></div>
  <h1 class="in d1" style="font-size:150px;line-height:.92;letter-spacing:-.03em;margin:28px 0 22px">Night<br>Operations</h1>
  <p class="in d2" style="font-size:30px;color:#cfcbc2;margin:0;max-width:860px">The airplane flies the same at night. The pilot’s eyes, references and equipment do not.</p>
</div>
<div class="src">Sources: FAA-S-ACS-25 Task II.M · AFH FAA-H-8083-3C Ch. 11 · PHAK FAA-H-8083-25C Ch. 14 &amp; 17 · AIM Ch. 2 &amp; 8 · 14 CFR 61.57, 91.205, 91.209</div>`,
init:TITLE_INIT });

/* 2 ---------- OBJECTIVE AND ELEMENTS ---------- */
S.push({ title:'Objective and ACS Elements', part:'FAA-S-ACS-25 · Task II.M', tag:'M', fx:'taxi',
notes:`Read the objective word for word. This lesson is knowledge only: every knowledge element below is taught on its own slides (the chip in the top-left corner of each slide names the element), and the seven risk management elements are on the two risk slides at the end. S1 is the instructor skill: on the practical test the applicant teaches at least one of K1 through K9, so a CFI candidate should be able to present any one of these parts as a short lesson. Task references in the ACS: AIM; FAA-H-8083-2 (RMH), -3 (AFH), -9 (AIH), -25 (PHAK); POH/AFM.`,
html:()=>`<h2 class="t sm in" style="margin-bottom:14px">Teach night operations: nine knowledge areas, seven risks</h2>
${call('Objective · AI.II.M','To determine the applicant understands night operations, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.','',1)}
<div class="in d2" style="display:grid;grid-template-columns:1fr 1fr;gap:14px 40px;margin-top:22px">
${['K1','K2','K3','K4','K5','K6','K7','K8','K9'].map(k=>elr(k.replace('K','AI.II.M.K'),ACS[k])).join('')}
${elr('AI.II.M.S1',ACS.S1,'sk')}
</div>
<div class="src">FAA-S-ACS-25, Area II Task M, p. 19 · risk elements R1–R7: last two slides</div>`});

/* 3 ---------- ROADMAP ---------- */
S.push({ title:'Lesson Roadmap', part:'Roadmap', tag:'LP', fx:'taxi',
notes:`The AFH frames it: night flying operations should not be attempted except by certificated pilots with knowledge of and experience in these topics (AFH p. 11-1), and even experienced pilots should keep night VFR to unrestricted visibility, favorable winds and no turbulence (AFH p. 11-14). The six parts follow the ACS elements; each card shows which element it teaches.`,
html:()=>`<h2 class="t sm in">Six parts, from the eye to the landing</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px">
${[['1','Night vision','Rods and cones, blind spot, adaptation, scanning, protecting night vision','K1 · K5'],['2','Night illusions','Black hole, autokinesis, false horizon, ground lights, haze, fog, fixation, flicker','K7 · R5'],['3','Use of instruments','Verifying attitude, cross-check patterns, dividing attention','K6 · R4'],['4','Lighting systems','Beacons, runway, taxiway and obstruction lights, PCL, VASI and PAPI','K2'],['5','Airplane &amp; pilot gear','91.205 and 91.209, P100i lights, position lights, flashlight, charts','K3 · K4 · K5 · K9 · R1'],['6','Flying the night flight','Preflight, night taxi, takeoff, navigation, emergencies, landing, currency, risks','K8 · R1–R7']].map(([n,h,p,c],i)=>`<div class="card in d${Math.min(8,i+1)}" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:center">${sg('PART '+n,'l',24)}<span class="mono" style="font-size:21px;color:#ffc629">${c}</span></div><h3 style="margin:6px 0 0">${h}</h3><p>${p}</p></div>`).join('')}
</div>
<div class="src">FAA-S-ACS-25 Task II.M · AFH p. 11-1, 11-14</div>`});

/* ---------- PART 1 ---------- */
S.push(Object.assign(divider('PART 1','NIGHT','VISION','K1 physiology of vision · K5 maintaining night vision effectiveness · Rods &amp; cones · Night blind spot · Adaptation · Scanning · Oxygen · Protection'),{notes:`Part one is the sensor itself: the eye (K1), and how to keep it working at night (K5). Due to the physiology of the eye, humans experience diminished vision in low-light conditions; understanding eye function leads to pilot behaviors that can improve night vision significantly (AFH p. 11-1).`}));

/* 4 ---------- VISION ---------- */
S.push({ title:'Vision', part:'Night vision · physiology of vision', tag:'K1', fx:'taxi',
notes:`AFH p. 11-1: light enters through the cornea and pupil; the lens focuses it on the retina, which holds the rods and cones. Cones are concentrated in the macula; its center, the fovea, contains cones only. Cones give day vision: detail, color, far-away objects. Rods are mainly in the periphery and give low-light (night) vision in shades of gray, without detail or color. PHAK p. 17-21: where the optic nerve connects to the retina (the optic disk) there are no cones or rods at all, so each eye has a blind spot day and night. That layout is the whole story of night vision: at night the center of your eye loses its sensitivity and the periphery does the work (AFH p. 11-3, scotopic vision).`,
html:()=>`<div class="row">
 <div class="col" style="width:640px"><h2 class="t sm in">At night the center of your eye goes nearly blind</h2>
  ${card('Cones · the center','The fovea contains cones only. Detail, color and far-away objects, but they need light.','',2)}
  ${card('Rods · the periphery','Mainly in the periphery. Shades of gray, no detail or color, but they make night vision possible.','',3,'g')}
  ${card('Optic disk','Where the optic nerve joins the retina there are no rods or cones: a blind spot day and night.','',4,'r')}
 </div>
 <div class="fig grow">${svg('0 0 900 760',`
  <circle cx="480" cy="380" r="300" fill="#0e1622" stroke="#f6f3ec" stroke-width="5"/>
  <path d="M190 260 C135 315 135 445 190 500" fill="none" stroke="#78a6ff" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="255" cy="380" rx="38" ry="100" fill="#78a6ff" fill-opacity=".2" stroke="#78a6ff" stroke-width="4"/>
  <path d="M0 300L770 380M0 460L770 380" stroke="#ffd28a" stroke-opacity=".6" stroke-width="3" stroke-dasharray="10 10"><animate attributeName="stroke-dashoffset" from="40" to="0" dur="1.5s" repeatCount="indefinite"/></path>
  <path d="M630 120 A300 300 0 0 1 630 640" fill="none" stroke="#2fe27f" stroke-width="20" stroke-dasharray="3 7" opacity=".8"/>
  <path d="M752 250 A300 300 0 0 1 752 510" fill="none" stroke="#ffc629" stroke-width="20" stroke-dasharray="3 5"/>
  ${lamp(778,380,12,'#ffc629')}
  <path d="M758 480L900 520" stroke="#ff4b5f" stroke-width="28" stroke-linecap="round"/>
  ${txt(255,250,'LENS',{s:26,c:'#78a6ff'})}${txt(700,330,'FOVEA',{s:26,c:'#ffc629'})}${txt(560,100,'RODS',{s:26,c:'#2fe27f'})}${txt(760,600,'OPTIC NERVE',{s:26,c:'#ff4b5f'})}`)}</div>
</div>
<div class="src">AFH p. 11-1 to 11-2 · PHAK p. 17-20 to 17-21 (Fig. 17-12, The human eye) · drawing simplified</div>`});

/* 5 ---------- RODS AND CONES ---------- */
S.push({ title:'Rods and Cones', part:'Night vision · photopic, mesopic, scotopic', tag:'K1', fx:'taxi',
notes:`Cones: color vision, fine detail, high light levels. Rods: can't discern color, very sensitive at low light, and they provide night vision. AFH p. 11-1: the rods are located mainly in the periphery of the retina, an area about 10,000 times more sensitive to light than the fovea; PHAK p. 17-22: once fully adapted to darkness, the rods are 10,000 times more sensitive to light than the cones. The three vision types (AFH p. 11-2 to 11-3; PHAK p. 17-20 to 17-21): photopic (day, cones, central vision), mesopic (dawn, dusk, full moonlight, cones and rods together; PHAK calls it the most dangerous period for viewing), scotopic (night, rods only, acuity 20/200 or less, color lost, night blind spot appears). Drag the light slider down: color drains out of the scene and the center goes dark, because the cones in the center stop working and only the rods are left.`,
html:()=>`<div class="row">
 <div class="col" style="width:700px"><h2 class="t sm in">Rods see in the dark, but not in color or detail</h2>
  <div style="display:flex;gap:20px">${card('Cones','Color · fine detail · need high light levels','',2)}${card('Rods','No color · very sensitive at low light · provide night vision','',3,'g')}</div>
  <div class="card in d4" style="display:flex;align-items:center;gap:26px"><div style="font-size:72px;font-weight:900;color:#2fe27f;line-height:1;white-space:nowrap">10,000×</div><p style="flex:1">The rod area of the retina is about this much more sensitive to light than the fovea</p></div>
  <div class="in d5"><div class="read" id="lvl" style="margin-bottom:6px">Photopic · day · cones doing the work</div><input type="range" id="lt" min="0" max="100" value="100" aria-label="Light level"></div>
 </div>
 <div class="fig grow"><div id="scn" style="position:absolute;inset:0;border-radius:24px;overflow:hidden;transition:filter .2s">${svg('0 0 860 760',`
  <rect width="860" height="760" fill="#3a6fb4"/><rect y="470" width="860" height="290" fill="#3f7d3a"/>
  <rect x="80" y="380" width="200" height="140" fill="#c8102e"/><path d="M60 390L180 300L300 390Z" fill="#7a3b18"/>
  <rect x="560" y="420" width="240" height="70" rx="20" fill="#ffc629"/><circle cx="600" cy="500" r="22" fill="#222"/><circle cx="760" cy="500" r="22" fill="#222"/>
  <circle cx="690" cy="150" r="60" fill="#ffd28a"/>
  <g transform="translate(430 260)"><use href="#ga" fill="#f6f3ec" transform="rotate(90) scale(3)"/></g>`,'style="position:absolute;inset:0;width:100%;height:100%"')}
  <div id="spot" style="position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px;border-radius:50%;background:radial-gradient(#000 45%,#0000 70%);opacity:0"></div></div></div>
</div>
<div class="src">AFH p. 11-1 to 11-3 · PHAK p. 17-20 to 17-22 · slider is illustrative</div>`,
init(el,k){ const s=el.querySelector('#lt'), sc=el.querySelector('#scn'), sp=el.querySelector('#spot'), l=el.querySelector('#lvl');
  const up=()=>{ const v=+s.value/100; sc.style.filter=`saturate(${Math.max(0,(v-.25)/.75)}) brightness(${.18+.82*v})`; sp.style.opacity=v<.35?(.35-v)/.35*.95:0;
    l.textContent = v>.66?'Photopic · day · cones doing the work': v>.33?'Mesopic · dusk · cones and rods together':'Scotopic · night · rods only, night blind spot'; };
  k.on(s,'input',up); up(); }
});

/* 6 ---------- NIGHT BLIND SPOT ---------- */
S.push({ title:'Night Blind Spot', part:'Night vision · night blind spot', tag:'K1', fx:'taxi',
notes:`AFH p. 11-3: the night blind spot appears in low light because there are no rods in the fovea; it affects the central 5 to 10 degrees of the visual field. An object viewed directly at night may go undetected or fade away after initial detection, and the blind spot can hide larger objects as the distance increases. PHAK p. 17-22: look 5 to 10 degrees off center of the object to see it. PHAK p. 17-23: with off-center vision, an image viewed longer than 2 to 3 seconds disappears, so shift from one off-center point to another. Move the pointer onto the aircraft's lights and watch them disappear; move off to the side and they come back. If nobody touches the mouse, it demonstrates on its own.`,
html:()=>`<div class="row">
 <div class="col" style="width:600px"><h2 class="t sm in">Look 5 to 10° beside a dim light to see it</h2>
  ${fgr('afh-fig11-3.webp','AFH Figure 11-3: the eye with a dark central cone labeled night blind spot, surrounded by a yellow ring labeled area of best night vision, where an airplane is visible','<b>Figure 11-3.</b> The night blind spot. AFH p. 11-3',1)}
  ${pts(['No rods in the fovea: the central <b>5–10°</b> go blind at night','Look <b>5–10° off center</b>; move on after <b>2–3 s</b>'],'sm')}
  <div class="read in d5" id="bsr" style="color:#ffc629;font-size:26px">Move your pointer onto the traffic</div>
 </div>
 <div class="fig grow"><canvas id="bs" style="border-radius:22px;cursor:crosshair"></canvas></div>
</div>
<div class="src">AFH p. 11-3, Fig. 11-3 · PHAK p. 17-22 to 17-23 · demo is illustrative</div>`,
init(el,k){ const c=el.querySelector('#bs'), g=c.getContext('2d'), r=el.querySelector('#bsr'); c.width=c.parentNode.clientWidth; c.height=c.parentNode.clientHeight;
  const W=c.width,H=c.height, st=starCanvas(c,200,5), tg={x:W*.55,y:H*.45}; let m=null, last=0;
  k.on(c,'mousemove',e=>{ const b=c.getBoundingClientRect(); m={x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}; last=performance.now(); });
  k.raf(t=>{ g.fillStyle='#03060d'; g.fillRect(0,0,W,H); for(const s of st){ g.globalAlpha=.3+.4*s[3]; g.fillStyle='#f6f3ec'; g.beginPath(); g.arc(s[0],s[1],s[2],0,7); g.fill(); } g.globalAlpha=1;
    let p=m; if(!m||t-last>4000){ const ph=(t/3000)%2<1; p={x:tg.x+(ph?0:-150),y:tg.y}; }
    const d=Math.hypot(p.x-tg.x,p.y-tg.y), vis=Math.min(1,Math.max(0,(d-60)/50)), blink=.6+.4*Math.sin(t/300);
    g.globalAlpha=vis; g.fillStyle='#f6f3ec'; g.beginPath(); g.arc(tg.x,tg.y,7,0,7); g.fill(); g.fillStyle='#ff4b5f'; g.beginPath(); g.arc(tg.x-26,tg.y+4,5,0,7); g.fill(); g.fillStyle='#2fe27f'; g.beginPath(); g.arc(tg.x+26,tg.y+4,5,0,7); g.fill();
    g.globalAlpha=vis*blink; g.fillStyle='#ff2b2b'; g.beginPath(); g.arc(tg.x,tg.y+10,4,0,7); g.fill(); g.globalAlpha=1;
    const gr=g.createRadialGradient(p.x,p.y,10,p.x,p.y,80); gr.addColorStop(0,'#000000ee'); gr.addColorStop(1,'#00000000'); g.fillStyle=gr; g.beginPath(); g.arc(p.x,p.y,80,0,7); g.fill();
    g.strokeStyle='#ffc629'; g.lineWidth=3; g.beginPath(); g.arc(p.x,p.y,18,0,7); g.moveTo(p.x-34,p.y); g.lineTo(p.x+34,p.y); g.moveTo(p.x,p.y-34); g.lineTo(p.x,p.y+34); g.stroke();
    r.textContent = vis<.3 ? 'Looking straight at it: the traffic is gone' : 'Off-center: the rods pick it up';
  }); }
});

/* 7 ---------- NIGHT ADAPTATION ---------- */
S.push({ title:'Night Adaptation', part:'Night vision · dark adaptation', tag:'K1', fx:'taxi',
notes:`PHAK p. 17-23: cones adapt rapidly, rods take much longer; the rods can take approximately 30 minutes to fully adapt, and a bright light can completely destroy night adaptation while the process is repeated. AFH p. 11-3: maximum dark adaptation can take up to 30 minutes. Exposure to aircraft anticollision lights does not impair night adaptation, because the flashes are very short (less than 1 second); a bright light (searchlights, landing lights, flares) for 1 second or more temporarily impairs night vision. If it is safe, close one eye when the bright exposure begins to preserve adaptation in that eye. Paragon (Night Flight Task A): avoid bright lights at least 30 minutes before a night flight. In the demo, 30 minutes is compressed to about 15 seconds: watch the stars come out as the eye adapts, then hit the bright light button and see it reset. If you know a bright light is coming, close one eye to protect it.`,
html:()=>`<div class="row">
 <div class="col" style="width:620px"><h2 class="t sm in">Dark adaptation takes 30 minutes; one bright light erases it</h2>
  ${card('Up to 30 minutes','for the rods to fully adapt to darkness','',2,'g')}
  ${card('Bright light, 1 second or more','searchlights, landing lights: night vision is impaired and adaptation starts over. Strobe flashes (under 1 s) do not impair it.','',3,'r')}
  <div class="in d4"><div class="read"><span id="ad">0</span> min adapted</div><div style="height:22px;border-radius:11px;background:#1d2126;margin-top:10px;overflow:hidden"><div id="adb" style="height:100%;width:0;background:linear-gradient(90deg,#1f9b57,#2fe27f)"></div></div></div>
  <div class="ctl in d5"><button class="btn" id="flash">Bright light!</button><button class="btn" id="eye">Close one eye</button></div>
 </div>
 <div class="fig grow"><canvas id="adc" style="border-radius:22px"></canvas><div id="fl" style="position:absolute;inset:0;background:#fffbe8;opacity:0;border-radius:22px;pointer-events:none"></div></div>
</div>
<div class="src">AFH p. 11-3 · PHAK p. 17-23 · demo: 30 minutes compressed to about 15 seconds</div>`,
init(el,k){ const c=el.querySelector('#adc'), g=c.getContext('2d'); c.width=c.parentNode.clientWidth; c.height=c.parentNode.clientHeight; const W=c.width,H=c.height, st=starCanvas(c,420,9);
  let a=0, prot=false, t0=performance.now(); const fl=el.querySelector('#fl'), ad=el.querySelector('#ad'), adb=el.querySelector('#adb'), eb=el.querySelector('#eye');
  k.on(el.querySelector('#flash'),'click',()=>{ a = prot ? a*.5 : 0; fl.animate([{opacity:.95},{opacity:0}],{duration:700}); });
  k.on(eb,'click',()=>{ prot=!prot; eb.classList.toggle('on',prot); });
  k.raf(t=>{ const dt=Math.min(.1,(t-t0)/1000); t0=t; a=Math.min(1,a+dt/15); ad.textContent=Math.round(a*30); adb.style.width=(a*100)+'%';
    g.fillStyle='#02040a'; g.fillRect(0,0,W,H);
    for(const s of st){ const th=s[3]; const v=Math.max(0,Math.min(1,(a*1.2-th)*3)); if(v<=0) continue; g.globalAlpha=v*.9; g.fillStyle='#f6f3ec'; g.beginPath(); g.arc(s[0],s[1],s[2]*.8,0,7); g.fill(); }
    g.globalAlpha=Math.min(1,a*1.5)*.5; g.fillStyle='#1a2a44'; g.beginPath(); g.moveTo(0,H); g.lineTo(0,H*.78); g.quadraticCurveTo(W*.3,H*.68,W*.55,H*.76); g.quadraticCurveTo(W*.8,H*.84,W,H*.74); g.lineTo(W,H); g.fill(); g.globalAlpha=1; }); }
});

/* 8 ---------- SCANNING ---------- */
S.push({ title:'Night Scanning Technique', part:'Night vision · scanning', tag:'K5', fx:'taxi',
notes:`AIM 8-1-6c: effective scanning is a series of short, regularly spaced eye movements; each movement should not exceed 10 degrees and each area should be observed for at least 1 second to enable detection. AIM 8-1-6b: at night another aircraft must be much closer to be seen unless its navigation lights are on. PHAK p. 17-23 adds the night technique: scan right to left or left to right, start at the greatest distance an object can be perceived and move inward, cover about 30 degrees at each stop, no stop longer than 2 to 3 seconds, and overlap the previous field by 10 degrees; then keep an object in view with off-center viewing 10 degrees above, below or to either side. The traffic only shows up when the scan stops on its sector.`,
html:()=>`<div class="row">
 <div class="col" style="width:620px"><h2 class="t sm in">Your eyes only detect traffic when they stop</h2>
  ${pts(['Eye movements of no more than <b>10°</b>, each area at least <b>1 s</b> (AIM)','Night: far to near, about <b>30°</b> per stop, no stop over <b>2–3 s</b> (PHAK)','Keep a light in view <b>off-center</b>: 10° above, below or beside it','Traffic without lights must be much closer to be seen'],'sm')}
 </div>
 <div class="fig grow">${svg('0 0 1000 640',`<rect width="1000" height="640" rx="20" fill="#03060d"/>${starsSVG(90,1000,420,7)}
  <path d="M0 470 Q500 440 1000 470 L1000 640 L0 640 Z" fill="#0b0f16"/>
  ${Array.from({length:9},(_,i)=>{ const a0=-60+i*13.33, a1=a0+13.33, R=420, p=a=>[500+R*Math.sin(a*Math.PI/180), 600-R*Math.cos(a*Math.PI/180)]; const [x0,y0]=p(a0),[x1,y1]=p(a1);
    return `<path d="M500 600 L${x0.toFixed(0)} ${y0.toFixed(0)} A${R} ${R} 0 0 1 ${x1.toFixed(0)} ${y1.toFixed(0)}Z" fill="#ffc629" fill-opacity=".03" stroke="#ffc629" stroke-opacity=".3" stroke-width="2"><animate attributeName="fill-opacity" values=".03;.28;.03;.03" keyTimes="0;.04;.11;1" dur="9s" begin="${i}s" repeatCount="indefinite"/></path>`; }).join('')}
  <g opacity="0">${lamp(705,330,6,'#ff4b5f')}${lamp(745,330,6,'#2fe27f')}<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.66;.68;.77;.79;1" dur="9s" repeatCount="indefinite"/></g>
  <path d="M380 640 C380 590 440 575 500 575 C560 575 620 590 620 640Z" fill="#1d2126"/>`)}</div>
</div>
<div class="src">AIM 8-1-6b, 8-1-6c · PHAK p. 17-23 to 17-24, Fig. 17-18 &amp; 17-19 · drawing illustrative</div>`});

/* 9 ---------- OXYGEN ---------- */
S.push({ title:'Oxygen and Night Vision', part:'Night vision · altitude', tag:'K1', fx:'taxi',
notes:`AIM 8-1-2: a deterioration in night vision occurs at a cabin pressure altitude as low as 5,000 feet; for optimum protection pilots are encouraged to use supplemental oxygen above 10,000 feet during the day and above 5,000 feet at night. AFH p. 11-4: inflight exposure to low pressure without supplemental oxygen (above 10,000 feet during the day and above 5,000 feet at night) can result in hypoxia, which impairs visual performance; smokers may have a physiological altitude much higher than actual altitude. PHAK p. 17-24: without supplemental oxygen, night vision declines measurably above 4,000 feet pressure altitude, and visual acuity may not return for over an hour after descending. The slider is illustrative: watch the dim stars disappear first as you climb.`,
html:()=>`<div class="row">
 <div class="col" style="width:640px"><h2 class="t sm in">Night vision fades from about 5,000 ft cabin altitude</h2>
  ${card('5,000 ft · night','AIM: night vision deteriorates at a cabin altitude as low as 5,000 ft; oxygen encouraged above 5,000 ft at night','',3,'a')}
  ${card('10,000 ft · day','AIM and AFH: the day threshold for supplemental oxygen. PHAK: night vision declines measurably above 4,000 ft','',4,'b')}
  <div class="in d5"><div class="read">Altitude: <span id="alt" class="mono y">0</span> ft MSL</div><input type="range" id="al" min="0" max="14000" step="500" value="0" aria-label="Altitude"></div>
 </div>
 <div class="fig grow"><canvas id="oc" style="border-radius:22px"></canvas></div>
</div>
<div class="src">AIM 8-1-2 · AFH p. 11-4 · PHAK p. 17-24 · slider is illustrative</div>`,
init(el,k){ const c=el.querySelector('#oc'), g=c.getContext('2d'); c.width=c.parentNode.clientWidth; c.height=c.parentNode.clientHeight; const W=c.width,H=c.height, st=starCanvas(c,380,21), s=el.querySelector('#al'), o=el.querySelector('#alt');
  const draw=()=>{ const a=+s.value; o.textContent=a.toLocaleString('en-US'); const loss=Math.max(0,(a-5000)/9000); g.fillStyle='#02040a'; g.fillRect(0,0,W,H);
    for(const t of st){ if(t[3]<loss*1.1) continue; g.globalAlpha=(.25+.7*t[3])*(1-loss*.5); g.fillStyle='#f6f3ec'; g.beginPath(); g.arc(t[0],t[1],t[2]*.8,0,7); g.fill(); }
    g.globalAlpha=1; g.filter='none'; g.fillStyle='#ffc629'; g.font='700 26px Overpass Mono, monospace'; g.fillText(a>=5000?'NIGHT: O₂ RECOMMENDED':'', 30, H-30); };
  k.on(s,'input',draw); draw(); }
});

/* 10 ---------- PROTECTION ---------- */
S.push({ title:'Protecting Night Vision', part:'Night vision · maintaining night vision effectiveness', tag:'K5', fx:'taxi',
notes:`K5, methods for maintaining night vision effectiveness. Before the flight: PHAK p. 17-24, wear neutral density (N-15) sunglasses in bright sunlight when a night flight is scheduled; AFH p. 11-4, sunglasses aid dark adaptation, which prolonged bright sunlight delays. Paragon (Night Flight Task A, p. 190): avoid bright lights at least 30 minutes before a night flight. AIM 8-1-6b: complete dark adaptation needs at least 30 minutes of total darkness; a moderate degree can be reached within 20 minutes under dim red cockpit lighting, but red light severely distorts colors, especially on charts, so use it only where optimum outside night vision is necessary; white cockpit lighting must be available for map and instrument reading. Any degree of adaptation is lost within a few seconds of viewing a bright light: close one eye when using a light. Dark adaptation is impaired by cabin altitudes above 5,000 feet, carbon monoxide from smoking and exhaust fumes, vitamin A deficiency and prolonged bright sunlight (AIM). AFH p. 11-4 adds self-imposed stresses: self-medication, alcohol (including hangover), tobacco, hypoglycemia, sleep deprivation and fatigue, extreme emotional upset. In flight: PHAK p. 17-24, keep flight deck lighting as low as possible, turn away from high-intensity lighting areas and fly in their periphery, use a dim white flashlight for maps and checklists.`,
html:()=>`<h2 class="t sm in">Protect night vision before and during the flight</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px;flex:1">
${[['Before the flight','N-15 sunglasses in bright sun; avoid bright lights for 30 min before a night flight (Paragon)','y'],['Give it time','At least 30 min of total darkness for complete adaptation; dim red light gives a moderate degree in about 20 min','g'],['Bright lights','Adaptation is lost within seconds: close one eye; turn away from brightly lit areas','r'],['Flight deck lighting','As low as possible; red only where outside vision matters most (it distorts chart colors); dim white for charts','a'],['What impairs it','Cabin altitude above 5,000 ft, carbon monoxide, lack of vitamin A, prolonged bright sunlight','b'],['Self-imposed stress','Self-medication, alcohol and hangover, tobacco, hypoglycemia, fatigue, emotional upset','w']].map(([h,p,c],i)=>card(h,p,'',Math.min(8,i+1),c)).join('')}
</div>
<div class="src">AIM 8-1-6b · AFH p. 11-4 · PHAK p. 17-24 · Paragon Standards Manual P100i V1.6, Night Flight Task A, p. 190</div>`});

/* ---------- PART 2 ---------- */
S.push(Object.assign(divider('PART 2','NIGHT','ILLUSIONS','K7 visual illusions at night · Black hole · Autokinesis · False horizon · Ground lighting · Haze &amp; fog · Size-distance · Reversible perspective · Fixation · Flicker vertigo'),{fx:'fog',notes:`Part two, K7. Visual illusions are especially hazardous because pilots rely on their eyes for correct information; darkness or low visibility increases susceptibility to error (AFH p. 11-4). PHAK p. 17-26: anticipating and maintaining awareness of night illusions is usually the best way to avoid them.`}));

/* 11 ---------- BLACK HOLE ---------- */
S.push({ title:'Black-Hole Approach', part:'Night illusions · featureless terrain', tag:'K7', fx:'fog',
notes:`AFH p. 11-5, featureless terrain illusion: a black-hole approach occurs when the landing is made over water or nonlighted terrain where the runway lights are the only source of light. Without peripheral cues the runway can seem out of position (downsloping or upsloping), and in the worst case the airplane lands short. If an electronic glideslope or VASI is available, use it; if not, the flight instruments help maintain orientation and a normal approach. Any time position relative to the runway or altitude is in doubt, go around. PHAK p. 17-10 and AIM 8-1-5: the absence of ground features creates the illusion of being higher than you are, so the pilot who does not recognize it flies a lower approach. AFH p. 11-10: monitoring the altimeter prevents flying too low for the distance from the airport. Press "Turn on the lights" to reveal the terrain and obstacle the pilot could not see.`,
html:()=>`<h2 class="t sm in">Over a dark area you feel high, so you fly too low</h2>
<div class="fig">${svg('0 0 1700 600',`<rect width="1700" height="600" rx="20" fill="#02040a"/>${starsSVG(70,1700,300,13)}
 <g id="terr" style="opacity:0;transition:opacity 1s"><path d="M0 500 Q300 470 600 495 Q900 520 1230 500 L1700 505 L1700 600 L0 600Z" fill="#1d2a1f"/><path d="M960 500 L1000 420 L1040 500Z" fill="#2a3424"/><circle cx="1000" cy="416" r="6" fill="#ff2b2b"/>${txt(1000,395,'OBSTACLE',{s:22,c:'#ff4b5f'})}</g>
 <rect x="1230" y="497" width="420" height="8" fill="#14171c"/>${Array.from({length:15},(_,i)=>lamp(1240+i*28,500,3.5,'#f6f3ec')).join('')}${lamp(1232,500,5,'#2fe27f')}
 ${Array.from({length:30},(_,i)=>lamp(1560+(i*37)%140,420+(i*53)%80,2.5,'#ffd28a')).join('')}
 <path d="M40 120 L1235 500" stroke="#2fe27f" stroke-width="4" stroke-dasharray="16 12" fill="none"/>
 <path id="bhp" d="M40 120 C400 300 700 455 1000 460 C1100 462 1180 480 1235 500" stroke="#ffb200" stroke-width="4" fill="none"/>
 <g><animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path="M40 120 C400 300 700 455 1000 460 C1100 462 1180 480 1235 500"/>${plane(0,0,90,1.4,'#ffb200')}</g>
 ${txt(400,190,'Actual glidepath',{s:26,c:'#2fe27f'})}${txt(560,470,'What the illusion makes you fly',{s:26,c:'#ffb200'})}`)}</div>
<div class="row" style="flex:none;gap:22px;align-items:stretch;margin-top:18px">
 ${card('Condition','Dark water, unlit terrain or snow','',3)}${card('Illusion → result','You feel high, so you fly too low','',4,'a')}${card('Fix','Glideslope or VASI/PAPI, flight instruments, altimeter vs. distance; in doubt, go around','',5,'g')}
 <div class="ctl in d6"><button class="btn" id="lights">Turn on the lights</button></div>
</div>
<div class="src">AFH p. 11-5 · PHAK p. 17-10 · AIM 8-1-5 · drawing illustrative</div>`,
init(el,k){ const t=el.querySelector('#terr'), b=el.querySelector('#lights'); k.on(b,'click',()=>{ const on=t.style.opacity!=='1'; t.style.opacity=on?1:0; b.classList.toggle('on',on); b.textContent=on?'Back to darkness':'Turn on the lights'; }); }
});

/* 12-14 ---------- ILLUSION PANELS ---------- */
const ill = (d,name,what,res,inner,lab) => `<div class="card in d${d}" style="display:flex;flex-direction:column;gap:12px"><div style="height:240px;position:relative">${svg('0 0 460 240',`<rect width="460" height="240" rx="14" fill="#03060d" stroke="#262b33"/>${inner}`,`style="position:absolute;inset:0;width:100%;height:100%" aria-label="${lab}"`)}</div><h3 class="y" style="margin:6px 0 0">${name}</h3><p>${what}</p><p><b class="a">Result:</b> ${res}</p></div>`;
S.push({ title:'Autokinesis, False Horizon, Ground Lighting', part:'Night illusions', tag:'K7', fx:'fog',
notes:`Autokinesis (PHAK p. 17-26): staring at a single point of light against a dark background for more than a few seconds; apparent movement begins in about 8 to 10 seconds. Prevent it by focusing on objects at varying distances and not fixating on one light; visual scanning is the most important countermeasure, and a light should not be stared at for more than 10 seconds. AFH p. 11-4: the disoriented pilot could lose control trying to align the airplane with the false movement. False horizon (AFH p. 11-4, PHAK p. 17-8): ground lights hard to tell from stars, geometric patterns of ground lights, an aurora borealis or a sloping cloud formation; flying toward a shoreline, shore lights can be mistaken for stars (PHAK p. 17-26). Ground lighting (AFH p. 11-5, AIM 8-1-5): lights along a road or on a moving train can be mistaken for runway and approach lights; bright runway and approach lights with few lights around them create the illusion of less distance, and the pilot flies a higher approach.`,
html:()=>`<h2 class="t sm in">With few references, the brain invents motion and horizons</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;flex:1">
${ill(2,'Autokinesis','A stationary light, stared at, seems to move (in about 8–10 s).','you “correct” for motion that isn’t there',`<circle cx="230" cy="120" r="9" fill="#f6f3ec"><animateMotion path="M0 0 C34 -16 44 22 12 30 C-22 36 -40 -6 0 0Z" dur="6s" repeatCount="indefinite"/></circle><circle cx="230" cy="120" r="56" fill="none" stroke="#ffc629" stroke-dasharray="6 8" stroke-width="2"/>`,'A single light that seems to wander')}
${ill(3,'False horizon','Sloping clouds, ground-light patterns or stars pass for the horizon.','a dangerous attitude to match it',`<path d="M0 150H460" stroke="#2fe27f" stroke-width="2" stroke-dasharray="8 8"/><path d="M0 70 Q230 120 460 175 L460 240 L0 240Z" fill="#101624"/>${Array.from({length:11},(_,i)=>`<circle cx="${20+i*42}" cy="${74+i*9.5}" r="3.5" fill="#ffd28a"/>`).join('')}<g transform="translate(230 70)"><g><animateTransform attributeName="transform" type="rotate" values="0;9;9;0" keyTimes="0;.4;.8;1" dur="6s" repeatCount="indefinite"/><rect x="-80" y="-4" width="160" height="8" rx="4" fill="#ffb200"/><circle r="15" fill="#ffb200"/></g></g>`,'A sloping line of lights taken as the horizon')}
${ill(4,'Ground lighting','Roads and trains look like runways; bright, isolated runway lights look closer.','a wrong “runway”, or a higher approach',`<rect x="300" y="170" width="140" height="10" fill="#14171c"/>${Array.from({length:10},(_,i)=>`<circle cx="${305+i*15}" cy="175" r="3" fill="#f6f3ec"/>`).join('')}${Array.from({length:13},(_,i)=>`<circle cx="${20+i*20}" cy="${200-i*7}" r="3.5" fill="#ffd28a"><animate attributeName="opacity" values="1;.4;1" dur="3s" begin="${(i*.2).toFixed(1)}s" repeatCount="indefinite"/></circle>`).join('')}`,'A road of lights that looks like a runway')}
</div>
<div class="src">PHAK p. 17-8, 17-26 · AFH p. 11-4 to 11-5 · AIM 8-1-5</div>`});

S.push({ title:'Haze, Size-Distance, Reversible Perspective', part:'Night illusions', tag:'K7', fx:'fog',
notes:`Haze (PHAK p. 17-10, AIM 8-1-5): atmospheric haze creates the illusion of being at a greater distance and height from the runway, so the pilot tends to be low on the approach. Fog: flying into fog creates an illusion of pitching up, and pilots who do not recognize it often steepen the approach abruptly. Size-distance (PHAK p. 17-27): a light increasing or decreasing in brightness may be interpreted as approaching or retreating. Reversible perspective (PHAK p. 17-26 to 17-27): at night an aircraft may appear to be moving away when it is in fact approaching, often when flying parallel to another's course. To determine its direction, observe its lights and their position relative to the horizon: if the intensity increases, it is approaching; if the lights dim, it is moving away. Position-light reading comes in part five (K9).`,
html:()=>`<h2 class="t sm in">Haze, brightness and perspective distort distance at night</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;flex:1">
${ill(2,'Haze &amp; fog','Haze: lights look farther. Fog: feels like pitching up.','haze → low; fog → steep, abrupt',`<rect width="460" height="240" rx="14" fill="#2a3140" opacity=".55"/>${Array.from({length:9},(_,i)=>`<circle cx="${120+i*28}" cy="170" r="7" fill="#f6f3ec" opacity=".35"/>`).join('')}`,'Runway lights blurred by haze')}
${ill(3,'Size-distance','A brighter or dimmer light looks closer or farther.','misjudged closure',`<circle cx="230" cy="120" r="12" fill="#ffd28a"><animate attributeName="r" values="6;24;6" dur="5s" repeatCount="indefinite"/></circle>`,'A light that grows and shrinks')}
${ill(4,'Reversible perspective','Traffic seems to move away while it approaches.','missed conflict: brighter lights mean it is approaching',`<g transform="translate(230 120)"><rect x="-100" y="-5" width="200" height="10" rx="5" fill="#2a3a55"/><circle cx="-100" r="9" fill="#2fe27f"/><circle cx="100" r="9" fill="#ff4b5f"/><circle cy="-22" r="7" fill="#f6f3ec"/></g>`,'Aircraft seen head-on: green on your left, red on your right')}
</div>
<div class="src">PHAK p. 17-10, 17-26 to 17-27 · AIM 8-1-5</div>`});

S.push({ title:'Fixation and Flicker Vertigo', part:'Night illusions', tag:'K7', fx:'fog',
notes:`Fascination (fixation), PHAK p. 17-27: pilots ignore orientation cues and fix their attention on a goal or object; students do it on the instruments or while landing. At night it is especially dangerous because ground-closure rates are hard to judge. Flicker vertigo: PHAK p. 17-27 gives a light flickering between 4 and 20 cycles per second, producing nausea, vomiting and vertigo, rarely convulsions and unconsciousness; proper scanning at night prevents it. AFH p. 11-4 gives 1 to 20 hertz for a flickering light in the flight deck, anticollision lights or other aircraft lights; pilots should try to eliminate or screen out the light source. 14 CFR 91.209(b): the anticollision lights need not be lighted when the PIC determines that, because of operating conditions, it is in the interest of safety to turn them off. The P100i POH (p. 7-37) warns that anticollision (strobe) lights should not be operating in cloud, fog or haze, since reflected light can produce spatial disorientation. The demo prop turns slowly on purpose. For every illusion: PHAK p. 17-10, anticipate them, consult airport diagrams and the Chart Supplement, refer to the altimeter, use VASI/PAPI or an electronic glideslope.`,
html:()=>`<h2 class="t sm in">Keep the eyes moving and believe the instruments</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;flex:1">
${ill(2,'Fixation','One light holds your eyes; the rest drops out.','lost orientation, missed traffic',`<circle cx="230" cy="120" r="10" fill="#f6f3ec"/>${[34,62,90].map(r=>`<circle cx="230" cy="120" r="${r}" fill="none" stroke="#ffc629" stroke-opacity="${(.7-r/200).toFixed(2)}" stroke-width="2"/>`).join('')}<rect x="14" y="14" width="432" height="212" rx="12" fill="none" stroke="#000" stroke-width="70" opacity=".8"/>`,'Tunnel vision on one light')}
${ill(3,'Flicker vertigo','A light flickering <b>4 to 20 times a second</b> (PHAK).','nausea, vertigo, rarely worse',`<circle cx="230" cy="120" r="96" fill="#ffd28a" opacity=".15"/><g transform="translate(230 120)"><g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="4s" repeatCount="indefinite"/><rect x="-7" y="-96" width="14" height="192" rx="7" fill="#5b6b84"/></g><circle r="13" fill="#2a3a55"/></g>`,'A propeller turning in front of a bright light')}
<div class="card in d4" style="border-color:#2fe27f88"><h3 class="g">Countermeasures</h3>${pts(['Keep the scan moving; trust the instruments','Screen out a flickering light source','PIC may turn anticollision lights off in the interest of safety (91.209(b))','POH: no strobes in cloud, fog or haze','Anticipate illusions on every approach'],'sm')}</div>
</div>
<div class="src">PHAK p. 17-10, 17-27 · AFH p. 11-4 · 14 CFR 91.209(b) · POH VB-2960 p. 7-37</div>`});

/* ---------- PART 3 ---------- */
S.push(Object.assign(divider('PART 3','USE OF','INSTRUMENTS','K6 use of instruments to verify the aircraft attitude at night · Cross-check · Division of attention'),{notes:`Part three, K6. AFH p. 11-8: the most noticeable difference between day and night flying is the limited outside visual references, so the flight instruments should be used to a greater degree, particularly on night takeoffs and climbs.`}));

/* six-pack helper */
function sixPack(id='sp'){ const P=[[150,150,'asi'],[450,150,'ai'],[750,150,'alt'],[150,440,'tc'],[450,440,'hi'],[750,440,'vsi']];
  const L={asi:'AIRSPEED',ai:'ATTITUDE',alt:'ALTIMETER',tc:'TURN COORD.',hi:'HEADING',vsi:'VERT. SPEED'};
  return P.map(([x,y,kd])=>{ let g=`<g id="${id}-${kd}"><circle cx="${x}" cy="${y}" r="118" fill="#0d1117" stroke="#2a3038" stroke-width="8"/>`;
    if(kd==='ai') g+=`<clipPath id="${id}c"><circle cx="${x}" cy="${y}" r="110"/></clipPath><g clip-path="url(#${id}c)"><g><animateTransform attributeName="transform" type="rotate" values="-8 ${x} ${y};8 ${x} ${y};-8 ${x} ${y}" dur="8s" repeatCount="indefinite"/><rect x="${x-200}" y="${y-200}" width="400" height="200" fill="#1e4e8c"/><rect x="${x-200}" y="${y}" width="400" height="200" fill="#5a3a1c"/><path d="M${x-200} ${y}H${x+200}" stroke="#fff" stroke-width="3"/></g></g><path d="M${x-62} ${y}H${x-18}L${x} ${y+14}L${x+18} ${y}H${x+62}" stroke="#ffc629" stroke-width="7" fill="none"/>`;
    else { g+=Array.from({length:12},(_,i)=>{const a=i/12*6.283; return `<path d="M${(x+100*Math.cos(a)).toFixed(0)} ${(y+100*Math.sin(a)).toFixed(0)}L${(x+86*Math.cos(a)).toFixed(0)} ${(y+86*Math.sin(a)).toFixed(0)}" stroke="#ece8df" stroke-width="3"/>`;}).join('');
      g+= kd==='tc' ? `<g><animateTransform attributeName="transform" type="rotate" values="-6 ${x} ${y};6 ${x} ${y};-6 ${x} ${y}" dur="8s" repeatCount="indefinite"/><rect x="${x-76}" y="${y-5}" width="152" height="10" rx="5" fill="#ece8df"/><circle cx="${x}" cy="${y}" r="14" fill="#ece8df"/></g>`
        : `<g><animateTransform attributeName="transform" type="rotate" values="${kd==='vsi'?'-90':kd==='alt'?'40':'-30'} ${x} ${y};${kd==='vsi'?'-70':kd==='alt'?'60':'15'} ${x} ${y};${kd==='vsi'?'-90':kd==='alt'?'40':'-30'} ${x} ${y}" dur="7s" repeatCount="indefinite"/><path d="M${x} ${y}V${y-92}" stroke="#ffb200" stroke-width="7" stroke-linecap="round"/></g><circle cx="${x}" cy="${y}" r="10" fill="#ece8df"/>`; }
    return g+`</g>`+txt(x,y+148,L[kd],{s:20,c:'#8f949c',mono:true}); }).join(''); }

/* 15 ---------- FLIGHT INSTRUMENTS ---------- */
S.push({ title:'Flight Instruments', part:'Instruments · verifying attitude', tag:'K6', fx:'taxi',
notes:`AFH p. 11-8 to 11-9: after liftoff the darkness often makes it difficult to tell whether the airplane is getting closer to or farther from the surface. The attitude indicator, VSI and altimeter should all indicate a positive climb, at best climb airspeed; pitch and bank adjustments are made by reference to the attitude and heading indicators, and turns should wait until a safe maneuvering altitude. On approach (AFH p. 11-10) more dependence is placed on the instruments, particularly the altimeter and airspeed indicator, and the altimeter and VSI are constantly cross-checked against the position on base and final. In the P100i these instruments are on the Garmin G3X Touch PFD, with the Garmin G5 standby instrument (POH 7.23, p. 7-37); the drawing shows the generic six-instrument layout the IFH uses to teach the cross-check. Paragon (Night Flight Task C, p. 192): after takeoff, as visual references to the ground are lost, transfer attention to the flight instruments. Press "Lose the horizon" to show what happens to the outside picture over a dark area.`,
html:()=>`<div class="row">
 <div class="col" style="width:600px;gap:16px"><h2 class="t sm in" style="margin-bottom:6px">Verify attitude on the instruments</h2>
  ${card('After liftoff','Attitude indicator, VSI and altimeter show a positive climb; no turns until a safe altitude','',2)}
  ${card('On the approach','Cross-check altimeter and VSI against the position on base and final','',3,'g')}
  ${call('POH · P100i','G3X Touch PFD with the <b>G5 standby instrument</b>. Preflight: “Panel Lighting (Night Flight) ... VERIFY OPERATION”.','poh',4)}
  <div class="ctl in d5"><button class="btn" id="lose">Lose the horizon</button></div>
 </div>
 <div class="col grow" style="gap:16px">
  <div id="win" style="height:200px;border-radius:18px;overflow:hidden;position:relative;background:linear-gradient(#0f1a2b 55%,#0b0f16 55%);transition:filter 1s"><div style="position:absolute;left:0;right:0;top:55%;height:2px;background:#78a6ff"></div></div>
  <div class="fig grow">${svg('0 0 900 620',sixPack())}</div>
 </div>
</div>
<div class="src">AFH p. 11-8 to 11-10 · POH VB-2960 p. 4-3, 7-37 · Paragon Night Flight Task C, p. 192 · generic panel drawing (IFH layout)</div>`,
init(el,k){ const w=el.querySelector('#win'), b=el.querySelector('#lose'); k.on(b,'click',()=>{ const on=!b.classList.contains('on'); b.classList.toggle('on',on); w.style.filter=on?'brightness(.08)':'none'; b.textContent=on?'Restore the horizon':'Lose the horizon'; }); }
});

/* 16 ---------- INSTRUMENT SCAN ---------- */
const SCANS={ radial:{n:'Selected radial cross-check',seq:['ai','asi','ai','alt','ai','vsi','ai','hi','ai','tc','ai'],d:'Start at the attitude indicator, out to one instrument, back to it. The attitude indicator gets 80–90% of the time.'},
  inv:{n:'Inverted-V cross-check',seq:['ai','tc','ai','vsi','ai'],d:'Attitude indicator down to the turn coordinator, back up, down to the VSI, back up.'},
  rect:{n:'Rectangular cross-check',seq:['asi','ai','alt','vsi','hi','tc','asi'],d:'Around the top row, then the bottom. Equal weight to every instrument, so slower to catch attitude changes.'} };
const SPP={asi:[150,150],ai:[450,150],alt:[750,150],tc:[150,440],hi:[450,440],vsi:[750,440]};
S.push({ title:'Instrument Scan', part:'Instruments · cross-check', tag:'K6', fx:'taxi',
notes:`The Instrument Flying Handbook describes several cross-check patterns. Selected radial: start at the attitude indicator, out to one instrument, back to it; the attitude indicator gets about 80 to 90 percent of the time. Inverted-V: attitude indicator down to the turn coordinator, back up, down to the VSI, back up. Rectangular: around the panel; it gives every instrument equal time and is slower to catch an attitude change. Click each pattern to see the eye path. Common errors: fixation, omission and emphasis.`,
html:()=>`<div class="row">
 <div class="col" style="width:600px"><h2 class="t sm in">Cross-check the instruments in a set pattern</h2>
  <div class="ctl in d1" style="flex-direction:column;align-items:stretch">${Object.entries(SCANS).map(([k,v],i)=>`<button class="btn ${i?'':'on'}" data-s="${k}" style="text-align:left">${v.n}</button>`).join('')}</div>
  <p class="lead in d2" id="scd" style="font-size:28px">${SCANS.radial.d}</p>
  <div class="card in d3"><h3 class="r">Common scan errors</h3><p><b>Fixation</b> on one instrument · <b>Omission</b> of an instrument · <b>Emphasis</b> on one instead of the combination</p></div>
 </div>
 <div class="fig grow">${svg('0 0 900 620',sixPack('sc')+`<path id="scp" fill="none" stroke="#2fe27f" stroke-width="6" stroke-linejoin="round" opacity=".7"/><circle id="scd0" r="16" fill="#2fe27f" opacity=".9"/>`)}</div>
</div>
<div class="src">IFH FAA-H-8083-15B p. 6-11 to 6-13, Fig. 6-17 to 6-19 · drawing illustrative</div>`,
init(el,k){ const p=el.querySelector('#scp'), dot=el.querySelector('#scd0'), d=el.querySelector('#scd'); let seq=SCANS.radial.seq, t0=performance.now();
  const set=s=>{ seq=SCANS[s].seq; d.textContent=SCANS[s].d; p.setAttribute('d','M'+seq.map(q=>SPP[q].join(' ')).join(' L')); t0=performance.now(); el.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s===s)); };
  el.querySelectorAll('[data-s]').forEach(b=>k.on(b,'click',()=>set(b.dataset.s))); set('radial');
  k.raf(t=>{ const seg=Math.max(0,(t-t0)/700), i=Math.floor(seg)%(seq.length-1), f=Math.min(1,(seg%1)*1.8), a=SPP[seq[i]], b=SPP[seq[i+1]]; dot.setAttribute('cx',a[0]+(b[0]-a[0])*f); dot.setAttribute('cy',a[1]+(b[1]-a[1])*f); }); }
});

/* 17 ---------- DIVISION OF ATTENTION ---------- */
S.push({ title:'Division of Attention', part:'Instruments · dividing attention', tag:'K6', fx:'taxi',
notes:`Night flying is a constant split between inside and outside. AFH p. 11-8: use the flight instruments to a greater degree at night. AIM 8-1-6c: studies show that time on visual tasks inside the cabin should be no more than 1/4 to 1/3 of the scan time outside, or no more than 4 to 5 seconds on the panel for every 16 seconds outside. AIM 8-1-8g: studying maps, checklists and manuals before flight and organizing cockpit materials reduces the time spent looking at them in flight, which leaves more scan time. Right after takeoff over a dark area, the eyes stay on the attitude indicator, VSI and altimeter until the climb is established (AFH p. 11-9), then go back into a regular inside-outside cycle.`,
html:()=>`<h2 class="t sm in">Share the time: about <span style="white-space:nowrap">4–5 s</span> inside for every 16 s outside</h2>
<div class="fig" style="flex:none;height:170px">${svg('0 0 1700 170',`<rect x="0" y="55" width="1700" height="60" rx="30" fill="#15181c"/><rect x="0" y="55" width="1300" height="60" rx="30" fill="#2fe27f" opacity=".15"/><rect x="1300" y="55" width="400" height="60" rx="30" fill="#ffc629" opacity=".18"/>
 <g><animateMotion path="M120 85 L1200 85 L1600 85 L120 85" keyTimes="0;.6;.85;1" keyPoints="0;.6;.85;1" calcMode="linear" dur="9s" repeatCount="indefinite"/><ellipse rx="54" ry="32" fill="#0c0e11" stroke="#f6f3ec" stroke-width="5"/><circle r="16" fill="#f6f3ec"/></g>
 ${txt(650,155,'OUTSIDE · ABOUT 16 S',{s:26,c:'#2fe27f',mono:true})}${txt(1500,155,'INSIDE · 4–5 S',{s:26,c:'#ffc629',mono:true})}`)}</div>
<div class="row" style="gap:28px;margin-top:24px">
 <div class="card in d2" style="flex:1"><h3 class="g">Outside</h3>${pts(['Traffic: read the position lights','Clouds and restrictions to visibility, hard to see at night','Airport, runway and lighted checkpoints'],'sm')}</div>
 <div class="card in d3" style="flex:1"><h3 class="y">Inside</h3>${pts(['Attitude, altitude and heading on the instruments','Engine instruments and fuel','Charts and checklists: organized before flight to save scan time'],'sm')}</div>
</div>
<div class="src">AIM 8-1-6c, 8-1-8g · AFH p. 11-8 to 11-9 · timing bar illustrative</div>`});

/* ---------- PART 4 ---------- */
S.push(Object.assign(divider('PART 4','LIGHTING','SYSTEMS','K2 lighting systems identifying airports, runways, taxiways and obstructions, and pilot controlled lighting'),{notes:`Part four, K2. AFH p. 11-6: lighted airports away from congested areas are readily identified by the lights outlining the runways; airports near or within large cities are often difficult to identify because their lights blend with the city lights, so know the exact location of the airport relative to the city and its lighting pattern. Before a night flight, check the availability and status of the lighting at the destination: aeronautical charts, the Chart Supplement and NOTAMs.`}));

/* 18 ---------- BEACONS ---------- */
const BEA={land:{n:'Civil land airport',c:['#f6f3ec','#2fe27f'],t:'White · green'},water:{n:'Water airport',c:['#f6f3ec','#ffd21f'],t:'White · yellow'},heli:{n:'Heliport',c:['#2fe27f','#ffd21f','#f6f3ec'],t:'Green · yellow · white'},mil:{n:'Military airport',c:['#f6f3ec','#f6f3ec','#2fe27f'],t:'Two quick white · green'}};
S.push({ title:'Airport Beacons', part:'Lighting · identifying airports', tag:'K2', fx:'beacon',
notes:`Rotating beacons identify the airport at night. Civil land airports alternate white and green. Water airports, white and yellow. Heliports, green, yellow and white. Military airports show two quick white flashes between greens. Click each type to see it sweep. Beacons are normally operated from dusk until dawn (PHAK Chapter 14). In Class B, C, D or E surface areas, a beacon on in daylight often indicates ground visibility less than 3 miles and/or a ceiling less than 1,000 feet. There is no regulatory requirement for daylight operation, so don't rely solely on the beacon to decide IFR or VFR: that's your preflight responsibility (AIM 2-1-9).`,
html:()=>`<div class="row">
 <div class="col" style="width:640px"><h2 class="t sm in">The beacon’s colors tell you what kind of airport it is</h2>
  <div class="ctl in d1" style="flex-direction:column;align-items:stretch">${Object.entries(BEA).map(([k,v],i)=>`<button class="btn ${i?'':'on'}" data-b="${k}" style="text-align:left;display:flex;justify-content:space-between"><span>${v.n}</span><span class="mono" style="font-size:20px;opacity:.8">${v.t}</span></button>`).join('')}</div>
  <div class="card in d3"><h3 class="a">Daytime beacon</h3><p>In Class B, C, D or E surface areas it often means visibility under 3 mi and/or ceiling under 1,000 ft. No rule requires it: never rely on it alone.</p></div>
 </div>
 <div class="fig grow"><canvas id="bc" style="border-radius:22px"></canvas></div>
</div>
<div class="src">AIM 2-1-9 · PHAK p. 14-16 · AFH p. 11-7</div>`,
init(el,k){ const c=el.querySelector('#bc'), g=c.getContext('2d'); c.width=c.parentNode.clientWidth; c.height=c.parentNode.clientHeight; const W=c.width,H=c.height, st=starCanvas(c,160,4); let cur=BEA.land;
  el.querySelectorAll('[data-b]').forEach(b=>k.on(b,'click',()=>{ cur=BEA[b.dataset.b]; el.querySelectorAll('[data-b]').forEach(x=>x.classList.toggle('on',x===b)); }));
  k.raf(t=>{ g.fillStyle='#02040a'; g.fillRect(0,0,W,H); for(const s of st){ g.globalAlpha=.4*s[3]+.2; g.fillStyle='#f6f3ec'; g.fillRect(s[0],s[1]*.7,2,2);} g.globalAlpha=1;
    const cx=W/2, cy=H*.62, n=cur.c.length, ang=(t/1000)*(2*Math.PI/6);
    for(let i=0;i<n;i++){ const a=ang+i*2*Math.PI/n; const col=cur.c[i]; const gr=g.createRadialGradient(cx,cy,0,cx,cy,W); gr.addColorStop(0,col+'aa'); gr.addColorStop(1,col+'00'); g.fillStyle=gr; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,W,a-.09,a+.09); g.fill(); }
    g.fillStyle='#1d2126'; g.fillRect(cx-16,cy,32,H-cy); g.fillStyle='#ffd28a'; g.beginPath(); g.arc(cx,cy,22,0,7); g.fill();
    g.fillStyle='#0b0f16'; g.fillRect(0,H*.9,W,H*.1); }); }
});

/* 19 ---------- RUNWAY & TAXIWAY LIGHTS ---------- */
S.push({ title:'Runway and Taxiway Lighting', part:'Lighting · runways and taxiways', tag:'K2', fx:'taxi',
notes:`Runway edge lights are white; on instrument runways the last 2,000 feet, or half the runway if shorter, are yellow, a caution zone. Threshold lights show green to arriving aircraft and the far end shows red. Runway end identifier lights (REIL) are a pair of synchronized flashing lights, one on each side of the runway threshold (AIM 2-1-3). Taxiways have blue edge lights and, where installed, green centerline lights. Runway guard lights flash yellow at the hold short. Simple rule: blue is taxiway, white is runway.`,
html:()=>`<h2 class="t sm in">Light colors tell you where you are on the airport</h2>
<div class="fig">${svg('0 0 1700 640',`<rect width="1700" height="640" rx="20" fill="#05080e"/>
 <rect x="120" y="150" width="1460" height="130" fill="#14171c"/>
 ${Array.from({length:24},(_,i)=>{const x=150+i*60, c=x>1580-60*7?'#ffd21f':'#f6f3ec'; return lamp(x,150,5,c)+lamp(x,280,5,c);}).join('')}
 ${Array.from({length:7},(_,i)=>lamp(112,162+i*18,6,'#2fe27f')).join('')}${Array.from({length:7},(_,i)=>lamp(1588,162+i*18,6,'#ff2b2b')).join('')}
 <g>${lamp(90,130,8,'#ffffff')}${lamp(90,300,8,'#ffffff')}<animate attributeName="opacity" values="1;.15;1" dur="2s" repeatCount="indefinite"/></g>
 <rect x="640" y="280" width="90" height="300" fill="#14171c"/>
 ${Array.from({length:8},(_,i)=>lamp(632,310+i*36,4.5,'#3d7dff')+lamp(738,310+i*36,4.5,'#3d7dff')).join('')}${Array.from({length:13},(_,i)=>lamp(685,300+i*22,3.5,'#2fe27f')).join('')}
 <g>${lamp(610,330,7,'#ffd21f')}${lamp(760,330,7,'#ffd21f')}<animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></g>
 ${txt(90,100,'REIL · synchronized flashing',{s:24,a:'start'})}${txt(520,120,'Edge · white',{s:24})}${txt(1380,120,'Instrument rwy: last 2,000 ft · yellow',{s:24,c:'#ffd21f'})}
 ${txt(150,330,'Threshold · green',{s:24,c:'#2fe27f',a:'start'})}${txt(1580,330,'End · red',{s:24,c:'#ff4b5f',a:'end'})}
 ${txt(790,345,'Runway guard · flashing yellow',{s:24,c:'#ffd21f',a:'start'})}${txt(790,420,'Taxiway edge · blue',{s:24,c:'#78a6ff',a:'start'})}${txt(790,470,'Taxiway centerline · green',{s:24,c:'#2fe27f',a:'start'})}`)}</div>
<p class="lead in d3" style="font-size:30px">Blue edge lights outline taxiways; white edge lights (yellow caution zone on instrument runways) outline runways.</p>
<div class="src">AIM 2-1-3, 2-1-4, 2-1-10 · PHAK p. 14-17 to 14-19 · AFH p. 11-7 · drawing not to scale</div>`});

/* 19b ---------- OBSTRUCTION LIGHTS ---------- */
S.push({ title:'Obstruction Lighting', part:'Lighting · obstructions', tag:'K2', fx:'taxi',
notes:`AIM 2-2-3: obstructions are marked and lighted to warn pilots during day and night. Aviation red obstruction lights: flashing red beacons (20 to 40 flashes per minute) and steady red lights at night, with orange and white paint for day. Medium intensity flashing white: day and twilight, reduced intensity at night. High intensity flashing white: daytime, reduced for twilight and night; the red lights and paint may be omitted. Dual lighting: red beacons and steady red lights at night, high intensity white in the day. AIM 2-2-3c and d: high intensity flashing white lights also mark supporting structures of transmission lines across rivers, chasms and gorges (middle, top, lower sequence, about 60 per minute) and tall structures such as chimneys and towers (40 per minute, all levels flashing together). AFH p. 11-7: beacons producing red flashes indicate obstructions or areas hazardous to air navigation; steady red lights mark obstructions on or near airports. Lighted obstructions also make good night checkpoints (AFH p. 11-8). The tower drawing blinks at an illustrative rate.`,
html:()=>`<div class="row">
 <div class="col" style="width:820px"><h2 class="t sm in">Red at night, white flashes by day: lights mark the obstacles</h2>
  ${card('Aviation red','Flashing red beacons and steady red lights at night; orange and white paint by day. Steady red lights mark obstructions on or near airports.','',2,'r')}
  ${card('High intensity flashing white','By day, reduced intensity at night. Tall towers and chimneys; transmission-line supports across rivers, chasms and gorges.','',3,'w')}
  ${card('Dual lighting','Red beacons and steady red lights at night, high intensity white by day.','',4,'a')}
 </div>
 <div class="fig grow">${svg('0 0 760 760',`<rect width="760" height="760" rx="20" fill="#03060d"/>${starsSVG(50,760,420,19)}
  <path d="M0 690 Q380 660 760 690 V760 H0Z" fill="#0b0f16"/>
  <path d="M250 690 L300 150 L350 690 M262 560 L338 560 M274 430 L326 430 M286 300 L314 300 M262 560 L326 430 M338 560 L274 430 M274 430 L314 300 M326 430 L286 300" stroke="#2a3140" stroke-width="5" fill="none"/>
  <g>${lamp(300,140,9,'#ff2b2b')}<animate attributeName="opacity" values="1;1;.08;.08" keyTimes="0;.45;.5;1" dur="2s" repeatCount="indefinite"/></g>
  ${lamp(276,430,6,'#ff3b3b')}${lamp(324,430,6,'#ff3b3b')}${lamp(264,560,6,'#ff3b3b')}${lamp(336,560,6,'#ff3b3b')}
  <path d="M520 690 V330 H560 V690" fill="#151a22" stroke="#2a3140" stroke-width="3"/>
  <g>${lamp(540,320,8,'#ffffff')}${lamp(540,500,7,'#ffffff')}<animate attributeName="opacity" values="1;.05;.05;1" keyTimes="0;.08;.92;1" dur="1.5s" repeatCount="indefinite"/></g>
  ${txt(300,100,'RED BEACON + STEADY RED',{s:22,c:'#ff4b5f'})}${txt(560,290,'FLASHING WHITE',{s:22})}`)}</div>
</div>
<div class="src">AIM 2-2-3 · AFH p. 11-7 to 11-8 · PHAK p. 14-19 · drawing and flash rates illustrative</div>`});

/* 20 ---------- PCL ---------- */
S.push({ title:'Pilot-Controlled Lighting', part:'Lighting · pilot controlled lighting', tag:'K2', fx:'taxi',
notes:`Many non-towered airports have pilot-controlled lighting. Key the mic seven times within five seconds for highest intensity, five times for medium or lower, three times for lowest. The AIM recommends keying seven times first so everything comes on at maximum, then stepping down. Lights stay on 15 minutes from the most recent activation, so re-key on final. The frequency is in the Chart Supplement, often the CTAF but not always (AIM 2-1-8). Click the mic button: count your clicks within five seconds and watch the runway respond. The 15-minute timer runs one second per minute.`,
html:()=>`<div class="row">
 <div class="col" style="width:620px"><h2 class="t sm in">Seven clicks in five seconds, then step down</h2>
  <div class="card in d1">${[['7×','Highest intensity'],['5×','Medium or lower'],['3×','Lowest intensity']].map(([a,b])=>`<div style="display:flex;gap:20px;align-items:center;margin:6px 0"><span style="font-size:52px;font-weight:900;color:#ffc629;width:90px">${a}</span><p>${b}</p></div>`).join('')}<p style="margin-top:8px">Within <b>5 seconds</b> · lights stay on <b>15 minutes</b> · start at 7, then step down</p></div>
  <button class="btn in d3" id="mic" style="min-height:110px;font-size:36px">🎙 Key the mic <span id="mc" class="mono y"></span></button>
  <div class="read in d4" id="pr">Demo: 7 clicks → highest intensity · click the mic to try</div>
 </div>
 <div class="fig grow"><canvas id="pc" style="border-radius:22px"></canvas></div>
</div>
<div class="src">AIM 2-1-8, TBL 2-1-3 · AFH p. 11-7 · PHAK p. 14-18 to 14-19 · timer demo: 1 s per minute</div>`,
init(el,k){ const c=el.querySelector('#pc'), g=c.getContext('2d'); c.width=c.parentNode.clientWidth; c.height=c.parentNode.clientHeight; const W=c.width,H=c.height;
  let clicks=0, win=null, lvl=1, left=15; const mc=el.querySelector('#mc'), pr=el.querySelector('#pr');
  k.on(el.querySelector('#mic'),'click',()=>{ if(!win){ win=performance.now(); clicks=0; } clicks++; mc.textContent='×'+clicks; });
  k.raf(t=>{ if(win && t-win>5000){ const n=clicks; win=null; mc.textContent=''; if(n>=7){lvl=1;left=15;} else if(n>=5){lvl=.6;left=15;} else if(n>=3){lvl=.3;left=15;} pr.textContent= n>=3? `${n} clicks → ${n>=7?'high':n>=5?'medium':'low'} intensity · 15:00 on the timer` : `${n} clicks: not enough, try again`; }
    if(left>0){ left-=1/60; if(left<=0){ left=0; lvl=0; pr.textContent='Timer ran out · lights off · key again'; } }
    g.fillStyle='#02040a'; g.fillRect(0,0,W,H); const hy=H*.3, vx=W/2, f=H*.65*100/60, P=(x,z)=>[vx+x*f/z, hy+60*f/z];
    g.fillStyle='#0d1015'; let a=P(-37,100),b=P(37,100),cc=P(37,1500),dd=P(-37,1500); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...cc); g.lineTo(...dd); g.fill();
    if(lvl>0){ for(let z=100; z<1500; z+=50){ for(const x of [-40,40]){ const p=P(x,z), r=Math.max(1.2,(4+lvl*6)*100/z); g.globalAlpha=lvl; const gr=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r*4); gr.addColorStop(0,'#fff6dd'); gr.addColorStop(1,'#fff6dd00'); g.fillStyle=gr; g.beginPath(); g.arc(p[0],p[1],r*4,0,7); g.fill(); } }
      for(let j=-6;j<=6;j++){ const p=P(j*6,100); g.fillStyle='#2fe27f'; g.beginPath(); g.arc(p[0],p[1],5*lvl+2,0,7); g.fill(); } g.globalAlpha=1;
      g.fillStyle='#ffc629'; g.font='700 30px Overpass Mono, monospace'; const m=Math.floor(left), s=Math.floor((left%1)*60); g.fillText(`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`, 30, H-30); } }); }
});

/* 21 ---------- PAPI ---------- */
const papiN = a => [2.5,2.833,3.167,3.5].filter(th=>a>th).length; // number of white lights
S.push({ title:'Precision Approach Path Indicator (PAPI)', part:'Lighting · glidepath', tag:'K2', fx:'taxi',
notes:`The PAPI is a row of two or four lights, normally on the left side of the runway. AIM figure 2-1-5: four white, high, more than 3.5 degrees. Three white, one red: slightly high, 3.2. Two and two: on the glidepath, 3 degrees. One white, three red: slightly low, 2.8. Four red: low, less than 2.5. Drag the slider to fly the approach and watch the lights change. It's the black-hole countermeasure: all red on a dark approach means you're heading for the terrain. Those angles are PHAK Figure 14-30, a PAPI for a typical 3-degree glide slope. AIM 2-1-2b: the PAPI typically gives obstruction clearance within 10 degrees of the extended centerline to 3.4 NM; descent using the PAPI should not begin until the aircraft is visually aligned with the runway, and any reduced clearance area or offset is noted in the Chart Supplement or NOTAMs.`,
html:()=>`<h2 class="t sm in">PAPI: two white and two red means on the glidepath</h2>
<div class="row">
 <div class="col" style="width:640px">
  <div class="card in d1" style="display:flex;flex-direction:column;align-items:center;gap:22px;padding:40px"><div id="pl" style="display:flex;gap:26px"></div><div class="read" id="ps" style="font-size:44px"></div></div>
  <div class="in d2"><div class="read">Glidepath angle: <span id="pa" class="mono y"></span></div><input type="range" id="pg" min="1.8" max="4.2" step="0.05" value="3" aria-label="Glidepath angle"></div>
  <p class="lead in d3" style="font-size:26px">4 white &gt;3.5° · 3 white 3.2° · 2 + 2 3° · 3 red 2.8° · 4 red &lt;2.5°</p>
 </div>
 <div class="fig grow">${svg('0 0 1000 620',`<rect width="1000" height="620" rx="20" fill="#03060d"/><path d="M0 560H1000V620H0Z" fill="#0b0f16"/><rect x="760" y="552" width="240" height="8" fill="#14171c"/>
  ${[2.5,2.833,3.167,3.5].map(a=>`<path d="M820 556 L${820-800} ${556-800*Math.tan(a*5*Math.PI/180)}" stroke="#ffffff" stroke-opacity=".12" stroke-width="2"/>`).join('')}
  <path d="M820 556 L20 ${556-800*Math.tan(15*Math.PI/180)}" stroke="#2fe27f" stroke-width="3" stroke-dasharray="12 10"/>
  <g id="pp">${plane(0,0,90,1.5,'#ffb200')}</g>`)}</div>
</div>
<div class="src">AIM 2-1-2b, Fig. 2-1-5 · PHAK p. 14-16 to 14-17, Fig. 14-30 (typical 3° glide slope) · side view not to scale</div>`,
init(el,k){ const s=el.querySelector('#pg'), pl=el.querySelector('#pl'), ps=el.querySelector('#ps'), pa=el.querySelector('#pa'), pp=el.querySelector('#pp');
  const up=()=>{ const a=+s.value, n=papiN(a); pa.textContent=a.toFixed(2)+'°'; pl.innerHTML=[0,1,2,3].map(i=>`<span style="width:76px;height:76px;border-radius:50%;background:${i<n?'#f6f3ec':'#ff3b3b'};box-shadow:0 0 30px ${i<n?'#f6f3ec':'#ff3b3b'}88"></span>`).join('');
    ps.textContent=['Too low','Slightly low','On glidepath','Slightly high','Too high'][n]; ps.style.color=n===2?'#2fe27f':n===0?'#ff4b5f':'#ffc629';
    const x=380, y=556-(820-x)*Math.tan(a*5*Math.PI/180); pp.setAttribute('transform',`translate(${x} ${y}) rotate(${a*5})`); };
  k.on(s,'input',up); up(); }
});

/* 22 ---------- VASI ---------- */
S.push({ title:'Visual Approach Slope Indicator (VASI)', part:'Lighting · glidepath', tag:'K2', fx:'taxi',
notes:`Two-bar VASI: each bar shows white above its beam and red below. Far bar red over near bar white means on glidepath: red over white, you're all right. White over white is high; red over red is low. Tri-color VASI is a single light: amber high, green on path, red low. Pulsating VASI: pulsing white above; on path is steady white or, on some systems, alternating red and white; steady red slightly below; pulsing red well below. Drag the slider to see all three react. Angles are illustrative.`,
html:()=>`<h2 class="t sm in">VASI: red over white, you’re all right</h2>
<div class="row" style="gap:26px">
 <div class="card in d1" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:18px"><h3 class="y">Two-bar VASI</h3><div id="v2" style="display:flex;flex-direction:column;gap:22px;margin:20px 0"></div><p id="v2t" class="read"></p></div>
 <div class="card in d2" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:18px"><h3 class="y">Tri-color VASI</h3><div id="v3" style="width:150px;height:150px;border-radius:50%;margin:20px 0"></div><p id="v3t" class="read"></p></div>
 <div class="card in d3" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:18px"><h3 class="y">Pulsating VASI</h3><div id="v4" style="width:150px;height:150px;border-radius:50%;margin:20px 0"></div><p id="v4t" class="read"></p></div>
</div>
<div class="in d4" style="margin-top:22px"><div class="read">Glidepath angle: <span id="va" class="mono y"></span> · <i style="font-weight:400;color:#8f949c">red over white, you’re all right</i></div><input type="range" id="vg" min="1.8" max="4.2" step="0.05" value="3" aria-label="Glidepath angle"></div>
<div class="src">PHAK p. 14-16 to 14-18, Fig. 14-29, 14-31, 14-32 · AIM 2-1-2d · angles illustrative</div>`,
init(el,k){ const s=el.querySelector('#vg'), v2=el.querySelector('#v2'), v3=el.querySelector('#v3'), v4=el.querySelector('#v4'); let anim=null;
  const bar=c=>`<span style="display:block;width:220px;height:46px;border-radius:23px;background:${c};box-shadow:0 0 28px ${c}88"></span>`;
  const up=()=>{ const a=+s.value; el.querySelector('#va').textContent=a.toFixed(2)+'°'; const W='#f6f3ec', R='#ff3b3b';
    const st2 = a>3.25?[W,W,'High · white over white']:a>=2.75?[R,W,'On path · red over white']:[R,R,'Low · red over red']; v2.innerHTML=bar(st2[0])+bar(st2[1]); el.querySelector('#v2t').textContent=st2[2];
    const st3 = a>3.25?['#ffb200','High · amber']:a>=2.75?['#2fe27f','On path · green']:['#ff3b3b','Low · red']; v3.style.background=st3[0]; v3.style.boxShadow=`0 0 40px ${st3[0]}`; el.querySelector('#v3t').textContent=st3[1];
    const st4 = a>3.25?[W,true,'Above · pulsing white']:a>=2.75?[W,false,'On path · steady white (or alternating red/white)']:a>=2.4?[R,false,'Slightly below · steady red']:[R,true,'Well below · pulsing red'];
    v4.style.background=st4[0]; v4.style.boxShadow=`0 0 40px ${st4[0]}`; el.querySelector('#v4t').textContent=st4[2]; if(anim){anim.cancel();anim=null;} if(st4[1]) anim=v4.animate([{opacity:1},{opacity:.15},{opacity:1}],{duration:1200,iterations:Infinity}); };
  k.on(s,'input',up); up(); }
});

/* ---------- PART 5 ---------- */
S.push(Object.assign(divider('PART 5','AIRPLANE &','PILOT GEAR','K3 airplane equipment and lighting · K9 traffic by position lights · K4 personal equipment · K5 charts and navigation · R1 inoperative equipment'),{notes:`Part five: what the regulations require the airplane to carry and light at night (K3), the P100i's own lights, how position lights let you read other traffic (K9), what goes in your own flight bag (K4), and how to prepare charts for night (K5).`}));

const topPlane = (sc=1) => `<g transform="scale(${sc})"><path d="M0 -150 C10 -150 14 -130 14 -100 L14 -20 L190 20 L190 40 L14 30 L14 110 L60 130 L60 145 L0 140 L-60 145 L-60 130 L-14 110 L-14 30 L-190 40 L-190 20 L-14 -20 L-14 -100 C-14 -130 -10 -150 0 -150 Z" fill="#1d2a40" stroke="#3a4e70" stroke-width="2"/>${lamp(-190,30,9,'#ff3b3b')}${lamp(190,30,9,'#2fe27f')}${lamp(0,142,8,'#f6f3ec')}<g>${lamp(0,10,8,'#ff2b2b')}<animate attributeName="opacity" values=".15;1;.15" dur="2s" repeatCount="indefinite"/></g></g>`;
const sector=(R,a0,a1,c)=>{ const p=a=>[R*Math.sin(a*Math.PI/180), -R*Math.cos(a*Math.PI/180)]; const [x0,y0]=p(a0),[x1,y1]=p(a1); return `<path d="M0 0 L${x0.toFixed(0)} ${y0.toFixed(0)} A${R} ${R} 0 0 1 ${x1.toFixed(0)} ${y1.toFixed(0)}Z" fill="${c}" opacity=".16"/>`; };

/* 23 ---------- AIRCRAFT LIGHTING ---------- */
S.push({ title:'Aircraft Lighting Rules', part:'Equipment · lighting requirements', tag:'K3', fx:'taxi',
notes:`14 CFR 91.209(a): during the period from sunset to sunrise no person may operate an aircraft unless it has lighted position lights, or park or move an aircraft in, or in dangerous proximity to, a night flight operations area of an airport unless it is clearly illuminated, has lighted position lights, or is in an area marked by obstruction lights. 91.209(b): an aircraft equipped with an anticollision light system must have them lighted, but they need not be lighted when the PIC determines that, because of operating conditions, it would be in the interest of safety to turn them off. AFH p. 11-6: position lights are arranged like those of boats and ships, red on the left wingtip, green on the right wingtip, white on the tail (Figure 11-4). Landing lights also help other pilots see you: pilots are encouraged to turn them on within 10 miles of an airport and below 10,000 feet, day or night, and where flocks of birds may be expected. Even so, aircraft lights can blend with stars or city lights: keep a sharp lookout.`,
html:()=>`<div class="row">
 <div class="col" style="width:820px">
  ${fgr('afh-fig11-4.webp','AFH Figure 11-4: an airplane seen from above at night with a red light on the left wingtip, a green light on the right wingtip and a white light on the tail','<b>Figure 11-4.</b> Position lights: red left wingtip, green right wingtip, white tail. AFH p. 11-6',1)}
  ${card('Landing light · AFH','Encouraged within 10 miles of an airport and below 10,000 ft, day or night: see and be seen','',5,'g')}
 </div>
 <div class="col grow"><h2 class="t sm in" style="margin-top:0">Sunset to sunrise: position lights on; anticollision lights on if equipped</h2>
  ${card('Position lights · 91.209(a)','No one may operate an aircraft from <b>sunset to sunrise</b> without lighted position lights','',2)}
  ${card('Anticollision lights · 91.209(b)','If equipped, they must be lighted, unless the PIC decides turning them off is in the interest of safety','',3,'r')}
  ${card('On the ramp · 91.209(a)(2)','Near a night flight operations area: clearly illuminated, position lights on, or in an area marked by obstruction lights','',4,'b')}
 </div>
</div>
<div class="src">14 CFR 91.209 · AFH p. 11-6, Fig. 11-4</div>`});

/* 23b ---------- P100i LIGHTS ---------- */
S.push({ title:'The P100i at Night', part:'Equipment · Pilot 100i', tag:'K3', fx:'taxi',
notes:`Airplane specifics, from the POH (VB-2960) and the Paragon manual. Switches (POH Fig. 7-19, p. 7-39): Strobe Lights, Nav Light and Landing Light are in the electrical switch row; there is a map light switch and dimming rheostats. Paragon p. 43 describes the cockpit lighting: two rotary dimmers and an ON/OFF toggle for the white LED map light; the AVIONICS dimmer sets the display brightness (full counterclockwise is photocell mode, which adjusts to ambient light), and the PANEL dimmer sets the red LED light strip and the white LED map light under the glareshield; clockwise increases intensity. POH preflight (p. 4-3 to 4-5): Panel Lighting (Night Flight) VERIFY OPERATION; Exterior Lighting Switches ON, Exterior Lighting VERIFY OPERATION, then all lighting switches OFF; Wing Tip and Lights CHECK on the walkaround. Strobes: teach the checklist. The POH engine start checklists (p. 4-9) have STROBE LIGHTS Switch ON, and Paragon Ground Operations Task D, Engine Starting (p. 100), says the strobe (anti-collision) lights should be turned on prior to engine start, even during daytime operations, and at night the position (navigation) lights should also be on. The POH warning on p. 7-37 (repeated in Paragon p. 43, and as an operating tip on POH p. 10-2) is shown as a note: strobes should not be operating in cloud, fog or haze, and should not be used in close proximity to the ground such as during taxi, takeoff or landing. The school P100i has no separate taxi light: the landing light is the only exterior light used for taxi. Electrical failures are on the emergencies slide.`,
html:()=>`<h2 class="t sm in">In the P100i, three exterior light switches and two dimmers</h2>
<div class="row" style="gap:30px">
 <div class="col" style="width:820px">
  <div class="fig" style="flex:none;height:300px">${svg('0 0 820 300',`<rect width="820" height="300" rx="18" fill="#0d1015" stroke="#262b33"/>
   ${['STROBE LIGHTS','NAV LIGHT','LANDING LIGHT'].map((t,i)=>{const x=150+i*260; return `<rect x="${x-34}" y="70" width="68" height="120" rx="12" fill="#1d2126" stroke="#3a414b" stroke-width="3"/><rect x="${x-22}" y="82" width="44" height="52" rx="8" fill="#ece8df"><animate attributeName="y" values="82;82;124;124;82" keyTimes="0;.${3+i};.${4+i};.9;1" dur="6s" repeatCount="indefinite"/></rect>${txt(x,240,t,{s:22,mono:true})}`;}).join('')}
   ${txt(410,40,'EXTERIOR LIGHTING SWITCHES (POH FIG. 7-19)',{s:20,c:'#8f949c',mono:true})}`)}</div>
  ${call('Paragon · cockpit lighting','<b>AVIONICS</b> dimmer: display brightness (full counterclockwise = photocell mode). <b>PANEL</b> dimmer: red LED light strip and white LED map light. White map light on its own toggle.','pf',3)}
 </div>
 <div class="col grow">
  ${call('POH · preflight','“Panel Lighting (Night Flight) ... VERIFY OPERATION” · “Exterior Lighting ... VERIFY OPERATION” · “Wing Tip and Lights ... CHECK”','poh',2)}
  ${call('Engine start · POH p. 4-9 &amp; Paragon p. 100','POH checklist: “STROBE LIGHTS Switch ... ON” · Paragon: strobes on <b>before engine start</b>, even in daytime; at night the position (nav) lights also on','pf',3)}
  ${call('Note · POH p. 7-37 warning','“Anti-collision (strobe) lights should not be operating when flying through cloud, fog or haze, since the reflected light can produce spatial disorientation. Strobe lights should not be used in close proximity to the ground such as during taxi, takeoff or landing.”','poh',4)}
 </div>
</div>
<div class="src">POH VB-2960 p. 4-3 to 4-5, 4-9, 7-37, 7-39 · Paragon Standards Manual P100i V1.6, p. 43, 100 · switch drawing simplified</div>`});

/* 24 ---------- TRAFFIC POSITION ---------- */
const winLights=(l,r,lab,c)=>`<div class="card in" style="flex:1;display:flex;flex-direction:column;gap:12px;align-items:center"><div style="width:100%;height:190px;position:relative">${svg('0 0 520 190',`<rect width="520" height="190" rx="14" fill="#02040a"/>${starsSVG(24,520,190,7)}${lamp(150,95,12,l)}${lamp(370,95,12,r)}<g>${lamp(260,102,6,'#ff2b2b')}<animate attributeName="opacity" values=".1;1;.1" dur="2s" repeatCount="indefinite"/></g>`,'style="position:absolute;inset:0;width:100%;height:100%"')}</div><h3 class="${c}" style="font-size:32px;margin:0">${lab}</h3></div>`;
S.push({ title:'Reading Traffic by Its Position Lights', part:'Equipment · position lights', tag:'K9', fx:'taxi',
notes:`K9, interpretation of traffic position and direction based solely on position lights. AFH p. 11-6: the red-left, green-right, white-tail arrangement provides a means to determine the general direction of movement of other airplanes in flight. If both a red and a green light are observed and the red light is on the left and the green on the right, the airplane is flying the same direction: care must be taken to maintain clearance. If red were on the right and green on the left, the airplane could be on a collision course. AIM 8-1-8e: any aircraft that appears to have no relative motion and stays in one scan quadrant is likely to be on a collision course; a target that shows no lateral or vertical motion but grows in size calls for evasive action. AIM 8-1-8b: above the horizon it is probably higher, below it probably lower. PHAK p. 17-27: if the intensity of the lights increases, the aircraft is approaching; if they dim, it is moving away (the fix for reversible perspective). Teach it by drawing the other airplane's top view and showing which wingtip faces you.`,
html:()=>`<h2 class="t sm in">Red on the right, green on the left: it could be coming at you</h2>
<div style="display:flex;gap:26px">
 ${winLights('#ff3b3b','#2fe27f','Red left, green right: same direction','g')}
 ${winLights('#2fe27f','#ff3b3b','Green left, red right: possible collision course','r')}
</div>
<div class="row" style="gap:26px;margin-top:24px;flex:none">
 ${card('No relative motion','Stays in one spot in the windscreen and grows: collision course, take evasive action (AIM 8-1-8e)','',3,'r')}
 ${card('Brighter or dimmer','Lights growing brighter: approaching; dimming: moving away (PHAK)','',4,'a')}
 ${card('Above or below the horizon','Above: probably higher than you; below: probably lower (AIM 8-1-8b)','',5,'b')}
</div>
<div class="src">AFH p. 11-6 · AIM 8-1-8b, 8-1-8e · PHAK p. 17-27 · windscreen views illustrative</div>`});

/* 25 ---------- 91.205 ---------- */
S.push({ title:'Required Equipment: VFR Night', part:'Equipment · 14 CFR 91.205(c)', tag:'K3', fx:'hold',
notes:`14 CFR 91.205(c), VFR at night: (1) the instruments and equipment of 91.205(b) for VFR day; (2) approved position lights; (3) an approved aviation red or aviation white anticollision light system; in the event of failure of any light of the anticollision system, operations may be continued to a stop where repairs or replacement can be made; (4) if operated for hire, one electric landing light; (5) an adequate source of electrical energy for all installed electrical and radio equipment; (6) one spare set of fuses, or three spare fuses of each kind required, accessible to the pilot in flight. FLAPS is only a memory aid for (2) to (6). AFH p. 11-6: the standard IFR instruments of 91.205(d) are valuable assets for aircraft control at night. R1, inoperative equipment: an item 91.205 requires must be operable (91.205(a)); without an approved MEL, 91.213(d) allows takeoff with inoperative equipment only if it is not part of the VFR-day type-certification equipment, not indicated as required on the equipment list or the Kinds of Operations Equipment List, not required by 91.205 or another rule for the operation, and not required by an AD; it must be removed (cockpit control placarded, maintenance recorded) or deactivated and placarded "Inoperative"; and a certificated pilot or maintenance person determines it does not constitute a hazard. The school P100i operates under 91.213(d): no MEL and no letter of authorization.`,
html:()=>`<h2 class="t sm in">Night VFR: the day list plus five items (FLAPS)</h2>
<p class="lead in d1" style="margin-bottom:22px">14 CFR 91.205(c) · the day VFR instruments and equipment of 91.205(b), and:</p>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:20px">
${[['F','Fuses','One spare set, or three spare fuses of each kind required, accessible in flight'],['L','Landing light','One electric landing light, if operated for hire'],['A','Anticollision lights','Approved aviation red or white system'],['P','Position lights','Approved position lights'],['S','Source of electricity','Adequate for all installed electrical and radio equipment']].map(([l,h,p],i)=>`<div class="card in d${i+2}" style="display:flex;flex-direction:column;gap:8px">${sg(l,'d',90)}<h3 style="margin:12px 0 0">${h}</h3><p>${p}</p></div>`).join('')}
</div>
<div class="row" style="gap:22px;margin-top:22px;flex:none">
 ${call('Anticollision light fails · 91.205(c)(3)','Operations may be continued <b>to a stop where repairs or replacement can be made</b>.','rg',7)}
 ${call('Other inoperative equipment · 91.213(d)','Not VFR-day type-certification equipment, not required by the equipment list or KOEL, by 91.205 or by an AD: removed or deactivated and placarded “Inoperative”; a pilot or mechanic determines it is no hazard.','',8)}
</div>
<div class="src">14 CFR 91.205(a)–(c), 91.213(d) · AFH p. 11-5 to 11-6 · FLAPS is a memory aid</div>`});

/* 26 ---------- PERSONAL EQUIPMENT ---------- */
S.push({ title:'Personal Equipment', part:'Personal equipment', tag:'K4', fx:'taxi',
notes:`AFH p. 11-5: personal equipment readily available in flight includes a flashlight, aeronautical charts, pertinent data for the flight and a flight deck checklist with procedures for before starting engines, before takeoff, cruise, before landing, after landing, stopping engines and emergencies. At least one reliable flashlight is recommended as standard equipment on all night flights: a dimmable incandescent or LED flashlight able to produce white and red light, large enough to find easily, with a spare set of batteries. White light for the preflight inspection, red light for flight deck operations, dim white for chart reading. Some pilots prefer two flashlights, one white for preflight and a red penlight, which can hang from a string around the neck. Many charts are on an EFB, which needs no flashlight, but set its brightness so it does not seriously impair night vision. Organize equipment and charts within easy reach before taxiing. AFH p. 11-8: check all personal equipment before flight. Paragon Task A: an adequate flashlight for preflight and the cockpit; do not look directly at the light; a colored light is suggested for the cockpit.`,
html:()=>`<h2 class="t sm in">At least one reliable flashlight, a night checklist, and everything within reach</h2>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:22px">
${[['Flashlight','At least one, reliable, dimmable, white and red light, easy to find; spare batteries. Some pilots carry two.','y'],['White · red · dim white','White for the preflight inspection, red for flight deck work, dim white for chart reading','g'],['Charts, data, EFB','Charts (and the adjacent chart), pertinent flight data; EFB brightness set so it does not impair night vision','b'],['Checklist','Before start, before takeoff, cruise, before landing, after landing, stopping engines, emergencies','a']].map(([h,p,c],i)=>card(h,p,'',i+2,c)).join('')}
</div>
<p class="lead in d6" style="font-size:30px;margin-top:20px">Check all personal equipment before the flight, and organize it within easy reach before taxiing.</p>
<div class="src">AFH p. 11-5, 11-8 · Paragon Standards Manual P100i V1.6, Night Flight Task A, p. 190</div>`});

/* 26b ---------- CHARTS AND NAVIGATION ---------- */
S.push({ title:'Night Charts and Navigation', part:'Orientation · navigation · chart reading', tag:'K5', fx:'taxi',
notes:`K5, night orientation, navigation and chart reading. AFH p. 11-4: red light distorts colors on aeronautical charts: magenta and yellow pigments both appear as red, and cyan appears black; use red only where optimum outside night vision is necessary and have dim white flight deck lighting for maps and instruments. AFH p. 11-5: aeronautical charts are essential for night cross-country, and if the course is near the edge of the chart, have the adjacent chart: city and town lights are visible at surprising distances. AFH p. 11-8: draw course lines in black so they are more distinguishable in low light (Paragon Task E: dark black lines, avoid red lines). Rotating beacons, lighted obstructions, lights of cities and towns and major highway traffic are excellent checkpoints. With GPS, load all waypoints before flight and check the database before takeoff and again in flight; radio navigation aids add significantly to safety (Paragon: their use is essential at night even if the route is slightly longer; plan as many airports along the route as possible and check which are open at your arrival time). AFH p. 11-7: monitor position, time estimates and fuel just as in the day. AFH p. 11-9: the first indication of flying into restricted visibility is usually the gradual disappearance of ground lights. Press the button to see the chart under red light.`,
html:()=>`<div class="row">
 <div class="col" style="width:720px"><h2 class="t sm in">Under red light, magenta and yellow turn red and cyan turns black</h2>
  ${pts(['Course lines in <b>black</b>, not red; carry the <b>adjacent chart</b>','Checkpoints: beacons, lighted obstructions, towns, highway traffic','GPS: waypoints loaded, database checked before takeoff and in flight','Use radio NAVAIDs; plan airports along the route that are open at night'],'sm')}
  <div class="ctl in d5"><button class="btn" id="redl">Red flight deck light</button></div>
 </div>
 <div class="fig grow"><div id="chart" style="position:absolute;inset:0;border-radius:22px;overflow:hidden;transition:filter .4s">${svg('0 0 860 760',`<rect width="860" height="760" fill="#f3efe2"/>
  <path d="M0 560 Q200 520 380 600 T860 560 V760 H0Z" fill="#9fd7e6"/>
  <path d="M80 120 C220 180 330 160 420 260 S640 380 780 420" stroke="#e6c64c" stroke-width="14" fill="none"/>
  <circle cx="300" cy="380" r="120" fill="none" stroke="#c2187a" stroke-width="10" stroke-dasharray="26 14"/>
  <circle cx="300" cy="380" r="22" fill="#c2187a"/><path d="M288 380h24M300 368v24" stroke="#f3efe2" stroke-width="5"/>
  <path d="M640 180 l14 40 h-28z" fill="#1f5fae"/>${'<circle cx="0" cy="0" r="0"/>'}
  <path d="M120 660 L300 380 L700 160" stroke="#111" stroke-width="7" fill="none"/>
  <path d="M130 640 L290 395" stroke="#c8102e" stroke-width="4" fill="none" stroke-dasharray="14 10"/>
  <text x="330" y="330" font-size="34" font-weight="800" fill="#c2187a" font-family="Overpass">MAGENTA</text>
  <text x="560" y="455" font-size="34" font-weight="800" fill="#b8961a" font-family="Overpass">YELLOW</text>
  <text x="420" y="700" font-size="34" font-weight="800" fill="#1e8fb0" font-family="Overpass">CYAN</text>
  <text x="560" y="120" font-size="28" font-weight="800" fill="#111" font-family="Overpass">BLACK COURSE LINE</text>
  <text x="60" y="600" font-size="26" font-weight="800" fill="#c8102e" font-family="Overpass">RED LINE</text>`,'style="position:absolute;inset:0;width:100%;height:100%"')}</div></div>
</div>
<div class="src">AFH p. 11-4, 11-5, 11-7 to 11-9 · Paragon Night Flight Task E, p. 194 · chart drawing illustrative, not a real chart</div>`,
init(el,k){ const b=el.querySelector('#redl'), c=el.querySelector('#chart'); k.on(b,'click',()=>{ const on=!b.classList.contains('on'); b.classList.toggle('on',on); c.style.filter=on?'url(#redlight)':'none'; });
  if(!document.getElementById('redlight')) document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute"><filter id="redlight"><feColorMatrix type="matrix" values="1 0 0 0 0  .0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter></svg>'); }
});

/* ---------- PART 6 ---------- */
S.push(Object.assign(divider('PART 6','FLYING THE','NIGHT FLIGHT','Preflight · K8 night taxi · Takeoff &amp; orientation · Navigation &amp; emergencies · Approach &amp; landing · Currency vs. proficiency · R1–R7'),{notes:`Part six puts it together: the flight itself, from the weather briefing and the flashlight walkaround to the round out, then the three definitions of night, currency versus proficiency, and the seven ACS risk elements. Paragon's night flight tasks (Standards Manual pp. 190-196) are quoted where they give the school's procedure.`}));

const phase=(title,part,tag,cols,notes,src,fx='taxi',h2)=>({ title, part, tag, fx, notes,
  html:()=>`<h2 class="t sm in">${h2||title}</h2><div style="display:grid;grid-template-columns:repeat(${cols.length},1fr);gap:24px;flex:1">${cols.map(([h,items,c],i)=>`<div class="card in d${i+2}"><h3 class="${c}">${h}</h3>${pts(items,'sm')}</div>`).join('')}</div><div class="src">${src}</div>` });
S.push(phase('Preflight and Starting','Night flight · preflight','R2',[
 ['Weather',['Thorough review of reports and forecasts','Narrow temperature/dew point spread: possible fog','Wind direction and speed: harder to detect at night'],'y'],
 ['Walkaround',['Turn every airplane light on briefly','Tap the position lights: a blink means a loose connection','Check the ramp with a flashlight before getting in'],'g'],
 ['Starting',['Organize the cockpit first; check interior lights','Strobes ON at start (POH/Paragon checklist); position (nav) lights on','Take extra care to clear the propeller','Adjust interior and display lighting'],'b']],
 `R2, weather considerations specific to night: AFH p. 11-7, a thorough review of the weather with particular attention to the temperature/dew point spread (a narrow spread may indicate fog) and to wind direction and speed, since its effect on the airplane cannot be as easily detected at night. Paragon Task A: pay special attention to anything that could affect visibility and the ability to fly at a safe altitude. RMH p. 3-8: visual operations are often hampered by visibility restrictions at night. Walkaround (AFH p. 11-8): check all airplane lights by turning them on momentarily; tap the position light fixtures to find loose connections; check the parking ramp with a flashlight for step ladders, chuckholes, wheel chocks and other obstructions. Starting (AFH p. 11-8; Paragon Task B, p. 191): organize all items before starting; check interior lights; use the same start checklist as in the day except turning on the position lights; in the P100i the POH engine start checklist (p. 4-9) turns the STROBE LIGHTS switch ON, and Paragon Task D, Engine Starting (p. 100), says the strobes go on prior to engine start, with the position (navigation) lights also on at night (POH p. 7-37 warning as a note: no strobes in cloud, fog or haze or close to the ground); take extra care that the propeller area is clear (the AFH notes that turning the rotating beacon on or flashing the position lights helps alert people nearby, and the pilot should still carefully scan the area); to avoid draining the battery, unnecessary electrical equipment may stay off until the engine is started; then adjust interior lighting and the display backlighting. Paragon's text says "Garmin 1000 displays"; in the P100i these are the G3X displays.`,
 'AFH p. 11-7 to 11-8 · RMH p. 3-8 · POH VB-2960 p. 4-9 · Paragon p. 100 and Night Flight Tasks A and B, p. 190 to 191','taxi','Brief the weather for fog, check every light, then start'));

/* 30 ---------- NIGHT TAXI ---------- */
S.push({ title:'Night Taxi Operations', part:'Night flight · taxi', tag:'K8', fx:'taxi',
notes:`K8 night taxi operations, and R6 runway incursion. AFH p. 11-8: after starting and when ready to taxi, turn the taxi or landing light on (the school P100i has no separate taxi light: use the landing light); in some airplanes continuous use while taxiing may drain the electrical system or overheat the light, and lights should not blind other pilots. Taxi slowly, particularly in congested areas, and follow painted taxi lines. Check the instruments while taxiing. While taxiing for any takeoff, verify that the aircraft position, taxi route and runway all appear as expected: the taxi diagram, signage, pavement markings and instruments should reinforce situational awareness, and if any conflicting information or doubt exists, do not proceed with the taxi or the takeoff. A wrong turn, wrong-surface takeoff or takeoff on a closed runway can have catastrophic results. Run-up: at night the airplane could creep forward unnoticed, so hold or lock the brakes and stay alert for movement. Paragon Task B, p. 191: taxi slowly, use the taxi lines, do not blind other pilots; landing and taxi lights should be turned off during the run-up or while not moving (in the P100i, the landing light); perform the run-up with the normal checklist and make sure the airplane is not creeping. Strobes stay as set by the POH/Paragon start checklist (ON at engine start); the POH p. 7-37 warning, that strobe lights should not be used in close proximity to the ground such as during taxi, is a note. The drawing: blue taxiway edge lights, green centerline lights, flashing yellow runway guard lights at the holding position (AIM 2-1-10).`,
html:()=>`<div class="row">
 <div class="col" style="width:820px"><h2 class="t sm in">Taxi slowly, verify every turn, and stop if anything disagrees</h2>
  ${pts(['<b>Landing light</b> on (no separate taxi light in the P100i); don’t blind other pilots; <b>off</b> while stopped or in the run-up (Paragon)','Taxi <b>slowly</b>, follow the painted taxi lines; check the instruments','Position, route and runway must match the diagram, signs and markings','<b>Any doubt: do not proceed</b> with the taxi or the takeoff','Run-up: hold the brakes; the airplane can creep forward unseen'],'sm')}
 </div>
 <div class="fig grow">${svg('0 0 760 760',`<rect width="760" height="760" rx="20" fill="#05080e"/>
  <rect x="0" y="90" width="760" height="150" fill="#14171c"/>${Array.from({length:13},(_,i)=>lamp(20+i*60,90,4.5,'#f6f3ec')+lamp(20+i*60,240,4.5,'#f6f3ec')).join('')}
  <path d="M60 165H700" stroke="#f6f3ec" stroke-width="3" stroke-dasharray="34 26" opacity=".6"/>
  <rect x="320" y="240" width="120" height="520" fill="#111419"/>
  ${Array.from({length:10},(_,i)=>lamp(312,290+i*48,4,'#3d7dff')+lamp(448,290+i*48,4,'#3d7dff')).join('')}
  ${Array.from({length:14},(_,i)=>lamp(380,300+i*34,3,'#2fe27f')).join('')}
  ${hsm(380,300,120,'up',1.2)}
  <g>${lamp(296,300,7,'#ffd21f')}${lamp(464,300,7,'#ffd21f')}<animate attributeName="opacity" values="1;.15;1" dur="1.4s" repeatCount="indefinite"/></g>
  <g><animateMotion path="M380 760 L380 360" dur="7s" repeatCount="indefinite" keyTimes="0;1" calcMode="linear"/>${plane(0,0,0,1.6,'#ece8df')}<path d="M-26 -40 L0 -150 L26 -40Z" fill="#fffbe0" opacity=".14"/></g>
  ${txt(560,330,'RUNWAY GUARD LIGHTS',{s:20,c:'#ffd21f'})}${txt(560,460,'BLUE EDGE',{s:20,c:'#78a6ff'})}${txt(560,500,'GREEN CENTERLINE',{s:20,c:'#2fe27f'})}${txt(380,60,'RUNWAY',{s:22})}`)}</div>
</div>
<div class="src">AFH p. 11-8 · Paragon Night Flight Task B, p. 191 · POH VB-2960 p. 7-37 · AIM 2-1-10 · drawing not to scale</div>`});

S.push(phase('Takeoff, Climb and Orientation','Night flight · takeoff and orientation','K5',[
 ['Takeoff &amp; climb',['Flight deck lights at minimum usable brightness','Landing light on; line up on the centerline, note the heading','Stay between and parallel to the edge lights; hold right rudder','Positive climb on attitude, VSI and altimeter; best climb speed','No turns until a safe maneuvering altitude'],'y'],
 ['Orientation',['Ground lights fading: restricted visibility ahead','A halo or glow around ground lights: ground fog','Over water the horizon blends with the water','Expect conditions below VFR? Avoid the VFR night flight'],'g']],
 `AFH p. 11-8 to 11-9 and Paragon Task C (p. 192): adjust the flight deck lights to the minimum brightness that allows reading the instruments and switches without hindering outside vision. Turn the landing light on (the AFH and Paragon say landing and taxi lights; the P100i has no separate taxi light), line up on the centerline, note the heading. The procedure is the same as a normal day takeoff, but check the flight instruments frequently; keep the airplane between and parallel to the edge lights (Paragon: use peripheral vision, eyes focused well ahead). Without visual references ahead, inexperienced pilots may relax right rudder after takeoff and veer left. Attitude indicator, VSI and altimeter all show a positive climb at best climb speed; no turns until a safe maneuvering altitude; turn the landing light off once the climb is well established unless it is used for collision avoidance. Orientation (AFH p. 11-9): clouds are hard to see at night; usually the first sign of restricted visibility is the gradual disappearance of ground lights; a halo or glow around ground lights indicates ground fog. Looking through a restriction, horizontal visibility is much less than looking straight down. Pilots should avoid a VFR night flight if they expect conditions below VFR minimums. Over large bodies of water the horizon blends with the water and stars may reflect on the surface.`,
 'AFH p. 11-8 to 11-9 · Paragon Night Flight Task C, p. 192','taxi','After liftoff the runway goes dark: climb on the instruments'));

S.push(phase('Navigation and Night Emergencies','Night flight · emergencies','R4',[
 ['Engine failure',['Positive control, best glide; toward an airport or away from congested areas','Check fuel selector, mags, primer; try a restart','Announce to ATC or UNICOM','Known suitable terrain: plan for an unlighted portion','Into the wind; landing light on in time; slowest possible speed'],'r'],
 ['Alternator failure · P100i',['POH: about 30 minutes of electrical power; shed load in less than 3 minutes','Landing light: 2 minutes maximum','Extend the battery: <b>strobe and nav lights OFF</b> (also USB ports, avionics and panel lighting, autopilot)','Land as soon as possible','G5 standby: about 4 hours on its internal battery'],'a'],
 ['Paragon',['Engine failure near an airport: spiral down over it if altitude remains','Total failure: nearest suitable uncontrolled airport; collision avoidance first','Lost: rely more on radio NAVAIDs and ATC'],'g']],
 `Engine failure at night (AFH p. 11-13): maintain positive control and establish best glide; turn toward an airport or away from congested areas; check fuel selector, magneto switch or primer and restart if possible; announce the emergency to ATC or UNICOM (do not change frequency unless instructed); if the nearby terrain is known and suitable, turn toward an unlighted portion and plan the forced landing there; consider an area close to public access; keep oriented to the wind to avoid a downwind landing; complete the before-landing checklist, check the landing lights at altitude and turn them on in time to illuminate the terrain; land in the normal attitude at the slowest possible airspeed; if the lights are unusable and there are no outside references, hold a level landing attitude until ground contact; then turn off all switches and evacuate. Paragon Task F (p. 195): same procedure as in the day with more emphasis on flying speed and restart; within gliding distance of an airport go direct, and with altitude remaining spiral over the airport to a landing; land into the wind; simulated night emergencies are done at an airport and discontinued no lower than 500 ft AGL with a go-around. P100i alternator failure (POH 3.5d, p. 3-22 to 3-23): if the alternator stays failed, electrical power remaining 30 minutes, shed load in less than 3 minutes, landing light 2 minutes usage maximum, land as soon as possible; the POH note says the 30 minutes can be extended by deactivating any of the following: USB ports, avionics and panel lighting, strobe lights, nav lights, or the autopilot. Teach the POH load-shed: strobe and nav lights off to extend the battery. Paragon's wording (Night Flight Task F, p. 195) is different: reduce electrical load by turning off all non-essential equipment, making sure to leave navigation and anti-collision lights on. If battery power is depleted the G5 standby reverts to its internal battery for approximately four hours, with the magnetic compass for heading. RMH p. 3-8: failure of engine accessories such as an alternator may lead to total electrical failure. AFH p. 11-7: blackout training, all flight deck lights OFF, simulates an electrical or instrument light failure (unusual attitude recovery only with a flight instructor).`,
 'AFH p. 11-7, 11-13 · POH VB-2960 p. 3-22 to 3-23 · Paragon Night Flight Task F, p. 195 · RMH p. 3-8','taxi','Plan the engine and electrical failures before they happen'));

S.push(phase('Approach and Landing','Night flight · approach and landing','K6',[
 ['Finding the airport',['Fly toward the rotating beacon until the runway outline is distinguishable','Positively identify threshold and edge lights; keep them in sight','Heading bug on the runway heading for the pattern legs'],'y'],
 ['On the approach',['Same airspeeds and procedure as in the day','Low, shallow approach: inappropriate','Cross-check altimeter and VSI on base and final; use the VASI/PAPI','Stay at or above the glide path (Paragon)'],'g'],
 ['Round out',['Same manner as day landings','Start when the landing light shows tire marks on the runway','No landing light: when far-end runway lights rise above the nose','Tendency to round out too high'],'b']],
 `AFH p. 11-10 to 11-11: identify the runway lights and other airport lighting as early as possible; fly toward the rotating beacon until the lights outlining the runway are distinguishable (Paragon Task D, p. 193, same wording); positively identify the threshold and edge lights and keep them in sight. Distance, altitude and speed are deceptive at night: rely more on the altimeter and airspeed indicator; a heading bug on the runway heading is an excellent reference for the pattern legs. Fly the recommended airspeeds and the approach as in the day; a low, shallow approach is definitely inappropriate; the altimeter and VSI are constantly cross-checked against the position on base and final; a VASI is an indispensable aid. Usually about halfway through final the landing light is turned on. The round out and touchdown are made as in the day; an inexperienced pilot may round out too high; continue a constant descent until the landing lights reflect on the runway and tire marks can be seen clearly. Without landing lights, start the round out when the runway lights at the far end first appear to be rising higher than the nose. Blackout landings should be included in night training as an emergency procedure. Paragon Task D adds: stay at or above the runway's glide path for obstacle clearance; use the runway lights to judge height, speed and sink rate.`,
 'AFH p. 11-10 to 11-11 · Paragon Night Flight Task D, p. 193','hold','Fly a normal, stabilized approach and don’t get low'));

/* 31a ---------- THREE NIGHTS: TIMELINE (generic) ---------- */
function threeNightsSVG(){
  const xs=380, xe=820, xc=1260, R=1650;
  let t=`<defs><linearGradient id="tlsky" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#e08a2e"/><stop offset=".2" stop-color="#b0532c"/><stop offset=".4" stop-color="#3a3157"/><stop offset=".62" stop-color="#121a33"/><stop offset="1" stop-color="#05070d"/></linearGradient><clipPath id="tlclip"><rect x="120" y="60" width="1530" height="110"/></clipPath></defs>`;
  t+=`<rect x="120" y="60" width="1530" height="110" rx="10" fill="url(#tlsky)"/>`;
  t+=`<g clip-path="url(#tlclip)"><circle cx="${xs}" cy="170" r="34" fill="#ffb200"/>${starsSVG(26,1530,100,5).replace(/cx="(\d+)"/g,(m,v)=>'cx="'+(+v*0.5+xc-300)+'"').replace(/cy="(\d+)"/g,(m,v)=>'cy="'+(+v+60)+'"')}</g>`;
  t+=`<path d="M120 170H1650" stroke="#0b0f16" stroke-width="6"/>`;
  const mk=(x,c,lab,y)=>`<path d="M${x} 60V505" stroke="${c}" stroke-width="3" stroke-dasharray="8 7"/><g class="pill" transform="translate(${x},${y})"><rect x="-${lab.length*7.6+18}" y="-21" width="${lab.length*15.2+36}" height="42" rx="21" style="stroke:${c}"/><text style="fill:${c}">${lab}</text></g>`;
  t+=mk(xs,'#ffb21e','SUNSET',26)+mk(xe,'#26dcf2','END OF EVENING CIVIL TWILIGHT',26)+mk(xc,'#3dff8f','SUNSET + 1 HOUR',26);
  const lane=(x,y,c,mid,name,reg)=>`<path class="lane" d="M${x} ${y}H${R-22}" stroke="${c}" stroke-opacity=".85" marker-end="url(#lrn-arw-${mid})"/><text class="ln" x="${x+14}" y="${y-22}" fill="${c}">${name}</text><text class="rg" x="${x+14}" y="${y+40}">${reg}</text>`;
  t+=lane(xs,280,'#ffb21e','weight','Position lights on','14 CFR 91.209(a) · sunset to sunrise');
  t+=lane(xe,375,'#26dcf2','lift','“Night” (14 CFR 1.1)','civil twilight to civil twilight');
  t+=lane(xc,470,'#3dff8f','thrust','61.57(b) currency period','until 1 h before sunrise');
  t+=`<text class="rg" x="885" y="560" text-anchor="middle">Civil twilight ends when the sun’s center is 6° below the horizon · spacing not to scale</text>`;
  return `<svg class="tl" viewBox="0 0 1700 580" role="img" aria-label="Timeline of one evening: sunset, position lights required; end of evening civil twilight, night as defined in 14 CFR 1.1; one hour after sunset, the period of 14 CFR 61.57(b)">${t}</svg>`;
}
S.push({ title:'Three Definitions of Night', part:'Night flight · definitions', tag:'R7', fx:'taxi',
notes:`One evening has three different "nights", and each switches on a different rule. Sunset: 14 CFR 91.209(a), no one may operate an aircraft from sunset to sunrise without lighted position lights. End of evening civil twilight: AFH p. 11-1 quotes 14 CFR 1.1, "night" means the time between the end of evening civil twilight and the beginning of morning civil twilight, as published in the Air Almanac, converted to local time; evening civil twilight begins at sunset and ends when the geometric center of the sun is 6 degrees below the horizon. The AFH notes the FAA has an online tool to calculate sunrise, sunset and civil twilight for any location. One hour after sunset: 14 CFR 61.57(b)(1), no person may act as PIC of an aircraft carrying persons from 1 hour after sunset to 1 hour before sunrise unless, within the preceding 90 days, that person made at least 3 takeoffs and 3 landings to a full stop during that period, as sole manipulator of the controls, in an aircraft of the same category, class and type (if a type rating is required). At dawn the order reverses: the 61.57(b) period ends 1 hour before sunrise, civil twilight begins, and position lights are required until sunrise. Look up the actual times for the date and place of the flight.`,
html:()=>`<h2 class="t sm in">One evening, three different “nights”</h2>
<div class="in d1" style="margin-top:0;max-width:1700px">${threeNightsSVG()}</div>
<p class="lead in d3" style="font-size:27px;margin-top:6px">At dawn the order reverses. Look up the day’s sunset and civil twilight times for your airport.</p>
<div class="src">14 CFR 91.209(a), 61.57(b)(1) · 14 CFR 1.1 as quoted in AFH p. 11-1 · timeline spacing illustrative</div>`});

/* 31b ---------- CURRENCY VS PROFICIENCY ---------- */
S.push({ title:'Night Currency versus Proficiency', part:'Risk · currency vs. proficiency', tag:'R7', fx:'taxi',
notes:`R7, night currency versus proficiency. Currency is the regulatory minimum: 61.57(b), 3 takeoffs and 3 landings to a full stop in the 1-hour-after-sunset period within the preceding 90 days, to act as PIC carrying persons in that period. Proficiency is the ability to manage the conditions of the flight. RMH p. 2-1: regulations do not cover every situation nor guarantee safety; a pilot may legally fly marginal VFR at night even though low visibility and night hazards increase risk, so pilots should set personal minimums. RMH p. 3-5: currency asks whether the pilot has logged the required events and whether they are sufficient; proficiency asks whether the pilot can manage the expected conditions. In the RMH personal-minimums example (p. 2-2), a pilot who sees night ceilings under 3,000 feet or visibility under 5 miles as an unnecessary risk records 5,000 feet and 8 miles as night VFR personal minimums. AFH p. 11-14: night flying should not be attempted except by pilots who are certificated, current and proficient; even experienced pilots should fly night VFR only in unrestricted visibility, favorable winds and no turbulence. PHAK p. 17-9 to 17-10: if intending to fly at night, maintain night-flight currency and proficiency, including cross-country and local operations at various airfields. AFH p. 11-7: practice night maneuvers (straight-and-level, climbs, descents, turns, steep turns; unusual attitudes only with a flight instructor), with flight deck lights ON and OFF.`,
html:()=>`<h2 class="t sm in">Current is the legal minimum; proficient is ready for tonight</h2>
<div class="row" style="gap:28px">
 <div class="col" style="flex:1">
  <div class="card in d1" style="border-color:#ffc62988"><h3 class="y">Currency · 14 CFR 61.57(b)</h3><p>To act as PIC carrying persons from <b>1 h after sunset to 1 h before sunrise</b>: within the preceding <b>90 days</b>, at least <b>3 takeoffs and 3 landings to a full stop</b> in that period, as sole manipulator, same category, class and type (if a type rating is required).</p></div>
  ${call('RMH · the gap','Have I logged what 14 CFR requires, and is that sufficient for this flight? A pilot may legally fly marginal VFR at night even though night hazards increase the risk.','',3)}
 </div>
 <div class="col" style="flex:1">
  <div class="card in d2" style="border-color:#2fe27f88"><h3 class="g">Proficiency</h3>${pts(['Practice night maneuvers with flight deck lights on and off; unusual attitudes only with a CFI','Cross-country and local night flights at various airfields','Personal minimums above the rules (RMH night example: 5,000 ft ceiling, 8 mi visibility)','Night VFR in unrestricted visibility, favorable winds, no turbulence'],'sm')}</div>
 </div>
</div>
<div class="src">14 CFR 61.57(b) · RMH FAA-H-8083-2A p. 2-1 to 2-2, 3-5 · AFH p. 11-7, 11-14 · PHAK p. 17-9 to 17-10</div>`});

/* 32 ---------- RISK R1-R4 ---------- */
const rcard=(c,h,p,d)=>`<div class="card in d${d}"><div style="display:flex;gap:14px;align-items:center">${sg(c,'m',24)}<h3>${h}</h3></div><p>${p}</p></div>`;
S.push({ title:'Risk Management: R1 to R4', part:'Risk management', tag:'R1–R4', fx:'hold',
notes:`For each risk element the student should identify the hazard, assess it and name a mitigation, all from the earlier slides. R1 Inoperative equipment: 91.205(c) items must be operable; an anticollision light failure allows continuing to a stop where repairs can be made; other items under 91.213(d); P100i alternator failure gives about 30 minutes of power (POH 3-22). R2 Weather: AFH p. 11-7 and 11-9, temperature/dew point spread, wind, clouds hard to see, ground lights fading or haloed; RMH p. 2-2 personal minimums. R3 Collision hazards: AIM 8-1-6 and 8-1-8, scan in 10-degree steps, read position lights (AFH p. 11-6), landing light on within 10 miles of an airport and below 10,000 feet; lights can blend with stars and city lights; obstructions and terrain are hard to see (Paragon completion standards list aircraft, terrain, obstacles and wires). R4 Distractions, task prioritization, situational awareness, disorientation: organize the cockpit before taxi (AFH p. 11-5), time-share inside and outside (AIM 8-1-6c), believe the instruments (PHAK p. 17-10), fixation (PHAK p. 17-27).`,
html:()=>`<h2 class="t sm in">Identify, assess, mitigate: equipment, weather, traffic, attention</h2>
<div class="rk">
${rcard('R1',ACS.R1,'91.205(c) items operable; anticollision failure: continue to a stop for repair; others per 91.213(d). P100i alternator failure: about 30 min of power.',1)}
${rcard('R2',ACS.R2,'Narrow temperature/dew point spread (fog), wind, clouds hard to see; ground lights fading or haloed. Night personal minimums.',2)}
${rcard('R3',ACS.R3,'10° scan steps, position lights read, landing light near airports; lights blend with stars and cities; obstacles and terrain unseen.',3)}
${rcard('R4',ACS.R4,'Organize before taxi, time-share inside and outside, avoid fixation, believe the instruments over sensations.',4)}
</div>
<div class="src">FAA-S-ACS-25 II.M R1–R4 · 14 CFR 91.205, 91.213 · AFH p. 11-5 to 11-9 · AIM 8-1-6, 8-1-8 · PHAK p. 17-10, 17-27 · POH p. 3-22 · RMH p. 2-2</div>`});

/* 33 ---------- RISK R5-R7 ---------- */
S.push({ title:'Risk Management: R5 to R7', part:'Risk management', tag:'R5–R7', fx:'hold',
notes:`R5 Effect of visual illusions and night adaptation in all phases: preflight (avoid bright lights 30 minutes before, Paragon; N-15 sunglasses, PHAK), taxi (landing light off when stopped; strobes ON from engine start per the POH/Paragon checklist, POH p. 7-37 warning as a note), takeoff (climb on instruments, AFH p. 11-9), cruise (off-center scanning, oxygen above 5,000 feet at night per AIM 8-1-2, false horizon and autokinesis), approach (black hole, ground lights, haze: VASI/PAPI, altimeter, go around when in doubt, AFH p. 11-5 and 11-10). R6 Runway incursion: AFH p. 11-8, taxi slowly, verify position, route and runway against the diagram, signs and markings, do not proceed if in doubt; runway guard lights at holding positions (AIM 2-1-10). R7 Night currency versus proficiency: 61.57(b) is the minimum; the AFH and RMH ask for proficiency and personal minimums. This is the last slide of the lesson.`,
html:()=>`<h2 class="t sm in">Illusions and adaptation, the runway, and being ready</h2>
<div class="rk" style="grid-template-columns:1fr">
${rcard('R5',ACS.R5,'Every phase: protect adaptation before and during the flight; climb on the instruments; scan off-center; on approach use VASI/PAPI and the altimeter, and go around when position or altitude is in doubt.',1)}
${rcard('R6',ACS.R6,'Taxi slowly; position, route and runway must match the diagram, signs and markings; if anything conflicts, stop and do not proceed.',2)}
${rcard('R7',ACS.R7,'61.57(b) is the legal minimum. Proficiency, practice and personal minimums decide whether tonight is a go.',3)}
</div>
<div class="src">FAA-S-ACS-25 II.M R5–R7 · AFH p. 11-3, 11-5, 11-8 to 11-10, 11-14 · AIM 2-1-10, 8-1-2 · RMH p. 2-1 to 2-2 · Paragon p. 190</div>`});

DECK.start();
}
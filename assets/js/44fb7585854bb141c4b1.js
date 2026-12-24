{
/* ===================== HELPERS ===================== */
const S=[];window.__S=S;
const D=Math.PI/180,TAU=Math.PI*2,RMo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,f1=n=>+(+n).toFixed(1);
const wrap360=a=>((a%360)+360)%360,adiff=(a,b)=>((a-b+540)%360)-180;
const pts=(a,cls='')=>`<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const pol=(a,r)=>[r*Math.sin(a*D),-r*Math.cos(a*D)];
function arc(r,a0,a1){const[x0,y0]=pol(a0,r),[x1,y1]=pol(a1,r);return `M${f1(x0)} ${f1(y0)}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${f1(x1)} ${f1(y1)}`}
function ticks(a0,a1,n,r1,r2,w,col='#e9eef3'){let s='';for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,[x1,y1]=pol(a,r1),[x2,y2]=pol(a,r2);s+=`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`}return `<path d="${s}" stroke="${col}" stroke-width="${w}" fill="none"/>`}
const T_=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" fill="${o.c||'#e9eef3'}" font-size="${o.s||14}" font-weight="${o.w||700}" text-anchor="${o.a||'middle'}" dominant-baseline="central" ${o.mono?'font-family="B612 Mono,monospace"':''} ${o.x||''}>${t}</text>`;
const tx=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" fill="${o.c||'#e9eef3'}" font-size="${o.s||24}" font-weight="${o.w||700}" text-anchor="${o.a||'middle'}" ${o.mono?'font-family="B612 Mono,monospace"':''} ${o.x||''} style="paint-order:stroke;stroke:${o.bg||'#05080d'};stroke-width:${o.sw??6}px">${t}</text>`;
const ln=(x1,y1,x2,y2,c='#26dcf2',w=3,da='')=>`<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${w}" fill="none"${da?` stroke-dasharray="${da}"`:''} stroke-linecap="round"/>`;
const svg=(vb,inner,extra='')=>`<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
let _uid=0;const uid=p=>(p||'u')+(++_uid);
const rot=(el,a,cx=0,cy=0)=>{if(el)el.setAttribute('transform',`rotate(${f1(a)} ${cx} ${cy})`)};
const tr=(el,x,y)=>{if(el)el.setAttribute('transform',`translate(${f1(x)} ${f1(y)})`)};
const setT=(el,s)=>{if(el&&el.textContent!==s)el.textContent=s};
function slider(id,label,min,max,step,val,unit=''){return `<div class="col" style="gap:0"><div class="lbl"><span>${label}</span><b id="${id}v">${val}${unit}</b></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label}"></div>`}

/* ===================== INSTRUMENT LIBRARY (SVG, viewBox -110..110) ===================== */
const GDEF=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="glare" cx="35%" cy="22%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".45" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f4fb0"/><stop offset="1" stop-color="#3c8ff0"/></linearGradient>
<linearGradient id="gndg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6430"/><stop offset="1" stop-color="#5e3a18"/></linearGradient>
<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ff4545"/><rect width="4" height="8" fill="#fff"/></pattern>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>
</defs></svg>`;
const screws=()=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>`<circle cx="${a*95}" cy="${b*95}" r="6.5" fill="#0a0c0f" stroke="#3a434f"/><path d="M${a*95-4} ${b*95+3}l8-6" stroke="#4a5563" stroke-width="2"/>`).join('');
const bez=(inner,sz,extra='')=>`<svg class="gauge" viewBox="-110 -110 220 220" ${sz?`style="width:${sz}px;height:${sz}px"`:''} ${extra}><rect x="-110" y="-110" width="220" height="220" rx="24" fill="#161b22" stroke="#2c343f" stroke-width="2"/>${screws()}<circle r="102" fill="#050608" stroke="#000" stroke-width="4"/>${inner}<circle r="101" fill="url(#glare)" pointer-events="none"/></svg>`;
const needle=(cls,len=86,w=5,col='#f4f7fa',tail=16)=>`<g class="${cls}"><path d="M${-w} ${tail}L0 ${-len}L${w} ${tail}Z" fill="${col}" stroke="#000" stroke-width="1"/></g>`;
const hub=`<circle r="9" fill="#1b2027" stroke="#000"/><circle r="3" fill="#555"/>`;
const asiA=v=>clamp(v,0,200)/200*340;
const G={
  asi(sz){let s=`<path d="${arc(90,asiA(45),asiA(102))}" stroke="#fff" stroke-width="7" fill="none"/><path d="${arc(83,asiA(50),asiA(125))}" stroke="#18c24a" stroke-width="7" fill="none"/><path d="${arc(83,asiA(125),asiA(154))}" stroke="#ffcc00" stroke-width="7" fill="none"/>${ln(...pol(asiA(154),74),...pol(asiA(154),96),'#ff3b3b',5)}`;
    s+=ticks(0,340,40,94,86,2)+ticks(0,340,10,96,80,3);for(let v=0;v<=200;v+=20){if(v===0)continue;const[x,y]=pol(asiA(v),64);s+=T_(x,y,v,{s:16})}
    s+=T_(0,-28,'AIRSPEED',{s:10,c:'#9aa6b3'})+T_(0,30,'KNOTS',{s:11,c:'#9aa6b3'})+needle('nA')+hub;return bez(s,sz)},
  alt(sz){let s=ticks(0,360,50,96,88,2)+ticks(0,360,10,97,80,3);for(let i=0;i<10;i++){const[x,y]=pol(i*36,66);s+=T_(x,y,i,{s:22})}
    s+=`<rect x="34" y="-13" width="52" height="26" rx="3" fill="#000" stroke="#555"/>${T_(60,0,'29.92',{s:13,mono:1,x:'class="kw"'})}`;
    s+=T_(0,-36,'ALT',{s:11,c:'#9aa6b3'})+T_(0,40,'100 FEET',{s:9,c:'#9aa6b3'});
    s+=`<g class="n10k"><path d="M-1.5 0L-1.5 -80L-8 -94L8 -94L1.5 -80L1.5 0Z" fill="#cfd6de"/></g>`+needle('n1k',52,8)+needle('n100',88,4)+hub;return bez(s,sz)},
  vsi(sz){const va=v=>-90+clamp(v,-2000,2000)/2000*170;let s='';for(let v=-2000;v<=2000;v+=100){const[x1,y1]=pol(va(v),96),[x2,y2]=pol(va(v),v%500?88:80);s+=ln(x1,y1,x2,y2,'#e9eef3',v%500?2:3.5)}
    for(const v of[0,500,1000,1500,2000]){[v,-v].forEach(q=>{if(q===-0)return;const[x,y]=pol(va(q),64);s+=T_(x,y,Math.abs(q)/100,{s:18})})}
    s+=T_(-40,-34,'UP',{s:12,c:'#9aa6b3'})+T_(-40,36,'DOWN',{s:12,c:'#9aa6b3'})+T_(22,-10,'VERTICAL SPEED',{s:8,c:'#9aa6b3'})+T_(22,8,'100 FT/MIN',{s:8,c:'#9aa6b3'})+needle('nV',88,4)+hub;return bez(s,sz)},
  ai(sz){const id=uid('aic');let lad='';for(let p=-30;p<=30;p+=5){if(!p)continue;const y=-p*3.2,w=p%10?14:30;lad+=ln(-w,y,w,y,'#fff',2);if(!(p%10)){lad+=T_(-w-12,y,Math.abs(p),{s:10})+T_(w+12,y,Math.abs(p),{s:10})}}
    let bk='';for(const b of[-60,-30,-20,-10,10,20,30,60]){const[x1,y1]=pol(b,92),[x2,y2]=pol(b,Math.abs(b)%30?84:78);bk+=ln(x1,y1,x2,y2,'#fff',3)}
    for(const b of[-45,45]){const[x,y]=pol(b,88);bk+=`<path d="M${f1(x)} ${f1(y)}m0 -5l5 5-5 5-5-5z" fill="#fff" transform="rotate(${b} ${f1(x)} ${f1(y)})"/>`}
    const s=`<clipPath id="${id}"><circle r="100"/></clipPath><g clip-path="url(#${id})"><g class="hz"><rect x="-320" y="-640" width="640" height="640" fill="url(#skyg)"/><rect x="-320" y="0" width="640" height="640" fill="url(#gndg)"/><path d="M-320 0H320" stroke="#fff" stroke-width="3"/>${lad}<path d="M0 -92l-8 -0 8 14 8-14z" fill="#ffb21e"/></g></g>${bk}<path d="M0 -100l-9 -0 9 15 9-15z" fill="#fff"/><path d="M-70 4H-22L-12 16L0 4L12 16L22 4H70" stroke="#ffb21e" stroke-width="6" fill="none" stroke-linejoin="round"/><circle r="4.5" fill="#ffb21e"/>`;
    return bez(s,sz)},
  hi(sz,bug=false){let c=ticks(0,355,71,96,90,2)+ticks(0,350,35,96,84,3);const L=['N','3','6','E','12','15','S','21','24','W','30','33'];L.forEach((t,i)=>{c+=`<g transform="rotate(${i*30})">${T_(0,-70,t,{s:i%3?18:24,c:i%3?'#e9eef3':'#fff'})}</g>`});
    const s=`<g class="card">${c}${bug?'<path class="bug" d="M-9 -101h18v8l-4 0-5 6-5-6-4 0z" fill="#26dcf2"/>':''}</g><path d="M0 -84l-7 -14h14z" fill="#ffb21e"/><path d="M0 -40v58M-30 0h60M-13 24h26" stroke="#ffb21e" stroke-width="5" stroke-linecap="round"/>`;return bez(s,sz)},
  tc(sz){let s=`<path d="${arc(80,-110,-70)}" stroke="#333" fill="none"/>`;for(const a of[0,-20,20]){const[x1,y1]=pol(a-90,92),[x2,y2]=pol(a-90,74);s+=ln(x1,y1,x2,y2,'#fff',5);const[x3,y3]=pol(a+90,92),[x4,y4]=pol(a+90,74);s+=ln(x3,y3,x4,y4,'#fff',5)}
    s+=T_(-74,-38,'L',{s:16})+T_(74,-38,'R',{s:16})+T_(0,-56,'TURN COORDINATOR',{s:9,c:'#9aa6b3'})+T_(0,-42,'2 MIN',{s:10,c:'#9aa6b3'})+T_(0,90,'NO PITCH INFORMATION',{s:7,c:'#9aa6b3'});
    s+=`<path d="M-48 50Q0 76 48 50" stroke="#c9d1da" stroke-width="22" fill="none" stroke-linecap="round" opacity=".18"/><path d="M-6 52v20M6 52v20" stroke="#000" stroke-width="2"/><g class="ball"><circle cx="0" cy="62" r="9" fill="#0a0a0a" stroke="#9aa" stroke-width="1.5"/></g>`;
    s+=`<g class="tcp"><path d="M-74 0H-18L-10 -8H10L18 0H74" stroke="#fff" stroke-width="6" fill="none" stroke-linejoin="round"/><circle r="10" fill="#fff"/><path d="M0 -10V-22" stroke="#fff" stroke-width="5"/></g>`;return bez(s,sz)},
  cdi(sz,gs=false){let c=ticks(0,355,71,96,90,2)+ticks(0,350,35,96,84,3);for(let i=0;i<12;i++)c+=`<g transform="rotate(${i*30})">${T_(0,-72,String(i*30),{s:12})}</g>`;
    let dots='';for(let i=1;i<=5;i++)dots+=`<circle cx="${i*13}" cy="0" r="3.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="${-i*13}" cy="0" r="3.5" fill="none" stroke="#fff" stroke-width="2"/>`;
    let gd='';if(gs)for(let i=1;i<=5;i++)gd+=`<circle cx="0" cy="${i*13}" r="3" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="0" cy="${-i*13}" r="3" fill="none" stroke="#fff" stroke-width="1.6"/>`;
    const s=`<g class="card">${c}</g><path d="M0 -84l-7 -12h14z" fill="#fff"/><path d="M0 84l-7 12h14z" fill="#fff" opacity=".6"/><circle r="70" fill="#050608"/><circle r="6" fill="none" stroke="#fff" stroke-width="2"/>${dots}${gd}
     <g class="fto"><path d="M28 -50l12 -16 12 16z" fill="#fff"/>${T_(40,-38,'TO',{s:11})}</g><g class="ffr" style="display:none"><path d="M28 -66l12 16 12 -16z" fill="#fff"/>${T_(40,-38,'FR',{s:11})}</g><g class="off"><rect x="-58" y="-50" width="30" height="16" fill="url(#hatch)"/>${T_(-43,-58,'NAV',{s:9,c:'#ff4545'})}</g>
     ${gs?'<g class="gsn"><path d="M-60 0H60" stroke="#fff" stroke-width="4"/></g>':''}<g class="ndl"><path d="M0 -64V64" stroke="#fff" stroke-width="4.5"/></g>
     <circle cx="-86" cy="86" r="16" fill="#1d232b" stroke="#000"/>${T_(-86,86,'OBS',{s:8,c:'#9aa6b3'})}`;return bez(s,sz)},
  hsi(sz){let c=ticks(0,355,71,96,90,2)+ticks(0,350,35,96,84,3);const L=['N','3','6','E','12','15','S','21','24','W','30','33'];L.forEach((t,i)=>{c+=`<g transform="rotate(${i*30})">${T_(0,-72,t,{s:i%3?15:19})}</g>`});
    let dots='';for(let i=1;i<=2;i++)dots+=`<circle cx="${i*24}" cy="0" r="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="${-i*24}" cy="0" r="4" fill="none" stroke="#fff" stroke-width="2"/>`;
    const s=`<g class="card">${c}<g class="crs"><path d="M0 -62V-34M0 34V62" stroke="#3dff8f" stroke-width="6"/><path d="M0 -66l-9 14h18z" fill="#3dff8f"/>${dots}<g class="bar"><path d="M0 -30V30" stroke="#3dff8f" stroke-width="6"/></g><g class="flag"><path d="M0 -24l-8 12h16z" fill="#fff"/></g></g></g><path d="M0 -84l-7 -14h14z" fill="#ffb21e"/><path d="M0 -14v26M-16 0h32M-7 14h14" stroke="#ffb21e" stroke-width="4" stroke-linecap="round"/>`;return bez(s,sz)},
  rmi(sz,two=true){let c=ticks(0,355,71,96,90,2)+ticks(0,350,35,96,84,3);const L=['N','3','6','E','12','15','S','21','24','W','30','33'];L.forEach((t,i)=>{c+=`<g transform="rotate(${i*30})">${T_(0,-72,t,{s:i%3?15:19})}</g>`});
    const s=`<g class="card">${c}</g><path d="M0 -84l-7 -14h14z" fill="#ffb21e"/>${two?`<g class="n2"><path d="M-4 -58V58M4 -58V58" stroke="#3dff8f" stroke-width="3"/><path d="M0 -76l-10 18h20z" fill="#3dff8f"/></g>`:''}<g class="n1"><path d="M0 -60V68" stroke="#26dcf2" stroke-width="6"/><path d="M0 -80l-11 22h22z" fill="#26dcf2"/><path d="M-9 68h18" stroke="#26dcf2" stroke-width="6"/></g>${hub}`;return bez(s,sz)},
  suction(sz){const a=v=>-120+v/10*240;let s=ticks(-120,120,20,96,88,2)+`<path d="${arc(84,a(4.5),a(5.5))}" stroke="#18c24a" stroke-width="10" fill="none"/>`;for(let v=0;v<=10;v+=2){const[x,y]=pol(a(v),66);s+=T_(x,y,v,{s:18})}s+=T_(0,40,'SUCTION',{s:12,c:'#9aa6b3'})+T_(0,56,'IN. HG',{s:10,c:'#9aa6b3'})+needle('nS',84,4)+hub;return bez(s,sz)}
};
G.set={
  asi(e,v){rot($('.nA',e),asiA(v))},
  alt(e,a,kw){rot($('.n100',e),(a%1000)/1000*360);rot($('.n1k',e),(a%10000)/10000*360);rot($('.n10k',e),a/100000*360);if(kw!=null)setT($('.kw',e),kw.toFixed(2))},
  vsi(e,v){rot($('.nV',e),-90+clamp(v,-2000,2000)/2000*170)},
  ai(e,p,b){const h=$('.hz',e);if(h)h.setAttribute('transform',`rotate(${f1(-b)}) translate(0 ${f1(clamp(p,-40,40)*3.2)})`)},
  hi(e,h,bug){rot($('.card',e),-h);if(bug!=null)rot($('.bug',e),bug)},
  tc(e,rate,ball){rot($('.tcp',e),clamp(rate/3*20,-38,38));tr($('.ball',e),clamp(ball,-1,1)*40,Math.abs(clamp(ball,-1,1))*-10)},
  cdi(e,obs,dev,flag,gsd){rot($('.card',e),-obs);tr($('.ndl',e),clamp(dev,-5.4,5.4)*13,0);const a=$('.fto',e),b=$('.ffr',e),o=$('.off',e);
    if(a)a.style.display=flag==='TO'?'':'none';if(b)b.style.display=flag==='FR'?'':'none';if(o)o.style.display=flag==='OFF'?'':'none';if(gsd!=null)tr($('.gsn',e),0,clamp(-gsd,-5.4,5.4)*13)},
  hsi(e,h,crs,dev,flag){rot($('.card',e),-h);rot($('.crs',e),crs);tr($('.bar',e),clamp(dev,-2.3,2.3)*24,0);const f=$('.flag',e);if(f){f.style.display=flag==='OFF'?'none':'';f.setAttribute('transform',flag==='FR'?'rotate(180 0 0) translate(0 0)':'')}},
  rmi(e,h,b1,b2){rot($('.card',e),-h);rot($('.n1',e),b1-h);if(b2!=null)rot($('.n2',e),b2-h)},
  suction(e,v){rot($('.nS',e),-120+clamp(v,0,10)/10*240)}
};

/* ===================== DECK ENGINE ===================== */
(function(){
const stage=$('#stage'),vp=$('#vp'),fxl=$('#fx');
document.body.insertAdjacentHTML('afterbegin',GDEF);
let cur=-1,curEl=null,kill=[],busy=false;
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`scale(${k})`;stage.style.left=((innerWidth-1920*k)/2)+'px';stage.style.top=((innerHeight-1080*k)/2)+'px'}
addEventListener('resize',fit);fit();
function ctx(){return{every:(ms,f)=>{const i=setInterval(f,ms);kill.push(()=>clearInterval(i));return i},after:(ms,f)=>{const i=setTimeout(f,ms);kill.push(()=>clearTimeout(i));return i},
  raf:f=>{let on=true,id,l=performance.now();const go=t=>{if(!on)return;const dt=Math.min(.05,(t-l)/1000);l=t;f(t,dt);id=requestAnimationFrame(go)};id=requestAnimationFrame(go);kill.push(()=>{on=false;cancelAnimationFrame(id)})},
  on:(el,ev,f,o)=>{el.addEventListener(ev,f,o);kill.push(()=>el.removeEventListener(ev,f,o))},add:f=>kill.push(f)}}
function chrome(sl,i){let h='';
  if(sl.el||sl.part)h+=`<div class="kick in">${(sl.el||'').split(' ').filter(Boolean).map(c=>`<span class="el${/^(\d|[KRS]\d)/.test(c)?'':' pt'}">${c}</span>`).join('')}<span class="tx">${sl.part||''}</span></div>`;
  if(sl.src)h+=`<div class="src">${sl.src}</div>`;
  if(i>0)h+=`<div class="pg"><span>PG</span><b>${String(i+1).padStart(2,'0')}</b><span>/${S.length}</span></div>`;return h}
function build(i){const sl=S[i],el=document.createElement('section');el.className='s '+(sl.cls||'');el.setAttribute('aria-label',`Slide ${i+1}: ${sl.title||''}`);el.innerHTML=chrome(sl,i)+sl.html();return el}
function notes(i){const sl=S[i],n=sl.notes||'',box=$('#notes');box.innerHTML=`<h4>Speaker notes · slide ${i+1}: ${esc(sl.title||'')}</h4>`+(n?n.split(/\n+/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join(''):'<p class="dim">No notes on this slide.</p>')}
function go(n,dir){n=Math.max(0,Math.min(S.length-1,n));if(n===cur||busy)return;dir=dir||(n>cur?1:-1);
  kill.forEach(f=>{try{f()}catch(e){}});kill=[];
  const old=curEl,el=build(n);stage.appendChild(el);
  const fx=RMo||!old?'none':(dir<0?'back':(S[n].fx||'pan'));cur=n;curEl=el;busy=!!old;
  try{if(location.hash!=='#s'+(n+1))history.replaceState(null,'','#s'+(n+1))}catch(e){}
  $('#barf').style.width=((n+1)/S.length*100)+'%';notes(n);markOv();
  transit(old,el,fx,()=>{if(old&&old.parentNode)old.remove();busy=false});
  try{dispatchEvent(new CustomEvent('deck:go',{detail:{n,fx,sl:S[n],el}}))}catch(e){}
  if(S[n].init){try{S[n].init(el,ctx())}catch(e){console.error('init',n+1,e)}}}
const E='cubic-bezier(.65,0,.25,1)';
function transit(a,b,fx,done){
  if(fx==='none'){done();return}
  const an=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:E},o));
  if(fx==='pan'||fx==='back'){const s=fx==='back'?-1:1;an(a,[{transform:'none',opacity:1,filter:'blur(0)'},{transform:`translateX(${-s*18}%)`,opacity:0,filter:'blur(6px)'}],{duration:620});an(b,[{transform:`translateX(${s*18}%)`,opacity:0,filter:'blur(6px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:620}).onfinish=done;return}
  if(fx==='bank'){a.style.transformOrigin=b.style.transformOrigin='50% 60%';an(a,[{transform:'none',opacity:1},{transform:'rotate(-24deg) scale(.86)',opacity:0}],{duration:700});an(b,[{transform:'rotate(24deg) scale(1.12)',opacity:0},{opacity:0,offset:.25},{transform:'none',opacity:1}],{duration:900}).onfinish=done;return}
  if(fx==='scan'){const h=document.createElement('div');h.style.cssText='position:absolute;top:0;bottom:0;width:6px;background:#26dcf2;box-shadow:0 0 40px 14px #26dcf288,0 0 120px 30px #26dcf233';fxl.appendChild(h);
    an(h,[{transform:'translateX(-20px)'},{transform:'translateX(1940px)'}],{duration:950});an(b,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:950});an(a,[{opacity:1},{opacity:.1}],{duration:950}).onfinish=()=>{h.remove();done()};return}
  if(fx==='radar'){const o=document.createElement('div');o.style.cssText='position:absolute;left:960px;top:540px;width:4400px;height:4400px;margin:-2200px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 300deg,#3dff8f22 330deg,#3dff8fcc 359deg,transparent 360deg)';fxl.appendChild(o);
    an(o,[{transform:'rotate(0deg)',opacity:1},{opacity:1,offset:.75},{transform:'rotate(360deg)',opacity:0}],{duration:1100,easing:'linear'});an(a,[{opacity:1},{opacity:0}],{duration:600});
    const ab=an(b,[{clipPath:'polygon(50% 50%,50% 0,50% 0,50% 0,50% 0,50% 0,50% 0)'},{clipPath:'polygon(50% 50%,50% 0,100% 0,100% 100%,0 100%,0 0,49.9% 0)'}],{duration:900,easing:'linear'});ab.onfinish=()=>{ab.cancel();o.remove();done()};return}
  if(fx==='warp'){const c=document.createElement('canvas');c.width=1920;c.height=1080;c.style.cssText='position:absolute;inset:0';const g=c.getContext('2d');
    for(let i=0;i<260;i++){const t=Math.random()*TAU,r0=40+Math.random()*260,r1=r0+400+Math.random()*1100;g.strokeStyle=['#fff','#ff4fd8','#26dcf2','#ffb21e'][i%4];g.globalAlpha=.25+Math.random()*.55;g.lineWidth=1+Math.random()*3;g.beginPath();g.moveTo(960+Math.cos(t)*r0,540+Math.sin(t)*r0*.6);g.lineTo(960+Math.cos(t)*r1,540+Math.sin(t)*r1*.6);g.stroke()}
    fxl.appendChild(c);an(c,[{transform:'scale(.4)',opacity:0},{opacity:1,offset:.45},{transform:'scale(2.4)',opacity:0}],{duration:1100,easing:'ease-in'});an(a,[{transform:'none',opacity:1},{transform:'scale(1.4)',opacity:0}],{duration:600,easing:'ease-in'});
    an(b,[{transform:'scale(.8)',opacity:0},{opacity:0,offset:.45},{transform:'none',opacity:1}],{duration:1100}).onfinish=()=>{c.remove();done()};return}
  if(fx==='frost'){const c=document.createElement('canvas');c.width=1920;c.height=1080;c.style.cssText='position:absolute;inset:0';const g=c.getContext('2d');fxl.appendChild(c);
    const br=[];for(let i=0;i<34;i++){const e=Math.random()<.5;br.push({x:e?(Math.random()<.5?0:1920):Math.random()*1920,y:e?Math.random()*1080:(Math.random()<.5?0:1080),a:0,l:0,d:0})}
    br.forEach(q=>{q.a=Math.atan2(540-q.y,960-q.x)+(Math.random()-.5)*1.4});let f=0;
    const grow=()=>{f++;g.lineCap='round';br.forEach(q=>{for(let s=0;s<3;s++){const nx=q.x+Math.cos(q.a)*14,ny=q.y+Math.sin(q.a)*14;g.strokeStyle=`rgba(${200+Math.random()*55},240,255,${.5+Math.random()*.4})`;g.lineWidth=2.4;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(nx,ny);g.stroke();
      if(Math.random()<.5){const sa=q.a+(Math.random()<.5?1:-1)*1.047;g.lineWidth=1.2;g.beginPath();g.moveTo(nx,ny);g.lineTo(nx+Math.cos(sa)*26,ny+Math.sin(sa)*26);g.stroke()}q.x=nx;q.y=ny;q.a+=(Math.random()-.5)*.35}});
      g.fillStyle='rgba(220,240,255,.035)';g.fillRect(0,0,1920,1080);if(f<26)requestAnimationFrame(grow)};grow();
    an(a,[{opacity:1,filter:'blur(0)'},{opacity:.6,filter:'blur(3px)',offset:.5},{opacity:0,filter:'blur(8px)'}],{duration:1100});
    an(c,[{opacity:1,transform:'none'},{opacity:1,offset:.55},{opacity:0,transform:'scale(1.15)'}],{duration:1300});
    an(b,[{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:1300}).onfinish=()=>{c.remove();done()};return}
  if(fx==='boot'||fx==='redx'){const o=document.createElement('div');o.style.cssText='position:absolute;inset:0;background:repeating-linear-gradient(0deg,#000 0 2px,#071018 2px 4px)';
    if(fx==='redx')o.innerHTML='<svg viewBox="0 0 1920 1080" style="position:absolute;inset:0"><path d="M660 240L1260 840M1260 240L660 840" stroke="#ff4545" stroke-width="26" stroke-linecap="round"/></svg>';
    else o.innerHTML='<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:700 34px B612 Mono,monospace;color:#3dff8f;text-align:center;line-height:1.7">SYSTEM TEST<br><span style="color:#26dcf2">ADAHRS · ADC · NAV · GPS</span><br>OK</div>';
    fxl.appendChild(o);an(a,[{opacity:1},{opacity:0}],{duration:160});an(o,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.6},{opacity:0}],{duration:1000,easing:'steps(8)'});
    an(b,[{opacity:0},{opacity:0,offset:.55},{opacity:.6,offset:.65},{opacity:.1,offset:.7},{opacity:1}],{duration:1000,easing:'linear'}).onfinish=()=>{o.remove();done()};return}
  if(fx==='decomp'){const o=document.createElement('div');o.style.cssText='position:absolute;inset:0;background:radial-gradient(circle at 70% 40%,#fff 0,#e8f2ff 30%,#9fb6cf88 70%,#00000000 100%)';fxl.appendChild(o);
    an(a,[{transform:'none',opacity:1},{transform:'translate(-14px,8px)',offset:.1},{transform:'translate(12px,-10px)',offset:.2},{transform:'scale(1.08)',opacity:0}],{duration:520});
    an(o,[{opacity:0},{opacity:1,offset:.12},{opacity:.85,offset:.4},{opacity:0}],{duration:1300,easing:'ease-out'});
    an(b,[{opacity:0,filter:'blur(14px)'},{opacity:0,offset:.3},{opacity:1,filter:'blur(0)'}],{duration:1300}).onfinish=()=>{o.remove();done()};return}
  if(fx==='climb'){an(a,[{transform:'none',opacity:1},{transform:'translateY(30%)',opacity:0}],{duration:700});an(b,[{transform:'translateY(-30%)',opacity:0,filter:'blur(8px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:800}).onfinish=done;return}
  an(a,[{opacity:1},{opacity:0}],{duration:350});an(b,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:700}).onfinish=done}
const ovg=$('#ovg');
function buildOv(){ovg.innerHTML=S.map((s,i)=>`<button data-i="${i}"><span class="n">${i+1} · ${esc(s.part||'')}</span><span class="h">${esc(s.title||'')}</span></button>`).join('')}
function markOv(){$$('button',ovg).forEach((b,i)=>b.classList.toggle('cur',i===cur))}
ovg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#ov').classList.remove('on');go(+b.dataset.i)});
const tog=id=>$('#'+id).classList.toggle('on');
function full(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else document.exitFullscreen()}catch(e){}}
addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select')){if(e.key==='Escape')e.target.blur();else if(!['ArrowRight','ArrowLeft'].includes(e.key)||e.target.type!=='range')return;else return}
  const k=e.key;if(['ArrowRight','PageDown',' '].includes(k)||(k==='Enter'&&!e.target.matches('button'))){e.preventDefault();go(cur+1)}
  else if(['ArrowLeft','PageUp','Backspace'].includes(k)){e.preventDefault();go(cur-1)}
  else if(k==='Home')go(0);else if(k==='End')go(S.length-1);
  else if(k==='n'||k==='N')tog('notes');else if(k==='o'||k==='O'||k==='g'||k==='G')tog('ov');else if(k==='f'||k==='F')full();
  else if(k==='Escape'){$('#ov').classList.remove('on');$('#notes').classList.remove('on')}});
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);$('#bn').onclick=()=>tog('notes');$('#bo').onclick=()=>tog('ov');$('#bf').onclick=full;
let tX=null;vp.addEventListener('touchstart',e=>{tX=e.touches[0].clientX},{passive:true});
vp.addEventListener('touchend',e=>{if(tX==null)return;const d=e.changedTouches[0].clientX-tX;if(Math.abs(d)>70&&!e.target.closest('input,button,.drag'))go(cur+(d<0?1:-1));tX=null});
window.DECK={go,cur:()=>cur,start(){buildOv();const m=/^#s(\d+)$/.exec(location.hash);go(m?(+m[1]-1):0);setTimeout(()=>$('#toast').style.opacity=0,5500)}};
addEventListener('hashchange',()=>{const m=/^#s(\d+)$/.exec(location.hash);if(m&&+m[1]-1!==cur)go(+m[1]-1)});
})();
const goto=title=>{const i=S.findIndex(s=>s.title===title||s.id===title);if(i>=0)DECK.go(i)};

/* section divider: altimeter-drum number + decoding title */
function divider(num,l1,l2,sub,codes,scene,id){
  return{id,part:'Section '+num,title:`${l1} ${l2}`,fx:'warp',cls:'div',scene,el:codes,
    html:()=>`<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:34px">
      <div class="drum in">${String(num).padStart(2,'0').split('').map(d=>`<div class="dw"><div data-d="${d}">${'0123456789'.repeat(3).split('').map(x=>`<span>${x}</span>`).join('')}</div></div>`).join('')}</div>
      <h1 class="t in d2" style="font-size:118px;line-height:.95;margin:0">${l1}<br><span class="c">${l2}</span></h1>
      <p class="lead in d4" style="font-size:30px;max-width:1000px">${sub}</p></div>`,
    init(el,k){$$('.dw div',el).forEach((d,i)=>{const t=+d.dataset.d+20;d.animate([{transform:'translateY(0)'},{transform:`translateY(${-t*210}px)`}],{duration:1500+i*400,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'})})}}}

/* ===================== TASK O HELPERS ===================== */
/* Standard atmosphere (AWH FAA-H-8083-28B, ISA): pressure in psi, inverse, temperature */
const ISA={p:h=>14.696*Math.pow(Math.max(.02,1-6.8756e-6*h),5.2559),
  h:p=>(1-Math.pow(p/14.696,1/5.2559))/6.8756e-6,
  t:h=>h<36089?15-1.98*h/1000:-56.5};
const fA=h=>Math.round(h).toLocaleString('en-US');
const fr=(n,d=1)=>(+n).toFixed(d);
/* cabin model used by several slides: controller holds the selected cabin altitude until the max differential is reached */
function cabinOf(h,sel,dp){const pa=ISA.p(h);if(h<=sel)return{c:h,dp:0,mode:'UNPRESSURIZED',pa};const ps=ISA.p(sel);
  if(ps-pa<=dp)return{c:sel,dp:ps-pa,mode:'ISOBARIC',pa};return{c:ISA.h(pa+dp),dp,mode:'DIFFERENTIAL',pa}}
const card=(h,p,cls='')=>`<div class="card ${cls}"><h3>${h}</h3><p>${p}</p></div>`;

/* ===================== 1 TITLE ===================== */
S.push({id:'title',title:'High Altitude Operations: Pressurization',part:'CFI · Area II · Task O',fx:'warp',scene:['limb','limb',.35],full:true,
html:()=>`<canvas id="tcv" style="position:absolute;inset:0;width:100%;height:100%"></canvas>
<div style="position:absolute;left:96px;bottom:112px;width:980px;padding:40px 46px 36px;background:linear-gradient(90deg,#04060af2,#04060ad0 70%,#04060a00);border-left:4px solid var(--cy)">
 <div class="in" style="display:flex;gap:12px;align-items:center"><span class="el">II.O</span><span style="font-size:22px;color:#a9b6c4">Flight Instructor · FAA-S-ACS-25 · Technical Subject Areas</span></div>
 <h1 class="in d1" style="font-family:'Chakra Petch',sans-serif;font-size:108px;line-height:.92;letter-spacing:-.02em;margin:24px 0 22px;font-weight:700">High Altitude<br>Operations<br><span class="c">Pressurization</span></h1>
 <p class="in d2" style="font-size:27px;color:#cfd8e2;margin:0;max-width:860px;line-height:1.4">Up here the air outside won't keep you conscious. The cabin will, until it doesn't.</p>
 <p class="in d3 mono" style="font-size:20px;color:#7f8c9c;margin:22px 0 0">CFI GROUND LESSON</p></div>
<div class="in d4" style="position:absolute;right:120px;top:150px;display:grid;grid-template-columns:repeat(2,250px);gap:14px">
 ${[['ALT','tA','c'],['CABIN','tC','g'],['ΔP psi','tD','a'],['OAT °C','tT','w']].map(([l,i,c])=>`<div style="background:#000c;border:1px solid #2a3340;border-radius:10px;padding:12px 18px"><div style="font-size:15px;color:#7d8898;letter-spacing:.12em">${l}</div><div id="${i}" class="read ${c}" style="font-size:44px">--</div></div>`).join('')}</div>
<div class="src" style="left:auto;right:110px;text-align:right">Press <b class="c">→</b> to begin · <b class="c">N</b> speaker notes · <b class="c">O</b> all slides · <b class="c">M</b> sound</div>`,
init(el,k){const c=$('#tcv',el),g=c.getContext('2d');c.width=1920;c.height=1080;const CX=1460,CY=640,R=230;
  const out=[],inn=[];for(let i=0;i<1500;i++){let x,y;do{x=1000+Math.random()*900;y=360+Math.random()*620}while(Math.hypot(x-CX,y-CY)<R+14);out.push({x,y,r:Math.random(),vx:0,vy:0})}
  for(let i=0;i<620;i++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*(R-14);inn.push({x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,r:Math.random()})}
  let T0=performance.now();
  k.raf(t=>{const s=((t-T0)/1000)%30,h=41000*Math.min(1,Math.max(0,s-1)/17)**1.3,cb=cabinOf(h,8000,8.6),ro=ISA.p(h)/14.696,ri=ISA.p(cb.c)/14.696;
    setT($('#tA',el),h<18000?fA(Math.round(h/100)*100):'FL'+String(Math.round(h/100)).padStart(3,'0'));setT($('#tC',el),fA(Math.round(cb.c/50)*50));setT($('#tD',el),fr(cb.dp,1));setT($('#tT',el),fr(ISA.t(h),0));
    g.clearRect(0,0,1920,1080);
    const gr=g.createRadialGradient(CX,CY,R*.2,CX,CY,R*2.2);gr.addColorStop(0,'#26dcf211');gr.addColorStop(1,'#26dcf200');g.fillStyle=gr;g.fillRect(900,300,1020,780);
    for(const p of out){if(p.r>ro)continue;p.x+=(Math.random()-.5)*1.6;p.y+=(Math.random()-.5)*1.6;g.fillStyle='#9fc4ff';g.globalAlpha=.55;g.fillRect(p.x,p.y,3,3)}
    for(const p of inn){if(p.r>ri)continue;let nx=p.x+(Math.random()-.5)*2,ny=p.y+(Math.random()-.5)*2;if(Math.hypot(nx-CX,ny-CY)<R-12){p.x=nx;p.y=ny}g.fillStyle='#3dff8f';g.globalAlpha=.8;g.fillRect(p.x,p.y,3,3)}
    g.globalAlpha=1;g.strokeStyle='#26dcf2';g.lineWidth=5;g.shadowColor='#26dcf2';g.shadowBlur=18;g.beginPath();g.arc(CX,CY,R,0,TAU);g.stroke();g.shadowBlur=0;
    
    const n=16,L=18+cb.dp*7;g.strokeStyle='#ffb21e';g.lineWidth=3;for(let i=0;i<n;i++){const a=i/n*TAU,x1=CX+Math.cos(a)*(R+8),y1=CY+Math.sin(a)*(R+8),x2=CX+Math.cos(a)*(R+8+L),y2=CY+Math.sin(a)*(R+8+L);g.globalAlpha=Math.min(1,cb.dp/3);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-Math.cos(a-.4)*9,y2-Math.sin(a-.4)*9);g.moveTo(x2,y2);g.lineTo(x2-Math.cos(a+.4)*9,y2-Math.sin(a+.4)*9);g.stroke()}
    g.globalAlpha=1;g.font='700 20px B612,sans-serif';g.textAlign='center';g.fillStyle='#3dff8f';g.fillText('CABIN AIR',CX,CY-20);g.fillStyle='#9fc4ff';g.fillText('OUTSIDE AIR',CX,CY+R+150>1040?CY-R-40:CY+R+80);
  })},
notes:`Open with the picture, not the regulation. The green dots are the air inside the pressure vessel, the blue dots are the air outside. As we climb to FL410 the outside air thins out, but the cabin holds about 8,000 ft. The amber arrows are the pressure differential pushing out on the hull.
This lesson covers Task O in the CFI ACS (FAA-S-ACS-25): how pressurization works and fails, what altitude does to the body, and how to manage the risk.
Everything in this deck comes from FAA sources: AC 61-107B with Change 1 (current), the PHAK, the AFH, the AMT Handbook (Airframe), the AIM, the Aviation Weather Handbook, the Risk Management Handbook and 14 CFR. The title animation is illustrative: it is not data for any airplane.`});

/* ===================== 2 TASK STANDARD ===================== */
const ELS=[['K1','Fundamental concepts of aircraft pressurization system, including failure modes.','sys'],['K2a','a. Impairment','imp'],['K2b','b. Symptoms of hypoxia','htest'],['K2c','c. Time of useful consciousness (TUC)','tuc'],['K2d','d. Effects of rapid decompression on crew and passengers','boom'],
 ['R1','High altitude flight.','r1'],['R2','Malfunction of pressurization system, if equipment is installed.','r2'],['S1','Operate the pressurization system, if equipment is installed.','s1'],['S2','Respond appropriately to simulated pressurization malfunctions, if equipment is installed.','s2']];
const CAEL=[['CA.VIII.B.S3','Brief passengers on use of supplemental oxygen in the case of pressurization malfunction, if equipment is installed.'],['CA.VIII.B.S4','Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate.']];
S.push({id:'std',title:'Task O: the standard',part:'AI.II.O · FAA-S-ACS-25',fx:'scan',scene:['high','strato',.35],
src:'FAA-S-ACS-25, Area II Task O (AI.II.O), pp. 20 to 21 · FAA-S-ACS-7B, CA.VIII.B, pp. 50 to 51 · 14 CFR 61.31(g)',
html:()=>`<h2 class="t sm">What the examiner is <span class="c">looking for</span></h2>
<div class="row"><div class="col" style="width:690px">
 <p class="quote in">"To determine the applicant understands flight in pressurized aircraft at high altitudes, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction."<small>Objective · AI.II.O</small></p>
 <div class="card in d3" style="margin-top:12px"><h3 class="a">Where this comes from: 14 CFR 61.31(g)</h3><p>To act as PIC of a pressurized airplane with a service ceiling or maximum operating altitude above 25,000 ft MSL (whichever is lower), you need logged ground training and flight training from an authorized instructor, each with an endorsement (exceptions in 61.31(g)(3)).</p></div></div>
 <div class="col grow"><div class="lbl in"><span>Exact ACS wording · tap an element to jump to it</span><span>K2 = "Physiological factors, including:" a to d</span></div>
 <div class="grid3" id="elg">${ELS.map(([c,t,id],i)=>`<button class="card in d${Math.min(8,i+1)}" data-go="${id}" style="text-align:left;cursor:pointer;min-height:150px;padding:16px 20px;border-color:${c[0]==='K'?'#26dcf255':c[0]==='R'?'#ffb21e55':'#3dff8f55'}"><span class="el" style="color:${c[0]==='K'?'var(--cy)':c[0]==='R'?'var(--am)':'var(--gn)'}">${c}</span><p style="margin-top:10px;font-size:20px;line-height:1.3;color:#e6edf3">${t}</p></button>`).join('')}</div>
 <div class="lbl in d8" style="margin-top:4px;font-size:18px"><span>Commercial Pilot ACS (CA.VIII.B) also tests these two skills</span><span>FAA-S-ACS-7B p. 51</span></div>
 <div class="grid2" style="gap:14px">${CAEL.map(([c,t])=>`<button class="card in d8" data-go="ca" style="text-align:left;cursor:pointer;padding:8px 16px;border-color:#3dff8f55"><span class="el" style="color:var(--gn);font-size:17px">${c}</span><p style="margin-top:6px;font-size:17px;line-height:1.3;color:#e6edf3">${t}</p></button>`).join('')}</div></div></div>`,
init(el,k){$$('[data-go]',el).forEach(b=>k.on(b,'click',()=>goto(b.dataset.go)))},
notes:`Task O sits in Area II, Technical Subject Areas. The objective is quoted from the ACS.
Knowledge: K1 is the pressurization system including failure modes; K2 is physiology: impairment, symptoms of hypoxia, time of useful consciousness, and effects of rapid decompression on crew and passengers.
Risk management: R1 high altitude flight, R2 malfunction of the pressurization system if equipment is installed. Skills: S1 operate the system and S2 respond to simulated malfunctions, both if equipment is installed.
The regulatory hook is 14 CFR 61.31(g): pressurized airplane, service ceiling or max operating altitude above 25,000 ft MSL, whichever is lower. Ground training topics in (g)(1): high-altitude aerodynamics and meteorology, respiration, hypoxia, duration of consciousness without oxygen, prolonged oxygen use, gas expansion and bubble formation, prevention, decompression, and other physiology. Flight training in (g)(2): normal cruise above 25,000, simulated rapid decompression without actually depressurizing the aircraft, and emergency descent.
Element stems, exact ACS wording. Knowledge: "The applicant demonstrates instructional knowledge by describing and explaining:" Risk management: "The applicant explains and teaches how to identify and manage risk associated with:" Skills: "The applicant demonstrates and simultaneously explains how to:"
K = knowledge, R = risk management, S = skills. R2, S1 and S2 apply only "if equipment is installed." ACS references for the task: AC 61-107; AIM; FAA-H-8083-2, FAA-H-8083-3, FAA-H-8083-9, FAA-H-8083-25; POH/AFM.
Commercial Pilot ACS (FAA-S-ACS-7B) Task CA.VIII.B, Pressurization, has the same knowledge, risk and S1 to S2 elements, plus two more skills: S3 "Brief passengers on use of supplemental oxygen in the case of pressurization malfunction, if equipment is installed." and S4 "Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate." Both are taught on the Commercial slide after the S2 simulator.`});

/* ===================== 3 WHY FLY HIGH ===================== */
S.push({id:'why',title:'Why go up there at all?',part:'K1 · Fundamentals',fx:'climb',scene:['high','strato',.4],el:'K1',
src:'PHAK FAA-H-8083-25C, p. 7-34 and Figure 7-41 · AIM 8-1-2a · AC 61-107B CHG 1, p. 8 · slider readouts calculated for the standard atmosphere (AWH FAA-H-8083-28B, p. 4-6)',
html:()=>`<h2 class="t sm">Thin air is <span class="c">efficient</span> air, and it's <span class="r">unsurvivable</span> air</h2>
<div class="row"><div class="col" style="width:620px">${pts(['<b>More efficient.</b> At high altitude an aircraft burns less fuel for a given airspeed (PHAK).','<b>Above the weather.</b> Fly over storms and turbulence in smoother air (PHAK).','<b>The catch:</b> the oxygen is still about <b>21%</b> of the air. Altitude hypoxia comes only from lower <b>pressure</b> (AIM 8-1-2).','So the aircraft <b class="c">must be pressurized</b>, or <b class="a">suitable supplemental oxygen</b> provided for each occupant (PHAK).'],'sm')}
 <div class="card in d6"><p>At <b class="c">18,000 ft</b> standard pressure is <b>7.3 psi</b>, about half of sea level's 14.7 (PHAK Figure 7-41). AC 61-107B: density decreases to 50 percent of its sea-level value at 18,000 ft MSL.</p></div></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="wcv"></canvas></div>
 ${slider('wh','Altitude','0','45000','500','0',' ft')}
 <div class="grid4">${[['Pressure','wp','c'],['inHg','wi','c'],['% of sea level','wq','a'],['ISA temp','wt','w']].map(([l,i,c])=>`<div class="card" style="padding:12px 16px"><div class="dim" style="font-size:16px">${l}</div><div id="${i}" class="read ${c}">--</div></div>`).join('')}</div></div></div>`,
init(el,k){const c=$('#wcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  const m=[];for(let i=0;i<900;i++)m.push({x:Math.random(),y:Math.random(),r:Math.random(),o:Math.random()<.21});
  const sl=$('#wh',el);let h=0,hs=0;const up=()=>{h=+sl.value;setT($('#whv',el),fA(h)+' ft');const p=ISA.p(h);setT($('#wp',el),fr(p,2)+' psi');setT($('#wi',el),fr(p/14.696*29.92,2));setT($('#wq',el),Math.round(p/14.696*100)+'%');setT($('#wt',el),fr(ISA.t(h),0)+'°C')};
  k.on(sl,'input',up);up();
  k.raf(()=>{hs+=(h-hs)*.08;const q=ISA.p(hs)/14.696;g.clearRect(0,0,W,H);
    const bx=W*.08,by=H*.08,bw=W*.5,bh=H*.84;g.strokeStyle='#26dcf2';g.lineWidth=3;g.strokeRect(bx,by,bw,bh);
    g.font='700 18px B612';g.fillStyle='#9fb0c2';g.textAlign='left';g.fillText('One breath of outside air',bx,by-12);
    let n=0,o=0;for(const p of m){if(p.r>q)continue;n++;p.x=clamp(p.x+(Math.random()-.5)*.004,0,1);p.y=clamp(p.y+(Math.random()-.5)*.004,0,1);g.fillStyle=p.o?'#3dff8f':'#5d7fa8';if(p.o)o++;const s=p.o?5:4;g.fillRect(bx+p.x*(bw-6),by+p.y*(bh-6),s,s)}
    const lx=W*.66;g.textAlign='left';g.fillStyle='#3dff8f';g.font='700 30px "B612 Mono"';g.fillText(o+' O₂',lx,by+60);g.fillStyle='#8fb0d8';g.fillText((n-o)+' other',lx,by+104);
    g.fillStyle='#9fb0c2';g.font='700 18px B612';g.fillText('molecules in the box',lx,by+140);g.fillText('O₂ share stays ≈21%',lx,by+170);
    const bar=H*.5,yb=by+220;g.fillStyle='#1b2633';g.fillRect(lx,yb,46,bar);g.fillStyle=q>.5?'#26dcf2':'#ffb21e';g.fillRect(lx,yb+bar*(1-q),46,bar*q);g.strokeStyle='#ff4fd8';g.beginPath();g.moveTo(lx-8,yb+bar*.5);g.lineTo(lx+70,yb+bar*.5);g.stroke();g.fillStyle='#ff4fd8';g.fillText('½ at 18,000',lx+76,yb+bar*.5+6)})},
notes:`PHAK chapter 7 opens the pressurized aircraft section with the reason to fly high: better fuel efficiency at a given airspeed, and the ability to top bad weather and turbulence.
The catch: AIM 8-1-2 says altitude hypoxia comes only from the reduced barometric pressure, because oxygen stays about 21 percent of the air. Drag the slider: the box is one breath. The proportion of green oxygen molecules stays the same, but the total number in each breath falls. At 18,000 ft you are getting about half.
PHAK: to go up there the aircraft must be pressurized or suitable supplemental oxygen must be provided for each occupant. That's the bridge to Task N (supplemental oxygen) and to today's task, pressurization.`});

S.push(divider(1,'Pressurization','Systems','How a sealed cabin holds 8,000 ft while the wings are at FL250. Air in, air out, and the valves that keep the hull in one piece.','K1',['high','strato',.45],'d1'));

/* ===================== 5 FOLLOW THE AIR: full system animation ===================== */
/* Piston layout follows the labels in PHAK Figure 7-40. Turbine layout follows the air cycle system in the AMT Handbook (Airframe), Ch. 16. */
const FLOW={
 p:{name:'Piston · turbocharged (PHAK Figure 7-40)',
  main:[[30,500],[150,500],[300,500],[460,500],[580,500],[580,330],[580,190],[430,150],[430,260],[820,290],[1150,290],[1180,330],[1180,430]],
  cols:['#9fc4ff','#ff9a3d','#ff9a3d','#ffd27a','#3dfff0','#3dfff0','#3dff8f','#3dff8f','#3dff8f','#3dff8f','#3dff8f','#b8c4d0'],
  sub:{h:{pts:[[150,640],[300,640],[460,640],[580,640],[580,505]],col:'#ff6a3d'}},
  steps:[
   ['scoop','Air scoops · ambient air','Outside air enters through the air scoops. Up high it is thin and cold.','cold, thin',[0,1],'PHAK Fig. 7-40'],
   ['tc','Turbocharger compressor section','Engine exhaust spins the turbocharger; its compressor squeezes the ambient air. Out comes compressor discharge air: denser, and hot from compression.','hot, compressed',[1,2],'PHAK p. 7-34, Fig. 7-40'],
   ['ven','Flow control (sonic) venturi','A sonic venturi limits how much air flows into the cabin. PHAK: air "through a sonic venturi (flow limiter)".','metered',[2,3],'PHAK p. 7-34'],
   ['hx','Heat exchanger','Turns pressurization air into conditioned pressurization air before it reaches the cabin.','conditioned',[3,4],'PHAK Fig. 7-40'],
   ['heat','Heat shroud · cabin heat valve','Ambient air warmed in the heat shroud (pre-heated ambient air). The cabin heat valve lets it in when you want heat.','pre-heated',null,'PHAK Fig. 7-40'],
   ['cab','Pressurized cabin · outlets','Conditioned air enters through the forward air outlets and floor level outlets. Cabin, flight deck and baggage form one sealed unit.','cabin air',[4,9],'PHAK pp. 7-34 to 7-35'],
   ['ctl','Cabin altitude controller','You select cabin altitude. In the isobaric range the regulator holds it; in the differential range it limits cabin pressure to a preset differential value.','control',null,'PHAK p. 7-35'],
   ['ofv','Outflow valve','PHAK: air is released from the fuselage by the outflow valve. By regulating the air exit, it allows a constant inflow of air to the pressurized area.','leaving',[9,11],'PHAK p. 7-35'],
   ['sv','Safety / dump valve','Pressure relief, vacuum relief and dump in one valve. Vacuum relief lets external air in when ambient pressure exceeds cabin pressure.','standby',null,'PHAK p. 7-36'],
   ['ob','Overboard','Air leaves continuously: a reasonably fast exchange of air removes stale air and odors.','overboard',[11,12],'PHAK p. 7-35']]},
 t:{name:'Turbine · bleed air + air cycle machine (AMT Handbook Ch. 16)',
  main:[[230,500],[300,500],[420,500],[540,500],[540,585],[660,585],[660,500],[780,500],[780,585],[900,585],[900,500],[1010,500],[1100,500],[1100,330],[1100,200],[820,150],[640,150],[640,290],[430,300],[430,330],[430,400]],
  cols:['#ff6a3d','#ff6a3d','#ffb21e','#ffb21e','#ff9a3d','#ff9a3d','#ffd27a','#ffd27a','#3d9bff','#3d9bff','#3dfff0','#3dfff0','#3dfff0','#3dff8f','#3dff8f','#3dff8f','#3dff8f','#3dff8f','#3dff8f','#b8c4d0'],
  sub:{h:{pts:[[300,505],[300,665],[1010,665],[1010,505]],col:'#ff6a3d'},r:{pts:[[900,300],[960,300],[960,420],[1040,420],[1040,500]],col:'#7fe0a8'}},
  steps:[
   ['eng','Engine compressor · bleed air','Hot, high-pressure air is bled from the engine compressor section. PHAK: "bleed air from the engine compressor section is used to pressurize the cabin."','hot, high pressure',[0,1],'PHAK p. 7-34'],
   ['pack','Pack valve','Opens, closes and modulates to let bleed air into the air conditioning pack. Some warm bleed air is bypassed around the pack toward the mixing valve.','hot',[1,2],'AMT Handbook FAA-H-8083-31B p. 16-36'],
   ['hx1','Primary heat exchanger','Ram air flowing over and through the exchanger lowers the temperature of the bleed air, like a car radiator.','cooler',[2,3],'AMT Handbook FAA-H-8083-31B pp. 16-36 to 16-37'],
   ['cmp','Air cycle machine: compressor','The air is compressed, which raises its temperature, so the secondary exchanger can easily give that heat to the ram air.','hotter, higher pressure',[3,5],'AMT Handbook FAA-H-8083-31B p. 16-38'],
   ['hx2','Secondary heat exchanger','Ram air removes the heat added by the ACM compressor. The air leaves still under pressure.','cooler',[5,7],'AMT Handbook FAA-H-8083-31B p. 16-38'],
   ['trb','Air cycle machine: expansion turbine','The air drives the turbine, then expands at the turbine outlet. Driving the turbine and then expanding lowers the air temperature to near freezing. The turbine drives the compressor on a common shaft.','very cold',[7,9],'AMT Handbook FAA-H-8083-31B p. 16-38'],
   ['ws','Water separator','Cool air can\'t hold as much water, so the separator removes it before the air goes to the cabin. A refrigeration bypass (35°) valve sends warm air around the ACM so the separator stays above freezing.','cold, dry',[9,10],'AMT Handbook FAA-H-8083-31B p. 16-39'],
   ['mix','Temperature control (mixing) valve','Warm bypassed bleed air is mixed with the cold pack air so the air delivered to the cabin is a comfortable temperature.','conditioned',[10,12],'AMT Handbook FAA-H-8083-31B p. 16-36'],
   ['cab','Cabin distribution','Conditioned air goes up into the cabin through the distribution ducts and outlets.','cabin air',[12,17],'AMT Handbook FAA-H-8083-31B p. 16-34'],
   ['rec','Recirculation fan','Large-cabin turbofan aircraft use recirculation fans to reuse up to 50 percent of the cabin air, which reduces the bleed air taken from the engines.','recirculated',null,'AMT Handbook FAA-H-8083-31B p. 16-26'],
   ['ctl','Cabin pressure controller','Selects cabin altitude and rate. Commands the outflow valve: isobaric range, then differential range.','control',null,'PHAK p. 7-35 · AMT p. 16-29'],
   ['ofv','Outflow valve','Regulates the flow of compressed air out of the cabin, keeping the pressure constant by releasing excess pressure into the atmosphere (AC). Valve position determines the pressure level in the cabin (AMT).','leaving',[17,19],'AC p. 34 · AMT p. 16-29'],
   ['sv','Safety valve','Pressure relief, vacuum relief, dump. Vacuum relief lets outside air in only if outside pressure exceeds cabin pressure.','standby',null,'PHAK p. 7-36'],
   ['ob','Overboard','Air leaves through the outflow valve continuously; fresh air keeps coming in from the pack.','overboard',[19,20],'PHAK p. 7-35']]}};
const FBOX={
 p:{scoop:[10,465,60,70],tc:[100,450,110,100],ven:[250,470,100,60],hx:[400,450,120,100],heat:[250,600,260,80],cab:[300,60,960,280],ctl:[330,90,150,70],ofv:[1140,300,80,60],sv:[960,30,90,60],ob:[1140,400,90,60]},
 t:{eng:[20,430,210,140],pack:[270,470,60,60],hx1:[370,450,100,100],cmp:[495,540,90,90],hx2:[610,450,100,100],trb:[735,540,90,90],ws:[860,465,80,70],mix:[975,465,70,70],cab:[300,60,960,280],rec:[920,380,80,80],ctl:[330,90,150,70],ofv:[390,300,80,60],sv:[960,30,90,60],ob:[300,350,90,60]}};
function flowSVG(m){const B=FBOX[m],F=FLOW[m];const lab=(x,y,t,c='#cfd8e2',s=15)=>tx(x,y,t,{s:Math.round(s*1.25),c,sw:5});
  let s=`<defs><linearGradient id="hullg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17324a"/><stop offset="1" stop-color="#0b1824"/></linearGradient>
   <pattern id="fins" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M5 0V10" stroke="#26dcf2" stroke-width="2" opacity=".55"/></pattern>
   <pattern id="filt" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke="#7fe0a8" stroke-width="2"/></pattern></defs>
  <rect x="0" y="0" width="1300" height="720" fill="#05080d00"/>
  ${tx(1290,26,'OUTSIDE: thin, cold air',{s:17,c:'#9fc4ff',a:'end'})}
  <g data-c="cab" class="hot"><rect x="300" y="60" width="960" height="280" rx="140" fill="url(#hullg)" stroke="#26dcf2" stroke-width="4"/>
   ${[0,1,2,3,4,5,6].map(i=>`<rect x="${600+i*80}" y="100" width="36" height="48" rx="14" fill="#26dcf222" stroke="#26dcf2" stroke-width="2"/>`).join('')}
   ${lab(780,250,'PRESSURIZED CABIN',m==='p'?'#3dff8f':'#3dff8f',22)}</g>
  <g data-c="ctl" class="hot"><rect x="335" y="95" width="140" height="62" rx="8" fill="#000" stroke="#26dcf2" stroke-width="2"/>${lab(405,118,'CABIN ALT','#9fb0c2',12)}<text id="fcv" x="405" y="145" fill="#26dcf2" font-size="20" font-weight="700" text-anchor="middle" font-family="B612 Mono">8000</text></g>
  <path d="M475 126C${m==='p'?'800 120 1100 200 1180 300':'470 200 440 250 430 300'}" stroke="#26dcf2" stroke-width="2" stroke-dasharray="6 6" fill="none"/>
  <g data-c="sv" class="hot"><rect x="965" y="40" width="80" height="40" rx="8" fill="#2a0a0a" stroke="#ff4545" stroke-width="3"/>${lab(1005,66,'SV','#ff4545',17)}${lab(1005,28,m==='p'?'SAFETY / DUMP VALVE':'SAFETY VALVE','#ff4545',13)}</g>
  <g data-c="ofv" class="hot"><rect x="${B.ofv[0]+5}" y="${B.ofv[1]+12}" width="70" height="36" rx="8" fill="#0d1a12" stroke="#3dff8f" stroke-width="3"/><g id="fofv"><path d="M-22 0H22" stroke="#3dff8f" stroke-width="6" stroke-linecap="round"/></g>${lab(B.ofv[0]+40,B.ofv[1]-4,'OUTFLOW VALVE','#3dff8f',13)}</g>
  <g data-c="ob" class="hot">${lab(B.ob[0]+45,B.ob[1]+52,'OVERBOARD','#b8c4d0',14)}</g>`;
  if(m==='p'){
   s+=`<g data-c="scoop" class="hot"><path d="M12 470L66 485V515L12 530Z" fill="#0b1a2a" stroke="#9fc4ff" stroke-width="3"/>${lab(40,455,'AIR SCOOP','#9fc4ff',13)}</g>
   <g data-c="tc" class="hot"><circle cx="150" cy="500" r="44" fill="#1a1208" stroke="#ff9a3d" stroke-width="3"/><g class="spin" data-cx="150" data-cy="500">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M150 500L${f1(150+Math.cos(i*TAU/8)*36)} ${f1(500+Math.sin(i*TAU/8)*36)}" stroke="#ff9a3d" stroke-width="5"/>`).join('')}</g>${lab(150,440,'TURBOCHARGER','#ff9a3d',13)}${lab(150,575,'compressor section','#ff9a3d',12)}
    <path d="M150 544V600" stroke="#5b6878" stroke-width="6"/><circle cx="150" cy="618" r="18" fill="#1a1010" stroke="#ff4545" stroke-width="2"/>${lab(150,664,'exhaust turbine','#ff6a6a',12)}</g>
   <g data-c="ven" class="hot"><path d="M255 478h24l14 14h14l14-14h24v44h-24l-14-14h-14l-14 14h-24z" fill="#20160a" stroke="#ffb21e" stroke-width="3"/>${lab(300,550,'SONIC VENTURI','#ffb21e',13)}</g>
   <g data-c="hx" class="hot"><rect x="405" y="460" width="110" height="80" rx="8" fill="url(#fins)" stroke="#26dcf2" stroke-width="3"/>${lab(460,446,'HEAT EXCHANGER','#26dcf2',13)}</g>
   <g data-c="heat" class="hot"><rect x="255" y="620" width="110" height="40" rx="8" fill="#2a1208" stroke="#ff6a3d" stroke-width="3"/>${lab(310,694,'HEAT SHROUD','#ff6a3d',12)}<rect x="430" y="622" width="60" height="36" rx="8" fill="#000" stroke="#ff6a3d" stroke-width="3"/><g id="fchv"><path d="M440 640H480" stroke="#ff6a3d" stroke-width="5"/></g>${lab(460,694,'CABIN HEAT VALVE','#ff6a3d',12)}</g>
   ${lab(430,175,'forward outlets','#3dff8f',13)}${lab(820,315,'floor level outlets','#3dff8f',13)}`}
  else{
   s+=`<g data-c="eng" class="hot"><path d="M25 455L225 470V530L25 545Z" fill="#141b24" stroke="#ffb21e" stroke-width="3"/>${[0,1,2,3,4,5].map(i=>`<path d="M${55+i*26} ${462+i*2}V${538-i*2}" stroke="#ffb21e" stroke-width="3" opacity=".7"/>`).join('')}${lab(125,580,'ENGINE COMPRESSOR','#ffb21e',13)}${lab(125,600,'bleed air','#ff6a3d',12)}</g>
   <g data-c="pack" class="hot"><rect x="275" y="478" width="50" height="44" rx="8" fill="#000" stroke="#ff6a3d" stroke-width="3"/><g id="fpk"><path d="M285 500H315" stroke="#ff6a3d" stroke-width="5"/></g>${lab(300,463,'PACK VALVE','#ff6a3d',12)}</g>
   <g data-c="hx1" class="hot"><rect x="375" y="460" width="90" height="80" rx="8" fill="url(#fins)" stroke="#26dcf2" stroke-width="3"/>${lab(420,446,'PRIMARY HX','#26dcf2',13)}</g>
   <g data-c="hx2" class="hot"><rect x="615" y="460" width="90" height="80" rx="8" fill="url(#fins)" stroke="#26dcf2" stroke-width="3"/>${lab(660,446,'SECONDARY HX','#26dcf2',13)}</g>
   <g data-c="cmp" class="hot"><circle cx="540" cy="585" r="38" fill="#1a1208" stroke="#ff9a3d" stroke-width="3"/><g class="spin" data-cx="540" data-cy="585">${[0,1,2,3,4,5].map(i=>`<path d="M540 585L${f1(540+Math.cos(i*TAU/6)*30)} ${f1(585+Math.sin(i*TAU/6)*30)}" stroke="#ff9a3d" stroke-width="5"/>`).join('')}</g>${lab(540,647,'ACM COMPRESSOR','#ff9a3d',12)}</g>
   <g data-c="trb" class="hot"><circle cx="780" cy="585" r="38" fill="#08121a" stroke="#3d9bff" stroke-width="3"/><g class="spin" data-cx="780" data-cy="585">${[0,1,2,3,4,5].map(i=>`<path d="M780 585L${f1(780+Math.cos(i*TAU/6)*30)} ${f1(585+Math.sin(i*TAU/6)*30)}" stroke="#3d9bff" stroke-width="5"/>`).join('')}</g>${lab(780,647,'ACM TURBINE','#3d9bff',12)}</g>
   <path d="M578 620H742" stroke="#8d9aab" stroke-width="7" stroke-dasharray="3 5"/>${lab(660,612,'shared shaft','#8d9aab',11)}
   <g data-c="ws" class="hot"><rect x="868" y="472" width="64" height="56" rx="20" fill="#06202a" stroke="#3dfff0" stroke-width="3"/><path d="M885 512q15 10 30 0" stroke="#3d9bff" stroke-width="3" fill="none"/>${lab(895,458,'WATER SEP.','#3dfff0',12)}</g>
   <g data-c="mix" class="hot"><circle cx="1010" cy="500" r="26" fill="#000" stroke="#ffd27a" stroke-width="3"/><g id="fmix"><path d="M994 500H1026" stroke="#ffd27a" stroke-width="5"/></g>${lab(1022,458,'TEMP CTRL','#ffd27a',12)}</g>
   <g data-c="rec" class="hot"><rect x="925" y="388" width="70" height="64" rx="8" fill="url(#filt)" stroke="#7fe0a8" stroke-width="3"/>${lab(960,378,'RECIRC FAN','#7fe0a8',12)}</g>
   ${lab(1040,540,'hot bypass','#ff6a3d',12)}${lab(820,140,'distribution ducts','#3dff8f',13)}`}
  return s}
S.push({id:'sys',title:'Follow the air',part:'K1 · Fundamental concepts of aircraft pressurization system · the system, animated',fx:'scan',scene:['high','strato',.45],el:'K1',
src:'PHAK FAA-H-8083-25C Ch. 7, pp. 7-34 to 7-36, Figure 7-40 · AMT Handbook Airframe FAA-H-8083-31B, Ch. 16, pp. 16-26 to 16-39 (air cycle air conditioning) · AC 61-107B CHG 1, p. 34 (pressure control)',
html:()=>`<h2 class="t sm" style="margin-bottom:14px">Air <span class="a">in</span> at the source, <span class="g">out</span> at the outflow valve</h2>
<div class="ctl in"><button class="btn on" data-fm="t">Turbine · bleed air</button><button class="btn" data-fm="p">Piston · turbocharger</button><span style="flex:1"></span><button class="btn" id="fprev">◀</button><button class="btn warn" id="fplay">▶ Play tour</button><button class="btn" id="fnext">▶</button></div>
<div class="row" style="margin-top:14px;gap:28px"><div class="col" style="width:470px;gap:12px">
 <div class="card" id="fcap" style="min-height:300px;padding:18px 22px"></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap" id="fdots"></div>
 <div class="card" style="padding:12px 18px;border-color:#3dff8f66"><p style="font-size:18px"><b class="g">Remember:</b> air comes IN from the source (bleed air, turbocharger compressor or engine-driven pneumatic pump). The outflow valve regulates the air going OUT; its position determines cabin pressure (AC p. 34; AMT p. 16-29).</p></div></div>
 <div class="fig grow"><svg id="fsv" viewBox="0 0 1300 720" preserveAspectRatio="xMidYMid meet" style="position:absolute;inset:0;width:100%;height:100%"></svg></div></div>`,
init(el,k){const sv=$('#fsv',el);let M='t',S0=0,play=false,lastAdv=0,parts=[],pt=0;
  const lenOf=pts=>{let L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return L};
  const at=(pts,L,d)=>{d=clamp(d,0,L[L.length-1]);let i=1;while(i<L.length-1&&L[i]<d)i++;const f=(d-L[i-1])/Math.max(1e-6,L[i]-L[i-1]);return[lerp(pts[i-1][0],pts[i][0],f),lerp(pts[i-1][1],pts[i][1],f),i-1]};
  let G={};
  const build=()=>{const F=FLOW[M];sv.innerHTML=flowSVG(M)+`<g id="fpipes"></g><g id="fram"></g><g id="fparts"></g><g id="fhl"></g><g id="fpar"></g>`;
    const path=(pts,col,w,op=1,da='')=>`<path d="M${pts.map(p=>p.join(' ')).join('L')}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="${op}" ${da?`stroke-dasharray="${da}"`:''}/>`;
    let pp='';for(let i=1;i<F.main.length;i++)pp+=path([F.main[i-1],F.main[i]],F.cols[i-1],14,.22);
    Object.values(F.sub).forEach(q=>{pp+=path(q.pts,q.col,10,.22,M==='t'&&q.col==='#ff6a3d'?'10 8':'')});$('#fpipes',sv).innerHTML=pp;
    let ram='';const rx=M==='t'?[420,660]:[460];rx.forEach(x=>{for(const dx of[-25,0,25])ram+=`<path class="flow fast" d="M${x+dx} 425V575" stroke="#9fc4ff" stroke-width="4" opacity=".7"/>`});ram+=tx(rx[0],608,M==='t'?'ram air':'ambient air',{s:15,c:'#9fc4ff',sw:5});$('#fram',sv).innerHTML=ram;
    $('#fsv',el).querySelector('[data-c]')&&$$('[data-c]',sv).forEach(g=>k.on(g,'click',()=>{const i=F.steps.findIndex(s=>s[0]===g.dataset.c);if(i>=0){play=false;setPlay();show(i)}}));
    G.mainL=lenOf(F.main);G.subs=Object.values(F.sub).map(q=>({...q,L:lenOf(q.pts)}));
    parts=[...Array(70)].map((_,i)=>({d:i/70*G.mainL.at(-1),s:0}));G.sp=[...Array(36)].map((_,i)=>({q:i%G.subs.length,d:Math.random()*300}));
    $('#fdots',el).innerHTML=F.steps.map((s,i)=>`<button class="chip" data-fs="${i}" style="min-height:40px;padding:4px 12px;font-size:16px">${i+1}</button>`).join('');
    $$('[data-fs]',el).forEach(b=>k.on(b,'click',()=>{play=false;setPlay();show(+b.dataset.fs)}));
    $$('[data-fm]',el).forEach(b=>b.classList.toggle('on',b.dataset.fm===M));show(0)};
  const show=i=>{const F=FLOW[M];S0=(i+F.steps.length)%F.steps.length;const s=F.steps[S0];
    $('#fcap',el).innerHTML=`<div class="dim mono" style="font-size:16px">STEP ${S0+1} / ${F.steps.length} · ${F.name}</div><h3 class="c" style="font-size:30px;margin-top:8px">${s[1]}</h3><p style="font-size:21px">${s[2]}</p><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:14px;align-items:center"><span class="ann cy" style="font-size:16px">AIR: ${s[3].toUpperCase()}</span><span class="dim" style="font-size:15px">${s[5]}</span></div>`;
    $$('[data-fs]',el).forEach(b=>b.classList.toggle('on',+b.dataset.fs===S0));
    const b=FBOX[M][s[0]];$('#fhl',sv).innerHTML=b?`<rect x="${b[0]-8}" y="${b[1]-8}" width="${b[2]+16}" height="${b[3]+16}" rx="16" fill="none" stroke="#ff4fd8" stroke-width="4" stroke-dasharray="12 8"><animate attributeName="stroke-dashoffset" from="0" to="-40" dur="1s" repeatCount="indefinite"/></rect>`:'';
    pt=0;lastAdv=performance.now();SND.click()};
  const setPlay=()=>{const b=$('#fplay',el);b.textContent=play?'❚❚ Pause':'▶ Play tour';b.classList.toggle('on',play)};
  $$('[data-fm]',el).forEach(b=>k.on(b,'click',()=>{M=b.dataset.fm;build();SND.whoosh()}));
  k.on($('#fplay',el),'click',()=>{play=!play;setPlay();if(play)show(S0)});k.on($('#fprev',el),'click',()=>{play=false;setPlay();show(S0-1)});k.on($('#fnext',el),'click',()=>{play=false;setPlay();show(S0+1)});
  build();
  k.raf((t,dt)=>{const F=FLOW[M],L=G.mainL,tot=L.at(-1);let h='';
    parts.forEach(p=>{p.d=(p.d+dt*140)%tot;const[x,y,i]=at(F.main,L,p.d);h+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="${F.cols[i]}" opacity=".85"/>`});
    G.sp.forEach(p=>{const q=G.subs[p.q],T=q.L.at(-1);p.d=(p.d+dt*110)%T;const[x,y]=at(q.pts,q.L,p.d);h+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="${q.col}" opacity=".8"/>`});
    $('#fparts',sv).innerHTML=h;
    const s=F.steps[S0];pt=Math.min(1,pt+dt/2.6);let par='';
    if(s[4]){const a=L[s[4][0]],b=L[s[4][1]],[x,y,i]=at(F.main,L,lerp(a,b,pt));par=`<circle cx="${f1(x)}" cy="${f1(y)}" r="20" fill="${F.cols[i]}" opacity=".25"/><circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#fff" stroke="${F.cols[i]}" stroke-width="5"/>`}
    $('#fpar',sv).innerHTML=par;
    $$('.spin',sv).forEach((g,j)=>rot(g,(t/(j?3:4))%360,+g.dataset.cx,+g.dataset.cy));
    const o=$('#fofv',sv),B=FBOX[M].ofv;if(o)o.setAttribute('transform',`translate(${B[0]+40} ${B[1]+30}) rotate(${f1(25+Math.sin(t/1400)*10)})`);
    ['#fpk','#fmix','#fchv'].forEach(id=>{const v=$(id,sv);if(v){const bb=id==='#fpk'?[300,500]:id==='#fmix'?[1010,500]:[460,640];v.setAttribute('transform',`rotate(${id==='#fchv'?f1(30+Math.sin(t/2000)*25):'55'} ${bb[0]} ${bb[1]})`)}});
    if(play&&performance.now()-lastAdv>5200)show(S0+1)})},
notes:`This slide replaces the static diagram: it's the whole system, animated, with a guided tour. Press Play tour, or tap any component.
A correction worth making out loud: the outflow valve does not bring air into the cabin. Air comes in from the source: AC 61-107B p. 34 says turbine aircraft use a steady supply of engine bleed air, and most pressurized light aircraft send air to the cabin from the turbocharger's compressor or from an engine-driven pneumatic pump. The outflow valve regulates the flow of air out of the cabin (AC p. 34), and its position determines the pressure level in the cabin (AMT p. 16-29). The vacuum relief function of the safety valve lets outside air in when ambient pressure exceeds cabin pressure (PHAK p. 7-36).
Turbine mode, the air cycle system described in the FAA's Aviation Maintenance Technician Handbook, Airframe, chapter 16: bleed air from the engine compressor, pack valve, primary heat exchanger cooled by ram air, the air cycle machine compressor, secondary heat exchanger, the expansion turbine that drops the temperature sharply and drives the compressor on the same shaft, the water separator, then the temperature control valve that mixes in hot bypass air. Conditioned air goes to the cabin; large-cabin jets also recirculate up to half of the cabin air with fans. A refrigeration bypass, or 35 degree, valve keeps the water separator above freezing. Out through the outflow valve, which the pressure controller commands.
Piston mode follows PHAK Figure 7-40 for a turbocharged airplane: air scoops, turbocharger compressor section, the sonic (flow control) venturi, heat exchanger, conditioned pressurization air into the cabin through forward and floor level outlets, the heat shroud and cabin heat valve for heat, the safety/dump valve, and the outflow valve to the cabin altitude controller.
More from AC 61-107B p. 34 (pressure control): the cabin altitude selection can be manual or, if available, electronic. A gauge that indicates the pressure difference between the cabin and ambient altitudes helps the pilot monitor the cabin altitude. A manually set backup control automatically controls the rate of change between these two pressures. Because of the ever-present possibility of decompression, a pressurized aircraft still requires supplemental oxygen. Reducing exposure to low barometric pressure lowers the occurrence of decompression sickness and eliminates the need for an oxygen mask as a full-time oxygen source above certain altitudes.`});

/* ===================== 6 CABIN ALTITUDE SIMULATOR ===================== */
function cabGauges(){
  const alt=()=>{let s=ticks(-135,135,30,96,88,2)+ticks(-135,135,6,97,80,3);for(let i=0;i<=6;i++){const[x,y]=pol(-135+i*45,64);s+=T_(x,y,i*5,{s:17})}
    s+=T_(0,-30,'CABIN ALT',{s:10,c:'#9aa6b3'})+T_(0,34,'1000 FT',{s:10,c:'#9aa6b3'})+needle('nC',86,5,'#3dff8f')+hub;return bez(s,224)};
  const dp=()=>{let s=ticks(-135,135,20,96,88,2)+ticks(-135,135,10,97,80,3);for(let i=0;i<=10;i+=2){const[x,y]=pol(-135+i*27,64);s+=T_(x,y,i,{s:17})}
    s+=`<path d="${arc(84,-135+8.6*27,135)}" stroke="#ff4545" stroke-width="8" fill="none"/>`+T_(0,-30,'DIFF PRESS',{s:10,c:'#9aa6b3'})+T_(0,34,'PSI',{s:10,c:'#9aa6b3'})+needle('nD',86,5,'#ffb21e')+hub;return bez(s,224)};
  const roc=()=>{const va=v=>-90+clamp(v,-2000,2000)/2000*170;let s='';for(let v=-2000;v<=2000;v+=250){const[x1,y1]=pol(va(v),96),[x2,y2]=pol(va(v),v%1000?88:80);s+=ln(x1,y1,x2,y2,'#e9eef3',v%1000?2:3.5)}
    for(const v of[0,1000,2000,-1000,-2000]){const[x,y]=pol(va(v),64);s+=T_(x,y,Math.abs(v)/1000,{s:18})}
    s+=T_(-38,-34,'UP',{s:11,c:'#9aa6b3'})+T_(-38,36,'DN',{s:11,c:'#9aa6b3'})+T_(22,-34,'CABIN ROC',{s:9,c:'#9aa6b3'})+T_(22,34,'1000 FPM',{s:9,c:'#9aa6b3'})+needle('nR',88,4)+hub;return bez(s,224)};
  return `<div style="display:flex;gap:18px;justify-content:center">${alt()}${dp()}${roc()}</div>`}
S.push({id:'csim',title:'Cabin altitude simulator',part:'K1 · Fundamental concepts of aircraft pressurization system · isobaric and differential range',fx:'boot',scene:['high','strato',.5],el:'K1',
src:'PHAK FAA-H-8083-25C, pp. 7-35 to 7-36, Figures 7-41 and 7-42 · AMT Handbook Airframe FAA-H-8083-31B, pp. 16-27 to 16-28 · AC 61-107B CHG 1, p. 34 · readouts calculated (standard atmosphere); slider limits are examples',
html:()=>`<h2 class="t sm">Fly it: <span class="c">isobaric</span> until the hull says <span class="a">enough</span></h2>
<div class="row"><div class="col" style="width:560px">
 ${slider('ch','Aircraft altitude','0','41000','500','25000',' ft')}
 ${slider('cs','Controller: selected cabin altitude','0','10000','500','8000',' ft')}
 ${slider('cd','Max differential (from the AFM)','3','8.6','0.1','6.1',' psid')}
 <div class="ctl"><button class="btn" id="cex">PHAK example: 28,000 ft · 6.1 psid</button></div>
 <div class="card" style="padding:16px 20px"><div style="display:flex;justify-content:space-between;align-items:center"><span id="cmode" class="ann cy">ISOBARIC</span><span class="read c" id="cca">8,000 ft</span></div>
 <p id="cex2" style="margin-top:10px;font-size:20px"></p></div></div>
 <div class="col grow"><div class="fig" style="flex:1">${svg('0 0 1000 470',`<rect x="0" y="0" width="1000" height="470" fill="#00000055" rx="10"/><g id="cax"></g>
 <rect id="cgap" x="300" width="400" fill="#ffb21e22" stroke="#ffb21e" stroke-dasharray="6 6"/>
 <g id="cpl"><path d="M-40 0h80M-12-6l-14-22h10l22 22M-12 6l-14 22h10l22-22" stroke="#fff" stroke-width="5" fill="none"/></g>
 <g id="ccb"><rect x="-80" y="-22" width="160" height="44" rx="22" fill="#0d2a1a" stroke="#3dff8f" stroke-width="3"/>${tx(0,8,'CABIN',{s:18,c:'#3dff8f'})}</g>
 <text id="cdl" x="720" fill="#ffb21e" font-size="26" font-weight="700" font-family="B612 Mono">ΔP</text>`)}</div>
 ${cabGauges()}</div></div>`,
init(el,k){const H=$('#ch',el),Sx=$('#cs',el),Dp=$('#cd',el);const Y=a=>440-a/42000*420;
  let ax='';for(let a=0;a<=40000;a+=5000){ax+=ln(60,Y(a),940,Y(a),'#1c2633',1)+tx(40,Y(a)+8,a/1000+'k',{s:16,c:'#7d8898'})}$('#cax',el).innerHTML=ax;
  let shown=null,lastT=performance.now(),roc=0;
  const tgt=()=>cabinOf(+H.value,+Sx.value,+Dp.value);
  const lab=()=>{setT($('#chv',el),fA(+H.value)+' ft');setT($('#csv',el),fA(+Sx.value)+' ft');setT($('#cdv',el),fr(+Dp.value,1)+' psid')};
  [H,Sx,Dp].forEach(i=>k.on(i,'input',lab));lab();
  k.on($('#cex',el),'click',()=>{H.value=28000;Sx.value=8000;Dp.value=6.1;lab();SND.chime()});
  k.raf((t,dt)=>{const c=tgt();if(shown==null)shown=c.c;const maxStep=500/60*30*dt;const d=clamp(c.c-shown,-maxStep,maxStep);shown+=d;roc=lerp(roc,dt?d/dt/30*60:0,.2);
    const h=+H.value,pa=ISA.p(h),pc=ISA.p(shown),dpn=Math.max(0,pc-pa);
    tr($('#cpl',el),500,Y(h));tr($('#ccb',el),500,Y(shown));const g=$('#cgap',el);g.setAttribute('y',f1(Y(h)+24));g.setAttribute('height',f1(Math.max(0,Y(shown)-Y(h)-48)));
    const dl=$('#cdl',el);dl.setAttribute('y',f1((Y(h)+Y(shown))/2+9));dl.textContent=dpn>.05?'ΔP '+fr(dpn,1)+' psi':'';
    rot($('.nC',el),-135+clamp(shown/1000,0,30)/30*270);rot($('.nD',el),-135+clamp(dpn,0,10)*27);rot($('.nR',el),-90+clamp(roc,-2000,2000)/2000*170);
    const m=$('#cmode',el);setT(m,c.mode);m.className='ann '+(c.mode==='ISOBARIC'?'cy':c.mode==='DIFFERENTIAL'?'am':'gn');setT($('#cca',el),fA(Math.round(shown/50)*50)+' ft');
    setT($('#cex2',el),c.mode==='DIFFERENTIAL'?`Outside ${fr(pa,1)} psi + ${fr(+Dp.value,1)} psid = ${fr(pa+ +Dp.value,1)} psi in the cabin, which is about ${fA(Math.round(c.c/100)*100)} ft. The hull limit now sets cabin altitude.`:c.mode==='ISOBARIC'?`Holding the selected ${fA(+Sx.value)} ft. Differential used: ${fr(c.dp,1)} of ${fr(+Dp.value,1)} psid.`:'Below the selected cabin altitude: cabin = aircraft altitude.')})},
notes:`PHAK Figure 7-41 works this example: at 28,000 ft outside pressure is 4.8 psi; add a cabin differential of 6.1 psi and the cabin is at 10.9 psi, which is about 8,000 ft. Press the PHAK example button to show it.
Isobaric range: the controller holds whatever cabin altitude you select. Climb higher and the differential grows. The AMT Handbook says the switch from isobaric to constant differential mode happens before the cabin's maximum differential pressure limit is reached; a constant differential is then maintained regardless of the selected cabin altitude, so cabin altitude climbs with the airplane (PHAK p. 7-35; AMT Handbook pp. 16-27 to 16-28). The simulator simplifies this by holding exactly the slider value.
Teaching point from AC 61-107B p. 34: each pressurized aircraft has a determined maximum pressure differential, and the pilot must be familiar with these limitations, as well as the manifold pressure settings recommended for various pressure differentials. The number on the slider is generic; the real one is in the AFM.
The three gauges are the PHAK Figure 7-42 set: cabin altimeter, differential pressure gauge, cabin rate of climb. Cabin rate on the simulator is limited to 500 fpm and time is sped up 30 times (the AMT Handbook gives 300 to 500 fpm as typical cabin rates of change, p. 16-28).`});

/* ===================== 7 SAFETY VALVE ===================== */
const VAL={n:['Normal','Outflow valve meters the air out. Safety valve closed.','#3dff8f'],
 o:['Pressure relief','PHAK: the pressure relief valve prevents cabin pressure from exceeding a predetermined differential pressure above ambient pressure.','#ff4545'],
 v:['Vacuum relief','PHAK: prevents ambient pressure from exceeding cabin pressure by letting external air into the cabin. AC 61-107B: some aircraft have a negative pressure relief valve for a sudden decompression or rapid descent.','#26dcf2'],
 d:['Dump valve','PHAK: the flight deck switch actuates the dump valve. Positioned to ram, a solenoid valve opens and cabin air dumps to the atmosphere.','#ffb21e']};
S.push({id:'valves',title:'One valve, three jobs',part:'K1 · Fundamental concepts of aircraft pressurization system · safety valve',fx:'pan',scene:['high','strato',.45],el:'K1',
src:'PHAK FAA-H-8083-25C, p. 7-36 · AC 61-107B CHG 1, p. 34 (negative pressure relief valve) · the 6 psid limit and the animation are examples',
html:()=>`<h2 class="t sm">The <span class="r">safety valve</span>: relief, vacuum, dump</h2>
<div class="row"><div class="col" style="width:600px">
 <p class="quote in">"The cabin air pressure safety valve is a combination pressure relief, vacuum relief, and dump valve."<small>PHAK p. 7-36</small></p>
 <div class="ctl in d2">${Object.entries(VAL).map(([k,v])=>`<button class="btn${k==='n'?' on':''}" data-v="${k}">${v[0]}</button>`).join('')}</div>
 <div class="card in d3" id="vcap" style="min-height:180px"></div>
 <div class="grid2 in d4"><div class="card" style="padding:12px 16px"><div class="dim" style="font-size:16px">ΔP (psi)</div><div class="read a" id="vdp">5.5</div></div><div class="card" style="padding:12px 16px"><div class="dim" style="font-size:16px">Cabin altitude</div><div class="read g" id="vca">8,000</div></div></div></div>
 <div class="fig in d2">${svg('0 0 1000 640',`<rect x="120" y="150" width="760" height="330" rx="165" fill="#0f2233" stroke="#26dcf2" stroke-width="5"/>
 <g id="vdots"></g>
 <g transform="translate(500 150)"><rect x="-120" y="-60" width="240" height="60" rx="10" fill="#1a0c0c" stroke="#ff4545" stroke-width="3"/>
  ${[['o',-80,'RELIEF'],['v',0,'VACUUM'],['d',80,'DUMP']].map(([k,x,l])=>`<g id="vv${k}"><rect x="${x-34}" y="-50" width="68" height="40" rx="6" fill="#000" stroke="#5b6878" stroke-width="2"/>${tx(x,-24,l,{s:13,c:'#cfd8e2'})}</g>`).join('')}</g>
 <g id="varr"></g>
 <path class="flow" d="M820 500V600" stroke="#9fc4ff" stroke-width="8" fill="none"/><g transform="translate(820 480)"><rect x="-50" y="-14" width="100" height="34" rx="8" fill="#0d1a12" stroke="#3dff8f" stroke-width="3"/>${tx(0,52,'OUTFLOW',{s:15,c:'#3dff8f'})}</g>
 ${tx(500,600,'',{s:22,x:'id="vtxt"'})}`)}</div></div>`,
init(el,k){const H=25000,pa=ISA.p(H),MAX=6,DPN=ISA.p(8000)-pa;let mode='n',dp=DPN,cab=8000;
  const dots=$('#vdots',el);let s='';for(let i=0;i<120;i++)s+=`<circle r="3.2" fill="#3dff8f" cx="${200+Math.random()*600}" cy="${180+Math.random()*270}"/>`;dots.innerHTML=s;const cs=$$('circle',dots);
  const set=m=>{mode=m;$$('[data-v]',el).forEach(b=>b.classList.toggle('on',b.dataset.v===m));const v=VAL[m];$('#vcap',el).innerHTML=`<h3 style="color:${v[2]}">${v[0]}</h3><p>${v[1]}</p>`;
    ['o','v','d'].forEach(q=>{const r=$('#vv'+q+' rect',el);r.setAttribute('stroke',q===m?VAL[q][2]:'#5b6878');r.setAttribute('fill',q===m?VAL[q][2]+'33':'#000')});
    $('#varr',el).innerHTML=m==='o'||m==='d'?`<path class="flow fast" d="M${m==='o'?420:580} 90V10" stroke="${v[2]}" stroke-width="10" fill="none"/>`:m==='v'?`<path class="flow fast" d="M500 10V90" stroke="#26dcf2" stroke-width="10" fill="none"/>`:'';
    if(m==='v'){dp=-.4}if(m==='o')dp=MAX-1;SND.click()};
  $$('[data-v]',el).forEach(b=>k.on(b,'click',()=>set(b.dataset.v)));set('n');
  k.raf((t,dt)=>{if(mode==='n')dp=lerp(dp,DPN,dt*2);else if(mode==='o')dp=Math.min(MAX+.2,dp+dt*.8);else if(mode==='v')dp=lerp(dp,0,dt*.8);else dp=lerp(dp,0,dt*2.5);
    if(mode==='o'&&dp>MAX)dp=MAX+.05*Math.sin(t/60);
    cab=ISA.h(pa+Math.max(0,dp));setT($('#vdp',el),fr(dp,2));setT($('#vca',el),fA(Math.round(cab/50)*50));
    const vis=clamp((pa+Math.max(0,dp))/14.696,0,1);cs.forEach((c,i)=>{c.style.opacity=i/cs.length<vis?.8:0});
    setT($('#vtxt',el),mode==='o'?`Max differential ${MAX} psid (example): relief holds it there`:mode==='v'?'Outside air flows IN: cabin never goes below ambient':mode==='d'?'RAM: cabin dumps to aircraft altitude (25,000 ft)':'FL250 · controller holding 8,000 ft')})},
notes:`PHAK p. 7-36 says it in one sentence: the cabin air pressure safety valve is a combination pressure relief, vacuum relief, and dump valve.
Pressure relief: prevents cabin pressure from exceeding a predetermined differential above ambient. PHAK p. 7-36 ties the degree of pressurization to the fuselage's maximum design cabin differential pressure.
Vacuum relief: prevents ambient pressure from exceeding cabin pressure by letting outside air in. AC 61-107B p. 34: some aircraft have a negative pressure relief valve to equalize pressure in the event of a sudden decompression or rapid descent, to prevent the cabin pressure from becoming lower than ambient.
Dump: opens when the flight deck switch goes to ram, and cabin air dumps to the atmosphere. When to use it is in the AFM for the airplane.
The 6 psid limit on this slide is an example; the real value is in your AFM.`});

/* ===================== 8 DESCENT PLANNER ===================== */
S.push({id:'desc',title:'Plan the descent for the cabin',part:'K1 · Pressure differential · Descent',fx:'pan',scene:['cruise','dusk',.45],el:'K1 R1',
src:'AC 61-107B CHG 1, p. 10 (cabin rate, equalizing, light twins, ATC) and para. 2-12g, p. 40 · planner readouts calculated, straight-line descent',
html:()=>`<h2 class="t sm">Your ears land <span class="c">with the cabin</span>, not the airplane</h2>
<div class="row"><div class="col" style="width:540px;gap:8px">
 ${slider('dc','Cruise altitude','12000','30000','1000','25000',' ft')}${slider('dk','Cabin altitude at cruise','4000','10000','500','8000',' ft')}
 ${slider('df','Field elevation','0','6000','10','30',' ft')}${slider('dr','Airplane descent rate','500','3000','100','1500',' fpm')}
 ${slider('dg','Groundspeed in the descent','120','320','10','200',' kt')}
 <div class="ctl"><button class="btn" id="datc">ATC: "descend now, 2,500 fpm"</button><button class="btn" id="dok">Fix it: plan early</button></div></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="dpc"></canvas></div>
 <div class="grid4"><div class="card" style="padding:12px 16px"><div class="dim" style="font-size:16px">Time to field</div><div class="read c" id="dt">--</div></div><div class="card" style="padding:12px 16px"><div class="dim" style="font-size:16px">Cabin rate needed</div><div class="read" id="dcr">--</div></div><div class="card" style="padding:12px 16px"><div class="dim" style="font-size:16px">Start down</div><div class="read a" id="dd">--</div></div><div class="card" style="padding:12px 16px"><div class="dim" style="font-size:16px">Status</div><div id="ds" class="ann gn" style="font-size:18px">OK</div></div></div>
 <div class="grid3" style="font-size:19px">${card('≤ 500 to 600 fpm','AC 61-107B: cabin rates of descent should generally not exceed 500 or 600 fpm. Equalize before landing or risk inner ear injury.')}${card('Light twins: keep power','AC: light twin airplanes require some power to avoid excessive engine cooling, cold shock and metal fatigue.')}${card('ATC may not know','AC: ATC does not always take aircraft type into consideration when issuing descent instructions. It is the pilot\'s responsibility to fly the safest descent.')}</div></div></div>`,
init(el,k){const c=$('#dpc',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  const I={c:$('#dc',el),k:$('#dk',el),f:$('#df',el),r:$('#dr',el),g:$('#dg',el)};
  const draw=()=>{const C=+I.c.value,K=Math.min(+I.k.value,C),F=Math.min(+I.f.value,K),R=+I.r.value,GS=+I.g.value;
    const T=(C-F)/R,cr=(K-F)/T,D=GS*T/60;
    setT($('#dt',el),fr(T,1)+' min');const e=$('#dcr',el);setT(e,Math.round(cr)+' fpm');e.className='read '+(cr>600?'r':cr>500?'a':'g');
    setT($('#dd',el),Math.round(D)+' NM out');const st=$('#ds',el);st.textContent=cr>600?'TOO FAST':cr>500?'MARGINAL':'OK';st.className='ann '+(cr>600?'rd':cr>500?'am':'gn');
    for(const[k2,u] of [['c',' ft'],['k',' ft'],['f',' ft'],['r',' fpm'],['g',' kt']])setT($('#d'+k2+'v',el),fA(+I[k2].value)+u);
    g.clearRect(0,0,W,H);const x0=80,x1=W-30,y0=30,y1=H-50,Tm=Math.max(T*1.15,5),X=m=>x0+m/Tm*(x1-x0),Y=a=>y1-a/32000*(y1-y0);
    g.strokeStyle='#1c2633';g.lineWidth=1;g.font='15px B612';g.fillStyle='#7d8898';g.textAlign='right';for(let a=0;a<=30000;a+=5000){g.beginPath();g.moveTo(x0,Y(a));g.lineTo(x1,Y(a));g.stroke();g.fillText(a/1000+'k',x0-8,Y(a)+5)}
    g.textAlign='center';for(let m=0;m<=Tm;m+=5){g.fillText(m+' min',X(m),y1+24)}
    g.lineWidth=5;g.strokeStyle='#fff';g.beginPath();g.moveTo(X(0),Y(C));g.lineTo(X(T),Y(F));g.stroke();
    g.strokeStyle=cr>600?'#ff4545':cr>500?'#ffb21e':'#3dff8f';g.setLineDash([12,8]);g.beginPath();g.moveTo(X(0),Y(K));g.lineTo(X(T),Y(F));g.stroke();g.setLineDash([]);
    g.fillStyle='#8c5a2c';g.fillRect(x0,Y(F),x1-x0,3);g.textAlign='left';g.font='700 18px B612';g.fillStyle='#fff';g.fillText('Airplane',X(0)+8,Y(C)-10);g.fillStyle=g.strokeStyle;g.fillText('Cabin',X(0)+8,Y(K)-10);
    g.fillStyle='#ffb21e';g.textAlign='right';g.fillText('Touchdown: cabin = field',X(T)-16,Y(F)-44)};
  Object.values(I).forEach(i=>k.on(i,'input',draw));draw();
  k.on($('#datc',el),'click',()=>{I.r.value=2500;draw();SND.alert()});
  k.on($('#dok',el),'click',()=>{const C=+I.c.value,K=+I.k.value,F=+I.f.value;I.r.value=Math.min(3000,Math.max(500,Math.floor((C-F)/((K-F)/500)/100)*100));draw();SND.chime()})},
notes:`AC 61-107B: cabin rate of descent should generally not exceed 500 or 600 ft/min, and before landing cabin pressure should equal ambient pressure or inner ear injury can result. Plan gradual descents well in advance and follow the AFM power settings.
The planner works it backward: the airplane has to get from cruise to the field, and the cabin has to get from cabin altitude to the field in that same time. Slow the airplane's descent, or start earlier, and the cabin rate comes down.
Press the ATC button: a 2,500 fpm descent from FL250 with an 8,000 ft cabin needs the cabin to come down too fast. That's AC 61-107B's point that ATC doesn't always consider aircraft type; it's on the pilot to fly the safest descent and ask for an earlier start. Press "Fix it" to find the steepest airplane rate that keeps the cabin at 500 fpm.
Light twins, unlike jets, need some power in the descent to avoid excessive engine cooling, cold shock and metal fatigue (AC). The simple straight-line cabin schedule is for teaching; the AFM governs.`});

S.push(divider(2,'When It','Fails','Decompression: what causes it, what sets its speed, what it feels like, and what the airplane does to warn you.','K1 K2d',['high','strato',.6],'d2'));

/* ===================== 10 FAILURE MODES ===================== */
const FAILS=[
 ['seal','Leaky door seal','Structural','AC 61-107B lists a leaky door seal as a source of decompression noise. A small leak can let the cabin climb slowly: a gradual or slow decompression "may not be detected" (AC p. 36).',180,'g'],
 ['turbo','Turbocharger failure','System','AC 61-107B CAUTION: "Loss of cabin pressurization can occur if the pressurization system is dependent on the turbocharger compressor." Monitor pressurization in the descent to avoid hypoxia from a slow decompression. Signs: increased oil temperature, decreased oil pressure, a drop in manifold pressure.',150,'g'],
 ['dump','Dump valve to ram','System','PHAK: with the flight deck switch at ram, the dump valve opens and cabin air dumps to the atmosphere. If it is not intended, the cabin climbs toward aircraft altitude.',12,'r'],
 ['win','Window departs','Structural','AC 61-107B lists "a window departing" and "a breach of structural integrity" as noise sources. Explosive decompression is more likely in small-volume pressurized aircraft (AC p. 36).',.4,'x']];
S.push({id:'fail',title:'Failure modes',part:'K1 · …including failure modes',fx:'redx',scene:['high','strato',.6],el:'K1',
src:'AC 61-107B CHG 1, p. 22 (noise sources), pp. 35 to 37 (decompression; turbocharger failure) · PHAK FAA-H-8083-25C, p. 7-36 · cabin-altitude curves are illustrative, not data',
html:()=>`<h2 class="t sm">Decompression: <span class="r">the schedule breaks</span></h2>
<div class="row"><div class="col" style="width:620px">
 <p class="quote in" style="font-size:26px">"The inability of the aircraft's pressurization system to maintain its designed pressure schedule."<small>AC 61-107B, p. 35</small></p>
 <div class="grid2 in d2"><div class="card" style="padding:14px 18px"><h3 style="font-size:23px">System malfunction</h3><p style="font-size:18px">"A malfunction of the system itself" (AC p. 35), for example loss of a turbocharger that supplies the pressurization air (AC p. 37).</p></div><div class="card" style="padding:14px 18px"><h3 style="font-size:23px">Structural damage</h3><p style="font-size:18px">"Structural damage to the aircraft" (AC p. 35; PHAK p. 7-36): a leaky door seal, a window departing, a breach of structural integrity (AC p. 22).</p></div></div>
 <div class="ctl in d3" style="gap:8px">${FAILS.map(f=>`<button class="btn" data-f="${f[0]}" style="font-size:18px;min-height:46px;padding:4px 16px">${f[1]}</button>`).join('')}</div>
 <div class="card in d4" id="fcap" style="min-height:120px;padding:14px 20px"><h3>Pick a failure</h3><p>The graph shows what cabin altitude does after it at FL250.</p></div></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="fcv"></canvas></div></div></div>`,
init(el,k){const c=$('#fcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  let cur=null,t0=0;const tmax=240;
  const sel=id=>{cur=FAILS.find(f=>f[0]===id);t0=performance.now();$$('[data-f]',el).forEach(b=>b.classList.toggle('on',b.dataset.f===id));
    $('#fcap',el).innerHTML=`<h3 class="${cur[5]==='g'?'a':'r'}">${cur[1]} <span class="dim" style="font-size:19px">· ${cur[2]}</span></h3><p style="font-size:19px">${cur[3]}</p>`;cur[5]==='x'?SND.bang():cur[5]==='r'?SND.hiss():SND.click()};
  $$('[data-f]',el).forEach(b=>k.on(b,'click',()=>sel(b.dataset.f)));
  const prof=(tt,tau)=>{const p0=ISA.p(8000),pa=ISA.p(25000);return ISA.h(pa+(p0-pa)*Math.exp(-tt/(tau/3)))};
  k.raf(()=>{g.clearRect(0,0,W,H);const x0=90,x1=W-30,y0=30,y1=H-60;const X=s=>x0+s/tmax*(x1-x0),Y=a=>y1-a/27000*(y1-y0);
    g.font='15px B612';g.strokeStyle='#1c2633';g.fillStyle='#7d8898';g.textAlign='right';for(let a=0;a<=25000;a+=5000){g.beginPath();g.moveTo(x0,Y(a));g.lineTo(x1,Y(a));g.stroke();g.fillText(a/1000+'k ft',x0-8,Y(a)+5)}
    g.textAlign='center';for(let s=0;s<=tmax;s+=60)g.fillText(s/60+' min',X(s),y1+26);
    g.strokeStyle='#ffb21e';g.setLineDash([8,8]);g.beginPath();g.moveTo(x0,Y(10000));g.lineTo(x1,Y(10000));g.stroke();g.setLineDash([]);g.fillStyle='#ffb21e';g.textAlign='left';g.fillText('10,000 ft cabin altitude warning',x0+10,Y(10000)-8);
    g.fillStyle='#fff';g.fillText('Aircraft FL250',x0+10,Y(25000)-8);g.strokeStyle='#ffffff55';g.beginPath();g.moveTo(x0,Y(25000));g.lineTo(x1,Y(25000));g.stroke();
    if(!cur){g.strokeStyle='#3dff8f';g.lineWidth=4;g.beginPath();g.moveTo(x0,Y(8000));g.lineTo(x1,Y(8000));g.stroke();g.lineWidth=1;return}
    const el2=Math.min(tmax,(performance.now()-t0)/1000*(cur[4]>60?24:cur[4]>5?4:1)+.0001),col=cur[5]==='g'?'#ffb21e':'#ff4545';
    g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.moveTo(X(0),Y(8000));for(let s=0;s<=el2;s+=Math.max(.05,el2/300))g.lineTo(X(s),Y(prof(s,cur[4])));g.stroke();g.lineWidth=1;
    const a=prof(el2,cur[4]);g.fillStyle=col;g.beginPath();g.arc(X(el2),Y(a),9,0,TAU);g.fill();g.font='700 22px "B612 Mono"';g.fillText(fA(Math.round(a/100)*100)+' ft',X(el2)+14,Y(a)-12);
    g.font='15px B612';g.fillStyle='#7d8898';g.textAlign='right';g.fillText('illustrative profile · time sped up for slow cases',x1,y0+6)})},
notes:`AC 61-107B defines decompression as the inability of the aircraft's pressurization system to maintain its designed pressure schedule. It can be caused by a malfunction in the pressurization system or by structural damage.
Run through the buttons. The curves are illustrative, not data for any airplane; the FAA sources do not give a decompression speed for a door seal, a dump or a window, so the curve speeds are only drawings. Only the turbocharger case is tied by the AC to a slow decompression (p. 37); AC p. 22 says the speed depends on the size of the opening, the cabin size, the differential, the inflow and the altitude. AC 61-107B p. 37 warns that if pressurization comes from the turbocharger compressor, a turbocharger failure can mean loss of pressurization, so you monitor pressurization levels through the descent to avoid hypoxia from a slow decompression.
The dump valve is a normal system function (PHAK p. 7-36); if it opens when it should not, the cabin goes to ambient. A window departing is the AC's example of structural damage.
The AC (p. 36): a gradual or slow decompression is dangerous because it may not be detected, and automatic visual and aural warning systems generally provide the indication. On aircraft meeting specific Part 23 or 25 requirements the cabin altitude warning activates at 10,000 ft cabin (AC p. 34).
The system-failure details for a specific airplane (outflow valve, controller) are in its AFM; the FAA sources used here do not list them.`});

/* ===================== 11 FIVE FACTORS ===================== */
const FAC=[
 ['Size of the opening','"The larger the opening, the faster the pressure will travel out of the aircraft."',['Small hole','Large hole'],[{h:.25},{h:1}],1],
 ['Size of the cabin','"The smaller the cabin, the faster the pressure will depart."',['Large cabin','Small cabin'],[{v:1.6},{v:.6}],1],
 ['Pressure differential','"Greater pressure differential means slower decompression."',['Lower ΔP','Higher ΔP'],[{d:.7},{d:1.3}],0],
 ['Pressure ratio','"The rate at which the compressed air comes in dictates how fast pressure is lost."',['No inflow','Strong inflow'],[{i:0},{i:.6}],0],
 ['Altitude','"Higher altitude results in a faster decompression due to less resistance to the air leaving the aircraft."',['Lower altitude','Higher altitude'],[{a:.7},{a:1.3}],1]];
S.push({id:'factors',title:'What sets the speed',part:'K1 · Decompression factors',fx:'pan',scene:['high','strato',.55],el:'K1 K2d',
src:'AC 61-107B CHG 1, p. 22 (factors quoted verbatim; "With all other factors equal" omitted) · animation is qualitative, not a physics model',
html:()=>`<h2 class="t sm">Five factors set <span class="c">how fast</span> the cabin empties</h2>
<div class="row"><div class="col" style="width:600px;gap:12px">${FAC.map((f,i)=>`<button class="card in d${i+1}" data-x="${i}" style="text-align:left;cursor:pointer;padding:16px 22px"><h3 style="font-size:24px;margin:0">${i+1}. ${f[0]}</h3></button>`).join('')}
 <p class="dim" style="font-size:19px;margin:4px 0 0">Wording is the FAA's, from AC 61-107B. Run each side by side.</p></div>
 <div class="col grow"><p class="quote" id="fq" style="font-size:30px"></p><div class="fig" style="flex:1"><canvas id="xcv"></canvas></div>
 <div style="display:flex;justify-content:space-around;font-size:22px"><b id="xl" class="c"></b><b id="xr" class="c"></b></div></div></div>`,
init(el,k){const c=$('#xcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  let F=0,st=[];
  const make=()=>{const f=FAC[F];st=f[3].map((o,j)=>{const v=o.v||1,h=o.h||.5,d=o.d||1,inf=o.i||0,a=o.a||1;
    let rate=h/v*a*(1-inf*.65)/d;/* qualitative per AC wording */const n=Math.round(260*v);const cx=W*(j?0.74:0.26),cy=H*.5,rx=150*Math.sqrt(v),ry=110*Math.sqrt(v);
    return{rate,v,h,inf,cx,cy,rx,ry,p:[...Array(n)].map(()=>{const t=Math.random()*TAU,r=Math.sqrt(Math.random())*.92;return{x:cx+Math.cos(t)*r*rx,y:cy+Math.sin(t)*r*ry,out:false,vx:0,vy:0}}),acc:0,done:0}});
    $('#fq',el).innerHTML=f[1]+'<small>AC 61-107B, p. 22</small>';setT($('#xl',el),f[2][0]);setT($('#xr',el),f[2][1]);$$('[data-x]',el).forEach(b=>b.style.borderColor=+b.dataset.x===F?'var(--cy)':'');SND.hiss()};
  $$('[data-x]',el).forEach(b=>k.on(b,'click',()=>{F=+b.dataset.x;make()}));make();
  k.raf((t,dt)=>{g.clearRect(0,0,W,H);let alldone=true;
    st.forEach(s=>{const hole=22+s.h*44;g.strokeStyle='#26dcf2';g.lineWidth=4;g.beginPath();const a0=Math.asin(clamp(hole/2/s.ry,0,.99));g.ellipse(s.cx,s.cy,s.rx,s.ry,0,a0,TAU-a0);g.stroke();
      const inside=s.p.filter(p=>!p.out);s.acc+=dt*s.rate*inside.length*.55;while(s.acc>1&&inside.length){s.acc--;const p=inside.splice((Math.random()*inside.length)|0,1)[0];p.out=true;p.x=s.cx+s.rx-4;p.y=s.cy+(Math.random()-.5)*hole;p.vx=180+Math.random()*220;p.vy=(Math.random()-.5)*80}
      if(s.inf>0&&Math.random()<s.inf*.5){const t2=Math.random()*TAU;s.p.push({x:s.cx-s.rx*.8,y:s.cy+(Math.random()-.5)*20,out:false,vx:0,vy:0})}
      s.p.forEach(p=>{if(p.out){p.x+=p.vx*dt;p.y+=p.vy*dt;g.fillStyle='#9fc4ff88'}else{p.x+=(Math.random()-.5)*2;p.y+=(Math.random()-.5)*2;const dx=(p.x-s.cx)/s.rx,dy=(p.y-s.cy)/s.ry;if(dx*dx+dy*dy>.85){p.x=s.cx+(p.x-s.cx)*.97;p.y=s.cy+(p.y-s.cy)*.97}g.fillStyle='#3dff8f'}g.fillRect(p.x,p.y,4,4)});
      s.p=s.p.filter(p=>p.x<W+20);const n=s.p.filter(p=>!p.out).length;if(n>12)alldone=false;
      g.fillStyle='#fff';g.font='700 24px "B612 Mono"';g.textAlign='center';g.fillText(n,s.cx,s.cy-s.ry-20);if(s.inf>0){g.fillStyle='#ffb21e';g.font='700 16px B612';g.fillText('→ inflow',s.cx-s.rx-40,s.cy+5)}});
    if(alldone&&st.length)make()})},
notes:`AC 61-107B lists the factors that control how fast a cabin decompresses. The wording on screen is the FAA's.
Opening size: the larger the opening, the faster. Cabin size: the smaller the cabin, the faster. AC 61-107B p. 36: a typical small pressurized aircraft can decompress on the order of 10 to 200 times faster than large aircraft under the same conditions (Table 2-8), and explosive decompression is more likely in small-volume pressurized aircraft. Pressure ratio: when cabin pressurization is lost, aircraft compressors will continue to operate; the rate at which the compressed air comes in dictates how fast pressure is lost. Altitude: higher altitude decompresses faster due to less resistance.
Pressure differential is the counter-intuitive one, and I quote it exactly: "With all other factors equal, greater pressure differential means slower decompression." The AC gives no reason for it, so quote the AC rather than inventing one.
The animation is qualitative: it orders the two sides the way the AC says, it's not a physics model.`});

/* ===================== 12 TYPES ===================== */
const TYP={x:['Explosive','"A change in cabin pressure faster than the lungs can decompress." Lungs need about 0.2 s to release air unrestricted; most authorities call anything under 0.5 s explosive and potentially dangerous. AC: more likely in small-volume pressurized aircraft; often results in lung damage; secure loose items against flying debris.',0.15,'r'],
 r:['Rapid','"A change in cabin pressure in which the lungs decompress faster than the cabin." AC: the risk of lung damage is significantly lower than in an explosive decompression. Fog, noise, wind blast and cold are very common in rapid and explosive decompressions (AC p. 22).',4,'a'],
 g:['Gradual / slow','AC 61-107B: "dangerous because it may not be detected." Automatic visual and aural warning systems generally provide an indication. The AC: "slow decompressions are the most dangerous."',150,'g']};
S.push({id:'types',title:'Explosive, rapid, gradual',part:'K1 · K2d · Decompression types',fx:'redx',scene:['high','strato',.6],el:'K1 K2d',
src:'PHAK FAA-H-8083-25C, p. 7-36 · AC 61-107B CHG 1, pp. 22 to 23 and 36 · curves are a teaching model, not medical data',
html:()=>`<h2 class="t sm">The race: <span class="c">your lungs</span> vs <span class="r">the cabin</span></h2>
<div class="row"><div class="col" style="width:600px">
 <div class="ctl in">${Object.entries(TYP).map(([k2,v])=>`<button class="btn" data-t="${k2}">${v[0]}</button>`).join('')}</div>
 <div class="card in d2" id="tcap" style="min-height:250px"><h3>Pick a type</h3><p>Watch the lung pressure (pink) chase the cabin pressure (green) down.</p></div>
 <div class="card in d3" style="border-color:#ffb21e88"><p><b class="a">Gradual is the killer.</b> "Slow decompression is as dangerous as or more dangerous than a rapid or explosive decompression" because nobody notices it (AC 61-107B p. 23).</p></div></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="ycv"></canvas></div></div></div>`,
init(el,k){const c=$('#ycv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  let T=null,sim=null;const p0=ISA.p(8000),pa=ISA.p(25000);
  const go=id=>{T=TYP[id];$$('[data-t]',el).forEach(b=>b.classList.toggle('on',b.dataset.t===id));$('#tcap',el).innerHTML=`<h3 class="${T[3]}">${T[0]}</h3><p>${T[1]}</p>`;
    const span=T[2]*1.6,N=600,tc=T[2]/3,tl=.2/2.3;let pc=p0,pl=p0,arr=[];const dt=span/N/20;for(let i=0;i<=N*20;i++){const t=i*dt;pc=pa+(p0-pa)*Math.exp(-t/tc);pl+=(pc-pl)*Math.min(1,dt/tl);if(i%20===0)arr.push([t,pc,pl])}
    sim={arr,span,t0:performance.now(),play:Math.max(2.5,Math.min(8,T[2]*2))};id==='x'?SND.bang():id==='r'?SND.hiss():SND.click()};
  $$('[data-t]',el).forEach(b=>k.on(b,'click',()=>go(b.dataset.t)));k.after(900,()=>{if(!T)go('x')});
  k.raf(()=>{g.clearRect(0,0,W,H);const x0=90,x1=W*.68,y0=40,y1=H-60,Y=p=>y1-(p-3)/(12-3)*(y1-y0);
    g.font='15px B612';g.fillStyle='#7d8898';g.textAlign='right';g.strokeStyle='#1c2633';for(let p=4;p<=12;p+=2){g.beginPath();g.moveTo(x0,Y(p));g.lineTo(x1,Y(p));g.stroke();g.fillText(p+' psi',x0-8,Y(p)+5)}
    const LX=W*.84,LY=H*.48;
    if(!sim){g.fillStyle='#9fb0c2';g.textAlign='center';g.font='700 22px B612';g.fillText('Choose a decompression type',(x0+x1)/2,H/2);drawLung(g,LX,LY,1,0);return}
    const f=Math.min(1,(performance.now()-sim.t0)/1000/sim.play),n=Math.max(1,Math.floor(f*sim.arr.length)),X=t=>x0+t/sim.span*(x1-x0);
    g.textAlign='center';[0,.25,.5,.75,1].forEach(q=>{const t=q*sim.span;g.fillText(t<1?fr(t,2)+' s':t<90?fr(t,0)+' s':fr(t/60,1)+' min',X(t),y1+26)});
    const line=(j,col)=>{g.strokeStyle=col;g.lineWidth=5;g.beginPath();for(let i=0;i<n;i++){const a=sim.arr[i];i?g.lineTo(X(a[0]),Y(a[j])):g.moveTo(X(a[0]),Y(a[j]))}g.stroke()};
    line(1,'#3dff8f');line(2,'#ff4fd8');const a=sim.arr[n-1],over=a[2]-a[1];g.lineWidth=1;
    g.font='700 18px B612';g.textAlign='left';g.fillStyle='#3dff8f';g.fillText('Cabin',x0+10,Y(a[1])+24>y1?y1-6:Y(12)+18);g.fillStyle='#ff4fd8';g.fillText('Lungs',x0+80,Y(12)+18);
    const mx=Math.max(...sim.arr.slice(0,n).map(q=>q[2]-q[1]));
    drawLung(g,LX,LY,1+clamp(over/3,0,.5),over);g.textAlign='center';g.font='700 22px "B612 Mono"';g.fillStyle=mx>.8?'#ff4545':'#3dff8f';g.fillText(mx>.8?'lungs lag':'lungs keep up',LX,H-40);
    g.font='15px B612';g.fillStyle='#7d8898';g.fillText('teaching model',LX,H-14)});
  function drawLung(g,x,y,s,over){g.save();g.translate(x,y);g.scale(s,s);const col=over>.8?'#ff4545':over>.2?'#ffb21e':'#ff4fd8';g.fillStyle=col+'33';g.strokeStyle=col;g.lineWidth=4;
    for(const d of[-1,1]){g.beginPath();g.moveTo(d*14,-70);g.bezierCurveTo(d*95,-80,d*110,60,d*60,95);g.bezierCurveTo(d*30,110,d*18,60,d*14,-70);g.fill();g.stroke()}
    g.beginPath();g.moveTo(0,-130);g.lineTo(0,-70);g.moveTo(0,-70);g.lineTo(-14,-60);g.moveTo(0,-70);g.lineTo(14,-60);g.stroke();g.restore()}},
notes:`PHAK chapter 7 defines the two physiological categories. Explosive decompression: a change in cabin pressure faster than the lungs can decompress, possibly causing lung damage. Normally the lungs need 0.2 seconds to release air without restriction, so most authorities consider anything under 0.5 seconds explosive and potentially dangerous. Rapid decompression: the lungs decompress faster than the cabin, so the risk of lung damage is significantly lower.
AC 61-107B p. 36 adds gradual or slow decompression: it's dangerous because it may not be detected, and automatic visual and aural warning systems generally provide an indication. On p. 22 the AC says slow decompressions are the most dangerous, and p. 23 warns that slow decompression is as dangerous as or more dangerous than a rapid or explosive decompression.
Run the three buttons. The pink line is the lung, the green is the cabin. In the explosive case the lungs can't keep up. In rapid, the lungs track the cabin. In gradual, the AC's point is that it may not be detected. This is a teaching model, not a medical one: the curves show no real pressures.`});

/* ===================== 13 DECOMPRESSION! ===================== */
S.push({id:'boom',title:'Rapid decompression: what you will see',part:'K2d · Effects on crew and passengers',fx:'decomp',scene:['high','strato',.8],el:'K2d',full:true,
src:'AC 61-107B CHG 1, pp. 22 to 23, 34 (warning, Part 25 masks) and 35 to 36 · PHAK FAA-H-8083-25C, p. 7-36 · cabin readouts and timing are illustrative',
html:()=>`<canvas id="bcv" style="position:absolute;inset:0;width:100%;height:100%"></canvas>
<div style="position:absolute;left:0;top:0;bottom:0;width:900px;padding:84px 0 0 96px;background:linear-gradient(90deg,#04060af4,#04060ad8 70%,#04060a00)">
 <div class="kick in"><span class="el">K2d</span><span class="tx">Effects of rapid decompression on crew and passengers</span></div>
 <h2 class="t sm in" style="margin-top:14px">Press the button. <span class="r">Then count.</span></h2>
 <div class="ctl in d2"><button class="btn bad" id="bgo" style="font-size:26px;min-height:68px;padding:8px 34px">DECOMPRESS</button><button class="btn" id="brs">Reset</button></div>
 <div class="grid2 in d3" id="bph" style="margin-top:22px;gap:12px">${[['nz','Noise','A leaky door seal, a window departing, a breach of structural integrity, the alarm system.'],['fg','Fog','Sudden temperature drop and humidity change. On small airframes it can fill the cabin.'],['db','Flying debris','Anything not secured moves toward the opening.'],['wb','Wind blast','Air rushing out, felt by crew and passengers.'],['tc','Cold','When the air leaves, the temperature drops.'],['gs','Gas expansion','Most noticeable in the ears and GI tract. Air escapes from the lungs through nose and mouth.']].map(([i,h,p])=>`<div class="card" id="ph${i}" style="padding:14px 18px;opacity:.5;transition:opacity .4s,border-color .4s"><h3 style="font-size:23px">${h}</h3><p style="font-size:18px">${p}</p></div>`).join('')}</div></div>
<div style="position:absolute;right:110px;top:110px;display:flex;flex-direction:column;gap:12px;align-items:flex-end">
 <div id="bwarn" class="ann" style="font-size:30px;padding:12px 22px">CABIN ALTITUDE</div>
 <div style="background:#000c;border:1px solid #2a3340;border-radius:10px;padding:12px 20px;text-align:right"><div style="font-size:15px;color:#7d8898">CABIN ALT</div><div class="read g" id="bca" style="font-size:46px">8,000</div></div>
 <div style="background:#000c;border:1px solid #2a3340;border-radius:10px;padding:12px 20px;text-align:right"><div style="font-size:15px;color:#7d8898">CABIN TEMP</div><div class="read c" id="btc" style="font-size:46px">22°C</div></div>
 <div style="background:#000c;border:1px solid #2a3340;border-radius:10px;padding:12px 20px;text-align:right"><div style="font-size:15px;color:#7d8898">TIME SINCE EVENT</div><div class="read a" id="bt" style="font-size:46px">--</div></div></div>`,
init(el,k){const c=$('#bcv',el),g=c.getContext('2d');c.width=1920;c.height=1080;let ev=null,hornStop=null;const fog=[],deb=[],str=[];
  const HX=1480,HY=600;/* the breach */
  const reset=()=>{ev=null;fog.length=deb.length=str.length=0;if(hornStop){hornStop();hornStop=null}$$('#bph .card',el).forEach(x=>{x.style.opacity=.5;x.style.borderColor=''});const w=$('#bwarn',el);w.className='ann';setT($('#bca',el),'8,000');setT($('#btc',el),'22°C');setT($('#bt',el),'--')};
  k.add(()=>{if(hornStop)hornStop()});
  const lit=i=>{const x=$('#ph'+i,el);if(x){x.style.opacity=1;x.style.borderColor='#ff4545'}};
  k.on($('#brs',el),'click',reset);
  k.on($('#bgo',el),'click',()=>{if(ev)return;ev=performance.now();SND.bang(true);el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');lit('nz');
    for(let i=0;i<34;i++)deb.push({x:700+Math.random()*1100,y:380+Math.random()*560,vx:0,vy:0,r:Math.random()*TAU,w:20+Math.random()*30,h:14+Math.random()*20,c:['#e8eef5','#ffd27a','#9fc4ff'][i%3]});
    const r=document.getElementById('redfl');r.classList.remove('go');void r.offsetWidth;r.classList.add('go')});
  
  /* one-point perspective cabin: world units, fuselage radius 1, floor at Y=.55; camera at z=0 looking down the aisle */
  const VX=1180,VY=470,F=820,P=(X,Y,z)=>[VX+X/z*F,VY+Y/z*F],fogc=z=>Math.max(0,1-z/13);
  const shade=(r,g2,b2,z,a=1)=>{const f=.25+.75*fogc(z);return `rgba(${Math.round(r*f)},${Math.round(g2*f)},${Math.round(b2*f)},${a})`};
  const BZ=2.6,BX=.93,BY=-.12;
  const masks=[];[1.5,2.4,3.4,4.6].forEach(z=>[-.62,-.34,.34,.62].forEach(X=>{const[x,y]=P(X,-.8,z),[,y2]=P(X,-.1,z);masks.push({x,top:y,end:y2,y:y-1,vy:0,z})}));/* breach: right-side window at z=2.6 */
  const quad=(pts,fill,stroke)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.stroke()}};
  const scene=(broken)=>{g.fillStyle='#070c14';g.fillRect(0,0,1920,1080);
    for(let z=13;z>=1;z-=.5){const r=F/z,[cx,cy]=P(0,0,z);g.strokeStyle=shade(38,220,242,z,.18);g.lineWidth=2;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke()}
    /* walls: dark tube */
    const zN=.9,zF=13;for(const sd of[-1,1]){quad([P(sd*.83,.55,zN),P(sd*1,0,zN),P(sd*.6,-.8,zN),P(sd*.6,-.8,zF),P(sd*1,0,zF),P(sd*.83,.55,zF)],'#0f1a28')}
    quad([P(-.83,.55,zN),P(.83,.55,zN),P(.83,.55,zF),P(-.83,.55,zF)],'#121b26');/* floor */
    quad([P(-.12,.55,zN),P(.12,.55,zN),P(.12,.55,zF),P(-.12,.55,zF)],'#1d2a3a');/* aisle carpet */
    quad([P(-.6,-.8,zN),P(.6,-.8,zN),P(.6,-.8,zF),P(-.6,-.8,zF)],'#16222f');/* ceiling */
    for(let z=zF-.5;z>=1.2;z-=1){/* windows, bins, seats from far to near */
      for(const sd of[-1,1]){const isB=broken&&sd>0&&Math.abs(z-BZ)<.3;const w0=P(sd*.97,-.26,z),w1=P(sd*.95,.02,z+.22);
        const wx=Math.min(w0[0],w1[0]),wy=w0[1],ww=Math.abs(w1[0]-w0[0])+4,wh=w1[1]-w0[1];g.fillStyle=isB?'#000':shade(60,140,230,z);g.strokeStyle=shade(38,220,242,z,.9);g.lineWidth=2;
        g.beginPath();g.roundRect?g.roundRect(wx,wy,ww,wh,ww/3):g.rect(wx,wy,ww,wh);g.fill();g.stroke();
        quad([P(sd*.62,-.8,z),P(sd*.88,-.48,z),P(sd*.88,-.48,z+.9),P(sd*.62,-.8,z+.9)],shade(32,48,66,z),shade(80,110,140,z,.6));
        for(const xs of[[.2,.46],[.5,.78]]){const a=P(sd*xs[0],.55,z),b2=P(sd*xs[1],-.05,z);const x=Math.min(a[0],b2[0]),y=b2[1],w2=Math.abs(b2[0]-a[0]),h=a[1]-b2[1];
          g.fillStyle=shade(44,70,104,z);g.beginPath();g.roundRect?g.roundRect(x,y,w2,h,w2/5):g.rect(x,y,w2,h);g.fill();g.fillStyle=shade(64,98,140,z);g.fillRect(x+w2*.12,y+h*.06,w2*.76,h*.16)}}}};
  k.raf((t,dt)=>{g.clearRect(0,0,1920,1080);scene(!!ev);const vx=VX,vy=VY;
    if(!ev){g.fillStyle='#3dff8f';g.font='700 24px B612';g.textAlign='center';g.fillText('FL250 · cabin 8,000 ft · normal',vx,vy-280);return}
    const s=(performance.now()-ev)/1000;setT($('#bt',el),fr(s,1)+' s');
    /* breach glow */
    const[bx,by]=P(BX,BY,BZ+.1);
    const rg=g.createRadialGradient(bx,by,4,bx,by,220);rg.addColorStop(0,'#e8f4ff');rg.addColorStop(.2,'#9fc4ff88');rg.addColorStop(1,'#9fc4ff00');g.fillStyle=rg;g.fillRect(bx-240,by-240,480,480);
    /* cabin altitude, temperature */
    const ca=25000-(25000-8000)*Math.exp(-s/.35),tc=-34.5+(22+34.5)*Math.exp(-s/9);setT($('#bca',el),fA(Math.round(ca/100)*100));setT($('#btc',el),fr(tc,0)+'°C');
    if(ca>10000&&!hornStop){hornStop=SND.horn(true);const w=$('#bwarn',el);w.className='ann rd blink'}
    if(s>.3)lit('wb');if(s>.5)lit('gs');if(s>.8)lit('fg');if(s>1.2)lit('db');if(s>2)lit('tc');
    /* wind streaks */
    if(s<6){for(let i=0;i<8;i++)str.push({x:Math.random()*1800,y:150+Math.random()*800,l:40+Math.random()*120})}
    g.strokeStyle='#cfe3ff55';g.lineWidth=2;str.forEach(q=>{const a=Math.atan2(by-q.y,bx-q.x);q.x+=Math.cos(a)*900*dt;q.y+=Math.sin(a)*900*dt;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-Math.cos(a)*q.l,q.y-Math.sin(a)*q.l);g.stroke()});
    for(let i=str.length-1;i>=0;i--)if(Math.hypot(str[i].x-bx,str[i].y-by)<40)str.splice(i,1);
    /* debris */
    deb.forEach(q=>{const a=Math.atan2(by-q.y,bx-q.x),d=Math.hypot(by-q.y,bx-q.x);if(d>30){q.vx+=Math.cos(a)*2400*dt*Math.exp(-s/3);q.vy+=Math.sin(a)*2400*dt*Math.exp(-s/3)}q.vx*=.97;q.vy*=.97;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=dt*6;if(d<30){q.x=-999}
      g.save();g.translate(q.x,q.y);g.rotate(q.r);g.fillStyle=q.c;g.fillRect(-q.w/2,-q.h/2,q.w,q.h);g.restore()});
    /* fog */
    if(s>.6&&s<5)for(let i=0;i<10;i++)fog.push({x:Math.random()*1920,y:Math.random()*1080,r:60+Math.random()*160,a:0,b:Math.random()});
    fog.forEach(q=>{q.a=Math.min(.18,q.a+dt*.25);if(s>6)q.a-=dt*.05;q.r+=dt*12;const fg2=g.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r);fg2.addColorStop(0,`rgba(225,235,245,${Math.max(0,q.a)})`);fg2.addColorStop(1,'rgba(225,235,245,0)');g.fillStyle=fg2;g.fillRect(q.x-q.r,q.y-q.r,q.r*2,q.r*2)});
    if(fog.length>500)fog.splice(0,fog.length-500);
    /* masks (Part 25 automatic presentation before 15,000 ft cabin) */
    if(ca>14000)masks.forEach((m,i)=>{if(m.y<m.end){m.vy+=1600*dt;m.y=Math.min(m.end,m.y+m.vy*dt)}});
    masks.forEach(m=>{if(m.y<=m.top)return;const sw=Math.sin(t/260+m.x)*8/m.z,sc=1/m.z;g.strokeStyle='#ffd27a';g.lineWidth=Math.max(1,3*sc);g.beginPath();g.moveTo(m.x,m.top);g.lineTo(m.x+sw,m.y);g.stroke();g.fillStyle='#ffd27a';g.beginPath();g.ellipse(m.x+sw,m.y+30*sc,26*sc,34*sc,0,0,TAU);g.fill()});
    if(s<.15){g.fillStyle=`rgba(255,255,255,${.8-s*5})`;g.fillRect(0,0,1920,1080)}
  });
  k.on($('#brs',el),'click',()=>masks.forEach(m=>{m.y=m.top-1;m.vy=0}))},
notes:`This is the K2d slide: effects of rapid decompression on crew and passengers. AC 61-107B lists what happens, and every item lights up as it occurs.
Noise: from a leaky door seal, a window departing, or the alarm system. Fog: rapid decompression often produces fog from the sudden temperature drop and humidity change; on smaller airframes it can fill the cabin. Flying debris: anything not secured moves toward the opening. Wind blast, felt by crew and passengers. Temperature: when the air departs, the temperature drops.
On the body (AC p. 36): air escapes from the lungs through the nose and mouth, and differential pressure on the eardrum should clear automatically. Gas expansion is most noticeable in the ears and GI tract (AC p. 23). The cabin readouts on the slide (cabin altitude, temperature, timing) are illustrative only.
The cabin altitude warning: AC 61-107B p. 34 says pressurized aircraft meeting specific requirements of 14 CFR part 23 or 25 have cabin altitude warning systems that activate at a cabin altitude of 10,000 ft. Masks drop: aircraft meeting the more stringent requirements of part 25 have automatic passenger oxygen mask-dispensing devices that activate before exceeding 15,000 ft cabin altitude. For any other airplane, check its AFM.
PHAK p. 7-36 adds: one may feel dazed for a moment, the cabin air fills with fog, dust or flying debris, and rapid decompression decreases the period of useful consciousness. PHAK p. 7-37: individuals near openings could be tossed or blown out of the aircraft, so they should wear safety harnesses or seatbelts at all times when the aircraft is pressurized and they are seated.
The first action is the mask, then the descent (AC Table 2-6, p. 22). The timer on the right is your time of useful consciousness running.`});

/* ===================== 14 WARNINGS & 91.211(b) ===================== */
const R211=[[25000,'Above FL250','10-minute supply for each occupant for the descent, on top of 91.211(a).','(b)(1)(i)'],
 [35000,'Above FL350','One pilot at the controls wears and uses a sealed mask: oxygen always, or automatically above 14,000 ft cabin.','(b)(1)(ii)'],
 [41000,'At or below FL410 exception','Two pilots at the controls, each with a one-hand, 5-second quick-donning mask: neither has to wear it.','(b)(1)(ii)'],
 [35000,'Above FL350, a pilot leaves','The remaining pilot wears the mask until the other returns.','(b)(2)']];
S.push({id:'warn',title:'Warnings, masks, and 91.211(b)',part:'K1 · K2 · Cabin altitude warning · 14 CFR 91.211(b)',fx:'radar',scene:['high','strato',.6],el:'K1 K2',
src:'AC 61-107B CHG 1, p. 34 · PHAK FAA-H-8083-25C, p. 7-35 · 14 CFR 91.211(b)',
html:()=>`<h2 class="t sm">The airplane <span class="a">warns you</span>. The regs make you <span class="c">ready</span>.</h2>
<div class="row"><div class="col" style="width:640px"><div style="display:flex;gap:24px;flex:1">
 <div class="fig" style="width:250px;flex:none">${svg('0 0 250 720',`<rect x="90" y="20" width="60" height="660" rx="30" fill="#0b1017" stroke="#2a3646" stroke-width="3"/><rect id="wmerc" x="100" width="40" rx="20" fill="#3dff8f"/>
 ${[[0,'0'],[8000,'8,000'],[10000,'10,000'],[14000,'14,000'],[15000,'15,000'],[25000,'25,000']].map(([a,l])=>`${ln(150,670-a/25000*640,175,670-a/25000*640,'#9fb0c2',2)}${tx(205,676-a/25000*640,l,{s:15,c:'#cfd8e2'})}`).join('')}
 ${tx(60,36,'CABIN',{s:15,c:'#9fb0c2'})}`)}</div>
 <div class="col grow" style="gap:10px">
  <div class="ctl"><button class="btn bad" id="wgo">Run a slow leak</button><button class="btn" id="wrs">Reset</button></div>
  <div id="wa" class="card" style="padding:14px 18px"><h3 class="g" style="font-size:24px">8,000 ft · normal</h3><p style="font-size:18px">A typical system holds about 8,000 ft at the max designed cruising altitude (PHAK).</p></div>
  <div id="wb" class="card" style="opacity:.4;padding:14px 18px"><h3 class="a" style="font-size:24px">10,000 ft · warning</h3><p style="font-size:18px">Cabin altitude warning on aircraft meeting specific Part 23 or 25 requirements (AC).</p></div>
  <div id="wc" class="card" style="opacity:.4;padding:14px 18px"><h3 class="r" style="font-size:24px">15,000 ft · masks</h3><p style="font-size:18px">Part 25: automatic passenger masks activate before exceeding 15,000 ft cabin (AC).</p></div>
  </div></div></div>
 <div class="col grow">${slider('wfl','Flight level','18000','45000','1000','37000','')}
  <div class="col" id="wrules" style="gap:12px"></div></div></div>`,
init(el,k){let run=null,ca=8000,hs=null;const M=$('#wmerc',el),setM=a=>{const h=a/25000*640;M.setAttribute('y',f1(670-h));M.setAttribute('height',f1(h));M.setAttribute('fill',a>15000?'#ff4545':a>10000?'#ffb21e':'#3dff8f')};
  const reset=()=>{run=null;ca=8000;setM(ca);['wb','wc'].forEach(i=>$('#'+i,el).style.opacity=.4);if(hs){hs();hs=null}};reset();k.add(()=>{if(hs)hs()});
  k.on($('#wgo',el),'click',()=>{reset();run=performance.now()});k.on($('#wrs',el),'click',reset);
  k.raf((t,dt)=>{if(!run)return;ca=Math.min(25000,ca+dt*2000);setM(ca);if(ca>10000){$('#wb',el).style.opacity=1;if(!hs)hs=SND.horn()}if(ca>15000&&$('#wc',el).style.opacity!=='1'){$('#wc',el).style.opacity=1;SND.pop()}});
  const sl=$('#wfl',el),up=()=>{const f=+sl.value;setT($('#wflv',el),'FL'+String(f/100).padStart(3,'0'));
    $('#wrules',el).innerHTML=R211.map(([a,h,p,c],i)=>{const on=i===2?(f>35000&&f<=41000):f>a;return `<div class="card" style="padding:14px 18px;opacity:${on?1:.28};border-color:${on?'#26dcf2':''}"><h3 style="font-size:22px"><span class="el" style="margin-right:10px">${c}</span>${h}</h3><p style="font-size:19px">${p}</p></div>`}).join('')+(f>41000?`<div class="card" style="padding:14px 18px;border-color:#ff4545"><h3 class="r" style="font-size:22px">Above FL410</h3><p style="font-size:19px">The quick-donning exception no longer applies: one pilot at the controls wears the mask.</p></div>`:'')};
  k.on(sl,'input',up);up()},
notes:`Left side: what the airplane does. Run the slow leak. At 10,000 ft cabin the warning sounds. AC 61-107B p. 34: pressurized aircraft meeting specific requirements of 14 CFR part 23 or 25 have cabin altitude warning systems that activate at a cabin altitude of 10,000 ft; aircraft meeting the more stringent part 25 requirements have automatic passenger oxygen mask-dispensing devices that activate before exceeding 15,000 ft cabin altitude. The AC also notes that some aircraft require the crew to disable the automatic masks before landing at airports above 10,000 ft MSL, and re-arm them after departure.
Normal: PHAK p. 7-35 says a cabin pressurization system typically maintains a cabin pressure altitude of approximately 8,000 ft at the maximum designed cruising altitude, and at or below 8,000 ft cabin the use of oxygen equipment is not required. PHAK p. 7-37: automatic visual and aural warning systems are included in the equipment of all pressurized aircraft.
Right side: 91.211(b) for pressurized cabins. Above FL250: a 10-minute supply for each occupant for the descent. Above FL350: one pilot wears a mask that supplies oxygen all the time or automatically above 14,000 ft cabin. Exception at or below FL410: two pilots at the controls with quick-donning masks you can put on with one hand within 5 seconds. Above FL350, if one pilot leaves the controls, the other wears the mask until they're back.
Drag the flight level slider and the applicable rules light up.
Full rule text moved from the slide cards (14 CFR 91.211(b)): (b)(1)(i) above FL250, at least a 10-minute supply of supplemental oxygen for each occupant, in addition to 91.211(a), for a descent after loss of cabin pressurization. (b)(1)(ii) above FL350, one pilot at the controls wears and uses a sealed oxygen mask that supplies oxygen at all times, or automatically when cabin pressure altitude exceeds 14,000 ft MSL. Exception at or below FL410: two pilots at the controls, each with a quick-donning mask that can be placed on the face with one hand from the ready position within 5 seconds; neither has to wear it. (b)(2) above FL350, if a pilot leaves the controls, the remaining pilot at the controls puts on and uses an oxygen mask until the other pilot returns.
Also moved from the slide: cabin altitude warning activates at 10,000 ft on aircraft meeting certain Part 23 or 25 requirements (AC 61-107B). 91.211(b) applies to U.S.-registered civil aircraft with pressurized cabins; the (a) rules for cabin altitude still apply on top.`});

S.push(divider(3,'The Human','at Altitude','The atmosphere, the gas laws, and what thin air does to the brain: impairment, hypoxia, time of useful consciousness, trapped and evolved gas.','K2a K2b K2c',['limb','limb',.5],'d3'));

/* ===================== 16 ATMOSPHERE ===================== */
S.push({id:'atm',title:'The atmosphere we fly in',part:'K2 · The atmosphere',fx:'climb',scene:['limb','limb',.45],el:'K2',
src:'AC 61-107B CHG 1, p. 8 · AWH FAA-H-8083-28B, pp. 4-3 and 4-6 (standard atmosphere: tropopause 36,089 ft, −56.5 °C) · temperature readout calculated',
html:()=>`<h2 class="t sm">78 · 21 · 1, and a <span class="c">lid</span> on the weather</h2>
<div class="row"><div class="col" style="width:560px">
 <div class="fig" style="height:300px;flex:none"><canvas id="acv"></canvas></div>
 ${pts(['About <b>78% nitrogen, 21% oxygen, 1% other gases</b> (AC).','<b>Troposphere</b>: temperature decreases 2 °C per 1,000 ft (AC). Almost all weather occurs here (AWH).','<b>Tropopause</b>: a thin layer at the top that traps water vapor below.','<b>Stratosphere</b>: lack of moisture and a constant temperature of −55 °C (AC).'],'xs')}</div>
 <div class="col grow"><div class="ctl">${[['p','Poles · ~FL350 (AC)',35000],['s','Standard · 36,089 ft (AWH)',36089],['e','Equator · ~FL650 (AC)',65000]].map(([k2,l,v],i)=>`<button class="chip${i===1?' on':''}" data-tp="${v}">${l}</button>`).join('')}</div>
 <div class="fig" style="flex:1"><canvas id="lcv"></canvas></div>${slider('ah','Your altitude','0','70000','500','25000',' ft')}</div></div>`,
init(el,k){const a=$('#acv',el),ga=a.getContext('2d');a.width=a.clientWidth;a.height=a.clientHeight;
  const c=$('#lcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  let TP=36089;$$('[data-tp]',el).forEach(b=>k.on(b,'click',()=>{TP=+b.dataset.tp;$$('[data-tp]',el).forEach(x=>x.classList.toggle('on',x===b));SND.click()}));
  const sl=$('#ah',el);k.on(sl,'input',()=>setT($('#ahv',el),fA(+sl.value)+' ft'));setT($('#ahv',el),fA(+sl.value)+' ft');
  const mol=[...Array(200)].map((_,i)=>({x:Math.random(),y:Math.random(),k:i<156?0:i<198?1:2}));
  let tps=TP;
  k.raf(t=>{const AW=a.width,AH=a.height,cx=AW*.32,cy=AH*.5,R=AH*.4;ga.clearRect(0,0,AW,AH);
    const seg=[[.78,'#5d7fa8','N₂ 78%'],[.21,'#3dff8f','O₂ 21%'],[.01,'#ffb21e','other 1%']];let a0=-Math.PI/2+t/9000;
    seg.forEach(([f,col,l],i)=>{ga.beginPath();ga.moveTo(cx,cy);ga.arc(cx,cy,R,a0,a0+f*TAU);ga.closePath();ga.fillStyle=col;ga.fill();a0+=f*TAU;ga.fillStyle=col;ga.font='700 22px B612';ga.textAlign='left';ga.fillText(l,AW*.62,AH*.3+i*40)});
    ga.fillStyle='#04060a';ga.beginPath();ga.arc(cx,cy,R*.55,0,TAU);ga.fill();
    tps+=(TP-tps)*.06;const h=+sl.value;g.clearRect(0,0,W,H);const x0=90,x1=W-20,y0=10,y1=H-30,Y=v=>y1-v/72000*(y1-y0);
    const gr=g.createLinearGradient(0,y1,0,y0);gr.addColorStop(0,'#3a7bd5');gr.addColorStop(tps/72000,'#1a3f78');gr.addColorStop(1,'#020611');g.fillStyle=gr;g.fillRect(x0,y0,x1-x0,y1-y0);
    g.fillStyle='#ffffff10';for(let i=0;i<14;i++){const x=x0+((i*137+t/40)%(x1-x0)),y=y1-30-(i%5)*Math.min(40,(Y(0)-Y(tps))*.08);g.beginPath();g.ellipse(x,y-(Y(0)-Y(tps))*.3*(i%3)/3,60,16,0,0,TAU);g.fill()}
    g.strokeStyle='#ffb21e';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.moveTo(x0,Y(tps));g.lineTo(x1,Y(tps));g.stroke();g.setLineDash([]);
    g.font='700 20px B612';g.textAlign='left';g.fillStyle='#ffb21e';g.fillText('TROPOPAUSE '+fA(Math.round(tps/100)*100)+' ft',x0+12,Y(tps)-10);
    g.fillStyle='#9fc4ff';g.fillText('TROPOSPHERE',x0+12,Y(tps/2));g.fillStyle='#c7b8ff';g.fillText('STRATOSPHERE',x0+12,Math.max(y0+30,Y((tps+72000)/2)));
    g.fillStyle='#7d8898';g.font='15px B612';g.textAlign='right';for(let v=0;v<=70000;v+=10000)g.fillText(v/1000+'k',x0-8,Y(v)+5);
    const T=ISA.t(h);const yy=Y(h);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(x0,yy);g.lineTo(x1,yy);g.stroke();
    g.fillStyle='#fff';g.beginPath();g.moveTo(W*.62,yy);g.lineTo(W*.62-40,yy-10);g.lineTo(W*.62-40,yy+10);g.fill();
    g.font='700 22px "B612 Mono"';g.textAlign='right';g.fillText('ISA '+fr(T,0)+' °C · '+fr(ISA.p(h),1)+' psi',x1-12,yy+(yy<60?28:-12))})},
notes:`AC 61-107B: the atmosphere is approximately 78 percent nitrogen, 21 percent oxygen and 1 percent other gases.
Three layers matter. The troposphere goes from sea level to approximately FL350 around the poles and FL650 around the equator (those are the AC's figures). Temperature drops about 2 degrees Celsius per 1,000 ft. The tropopause is a thin layer at the top of the troposphere that traps water vapor in the lower level. The stratosphere has a constant temperature of about −55 °C per the AC.
The Aviation Weather Handbook's standard atmosphere puts the tropopause at 36,089 ft and −56.5 °C. Toggle between them.
Why it matters to a pilot flying high: most weather is capped by the tropopause, and the cold up there is what turns a decompression into a cold-shock problem.`});

/* ===================== 17 GAS LAWS ===================== */
S.push({id:'gas',title:'The gas laws your body obeys',part:'K2 · Gas laws',fx:'pan',scene:['limb','limb',.45],el:'K2',
src:'AC 61-107B CHG 1, Table 2-1, pp. 12 to 13 · readouts calculated for the standard atmosphere, constant temperature',
html:()=>`<h2 class="t sm">Climb, and the physics <span class="c">changes inside you</span></h2>
<div class="row" style="flex-direction:column;gap:18px">${slider('gh','Cabin altitude','0','40000','500','0',' ft')}
 <div class="grid3" style="flex:1">
  <div class="card" style="display:flex;flex-direction:column"><h3 class="c">Boyle's law</h3><p>Gas volume is inversely proportional to pressure (constant temperature). <b>Trapped gas expands.</b></p><div class="fig" style="flex:1;min-height:300px"><canvas id="gb"></canvas></div></div>
  <div class="card" style="display:flex;flex-direction:column"><h3 class="g">Dalton's law</h3><p>Total pressure is the sum of the partial pressures. <b>O₂ is still 21%, of less.</b></p><div class="fig" style="flex:1;min-height:300px"><canvas id="gd"></canvas></div></div>
  <div class="card" style="display:flex;flex-direction:column"><h3 class="a">Henry's law</h3><p>Dissolved gas varies with the pressure over the liquid. <b>Nitrogen comes out as bubbles</b> (decompression sickness).</p><div class="fig" style="flex:1;min-height:300px"><canvas id="gh2"></canvas></div></div></div>
 <p class="dim" style="font-size:20px;margin:0">Also in AC Table 2-1: <b>Graham's law</b> (gas diffusion) and <b>Charles' law</b> (pressure and temperature; no physiological bearing because body temperature stays constant).</p></div>`,
init(el,k){const cv=['#gb','#gd','#gh2'].map(s=>{const c=$(s,el);c.width=c.clientWidth;c.height=c.clientHeight;return c});const[gb,gd,gh]=cv.map(c=>c.getContext('2d'));
  const sl=$('#gh',el);let h=0,hs=0;const up=()=>{h=+sl.value;setT($('#ghv',el),fA(h)+' ft')};k.on(sl,'input',up);up();
  const bub=[...Array(80)].map(()=>({x:Math.random(),y:Math.random(),s:2+Math.random()*5}));
  k.raf(t=>{hs+=(h-hs)*.1;const P=ISA.p(hs),r=14.696/P;
    {const c=cv[0],W=c.width,H=c.height;gb.clearRect(0,0,W,H);const R=Math.cbrt(r)*Math.min(W,H)*.2;gb.fillStyle='#26dcf233';gb.strokeStyle='#26dcf2';gb.lineWidth=4;gb.beginPath();gb.arc(W/2,H/2-10,R,0,TAU);gb.fill();gb.stroke();
     gb.fillStyle='#fff';gb.font='700 34px "B612 Mono"';gb.textAlign='center';gb.fillText('×'+fr(r,1),W/2,H/2);gb.font='16px B612';gb.fillStyle='#9fb0c2';gb.fillText('volume vs sea level',W/2,H-8)}
    {const c=cv[1],W=c.width,H=c.height;gd.clearRect(0,0,W,H);const bh=H-60,full=bh*P/14.696,bx=W/2-60;gd.strokeStyle='#2a3646';gd.strokeRect(bx,20,120,bh);
     gd.fillStyle='#5d7fa8';gd.fillRect(bx,20+bh-full,120,full*.79);gd.fillStyle='#3dff8f';gd.fillRect(bx,20+bh-full*.21,120,full*.21);
     gd.fillStyle='#fff';gd.font='700 22px "B612 Mono"';gd.textAlign='left';gd.fillText(fr(P,1)+' psi',bx+132,20+bh-full+18);gd.fillStyle='#3dff8f';gd.fillText('O₂ '+fr(P*.21,2)+' psi',bx+132,20+bh-full*.1)}
    {const c=cv[2],W=c.width,H=c.height;gh.clearRect(0,0,W,H);const bx=W/2-70,by=30,bw=140,bh=H-70;gh.fillStyle='#ffb21e22';gh.fillRect(bx,by+40,bw,bh-40);gh.strokeStyle='#ffb21e';gh.lineWidth=3;gh.strokeRect(bx,by,bw,bh);
     const n=Math.round((1-P/14.696)*bub.length);bub.forEach((b,i)=>{if(i>=n)return;b.y-=.004*(1+b.s/4);if(b.y<0)b.y=1;gh.strokeStyle='#ffd27a';gh.lineWidth=2;gh.beginPath();gh.arc(bx+10+b.x*(bw-20),by+40+b.y*(bh-50),b.s,0,TAU);gh.stroke()});
     gh.fillStyle='#9fb0c2';gh.font='16px B612';gh.textAlign='center';gh.fillText('N₂ leaving solution',W/2,H-10)}})},
notes:`AC 61-107B Table 2-1 lists the gas laws. Drag the cabin altitude.
Boyle's law: at constant temperature, gas volume is inversely proportional to pressure. Calculated: at 18,000 ft standard pressure is 7.3 psi (PHAK Figure 7-41), 14.7 / 7.3 ≈ 2, so trapped gas has roughly doubled in volume. That's trapped gas in the ears, sinuses, teeth and gut, and the reason a held breath in an explosive decompression is dangerous.
Dalton's law: the total pressure of a gas mixture is the sum of the partial pressures. Oxygen stays about 21 percent, but 21 percent of less is less. That lower partial pressure is what drives hypoxic hypoxia.
Henry's law: the amount of gas dissolved in a liquid varies with the pressure of that gas over the liquid. Lower the pressure and nitrogen comes out of solution as bubbles: decompression sickness. Think of opening a soda bottle.
Graham's law covers diffusion, and Charles' law has no physiological bearing because body temperature stays constant.`});

/* ===================== 18 IMPAIRMENT ===================== */
const IMP=[[0,'Sea level','AC 61-107B: about 96% is the optimal oxygen saturation for the brain. Sea level to 12,000 ft MSL: normal function.',1],
 [5000,'5,000 ft · night','Night vision can deteriorate at a cabin pressure altitude as low as 5,000 ft (AIM 8-1-2). FAA: use supplemental oxygen above 5,000 ft at night.',.95],
 [10000,'10,000 ft · day','Pilots are encouraged to use supplemental oxygen above 10,000 ft during the day (AIM 8-1-2, AC 61-107B).',.9],
 [12000,'12,000 ft','Brain oxygen saturation about 87%, approaching a level that can affect performance (AC). AIM: significant effects usually don\'t occur in the normal healthy pilot below 12,000 ft.',.8],
 [15000,'12,000 to 15,000 ft','Judgment, memory, alertness, coordination and the ability to make calculations are impaired. Headache, drowsiness, dizziness, and euphoria or belligerence. Performance can seriously deteriorate within 15 minutes at 15,000 ft (AIM).',.6],
 [18000,'Above 15,000 ft','The periphery of the visual field grays out to tunnel vision; fingernails and lips turn blue (cyanosis). At 18,000 ft, ability to take corrective action is lost in 20 to 30 minutes (AIM).',.4]];
S.push({id:'imp',title:'Impairment: the brain goes first',part:'K2 · Physiological factors, including: a. Impairment',fx:'pan',scene:['limb','limb',.5],el:'K2a',
src:'AC 61-107B CHG 1, pp. 14, 17 and 20 to 21 · AIM 8-1-2a · the brain and alveolus drawings are illustrative',
html:()=>`<h2 class="t sm">The brain uses about <span class="c">20%</span> of the oxygen you breathe</h2>
<div class="row"><div class="col" style="width:820px">
 <div class="fig" style="flex:1"><canvas id="icv"></canvas></div>
 <div class="ctl">${IMP.map((x,i)=>`<button class="chip${i?'':' on'}" data-i="${i}">${x[1]}</button>`).join('')}</div></div>
 <div class="col grow"><div class="card" id="icap" style="min-height:200px"></div>
 <div class="card" style="border-color:#ff4fd888"><p><b class="m">The trap.</b> AC 61-107B: the higher reasoning portions of the brain show degraded function first, so "judgment and cognitive skills diminish from the very start" (AC p. 17). There is no definitive altitude where effects begin: impairment is a continuum (AC p. 20).</p></div></div></div>`,
init(el,k){const c=$('#icv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  let I=0,q=1,qs=1;const sel=i=>{I=i;q=IMP[i][3];$$('[data-i]',el).forEach(b=>b.classList.toggle('on',+b.dataset.i===i));$('#icap',el).innerHTML=`<h3 class="c">${IMP[i][1]}</h3><p>${IMP[i][2]}</p>`;SND.click()};
  $$('[data-i]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.i)));sel(0);
  const O=[...Array(160)].map(()=>({x:Math.random(),y:Math.random(),ph:Math.random()*TAU,cross:Math.random()}));
  k.raf(t=>{qs+=(q-qs)*.05;const p=ISA.p(IMP[I][0])/14.696;g.clearRect(0,0,W,H);
    /* alveolus (left) */
    const ax=W*.25,ay=H*.5,R=Math.min(W,H)*.27;g.fillStyle='#26dcf214';g.strokeStyle='#26dcf2';g.lineWidth=4;g.beginPath();g.arc(ax,ay,R,0,TAU);g.fill();g.stroke();
    g.strokeStyle='#ff4545';g.lineWidth=16;g.globalAlpha=.75;g.beginPath();g.arc(ax,ay,R+14,-1.2,1.2);g.stroke();g.globalAlpha=1;
    g.font='700 18px B612';g.fillStyle='#9fb0c2';g.textAlign='center';g.fillText('ALVEOLUS',ax,ay-R-24);g.fillStyle='#ff6b6b';g.fillText('capillary',ax+R+50,ay+R*.95);
    O.forEach((o,i)=>{if(o.cross>p+.02)return;o.ph+=.02;const tt=(t/1600+o.cross*3)%1,inside=tt<.7;let x,y;if(inside){x=ax+(o.x-.5)*R*1.5+Math.sin(o.ph)*6;y=ay+(o.y-.5)*R*1.5}else{const a=-1.1+o.y*2.2;const rr=R+14+(tt-.7)*120;x=ax+Math.cos(a)*rr;y=ay+Math.sin(a)*rr}
      g.fillStyle='#3dff8f';g.beginPath();g.arc(x,y,4,0,TAU);g.fill()});
    /* brain (right) */
    const bx=W*.77,by=H*.48,br=Math.min(W,H)*.24;const lum=Math.round(60+150*qs);
    g.save();g.translate(bx,by);g.fillStyle=`rgb(${lum},${Math.round(lum*.55+40)},${Math.round(lum*.7+50)})`;g.globalAlpha=.35+.55*qs;
    g.beginPath();g.ellipse(0,0,br,br*.75,0,0,TAU);g.fill();g.globalAlpha=1;g.strokeStyle=qs>.7?'#ff4fd8':'#7d5a7a';g.lineWidth=4;g.beginPath();g.ellipse(0,0,br,br*.75,0,0,TAU);g.stroke();
    g.lineWidth=3;for(let i=0;i<7;i++){g.beginPath();const yy=-br*.6+i*br*.2;g.moveTo(-br*.8,yy);for(let x=-br*.8;x<=br*.8;x+=br*.1)g.lineTo(x,yy+Math.sin(x/12+i+t/700)*6);g.stroke()}
    for(let i=0;i<14;i++){if(Math.random()>qs)continue;const a=Math.random()*TAU,r=Math.random()*br*.8;g.fillStyle='#fff';g.globalAlpha=.8;g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r*.7,2.5,0,TAU);g.fill()}
    g.restore();g.globalAlpha=1;g.font='700 18px B612';g.fillStyle='#9fb0c2';g.textAlign='center';g.fillText('HIGHER FUNCTIONS FIRST',bx,by+br*.75+34);
    g.font='700 24px "B612 Mono"';g.fillStyle='#3dff8f';g.fillText('O₂ push '+Math.round(p*100)+'% of sea level',ax,ay+R+56)})},
notes:`AC 61-107B: approximately 20 percent of all the oxygen you inhale feeds the brain. About 96 percent is the optimal oxygen saturation for the brain; from sea level to 12,000 ft MSL the body functions normally, and at 12,000 ft it's about 87 percent and beginning to approach a level that can affect performance.
AC p. 20 adds: there is no assurance that effects will not occur below 12,000 ft; the altitude range of impairment is a continuum, so if hypoxia is suspected a descent below 10,000 ft MSL is recommended.
Walk the chips with the AIM 8-1-2 language. Night vision can deteriorate as low as 5,000 ft cabin altitude; oxygen is encouraged above 10,000 ft by day and 5,000 ft at night. Significant effects usually don't occur below 12,000 ft in a normal healthy pilot. From 12,000 to 15,000 ft: judgment, memory, alertness, coordination and calculation are impaired, with headache, drowsiness, dizziness and either euphoria or belligerence. Performance can seriously deteriorate within 15 minutes at 15,000 ft. Above 15,000 ft: tunnel vision and cyanosis.
On the left, the green oxygen molecules crossing the alveolus into the capillary thin out with altitude. That's Dalton's law at the exchange point. On the right, the brain dims.`});

/* ===================== 19 FOUR TYPES ===================== */
const HT=[['Hypoxic','Altitude · lungs','Insufficient partial pressure of oxygen in the inhaled air at altitude. This is the one altitude itself causes.','#26dcf2'],
 ['Hypemic','Blood','Reduced oxygen-carrying capacity: anemia, bleeding, carbon monoxide, smoking, certain prescription drugs.','#ff4545'],
 ['Stagnant','Blood transport','Poor circulation: heart failure, shock, positive G-forces.','#ffb21e'],
 ['Histotoxic','Cell','The cells can\'t use the oxygen delivered: alcohol, narcotics, cyanide.','#ff4fd8']];
S.push({id:'hyp4',title:'Four ways to starve the brain',part:'K2 · Physiological factors, including: b. Symptoms of hypoxia · hypoxia types',fx:'bank',scene:['limb','limb',.5],el:'K2b',
src:'AC 61-107B CHG 1, p. 17, Table 2-4 p. 18, and p. 19 · AIM 8-1-2a(4) · PHAK FAA-H-8083-25C, pp. 17-3 to 17-4',
html:()=>`<h2 class="t sm">Hypoxia: <span class="c">four types</span>, one result</h2>
<p class="lead in" style="font-size:26px;margin-bottom:22px">"A state of oxygen deficiency in the blood, tissues, and cells sufficient to cause an impairment of body functions." <span class="dim">AC 61-107B, p. 17</span></p>
<div class="grid4" style="flex:1">${HT.map((h,i)=>`<div class="card in d${i+1}" style="display:flex;flex-direction:column;gap:12px;border-color:${h[3]}66"><canvas class="hcv" data-i="${i}" style="width:100%;height:220px"></canvas><h3 style="color:${h[3]};font-size:32px;margin:0">${h[0]}</h3><div class="el" style="align-self:flex-start;color:${h[3]};border-color:${h[3]}88">${h[1]}</div><p>${h[2]}</p></div>`).join('')}</div>
<div class="grid2" style="margin-top:18px">${card('Smokers start higher','AC: a smoker\'s physiological altitude at sea level is approximately 7,000 ft MSL.','in d5')}${card('AIM: what lowers the threshold','Carbon monoxide, anemia, certain medications, small amounts of alcohol, low doses of some drugs, extreme heat or cold, fever, anxiety.','in d6')}</div>`,
init(el,k){const cs=$$('.hcv',el).map(c=>{c.width=c.clientWidth;c.height=c.clientHeight;return c});
  const cells=[...Array(26)].map(()=>({x:Math.random(),y:Math.random(),v:.3+Math.random()*.7}));
  k.raf(t=>{cs.forEach((c,i)=>{const g=c.getContext('2d'),W=c.width,H=c.height,col=HT[i][3];g.clearRect(0,0,W,H);
    if(i===0){for(const d of[-1,1]){g.strokeStyle=col;g.lineWidth=4;g.fillStyle=col+'22';g.beginPath();g.moveTo(W/2+d*8,H*.2);g.bezierCurveTo(W/2+d*W*.38,H*.12,W/2+d*W*.42,H*.92,W/2+d*W*.18,H*.9);g.bezierCurveTo(W/2+d*12,H*.88,W/2+d*10,H*.5,W/2+d*8,H*.2);g.fill();g.stroke()}
      cells.forEach((p,j)=>{if(j%3)return;const y=(p.y+t/4000*p.v)%1;g.fillStyle='#3dff8f';g.beginPath();g.arc(W*.15+p.x*W*.7,H-y*H,4,0,TAU);g.fill()})}
    if(i===1){cells.forEach((p,j)=>{const x=(p.x+t/6000*p.v)%1;g.fillStyle=j%4?'#ff4545':'#5a2a2a';g.beginPath();g.ellipse(x*W,H*.2+p.y*H*.6,16,10,0,0,TAU);g.fill();if(j%4){g.fillStyle='#3dff8f';g.beginPath();g.arc(x*W+6,H*.2+p.y*H*.6-4,3,0,TAU);g.fill()}else{g.fillStyle='#999';g.font='10px B612';g.fillText('CO',x*W-6,H*.2+p.y*H*.6+3)}})}
    if(i===2){g.strokeStyle='#ff454566';g.lineWidth=30;g.beginPath();g.moveTo(0,H/2);g.bezierCurveTo(W*.3,H*.1,W*.7,H*.9,W,H/2);g.stroke();cells.forEach((p,j)=>{const x=(p.x+t/30000*p.v)%1;const y=H/2+Math.sin(x*Math.PI*2)*H*.2;g.fillStyle='#ff4545';g.beginPath();g.ellipse(x*W,y,12,8,0,0,TAU);g.fill()});g.fillStyle=col;g.font='700 16px B612';g.textAlign='center';g.fillText('slow flow',W/2,H-10)}
    if(i===3){g.strokeStyle=col;g.lineWidth=4;g.fillStyle=col+'18';g.beginPath();g.arc(W/2,H/2,H*.38,0,TAU);g.fill();g.stroke();g.fillStyle='#ff4fd844';g.beginPath();g.arc(W/2,H/2,H*.12,0,TAU);g.fill();
      cells.forEach((p,j)=>{const a=p.x*TAU+t/2000*p.v,r=H*.18+p.y*H*.18;g.fillStyle='#3dff8f';g.beginPath();g.arc(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r,4,0,TAU);g.fill()});g.strokeStyle='#ff4545';g.lineWidth=5;g.beginPath();g.moveTo(W/2-18,H/2-18);g.lineTo(W/2+18,H/2+18);g.moveTo(W/2+18,H/2-18);g.lineTo(W/2-18,H/2+18);g.stroke()}})})},
notes:`AC 61-107B defines hypoxia as a state of oxygen deficiency in the blood, tissues and cells sufficient to cause an impairment of body functions. Table 2-4 gives four types.
Hypoxic hypoxia, the altitude type: in the lungs, insufficient partial pressure of oxygen at altitude. Hypemic: in the blood, reduced carrying capacity, from anemia, bleeding, carbon monoxide, smoking or certain prescription drugs. Stagnant: blood transport, from heart failure, shock or positive G-forces. Histotoxic: at the cell, which can't use the oxygen, from alcohol, narcotics or cyanide.
Smoking is a multiplier: AC 61-107B puts a smoker's physiological altitude at sea level at about 7,000 ft. AIM 8-1-2 adds the other things that lower your tolerance: carbon monoxide, anemia, certain medications, small amounts of alcohol, low doses of some drugs like antihistamines, tranquilizers, sedatives and analgesics, plus extreme heat or cold, fever and anxiety.
Moved from the slide: at 20,000 ft actual, the smoker is at about 22,000 ft physiologically (AC 61-107B).`});

/* ===================== 20 SIGNS, SYMPTOMS & TEST ===================== */
S.push({id:'htest',title:'Signs, symptoms, and the euphoria trap',part:'K2 · Physiological factors, including: b. Symptoms of hypoxia',fx:'pan',scene:['limb','limb',.6],el:'K2b',
src:'AC 61-107B CHG 1, Table 2-5 and p. 20 · AIM 8-1-2a(5) · PHAK FAA-H-8083-25C, p. 17-4 · the test effects are an illustration, not physiological data',
html:()=>`<h2 class="t sm">You won't <span class="r">feel</span> it. <span class="c">Test it.</span></h2>
<div class="row"><div class="col" style="width:560px">
 <div class="grid2"><div class="card"><h3 class="c">Signs</h3><p style="font-size:19px">What an observer can see: rapid breathing, cyanosis, poor coordination, lethargy, poor judgment, sweating, trembling, myoclonic spasms.</p></div>
 <div class="card"><h3 class="a">Symptoms</h3><p style="font-size:19px">What the individual feels: air hunger, fatigue, nausea, headache, dizziness, hot and cold flashes, tingling, visual impairment, euphoria.</p></div></div>
 <div class="warnbox"><h3>EUPHORIA</h3><p>"A false sense of well-being": of all the symptoms, "probably the most dangerous" (AC 61-107B). AIM: the effects of hypoxia are usually quite difficult to recognize, especially when they occur gradually.</p></div>
 <p class="dim" style="font-size:19px;margin:0">Symptoms are individual, and the order and intensity of yours usually stay constant over the years: learn your hypoxia "signature" in an altitude chamber (AC p. 20; AIM 8-1-2a(5)).</p></div>
 <div class="col grow"><div class="ctl">${[[0,'Sea level'],[12000,'12,000'],[15000,'15,000'],[18000,'18,000'],[25000,'25,000']].map(([a,l],i)=>`<button class="chip${i?'':' on'}" data-a="${a}">${l}</button>`).join('')}<button class="btn" id="hgo" style="margin-left:auto">Start test</button></div>
 <div class="fig" style="flex:1" id="hbox"><div id="hgrid" style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:18px;transition:filter .6s"></div><div id="hvig" style="position:absolute;inset:0;pointer-events:none;transition:background .6s"></div></div>
 <div style="display:flex;justify-content:space-between;font-size:24px"><span>Tap 1 → 16 in order</span><b class="read c" id="hres">--</b></div></div></div>`,
init(el,k){let A=0,next=1,t0=0,errs=0;const grid=$('#hgrid',el),vig=$('#hvig',el);
  const fx=()=>{const s=A>=25000?1:A>=18000?.75:A>=15000?.5:A>=12000?.25:0;grid.style.filter=`blur(${s*2.2}px) grayscale(${s*.9}) brightness(${1-s*.35})`;vig.style.background=A>15000?`radial-gradient(circle at 50% 50%,transparent ${62-s*38}%,#000 ${90-s*20}%)`:'none'};
  const build=()=>{const n=[...Array(16)].map((_,i)=>i+1).sort(()=>Math.random()-.5);grid.innerHTML=n.map(v=>`<button class="btn" data-n="${v}" style="font-size:40px;min-height:0">${v}</button>`).join('');next=1;errs=0;t0=performance.now();setT($('#hres',el),'0.0 s');
    $$('[data-n]',grid).forEach(b=>k.on(b,'click',()=>{if(+b.dataset.n===next){b.classList.add('on');next++;SND.click();if(next>16){setT($('#hres',el),fr((performance.now()-t0)/1000,1)+' s · '+errs+' errors');SND.chime()}}else{errs++;SND.alert()}}))};
  $$('[data-a]',el).forEach(b=>k.on(b,'click',()=>{A=+b.dataset.a;$$('[data-a]',el).forEach(x=>x.classList.toggle('on',x===b));fx()}));
  k.on($('#hgo',el),'click',build);build();fx();
  k.every(150,()=>{if(next<=16&&t0)setT($('#hres',el),fr((performance.now()-t0)/1000,1)+' s');if(A>=18000)$$('[data-n]',grid).forEach(b=>{b.style.transform=`translate(${(Math.random()-.5)*A/4000}px,${(Math.random()-.5)*A/4000}px)`})})},
notes:`AC 61-107B Table 2-5 splits signs, which an observer can see, from symptoms, which the individual feels. Signs: rapid breathing, cyanosis, poor coordination, lethargy, poor judgment, sweating, trembling, myoclonic spasms. Symptoms: air hunger, fatigue, nausea, headache, dizziness, hot and cold flashes, tingling, visual impairment, euphoria.
Euphoria, a false sense of well-being, is probably the most dangerous (AC p. 20). The AC's WARNING: "A common misconception among pilots is that it is easy to recognize the symptoms of hypoxia and to take corrective action before becoming seriously impaired." AIM 8-1-2: the effects are usually quite difficult to recognize, especially when they occur gradually. AC: personal symptoms are as individual as the person, and the order and intensity usually remain constant over the years, so altitude chamber training lets you learn your own signature.
PHAK p. 17-4 gives its own list of common symptoms: cyanosis, headache, decreased response to stimuli and increased reaction time, impaired judgment, euphoria, visual impairment, drowsiness, lightheaded or dizzy sensation, tingling in fingers and toes, numbness; as hypoxia worsens the field of vision narrows and instrument interpretation can become difficult.
The test: have the student tap 1 to 16 at sea level, then again at 18,000 and 25,000. The blur, gray and tunnel effects are only an illustration of the kind of degradation the AIM describes, not data. The real point: in the airplane you can't run a test on yourself and trust the result.`});

/* ===================== 21 TREATMENT DRILL ===================== */
S.push({id:'treat',title:'Mask, descend, land',part:'K2b · Symptoms of hypoxia · corrective action',fx:'redx',scene:['high','strato',.6],el:'K2b',
src:'AC 61-107B CHG 1, Table 2-6, p. 22; WARNING and recovery, pp. 21 and 37',
html:()=>`<h2 class="t sm">Three steps, <span class="r">first one in 5 seconds</span></h2>
<div class="row"><div class="col" style="width:640px">
 <div class="grid3">${[['1','DON MASK','In 5 seconds or less. Check for flow. Breathe 100% oxygen.','r'],['2','DESCEND','Preferably below 10,000 ft.','a'],['3','LAND','At the nearest suitable installation where appropriate medical help can be found.','g']].map(([n,h,p,c])=>`<div class="card"><div class="read ${c}" style="font-size:54px">${n}</div><h3 class="${c}">${h}</h3><p style="font-size:19px">${p}</p></div>`).join('')}</div>
 <div class="warnbox"><h3>WARNING (AC 61-107B)</h3><p>"If hypoxia is suspected, immediately don oxygen mask and breathe 100 percent oxygen slowly. Descend to a safe altitude. If supplemental oxygen is not available, initiate an emergency descent to an altitude below 10,000 ft MSL. If symptoms persist, land as soon as possible."</p></div>
 <div class="card" style="padding:14px 20px"><p style="font-size:19px"><b class="c">It may feel worse first.</b> In some cases, especially after extreme hypoxia, 100% oxygen can cause an apparent increase in symptoms for 15 to 60 seconds. Hyperventilation looks similar; recovery for both is 100% oxygen and slow breathing.</p></div></div>
 <div class="col grow" style="align-items:center;justify-content:center;gap:24px">
  <div id="tw" class="ann" style="font-size:40px;padding:16px 30px">CABIN ALTITUDE</div>
  <div class="read" id="tclk" style="font-size:110px;color:#fff">0.00</div>
  <div class="ctl" style="justify-content:center"><button class="btn" id="tgo" style="font-size:26px">Start drill</button><button class="btn bad" id="t1" style="font-size:26px;min-height:80px" disabled>DON MASK</button><button class="btn warn" id="t2" style="font-size:26px;min-height:80px" disabled>DESCEND</button><button class="btn" id="t3" style="font-size:26px;min-height:80px" disabled>LAND</button></div>
  <p id="tres" style="font-size:26px;text-align:center;min-height:80px;margin:0"></p></div></div>`,
init(el,k){let st=0,tA=0,tM=0,hs=null;const B=['#t1','#t2','#t3'].map(s=>$(s,el)),W=$('#tw',el),C=$('#tclk',el);
  const stop=()=>{if(hs){hs();hs=null}};k.add(stop);
  const reset=()=>{stop();st=0;B.forEach(b=>{b.disabled=true;b.classList.remove('on')});W.className='ann';setT(C,'0.00');$('#tres',el).textContent=''};
  k.on($('#tgo',el),'click',()=>{reset();st=1;setT($('#tres',el),'Wait for it…');k.after(1800+Math.random()*3500,()=>{if(st!==1)return;st=2;tA=performance.now();W.className='ann rd blink';hs=SND.horn();B[0].disabled=false;const r=document.getElementById('redfl');r.classList.remove('go');void r.offsetWidth;r.classList.add('go')})});
  k.on(B[0],'click',()=>{if(st!==2)return;st=3;tM=(performance.now()-tA)/1000;stop();B[0].classList.add('on');B[0].disabled=true;B[1].disabled=false;SND.chime();
    $('#tres',el).innerHTML=tM<=5?`<b class="g">${fr(tM,2)} s.</b> Within the 5-second standard. Now descend.`:`<b class="r">${fr(tM,2)} s.</b> Slower than the 5-second standard. Now descend.`});
  k.on(B[1],'click',()=>{if(st!==3)return;st=4;B[1].classList.add('on');B[1].disabled=true;B[2].disabled=false;SND.whoosh()});
  k.on(B[2],'click',()=>{if(st!==4)return;st=5;B[2].classList.add('on');B[2].disabled=true;W.className='ann gn';SND.chime();$('#tres',el).innerHTML+=' <br><span class="g">Mask, descend, land. That\'s the order.</span>'});
  k.raf(()=>{if(st===2)setT(C,fr((performance.now()-tA)/1000,2))})},
notes:`AC 61-107B Table 2-6 is the emergency procedure: don the mask in 5 seconds or less, check for flow, breathe 100 percent oxygen; descend, preferably below 10,000 ft; land at the nearest suitable place where medical help can be found.
The WARNING in the AC: if hypoxia is suspected, don the mask and breathe 100 percent oxygen slowly, descend to a safe altitude; if supplemental oxygen isn't available, make an emergency descent below 10,000 ft MSL; if symptoms persist, land as soon as possible.
Two things students don't expect: AC 61-107B p. 37 says that in some cases, particularly recovery from an extreme hypoxia exposure, 100 percent oxygen can cause an apparent increase in severity of symptoms lasting 15 to 60 seconds; and hyperventilation can look just like hypoxia, but the fix is the same: 100 percent oxygen and slow breathing. Once oxygen is given, recovery usually takes seconds.
Run the drill with the student: the horn sounds at a random moment, they hit DON MASK, then DESCEND, then LAND. The clock shows how long the mask took against the 5-second standard.
Moved from the slide: recovery from hypoxia usually takes seconds once oxygen is given (AC 61-107B).`});

/* ===================== 22 TUC ===================== */
const TUC=[[18000,'20–30 min','10–15 min',1200,600],[22000,'10 min','5–6 min',600,300],[25000,'3–5 min','1.5–2.5 min',180,90],[28000,'2.5–3 min','1–1.5 min',150,60],[30000,'1–2 min','30 s–1 min',60,30],[35000,'30 s–1 min','15–30 s',30,15],[40000,'15–20 s','nominal',15,0],[43000,'9–12 s','nominal',9,0],[50000,'9–12 s','nominal',9,0]];
S.push({id:'tuc',title:'Time of useful consciousness',part:'K2 · Physiological factors, including: c. Time of useful consciousness (TUC)',fx:'radar',scene:['limb','limb',.7],el:'K2c',
src:'AC 61-107B CHG 1, p. 23, Figure 2-3 p. 24, p. 25 · PHAK FAA-H-8083-25C, Figure 17-1, p. 17-4 · AIM 8-1-2a(3)',
html:()=>`<h2 class="t sm">TUC: the time you can still <span class="c">fix it</span></h2>
<div class="row"><div class="col" style="width:640px">
 <p class="quote" style="font-size:24px">From interruption of the oxygen supply, or exposure to an oxygen-poor environment, to the time when you can no longer take proper corrective and protective action. <b class="a">It is not the onset of unconsciousness.</b><small>AC 61-107B, p. 23</small></p>
 <table class="tb" id="ttb"><tr><th>Altitude</th><th>TUC / EPT</th><th>After rapid decompression</th></tr>${TUC.map((r,i)=>`<tr data-r="${i}" style="cursor:pointer"><td class="mono"><b>${fA(r[0])}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
 <p class="dim" style="font-size:17px;margin:0">AC caution: "assume the lower TUC value is limiting."</p></div>
 <div class="col grow" style="align-items:center">
  <div class="ctl"><button class="chip on" id="trest">At rest</button><button class="chip" id="trd">After rapid decompression</button><button class="btn" id="tgo2">Start the clock</button></div>
  <div class="fig" style="width:470px;height:470px;flex:none"><canvas id="tcv2" style="width:470px;height:470px"></canvas></div>
  <div class="card" style="width:100%;padding:14px 20px"><h3 class="a" style="font-size:23px">TUC gets shorter with</h3><p style="font-size:19px">Faster ascent, rapid decompression (at least 50% shorter), physical activity, fatigue, low blood glucose, alcohol, medications, smoking, poor physical condition, illness (AC).</p></div></div></div>`,
init(el,k){const c=$('#tcv2',el),g=c.getContext('2d');c.width=600;c.height=600;let R=2,rd=false,run=null;
  const sel=i=>{R=i;run=null;$$('[data-r]',el).forEach(r=>r.classList.toggle('hl',+r.dataset.r===i));SND.click()};
  $$('[data-r]',el).forEach(r=>k.on(r,'click',()=>sel(+r.dataset.r)));sel(2);
  k.on($('#trest',el),'click',()=>{rd=false;run=null;$('#trest',el).classList.add('on');$('#trd',el).classList.remove('on')});
  k.on($('#trd',el),'click',()=>{rd=true;run=null;$('#trd',el).classList.add('on');$('#trest',el).classList.remove('on')});
  k.on($('#tgo2',el),'click',()=>{run=performance.now();SND.beat()});
  let lastBeat=0;
  k.raf(t=>{const r=TUC[R],tot=rd?r[4]:r[3];g.clearRect(0,0,600,600);const cx=300,cy=300,rr=240;
    g.lineWidth=28;g.strokeStyle='#1b2633';g.beginPath();g.arc(cx,cy,rr,0,TAU);g.stroke();
    let left=tot;if(run&&tot>0){left=Math.max(0,tot-(performance.now()-run)/1000);if(left>0&&t-lastBeat>(left<10?450:900)){lastBeat=t;SND.beat()}}
    const f=tot>0?left/tot:0,col=f>.5?'#3dff8f':f>.2?'#ffb21e':'#ff4545';g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=20;g.beginPath();g.arc(cx,cy,rr,-Math.PI/2,-Math.PI/2+TAU*f);g.stroke();g.shadowBlur=0;
    g.textAlign='center';g.fillStyle='#9fb0c2';g.font='700 26px B612';g.fillText(fA(r[0])+' ft · '+(rd?'after rapid decompression':'at rest'),cx,cy-90);
    g.fillStyle=col;g.font='700 96px "B612 Mono"';g.fillText(tot===0?'--':left>=60?Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0'):fr(left,left<10?1:0)+'s',cx,cy+30);
    g.fillStyle='#7d8898';g.font='20px B612';g.fillText(tot===0?'nominal: no meaningful time':'counting the lower value',cx,cy+90)})},
notes:`AC 61-107B defines time of useful consciousness, also called effective performance time, as the period from interruption of the oxygen supply, or exposure to an oxygen-poor environment, to the time when you can no longer take proper corrective and protective action. It is not the onset of unconsciousness; impairment starts right away.
The table is AC 61-107B Figure 2-3. At rest: 18,000 ft 20 to 30 minutes, 22,000 ft 10 minutes, 25,000 ft 3 to 5 minutes, 28,000 ft 2.5 to 3, 30,000 ft 1 to 2, 35,000 ft 30 seconds to 1 minute, 40,000 ft 15 to 20 seconds, 43,000 and 50,000 ft 9 to 12 seconds. After rapid decompression the values roughly halve; at 40,000 and above they're nominal.
AC caution: TUCs are averages with wide variation among individuals; assume the lower value is limiting. Click an altitude and start the clock; it runs the lower value in real time. Above 43,000 ft the TUC after rapid decompression is about 9 to 12 seconds, the time for blood to circulate from lung to brain plus reserve oxygen (AC p. 24).
PHAK Figure 17-1 lists TUC by altitude too, with some different ranges: 45,000 ft 9 to 15 s; 40,000 ft 15 to 20 s; 35,000 ft 30 to 60 s; 30,000 ft 1 to 2 min; 28,000 ft 2.5 to 3 min; 25,000 ft 3 to 5 min; 22,000 ft 5 to 10 min; 20,000 ft 30 min or more. The AIM: ability to take corrective and protective action is lost in 20 to 30 minutes at 18,000 ft and 5 to 12 minutes at 20,000 ft. Where they differ, use the lower value.
Factors that shorten TUC: rate of ascent, rate of decompression (at least 50 percent shorter after a rapid decompression), physical activity, fatigue, low blood glucose, alcohol and medications, smoking, poor physical condition and illness.
Full card text moved from the slide: TUC gets shorter with faster ascent or decompression (rapid decompression cuts it by at least 50%), physical activity, fatigue, low blood glucose, alcohol and medications, smoking, poor physical condition, illness (AC 61-107B).`});

/* ===================== 23 TRAPPED & EVOLVED GAS ===================== */
const BODY={ear:['Middle ear · descent','Gas trapped in the middle ear has to equalize on descent or an ear block results. AIM: swallow, yawn, tense the throat; if that fails, Valsalva (close the mouth, pinch the nose closed, try to blow through the nostrils). Don\'t fly with an upper respiratory infection or nasal allergy.',150,95],
 sin:['Sinuses · descent (rarely ascent)','With an upper respiratory infection the sinus openings can be swollen and possibly closed: a sinus block. AIM: occurs most frequently during descent.',150,66],
 tth:['Teeth · ascent','A tooth block is very rare. It can occur after a recent cavity filling, if air is trapped between the filling and the pulp.',150,128],
 gi:['GI tract · ascent','Gas in the GI tract expands on ascent if it can\'t escape: pain and possible syncope (fainting). AC Table 2-3: try to pass the gas; if there\'s no relief, immediate descent.',150,300],
 lng:['Lungs · decompression','If the breath is held during a rapid increase in altitude, the gas in the lungs expands with no pathway to escape: possible lung damage (AC Table 2-2).',150,215]};
S.push({id:'gasbody',title:'Trapped gas and evolved gas',part:'K2 · Trapped gas · DCS',fx:'pan',scene:['limb','limb',.5],el:'K2',
src:'AC 61-107B CHG 1, Tables 2-2, 2-3, 2-7, pp. 16 to 17 and 25 to 29 · AIM 8-1-2b, c, d',
html:()=>`<h2 class="t sm">Gas that <span class="c">expands</span>, and gas that <span class="a">comes out of solution</span></h2>
<div class="row"><div class="fig" style="width:360px;flex:none">${svg('0 0 300 640',`<g fill="#0f2233" stroke="#26dcf2" stroke-width="3"><circle cx="150" cy="95" r="58"/><path d="M110 150h80l40 40 10 200h-40l-10 240h-50l-10-160-10 160h-50l-10-240h-40l10-200z"/></g>
 ${Object.entries(BODY).map(([k2,b])=>`<g class="hot" data-b="${k2}"><circle cx="${b[2]+(k2==='ear'?50:0)}" cy="${b[3]}" r="20" fill="#ffb21e33" stroke="#ffb21e" stroke-width="3"/><circle cx="${b[2]+(k2==='ear'?50:0)}" cy="${b[3]}" r="6" fill="#ffb21e"><animate attributeName="r" values="5;11;5" dur="1.6s" repeatCount="indefinite"/></circle></g>`).join('')}`)}</div>
 <div class="col" style="width:560px"><div class="card" id="gcap" style="min-height:250px"><h3 class="a">Tap a hot spot</h3><p>Trapped gas: Boyle's law. AC 61-107B Table 2-2.</p></div>
 <div class="card"><h3 class="c">Scuba before flight (AIM 8-1-2d)</h3><div class="ctl" style="margin:10px 0"><button class="chip on" data-sd="0">No controlled ascent</button><button class="chip" data-sd="1">Controlled ascent</button></div><div class="ctl"><button class="chip on" data-sa="0">Fly up to 8,000 ft</button><button class="chip" data-sa="1">Above 8,000 ft</button></div><p class="read a" id="gwait" style="margin-top:12px;font-size:34px"></p></div></div>
 <div class="col grow"><div class="card" style="border-color:#ffb21e88"><h3 class="a">Decompression sickness (evolved gas)</h3><p>Nitrogen comes out of solution as bubbles in body fluids and tissues (Henry's law). Most altitude DCS happens at 25,000 ft or higher; the risk exists in unpressurized flight above 18,000 ft, and lower after scuba diving.</p></div>
 <div class="grid2">${card('Bends','Joints.')}${card('Chokes','Lungs.')}${card('Neurologic','Brain and nerves.')}${card('Skin','Itching, mottled skin.')}</div>
 <div class="warnbox"><h3>TREATMENT</h3><p>Mask on, 100% oxygen, emergency descent, land as soon as possible, medical evaluation even if symptoms go away. Hyperbaric oxygen may be needed if symptoms persist (AC). After an in-flight rapid decompression, do not fly for at least 24 hours (AC).</p></div></div></div>`,
init(el,k){$$('[data-b]',el).forEach(b=>k.on(b,'click',()=>{const x=BODY[b.dataset.b];$('#gcap',el).innerHTML=`<h3 class="a">${x[0]}</h3><p>${x[1]}</p>`;SND.click()}));
  let d=0,a=0;const up=()=>{setT($('#gwait',el),a?'Wait at least 24 h after any dive':d?'Wait at least 24 h':'Wait at least 12 h');$$('[data-sd]',el).forEach(x=>x.classList.toggle('on',+x.dataset.sd===d));$$('[data-sa]',el).forEach(x=>x.classList.toggle('on',+x.dataset.sa===a))};
  $$('[data-sd]',el).forEach(x=>k.on(x,'click',()=>{d=+x.dataset.sd;up()}));$$('[data-sa]',el).forEach(x=>k.on(x,'click',()=>{a=+x.dataset.sa;up()}));up()},
notes:`Two gas problems, matching 61.31(g)(1)(vi) and (vii): gas expansion and gas bubble formation.
Trapped gas, AC 61-107B Table 2-2: middle ear on descent; sinuses on descent and rarely ascent; teeth on ascent, rare, often after a recent filling; GI tract on ascent, with pain and possible fainting; lungs in a decompression if the breath is held. AIM 8-1-2: ear block, relieved by swallowing, yawning, tensing the throat or a Valsalva; prevented by not flying with an upper respiratory infection or nasal allergy. Sinus block occurs most often during descent.
Evolved gas: decompression sickness, nitrogen bubbles in body fluids and tissues. AC: most altitude DCS occurs at 25,000 ft or higher; the risk exists in unpressurized flight above 18,000 ft, and at lower altitudes after scuba diving. Manifestations in Table 2-7: bends, chokes, neurologic and skin. Treatment (AC p. 29): mask on and the regulator to 100 percent oxygen, emergency descent, land as soon as possible and seek medical evaluation even if symptoms disappear; keep a painful joint still; hyperbaric oxygen treatment may be needed if symptoms persist or reappear at ground level. After an in-flight rapid decompression, do not fly for at least 24 hours. Even in a pressurized aircraft, altitude DCS can occur from a sudden loss of cabin pressure.
AIM scuba rule: flights up to 8,000 ft, wait at least 12 hours after diving that didn't require a controlled ascent, 24 hours after diving that did; above 8,000 ft, at least 24 hours after any dive.`});

S.push(divider(4,'Risk &','Response','Identify the hazards of high altitude flight, manage the risk of a pressurization malfunction, operate the system, and fly the simulated decompression.','R1 R2 S1 S2',['high','strato',.6],'d4'));

/* ===================== 25 R1 ===================== */
const HZ=[
 ['Jet stream','Weather','Jet streams vary in height from around FL200 to FL450 and can reach more than 239 kt (AWH p. 9-5).','Headwinds cut groundspeed; fuel can run low (AC p. 10).','Westward flights away from the jet stream; groundspeed checks; decide on an alternate as early as possible (AC p. 10).'],
 ['Clear air turbulence','Weather','Normally above 15,000 ft; most common near the tropopause and on the poleward side of the jet stream; frequently without visual clues (AWH p. 19-6).','Encountered unexpectedly, with no cloud to warn you (AWH p. 19-6).','Forecasts and pilot reports in the weather briefing; pick the altitude from winds, pilot reports and the freezing level (AC p. 39).'],
 ['Thunderstorms, severe turbulence','Weather','AC CAUTION: "Flight through thunderstorm activity or known severe turbulence should be avoided, if possible."','High airspeed in turbulence can cause structural damage and injury; risk of upset (AC p. 38).','Avoid. If unavoidable: AFM turbulence penetration speed (or below maneuvering speed), an altitude with maneuvering margin (AC p. 38).'],
 ['Hypoxia','Physiology','TUC shortens with altitude and is cut by at least 50% in a rapid decompression; a slow decompression may go unnoticed (AC).','Judgment fails first; euphoria hides it (AC pp. 17, 20).','Oxygen checked and within reach; know the cabin altitude warning; mask, descend, land (AC Table 2-6).'],
 ['Decompression sickness','Physiology','Most altitude DCS occurs at 25,000 ft or higher; risk every unpressurized flight above 18,000 ft; lower after scuba diving (AC pp. 27, 29).','Bends, chokes, neurologic and skin manifestations (AC Table 2-7).','Scuba waiting times (AIM 8-1-2d); 100% oxygen, emergency descent, land, medical evaluation (AC p. 29).'],
 ['Turbocharger failure','Aircraft','Increased oil temperature, decreased oil pressure, a drop in manifold pressure (AC p. 37).','May not sustain altitude; loss of pressurization if it depends on the turbocharger compressor (AC p. 37).','Notify ATC of the descent; monitor pressurization levels during the descent (AC p. 37).'],
 ['Fuel and oxygen planning','Planning','Calculate oxygen requirements, airspeeds, groundspeeds, time en route and fuel burn (AC p. 39).','Running short of oxygen or fuel at altitude.','Identify alternates; plan fuel management and descents before the flight (AC p. 39).']];
S.push({id:'r1',title:'R1: the risk of flying high',part:'R1 · High altitude flight',fx:'radar',scene:['high','strato',.55],el:'R1',
src:'AWH FAA-H-8083-28B, pp. 9-5 and 19-6 · AC 61-107B CHG 1, pp. 10, 17 to 29, 37 to 39 · Risk Management Handbook FAA-H-8083-2A, pp. 8-1 to 8-2 (3P model) · AIM 8-1-2d',
html:()=>`<h2 class="t sm">Perceive · <span class="c">Process</span> · <span class="g">Perform</span></h2>
<div class="row"><div class="col" style="width:520px;gap:10px">${HZ.map((h,i)=>`<button class="btn" data-h="${i}" style="text-align:left;display:flex;justify-content:space-between;font-size:21px"><span>${h[0]}</span><span class="dim" style="font-size:16px">${h[1]}</span></button>`).join('')}</div>
 <div class="col grow"><div class="grid3" style="flex:1">${[['Perceive','the hazard','c','hp'],['Process','the risk','a','hr'],['Perform','risk management','g','hm']].map(([a,b,c,i])=>`<div class="card" style="display:flex;flex-direction:column;gap:10px;border-top:4px solid var(--${c==='c'?'cy':c==='a'?'am':'gn'})"><h3 class="${c}" style="font-size:30px">${a}</h3><div class="dim" style="font-size:18px">${b}</div><p id="${i}" style="font-size:22px"></p></div>`).join('')}</div>
 <canvas id="rcv" style="width:100%;height:140px"></canvas></div></div>`,
init(el,k){const sel=i=>{const h=HZ[i];$$('[data-h]',el).forEach(b=>b.classList.toggle('on',+b.dataset.h===i));['hp','hr','hm'].forEach((id,j)=>{const p=$('#'+id,el);p.style.opacity=0;p.textContent=h[j+2];p.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400,delay:j*180,fill:'forwards'})});SND.click()};
  $$('[data-h]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.h)));sel(0);
  const c=$('#rcv',el),g=c.getContext('2d');c.width=c.clientWidth;c.height=c.clientHeight;
  k.raf(t=>{const W=c.width,H=c.height;g.clearRect(0,0,W,H);for(let x=0;x<W;x+=6){const y=H/2+Math.sin(x/90+t/600)*H*.25*Math.sin(x/400);g.fillStyle=`hsl(${190+Math.sin(x/200+t/900)*30},90%,60%)`;g.globalAlpha=.6;g.fillRect(x,y,4,4)}g.globalAlpha=1;g.fillStyle='#9fb0c2';g.font='16px B612';g.fillText('jet stream core: winds increase toward a core of highest speed (AWH 9-5)',10,18)})},
notes:`R1 asks the applicant to explain and teach how to identify and manage the risks of high altitude flight. I use the Risk Management Handbook's 3P model: perceive the hazard, process the risk, perform risk management.
Weather: the Aviation Weather Handbook p. 9-5 says jet streams vary in height from around FL200 to FL450 and can reach speeds of more than 239 kt. AWH p. 19-6: clear air turbulence is normally above 15,000 ft, is often encountered unexpectedly and frequently without visual clues; CAT associated with a jet stream is most commonly found in the vicinity of the tropopause and most frequently on the poleward side of the jet. AC 61-107B p. 38: flight through thunderstorm activity or known severe turbulence should be avoided, if possible; if unavoidable, use the AFM turbulence penetration speed or, if unknown, fly below maneuvering speed, and choose an altitude with adequate maneuvering margins.
Physiology: hypoxia and DCS from the earlier slides.
Aircraft: AC 61-107B's turbocharger failure case (p. 37). The airplane may not sustain altitude, you must notify ATC of the descent, and if the pressurization comes from the turbocharger compressor you can lose it.
Planning, from the AC's flight training outline: pick the altitude using winds, pilot reports and the freezing level; identify alternates; calculate oxygen, airspeeds, groundspeeds, time en route and fuel burn; plan fuel management and descents.`});

/* ===================== 26 R2 MATRIX ===================== */
const LK=['Probable','Occasional','Remote','Improbable'],SV=['Catastrophic','Critical','Marginal','Negligible'];
const RZ=[['Slow decompression, unnoticed',0,0,3,0,'AC: automatic visual and aural warnings generally indicate a slow decompression; monitor cabin pressurization throughout climb and cruise; oxygen ready (AC pp. 36, 40)'],
 ['Cracked window or canopy',2,0,3,1,'Preflight: inspect fuselage, windshields, window panels and canopies for cracks or damage that could rupture under cabin pressurization (AC p. 39)'],
 ['Differential above the limit',2,1,3,2,'Know the airplane\'s maximum pressure differential (AC p. 34); monitor the differential pressure gauge (PHAK p. 7-36); the safety valve\'s pressure relief limits it (PHAK)'],
 ['Turbo failure (turbo-pressurized)',1,1,2,2,'Monitor oil temperature, oil pressure and manifold pressure; notify ATC; monitor pressurization during the descent (AC p. 37)'],
 ['Explosive decompression, loose items',2,0,3,1,'Properly secure all loose items such as baggage and oxygen cylinders (AC p. 36); occupants near openings wear seatbelts or harnesses while pressurized (PHAK p. 7-37)']];
S.push({id:'r2',title:'R2: pressurization malfunction risk',part:'R2 · Malfunction of pressurization system, if equipment is installed',fx:'scan',scene:['high','strato',.55],el:'R2',
src:'Risk Management Handbook FAA-H-8083-2A, pp. 4-1 to 4-2, Figure 4-1 · AC 61-107B CHG 1, pp. 34 to 40 · PHAK FAA-H-8083-25C, pp. 7-36 to 7-37 · dot placements are teaching examples',
html:()=>`<h2 class="t sm">Plot the hazard, then <span class="g">move it</span></h2>
<div class="row"><div class="col" style="width:520px;gap:10px">${RZ.map((r,i)=>`<button class="btn" data-z="${i}" style="text-align:left;font-size:21px">${r[0]}</button>`).join('')}
 <button class="btn" id="zmit" style="margin-top:10px;border-color:var(--gn)">Apply mitigation →</button>
 <div class="card" id="zcap" style="min-height:150px"><p>Pick a hazard. The dot shows an example initial risk.</p></div></div>
 <div class="col grow"><div class="fig" style="flex:1">${svg('0 0 900 640',`
  ${LK.map((l,r)=>SV.map((s,c)=>{const sc=[[3,3,2,1],[3,2,1,0],[2,1,1,0],[1,1,1,0]][r][c];const col=['#3a4450','#1e5a33','#8a6410','#7a1a1a'][sc];return `<rect x="${180+c*175}" y="${40+r*130}" width="170" height="125" rx="8" fill="${col}" opacity=".75"/>`}).join('')).join('')}
  ${LK.map((l,r)=>tx(170,110+r*130,l,{s:19,a:'end',c:'#cfd8e2'})).join('')}${SV.map((s,c)=>tx(265+c*175,600,s,{s:19,c:'#cfd8e2'})).join('')}
  ${tx(40,330,'LIKELIHOOD',{s:18,c:'#7d8898',x:'transform="rotate(-90 40 330)"'})}${tx(530,635,'SEVERITY',{s:18,c:'#7d8898'})}
  <g id="zdot" style="transition:transform .8s cubic-bezier(.2,.7,.2,1)"><circle r="30" fill="#fff" stroke="#000" stroke-width="3"/><circle r="30" fill="none" stroke="#fff" stroke-width="2"><animate attributeName="r" values="30;50;30" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="1.6s" repeatCount="indefinite"/></circle></g>`)}</div>
 <div style="display:flex;gap:18px;font-size:18px;color:#9fb0c2"><span><b style="color:#7a1a1a">■</b> high</span><span><b style="color:#8a6410">■</b> serious</span><span><b style="color:#1e5a33">■</b> medium</span><span><b style="color:#5b6878">■</b> low</span><span class="dim">· cells as in RMH Figure 4-1</span></div></div></div>`,
init(el,k){let Z=0;const D=$('#zdot',el),pos=(r,c)=>D.style.transform=`translate(${265+c*175}px,${102+r*130}px)`;
  const sel=i=>{Z=i;const z=RZ[i];$$('[data-z]',el).forEach(b=>b.classList.toggle('on',+b.dataset.z===i));pos(z[1],z[2]);$('#zcap',el).innerHTML=`<h3 class="r">${LK[z[1]]} · ${SV[z[2]]}</h3><p>${z[0]}</p>`;SND.click()};
  $$('[data-z]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.z)));sel(0);
  k.on($('#zmit',el),'click',()=>{const z=RZ[Z];pos(z[3],z[4]);$('#zcap',el).innerHTML=`<h3 class="g">Residual: ${LK[z[3]]} · ${SV[z[4]]}</h3><p>${z[5]}</p>`;SND.chime()})},
notes:`R2 applies if equipment is installed. The Risk Management Handbook assesses risk by likelihood (probable, occasional, remote, improbable) and severity (catastrophic, critical, marginal, negligible).
The dot placements are teaching examples, not data: the point is the process. The RMH defines the terms: probable, an event may occur several times; occasional, may occur sometime; remote, unlikely but possible; improbable, highly unlikely. Severity: catastrophic, critical, marginal, negligible. RMH p. 5-1: risk mitigation reduces the likelihood or predicted severity. The cells follow RMH Figure 4-1: high (red) and serious (yellow) imply no-go unless the risk is reduced; medium (green) implies go, still mitigating if possible (RMH p. 4-2).
A slow decompression is the AC's most dangerous case because it may go unnoticed (AC pp. 22, 36). Every mitigation on the slide is quoted from AC 61-107B or the PHAK with its page: preflight inspection of windows and canopies, the oxygen equipment check, monitoring pressurization, securing loose items, knowing the maximum differential.`});

/* ===================== 27 S1 OPERATE ===================== */
const PH=[['Preflight','Review the AFM: weight and balance, performance, emergency procedures. Inspect fuselage, windshields, window panels and canopies for cracks or damage. Check the oxygen equipment and demonstrate communication on oxygen.',0,0],
 ['Takeoff · climb','Follow the AFM power settings and airspeeds to avoid overboosting the engine. Pressurization should be adjusted with altitude; meet the oxygen requirements above 12,500 ft.',0,.35],
 ['Cruise','"Throughout the entire climb and cruise above 25,000 ft MSL, emphasis should be given to monitoring cabin pressurization." Watch the cabin altitude, differential and cabin rate gauges.',.35,.65],
 ['Descent','Plan gradual descents; follow the manufacturer\'s descent power settings. Cabin rates of descent should generally not exceed 500 or 600 ft/min.',.65,.92],
 ['Landing · shutdown','Equalize cabin and ambient pressure before landing. Shutdown: cool a turbocharged engine at least 1 minute; oxygen equipment and valves off.',.92,1]];
S.push({id:'s1',title:'S1: operate the system',part:'S1 · Operate the pressurization system, if equipment is installed',fx:'pan',scene:['cruise','dusk',.45],el:'S1',
src:'AC 61-107B CHG 1, para. 2-12 (flight training), pp. 39 to 40, and p. 10 · PHAK FAA-H-8083-25C, p. 7-36 (gauges) · aircraft-specific procedures come from the AFM · chart is illustrative',
html:()=>`<h2 class="t sm">A normal flight, <span class="c">phase by phase</span></h2>
<div class="ctl">${PH.map((p,i)=>`<button class="chip${i?'':' on'}" data-p="${i}">${i+1} · ${p[0]}</button>`).join('')}</div>
<div class="row" style="margin-top:20px"><div class="col" style="width:620px"><div class="card" id="pcap" style="min-height:260px"></div><p class="dim" style="font-size:19px">Demonstrate and explain at the same time: the ACS wording for every S element.</p></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="pcv"></canvas></div></div></div>`,
init(el,k){const c=$('#pcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();let P=0;
  const sel=i=>{P=i;$$('[data-p]',el).forEach(b=>b.classList.toggle('on',+b.dataset.p===i));$('#pcap',el).innerHTML=`<h3 class="c">${PH[i][0]}</h3><p style="font-size:24px">${PH[i][1]}</p>`;SND.click()};
  $$('[data-p]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.p)));sel(0);
  const air=x=>x<.35?24000*Math.sin(x/.35*Math.PI/2):x<.65?24000:x<.95?24000*(1-(x-.65)/.3):0;
  k.raf(t=>{g.clearRect(0,0,W,H);const x0=80,x1=W-20,y0=20,y1=H-40,X=f=>x0+f*(x1-x0),Y=a=>y1-a/26000*(y1-y0);
    const p=PH[P];g.fillStyle='#26dcf218';g.fillRect(X(p[2]),y0,Math.max(6,X(p[3])-X(p[2])),y1-y0);
    g.strokeStyle='#1c2633';g.fillStyle='#7d8898';g.font='15px B612';g.textAlign='right';for(let a=0;a<=25000;a+=5000){g.beginPath();g.moveTo(x0,Y(a));g.lineTo(x1,Y(a));g.stroke();g.fillText(a/1000+'k',x0-8,Y(a)+5)}
    g.lineWidth=5;g.strokeStyle='#fff';g.beginPath();for(let i=0;i<=300;i++){const f=i/300;i?g.lineTo(X(f),Y(air(f))):g.moveTo(X(f),Y(air(f)))}g.stroke();
    g.strokeStyle='#3dff8f';g.setLineDash([12,8]);g.beginPath();for(let i=0;i<=300;i++){const f=i/300,cb=cabinOf(air(f),8000,5.5).c;i?g.lineTo(X(f),Y(cb)):g.moveTo(X(f),Y(cb))}g.stroke();g.setLineDash([]);g.lineWidth=1;
    const f=(p[2]+(p[3]-p[2])*((t/3000)%1));g.fillStyle='#ffb21e';g.beginPath();g.arc(X(f),Y(air(f)),9,0,TAU);g.fill();
    g.font='700 18px B612';g.textAlign='left';g.fillStyle='#fff';g.fillText('Airplane',X(.4),Y(24000)-12);g.fillStyle='#3dff8f';g.fillText('Cabin (example: 8,000 ft selected, 5.5 psid max)',X(.36),Y(cabinOf(24000,8000,5.5).c)+28)})},
notes:`S1 says demonstrate and simultaneously explain how to operate the pressurization system, if installed. The procedure comes from the AFM for that airplane; the structure here comes from AC 61-107B's flight training outline in section 2-12.
Preflight: inspect fuselage, windows and canopy for cracks or damage, inspect oxygen equipment, test crew communication on oxygen, and review the AFM. Takeoff and climb: follow AFM power settings and airspeeds to avoid overboosting the engine. Climb and cruise: specific oxygen requirements should be met when climbing above 12,500 ft MSL, pressurization should be adjusted with altitude, and emphasis is on monitoring cabin pressurization. PHAK p. 7-36: the cabin differential pressure gauge should be monitored so the cabin does not exceed the maximum allowable differential; the cabin altimeter checks system performance; a third instrument shows cabin rate of climb or descent. Descent: gradual, manufacturer power settings, and from page 10, cabin rates of descent generally not over 500 or 600 ft/min. Landing: equalize cabin and ambient pressures before landing. Shutdown: let the turbocharged engine cool for at least 1 minute; check oxygen equipment and valves are off or as the manufacturer recommends.
The chart shows the cabin following its schedule: isobaric at 8,000 ft until the differential limit, then back down to the field.`});

/* ===================== 28 S2 SIMULATOR ===================== */
S.push({id:'s2',title:'S2: fly the simulated decompression',part:'S2 · Respond appropriately to simulated pressurization malfunctions, if equipment is installed',fx:'redx',scene:['high','strato',.75],el:'S2',
src:'14 CFR 61.31(g)(2)(ii), (iii) · AC 61-107B CHG 1, p. 40, Table 2-6 p. 22, Figure 2-3 p. 24 · AFH FAA-H-8083-3C, pp. 18-8 to 18-9 (Emergency Descents) · simulator values illustrative; the AFM procedure governs',
html:()=>`<h2 class="t sm" style="margin-bottom:10px">FL250. <span class="r">Cabin altitude horn.</span> Go.</h2>
<div class="row"><div class="col" style="width:560px;gap:10px">
 <div class="warnbox" style="padding:12px 18px"><p style="font-size:19px"><b>Simulated only.</b> 61.31(g)(2)(ii): emergency procedures for simulated rapid decompression <b>without actually depressurizing the aircraft</b>. AC 61-107B: "Do not actually depressurize the airplane for this or any other training." Coordinate with ATC in advance.</p></div>
 ${[['m','1 · Masks on, 100% oxygen','Table 2-6: 5 seconds or less'],['a','2 · ATC','In training: coordinate in advance; do not vacate an assigned altitude without clearance'],['p','3 · Power idle, prop high rpm','AFH: propeller acts as an aerodynamic brake'],['b','4 · Bank 30 to 45°','AFH: keeps positive load factor'],['g','5 · Gear and flaps per POH','Max drag without excess airspeed; respect VNE, VLE, VFE (VA in turbulence)'],['l','6 · Level below 10,000, land nearest suitable','Table 2-6']].map(([k2,h,p])=>`<button class="btn" data-s="${k2}" style="text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 18px"><span style="font-size:21px">${h}</span><span class="dim" style="font-size:15px;font-weight:400">${p}</span></button>`).join('')}
 <div class="ctl"><button class="btn bad" id="sgo">Start simulation</button><span class="dim" style="font-size:17px">sim time ×6</span></div></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="scv"></canvas></div></div></div>`,
init(el,k){const c=$('#scv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  let S0=null,st={},alt=25000,ca=8000,bank=0,ias=180,vs=0,tsim=0,hyp=0,hs=null,msg='Press Start. Cabin at 8,000 ft, FL250.',done=false;
  const TUCRD=90;/* AC Fig 2-3: 25,000 ft after rapid decompression 1.5–2.5 min; lower value */
  const stop=()=>{if(hs){hs();hs=null}};k.add(stop);
  const reset=()=>{stop();S0=performance.now();st={};alt=25000;ca=8000;bank=0;ias=180;vs=0;tsim=0;hyp=0;done=false;msg='';$$('[data-s]',el).forEach(b=>b.classList.remove('on'));};
  k.on($('#sgo',el),'click',()=>{reset();SND.bang();hs=SND.horn();el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')});
  const order=['m','a','p','b','g','l'];
  $$('[data-s]',el).forEach(b=>k.on(b,'click',()=>{if(!S0||done)return;const s=b.dataset.s,i=order.indexOf(s);if(s!=='m'&&!st.m){msg='Mask first. Every second without oxygen counts.';SND.alert();return}
    if(s==='l'&&alt>10000){msg='Not yet: still above 10,000 ft.';SND.alert();return}
    st[s]=tsim;b.classList.add('on');SND.click();if(s==='m'){stop();msg='Oxygen flowing. Now get down.'}if(s==='a')msg+=' ATC informed.';if(s==='l'){done=true;msg='Level below 10,000 ft. Land at the nearest suitable airport.';SND.chime()}}));
  k.raf((t,dt)=>{if(S0&&!done){const d=dt*6;tsim+=d;ca=Math.min(alt,ca+(alt-ca)*Math.min(1,d/1.2));
      const desc=st.p!=null,full=desc&&st.b!=null&&st.g!=null;const tgtVs=full?-6500:st.p!=null&&st.b!=null?-4500:desc?-2500:0;vs+=(tgtVs-vs)*Math.min(1,d*.6);alt=Math.max(9000,alt+vs/60*d);if(alt<=9000)vs=0;
      bank+=((st.b!=null?38:0)-bank)*Math.min(1,dt*2);ias+=((full?205:desc?190:180)-ias)*Math.min(1,dt);
      if(!st.m&&ca>10000)hyp+=d;if(hyp>=TUCRD){done=true;stop();msg='TUC expired before the mask: in the real airplane you would no longer be able to act.';SND.alert()}}
    g.clearRect(0,0,W,H);const CX=W*.45,CY=H*.42;
    g.save();g.beginPath();g.rect(0,0,W*.9,H*.84);g.clip();g.translate(CX,CY);g.rotate(-bank*D);const pitch=vs/1000*1.5;g.translate(0,-pitch*12);
    let gr=g.createLinearGradient(0,-900,0,0);gr.addColorStop(0,'#0a2f6e');gr.addColorStop(1,'#3d8ae6');g.fillStyle=gr;g.fillRect(-1600,-1200,3200,1200);gr=g.createLinearGradient(0,0,0,900);gr.addColorStop(0,'#7a5428');gr.addColorStop(1,'#2a1a0a');g.fillStyle=gr;g.fillRect(-1600,0,3200,1200);
    g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(-1600,0);g.lineTo(1600,0);g.stroke();for(let q=-20;q<=20;q+=5){if(!q)continue;g.beginPath();g.moveTo(-40,-q*12);g.lineTo(40,-q*12);g.stroke()}g.restore();
    g.fillStyle='#ffd400';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(CX,CY);g.lineTo(CX-110,CY+38);g.lineTo(CX-80,CY+44);g.lineTo(CX,CY+14);g.lineTo(CX+80,CY+44);g.lineTo(CX+110,CY+38);g.closePath();g.fill();g.stroke();
    const box=(x,y,w,l,v,col)=>{g.fillStyle='#000c';g.fillRect(x,y,w,64);g.strokeStyle='#2a3646';g.strokeRect(x,y,w,64);g.fillStyle='#9fb0c2';g.font='700 14px B612';g.textAlign='left';g.fillText(l,x+10,y+18);g.fillStyle=col;g.font='700 30px "B612 Mono"';g.fillText(v,x+10,y+52)};
    box(20,20,170,'IAS KT',Math.round(ias),'#fff');box(W*.9-200,20,190,'ALT FT',fA(Math.round(alt/10)*10),'#fff');box(W*.9-200,94,190,'VS FPM',(vs>0?'+':'')+Math.round(vs/100)*100,'#fff');
    box(20,94,170,'BANK',Math.round(bank)+'°',bank>29&&bank<46?'#3dff8f':'#fff');
    const cc=ca>10000?'#ff4545':'#3dff8f';box(20,H*.84-80,230,'CABIN ALT',fA(Math.round(ca/100)*100),cc);
    const tl=Math.max(0,TUCRD-hyp),tc=st.m?'#3dff8f':tl<30?'#ff4545':'#ffb21e';box(270,H*.84-80,260,'TUC LEFT (no mask)',st.m?'MASK ON':Math.floor(tl/60)+':'+String(Math.floor(tl%60)).padStart(2,'0'),tc);
    if(S0&&ca>10000&&!st.m&&!done){g.fillStyle=(t/400|0)%2?'#ff4545':'#7a1a1a';g.fillRect(W*.9-330,H*.84-80,320,64);g.fillStyle='#fff';g.font='700 26px "B612 Mono"';g.textAlign='center';g.fillText('CABIN ALTITUDE',W*.9-170,H*.84-38)}
    if(!st.m&&S0&&hyp>0){g.fillStyle=`rgba(0,0,0,${clamp(hyp/TUCRD,0,1)*.6})`;g.fillRect(0,0,W*.9,H*.84)}
    g.fillStyle='#e6edf3';g.font='700 22px B612';g.textAlign='left';g.fillText(msg,10,H-24);
    g.fillStyle='#7d8898';g.font='15px B612';g.fillText('TUC budget: 1:30 (AC Figure 2-3, 25,000 ft after rapid decompression, lower value)',10,H-2)})},
notes:`S2: respond appropriately to simulated pressurization malfunctions, if equipment is installed. 61.31(g)(2) requires flight training in emergency procedures for simulated rapid decompression without actually depressurizing the aircraft, and emergency descent procedures. AC 61-107B: training should include at least one simulated rapid decompression and emergency descent; never actually depressurize the airplane for this or any other training; simulate by donning masks, turning on oxygen, configuring for the descent and descending as soon as possible; coordinate with ATC first and don't leave an assigned altitude without a clearance.
Fly it: Start gives you the bang and the horn. Mask first: the TUC budget is 90 seconds of sim time, the lower value for 25,000 ft after a rapid decompression from AC Figure 2-3. Time runs six times fast. Then tell ATC, then the AFH emergency descent: power idle, propeller to high rpm so it acts as a brake, bank 30 to 45 degrees to keep a positive load factor, gear and flaps as the manufacturer recommends, and don't exceed VNE, VLE or VFE, or VA in turbulence. Level below 10,000 ft and land at the nearest suitable airport.
The AFM procedure for the actual airplane always comes first.`});

/* ===================== COMMERCIAL CA.VIII.B.S3 / S4 ===================== */
const CAB=[['m','Which mask is theirs','Show the passenger masks and how to put one on. "Pilot masks sometimes allow greater oxygen flow than passengers\u2019 masks, so it is important that pilots use the masks indicated for them" (AC p. 33). A passenger mask may be a simple cup-shaped mask with an elastic strap, or held to the face (PHAK 7-38).'],
 ['w','What a decompression looks like','Noise, fog, and flying debris, dust and dirt are common in rapid and explosive decompressions (AC p. 22). Part 25 airplanes have automatic passenger mask-dispensing devices that activate before exceeding 15,000 ft cabin altitude (AC p. 34).'],
 ['f','Mask on fast, check the flow','Table 2-6: don the mask "in 5 seconds or less. Check for flow. Breathe 100 percent oxygen" (AC p. 22). On a continuous-flow mask the reservoir bag fills (PHAK 7-38).'],
 ['b','Belts on while seated','Individuals near openings should wear safety harnesses or seatbelts at all times when the aircraft is pressurized and they are seated (PHAK 7-37). Secure loose items (AC p. 36).']];
const CAR=[['SRM · single pilot','SRM is "the art and science of managing all the resources (both on-board the aircraft and from outside sources) available to a single pilot" (PHAK 2-4). In an emergency "a pilot needs to prioritize tasks and manage workload," and there may be no time to contact ATC (RMH 8-3): mask first, then fly the descent, then talk.'],
 ['CRM · two-pilot crew','"When the flight involves more than one pilot, crew resource management principles should be used. Typically, this allows one pilot focus on flight path management while the second pilot monitors the flight and accomplishes other tasks" (RMH 6-4). Standard callouts are highly recommended for each phase of flight with more than one crewmember (AC p. 40). Preflight: demonstrate crew communications on oxygen, between crewmembers and with ATC (AC p. 39).']];
S.push({id:'ca',title:'Commercial: brief the oxygen, use SRM or CRM',part:'Commercial Pilot ACS FAA-S-ACS-7B · CA.VIII.B.S3 · CA.VIII.B.S4',fx:'pan',scene:['high','strato',.55],el:'CA.VIII.B.S3 CA.VIII.B.S4',
src:'FAA-S-ACS-7B, CA.VIII.B, p. 51 · AC 61-107B CHG 1, pp. 22, 33, 34, 36, 39, 40 · PHAK FAA-H-8083-25C, pp. 2-4, 7-37, 7-38 · RMH FAA-H-8083-2A, pp. 6-4, 8-3 · 14 CFR 91.519(a)(6)',
html:()=>`<h2 class="t sm">Two more Commercial skills: <span class="g">brief the masks</span>, <span class="c">share the load</span></h2>
<div class="row" style="gap:44px"><div class="col" style="width:880px;gap:12px">
 <div class="in"><span class="el" style="color:var(--gn)">CA.VIII.B.S3</span><p class="quote" style="font-size:23px;margin-top:10px">"Brief passengers on use of supplemental oxygen in the case of pressurization malfunction, if equipment is installed."</p></div>
 <div class="grid2" style="gap:12px">${CAB.map((b,i)=>`<div class="card in d${i+2}" style="padding:14px 18px"><h3 class="g" style="font-size:22px">${b[1]}</h3><p style="font-size:18px">${b[2]}</p></div>`).join('')}</div>
 <div class="card in d6" style="padding:12px 18px;border-color:#ffb21e66"><p style="font-size:18px"><b class="a">Why brief it in a pressurized airplane:</b> "Because of the ever-present possibility of decompression, the aircraft still requires supplemental oxygen" (AC p. 34). In large and turbine-powered multiengine airplanes, 91.519(a)(6) requires the passenger briefing to cover "the normal and emergency use of oxygen equipment installed on the airplane."</p></div></div>
 <div class="col grow" style="gap:12px">
 <div class="in"><span class="el" style="color:var(--gn)">CA.VIII.B.S4</span><p class="quote" style="font-size:23px;margin-top:10px;border-color:var(--gn)">"Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate."</p></div>
 <div class="ctl">${CAR.map((r,i)=>`<button class="chip${i?'':' on'}" data-r="${i}">${r[0]}</button>`).join('')}</div>
 <div class="card" id="carc" style="min-height:300px;padding:18px 22px"></div></div></div>`,
init(el,k){const sel=i=>{$$('[data-r]',el).forEach(b=>b.classList.toggle('on',+b.dataset.r===i));const c=$('#carc',el);c.innerHTML=`<h3 class="${i?'c':'g'}">${CAR[i][0]}</h3><p style="font-size:20px">${CAR[i][1]}</p>`;c.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400});SND.click()};
  $$('[data-r]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.r)));sel(0)},
notes:`These two skill elements are in the Commercial Pilot ACS (FAA-S-ACS-7B, Task CA.VIII.B, Pressurization, p. 51) but not in the CFI Task O, so a Commercial applicant has to show them too. Exact ACS wording: S3 "Brief passengers on use of supplemental oxygen in the case of pressurization malfunction, if equipment is installed." S4 "Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate."
S3, the passenger oxygen briefing. AC 61-107B CHG 1 p. 34: because of the ever-present possibility of decompression, a pressurized aircraft still requires supplemental oxygen; airplanes meeting part 25 have automatic passenger oxygen mask-dispensing devices that activate before exceeding 15,000 ft cabin altitude. AC p. 33: pilot masks sometimes allow greater oxygen flow than passengers' masks, so pilots use the masks indicated for them. PHAK 7-38: a passenger mask may be a simple, cup-shaped rubber molding with an elastic head strap, or the passenger may hold it to the face; continuous-flow passenger masks typically have a reservoir bag. AC p. 22: noise, fog and flying debris are common in rapid and explosive decompressions, so tell passengers what they would see and hear. Table 2-6 (AC p. 22): don the mask in 5 seconds or less, check for flow, breathe 100 percent oxygen. PHAK 7-37: individuals near openings should wear safety harnesses or seatbelts at all times when the aircraft is pressurized and they are seated. AC p. 36: properly secure loose items.
Regulation: 14 CFR 91.519(a)(6) requires the PIC to ensure passengers are orally briefed on the normal and emergency use of oxygen equipment installed on the airplane. 91.519 is in part 91 subpart F, which applies to large airplanes, turbojet-powered multiengine airplanes and fractional ownership aircraft (91.501(a)). In other airplanes the briefing is still the skill the ACS tests.
S4, SRM or CRM as appropriate. Single pilot: PHAK p. 2-4 defines SRM as the art and science of managing all the resources, on board and from outside sources, available to a single pilot. RMH p. 8-3: in an emergency a pilot needs to prioritize tasks and manage workload, and there may be no time to contact ATC. That is the order on the S2 slide: mask, then the descent, then ATC. Crew: RMH p. 6-4, with more than one pilot, use CRM principles: one pilot on flight path management, the other monitoring and doing other tasks, and both communicating reasoning, intentions and actions. AC 61-107B p. 40: standard callout procedures are highly recommended for each phase of flight where the crew is more than one crewmember; p. 39: demonstrate crew communications using the oxygen equipment, between crewmembers and with ATC.
For the CFI applicant (Task O) this slide is extra material for teaching Commercial students; it is not a Task O element.`});

/* ===================== 29 OUR AIRPLANE ===================== */
S.push({id:'p100i',title:'Teaching Task O in a Pilot 100i',part:'Applying it · Paragon Flight School',fx:'pan',scene:['cruise','dusk',.4],el:'K1 K2 R1',
src:'FAA-S-ACS-25, AI.II.O, pp. 20 to 21 · POH VB-2960, Section 1 · 14 CFR 61.31(g) · 14 CFR 91.211(a) · AC 61-107B CHG 1, p. 38',
html:()=>`<h2 class="t sm">No pressurization? <span class="c">Still your task.</span></h2>
<div class="ctl"><button class="chip on" data-q="0">Piper Pilot 100i (unpressurized)</button><button class="chip" data-q="1">Pressurized airplane</button></div>
<div class="row" style="margin-top:20px"><div class="col" style="width:760px"><div class="grid3" id="qg">${ELS.map(([c,t])=>`<div class="card" data-c="${c}" style="padding:14px 18px;transition:all .4s"><span class="el">${c}</span><p style="margin-top:10px;font-size:19px">${t}</p></div>`).join('')}</div></div>
 <div class="col grow"><div class="card" id="qcap" style="min-height:200px"></div>
 <div class="card"><h3 class="a">Our airplane: 91.211(a)</h3><p style="font-size:20px">Oxygen rules start above 12,500 ft. That's Task N's territory.</p></div></div></div>`,
init(el,k){const sel=q=>{$$('[data-q]',el).forEach(b=>b.classList.toggle('on',+b.dataset.q===q));$$('[data-c]',el).forEach(x=>{const cond=['R2','S1','S2'].includes(x.dataset.c);x.style.opacity=q===0&&cond?.3:1;x.style.borderColor=q===0&&cond?'#5b6878':'#26dcf288'});
    $('#qcap',el).innerHTML=q===0?`<h3 class="c">Pilot 100i: no pressurization system</h3><p style="font-size:21px">The POH lists a fuel-injected IO-360-B4A and describes no pressurization system. The ACS words R2, S1 and S2 "if equipment is installed." K1, K2 and R1 carry no such words. Teach the subject on the ground with AC 61-107B and the AFM of a pressurized airplane.</p>`:`<h3 class="g">Pressurized airplane: everything applies</h3><p style="font-size:21px">All nine elements. If the service ceiling or maximum operating altitude, whichever is lower, is above 25,000 ft MSL, 61.31(g) ground and flight training and endorsements are required before acting as PIC.</p>`;SND.click()};
  $$('[data-q]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.q)));sel(0)},
notes:`Our Pilot 100i: the POH (Section 1) lists a Lycoming IO-360-B4A, four cylinder, direct drive, with fuel injection, and the POH describes no pressurization system. The ACS puts "if equipment is installed" on R2, S1 and S2; K1, K2 and R1 have no such qualifier, and as a CFI you still teach the whole subject.
For a student who will act as PIC of a pressurized aircraft (service ceiling or maximum operating altitude, whichever is lower, above 25,000 ft MSL), 61.31(g) requires logged ground training, flight training in a pressurized aircraft or a full flight simulator or flight training device representative of one, and endorsements from an authorized instructor. AC 61-107B p. 38 says flight training to comply with 61.31(g) may be conducted in a simulator that meets 14 CFR 121.407 or a high-altitude airplane. The endorsement wording is AC 61-65K A.74.
For our own flying, the boundary is 91.211(a): above 12,500 up to 14,000 ft cabin pressure altitude, the required crew uses oxygen for the part of the flight over 30 minutes; above 14,000 ft at all times; above 15,000 ft each occupant must be provided oxygen. That's Task N, supplemental oxygen.`});

DECK.start();
}
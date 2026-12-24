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

/* ===================== TASK N HELPERS ===================== */
const ISA={p:h=>14.696*Math.pow(Math.max(.02,1-6.8756e-6*h),5.2559),h:p=>(1-Math.pow(p/14.696,1/5.2559))/6.8756e-6,t:h=>h<36089?15-1.98*h/1000:-56.5};
const fA=h=>Math.round(h).toLocaleString('en-US');
const fr=(n,d=1)=>(+n).toFixed(d);
const FIG=(src,alt,cap,w,h)=>`<figure class="in d2" style="margin:0;display:flex;flex-direction:column;gap:8px;width:${w}px;flex:none"><img src="img/${src}" alt="${alt}" style="width:100%;${h?`height:${h}px;object-fit:contain;`:''}border-radius:10px;border:1px solid #2a3646;background:#fff"><figcaption style="font-size:16px;line-height:1.35;color:#9fb0c2">${cap}</figcaption></figure>`;
const card=(h,p,cls='')=>`<div class="card ${cls}"><h3>${h}</h3><p>${p}</p></div>`;
/* 14 CFR 91.211(a) status at a cabin pressure altitude and time spent there */
function rule211(h,min){if(h>15000)return{k:3,t:'EVERY OCCUPANT provided oxygen · crew uses it the entire time',c:'rd'};
  if(h>14000)return{k:2,t:'Required crew uses oxygen the ENTIRE time',c:'am'};
  if(h>12500)return min>30?{k:1,t:'Crew uses oxygen for the part over 30 minutes',c:'am'}:{k:1,t:`Crew: ${Math.max(0,30-min)} min left before oxygen is required`,c:'cy'};
  return{k:0,t:'No 91.211 requirement (FAA still recommends O₂ above 10,000 day / 5,000 night)',c:'gn'}}

/* ===================== 1 TITLE ===================== */
S.push({id:'title',title:'High Altitude Operations: Supplemental Oxygen',part:'CFI · Area II · Task N',fx:'warp',scene:['limb','limb',.35],full:true,
html:()=>`<canvas id="tcv" style="position:absolute;inset:0;width:100%;height:100%"></canvas>
<div style="position:absolute;left:96px;bottom:112px;width:980px;padding:40px 46px 36px;background:linear-gradient(90deg,#04060af2,#04060ad0 70%,#04060a00);border-left:4px solid var(--gn)">
 <div class="in" style="display:flex;gap:12px;align-items:center"><span class="el" style="color:var(--gn);border-color:#3dff8f88">II.N</span><span style="font-size:22px;color:#a9b6c4">Flight Instructor · FAA-S-ACS-25 · Technical Subject Areas</span></div>
 <h1 class="in d1" style="font-family:'Chakra Petch',sans-serif;font-size:108px;line-height:.92;letter-spacing:-.02em;margin:24px 0 22px;font-weight:700">High Altitude<br>Operations<br><span class="g">Supplemental O₂</span></h1>
 <p class="in d2" style="font-size:27px;color:#cfd8e2;margin:0;max-width:860px;line-height:1.4">The air is still 21% oxygen up there. There's just not enough of it pushing into your lungs.</p></div>
<div class="in d4" style="position:absolute;right:110px;top:140px;width:560px;display:flex;flex-direction:column;gap:14px">
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${[['CABIN ALT','tA','c'],['O₂ PUSH','tP','g']].map(([l,i,c])=>`<div style="background:#000c;border:1px solid #2a3340;border-radius:10px;padding:12px 18px"><div style="font-size:15px;color:#7d8898;letter-spacing:.12em">${l}</div><div id="${i}" class="read ${c}" style="font-size:44px">--</div></div>`).join('')}</div>
 <div style="background:#000c;border:1px solid #2a3340;border-radius:10px;padding:12px 18px"><div style="font-size:15px;color:#7d8898;letter-spacing:.12em">14 CFR 91.211(a)</div><div id="tR" style="font-size:23px;font-weight:700;margin-top:6px;min-height:60px">--</div></div></div>
<div class="src" style="left:auto;right:110px;text-align:right">Press <b class="c">→</b> to begin · <b class="c">N</b> speaker notes · <b class="c">O</b> all slides · <b class="c">M</b> sound</div>`,
init(el,k){const c=$('#tcv',el),g=c.getContext('2d');c.width=1920;c.height=1080;const CX=1390,CY=700;
  const mol=[...Array(420)].map(()=>({a:Math.random()*TAU,r:60+Math.random()*330,s:.2+Math.random()*.8,o:Math.random()<.21,z:Math.random()}));
  const T0=performance.now();
  k.raf(t=>{const s=((t-T0)/1000)%26,h=Math.min(1,Math.max(0,s-1)/16)*18000,q=ISA.p(h)/14.696,br=.5+.5*Math.sin(t/900);
    setT($('#tA',el),fA(Math.round(h/100)*100));setT($('#tP',el),Math.round(q*100)+'%');const r=rule211(h,h>12500?Math.min(60,(s-12)*8):0);const R=$('#tR',el);setT(R,r.t);R.style.color=r.c==='rd'?'var(--rd)':r.c==='am'?'var(--am)':r.c==='cy'?'var(--cy)':'var(--gn)';
    g.clearRect(0,0,1920,1080);
    const halo=g.createRadialGradient(CX,CY,20,CX,CY,420);halo.addColorStop(0,`rgba(61,255,143,${.10+.08*br})`);halo.addColorStop(1,'rgba(61,255,143,0)');g.fillStyle=halo;g.fillRect(CX-440,CY-440,880,880);
    mol.forEach(m=>{if(m.z>q)return;m.a+=.002*m.s;const rr=m.r*(1-.25*br*(m.r<200?1:.3));const x=CX+Math.cos(m.a)*rr,y=CY+Math.sin(m.a)*rr*.8;g.fillStyle=m.o?'#3dff8f':'#5d7fa8';g.globalAlpha=m.o?.95:.5;g.beginPath();g.arc(x,y,m.o?5:3,0,TAU);g.fill();
      if(m.o){g.fillStyle='#3dff8f';g.beginPath();g.arc(x+7,y,5,0,TAU);g.fill()}});g.globalAlpha=1;
    g.strokeStyle='#3dff8f';g.lineWidth=3;g.shadowColor='#3dff8f';g.shadowBlur=20;g.beginPath();g.arc(CX,CY,110+30*br,0,TAU);g.stroke();g.shadowBlur=0;
    g.fillStyle='#3dff8f';g.font='700 64px "B612 Mono"';g.textAlign='center';g.fillText('O₂',CX,CY+22);g.font='700 18px B612';g.fillStyle='#9fb0c2';g.fillText(br>.5?'INHALE':'EXHALE',CX,CY+62)})},
notes:`Open with the ring: every green pair is an oxygen molecule, every blue dot is something else. Watch the altitude climb: the share of oxygen never changes, but the number of molecules in each breath falls. The 91.211(a) box changes as we cross 12,500, 14,000 and 15,000 ft.
This is Task N in the CFI ACS (FAA-S-ACS-25): supplemental oxygen. Three knowledge areas: the regulations, the physiology, and the equipment. Four risk areas: high altitude flight, use of oxygen, compressed gas containers, and combustion hazards. Three skills: brief it, operate it, and figure out how much you need.
Sources are FAA only: 14 CFR 91.211, AIM 8-1-2, AC 61-107B CHG 1 (Aircraft Operations at Altitudes Above 25,000 Feet Mean Sea Level or Mach Numbers Greater Than .75, the AC the ACS lists for this task), the PHAK (FAA-H-8083-25C) chapters 7 and 17, the AMT Airframe Handbook (FAA-H-8083-31B) chapter 16, the AFH, the AWH and the Risk Management Handbook.`});

/* ===================== 2 TASK STANDARD ===================== */
const ELS=[['K1','Regulatory requirements for supplemental oxygen use by flight crew and passengers.','reg'],
 ['K2a','Physiological factors, including: a. Impairment','imp'],['K2b','Physiological factors, including: b. Symptoms of hypoxia','htest'],['K2c','Physiological factors, including: c. Time of useful consciousness (TUC)','tuc'],
 ['K3a','Operational factors, including: a. Characteristics, limitations, and applicability of continuous flow, demand, and pressure-demand oxygen systems','sys'],
 ['K3b','Operational factors, including: b. Differences between and identification of \u201caviator\u2019s breathing oxygen\u201d and other types of oxygen','abo'],
 ['K3c','Operational factors, including: c. Precautions when using supplemental oxygen systems','price'],
 ['R1','High altitude flight.','r1'],['R2','Use of supplemental oxygen.','r1'],['R3','Management of compressed gas containers.','r3'],['R4','Combustion hazards in an oxygen-rich environment.','r4'],
 ['S1','Provide an adequate briefing on use of supplemental oxygen equipment.','s1'],['S2','Operate or simulate operation of the installed or portable oxygen equipment in the aircraft, if installed or available.','s2'],['S3','Determine the quantity of supplemental oxygen required in a scenario given by the evaluator.','s3']];
S.push({id:'std',title:'Task N: the standard',part:'AI.II.N · FAA-S-ACS-25',fx:'scan',scene:['high','strato',.35],
src:'FAA-S-ACS-25, Area II Task N (AI.II.N), pp. 19 to 20 · FAA-S-ACS-7B CA.VIII.A.S4, p. 50 · ACS references: 14 CFR part 91; AC 61-107; AIM; FAA-H-8083-2, -3, -9, -25; POH/AFM',
html:()=>`<h2 class="t sm">Fourteen elements, <span class="g">one bottle</span></h2>
<div class="row" style="gap:40px"><div class="col" style="width:520px">
 <p class="quote in" style="font-size:24px">"To determine the applicant exhibits satisfactory knowledge, risk management, and skills associated with flight at higher altitudes where supplemental oxygen is required or recommended, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction."<small>Objective · AI.II.N</small></p>
 <div class="card in d3" style="padding:16px 20px"><h3 class="g" style="font-size:23px">Three verbs in the ACS</h3><p style="font-size:19px">Knowledge: "describing and explaining." Risk management: "explains and teaches how to identify and manage risk." Skills: "demonstrates and simultaneously explains how to."</p></div></div>
 <div class="col grow" style="gap:10px"><div class="lbl in"><span>Exact ACS wording · tap an element to jump to it</span><span>last card: Commercial Pilot ACS</span></div>
 <div class="grid3" style="gap:10px">${ELS.map(([c,t,id],i)=>`<button class="card in d${Math.min(8,i+1)}" data-go="${id}" style="text-align:left;cursor:pointer;padding:10px 14px;border-color:${c[0]==='K'?'#26dcf255':c[0]==='R'?'#ffb21e55':'#3dff8f55'}"><span class="el" style="font-size:16px;color:${c[0]==='K'?'var(--cy)':c[0]==='R'?'var(--am)':'var(--gn)'}">AI.II.N.${c}</span><p style="margin-top:6px;font-size:16px;line-height:1.3;color:#e6edf3">${t}</p></button>`).join('')}<button class="card in d8" data-go="ca" style="text-align:left;cursor:pointer;padding:10px 14px;border-color:#3dff8f55;border-style:dashed"><span class="el" style="font-size:16px;color:var(--gn)">CA.VIII.A.S4</span><p style="margin-top:6px;font-size:16px;line-height:1.3;color:#e6edf3">Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate.</p></button></div></div></div>`,
init(el,k){$$('[data-go]',el).forEach(b=>k.on(b,'click',()=>goto(b.dataset.go)))},
notes:`Task N, Area II, FAA-S-ACS-25. The cards show the exact ACS wording of every element. Knowledge: K1 regulatory requirements for supplemental oxygen use by flight crew and passengers. K2 physiological factors: a. impairment, b. symptoms of hypoxia, c. time of useful consciousness (TUC). K3 operational factors: a. characteristics, limitations, and applicability of continuous flow, demand, and pressure-demand oxygen systems; b. differences between and identification of aviator's breathing oxygen and other types of oxygen; c. precautions when using supplemental oxygen systems.
Risk management: R1 high altitude flight, R2 use of supplemental oxygen, R3 management of compressed gas containers, R4 combustion hazards in an oxygen-rich environment.
Skills: S1 provide an adequate briefing on use of supplemental oxygen equipment; S2 operate or simulate operation of the installed or portable oxygen equipment in the aircraft, if installed or available; S3 determine the quantity of supplemental oxygen required in a scenario given by the evaluator.
Area II note in the ACS: the evaluator must select Tasks C, K, and at least one other Task from this Area, so Task N can be the one picked.
The dashed last card is from the Commercial Pilot ACS (FAA-S-ACS-7B), Task CA.VIII.A, Supplemental Oxygen: S4 "Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate." It is not a CFI Task N element; it is taught on the Commercial slide after S3.`});

/* ===================== 3 WHY ===================== */
S.push({id:'why',title:'21%, just less of it',part:'Why supplemental oxygen · AI.II.N objective',fx:'climb',scene:['high','strato',.4],el:'K1 K2',
src:'AIM 8-1-2a(1), (6) · PHAK FAA-H-8083-25C pp. 4-3, 7-37 · 14 CFR 91.211(a) · percent readout calculated from the standard atmosphere',
html:()=>`<h2 class="t sm">Same air, <span class="g">less push</span></h2>
<div class="row"><div class="col" style="width:640px">${pts(['<b>Oxygen stays about 21% of the air</b> at every altitude. Altitude hypoxia comes only from reduced barometric pressure (AIM 8-1-2).','The weight of the atmosphere at 18,000 ft is <b>one-half</b> what it is at sea level (PHAK 4-3).','The regulations set the <b>floor</b>: 12,500, 14,000, 15,000 ft cabin altitude (91.211).','The FAA <b>recommends</b> more: oxygen above <b class="c">10,000 ft by day</b> and <b class="m">5,000 ft at night</b> (AIM 8-1-2a(6), PHAK 7-37).'],'sm')}</div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="wcv"></canvas></div>${slider('wh','Cabin altitude','0','25000','250','0',' ft')}
 <div class="ctl"><button class="chip on" id="wd">Day</button><button class="chip" id="wn">Night</button><span id="wst" class="ann gn" style="margin-left:auto;font-size:18px"></span></div></div></div>`,
init(el,k){const c=$('#wcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();let night=false,h=0,hs=0;
  const sl=$('#wh',el),up=()=>{h=+sl.value;setT($('#whv',el),fA(h)+' ft');const s=$('#wst',el),r=rule211(h,45);const rec=h>(night?5000:10000);
    s.textContent=r.k?'91.211 REQUIRES O₂ (crew' +(r.k===3?' + everyone)':')'):rec?'FAA RECOMMENDS O₂':'NO O₂ NEEDED';s.className='ann '+(r.k?'rd':rec?'am':'gn')};
  k.on(sl,'input',up);k.on($('#wd',el),'click',()=>{night=false;$('#wd',el).classList.add('on');$('#wn',el).classList.remove('on');up()});k.on($('#wn',el),'click',()=>{night=true;$('#wn',el).classList.add('on');$('#wd',el).classList.remove('on');up()});up();
  const M=[...Array(500)].map(()=>({x:Math.random(),y:Math.random(),r:Math.random(),o:Math.random()<.21}));
  k.raf(t=>{hs+=(h-hs)*.08;const q=ISA.p(hs)/14.696;g.clearRect(0,0,W,H);
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,night?'#01030a':'#0b2a5a');sky.addColorStop(1,night?'#0b1426':'#3d7fd0');g.fillStyle=sky;g.globalAlpha=.35;g.fillRect(0,0,W,H);g.globalAlpha=1;
    const bx=W*.06,by=30,bw=W*.5,bh=H-60;g.strokeStyle='#3dff8f';g.lineWidth=3;g.strokeRect(bx,by,bw,bh);g.font='700 18px B612';g.fillStyle='#9fb0c2';g.fillText('one breath',bx,by-8);
    let o=0,n=0;M.forEach(m=>{if(m.r>q)return;n++;if(m.o)o++;m.x=clamp(m.x+(Math.random()-.5)*.005,0,1);m.y=clamp(m.y+(Math.random()-.5)*.005,0,1);g.fillStyle=m.o?'#3dff8f':'#5d7fa8';g.fillRect(bx+m.x*(bw-6),by+m.y*(bh-6),m.o?6:4,m.o?6:4)});
    const lx=W*.62;g.fillStyle='#3dff8f';g.font='700 46px "B612 Mono"';g.fillText(o+' O₂',lx,by+60);g.fillStyle='#8fb0d8';g.font='700 26px "B612 Mono"';g.fillText('≈21% of molecules',lx,by+100);
    g.fillStyle='#fff';g.fillText(Math.round(q*100)+'% of sea-level push',lx,by+140);
    const thr=[[5000,'5,000 night','#ff4fd8',0],[10000,'10,000 day','#26dcf2',0],[12500,'12,500','#ffb21e',10],[14000,'14,000','#ffb21e',6],[15000,'15,000','#ff4545',-6]];const sx=lx,sy=by+180,sh=bh-200;
    g.fillStyle='#1b2633';g.fillRect(sx,sy,14,sh);thr.forEach(([a,l,cl,dy])=>{const y=sy+sh-a/25000*sh;g.fillStyle=cl;g.fillRect(sx-6,y-1,26,3);g.font='700 16px B612';g.fillText(l,sx+30,y+5+dy)});
    const y=sy+sh-hs/25000*sh;g.fillStyle='#fff';g.beginPath();g.moveTo(sx-10,y);g.lineTo(sx-28,y-10);g.lineTo(sx-28,y+10);g.fill()})},
notes:`AIM 8-1-2: hypoxia from altitude results only from the reduced barometric pressure, because oxygen remains about 21 percent of the air. The box is one breath; the proportion of green stays the same while the number of molecules falls. PHAK page 4-3: the weight of the atmosphere at 18,000 ft is one-half what it is at sea level. The percent readout on the slide is calculated from the standard atmosphere.
Then the two sets of numbers. The rules: 91.211(a), 12,500, 14,000 and 15,000 ft cabin pressure altitude. The recommendation: the FAA encourages supplemental oxygen above 10,000 ft by day and above 5,000 ft at night (AIM 8-1-2a(6), PHAK page 7-37, which adds that some people may experience disorientation above 10,000 ft by day, and at night, especially when fatigued, as low as 5,000 ft). Toggle day and night and drag the altitude: the status shows whether it's required, recommended, or neither.
Teaching point: the regulation is the minimum. The recommendation is what you teach your students to fly by.`});

S.push(divider(1,'The','Rules','14 CFR 91.211: who has to breathe it, when, and how much has to be on board. Unpressurized first, then pressurized cabins.','K1',['high','strato',.45],'d1'));

/* ===================== 5 91.211(a) INTERACTIVE CABIN ===================== */
S.push({id:'reg',title:'91.211(a): crew, then everyone',part:'AI.II.N.K1 · Regulatory requirements for supplemental oxygen use by flight crew and passengers.',fx:'scan',scene:['high','strato',.5],el:'K1',
src:'14 CFR 91.211(a)(1) to (3) · AIM 8-1-2a(6) · PHAK FAA-H-8083-25C p. 7-37',
html:()=>`<h2 class="t sm">Three thresholds. <span class="a">Time</span>, then <span class="r">everyone</span>.</h2>
<div class="row"><div class="col" style="width:560px">
 ${slider('rh','Cabin pressure altitude','9000','17000','100','13000',' ft')}${slider('rm','Time at that altitude','0','90','1','20',' min')}
 <div class="card" id="rcap" style="min-height:120px"></div>
 <table class="tb"><tr><th>Cabin pressure altitude</th><th>Who</th><th>When</th></tr>
 <tr data-k="1"><td>Above 12,500 to 14,000</td><td>Required crew</td><td>The part over 30 min</td></tr>
 <tr data-k="2"><td>Above 14,000</td><td>Required crew</td><td>The entire time</td></tr>
 <tr data-k="3"><td>Above 15,000</td><td>Each occupant</td><td>Must be <b>provided</b> O₂</td></tr></table></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="rcv"></canvas></div></div></div>`,
init(el,k){const c=$('#rcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  const Hs=$('#rh',el),Ms=$('#rm',el);let st=null;const seats=[[.24,.42,'PIC',1],[.24,.7,'',0],[.48,.42,'',0],[.48,.7,'',0],[.72,.42,'',0],[.72,.7,'',0]];const mk=seats.map(()=>0);
  const up=()=>{const h=+Hs.value,m=+Ms.value;setT($('#rhv',el),fA(h)+' ft');setT($('#rmv',el),m+' min');const r=rule211(h,m);
    if(!st||st.k!==r.k||st.t!==r.t){$('#rcap',el).innerHTML=`<h3 class="${r.c==='rd'?'r':r.c==='am'?'a':r.c==='cy'?'c':'g'}">${r.t}</h3><p>${r.k===3?'(a)(3): each occupant must be provided with supplemental oxygen. Passengers don\'t have to use it; it has to be there.':r.k===2?'(a)(2): the required minimum flight crew uses oxygen during the entire flight time at those altitudes.':r.k===1?'(a)(1): oxygen for that part of the flight at those altitudes that is of more than 30 minutes duration.':'Legal, but the FAA recommends oxygen above 10,000 ft by day and 5,000 ft at night.'}</p>`;if(st&&r.k>st.k)SND.pop()}st=r;
    $$('tr[data-k]',el).forEach(tr=>tr.classList.toggle('hl',+tr.dataset.k===r.k))};
  [Hs,Ms].forEach(i=>k.on(i,'input',up));up();
  k.raf((t,dt)=>{const r=st;g.clearRect(0,0,W,H);const cx=W*.5,cy=H*.55;
    g.fillStyle='#0f2233';g.strokeStyle='#26dcf2';g.lineWidth=4;g.beginPath();g.roundRect?g.roundRect(W*.08,H*.2,W*.84,H*.65,H*.3):g.rect(W*.08,H*.2,W*.84,H*.65);g.fill();g.stroke();
    g.fillStyle='#9fb0c2';g.font='700 18px B612';g.textAlign='center';g.fillText('Piper-size cabin · top view',cx,H*.16);
    seats.forEach(([sx,sy,l,crew],i)=>{const x=W*sx,y=H*sy;const need=r.k===3||(crew&&(r.k===2||(r.k===1&&+Ms.value>30)));mk[i]+=((need?1:0)-mk[i])*Math.min(1,dt*4);
      g.fillStyle='#1b2a3c';g.beginPath();g.roundRect?g.roundRect(x-48,y-40,96,80,14):g.rect(x-48,y-40,96,80);g.fill();
      g.fillStyle=crew?'#ffd27a':'#cfd8e2';g.beginPath();g.arc(x,y-4,22,0,TAU);g.fill();if(l){g.fillStyle='#000';g.font='700 13px B612';g.fillText(l,x,y+1)}
      if(mk[i]>.02){const a=mk[i];g.globalAlpha=a;g.strokeStyle='#3dff8f';g.lineWidth=3;g.beginPath();g.moveTo(x,y-90+60*a);g.lineTo(x,y-14);g.stroke();g.fillStyle='#3dff8f';g.beginPath();g.ellipse(x,y+2,14,10,0,0,TAU);g.fill();
        for(let j=0;j<3;j++){const p=((t/700+j/3)%1);g.fillStyle='#3dff8f';g.beginPath();g.arc(x,y-90+60*a+p*(70-60*a),3,0,TAU);g.fill()}g.globalAlpha=1}});
    g.textAlign='left';g.font='700 16px B612';g.fillStyle='#ffd27a';g.fillText('● required crew',W*.1,H*.93);g.fillStyle='#cfd8e2';g.fillText('● passengers',W*.3,H*.93);g.fillStyle='#3dff8f';g.fillText('● oxygen',W*.48,H*.93)})},
notes:`14 CFR 91.211(a) for U.S.-registered civil aircraft, by cabin pressure altitude.
(a)(1) Above 12,500 ft up to and including 14,000 ft MSL: the required minimum flight crew must be provided with and use supplemental oxygen for that part of the flight at those altitudes that is of more than 30 minutes duration.
(a)(2) Above 14,000 ft MSL: the required minimum flight crew must be provided with and use oxygen during the entire flight time at those altitudes.
(a)(3) Above 15,000 ft MSL: each occupant must be provided with supplemental oxygen. Provided, not required to use.
Drag the two sliders. At 13,000 ft the pilot's mask comes down only after 30 minutes. At 14,100 it's immediate for the crew. At 15,100 every seat gets one. Note "cabin pressure altitude": in an unpressurized airplane like ours, that's simply the altitude you're flying.`});

/* ===================== 6 91.211(b) PRESSURIZED ===================== */
S.push({id:'regb',title:'91.211(b): pressurized cabins',part:'AI.II.N.K1 · 14 CFR 91.211(b), pressurized cabin aircraft',fx:'climb',scene:['limb','limb',.5],el:'K1',
src:'14 CFR 91.211(b)(1)(i), (ii) and (b)(2)',
html:()=>`<h2 class="t sm">Pressurized? <span class="c">Still carry it.</span></h2>
<div class="row"><div class="col" style="width:700px">${slider('bfl','Flight level','18000','45000','1000','37000','')}<div class="col" id="brules" style="gap:12px"></div></div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="bcv"></canvas></div></div></div>`,
init(el,k){const R=[[25000,'(b)(1)(i)','Above FL250','At least a 10-minute supply of supplemental oxygen for each occupant, in addition to (a), for a descent after loss of cabin pressurization.'],
  [35000,'(b)(1)(ii)','Above FL350','One pilot at the controls wears and uses a sealed mask that supplies oxygen at all times, or automatically when cabin pressure altitude exceeds 14,000 ft.'],
  [-1,'(b)(1)(ii)','At or below FL410','Exception: two pilots at the controls, each with a quick-donning mask that can be placed on the face with one hand from the ready position within 5 seconds.'],
  [35000,'(b)(2)','Above FL350, a pilot leaves','The remaining pilot at the controls puts on and uses an oxygen mask until the other pilot returns.']];
  const sl=$('#bfl',el);let f=37000;const up=()=>{f=+sl.value;setT($('#bflv',el),'FL'+String(f/100).padStart(3,'0'));
    $('#brules',el).innerHTML=R.map(([a,c,h,p],i)=>{const on=a<0?(f>35000&&f<=41000):f>a;return `<div class="card" style="padding:14px 18px;opacity:${on?1:.28};border-color:${on?'#26dcf2':''};transition:all .3s"><h3 style="font-size:22px"><span class="el" style="margin-right:10px">${c}</span>${h}</h3><p style="font-size:19px">${p}</p></div>`}).join('')};k.on(sl,'input',up);up();
  const c=$('#bcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();let fs=f;
  k.raf(t=>{fs+=(f-fs)*.08;g.clearRect(0,0,W,H);const x0=90,y0=20,y1=H-20,Y=a=>y1-(a-15000)/(46000-15000)*(y1-y0);
    [[25000,'FL250','#26dcf2'],[35000,'FL350','#ffb21e'],[41000,'FL410','#ff4545']].forEach(([a,l,cl])=>{g.strokeStyle=cl;g.setLineDash([10,8]);g.lineWidth=2;g.beginPath();g.moveTo(x0,Y(a));g.lineTo(W-20,Y(a));g.stroke();g.setLineDash([]);g.fillStyle=cl;g.font='700 20px "B612 Mono"';g.textAlign='right';g.fillText(l,x0-10,Y(a)+7)});
    const y=Y(fs),x=W*.55+Math.sin(t/1200)*40;g.save();g.translate(x,y);g.fillStyle='#fff';g.beginPath();g.moveTo(-70,0);g.lineTo(60,-6);g.lineTo(78,0);g.lineTo(60,6);g.closePath();g.fill();g.beginPath();g.moveTo(-10,0);g.lineTo(-40,-40);g.lineTo(-25,-40);g.lineTo(20,0);g.lineTo(-25,40);g.lineTo(-40,40);g.closePath();g.fill();g.restore();
    const n=fs>35000?(fs<=41000?1:2):fs>25000?0:-1;g.font='700 22px B612';g.textAlign='left';g.fillStyle=n<0?'#7d8898':'#3dff8f';
    g.fillText(n<0?'no (b) requirement':n===0?'10-min supply on board':n===1?'mask on, or two quick-dons':'one pilot wears the mask',x+90,y+8)})},
notes:`91.211(b) adds rules for pressurized cabins. Above FL250: at least a 10-minute supply of supplemental oxygen for each occupant, in addition to what (a) requires, for a descent after a loss of pressurization.
Above FL350: one pilot at the controls must wear and use a sealed oxygen mask that supplies oxygen at all times or automatically when cabin pressure altitude exceeds 14,000 ft. The exception: at or below FL410, if there are two pilots at the controls and each has a quick-donning mask that can be placed on the face with one hand from the ready position within 5 seconds, neither needs to wear it.
And above FL350, if one pilot leaves the controls, the remaining pilot puts on and uses the mask until the other returns.
Drag the flight level: FL300 lights the 10-minute rule, FL370 adds the mask rule and its exception, FL430 removes the exception.`});

S.push(divider(2,'The','Body','What thin air does: impairment, hypoxia and its symptoms, time of useful consciousness, and the gas problems oxygen can\'t fix.','K2a K2b K2c',['limb','limb',.5],'d2'));
/* ===================== 18 IMPAIRMENT ===================== */
const IMP=[[0,'Sea level','The reference. Oxygen stays about 21 percent of the air from the ground out to space; altitude hypoxia comes only from the reduced barometric pressure (AIM 8-1-2a(1)).',1],
 [5000,'5,000 ft · night','A deterioration in night vision occurs at a cabin pressure altitude as low as 5,000 ft (AIM 8-1-2a(2)). Oxygen is encouraged above 5,000 ft at night (AIM 8-1-2a(6)).',.95],
 [10000,'10,000 ft · day','Some people flying above 10,000 ft during the day may experience disorientation due to the lack of adequate oxygen (PHAK 7-37). Oxygen is encouraged above 10,000 ft by day (AIM 8-1-2a(6)).',.9],
 [12000,'12,000 ft','Other significant effects of altitude hypoxia usually do not occur in the normal healthy pilot below 12,000 ft (AIM 8-1-2a(2)).',.8],
 [15000,'12,000 to 15,000 ft','Judgment, memory, alertness, coordination and the ability to make calculations are impaired; headache, drowsiness, dizziness, and either euphoria or belligerence. Performance can seriously deteriorate within 15 minutes at 15,000 ft (AIM 8-1-2a(2)).',.6],
 [18000,'Above 15,000 ft','The periphery of the visual field grays out until only central vision remains (tunnel vision); fingernails and lips turn blue (cyanosis). At 18,000 ft the ability to take corrective and protective action is lost in 20 to 30 minutes (AIM 8-1-2a(3)).',.4]];
S.push({id:'imp',title:'Impairment: the brain goes first',part:'AI.II.N.K2a · Physiological factors, including: a. Impairment',fx:'pan',scene:['limb','limb',.5],el:'K2a',
src:'AIM 8-1-2a(1) to (3), (5), (6) · PHAK FAA-H-8083-25C pp. 7-37, 17-3, 17-4 · drawing is an illustration',
html:()=>`<h2 class="t sm">The brain is <span class="c">particularly vulnerable</span> to oxygen deprivation</h2>
<div class="row"><div class="col" style="width:820px">
 <div class="fig" style="flex:1"><canvas id="icv"></canvas></div>
 <div class="ctl">${IMP.map((x,i)=>`<button class="chip${i?'':' on'}" data-i="${i}">${x[1]}</button>`).join('')}</div></div>
 <div class="col grow"><div class="card" id="icap" style="min-height:200px"></div>
 <div class="card" style="border-color:#ff4fd888"><p><b class="m">The trap.</b> Hypoxia can give a pilot "a false sense of security" and deceive them "into believing everything is normal" (PHAK 17-4). Its effects are "usually quite difficult to recognize, especially when they occur gradually" (AIM 8-1-2a(5)).</p></div></div></div>`,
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
notes:`PHAK page 17-3: the greatest concern regarding hypoxia during flight is lack of oxygen to the brain, since it is particularly vulnerable to oxygen deprivation; any reduction in mental function while flying can result in life-threatening errors.
Walk the chips with the AIM 8-1-2a language. Night vision deteriorates as low as 5,000 ft cabin pressure altitude. PHAK 7-37: some people above 10,000 ft by day may experience disorientation; at night, especially when fatigued, as low as 5,000 ft. AIM: other significant effects usually don't occur below 12,000 ft in a normal healthy pilot. From 12,000 to 15,000 ft: judgment, memory, alertness, coordination and the ability to make calculations are impaired, with headache, drowsiness, dizziness and either euphoria or belligerence; the effects appear after shorter and shorter exposures as altitude increases, and performance can seriously deteriorate within 15 minutes at 15,000 ft. Above 15,000 ft: tunnel vision and cyanosis; at 18,000 ft the ability to take corrective and protective action is lost in 20 to 30 minutes, and at 20,000 ft in 5 to 12 minutes.
The drawing is an illustration: fewer oxygen molecules cross into the blood as altitude rises, and the brain dims.`});

/* ===================== 19 FOUR TYPES ===================== */
const HT=[['Hypoxic','Lungs · altitude','Insufficient oxygen available to the body as a whole. For pilots: the reduced partial pressure of oxygen at high altitude (PHAK 17-3).','#26dcf2'],
 ['Hypemic','Blood','The blood can\'t take up and carry enough oxygen: severe bleeding, anemia, blood donation, and most commonly carbon monoxide (PHAK 17-3).','#ff4545'],
 ['Stagnant','Circulation','Oxygen-rich blood isn\'t moving to the tissues: shock, a heart not pumping effectively, a constricted artery, excessive G, cold (PHAK 17-4).','#ffb21e'],
 ['Histotoxic','Cells','Enough oxygen arrives, but the cells can\'t use it: alcohol and other drugs, such as narcotics and poisons (PHAK 17-4).','#ff4fd8']];
S.push({id:'hyp4',title:'Four ways to starve the brain',part:'AI.II.N.K2 · Physiological factors · the four forms of hypoxia',fx:'bank',scene:['limb','limb',.5],el:'K2',
src:'PHAK FAA-H-8083-25C pp. 17-3 to 17-4 · AIM 8-1-2a(1), (4) · AFH FAA-H-8083-3C p. 11-4',
html:()=>`<h2 class="t sm">Hypoxia: <span class="c">four types</span>, one result</h2>
<p class="lead in" style="font-size:26px;margin-bottom:22px">"Hypoxia is a state of oxygen deficiency in the body sufficient to impair functions of the brain and other organs." <span class="dim">AIM 8-1-2a(1)</span></p>
<div class="grid4" style="flex:1">${HT.map((h,i)=>`<div class="card in d${i+1}" style="display:flex;flex-direction:column;gap:12px;border-color:${h[3]}66"><canvas class="hcv" data-i="${i}" style="width:100%;height:150px"></canvas><h3 style="color:${h[3]};font-size:32px;margin:0">${h[0]}</h3><div class="el" style="align-self:flex-start;color:${h[3]};border-color:${h[3]}88">${h[1]}</div><p>${h[2]}</p></div>`).join('')}</div>
<div class="grid2" style="margin-top:18px">${card('Alcohol and smoking raise your altitude','PHAK: one ounce of alcohol can equate to an additional 2,000 ft of physiological altitude. AFH: smokers may experience a physiological altitude much higher than actual altitude.','in d5')}${card('AIM: what lowers the threshold','Carbon monoxide, anemia, certain medications, small amounts of alcohol, low doses of some drugs, extreme heat or cold, fever, anxiety.','in d6')}</div>`,
init(el,k){const cs=$$('.hcv',el).map(c=>{c.width=c.clientWidth;c.height=c.clientHeight;return c});
  const cells=[...Array(26)].map(()=>({x:Math.random(),y:Math.random(),v:.3+Math.random()*.7}));
  k.raf(t=>{cs.forEach((c,i)=>{const g=c.getContext('2d'),W=c.width,H=c.height,col=HT[i][3];g.clearRect(0,0,W,H);
    if(i===0){for(const d of[-1,1]){g.strokeStyle=col;g.lineWidth=4;g.fillStyle=col+'22';g.beginPath();g.moveTo(W/2+d*8,H*.2);g.bezierCurveTo(W/2+d*W*.38,H*.12,W/2+d*W*.42,H*.92,W/2+d*W*.18,H*.9);g.bezierCurveTo(W/2+d*12,H*.88,W/2+d*10,H*.5,W/2+d*8,H*.2);g.fill();g.stroke()}
      cells.forEach((p,j)=>{if(j%3)return;const y=(p.y+t/4000*p.v)%1;g.fillStyle='#3dff8f';g.beginPath();g.arc(W*.15+p.x*W*.7,H-y*H,4,0,TAU);g.fill()})}
    if(i===1){cells.forEach((p,j)=>{const x=(p.x+t/6000*p.v)%1;g.fillStyle=j%4?'#ff4545':'#5a2a2a';g.beginPath();g.ellipse(x*W,H*.2+p.y*H*.6,16,10,0,0,TAU);g.fill();if(j%4){g.fillStyle='#3dff8f';g.beginPath();g.arc(x*W+6,H*.2+p.y*H*.6-4,3,0,TAU);g.fill()}else{g.fillStyle='#999';g.font='10px B612';g.fillText('CO',x*W-6,H*.2+p.y*H*.6+3)}})}
    if(i===2){g.strokeStyle='#ff454566';g.lineWidth=30;g.beginPath();g.moveTo(0,H/2);g.bezierCurveTo(W*.3,H*.1,W*.7,H*.9,W,H/2);g.stroke();cells.forEach((p,j)=>{const x=(p.x+t/30000*p.v)%1;const y=H/2+Math.sin(x*Math.PI*2)*H*.2;g.fillStyle='#ff4545';g.beginPath();g.ellipse(x*W,y,12,8,0,0,TAU);g.fill()});g.fillStyle=col;g.font='700 16px B612';g.textAlign='center';g.fillText('slow flow',W/2,H-10)}
    if(i===3){g.strokeStyle=col;g.lineWidth=4;g.fillStyle=col+'18';g.beginPath();g.arc(W/2,H/2,H*.38,0,TAU);g.fill();g.stroke();g.fillStyle='#ff4fd844';g.beginPath();g.arc(W/2,H/2,H*.12,0,TAU);g.fill();
      cells.forEach((p,j)=>{const a=p.x*TAU+t/2000*p.v,r=H*.18+p.y*H*.18;g.fillStyle='#3dff8f';g.beginPath();g.arc(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r,4,0,TAU);g.fill()});g.strokeStyle='#ff4545';g.lineWidth=5;g.beginPath();g.moveTo(W/2-18,H/2-18);g.lineTo(W/2+18,H/2+18);g.moveTo(W/2+18,H/2-18);g.lineTo(W/2-18,H/2+18);g.stroke()}})})},
notes:`AIM 8-1-2a(1) defines hypoxia as a state of oxygen deficiency in the body sufficient to impair functions of the brain and other organs. PHAK 17-3 names four forms, based on their causes.
Hypoxic hypoxia: insufficient oxygen available to the body as a whole; for pilots, the reduction in partial pressure of oxygen at altitude. Hypemic: the blood can't take up and transport enough oxygen; severe bleeding, anemia, blood donation, and most commonly CO poisoning. Stagnant: oxygen-rich blood not moving to the tissues; shock, the heart failing to pump effectively, a constricted artery, excessive G, and cold temperatures. Histotoxic: the cells can't use the oxygen; alcohol and other drugs such as narcotics and poisons.
PHAK: one ounce of alcohol can equate to an additional 2,000 ft of physiological altitude. AFH 11-4: because of CO, smokers may experience a physiological altitude much higher than actual altitude. AIM 8-1-2a(4) adds what else lowers the altitude where hypoxia hits: carbon monoxide, anemia, certain medications, small amounts of alcohol, low doses of drugs such as antihistamines, tranquilizers, sedatives and analgesics, extreme heat or cold, fever and anxiety.`});

/* ===================== 20 SIGNS, SYMPTOMS & TEST ===================== */
S.push({id:'htest',title:'Signs, symptoms, and the euphoria trap',part:'AI.II.N.K2b · Physiological factors, including: b. Symptoms of hypoxia',fx:'pan',scene:['limb','limb',.6],el:'K2b',
src:'PHAK FAA-H-8083-25C p. 17-4 · AIM 8-1-2a(2), (3), (5) · visual effects in the test are an illustration, not physiological data',
html:()=>`<h2 class="t sm">You won't <span class="r">feel</span> it. <span class="c">Test it.</span></h2>
<div class="row"><div class="col" style="width:560px">
 <div class="card" style="padding:16px 20px"><h3 class="a" style="font-size:24px">Common symptoms (PHAK 17-4)</h3><p style="font-size:19px">Cyanosis (blue fingernails and lips) · headache · decreased response to stimuli and increased reaction time · impaired judgment · euphoria · visual impairment · drowsiness · lightheaded or dizzy sensation · tingling in fingers and toes · numbness.</p></div>
 <div class="card" style="padding:16px 20px"><h3 class="c" style="font-size:24px">As it worsens</h3><p style="font-size:19px">The field of vision begins to narrow and instrument interpretation can become difficult (PHAK 17-4).</p></div>
 <div class="warnbox"><h3>EUPHORIA FIRST</h3><p>"The first symptoms of hypoxia can include euphoria and a carefree feeling" (PHAK 17-4). The pilot can be "deceived into believing everything is normal."</p></div>
 <p class="dim" style="font-size:19px;margin:0">Symptoms vary from person to person (PHAK), but "do not vary in an individual" (AIM 8-1-2a(5)): an altitude chamber flight teaches you yours.</p></div>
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
notes:`PHAK 17-4: the first symptoms of hypoxia can include euphoria and a carefree feeling; with increased oxygen starvation the extremities become less responsive and flying becomes less coordinated. Common symptoms: cyanosis, headache, decreased response to stimuli and increased reaction time, impaired judgment, euphoria, visual impairment, drowsiness, lightheaded or dizzy sensation, tingling in fingers and toes, and numbness. As hypoxia worsens, the field of vision narrows and instrument interpretation becomes difficult; even with all these symptoms, the pilot can have a false sense of security.
AIM 8-1-2a(5): the effects are usually quite difficult to recognize, especially when they occur gradually. Since symptoms do not vary in an individual, the ability to recognize hypoxia can be greatly improved by experiencing it during an altitude chamber flight (FAA CAMI and military facilities). PHAK says the symptoms vary with the individual: different people, different symptoms; the same person, the same symptoms.
The test: have the student tap 1 to 16 at sea level, then again at 18,000 and 25,000. The blur, gray and tunnel effects only illustrate the kind of degradation the AIM describes; they are not data.`});

/* ===================== AC 61-107B SIGNS vs SYMPTOMS ===================== */
const ACSG=['Rapid breathing','Cyanosis (bluing effect of the skin)','Poor coordination','Lethargy','Executing poor judgment','Sweating','Trembling','Myoclonic (muscle) spasms'];
const ACSY=['Air hunger','Fatigue','Nausea','Headache','Dizziness','Hot and cold flashes','Tingling','Visual impairment','Euphoria'];
S.push({id:'acsig',title:'Signs and symptoms: AC 61-107B Table 2-5',part:'AI.II.N.K2b · Physiological factors, including: b. Symptoms of hypoxia',fx:'scan',scene:['limb','limb',.6],el:'K2b',
src:'AC 61-107B CHG 1, par. 2-7d(2)(e), p. 20, Table 2-5 (Common Hypoxia Signs and Symptoms) · p. 21',
html:()=>`<h2 class="t sm">An observer sees the <span class="a">signs</span>. You feel the <span class="c">symptoms</span>.</h2>
<div class="row" style="gap:40px"><div class="col" style="width:880px"><div class="grid2" style="flex:1;gap:22px">
 <div class="card in d1" style="border-top:4px solid var(--am)"><h3 class="a">Signs</h3><p style="font-size:18px;margin-bottom:14px">Detected in an individual by an observer; not a very effective tool for recognizing hypoxia in yourself.</p>${pts(ACSG,'xs')}</div>
 <div class="card in d2" style="border-top:4px solid var(--cy)"><h3 class="c">Symptoms</h3><p style="font-size:18px;margin-bottom:14px">The sensations a person can detect while in a hypoxic state.</p>${pts(ACSY,'xs')}</div></div></div>
 <div class="col grow" style="gap:16px">
 ${card('Your hypoxia signature','A group of hypoxic people will usually get the same symptoms, in a different order and in varying intensities. In altitude-chamber training, the order and intensity of your own symptoms usually remain constant over the years.','in d3')}
 ${card('Least reliable, most dangerous','Visual impairment is probably the least reliable symptom. Euphoria, a false sense of well-being, is probably the most dangerous.','in d4')}
 <div class="warnbox in d5"><h3>WARNING · AC 61-107B</h3><p style="font-size:20px">"A common misconception among pilots is that it is easy to recognize the symptoms of hypoxia and to take corrective action before becoming seriously impaired."</p></div></div></div>`,
notes:`AC 61-107B CHG 1, paragraph 2-7d(2)(e), page 20. Signs of hypoxia can be detected in an individual by an observer; they aren't a very effective tool for hypoxic individuals to recognize hypoxia in themselves. Symptoms are the sensations a person can detect while in a hypoxic state.
Table 2-5, common hypoxia signs: rapid breathing, cyanosis (bluing effect of the skin), poor coordination, lethargy, executing poor judgment, sweating, trembling, myoclonic (muscle) spasms. Common symptoms: air hunger, fatigue, nausea, headache, dizziness, hot and cold flashes, tingling, visual impairment, euphoria.
Personal symptoms are as individual as the person: a group of hypoxic people will, a majority of the time, get the same symptoms, but in a different order and in varying intensities. The greatest benefit of altitude-chamber training is that the order and the intensity of your symptoms usually remain constant over the years, so knowing your own hypoxia "signature" helps you recognize it in flight.
Of the listed symptoms, visual impairment is probably the least reliable: the visual field is affected so slowly it can go unnoticed. Except for possible headache and nausea, there are no other uncomfortable symptoms. Euphoria is probably the most dangerous. Onset is usually very insidious; any preoccupation with flying duties could let hypoxia progress beyond the point of self-help. The warning on the slide is quoted from page 20; it continues: "While this concept may be appealing in theory, it is both misleading and dangerous for crewmembers."
Page 20 to 21: other significant effects usually don't occur in a healthy pilot in an unpressurized aircraft below 12,000 ft MSL, but there is no assurance; impairment is a continuum, so if hypoxia is suspected, a descent to below 10,000 ft MSL is recommended.`});

/* ===================== 21 TREATMENT DRILL ===================== */
S.push({id:'treat',title:'Treatment: oxygen and a lower altitude',part:'AI.II.N.K2b · Symptoms of hypoxia → corrective action',fx:'redx',scene:['high','strato',.6],el:'K2b',
src:'AC 61-107B CHG 1 pp. 17, 21, 22 (Table 2-6, Common Emergency Procedures for Hypoxia) · PHAK FAA-H-8083-25C pp. 7-37, 17-4 to 17-5 · AIM 8-1-3c',
html:()=>`<h2 class="t sm">Oxygen on, <span class="r">get lower</span></h2>
<div class="row" style="gap:40px"><div class="col" style="width:840px;gap:16px">
 <div class="warnbox"><h3>PHAK 17-4</h3><p>"Treatment for hypoxia includes flying at lower altitudes and/or using supplemental oxygen."</p></div>
 <div class="lbl" style="margin-bottom:-8px"><span>AC 61-107B Table 2-6 · Common emergency procedures for hypoxia</span></div>
 <div class="grid3">${[['1','DON MASK','In 5 seconds or less. Check for flow. Breathe 100 percent oxygen.','r'],['2','DESCEND','Preferably below 10,000 ft. No oxygen available: emergency descent to below 10,000 ft MSL (p. 21).','a'],['3','LAND A.S.A.P.','At nearest suitable installation where appropriate medical help can be found.','g']].map(([n,h,p,c])=>`<div class="card"><div class="read ${c}" style="font-size:54px">${n}</div><h3 class="${c}">${h}</h3><p style="font-size:19px">${p}</p></div>`).join('')}</div>
 <div class="card" style="padding:14px 20px"><p style="font-size:19px"><b class="c">Look-alike: hyperventilation.</b> Its symptoms are easily confused with hypoxia's, so correct both at once: 100 percent oxygen, reduce the rate and depth of breathing, check the oxygen equipment, descend (AC 61-107B p. 17). Talking aloud helps (PHAK 17-5).</p></div></div>
 <div class="col grow" style="align-items:center;justify-content:center;gap:24px">
  <div id="tw" class="ann" style="font-size:40px;padding:16px 30px">CABIN ALTITUDE</div>
  <div class="read" id="tclk" style="font-size:110px;color:#fff">0.00</div>
  <div class="ctl" style="justify-content:center"><button class="btn" id="tgo" style="font-size:26px">Start drill</button><button class="btn bad" id="t1" style="font-size:26px;min-height:80px" disabled>DON MASK</button><button class="btn warn" id="t2" style="font-size:26px;min-height:80px" disabled>DESCEND</button><button class="btn" id="t3" style="font-size:26px;min-height:80px" disabled>LAND A.S.A.P.</button></div>
  <p id="tres" style="font-size:26px;text-align:center;min-height:80px;margin:0"></p></div></div>`,
init(el,k){let st=0,tA=0,tM=0,hs=null;const B=['#t1','#t2','#t3'].map(s=>$(s,el)),W=$('#tw',el),C=$('#tclk',el);
  const stop=()=>{if(hs){hs();hs=null}};k.add(stop);
  const reset=()=>{stop();st=0;B.forEach(b=>{b.disabled=true;b.classList.remove('on')});W.className='ann';setT(C,'0.00');$('#tres',el).textContent=''};
  k.on($('#tgo',el),'click',()=>{reset();st=1;setT($('#tres',el),'Wait for it…');k.after(1800+Math.random()*3500,()=>{if(st!==1)return;st=2;tA=performance.now();W.className='ann rd blink';hs=SND.horn();B[0].disabled=false;const r=document.getElementById('redfl');r.classList.remove('go');void r.offsetWidth;r.classList.add('go')})});
  k.on(B[0],'click',()=>{if(st!==2)return;st=3;tM=(performance.now()-tA)/1000;stop();B[0].classList.add('on');B[0].disabled=true;B[1].disabled=false;SND.chime();
    $('#tres',el).innerHTML=`<b class="${tM<=5?'g':'a'}">${fr(tM,2)} s.</b> AC 61-107B Table 2-6: don the mask in 5 seconds or less, check for flow, breathe 100 percent oxygen. Now descend.`});
  k.on(B[1],'click',()=>{if(st!==3)return;st=4;B[1].classList.add('on');B[1].disabled=true;B[2].disabled=false;SND.whoosh()});
  k.on(B[2],'click',()=>{if(st!==4)return;st=5;B[2].classList.add('on');B[2].disabled=true;W.className='ann gn';SND.chime();$('#tres',el).innerHTML+=' <br><span class="g">Mask, descend, land as soon as possible: AC 61-107B Table 2-6.</span>'});
  k.raf(()=>{if(st===2)setT(C,fr((performance.now()-tA)/1000,2))})},
notes:`PHAK 17-4: treatment for hypoxia includes flying at lower altitudes and/or using supplemental oxygen. All pilots are susceptible, regardless of physical endurance or acclimatization.
AIM 8-1-3c: early symptoms of hyperventilation and hypoxia are similar and can occur together, so if you are on oxygen when symptoms appear, set the regulator to 100 percent and check that the system is working before turning to the breathing rate. PHAK 17-4 to 17-5 on hyperventilation: its symptoms are similar to hypoxia's, so diagnose the right one. If using supplemental oxygen, check the equipment and flow rate to make sure the symptoms are not hypoxia related. The treatment for hyperventilation restores the proper carbon dioxide level: breathing normally is both the best prevention and the best cure; slowing the breathing rate, breathing into a paper bag or talking aloud helps; recovery is usually rapid.
In a decompression, PHAK 7-37: quick, proper utilization of oxygen equipment is necessary to avoid unconsciousness, and rapid descent from altitude is necessary.
AC 61-107B CHG 1 gives the procedure on the slide. Table 2-6 (p. 22), common emergency procedures for hypoxia: DON MASK, in 5 seconds or less, check for flow, breathe 100 percent oxygen; DESCEND, preferably below 10,000 ft; LAND A.S.A.P., at the nearest suitable installation where appropriate medical help can be found. The warning repeated through the AC (p. 18 onward): if hypoxia is suspected, immediately don the oxygen mask and breathe 100 percent oxygen slowly; descend to a safe altitude; if supplemental oxygen is not available, initiate an emergency descent to an altitude below 10,000 ft MSL; if symptoms persist, land as soon as possible. AC p. 21: once 100 percent oxygen is administered, recovery usually occurs in a matter of seconds; slow the breathing rate to prevent hyperventilation.
Hyperventilation, AC p. 17: because hypoxia and hyperventilation are so similar and both can incapacitate quickly, correct both problems simultaneously: (1) 100 percent oxygen under pressure, (2) reduce the rate and depth of breathing, (3) check the oxygen equipment, (4) descend to a lower altitude where hypoxia is unlikely. AC p. 37: breathing 100 percent oxygen will not worsen hyperventilation; after an extreme hypoxia exposure, 100 percent oxygen can cause an apparent increase in symptoms for 15 to 60 seconds; keep breathing 100 percent oxygen, slowly.
The drill: the horn sounds at a random moment; the student hits DON MASK, DESCEND, then LAND A.S.A.P. The clock shows how long the first action took, against the AC's 5 seconds or less.`});

/* ===================== 22 TUC ===================== */
const TUC=[[20000,'30 minutes or more','',1800,1800],[22000,'5 to 10 minutes','',300,300],[25000,'3 to 5 minutes','',180,180],[28000,'2½ to 3 minutes','',150,150],[30000,'1 to 2 minutes','',60,60],[35000,'30 to 60 seconds','',30,30],[40000,'15 to 20 seconds','',15,15],[45000,'9 to 15 seconds','',9,9]];
S.push({id:'tuc',title:'Time of useful consciousness',part:'AI.II.N.K2c · Physiological factors, including: c. Time of useful consciousness (TUC)',fx:'radar',scene:['limb','limb',.7],el:'K2c',
src:'PHAK FAA-H-8083-25C p. 17-4, Figure 17-1, and p. 7-36 · AIM 8-1-2a(3) · the clock counts the lower PHAK value',
html:()=>`<h2 class="t sm">TUC: the time you can still <span class="c">fix it</span></h2>
<div class="row"><div class="col" style="width:640px">
 <p class="quote" style="font-size:24px">"The maximum time the pilot has to make rational, life-saving decisions and carry them out at a given altitude without supplemental oxygen."<small>PHAK FAA-H-8083-25C, p. 17-4</small></p>
 <table class="tb" id="ttb"><tr><th>Altitude (MSL)</th><th>Time of useful consciousness · PHAK Figure 17-1</th></tr>${TUC.map((r,i)=>`<tr data-r="${i}" style="cursor:pointer"><td class="mono"><b>${fA(r[0])}</b></td><td>${r[1]}</td></tr>`).join('')}</table>
 <p class="dim" style="font-size:19px;margin:0">AIM 8-1-2a(3): corrective and protective action lost in 20 to 30 min at 18,000 ft and 5 to 12 min at 20,000 ft.</p></div>
 <div class="col grow" style="align-items:center">
  <div class="ctl"><button class="btn" id="tgo2">Start the clock</button></div>
  <div class="fig" style="width:470px;height:470px;flex:none"><canvas id="tcv2" style="width:470px;height:470px"></canvas></div>
  <div class="card" style="width:100%;padding:14px 20px"><h3 class="a" style="font-size:23px">Rapid decompression</h3><p style="font-size:19px">Reduces "the pilot\'s effective performance time by one-third to one-fourth its normal time" (PHAK 7-36). Above 10,000 ft, TUC "rapidly decreases" as altitude increases (PHAK 17-4).</p></div></div></div>`,
init(el,k){const c=$('#tcv2',el),g=c.getContext('2d');c.width=600;c.height=600;let R=2,rd=false,run=null;
  const sel=i=>{R=i;run=null;$$('[data-r]',el).forEach(r=>r.classList.toggle('hl',+r.dataset.r===i));SND.click()};
  $$('[data-r]',el).forEach(r=>k.on(r,'click',()=>sel(+r.dataset.r)));sel(2);
  k.on($('#tgo2',el),'click',()=>{run=performance.now();SND.beat()});
  let lastBeat=0;
  k.raf(t=>{const r=TUC[R],tot=rd?r[4]:r[3];g.clearRect(0,0,600,600);const cx=300,cy=300,rr=240;
    g.lineWidth=28;g.strokeStyle='#1b2633';g.beginPath();g.arc(cx,cy,rr,0,TAU);g.stroke();
    let left=tot;if(run&&tot>0){left=Math.max(0,tot-(performance.now()-run)/1000);if(left>0&&t-lastBeat>(left<10?450:900)){lastBeat=t;SND.beat()}}
    const f=tot>0?left/tot:0,col=f>.5?'#3dff8f':f>.2?'#ffb21e':'#ff4545';g.strokeStyle=col;g.shadowColor=col;g.shadowBlur=20;g.beginPath();g.arc(cx,cy,rr,-Math.PI/2,-Math.PI/2+TAU*f);g.stroke();g.shadowBlur=0;
    g.textAlign='center';g.fillStyle='#9fb0c2';g.font='700 26px B612';g.fillText(fA(r[0])+' ft MSL',cx,cy-90);
    g.fillStyle=col;g.font='700 96px "B612 Mono"';g.fillText(tot===0?'--':left>=60?Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0'):fr(left,left<10?1:0)+'s',cx,cy+30);
    g.fillStyle='#7d8898';g.font='20px B612';g.fillText(tot===0?'nominal: no meaningful time':'counting the lower PHAK value',cx,cy+90)})},
notes:`PHAK 17-4: the term time of useful consciousness describes the maximum time the pilot has to make rational, life-saving decisions and carry them out at a given altitude without supplemental oxygen. As altitude increases above 10,000 ft, the symptoms of hypoxia increase in severity and TUC rapidly decreases.
The table is PHAK Figure 17-1: 45,000 ft 9 to 15 seconds; 40,000 ft 15 to 20 seconds; 35,000 ft 30 to 60 seconds; 30,000 ft 1 to 2 minutes; 28,000 ft 2.5 to 3 minutes; 25,000 ft 3 to 5 minutes; 22,000 ft 5 to 10 minutes; 20,000 ft 30 minutes or more. Click a row and start the clock; it counts the lower value in real time.
Be ready for a question here: the AIM 8-1-2a(3) gives 20 to 30 minutes at 18,000 ft and 5 to 12 minutes at 20,000 ft, while PHAK Figure 17-1 shows 30 minutes or more at 20,000 ft. Both are FAA documents; quote each as written.
PHAK 7-36: a rapid decompression decreases the period of useful consciousness because oxygen in the lungs is exhaled rapidly; it reduces the pilot's effective performance time by one-third to one-fourth its normal time. That's why an oxygen mask should be worn at very high altitudes (35,000 ft or higher).`});

/* ===================== AC 61-107B TUC TABLE ===================== */
const ACTUC=[['18,000','20–30 min','10–15 min'],['22,000','10 min','5–6 min'],['25,000','3–5 min','1.5–2.5 min'],['28,000','2.5–3 min','1–1.5 min'],['30,000','1–2 min','30 s–1 min'],['35,000','30 s–1 min','15–30 s'],['40,000','15–20 s','Nominal'],['43,000','9–12 s','Nominal'],['50,000','9–12 s','Nominal']];
S.push({id:'tucac',title:'TUC after a rapid decompression: AC 61-107B Figure 2-3',part:'AI.II.N.K2c · Physiological factors, including: c. Time of useful consciousness (TUC)',fx:'scan',scene:['limb','limb',.7],el:'K2c',
src:'AC 61-107B CHG 1, par. 2-7e(3), pp. 23 to 25, Figure 2-3 (Times of Useful Consciousness Versus Altitude) and CAUTION',
html:()=>`<h2 class="t sm">A rapid decompression <span class="r">cuts the time</span></h2>
<div class="row" style="gap:44px"><div class="col" style="width:820px;gap:14px">
 <table class="tb in"><tr><th>Altitude (ft)</th><th>TUC/EPT</th><th>Following rapid decompression</th></tr>${ACTUC.map(r=>`<tr><td class="mono"><b>${r[0]}</b></td><td>${r[1]}</td><td class="${r[2]==='Nominal'?'r':'a'}">${r[2]}</td></tr>`).join('')}</table>
 <div class="card in d2" style="padding:14px 20px;border-color:#ffb21e88"><p style="font-size:19px"><b class="a">CAUTION.</b> TUCs are average values with wide variation among individuals; "the safest approach would be to assume the lower TUC value is limiting."</p></div></div>
 <div class="col grow" style="gap:16px">
 ${card('Definition (AC)','The time from interruption of the oxygen supply, or exposure to an oxygen-poor environment, to when an individual is no longer capable of taking proper corrective and protective action.','in d3')}
 <div class="warnbox in d4"><h3>WARNING</h3><p style="font-size:20px">"The TUC does not mean the onset of unconsciousness. Impaired performance may be immediate. Prompt use of 100 percent oxygen is critical."</p></div>
 ${card('TUC decreases with','Faster ascent · rapid decompression (at least 50%) · physical activity (10 deep knee bends at 25,000 ft without a mask: 50%) · fatigue · low blood sugar · alcohol · medications · smoking, poor physical condition, illness.','in d5')}</div></div>`,
notes:`AC 61-107B CHG 1, paragraph 2-7e(3), page 23: time of useful consciousness, or effective performance time, is the period from interruption of the oxygen supply, or exposure to an oxygen-poor environment, to the time when an individual is no longer capable of taking proper corrective and protective action. The faster the rate of ascent, the worse the impairment and the faster it happens; TUC also decreases with increasing altitude. Slow decompression is as dangerous as or more dangerous than a rapid decompression, because it may go unnoticed.
Figure 2-3, page 24, read as printed: 18,000 ft 20 to 30 min, 10 to 15 min after a rapid decompression; 22,000 ft 10 min, 5 to 6 min; 25,000 ft 3 to 5 min, 1.5 to 2.5 min; 28,000 ft 2.5 to 3 min, 1 to 1.5 min; 30,000 ft 1 to 2 min, 30 s to 1 min; 35,000 ft 30 s to 1 min, 15 to 30 s; 40,000 ft 15 to 20 s, nominal; 43,000 ft 9 to 12 s, nominal; 50,000 ft 9 to 12 s, nominal.
The CAUTION under the figure (added in Change 1): TUCs are averages with wide individual variation, from lung gas-exchange area, hemoglobin, oxygen consumption at rest, the breathing and heart-rate response to hypoxia, and how well the tissues extract oxygen (improved by regular aerobic exercise). Since the pilot won't know these, assume the lower TUC value is limiting.
Page 24: as a general rule, TUC after decompression to 25,000 to 43,000 ft is reduced by 50 percent; above 43,000 ft it is about 9 to 12 seconds, the lung-to-brain circulation time plus the brain's reserve oxygen; practice donning the mask from time to time. Page 25 lists what decreases TUC: rate of ascent, rate of decompression (rapid decompression at least 50 percent), physical activity (10 deep knee bends at 25,000 ft with the mask off reduces it 50 percent), fatigue, diet (low glucose), alcohol, medications including over-the-counter, and smoking, poor physical condition and illness.
Expect the question: the PHAK Figure 17-1 values on the previous slide differ at some altitudes (for example 22,000 ft: PHAK 5 to 10 minutes, AC 10 minutes). Both are current FAA documents; quote each as written and use the lower value.`});

/* ===================== 23 TRAPPED & EVOLVED GAS ===================== */
const BODY={ear:['Middle ear · descent','During descent the pilot must periodically open the eustachian tube: swallow, yawn, tense the throat, or a Valsalva (close the mouth, pinch the nose, blow gently). A cold or nasal allergy can cause an ear block (AIM 8-1-2b).',150,95],
 sin:['Sinuses · usually descent','Congestion can plug the small sinus openings: a sinus block, most frequently during descent. Prevent it by not flying with an upper respiratory infection or nasal allergic condition (AIM 8-1-2c, PHAK 17-5).',150,66],
 lng:['Lungs · explosive decompression','A change in cabin pressure faster than the lungs can decompress, possibly resulting in lung damage (PHAK 7-36).',150,215]};
S.push({id:'gasbody',title:'Trapped gas and evolved gas',part:'AI.II.N.K2 · Physiological factors · trapped gas and evolved gas',fx:'pan',scene:['limb','limb',.5],el:'K2',
src:'PHAK FAA-H-8083-25C pp. 7-36 to 7-37, 17-5 · AIM 8-1-2b, c, d · 14 CFR 61.31(g)(1)(vi), (vii)',
html:()=>`<h2 class="t sm">Gas that <span class="c">expands</span>, and gas that <span class="a">comes out of solution</span></h2>
<div class="row"><div class="fig" style="width:360px;flex:none">${svg('0 0 300 640',`<g fill="#0f2233" stroke="#26dcf2" stroke-width="3"><circle cx="150" cy="95" r="58"/><path d="M110 150h80l40 40 10 200h-40l-10 240h-50l-10-160-10 160h-50l-10-240h-40l10-200z"/></g>
 ${Object.entries(BODY).map(([k2,b])=>`<g class="hot" data-b="${k2}"><circle cx="${b[2]+(k2==='ear'?50:0)}" cy="${b[3]}" r="20" fill="#ffb21e33" stroke="#ffb21e" stroke-width="3"/><circle cx="${b[2]+(k2==='ear'?50:0)}" cy="${b[3]}" r="6" fill="#ffb21e"><animate attributeName="r" values="5;11;5" dur="1.6s" repeatCount="indefinite"/></circle></g>`).join('')}`)}</div>
 <div class="col" style="width:560px"><div class="card" id="gcap" style="min-height:250px"><h3 class="a">Tap a hot spot</h3><p>"Trapped gas expansion accounts for ear pain and sinus pain, as well as a temporary reduction in the ability to hear" (PHAK 17-5).</p></div>
 <div class="card"><h3 class="c">Scuba before flight (AIM 8-1-2d)</h3><div class="ctl" style="margin:10px 0"><button class="chip on" data-sd="0">No controlled ascent</button><button class="chip" data-sd="1">Controlled ascent</button></div><div class="ctl"><button class="chip on" data-sa="0">Fly up to 8,000 ft</button><button class="chip" data-sa="1">Above 8,000 ft</button></div><p class="read a" id="gwait" style="margin-top:12px;font-size:34px"></p></div></div>
 <div class="col grow"><div class="card" style="border-color:#ffb21e88"><h3 class="a">Decompression sickness (evolved gas)</h3><p>"When the pressure on the body drops sufficiently, nitrogen comes out of solution, and forms bubbles inside the person that can have adverse effects on some body tissues" (PHAK 7-37).</p></div>
 ${card('In the regulations','High-altitude ground training for pressurized aircraft covers the "causes and effects of gas expansion and gas bubble formation" and the preventive measures (14 CFR 61.31(g)(1)(vi), (vii)).')}
 <div class="warnbox"><h3>AFTER A DECOMPRESSION</h3><p>"Rapid descent from altitude is necessary in order to minimize these problems" (PHAK 7-37).</p></div></div></div>`,
init(el,k){$$('[data-b]',el).forEach(b=>k.on(b,'click',()=>{const x=BODY[b.dataset.b];$('#gcap',el).innerHTML=`<h3 class="a">${x[0]}</h3><p>${x[1]}</p>`;SND.click()}));
  let d=0,a=0;const up=()=>{setT($('#gwait',el),a?'Wait at least 24 h after any dive':d?'Wait at least 24 h':'Wait at least 12 h');$$('[data-sd]',el).forEach(x=>x.classList.toggle('on',+x.dataset.sd===d));$$('[data-sa]',el).forEach(x=>x.classList.toggle('on',+x.dataset.sa===a))};
  $$('[data-sd]',el).forEach(x=>k.on(x,'click',()=>{d=+x.dataset.sd;up()}));$$('[data-sa]',el).forEach(x=>k.on(x,'click',()=>{a=+x.dataset.sa;up()}));up()},
notes:`Two gas problems that 14 CFR 61.31(g)(1)(vi) and (vii) list for high-altitude ground training: gas expansion and gas bubble formation.
Trapped gas. AIM 8-1-2b: on ascent the expanding middle-ear air escapes through the eustachian tube; on descent the pilot must open it by swallowing, yawning, tensing the throat, or a Valsalva. A cold, sore throat or nasal allergy can cause an ear block: severe pain and hearing loss that can last hours to days. AIM 8-1-2c and PHAK 17-5: a sinus block occurs most frequently during descent; prevent both by not flying with an upper respiratory infection or nasal allergic condition; decongestant sprays usually don't give adequate protection and oral decongestants can impair performance. PHAK 7-36: an explosive decompression is a change in cabin pressure faster than the lungs can decompress, possibly resulting in lung damage.
Evolved gas, PHAK 7-37: evolved gas decompression sickness occurs when the pressure on the body drops sufficiently, nitrogen comes out of solution and forms bubbles. AIM 8-1-2d scuba rule: flights up to 8,000 ft, wait at least 12 hours after diving that didn't require a controlled ascent and 24 hours after diving that did; above 8,000 ft, at least 24 hours after any dive. These are actual flight altitudes, not pressurized cabin altitudes.`});


S.push(divider(3,'The','Equipment','Where the oxygen is stored, how it reaches your lungs, which grade goes in the bottle, and the checks before you trust it.','K3a K3b K3c',['high','strato',.5],'d3'));

/* ===================== STORAGE ===================== */
const STO=[['gas','Gaseous oxygen','High-pressure cylinders of 1,800 to 2,200 psi (PHAK 7-37), typically painted green (AMT 16-3). The common civil form: built-in systems and carry-on portable bottles (AMT 16-5, 16-6).','#3dff8f'],
 ['lox','Liquid oxygen (LOX)','A pale blue liquid below −183 °C, kept in an insulated Dewar container. Very little storage space, but hard and expensive to handle: military and some medical helicopters (AMT 16-4).','#26dcf2'],
 ['chem','Chemical (sodium chlorate)','Produces oxygen as it burns. Once lit it cannot be extinguished; typically 10 to 20 minutes of oxygen. Mainly a backup on pressurized aircraft (AMT 16-4, 16-5).','#ffb21e'],
 ['sieve','Molecular sieve (OBOGS)','Separates oxygen from the other gases in air. Used on military aircraft; civil use is anticipated (AMT 16-3, 16-5).','#ff4fd8']];
S.push({id:'store',title:'Four ways to carry oxygen',part:'AI.II.N.K3a · Operational factors · how the oxygen is stored',fx:'scan',scene:['high','strato',.5],el:'K3a',
src:'AMT Airframe Handbook FAA-H-8083-31B pp. 16-3 to 16-6 · PHAK FAA-H-8083-25C p. 7-37 · drawings are illustrations',
html:()=>`<h2 class="t sm">Bottle, <span class="c">cryogen</span>, <span class="a">candle</span>, or <span class="m">sieve</span></h2>
<div class="grid4" style="flex:1">${STO.map((s,i)=>`<div class="card in d${i+1}" style="display:flex;flex-direction:column;gap:10px;border-color:${s[3]}66"><canvas class="scv" data-i="${i}" style="width:100%;height:360px"></canvas><h3 style="color:${s[3]};font-size:26px;margin:0">${s[1]}</h3><p style="font-size:19px">${s[2]}</p></div>`).join('')}</div>`,
init(el,k){const cs=$$('.scv',el).map(c=>{c.width=c.clientWidth;c.height=c.clientHeight;return c});const B=[...Array(40)].map(()=>({x:Math.random(),y:Math.random(),s:Math.random()}));
  k.raf(t=>{cs.forEach((c,i)=>{const g=c.getContext('2d'),W=c.width,H=c.height,col=STO[i][3];g.clearRect(0,0,W,H);
    if(i===0){g.fillStyle='#0d2a1a';g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.roundRect?g.roundRect(W/2-50,70,100,H-90,40):g.rect(W/2-50,70,100,H-90);g.fill();g.stroke();g.fillStyle='#333';g.fillRect(W/2-14,40,28,32);
      g.beginPath();g.arc(W/2+70,50,34,0,TAU);g.fillStyle='#000';g.fill();g.strokeStyle='#cfd8e2';g.lineWidth=3;g.stroke();const a=-Math.PI*1.2+((1800+Math.sin(t/1500)*200)/2200)*Math.PI*1.4;g.strokeStyle='#ff4545';g.beginPath();g.moveTo(W/2+70,50);g.lineTo(W/2+70+Math.cos(a)*26,50+Math.sin(a)*26);g.stroke();
      g.fillStyle=col;g.font='700 18px "B612 Mono"';g.textAlign='center';g.fillText(Math.round(1800+Math.sin(t/1500)*200)+' psi',W/2,H/2+20);
      B.forEach((b,j)=>{if(j>24)return;g.fillStyle='#3dff8f';g.globalAlpha=.6;g.fillRect(W/2-40+((b.x+Math.sin(t/300+j))%1+1)%1*80,90+b.y*(H-120),4,4)});g.globalAlpha=1}
    if(i===1){g.fillStyle='#04121a';g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.ellipse(W/2,H/2+20,70,110,0,0,TAU);g.fill();g.stroke();g.fillStyle='#26dcf255';g.fillRect(W/2-66,H/2+20,132,90);
      B.forEach(b=>{const y=H/2+110-((b.y+t/3000*b.s)%1)*220;g.strokeStyle='#bfefff';g.lineWidth=1.5;g.beginPath();g.arc(W/2-55+b.x*110,y,2+b.s*4,0,TAU);g.stroke()});
      g.fillStyle='#bfefff';g.font='700 20px "B612 Mono"';g.textAlign='center';g.fillText('−183 °C',W/2,40);g.fillText('Dewar',W/2,H-6)}
    if(i===2){g.fillStyle='#1a1208';g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.roundRect?g.roundRect(W/2-40,110,80,H-130,12):g.rect(W/2-40,110,80,H-130);g.fill();g.stroke();
      const fl=g.createRadialGradient(W/2,100,4,W/2,100,60+10*Math.sin(t/120));fl.addColorStop(0,'#fff6c0');fl.addColorStop(.4,'#ffb21e');fl.addColorStop(1,'#ff450000');g.fillStyle=fl;g.beginPath();g.arc(W/2,100,70,0,TAU);g.fill();
      B.forEach((b,j)=>{if(j%2)return;const y=100-((b.y+t/2000*b.s)%1)*90;g.fillStyle='#3dff8f';g.beginPath();g.arc(W/2-30+b.x*60,y,3,0,TAU);g.fill()});g.fillStyle='#ffb21e';g.font='700 20px "B612 Mono"';g.textAlign='center';g.fillText('can\'t be shut off',W/2,H-6)}
    if(i===3){g.strokeStyle=col;g.lineWidth=3;for(let r=0;r<6;r++)for(let q=0;q<5;q++){g.strokeRect(W*.25+q*W*.1,60+r*36,W*.08,28)}
      B.forEach((b,j)=>{const x=((b.x+t/4000*(1+b.s))%1)*W;const isO=j%5===0;const y=isO?60+b.y*200:(x>W*.25&&x<W*.75?-50:60+b.y*200);if(y<0)return;g.fillStyle=isO?'#3dff8f':'#5d7fa8';g.beginPath();g.arc(x,y,isO?5:3,0,TAU);g.fill()});
      g.fillStyle=col;g.font='700 18px B612';g.textAlign='center';g.fillText('N₂ held back · O₂ passes',W/2,H-6)}})})},
notes:`AMT Airframe Handbook chapter 16 describes the forms of aircraft oxygen.
Gaseous oxygen: stored and transported in high-pressure cylinders, typically painted green; PHAK 7-37 says aircraft oxygen is usually stored at 1,800 to 2,200 psi. This is what light aircraft use, either built in or as a carry-on portable cylinder.
Liquid oxygen: a pale blue, transparent liquid, made by cooling below minus 183 degrees C or by pressure; stored in a Dewar bottle. A small quantity converts to an enormous amount of gas, but handling is difficult and expensive, so it's used in military aviation and some medical helicopters.
Chemical or solid oxygen: sodium chlorate candles produce oxygen as they burn. Once lit they cannot be extinguished and typically give 10 to 20 minutes. They are mainly backup devices on pressurized aircraft, and must be transported as hazardous materials with the igniters deactivated.
Molecular sieve, or OBOGS: separates oxygen from the other gases in air; used on military aircraft, civil use anticipated.`});

/* ===================== DELIVERY SYSTEMS ===================== */
const SYSN=[['cf','Continuous flow','Once the valve is opened, oxygen flows continuously, even while you exhale (AMT 16-7). Usually provided for passengers: the mask\'s reservoir bag collects oxygen while you exhale; ambient air is added once the bag is empty (PHAK 7-38). Rebreather cannulas and bags reduce the waste (AMT 16-8).','Limit: certificated up to 41,000 ft, but system capabilities require very careful attention above 25,000 ft (AC 61-107B p. 33). Flows even while you exhale, so it can be wasteful (AMT 16-8). Systems certified above 18,000 ft need masks, not cannulas (PHAK 7-38).',41000,'#3dff8f'],
 ['dd','Diluter demand','Oxygen only when you inhale through the mask. The regulator mixes cabin air with oxygen, or gives 100% with the automix lever. The mask must seal: trim beards and mustaches, check the fit on the ground (PHAK 7-38).','Can be used safely up to 40,000 ft (PHAK 7-38, AC 61-107B p. 33).',40000,'#26dcf2'],
 ['pd','Pressure demand','Like diluter demand, except oxygen is supplied to the mask under pressure at cabin altitudes above 34,000 ft, so the lungs are pressurized with oxygen (PHAK 7-38).','Safe at altitudes above 40,000 ft (PHAK 7-38, AC 61-107B p. 33). Used on aircraft that regularly fly at 40,000 ft and above (AMT 16-10).',50000,'#ff4fd8']];
S.push({id:'sys',title:'Continuous flow, demand, pressure demand',part:'AI.II.N.K3a · Characteristics, limitations, and applicability of continuous flow, demand, and pressure-demand oxygen systems',fx:'pan',scene:['high','strato',.5],el:'K3a',
src:'AC 61-107B CHG 1 p. 33 · PHAK FAA-H-8083-25C pp. 7-36, 7-38, Figure 7-45 · AMT Airframe FAA-H-8083-31B pp. 16-7 to 16-10 · drawing is an illustration',
html:()=>`<h2 class="t sm">Watch the <span class="g">flow</span> while you breathe</h2>
<div class="row"><div class="col" style="width:620px"><div class="ctl">${SYSN.map((s,i)=>`<button class="btn${i?'':' on'}" data-sy="${i}">${s[1]}</button>`).join('')}</div>
 <div class="card" id="sycap" style="min-height:330px"></div>${slider('syh','Cabin altitude','10000','50000','1000','25000',' ft')}</div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="sycv"></canvas></div></div></div>`,
init(el,k){const c=$('#sycv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();let I=0,used=0,flow=[];
  const sel=i=>{I=i;used=0;$$('[data-sy]',el).forEach(b=>b.classList.toggle('on',+b.dataset.sy===i));const s=SYSN[i];$('#sycap',el).innerHTML=`<h3 style="color:${s[5]};font-size:30px">${s[1]}</h3><p style="font-size:21px">${s[2]}</p><p style="font-size:19px;margin-top:12px" class="a">${s[3]}</p>`;SND.click()};
  $$('[data-sy]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.sy)));sel(0);
  const sl=$('#syh',el);k.on(sl,'input',()=>setT($('#syhv',el),fA(+sl.value)+' ft'));setT($('#syhv',el),fA(+sl.value)+' ft');
  const hist=[];
  k.raf((t,dt)=>{const h=+sl.value,s=SYSN[I],ph=(t/1000/4)%1,inh=ph<.4,br=inh?Math.sin(ph/.4*Math.PI):0;g.clearRect(0,0,W,H);
    const S2=Math.min(W/760,H/620),ox=W*.04,oy=10;g.save();g.translate(ox,oy);g.scale(S2,S2);
    /* torso + head in profile, facing right */
    g.fillStyle='#16263a';g.strokeStyle='#4b6a8a';g.lineWidth=3;g.beginPath();g.moveTo(60,600);g.lineTo(80,380);g.quadraticCurveTo(110,330,190,320);g.lineTo(250,320);g.quadraticCurveTo(330,330,350,380);g.lineTo(370,600);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(180,320);g.lineTo(185,270);g.lineTo(245,270);g.lineTo(250,320);g.fill();
    g.beginPath();g.moveTo(150,170);g.bezierCurveTo(140,60,300,40,320,140);g.lineTo(345,190);g.lineTo(330,200);g.lineTo(335,240);g.quadraticCurveTo(330,280,270,282);g.lineTo(200,282);g.bezierCurveTo(160,270,150,230,150,170);g.closePath();g.fill();g.stroke();
    g.fillStyle='#cfd8e2';g.beginPath();g.arc(290,140,6,0,TAU);g.fill();
    /* airway + lungs */
    g.strokeStyle='#ff4fd8';g.lineWidth=6;g.beginPath();g.moveTo(320,215);g.quadraticCurveTo(240,230,215,300);g.lineTo(215,400);g.stroke();
    for(const d of[-1,1]){g.fillStyle=`rgba(255,79,216,${.15+.3*br})`;g.strokeStyle='#ff4fd8';g.lineWidth=3;g.beginPath();g.ellipse(215+d*55,470,40+10*br,70+14*br,0,0,TAU);g.fill();g.stroke()}
    /* mask */
    g.fillStyle=s[5]+'40';g.strokeStyle=s[5];g.lineWidth=5;g.beginPath();g.moveTo(318,165);g.quadraticCurveTo(400,180,395,215);g.quadraticCurveTo(390,262,320,262);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#8d9aab';g.lineWidth=3;g.beginPath();g.moveTo(320,170);g.lineTo(200,140);g.moveTo(322,258);g.lineTo(200,250);g.stroke();
    if(I===0){const bag=.35+.65*(inh?1-br:Math.min(1,ph*1.6));g.fillStyle='#3dff8f40';g.strokeStyle='#3dff8f';g.lineWidth=3;g.beginPath();g.ellipse(400,320,26*bag+12,40*bag+14,0,0,TAU);g.fill();g.stroke();g.fillStyle='#3dff8f';g.font='700 18px B612';g.textAlign='center';g.fillText('reservoir bag',400,400)}
    /* regulator */
    const rx=640,ry=230;g.fillStyle='#0b1017';g.strokeStyle=s[5];g.lineWidth=4;g.beginPath();g.roundRect?g.roundRect(rx-70,ry-60,140,120,14):g.rect(rx-70,ry-60,140,120);g.fill();g.stroke();
    g.fillStyle='#fff';g.font='700 18px B612';g.textAlign='center';g.fillText(I===0?'FLOW CONTROL':I===1?'DILUTER REG.':'PRESSURE REG.',rx,ry-72);
    g.fillStyle='#000';g.beginPath();g.arc(rx,ry,36,0,TAU);g.fill();const on=I===0?1:inh?1:0,press=I===2&&h>34000;g.strokeStyle=on?s[5]:'#334052';g.lineWidth=4;g.beginPath();g.arc(rx,ry,30,-Math.PI/2,-Math.PI/2+TAU*(on?(press?1:.7):.05));g.stroke();
    if(I===1){g.fillStyle='#26dcf2';g.font='700 14px B612';g.fillText('cabin air in →',rx,ry+84)}
    g.strokeStyle=on?s[5]:'#334052';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(rx-70,ry);g.bezierCurveTo(540,ry,470,300,395,236);g.stroke();
    if(on&&Math.random()<.8)flow.push({p:0,v:press?1.7:1});flow.forEach(f=>{f.p+=dt*f.v*.9});flow=flow.filter(f=>f.p<1);
    flow.forEach(f=>{const q=f.p,x=(1-q)**3*(rx-70)+3*(1-q)**2*q*540+3*(1-q)*q*q*470+q**3*395,y=(1-q)**3*ry+3*(1-q)**2*q*ry+3*(1-q)*q*q*300+q**3*236;g.fillStyle='#fff';g.beginPath();g.arc(x,y,press?7:5,0,TAU);g.fill()});
    g.fillStyle=inh?'#3dff8f':'#9fb0c2';g.font='700 22px B612';g.textAlign='left';g.fillText(inh?'INHALE':'EXHALE',40,40);
    if(press){g.fillStyle='#ff4fd8';g.font='700 22px "B612 Mono"';g.textAlign='center';g.fillText('POSITIVE PRESSURE',rx,ry+110)}
    g.restore();
    /* strip chart */
    hist.push([br,on,press]);if(hist.length>360)hist.shift();const cy0=H-120,ch=70;g.fillStyle='#0b1017cc';g.fillRect(W*.58,cy0-10,W*.42-10,ch+40);
    g.strokeStyle='#ff4fd8';g.lineWidth=2;g.beginPath();hist.forEach((q,i)=>{const x=W*.59+i/360*(W*.4-20),y=cy0+ch-q[0]*ch*.8;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
    g.strokeStyle=s[5];g.lineWidth=3;g.beginPath();hist.forEach((q,i)=>{const x=W*.59+i/360*(W*.4-20),y=cy0+ch-(q[1]?(q[2]?.95:.55):0)*ch;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
    g.font='700 14px B612';g.textAlign='left';g.fillStyle='#ff4fd8';g.fillText('breath',W*.59,cy0+4);g.fillStyle=s[5];g.fillText('oxygen flow',W*.59+70,cy0+4);
    const ok=h<=s[4],care=I===0&&ok&&h>25000;g.fillStyle=care?'#ffb21e':ok?'#3dff8f':'#ff4545';g.font='700 24px "B612 Mono"';g.textAlign='left';
    g.fillText(care?'CAREFUL ATTENTION above 25,000':ok?'USABLE at '+fA(h)+' ft':'NOT for '+fA(h)+' ft',W*.58,cy0-26)})},
notes:`K3a: characteristics, limitations and applicability of continuous flow, demand and pressure-demand systems. Run each and watch the flow line.
Continuous flow (AMT 16-7): once the valve is opened, flow is continuous even while exhaling or when the mask isn't in use, until the tank valve is closed; a portable setup for a light aircraft is the typical example. Manual continuous-flow regulators are adjusted by the crew as altitude changes; automatic ones use an aneroid. PHAK 7-38: usually provided for passengers; the reservoir bag collects oxygen during exhalation, and ambient air is added after it's depleted. AC 61-107B CHG 1 page 33: the continuous flow system supplies oxygen at a rate controlled automatically or by the user; the mask lets the oxygen be diluted with ambient air as the user exhales around the facepiece, and comes with a rebreather bag to reuse part of the exhaled oxygen; pilot masks sometimes allow greater oxygen flow than passengers' masks, so pilots should use the masks indicated for them; although certificated up to 41,000 ft MSL, system capabilities require very careful attention above 25,000 ft MSL. Drag the slider above 25,000 ft with continuous flow selected and the readout turns amber. Other limits: it flows even while you exhale, which can be wasteful (AMT 16-8), and aircraft with oxygen systems installed and certified above 18,000 ft must have masks instead of cannulas (PHAK 7-38).
Diluter demand (PHAK 7-38, AC 61-107B p. 33): oxygen only when the user inhales; the automix lever mixes cabin air and oxygen or gives 100 percent depending on altitude; the tight-sealing mask can be used safely up to 40,000 ft; the AC adds that pilots who fly at those altitudes should not have beards and mustaches, because air can easily seep in at the border of the mask.
Pressure demand (PHAK 7-38): oxygen under pressure at cabin altitudes above 34,000 ft, pressurizing the lungs, which makes these regulators safe above 40,000 ft. AMT 16-10: used on aircraft that regularly fly at 40,000 ft and above. PHAK 7-36: at high altitude select the 100 percent setting on demand or pressure-demand systems.
Applicability for us: light-aircraft portable equipment is continuous flow (AMT 16-7); demand and pressure-demand systems are crew systems on high-performance and transport aircraft (AMT 16-9).`});

/* ===================== AUTOMIX REGULATOR ===================== */
S.push({id:'mix',title:'The diluter regulator',part:'AI.II.N.K3a · Demand systems: the diluter-demand regulator',fx:'boot',scene:['high','strato',.5],el:'K3a',
src:'PHAK FAA-H-8083-25C pp. 7-36 to 7-38, Figure 7-43 · AMT Airframe FAA-H-8083-31B p. 16-10',
html:()=>`<h2 class="t sm">How much is <span class="g">bottle</span>, how much is <span class="c">cabin</span>?</h2>
<div class="row"><div class="col" style="width:620px">${pts(['<b>Most regulators approved to 40,000 ft:</b> 0% bottle oxygen and 100% cabin air at 8,000 ft or below, shifting to 100% oxygen at about 34,000 ft.','<b>Most regulators approved to 45,000 ft:</b> 40% bottle oxygen and 60% cabin air at lower altitudes, shifting to 100% at the higher altitude.','<b>Automix lever</b>: mixes cabin air and oxygen automatically, or supplies 100% oxygen (PHAK 7-38). 100% can be selected at any time (AMT 16-10).','PHAK 7-36: at high altitude, select the <b>100%</b> setting on a demand or pressure-demand system.'],'xs')}
 <div class="ctl"><button class="chip on" data-rg="40">Approved to 40,000</button><button class="chip" data-rg="45">Approved to 45,000</button><button class="chip" id="m100">100% lever</button></div>${slider('mh','Cabin altitude','0','40000','500','18000',' ft')}
 <p class="dim" style="font-size:18px;margin:0">The FAA gives the endpoints; the straight-line blend between them here is a teaching simplification.</p></div>
 <div class="col grow" style="align-items:center"><div class="fig" style="width:640px;height:640px;flex:none"><canvas id="mcv" style="width:640px;height:640px"></canvas></div></div></div>`,
init(el,k){const c=$('#mcv',el),g=c.getContext('2d');c.width=640;c.height=640;let RG=40,full=false,fs=0;
  $$('[data-rg]',el).forEach(b=>k.on(b,'click',()=>{RG=+b.dataset.rg;$$('[data-rg]',el).forEach(x=>x.classList.toggle('on',x===b));SND.click()}));
  k.on($('#m100',el),'click',()=>{full=!full;$('#m100',el).classList.toggle('on',full);SND.click()});
  const sl=$('#mh',el);k.on(sl,'input',()=>setT($('#mhv',el),fA(+sl.value)+' ft'));setT($('#mhv',el),fA(+sl.value)+' ft');
  const P=[...Array(240)].map(()=>({a:Math.random()*TAU,r:Math.random()*200,s:Math.random()}));
  k.raf(t=>{const h=+sl.value;let f=RG===40?clamp((h-8000)/(34000-8000),0,1):clamp(.4+.6*(h-8000)/(34000-8000),.4,1);if(full)f=1;fs+=(f-fs)*.08;
    g.clearRect(0,0,640,640);const cx=320,cy=300;g.lineWidth=40;g.strokeStyle='#26dcf2';g.beginPath();g.arc(cx,cy,230,-Math.PI/2,-Math.PI/2+TAU);g.stroke();
    g.strokeStyle='#3dff8f';g.shadowColor='#3dff8f';g.shadowBlur=24;g.beginPath();g.arc(cx,cy,230,-Math.PI/2,-Math.PI/2+TAU*fs);g.stroke();g.shadowBlur=0;
    P.forEach((p,i)=>{p.a+=.004*(1+p.s);const o=i/P.length<fs;g.fillStyle=o?'#3dff8f':'#26dcf2';g.globalAlpha=.7;g.beginPath();g.arc(cx+Math.cos(p.a)*p.r*.9,cy+Math.sin(p.a)*p.r*.9,o?4:3,0,TAU);g.fill()});g.globalAlpha=1;
    g.fillStyle='#000c';g.beginPath();g.arc(cx,cy,120,0,TAU);g.fill();g.fillStyle='#3dff8f';g.font='700 76px "B612 Mono"';g.textAlign='center';g.fillText(Math.round(fs*100)+'%',cx,cy+10);
    g.fillStyle='#9fb0c2';g.font='700 18px B612';g.fillText('bottle oxygen',cx,cy+46);g.fillStyle='#26dcf2';g.fillText(Math.round((1-fs)*100)+'% cabin air',cx,cy+74);
    g.fillStyle='#fff';g.font='700 20px B612';g.fillText(full?'100% LEVER SELECTED':'NORMAL (automix)',cx,600)})},
notes:`PHAK chapter 7 describes the regulator in Figure 7-43. PHAK 7-37: most regulators approved for use up to 40,000 ft give 0 percent cylinder oxygen and 100 percent cabin air at 8,000 ft or below, and the ratio changes to 100 percent oxygen at about 34,000 ft. Most regulators approved up to 45,000 ft start at 40 percent cylinder oxygen and 60 percent cabin air at the lower altitudes.
PHAK 7-38 calls the selector the automix lever: it lets the regulator automatically mix cabin air and oxygen or supply 100 percent oxygen, depending on altitude. AMT 16-10: at approximately 34,000 ft the diluter-demand regulator meters 100 percent oxygen, and the user may select 100 percent at any time. PHAK 7-36 recommends the 100 percent setting at high altitude on demand or pressure-demand systems.
The FAA gives the endpoints; the straight-line blend between 8,000 and 34,000 on the slide is a simplification for teaching.`});

/* ===================== MASKS & CANNULAS ===================== */
const MSK=[['Nasal cannula','More comfortable, but may not give an adequate flow as reliably as masks at higher altitudes. Systems certified above 18,000 ft must use masks (PHAK 7-38).',18000,'#3dff8f','masks on systems certified above 18,000'],
 ['Demand mask (diluter demand)','Tight seal over the face to prevent dilution with outside air; can be used safely up to 40,000 ft (PHAK 7-38).',40000,'#26dcf2','to 40,000'],
 ['Pressure-demand mask','Oxygen under positive pressure; safe above 40,000 ft (PHAK 7-38).',41000,'#ff4fd8','above 40,000']];
S.push({id:'mask',title:'Masks and cannulas',part:'AI.II.N.K3a · Limitations: masks and cannulas · K3c precautions',fx:'bank',scene:['high','strato',.5],el:'K3a K3c',
src:'PHAK FAA-H-8083-25C pp. 7-37 to 7-38, Figure 7-44 · AMT Airframe FAA-H-8083-31B p. 16-19',
html:()=>`<h2 class="t sm">Fit the mask to the <span class="c">altitude</span></h2>
<div class="row"><div class="col" style="width:560px">${slider('kh','Cabin altitude','10000','40000','500','20000',' ft')}<div class="col" id="kl" style="gap:10px"></div></div>
 <div class="col grow"><div class="grid2">${card('Fit and seal','Masks and system must be compatible. Trim beards and mustaches; check the seal on the ground (PHAK 7-38).')}${card('Keep it clean','Wash with mild soap and water, rinse with clear water; inspect mask and tubing for tears, cracks, deterioration (PHAK 7-37, 7-38).')}</div>
 <div class="fig" style="flex:1"><canvas id="kcv"></canvas></div></div></div>`,
init(el,k){const sl=$('#kh',el);const up=()=>{const h=+sl.value;setT($('#khv',el),fA(h)+' ft');$('#kl',el).innerHTML=MSK.map(m=>{const ok=h<=m[2];return `<div class="card" style="padding:12px 18px;opacity:${ok?1:.35};border-color:${ok?m[3]:'#ff4545'}"><h3 style="font-size:22px;color:${ok?m[3]:'#ff4545'}">${ok?'✓':'✕'} ${m[0]} <span class="dim mono" style="font-size:16px">${m[4]}</span></h3><p style="font-size:17px">${m[1]}</p></div>`}).join('')};k.on(sl,'input',up);up();
  const c=$('#kcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  k.raf(t=>{const h=+sl.value;g.clearRect(0,0,W,H);const x0=60,x1=W-20,Y=H/2,X=a=>x0+(a-10000)/30000*(x1-x0);
    MSK.forEach((m,i)=>{const y=40+i*(H-80)/(MSK.length-1);g.strokeStyle=m[3];g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(X(10000),y);g.lineTo(X(m[2]),y);g.stroke();g.fillStyle=m[3];g.font='700 15px B612';g.textAlign='left';g.fillText(m[0],X(10000),y-14)});
    g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(X(h),10);g.lineTo(X(h),H-10);g.stroke();g.fillStyle='#fff';g.font='700 18px "B612 Mono"';g.textAlign='center';g.fillText(fA(h),X(h),H-2)})},
notes:`Matching the mask to the altitude, PHAK 7-38. The most important factor in mask use is that the mask and the oxygen system are compatible; AMT 16-19 adds that masks for each kind of system are made to connect only to the proper hose. Crew masks are fitted with a minimum of leakage and usually contain a microphone; most are oronasal.
Nasal cannula: more comfortable than a mask, but may not provide an adequate flow of oxygen as reliably at higher altitudes; current regulations require aircraft with oxygen systems installed and certified above 18,000 ft to have masks instead of cannulas. Many cannulas have a flow meter in the supply line; check the green flow detector as part of the scan.
Diluter-demand mask: a tight seal, safe up to 40,000 ft; a beard or mustache must be trimmed so it doesn't break the seal, and the fit checked on the ground. Pressure-demand: safe above 40,000 ft. The slider stops at 40,000 ft.
Mask care, PHAK 7-38: wash with a mild soap and water solution and rinse with clear water (with a microphone, use a clean swab instead of running water), then disinfect and air dry. PHAK 7-37: inspect the mask and tubing for tears, cracks or deterioration before flight.`});

/* ===================== PULSE DEMAND & OXIMETER ===================== */
S.push({id:'pulse',title:'Pulse demand and the pulse oximeter',part:'AI.II.N.K3a · Electrical pulse-demand systems · R2 pulse oximeter',fx:'radar',scene:['high','strato',.5],el:'K3a R2',
src:'PHAK FAA-H-8083-25C pp. 7-38 to 7-39, Figures 7-46 and 7-47 · AC 61-107B CHG 1 p. 21 · drawing is an illustration',
html:()=>`<h2 class="t sm">Oxygen only <span class="g">when you breathe in</span></h2>
<div class="row"><div class="col" style="width:600px">${pts(['<b>Electrical pulse-demand</b> detects your inhalation effort and gives oxygen during the initial portion of the inhalation; none is wasted while you exhale (PHAK 7-38).','PHAK: can reduce oxygen use by <b class="g">50 to 85%</b> compared with continuous flow.','An internal <b>barometer</b> raises the dose per pulse as altitude increases.','<b>Pulse oximeter</b>: reads blood oxygen saturation and heart rate at the fingertip, within about 1% of a direct blood measurement (PHAK).','Useful on non-pressurized flights above 12,500 ft, where supplemental oxygen is required (PHAK).','<b class="a">Not the sole indicator</b>: waiting for the saturation to fall before acting may allow impairment (AC 61-107B p. 21).'],'xs')}
 ${slider('ph','Altitude','5000','18000','500','12500',' ft')}</div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="pcv"></canvas></div></div></div>`,
init(el,k){const c=$('#pcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();let uc=0,up=0;
  const sl=$('#ph',el);k.on(sl,'input',()=>{setT($('#phv',el),fA(+sl.value)+' ft');uc=up=0});setT($('#phv',el),fA(+sl.value)+' ft');
  k.raf((t,dt)=>{const h=+sl.value,dose=.5+h/18000;g.clearRect(0,0,W,H);const x0=40,x1=W-30,mid=H*.28,amp=H*.14;
    g.strokeStyle='#26dcf2';g.lineWidth=4;g.beginPath();for(let x=x0;x<=x1;x+=3){const tt=t/1000-(x1-x)/220,ph=((tt/4)%1+1)%1;const y=mid-Math.sin(ph*TAU)*amp;x===x0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke();
    g.fillStyle='#9fb0c2';g.font='700 16px B612';g.fillText('breathing',x0,mid-amp-14);
    for(let x=x0;x<=x1;x+=3){const tt=t/1000-(x1-x)/220,ph=((tt/4)%1+1)%1;if(ph<.12){g.fillStyle='#3dff8f';g.fillRect(x,mid+amp+30-dose*40,3,dose*40)}}
    g.fillStyle='#3dff8f';g.fillText('pulse-demand dose (bigger with altitude)',x0,mid+amp+52);
    const ph=((t/1000/4)%1);uc+=dt;if(ph<.12)up+=dt*dose/.5*.6/1.6;
    const by=H*.72,bw=x1-x0;g.fillStyle='#1b2633';g.fillRect(x0,by,bw,26);g.fillRect(x0,by+60,bw,26);
    g.fillStyle='#ffb21e';g.fillRect(x0,by,bw*Math.min(1,uc/40),26);g.fillStyle='#3dff8f';g.fillRect(x0,by+60,bw*Math.min(1,up/40),26);
    g.fillStyle='#fff';g.font='700 16px B612';g.fillText('continuous flow: oxygen used',x0,by-8);g.fillText('pulse demand: oxygen used',x0,by+52);
    g.textAlign='right';g.fillText('illustration of the 50 to 85% savings range (PHAK)',x1,H-8);g.textAlign='left';if(uc>40){uc=up=0}})},
notes:`PHAK chapter 7, Figure 7-46: electrical pulse-demand systems deliver oxygen by detecting an individual's inhalation effort and providing flow during the initial portion of inhalation, so no oxygen is wasted during the rest of the breathing cycle. PHAK: they can reduce oxygen consumption by 50 to 85 percent compared with continuous flow. Most use an internal barometer to increase the pulse as altitude increases. Move the altitude slider and watch the green pulses grow.
Pulse oximeters, Figure 7-47: a fingertip sensor that reads blood oxygen saturation and heart rate; PHAK says within one percent of directly measured blood oxygen. PHAK recommends them on non-pressurized flights above 12,500 ft where supplemental oxygen is required. AC 61-107B CHG 1 page 21 CAUTION: the FAA cautions against relying on pulse oximeters as the sole indicator of hypoxia, because waiting for the saturation reported by the oximeter to fall before taking action may result in a level of hypoxia sufficient to cause impairment, and because saturation in the finger may not reflect true oxygen availability to the brain when hyperventilation (a response to hypoxia) reduces brain blood flow. It doesn't replace knowing your symptoms; it backs them up.`});

/* ===================== ABO ===================== */
const ABO=[['ABO','Aviator\'s breathing oxygen','Meets or exceeds SAE AS8010, the Aviator\'s Breathing Oxygen Purity Standard; only oxygen that meets it should be used (PHAK 7-37, AC 61-107B p. 33). Tested for water, at most .02 ml per liter, so it can\'t freeze in the small passages of valves and regulators (AMT 16-3).',true],
 ['MED','Medical oxygen','The FAA references in this lesson, AC 61-107B included, do not describe medical oxygen. What they do say: "Not all oxygen in containers is the same" (AMT 16-3); aircraft containers should get oxygen that meets SAE AS8010 (PHAK 7-37), and the cylinder should be marked "Aviator\'s Breathing Oxygen" (AMT 16-3). Check the marking.',null],
 ['IND','Industrial oxygen','The FAA references in this lesson, AC 61-107B included, do not describe industrial oxygen either. Same test: look for the "Aviator\'s Breathing Oxygen" marking and oxygen meeting SAE AS8010 (AMT 16-3, PHAK 7-37, AC 61-107B p. 33).',null]];
S.push({id:'abo',title:'Aviator\'s breathing oxygen',part:'AI.II.N.K3b · Differences between and identification of “aviator’s breathing oxygen” and other types of oxygen',fx:'scan',scene:['high','strato',.45],el:'K3b',
src:'AC 61-107B CHG 1 p. 33 · PHAK FAA-H-8083-25C p. 7-37 · AMT Airframe FAA-H-8083-31B pp. 16-3, 16-4 (Figure 16-4), 16-6, 16-17',
html:()=>`<h2 class="t sm">Oxygen is not <span class="r">just</span> oxygen</h2>
<div class="row"><div class="col" style="width:640px"><p class="quote in">"Not all oxygen in containers is the same. Aviator\'s breathing oxygen is tested for the presence of water."<small>AMT Airframe Handbook FAA-H-8083-31B, p. 16-3</small></p>
 <div class="card in d2" id="acap" style="min-height:220px"><h3>Pick a cylinder</h3><p>What do the FAA references say about each one?</p></div>
 <div class="card in d3" style="border-color:#26dcf288"><h3 class="c">Identify it</h3><p style="font-size:20px">The words <b>"Aviator's Breathing Oxygen"</b> should be marked clearly on any cylinder that holds it (AMT 16-3, Figure 16-4). Use only oxygen meeting <b>SAE AS8010</b> (PHAK 7-37, AC 61-107B p. 33). Color is not proof: most cylinders are green, but yellow and other colors are used (AMT 16-6).</p></div></div>
 <div class="col grow" style="flex-direction:row;gap:26px">${FIG('amt-fig16-4-abo-cylinder.webp','Green oxygen cylinder labeled Aviator\'s Breathing Oxygen Only, Use No Oil','<b>Figure 16-4.</b> "Aviator\'s breathing oxygen" is marked on all oxygen cylinders designed for this purpose. AMT Airframe FAA-H-8083-31B p. 16-4',320,520)}<div class="fig" style="flex:1"><canvas id="acv"></canvas></div></div></div>`,
init(el,k){const c=$('#acv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();let S=-1,anim=0;
  const hit=[];k.on(c,'pointerdown',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;const i=Math.floor(x/(W/3));if(i>=0&&i<3){S=i;anim=0;const a=ABO[i];$('#acap',el).innerHTML=`<h3 class="${a[3]?'g':'a'}">${a[3]?'✓':'?'} ${a[1]}</h3><p>${a[2]}</p>`;a[3]?SND.chime():SND.click()}});
  k.raf((t,dt)=>{anim=Math.min(1,anim+dt*2);g.clearRect(0,0,W,H);ABO.forEach((a,i)=>{const cx=W/6+i*W/3,top=H*.18,bot=H*.82,sel=S===i;
    g.save();g.translate(cx,(top+bot)/2);if(sel)g.scale(1+.06*anim,1+.06*anim);g.translate(-cx,-(top+bot)/2);
    g.fillStyle=sel?(a[3]?'#0d2a1a':'#2a1d08'):'#141b24';g.strokeStyle=sel?(a[3]?'#3dff8f':'#ffb21e'):'#5b6878';g.lineWidth=4;g.beginPath();g.roundRect?g.roundRect(cx-60,top+40,120,bot-top-40,48):g.rect(cx-60,top+40,120,bot-top-40);g.fill();g.stroke();
    g.fillStyle='#333';g.fillRect(cx-16,top,32,44);g.fillStyle='#fff';g.font='700 30px "B612 Mono"';g.textAlign='center';g.fillText(a[0],cx,(top+bot)/2+10);g.font='15px B612';g.fillStyle='#9fb0c2';g.fillText(a[1],cx,bot+30);
    if(sel){g.fillStyle=a[3]?'#3dff8f':'#ffb21e';g.font='700 64px B612';g.fillText(a[3]?'✓':'?',cx,top-10)}g.restore()});
    g.fillStyle='#7d8898';g.font='16px B612';g.textAlign='center';g.fillText('tap a cylinder',W/2,H-6)})},
notes:`K3b: differences between and identification of aviator's breathing oxygen and other types of oxygen.
Difference. AMT 16-3: not all oxygen in containers is the same. Aviator's breathing oxygen is tested for the presence of water, to avoid it freezing in the small passageways of valves and regulators, where ice could stop the oxygen when it's needed; aircraft often operate in subzero temperatures. The water level should be a maximum of .02 ml per liter of oxygen. PHAK 7-37: containers should be supplied with oxygen that meets or exceeds SAE AS8010, the Aviator's Breathing Oxygen Purity Standard.
Identification. AMT 16-3 and Figure 16-4: the words Aviator's Breathing Oxygen should be marked clearly on any cylinder containing oxygen for this purpose. AMT 16-6: most cylinders are painted green, but yellow and other colors may be used, so color alone doesn't identify it. AMT 16-17: when servicing from a cart, be sure all cylinders on the cart are aviator's breathing oxygen.
AC 61-107B CHG 1 page 33, the AC the ACS lists for this task: only oxygen that meets or exceeds SAE International Aerospace Standard AS8010 (as revised), Aviator's Breathing Oxygen Purity Standard, should be used; periodic inspection and servicing should be done by a certified maintenance provider, found at some fixed base operations and terminal complexes.
None of the FAA sources in this lesson, AC 61-107B included, describes medical or industrial grades, so the slide makes no claim about them (amber question mark); the teaching point is what the sources do say: use oxygen marked as aviator's breathing oxygen that meets SAE AS8010.`});

/* ===================== PRECAUTIONS + PRICE ===================== */
const PRICE=[['1','Supply','Available supply and oxygen quantity. A cold cylinder reads lower without losing oxygen (PHAK 7-37).'],['2','Mask & tubing','With clean hands: inspect mask and tubing for tears, cracks, or deterioration (PHAK 7-37).'],['3','Regulator','Valve and lever condition and positions (PHAK 7-37).'],['4','Gauges & flow','Location and functioning of pressure gauges, flow indicators, and connections (PHAK 7-37).'],['5','Don & test','Don the mask and test the system; the oxygen must be readily accessible (PHAK 7-37).'],['6','Shut off','After any oxygen use, verify all components and valves are shut off (PHAK 7-37).']];
S.push({id:'price',title:'Precautions: inspect and test before flight',part:'AI.II.N.K3c · Operational factors, including: c. Precautions when using supplemental oxygen systems',fx:'pan',scene:['high','strato',.45],el:'K3c',
src:'PHAK FAA-H-8083-25C pp. 7-37 to 7-39 · AFH FAA-H-8083-3C p. 15-15 (functional test of the oxygen system)',
html:()=>`<h2 class="t sm">Before each flight: <span class="g">inspect and test</span> all oxygen equipment</h2>
<div class="row"><div class="col" style="width:880px"><div style="display:flex;gap:14px">${PRICE.map(([l,h],i)=>`<button class="card" data-pr="${i}" style="flex:1;cursor:pointer;text-align:center;padding:18px 8px"><div class="read" style="font-size:84px;line-height:1;color:#334052;transition:color .3s" id="prl${i}">${l}</div><div style="font-size:19px;font-weight:700;margin-top:8px">${h}</div></button>`).join('')}</div>
 <div class="card" id="prcap" style="min-height:120px"><p>Tap each item, or run the check. PHAK 7-37: "Before each flight, the pilot should thoroughly inspect and test all oxygen equipment."</p></div><div class="ctl"><button class="btn" id="prgo">Run the check</button></div></div>
 <div class="col grow">${pts(['<b>No oils or greases</b> on valves and fittings: they may ignite if exposed to oxygen (PHAK 7-37).','<b>No smoking</b> during any kind of oxygen equipment use (PHAK 7-37).','<b>Mask and system compatible</b>; beards and mustaches trimmed and the seal checked on the ground (PHAK 7-38).','<b>Keep masks clean</b>: mild soap and water, rinse, disinfect, air dry (PHAK 7-38).','<b>Cannula flow detector</b> in the regular scan (PHAK 7-38).','High-altitude training adds a <b>functional test</b>: supply and pressure, regulator, flow, mask fit, mask microphone (AFH 15-15).'],'xs')}</div></div>`,
init(el,k){const sel=i=>{$$('[id^=prl]',el).forEach((x,j)=>{if(j<=i)x.style.color='#3dff8f'});$('#prcap',el).innerHTML=`<h3 class="g">${PRICE[i][0]} · ${PRICE[i][1]}</h3><p>${PRICE[i][2]}</p>`;SND.click()};
  $$('[data-pr]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.pr)));
  k.on($('#prgo',el),'click',()=>{$$('[id^=prl]',el).forEach(x=>x.style.color='#334052');PRICE.forEach((_,i)=>k.after(i*1100+200,()=>sel(i)));k.after(5800,()=>SND.chime())})},
notes:`K3c: precautions when using supplemental oxygen systems. PHAK 7-37: before each flight, the pilot should thoroughly inspect and test all oxygen equipment: available supply, an operational check of the system, and assurance that the supplemental oxygen is readily accessible. With clean hands, inspect the mask and tubing for tears, cracks or deterioration; the regulator for valve and lever condition and positions; oxygen quantity; and the location and functioning of pressure gauges, flow indicators and connections. Don the mask and test the system. After any oxygen use, verify that all components and valves are shut off.
Fire precautions, PHAK 7-37: materials that are nearly fireproof in ordinary air may be susceptible to combustion in oxygen; oils and greases may ignite and can't be used to seal valves and fittings; smoking during any kind of oxygen equipment use is prohibited.
Mask precautions, PHAK 7-38: mask and system compatible, beards and mustaches trimmed, fit checked on the ground, masks kept clean. AFH 15-15 lists a functional test of the oxygen system for high-altitude flight training: supply and pressure, regulator operation, oxygen flow, mask fit, and communication through the mask microphone.`});


S.push(divider(4,'Risk &','Skills','Four risks: flying high, using oxygen, carrying a high-pressure bottle, and fire. Three skills: brief it, run it, and figure out how much you need.','R1 R2 R3 R4 S1 S2 S3',['high','strato',.6],'d4'));

/* ===================== R1 / R2 ===================== */
const HZN=[['R1','Hypoxia creeps in','Effects are "usually quite difficult to recognize, especially when they occur gradually" (AIM 8-1-2a(5)).','Undetected impairment; a false sense of security (PHAK 17-4).','Fly the FAA recommendation (10,000 ft day / 5,000 ft night), not just the legal floor (AIM 8-1-2a(6)). Pulse oximeter above 12,500 ft (PHAK 7-39).'],
 ['R1','Night vision','Night vision deteriorates at a cabin pressure altitude as low as 5,000 ft (AIM 8-1-2a(2)).','Missed traffic, terrain, lights.','Oxygen above 5,000 ft at night (AIM 8-1-2a(6), AFH 11-4).'],
 ['R1','Lowered tolerance','Carbon monoxide, anemia, medications, alcohol, heat, cold, fever and anxiety lower the altitude where hypoxia hits (AIM 8-1-2a(4)).','Hypoxia below the altitude you expected.','Heed the factors that reduce tolerance to altitude (AIM 8-1-2a(6)); IMSAFE before flight (AIM 8-1-1i).'],
 ['R1','Winds and turbulence aloft','Jet streams from around FL200 to FL450 (AWH 9-5); clear air turbulence normally above 15,000 ft, frequently without visual clues (AWH 19-6).','Groundspeed, fuel and turbulence surprises.','Brief winds and clear air turbulence for the planned altitude; both are in the FAA high-altitude ground training outline (AFH 15-14).'],
 ['R2','Running out of oxygen','The gauge reads lower when the bottle is cold (PHAK 7-37); one bottle may feed 2 to 4 people (AMT 16-6); pulse-demand units raise the dose with altitude (PHAK 7-39).','Hypoxia with no supply left.','Determine the quantity before flight (S3); check supply and quantity before each flight (PHAK 7-37).'],
 ['R2','Mask or cannula not delivering','Cannulas may not give an adequate flow as reliably as masks at higher altitudes; a beard or mustache can break a mask seal (PHAK 7-38).','On oxygen but still hypoxic.','Masks on systems above 18,000 ft; trim facial hair, check fit on the ground; scan the flow indicator; pulse oximeter (PHAK 7-38, 7-39).'],
 ['R2','Hyperventilation','At higher altitudes, with or without oxygen, a pilot may tend to breathe more rapidly than normal; symptoms are similar to hypoxia (PHAK 17-4, 17-5).','Misdiagnosis, wrong fix.','On oxygen? Set the regulator to 100% and check the system first (AIM 8-1-3c); then slow the breathing, talk aloud (PHAK 17-5).']];
S.push({id:'r1',title:'R1 and R2: flying high, breathing bottled',part:'AI.II.N.R1 High altitude flight. · AI.II.N.R2 Use of supplemental oxygen.',fx:'radar',scene:['high','strato',.55],el:'R1 R2',
src:'AIM 8-1-1i, 8-1-2a, 8-1-3c · PHAK FAA-H-8083-25C pp. 7-37 to 7-39, 17-4 to 17-5 · AMT Airframe p. 16-6 · AFH FAA-H-8083-3C pp. 11-4, 15-14 · AWH FAA-H-8083-28B pp. 9-5, 19-6 · RMH FAA-H-8083-2A p. 8-1 (3P)',
html:()=>`<h2 class="t sm">Perceive · <span class="c">Process</span> · <span class="g">Perform</span></h2>
<div class="row"><div class="col" style="width:520px;gap:8px">${HZN.map((h,i)=>`<button class="btn" data-h="${i}" style="text-align:left;display:flex;justify-content:space-between;font-size:21px"><span>${h[1]}</span><span class="dim" style="font-size:16px">${h[0]}</span></button>`).join('')}</div>
 <div class="col grow"><div class="grid3" style="flex:1">${[['Perceive','the hazard','cy','hp'],['Process','the risk','am','hr'],['Perform','risk management','gn','hm']].map(([a,b,c,i])=>`<div class="card" style="display:flex;flex-direction:column;gap:10px;border-top:4px solid var(--${c})"><h3 style="font-size:30px;color:var(--${c})">${a}</h3><div class="dim" style="font-size:18px">${b}</div><p id="${i}" style="font-size:22px"></p></div>`).join('')}</div></div></div>`,
init(el,k){const sel=i=>{const h=HZN[i];$$('[data-h]',el).forEach(b=>b.classList.toggle('on',+b.dataset.h===i));['hp','hr','hm'].forEach((id,j)=>{const p=$('#'+id,el);p.style.opacity=0;p.textContent=h[j+2];p.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:400,delay:j*180,fill:'forwards'})});SND.click()};
  $$('[data-h]',el).forEach(b=>k.on(b,'click',()=>sel(+b.dataset.h)));sel(0)},
notes:`R1 high altitude flight and R2 use of supplemental oxygen, taught with the Risk Management Handbook's 3P model (RMH 8-1): perceive the hazard, process the risk, perform risk management.
R1 hazards. Hypoxia is usually quite difficult to recognize, especially when gradual (AIM 8-1-2a(5)); night vision deteriorates as low as 5,000 ft (AIM 8-1-2a(2)); carbon monoxide, anemia, medications, alcohol, heat, cold, fever and anxiety lower your tolerance (AIM 8-1-2a(4)); and the weather aloft: jet streams from around FL200 to FL450 (AWH 9-5), clear air turbulence normally above 15,000 ft and frequently without visual clues (AWH 19-6). The AFH 15-14 high-altitude ground training outline lists winds and clear air turbulence.
R2 hazards. Running out of oxygen; a cannula or mask that isn't delivering (PHAK 7-38); and hyperventilation, which PHAK 17-4 to 17-5 says can look like hypoxia; if on oxygen, check the equipment and flow rate first, then slow the breathing.
The teaching line: 91.211 is the legal floor; the AIM recommendation is the operating standard to teach.`});

/* ===================== R3 COMPRESSED GAS ===================== */
S.push({id:'r3',title:'R3: a bottle is stored energy',part:'AI.II.N.R3 · Management of compressed gas containers.',fx:'pan',scene:['cruise','dusk',.45],el:'R3',
src:'PHAK FAA-H-8083-25C pp. 7-37, 7-39 to 7-40 · AMT Airframe FAA-H-8083-31B pp. 16-6 to 16-7, 16-17 · AC 61-107B CHG 1 pp. 33 to 34 · gauge reading calculated: pressure varies directly with temperature at constant volume (PHAK 7-37)',
html:()=>`<h2 class="t sm">Cold bottle, <span class="c">low reading</span>, same oxygen</h2>
<div class="row"><div class="col" style="width:600px">${slider('gt','Cylinder temperature','-20','100','1','70',' °F')}
 <div class="card"><p style="font-size:20px">A cylinder filled to <b>1,800 psi at 70 °F</b> (example) holds the same oxygen when cold, but the gauge reads lower. PHAK 7-37: the drop "may be due to the container being stored in an unheated area of the aircraft rather than an actual depletion."</p></div>
 ${pts(['Containers marked with their <b>psi tolerance</b> before filling (PHAK 7-37).','Built to <b>DOT</b> specifications and <b>hydrostatically tested</b> periodically; dates stamped near the neck (AMT 16-6).','Considered <b>empty below 50 psi</b> (AMT 16-6).','Portable equipment must be <b>readily accessible</b> in flight (PHAK 7-37) and the container <b>fastened securely</b> before flight (AC 61-107B p. 33); a padded case can strap to a seat back (AMT 16-7).','Servicing: outside hangars, not during fueling, no passengers aboard (PHAK 7-39, 7-40); refill cart grounded to the aircraft (AMT 16-17).'],'xs')}</div>
 <div class="col grow" style="align-items:center"><div class="fig" style="width:600px;height:600px;flex:none"><canvas id="gcv" style="width:600px;height:600px"></canvas></div></div></div>`,
init(el,k){const c=$('#gcv',el),g=c.getContext('2d');c.width=600;c.height=600;const sl=$('#gt',el);let ps=1800;
  const up=()=>setT($('#gtv',el),sl.value+' °F');k.on(sl,'input',up);up();
  const M=[...Array(160)].map(()=>({x:Math.random(),y:Math.random(),vx:Math.random()-.5,vy:Math.random()-.5}));
  k.raf((t,dt)=>{const T=+sl.value,p=1800*(T+459.67)/(70+459.67);ps+=(p-ps)*.1;g.clearRect(0,0,600,600);
    const bx=80,by=120,bw=170,bh=440;g.fillStyle='#0d2a1a';g.strokeStyle='#3dff8f';g.lineWidth=5;g.beginPath();g.roundRect?g.roundRect(bx,by,bw,bh,70):g.rect(bx,by,bw,bh);g.fill();g.stroke();g.fillStyle='#333';g.fillRect(bx+bw/2-18,by-40,36,44);
    const sp=.3+.7*(T+20)/120;M.forEach(m=>{m.x+=m.vx*dt*sp*.6;m.y+=m.vy*dt*sp*.6;if(m.x<0||m.x>1)m.vx*=-1;if(m.y<0||m.y>1)m.vy*=-1;m.x=clamp(m.x,0,1);m.y=clamp(m.y,0,1);g.fillStyle='#3dff8f';g.fillRect(bx+14+m.x*(bw-28),by+20+m.y*(bh-40),4,4)});
    const gx=420,gy=230,R=140;g.fillStyle='#000';g.beginPath();g.arc(gx,gy,R,0,TAU);g.fill();g.strokeStyle='#cfd8e2';g.lineWidth=4;g.stroke();
    for(let v=0;v<=2400;v+=200){const a=(-225+v/2400*270)*D,r1=R-8,r2=v%400?R-20:R-30;g.strokeStyle='#cfd8e2';g.lineWidth=v%400?2:4;g.beginPath();g.moveTo(gx+Math.cos(a)*r1,gy+Math.sin(a)*r1);g.lineTo(gx+Math.cos(a)*r2,gy+Math.sin(a)*r2);g.stroke();
      if(!(v%400)){g.fillStyle='#cfd8e2';g.font='700 16px B612';g.textAlign='center';g.fillText(v,gx+Math.cos(a)*(R-50),gy+Math.sin(a)*(R-50)+6)}}
    const a=(-225+ps/2400*270)*D;g.strokeStyle='#ff4545';g.lineWidth=6;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx+Math.cos(a)*(R-24),gy+Math.sin(a)*(R-24));g.stroke();g.fillStyle='#ff4545';g.beginPath();g.arc(gx,gy,10,0,TAU);g.fill();
    g.fillStyle='#fff';g.font='700 34px "B612 Mono"';g.fillText(Math.round(ps)+' psi',gx,gy+R+50);g.fillStyle='#3dff8f';g.font='700 20px B612';g.fillText('oxygen in the bottle: unchanged',gx,gy+R+86);
    g.fillStyle='#9fb0c2';g.font='16px B612';g.fillText('PSI',gx,gy+40)})},
notes:`R3: management of compressed gas containers. PHAK 7-37: aircraft oxygen is usually stored at 1,800 to 2,200 psi; when the temperature around a cylinder decreases, its pressure decreases, because pressure varies directly with temperature at constant volume. A drop in indicated pressure may be due to the container being stored in an unheated area rather than an actual depletion. Drag the temperature: the gauge moves, the molecules slow down, and the amount of oxygen doesn't change. The gauge number is calculated (pressure proportional to absolute temperature) from a 1,800 psi fill at 70 degrees F, an example value.
Containers. PHAK 7-37: high-pressure containers should be marked with the psi tolerance before filling to that pressure. AMT 16-6: cylinders are certified to DOT specifications and must be hydrostatically tested periodically; most have a limited service life; test dates are stamped near the neck; a cylinder is considered empty below 50 psi so that moist air can't enter it. AMT 16-7: a padded carrying case can be strapped to the back of a seat. PHAK 7-37: portable equipment must be readily accessible during flight. AC 61-107B CHG 1 page 33: portable equipment usually consists of a container, regulator, mask outlet and pressure gauge; the container should be fastened securely in the aircraft before flight; a drop in indicated pressure can mean the oxygen has merely compacted in the cold, not necessarily a leak. Page 34: a certified maintenance provider must inspect the aircraft system, and a DOT-approved facility must hydrostatic test the oxygen bottles, before use.
Servicing, PHAK 7-39 to 7-40: consult the service manual; service only outside the hangars; personal cleanliness; installed tanks usually need two people; not during fueling or near ignition sources; not with passengers on board. AMT 16-17: valves opened slowly, filling done slowly to avoid overheating, and the refill cart grounded to the aircraft.`});

/* ===================== R4 COMBUSTION ===================== */
S.push({id:'r4',title:'R4: oxygen makes everything burn',part:'AI.II.N.R4 · Combustion hazards in an oxygen-rich environment.',fx:'redx',scene:['cruise','night',.5],el:'R4',
src:'PHAK FAA-H-8083-25C pp. 7-37, 7-39 · AMT Airframe FAA-H-8083-31B pp. 16-3, 16-20 · AC 61-107B CHG 1 pp. 33 to 34, 38 · flame model is an illustration',
html:()=>`<h2 class="t sm">Oxygen doesn't burn. <span class="r">Everything near it burns easier.</span></h2>
<div class="row"><div class="col" style="width:600px">${slider('fo','Oxygen in the air around the fitting','21','100','1','21','%')}
 <div class="ctl"><button class="btn bad" id="foil">Grease the fitting</button><button class="btn" id="fsm">Light a cigarette</button><button class="btn" id="frs">Reset</button></div>
 ${pts(['Oxygen itself does not burn, but pure oxygen <b>combines violently with petroleum products</b> (AMT 16-3).','Materials nearly fireproof in ordinary air <b>may be susceptible to combustion in oxygen</b> (PHAK 7-37).','<b>Oils and greases</b> may ignite if exposed to oxygen: never on valves and fittings (PHAK 7-37).','<b>No smoking</b> during any kind of oxygen equipment use (PHAK 7-37).','Wash dirt, oil, grease, <b>lip salves and hair oil</b> off hands before working around oxygen (PHAK 7-39).','<b>Fire in flight at high altitude</b>: immediate descent to an altitude that does not require oxygen; follow the AFM (AC 61-107B p. 38).'],'xs')}</div>
 <div class="col grow"><div class="fig" style="flex:1"><canvas id="fcv"></canvas></div></div></div>`,
init(el,k){const c=$('#fcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  const sl=$('#fo',el);let oil=false,cig=false,P=[];const up=()=>setT($('#fov',el),sl.value+'%');k.on(sl,'input',up);up();
  k.on($('#foil',el),'click',()=>{oil=true;SND.bang()});k.on($('#fsm',el),'click',()=>{cig=true;SND.hiss()});k.on($('#frs',el),'click',()=>{oil=cig=false;sl.value=21;up();P=[]});
  k.raf((t,dt)=>{const o=+sl.value/100,fire=(oil&&o>.3)||cig,inten=fire?clamp((o-.15)/.85,0,1)*(oil?1.4:1):0;g.clearRect(0,0,W,H);
    const fx=W*.5,fy=H*.7;g.fillStyle='#5b6878';g.fillRect(fx-120,fy,240,40);g.fillStyle='#cfd8e2';g.fillRect(fx-30,fy-30,60,30);g.fillStyle='#8d9aab';g.font='700 16px B612';g.textAlign='center';g.fillText('oxygen fitting',fx,fy+64);
    if(oil){g.fillStyle='#c9a227';g.beginPath();g.ellipse(fx+10,fy-30,22,9,0,0,TAU);g.fill()}
    if(cig){g.fillStyle='#eee';g.fillRect(fx-150,fy-60,70,10);g.fillStyle='#ff6a3d';g.fillRect(fx-84,fy-60,6,10)}
    for(let i=0;i<Math.round(inten*24);i++)P.push({x:fx+(Math.random()-.5)*60*inten+(cig&&!oil?-80:0),y:fy-36,vx:(Math.random()-.5)*40,vy:-(120+Math.random()*260)*(.5+inten),l:1,s:10+Math.random()*30*inten});
    P.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*(1.2-inten*.4);p.s*=.995});P=P.filter(p=>p.l>0);
    g.globalCompositeOperation='lighter';P.forEach(p=>{const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s);gr.addColorStop(0,`rgba(255,${200+inten*55},${120+inten*120},${p.l*.6})`);gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.fillRect(p.x-p.s,p.y-p.s,p.s*2,p.s*2)});g.globalCompositeOperation='source-over';
    g.fillStyle=fire?'#ff4545':'#3dff8f';g.font='700 26px "B612 Mono"';g.fillText(fire?(inten>.6?'FIRE · VIOLENT':'FIRE'):'no ignition source',fx,60);
    if(o>.21){const a=g.createRadialGradient(fx,fy-30,10,fx,fy-30,260);a.addColorStop(0,`rgba(61,255,143,${(o-.21)*.4})`);a.addColorStop(1,'rgba(61,255,143,0)');g.fillStyle=a;g.fillRect(fx-260,fy-290,520,520)}})},
notes:`R4: combustion hazards in an oxygen-rich environment. AMT 16-3: oxygen itself does not burn, because it does not combine with itself, but pure oxygen combines violently with petroleum products. PHAK 7-37: pilots should be aware of the danger of fire when using oxygen; materials that are nearly fireproof in ordinary air may be susceptible to combustion in oxygen; oils and greases may ignite if exposed to oxygen and cannot be used for sealing valves and fittings; smoking during any kind of oxygen equipment use is prohibited. PHAK 7-39: oxygen under pressure creates spontaneous results when brought in contact with petroleum products; wash dirt, oil and grease, including lip salves and hair oil, from your hands, and keep clothing and tools free of oil, grease and dirt.
AC 61-107B CHG 1 pages 33 to 34 repeats the fire risk (materials nearly fireproof in ordinary air may burn in oxygen; no oils or greases on valves and fittings; smoking during the use of any oxygen equipment strictly forbidden), and page 38: because of the highly combustible composition of oxygen, if a fire breaks out during a flight at high altitude, initiate an immediate descent to an altitude that does not require oxygen and follow the AFM procedures.
AMT 16-20, for maintenance: absolutely no smoking or open flames within a minimum of 50 ft of the work area, an adequate fire extinguisher on hand, NO SMOKING placards posted.
Demo: raise the oxygen concentration around the fitting, then grease the fitting or light a cigarette. The flame model is an illustration; the rule isn't.`});

/* ===================== S1 BRIEFING ===================== */
const BRF=[['Where it is','Show where the oxygen equipment is and how to reach it: it must be readily accessible in flight (PHAK 7-37).'],['How to put it on','Mask or cannula placement and fit; a mask must seal, so check it on the ground (PHAK 7-38).'],['How to know it\'s working','The flow indicator or green flow detector (PHAK 7-38), or the reservoir bag filling on a continuous-flow mask.'],['When we\'ll use it','This flight\'s plan against 91.211 and the FAA recommendation: above 10,000 ft by day, 5,000 ft at night (AIM 8-1-2a(6)).'],['What hypoxia feels like','Headache, dizziness, tingling, drowsiness, euphoria (PHAK 17-4). Tell me right away if you notice it in yourself or anyone.'],['No smoking, no oil','No smoking during any oxygen use; no oil, grease or lip salve on the equipment (PHAK 7-37, 7-39).'],['After use','Everything shut off: all components and valves (PHAK 7-37).']];
S.push({id:'s1',title:'S1: the oxygen briefing',part:'AI.II.N.S1 · Provide an adequate briefing on use of supplemental oxygen equipment.',fx:'pan',scene:['cruise','dusk',.4],el:'S1',
src:'FAA-S-ACS-25 AI.II.N.S1 · PHAK FAA-H-8083-25C pp. 7-37 to 7-39, 17-4 · AIM 8-1-2a(6) · the seven-point outline is an instructor\'s order, not an FAA list',
html:()=>`<h2 class="t sm">Brief it like they've <span class="g">never seen one</span></h2>
<div class="row"><div class="col" style="width:820px;gap:7px">${BRF.map((b,i)=>`<div class="card brf" data-b="${i}" style="padding:8px 18px;display:flex;gap:18px;align-items:center;opacity:.3;transition:all .4s"><span class="read g" style="font-size:34px;width:44px">${i+1}</span><div><h3 style="font-size:21px;margin:0">${b[0]}</h3><p style="font-size:17px">${b[1]}</p></div></div>`).join('')}</div>
 <div class="col grow"><div class="ctl"><button class="btn" id="bgo">▶ Deliver the briefing</button><button class="btn" id="bspk">🔊 Speak it</button></div><div class="fig" style="flex:1"><canvas id="bcv"></canvas></div></div></div>`,
init(el,k){let cur=-1;const show=i=>{cur=i;$$('.brf',el).forEach((b,j)=>{b.style.opacity=j<=i?1:.3;b.style.borderColor=j===i?'#3dff8f':''})};
  k.on($('#bgo',el),'click',()=>{show(-1);BRF.forEach((_,i)=>k.after(i*1400+100,()=>{show(i);SND.click()}))});
  k.on($('#bspk',el),'click',()=>{SND.speak(BRF.map(b=>b[0]+'. '+b[1]).join(' '))});$$('.brf',el).forEach(b=>k.on(b,'click',()=>show(+b.dataset.b)));show(BRF.length-1);
  const c=$('#bcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  k.raf(t=>{g.clearRect(0,0,W,H);const cx=W/2,cy=H*.45,br=.5+.5*Math.sin(t/800);
    g.fillStyle='#1b2a3c';g.beginPath();g.ellipse(cx,cy,110,140,0,0,TAU);g.fill();
    if(cur>=1){g.strokeStyle='#3dff8f';g.lineWidth=5;g.beginPath();g.moveTo(cx-90,cy+10);g.quadraticCurveTo(cx,cy+60,cx+90,cy+10);g.stroke();g.fillStyle='#3dff8f';g.beginPath();g.ellipse(cx,cy+40,14,7,0,0,TAU);g.fill()}
    if(cur>=2){g.fillStyle=`rgba(61,255,143,${.4+.6*br})`;g.beginPath();g.arc(cx+150,cy+120,16,0,TAU);g.fill();g.fillStyle='#9fb0c2';g.font='700 15px B612';g.textAlign='center';g.fillText('flow indicator',cx+150,cy+160)}
    if(cur>=5){g.strokeStyle='#ff4545';g.lineWidth=6;g.beginPath();g.arc(cx-160,cy-120,34,0,TAU);g.moveTo(cx-184,cy-144);g.lineTo(cx-136,cy-96);g.stroke();g.fillStyle='#ff4545';g.font='700 14px B612';g.fillText('NO SMOKING',cx-160,cy-70)}
    g.fillStyle='#cfd8e2';g.font='700 18px B612';g.textAlign='center';g.fillText(cur<0?'press Deliver the briefing':BRF[cur][0],cx,H-20)})},
notes:`S1: provide an adequate briefing on use of supplemental oxygen equipment. The ACS doesn't script the briefing; each of the seven points comes from the FAA material, in an order that works for a passenger who has never seen the equipment.
Where it is: PHAK 7-37, portable equipment must be readily accessible during flight. How to put it on: PHAK 7-38, the mask must fit the user with a minimum of leakage; trim facial hair; check the seal on the ground. How to know it's working: PHAK 7-38, the green flow detector on a cannula, or the reservoir bag on a continuous-flow mask. When we'll use it: 91.211 and AIM 8-1-2a(6). What hypoxia feels like: PHAK 17-4 symptoms. No smoking and no oil: PHAK 7-37 and 7-39. After use: PHAK 7-37, verify all components and valves are shut off.
Press Deliver the briefing to walk through it, or Speak it to hear it read aloud.`});

/* ===================== S2 OPERATE ===================== */
S.push({id:'s2',title:'S2: run a portable system',part:'AI.II.N.S2 · Operate or simulate operation of the installed or portable oxygen equipment in the aircraft, if installed or available.',fx:'boot',scene:['cruise','dusk',.45],el:'S2',
src:'AMT Airframe FAA-H-8083-31B pp. 16-7 to 16-8, Figures 16-11 and 16-12 (operation placard) · PHAK FAA-H-8083-25C pp. 7-37 to 7-38 · generic portable system: follow the manufacturer\'s instructions',
html:()=>`<h2 class="t sm">Valve open, <span class="c">connect</span>, <span class="g">set to altitude</span>, check flow</h2>
<div class="row"><div class="col" style="width:560px;gap:10px">
 ${[['v','1 · Open the supply cylinder valve','Read the pressure gauge (AMT Fig. 16-11, 16-12)'],['d','2 · Connect and put on the mask or cannula','Masks on systems certified above 18,000 ft (PHAK 7-38)'],['f','3 · Turn the regulator up to flight altitude','Manual regulators are adjusted as altitude changes (AMT 16-7)'],['i','4 · Check the flow indicator','Part of the regular scan (PHAK 7-38)'],['x','5 · Turn it off before disconnecting','Then verify all components and valves are off (AMT Fig. 16-12, PHAK 7-37)']].map(([k2,h,p])=>`<button class="btn" data-o="${k2}" style="text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 18px"><span style="font-size:21px">${h}</span><span class="dim" style="font-size:15px;font-weight:400">${p}</span></button>`).join('')}
 ${slider('oa','Planned altitude','8000','18000','1000','12000',' ft')}<div id="omsg" class="card" style="padding:12px 18px;min-height:60px"></div></div>
 <div class="col grow" style="flex-direction:row;gap:26px">${FIG('amt-fig16-12-regulator.webp','Manual continuous-flow oxygen regulator panel with supply and pressure gauges, an adjust-to-altitude knob, and an operation placard','<b>Figure 16-12.</b> A manual continuous flow oxygen system may have a regulator that is adjusted by the pilot as altitude varies. AMT Airframe FAA-H-8083-31B p. 16-8',380,0)}<div class="fig" style="flex:1"><canvas id="ocv"></canvas></div></div></div>`,
init(el,k){const c=$('#ocv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();
  const st={v:0,f:0,d:0,i:0,x:0};let gp=0,set=0,blink=0;const msg=m=>$('#omsg',el).innerHTML=m;msg('<p>Step 1: open the valve.</p>');
  const order=['v','d','f','i','x'];
  $$('[data-o]',el).forEach(b=>k.on(b,'click',()=>{const s=b.dataset.o,i=order.indexOf(s);if(i>0&&!st[order[i-1]]){msg(`<p class="r">Do step ${i} first.</p>`);SND.alert();return}
    st[s]=1;b.classList.add('on');SND.click();
    if(s==='v')msg('<p>Gauge reads <b>1,800 psi</b>. Enough for the flight? That\'s S3.</p>');
    if(s==='f'){set=+$('#oa',el).value;msg(`<p>Regulator set to <b>${fA(set)} ft</b>.</p>`)}
    if(s==='d')msg('<p>Mask or cannula connected and on.</p>');
    if(s==='i')msg('<p class="g">Indicator shows steady flow. You\'re on oxygen.</p>');
    if(s==='x'){msg('<p class="g">Turned off before disconnecting; all components and valves verified off.</p>');SND.chime()}}));
  k.on($('#oa',el),'input',()=>setT($('#oav',el),fA(+$('#oa',el).value)+' ft'));setT($('#oav',el),fA(+$('#oa',el).value)+' ft');
  k.raf((t,dt)=>{const open=st.v&&!st.x;gp+=((open?1800:0)-gp)*Math.min(1,dt*3);g.clearRect(0,0,W,H);
    const bx=W*.1,by=H*.25,bw=120,bh=H*.6;g.fillStyle='#0d2a1a';g.strokeStyle='#3dff8f';g.lineWidth=4;g.beginPath();g.roundRect?g.roundRect(bx,by,bw,bh,50):g.rect(bx,by,bw,bh);g.fill();g.stroke();
    g.fillStyle=open?'#3dff8f':'#5b6878';g.fillRect(bx+bw/2-20,by-36,40,36);g.fillStyle='#fff';g.font='700 14px B612';g.textAlign='left';g.fillText('VALVE',bx+bw/2+28,by-12);g.textAlign='center';
    const gx=bx+bw/2,gy=by-110;g.fillStyle='#000';g.beginPath();g.arc(gx,gy,46,0,TAU);g.fill();g.strokeStyle='#cfd8e2';g.lineWidth=3;g.stroke();const a=(-225+gp/2400*270)*D;g.strokeStyle='#ff4545';g.lineWidth=4;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx+Math.cos(a)*38,gy+Math.sin(a)*38);g.stroke();g.fillStyle='#fff';g.font='700 15px "B612 Mono"';g.fillText(Math.round(gp)+' psi',gx,gy+66);
    const fx=W*.42,fy=H*.35;g.fillStyle='#000';g.strokeStyle='#26dcf2';g.lineWidth=3;g.beginPath();g.roundRect?g.roundRect(fx-50,fy-90,100,180,12):g.rect(fx-50,fy-90,100,180);g.fill();g.stroke();
    for(let a2=8;a2<=18;a2+=2){const y=fy+70-(a2-8)/10*150;g.fillStyle='#9fb0c2';g.font='12px B612';g.fillText(a2+'k',fx+30,y+4);g.fillRect(fx-20,y,26,1.5)}
    if(st.f&&open){const y=fy+70-(set-8000)/10000*150;g.fillStyle='#26dcf2';g.beginPath();g.arc(fx-8,y-8+Math.sin(t/200)*2,8,0,TAU);g.fill()}g.fillStyle='#26dcf2';g.font='700 14px B612';g.fillText('FLOW METER',fx,fy-100);
    const flowing=open&&st.f;g.strokeStyle=flowing?'#3dff8f':'#334052';g.lineWidth=8;g.beginPath();g.moveTo(bx+bw/2,by);g.bezierCurveTo(bx+bw/2,by-20,fx-60,fy+120,fx,fy+90);g.moveTo(fx+50,fy-60);g.bezierCurveTo(fx+150,fy-160,W*.75,fy-160,W*.75,fy);g.stroke();
    const hx=W*.78,hy=H*.42;g.fillStyle='#1b2a3c';g.beginPath();g.ellipse(hx,hy,90,115,0,0,TAU);g.fill();
    if(st.d&&!st.x){g.strokeStyle='#3dff8f';g.lineWidth=4;g.beginPath();g.moveTo(hx-80,hy+10);g.quadraticCurveTo(hx,hy+48,hx+80,hy+10);g.stroke()}
    if(flowing&&st.d){blink+=dt;for(let j=0;j<4;j++){const p=((t/900+j/4)%1);g.fillStyle='#3dff8f';g.beginPath();g.arc(lerp(fx+50,hx,p),fy-60+Math.sin(p*Math.PI)*-80,4,0,TAU);g.fill()}}
    if(st.i){g.fillStyle=flowing?`rgba(61,255,143,${.5+.5*Math.sin(t/300)})`:'#5b6878';g.beginPath();g.arc(hx,hy+150,14,0,TAU);g.fill();g.fillStyle='#9fb0c2';g.font='700 14px B612';g.fillText('flow indicator',hx,hy+186)}})},
notes:`S2: operate or simulate operation of the installed or portable oxygen equipment in the aircraft, if installed or available. The Pilot 100i POH describes no installed oxygen system, so this is a portable-system walkthrough; with no equipment available, simulate it out loud.
AMT Figure 16-11 shows a typical portable cylinder: valve, pressure gauge, regulator/reducer, hose, adjustable flow indicator and rebreather cannula. The operation placard in AMT Figure 16-12 gives the order used here: 1 open supply cylinder valve, 2 connect masks, 3 turn up to flight altitude, 4 no smoking while oxygen is in use, 5 turn off before disconnecting masks. AMT 16-7: manual continuous-flow regulators are adjusted by the crew as altitude changes. PHAK 7-38: check the cannula's green flow detector as part of the scan. PHAK 7-37: after use, verify that all components and valves are shut off.
Real equipment: follow the manufacturer's instructions; the flow-meter markings on the drawing are illustrative.`});

/* ===================== S3 QUANTITY ===================== */
S.push({id:'s3',title:'S3: how much oxygen do you need?',part:'AI.II.N.S3 · Determine the quantity of supplemental oxygen required in a scenario given by the evaluator.',fx:'scan',scene:['cruise','dusk',.45],el:'S3',
src:'FAA-S-ACS-25 AI.II.N.S3 · AC 61-107B CHG 1 pp. 9 to 10, 33 · PHAK FAA-H-8083-25C pp. 7-37, 7-39 · AMT Airframe p. 16-18 · durations calculated; the POH/AFM or manufacturer\'s duration chart governs',
html:()=>`<h2 class="t sm">Bottle ÷ <span class="g">people</span> × <span class="c">pressure</span> = time</h2>
<div class="row"><div class="col" style="width:620px;gap:6px">
 <div class="card" style="padding:12px 18px"><p style="font-size:19px"><b class="c">Method:</b> start from your system's <b>duration chart</b> (POH/AFM or manufacturer). Correct the gauge for temperature (PHAK 7-37), take the fraction of a full charge, and divide among the users. Calculated, not an FAA table.</p></div>
 ${slider('qd','Chart duration, full bottle, 1 person','0.5','12','0.1','6','  h')}${slider('qn','People on oxygen','1','6','1','4','')}
 ${slider('qp','Gauge pressure','0','2200','10','1350',' psi')}${slider('qf','Full-charge pressure (at 70 °F)','1800','2200','50','1800',' psi')}${slider('qt','Cylinder temperature at reading','-20','100','1','30',' °F')}
 ${slider('ql','Time needed above the oxygen altitude','0','6','0.1','1.2',' h')}</div>
 <div class="col grow"><div class="card" style="padding:12px 18px;border-color:#26dcf288"><p style="font-size:19px"><b class="c">AC 61-107B example:</b> "A typical 22-cubic ft portable container will contain enough oxygen for approximately 1.5 hours at 18,000 ft MSL for four people" (p. 33). Plan with the duration charts, and carry extra when possible: breathing rates increase under stress (pp. 9 to 10).</p></div><div class="fig" style="flex:1"><canvas id="qcv"></canvas></div>
 <div class="ctl"><button class="btn warn" id="qsc">Worked example</button></div><div class="card" id="qscn" style="padding:12px 18px;min-height:96px"><p>Press Worked example to load numbers and show the math.</p></div></div></div>`,
init(el,k){const I={d:$('#qd',el),n:$('#qn',el),p:$('#qp',el),f:$('#qf',el),t:$('#qt',el),l:$('#ql',el)};let res={};
  const calc=()=>{const d=+I.d.value,n=+I.n.value,p=+I.p.value,f=+I.f.value,T=+I.t.value,L=+I.l.value;const pc=p*(70+459.67)/(T+459.67),frac=clamp(pc/f,0,1.2),dur=d/n*frac;res={pc,frac,dur,L,ok:dur>=L};
    setT($('#qdv',el),fr(d,1)+' h');setT($('#qnv',el),n);setT($('#qpv',el),fA(p)+' psi');setT($('#qfv',el),fA(f)+' psi');setT($('#qtv',el),T+' °F');setT($('#qlv',el),fr(L,1)+' h')};
  Object.values(I).forEach(i=>k.on(i,'input',calc));calc();
  k.on($('#qsc',el),'click',()=>{const n=1+Math.floor(Math.random()*4),T=Math.round(-10+Math.random()*90),pmx=Math.floor(1800*(T+459.67)/529.67/10)*10,p=Math.round((800+Math.random()*(pmx-800))/10)*10,L=fr(.5+Math.random()*2.5,1);
    I.d.value=6;I.n.value=n;I.p.value=p;I.f.value=1800;I.t.value=T;I.l.value=L;calc();
    $('#qscn',el).innerHTML=`<p><b class="a">Worked example:</b> Portable system, chart says <b>6.0 h for one person</b> on a full 1,800 psi bottle at your altitude. <b>${n}</b> on oxygen. Gauge reads <b>${fA(p)} psi</b> on a <b>${T} °F</b> ramp. You'll be above the oxygen altitude for <b>${L} h</b>.</p><p class="${res.ok?'g':'r'}" style="margin-top:8px"><b>${res.ok?'Enough.':'Not enough.'}</b> ${fA(p)} psi at ${T} °F ≈ ${fA(Math.round(res.pc))} psi at 70 °F → ${fr(res.frac*100,1)}% of full → 6.0 ÷ ${n} × ${fr(res.frac,3)} = <b>${fr(res.dur,2)} h</b> vs ${L} h needed.</p>`;res.ok?SND.chime():SND.alert()});
  const c=$('#qcv',el),g=c.getContext('2d');let W,H;const rs=()=>{W=c.width=c.clientWidth;H=c.height=c.clientHeight};rs();let ds=0;
  k.raf(t=>{const{dur,L,ok,frac,pc}=res;ds+=(dur-ds)*.1;g.clearRect(0,0,W,H);const x0=40,x1=W-30,X=h=>x0+Math.min(1,h/8)*(x1-x0);
    g.fillStyle='#1b2633';g.fillRect(x0,H*.3,x1-x0,60);g.fillStyle=ok?'#3dff8f':'#ff4545';g.fillRect(x0,H*.3,X(ds)-x0,60);
    g.strokeStyle='#ffb21e';g.lineWidth=4;g.beginPath();g.moveTo(X(L),H*.3-20);g.lineTo(X(L),H*.3+80);g.stroke();g.fillStyle='#ffb21e';g.font='700 18px B612';g.textAlign='center';g.fillText('needed '+fr(L,1)+' h',X(L),H*.3-28);
    g.fillStyle='#fff';g.font='700 54px "B612 Mono"';g.textAlign='left';g.fillText(fr(ds,2)+' h',x0,H*.2);g.fillStyle=ok?'#3dff8f':'#ff4545';g.font='700 26px B612';g.textAlign='right';g.fillText(ok?'ENOUGH':'NOT ENOUGH',x1,H*.2);
    g.fillStyle='#9fb0c2';g.font='17px B612';g.textAlign='left';g.fillText('temperature-corrected pressure: '+fA(Math.round(pc))+' psi → '+Math.round(frac*100)+'% of full',x0,H*.3+110);
    g.fillText('duration = chart (1 person) ÷ people × fraction of full charge',x0,H*.3+138);g.fillStyle='#7d8898';g.font='15px B612';g.fillText('assumes each person uses the same flow; the POH/AFM or manufacturer chart governs',x0,H*.3+166);
    for(let h=0;h<=8;h++){g.fillStyle='#7d8898';g.font='14px B612';g.textAlign='center';g.fillText(h+'h',X(h),H*.3+84)}})},
notes:`S3: determine the quantity of supplemental oxygen required in a scenario given by the evaluator. No FAA handbook in this lesson's reference set gives a universal duration table, so the method uses the system's own duration chart from the POH/AFM or the equipment manufacturer.
Steps: 1, read the chart duration for one user at the planned altitude with a full charge. 2, correct the gauge for temperature: PHAK 7-37 says pressure varies directly with temperature at constant volume, so a cold cylinder reads low without having lost oxygen; the slide computes the 70 degree F equivalent with absolute temperature. AMT 16-18 notes manufacturers supply temperature-compensated fill charts for the same reason. 3, the fraction of a full charge times the chart duration, divided by the number of people using it. 4, compare with the time you'll be above the altitude where oxygen is required or recommended, and plan the descent if it's short.
AC 61-107B CHG 1 gives one duration example (page 33): a typical 22-cubic ft portable container holds enough oxygen for approximately 1.5 hours at 18,000 ft MSL for four people. Pages 9 to 10: flight planning includes the oxygen duration charts; when possible, provide additional oxygen for emergencies, because breathing rates increase under stress.
Press Worked example to load random numbers; the slide shows the numbers and the math together. Every result here is calculated; the chart for the actual equipment governs.`});

/* ===================== COMMERCIAL CA.VIII.A.S4 ===================== */
const CAS=[['c','SRM: every resource, on board and outside','SRM is "the art and science of managing all the resources (both on-board the aircraft and from outside sources) available to a single pilot (prior to and during flight) to ensure the successful outcome of the flight" (PHAK 2-4). During an emergency "a pilot needs to prioritize tasks and manage workload" (RMH 8-3).'],
 ['a','The Pilot P: altitude works on judgment','5P check: "the effects of sustained flight above 5,000 feet may cause pilots to become less discerning, less critical of information, less decisive, and more compliant and accepting" (PHAK 2-14). Review the 5 Ps at preflight, pretakeoff, hourly or midpoint, predescent, and before the FAF or pattern (PHAK 2-13).'],
 ['g','Oxygen resources to use','The flow indicator in the scan (PHAK 7-38). A pulse oximeter "permits crewmembers and passengers of an aircraft to evaluate their actual need for supplemental oxygen" (PHAK 7-39). Using resources such as the autopilot and ATC replicates the principles of CRM (PHAK 2-4).'],
 ['m','CRM: with a second pilot','"When the flight involves more than one pilot, crew resource management principles should be used": one pilot on flight path management, the other monitoring; both communicate reasoning, intentions, and actions (RMH 6-4). Preflight: demonstrate crew communications on oxygen, between crewmembers and with ATC (AC 61-107B p. 39).']];
S.push({id:'ca',title:'Commercial: SRM or CRM on oxygen',part:'Commercial Pilot ACS FAA-S-ACS-7B · Task A, Supplemental Oxygen',fx:'pan',scene:['cruise','dusk',.45],el:'CA.VIII.A.S4',
src:'FAA-S-ACS-7B, CA.VIII.A, p. 50 · PHAK FAA-H-8083-25C, pp. 2-4, 2-13 to 2-14, 2-25, 7-38, 7-39 · RMH FAA-H-8083-2A, pp. 6-4, 8-3 · AC 61-107B CHG 1, p. 39',
html:()=>`<h2 class="t sm">On oxygen, the brain is a resource <span class="c">to manage too</span></h2>
<p class="quote in" style="font-size:25px;max-width:1500px;border-color:var(--gn)">"Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate."<small>CA.VIII.A.S4 · Commercial Pilot ACS, Task A Supplemental Oxygen · not an element of CFI Task N</small></p>
<div class="grid2" style="gap:14px;margin-top:18px">${CAS.map((c,i)=>`<div class="card in d${i+2}" style="padding:14px 20px;border-left:4px solid var(--${c[0]==='c'?'cy':c[0]==='a'?'am':c[0]==='g'?'gn':'mg'})"><h3 class="${c[0]}" style="font-size:23px">${c[1]}</h3><p style="font-size:19px">${c[2]}</p></div>`).join('')}</div>
<div class="card in d7" style="margin-top:14px;padding:12px 20px;border-color:#ffb21e66"><p style="font-size:19px"><b class="a">Passengers:</b> "Keep the passengers informed during times when the workload is low," and consider using the passenger in the right seat for simple tasks (PHAK 2-25). Never let anyone else, "not ATC and not your passengers," make risk decisions for you (PHAK 2-4).</p></div>`,
notes:`This skill element is in the Commercial Pilot ACS (FAA-S-ACS-7B, Task CA.VIII.A, Supplemental Oxygen, p. 50) but not in the CFI Task N. Exact wording: CA.VIII.A.S4 "Use single-pilot resource management (SRM) or crew resource management (CRM), as appropriate."
SRM: PHAK p. 2-4 defines it as the art and science of managing all the resources, on board and from outside sources, available to a single pilot before and during flight, and says that using resources such as autopilot and ATC replicates the principles of CRM. RMH p. 8-3: resources are found both inside and outside the aircraft; in an emergency a pilot needs to prioritize tasks and manage workload, and there may be no time to contact ATC.
The 5P check (PHAK pp. 2-13 to 2-14): Plan, Plane, Pilot, Passengers, Programming, reviewed at preflight, pretakeoff, hourly or at the midpoint, predescent, and before the final approach fix or pattern entry. Under the Pilot, PHAK says late night, fatigue and the effects of sustained flight above 5,000 feet may make pilots less discerning, less critical of information, less decisive, and more compliant and accepting. That is why oxygen planning and the pulse oximeter belong in SRM.
Oxygen-specific resources: the flow indicator (PHAK 7-38) and the pulse oximeter, which PHAK 7-39 says lets crewmembers and passengers evaluate their actual need for supplemental oxygen.
CRM with two pilots: RMH p. 6-4, one pilot focuses on flight path management while the other monitors and does other tasks, and both communicate their reasoning, intentions and actions. AC 61-107B p. 39: during the preflight, demonstrate crew communications using the oxygen equipment, both between crewmembers and with ATC.
Passengers (PHAK p. 2-25): keep them informed when workload is low; consider using the right-seat passenger for simple tasks. PHAK p. 2-4: you are pilot in command, so never let anyone else, not ATC and not your passengers, make risk decisions for you.`});

/* ===================== OUR AIRPLANE ===================== */
S.push({id:'p100i',title:'Task N in the Pilot 100i',part:'Applying it · Piper Pilot 100i',fx:'pan',scene:['cruise','dusk',.4],el:'K1 S2',
src:'14 CFR 91.211(a) · FAA-S-ACS-25 AI.II.N.S2 · POH VB-2960 and Paragon P100i V1.6 (no oxygen system or procedure) · PHAK pp. 7-37 to 7-39 · AIM 8-1-2a(6)',
html:()=>`<h2 class="t sm">No installed oxygen. <span class="g">Portable, if we bring it.</span></h2>
<div class="row" style="gap:40px"><div class="col" style="width:660px">${pts(['The POH (VB-2960) describes <b>no pressurization and no oxygen system</b>: for 91.211(a), the cabin pressure altitude is the altitude we fly.','S2 says "if installed or available": with a portable system, operate it; without one, simulate it out loud.','<b>Above 12,500 ft for more than 30 min</b>: crew oxygen. Above 14,000 ft: the whole time. Above 15,000 ft: oxygen provided for every occupant (91.211(a)).','At night the FAA encourages oxygen <b>above 5,000 ft</b> (AIM 8-1-2a(6)).'],'sm')}</div>
 <div class="col grow"><div class="card"><h3 class="c">Paragon</h3><p style="font-size:21px">The Paragon P100i manual (V1.6) has no oxygen procedure. Before using a portable system, confirm the Paragon procedure with dispatch.</p></div>
 <div class="card"><h3 class="a">Portable kit checklist</h3><p style="font-size:21px">Marked aviator's breathing oxygen, SAE AS8010 · readily accessible · inspected and tested before flight · cannula flow detector in the scan · pulse oximeter · quantity determined before takeoff (PHAK 7-37 to 7-39).</p></div></div>${FIG('amt-fig16-11-portable.webp','Portable green oxygen cylinder in a padded carrying case with regulator, hose, flow indicator, rebreather cannula and mask','<b>Figure 16-11.</b> A typical portable gaseous oxygen cylinder with valve, gauge, regulator/reducer, hose, adjustable flow indicator, and rebreather cannula. AMT Airframe p. 16-7',330,560)}</div>`,
notes:`Our Pilot 100i: the POH (VB-2960) describes no pressurization and no oxygen system, and the Paragon P100i Standards Manual V1.6 has no oxygen procedure. So 91.211(a) applies at the altitude we fly, and S2, "if installed or available," means operating a portable kit if one is aboard, or simulating it verbally.
Where it comes up: a night flight above 5,000 ft, where the AIM encourages oxygen; any flight planned above 12,500 ft; and every student who will later fly higher. Confirm with dispatch before bringing a portable system.
Portable kit points from the FAA material: oxygen marked aviator's breathing oxygen meeting SAE AS8010; readily accessible; inspected and tested before flight; the flow detector in the scan; a pulse oximeter, which PHAK says is useful above 12,500 ft in nonpressurized aircraft; and the quantity determined before takeoff.`});

DECK.start();
}
/* ===== Aviation Weather · deck engine and slide renderers ===== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MODS=['Course','The atmosphere','Wind','Air masses & fronts','Clouds, fog & precipitation','Turbulence, icing & storms','Weather products & tools','Risk management'];
const ACC=['#5fd3ff','#7fb8ff','#3ee6c4','#ff7a5c','#dfe7f3','#ff4f6d','#5dff9c','#ffb547'];
const CATRE=/\b(LIFR|MVFR|IFR|VFR)\b/g;
const catify=s=>esc(s).replace(CATRE,m=>`<span class="cat ${m}">${m}</span>`);
const isCode=s=>/^[A-Z0-9/+\-\s.]{3,}$/.test(s)&&!/^\d+$/.test(s)&&/[A-Z]/.test(s)&&/\d|\//.test(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- build the slide list from the deck data ---------- */
const S=[];let mod=0;
DATA.forEach(d=>{
  const m=/^MODULE (\d) OF 7/.exec(d.k);if(m)mod=+m[1];
  const sl={d,n:d.n,mod,title:d.t,part:mod?`M${mod} · ${MODS[mod]}`:'Course',notes:d.notes};
  if(d.n===1)sl.type='title';
  else if(d.n===2)sl.type='road';
  else if(m)sl.type='div';
  else if(d.cards)sl.type='sum';
  else if(d.img)sl.type='two';
  else sl.type='tbl';
  sl.fx=fxFor(sl);
  S.push(sl);
});
/* {s:N} in deck data = the live slide number of the slide whose n is N */
{const SN=new Map(S.map((x,i)=>[x.n,i+1])),sref=v=>typeof v==='string'?v.replace(/\{s:([\d.]+)\}/g,(m,k)=>SN.has(+k)?SN.get(+k):m):Array.isArray(v)?v.map(sref):v;
 S.forEach(sl=>{const d=sl.d;['blocks','callouts','table'].forEach(k=>{if(d[k])d[k]=sref(d[k])});if(d.notes)sl.notes=d.notes=sref(d.notes)})}
function fxFor(sl){
  const t=sl.title,d=sl.d;
  if(sl.type==='div')return'beacon';
  if(sl.type==='sum')return'hold';
  if(/[Ff]og|[Mm]ist|visibility/.test(t))return'fog';
  if(/[Tt]hunderstorm|[Mm]icroburst|[Ss]quall|SPECI|[Ll]ightning|[Ff]orecast versus/.test(t))return'flash';
  if(/[Jj]et|[Ww]ind shear|[Cc]lear-air|[Cc]oriolis|[Gg]lobal wind/.test(t))return'rush';
  if(/^(DECISIONS|THE DECISION|OPTIONS)$/.test(d.k))return'hold';
  if(sl.type==='tbl')return d.n%2?'dip':'taxi';
  return'taxi';
}

/* ---------- small builders ---------- */
const pts=(a)=>`<ul class="pts">${a.map((x,i)=>`<li class="in d${Math.min(i+2,8)}">${catify(x)}</li>`).join('')}</ul>`;
const rmk=(p,lab='RMK',cls='')=>`<div class="rmk in d6 ${cls}"><b class="l">${lab}</b>${p.map(catify).join('<br>')}</div>`;
function head(sl){return`<div class="hd in"><span class="kk">${esc(sl.d.k)}</span><span class="md">${esc(sl.part)}</span></div><h2 class="t">${esc(sl.title)}</h2>`}
function table(rows,opt={}){
  const [h,...b]=rows;
  return`<div class="tw"><table class="tb"><thead><tr>${h.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.map((r,i)=>`<tr class="row" style="animation-delay:${.25+i*.08}s">${r.map((c,j)=>`<td class="${isCode(c)?'code':''}" data-c="${j}">${catify(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function picture(d,alt){
  const photo=/photo|sky full|over trees|bridge|branches|wing of a parked|anvil top|building on a clear|Rime ice and clear/i.test(d.alt||'');
  return`<div class="frame reveal${photo?' photo':''}" tabindex="0" role="button" aria-label="Enlarge: ${esc(d.alt||'')}" data-src="${d.img}"><img src="${d.img}" alt="${esc(d.alt||'')}" width="${d.iw}" height="${d.ih}" loading="eager" decoding="async"></div>`;
}

/* ---------- renderers ---------- */
const R={};
R.title=sl=>{const d=sl.d;return`<div class="hero">
  <div class="hd in"><span class="kk">${esc(d.k)}</span></div>
  <h1 class="in d1">Aviation<span>Weather</span></h1>
  <p class="in d3">${esc(d.blocks[0][0])}</p>
  <div class="in d5" style="font:600 22px/1.5 'JetBrains Mono',monospace;color:#8fdcff;letter-spacing:.08em">7 MODULES · ${S.length} SLIDES · → TO DEPART &nbsp;·&nbsp; M FOR SOUND</div></div>
  <div class="ticker" aria-hidden="true"><div>METAR KFMY 150153Z 14008KT 10SM FEW020 SCT040 25/17 A2995 RMK AO2 SLP140 <b>VFR</b> &nbsp;···&nbsp; SPECI KFMY 150312Z 18020G32KT 1/2SM +TSRA FG BKN005 OVC012CB 24/23 A2982 RMK AO2 PK WND 18032/0310 LTG DSNT SW TS OHD MOV NE <i>LIFR</i> &nbsp;···&nbsp; TAF KFMY 142320Z 1500/1524 14008KT P6SM SCT020 BKN040 FM150600 16012G22KT 5SM -RA BR BKN012 OVC025 FM151200 18015G28KT 3SM +TSRA BKN005 OVC012CB &nbsp;···&nbsp; UA /OV FMY /TM 2045 /FL060 /TP C172 /SK OVC012-TOP075 /TA M02 /TB MOD /IC LGT RIME</div></div>`};
R.road=sl=>{const rows=sl.d.table.slice(1);return head(sl)+`<div class="legs">${rows.map((r,i)=>`<button class="leg" data-m="${r[0]}" style="--c:${ACC[+r[0]]};animation-delay:${.2+i*.08}s"><span class="wp">${r[0].padStart(2,'0')}</span><span class="nm">${esc(r[1])}</span><span class="q">${esc(r[2])}</span><span class="go">→</span></button>`).join('')}</div>`};
R.div=sl=>{const d=sl.d,code=(/around (\S+)/.exec(d.alt||'')||[])[1]||'WX';
  const words=d.t.toUpperCase().split(' ');const lines=[];let ln='';
  words.forEach(w=>{if((ln+' '+w).trim().length>13&&ln){lines.push(ln);ln=w}else ln=(ln+' '+w).trim()});lines.push(ln);
  const all=[d.k,...lines],mx=Math.max(...all.map(l=>l.length)),w=Math.min(74,Math.floor(1040/mx)-7);
  return`<div class="dv"><div class="l">${flapHTML(all,w)}<p class="lead in d6">${esc(d.blocks[0][0])}</p></div>
  <div class="rings in d2"><div class="sw"></div><svg viewBox="-380 -380 760 760" aria-hidden="true">${[90,170,250,330].map(r=>`<circle r="${r}" stroke-width="${r===330?3:1.5}"/>`).join('')}<path d="M-345 0H345M0-345V345" stroke="var(--acc)" stroke-opacity=".25"/>${[[120,-150],[-200,90],[230,140],[-90,-260]].map(([x,y],i)=>`<circle class="blip" cx="${x}" cy="${y}" r="9" style="animation-delay:${(Math.atan2(y,x)/6.283+1)%1*4}s"/>`).join('')}</svg><div class="code">${esc(code)}</div></div></div>`};
R.sum=sl=>{const fin=sl.n===133;return head(sl)+`<div class="cards">${sl.d.cards.map((c,i)=>`<div class="card in d${i*2+2}"><div class="n" data-to="${i+1}">${i+1}</div><h3>${esc(c.h)}</h3><p>${esc(c.p)}</p>${fin&&i<3?'<span class="ar">›</span>':''}</div>`).join('')}</div>`};
R.two=sl=>{const d=sl.d;let left='';
  if(d.blocks[0])left+=pts(d.blocks[0]);
  d.callouts.forEach(c=>left+=rmk(c));
  const W=WIDGETS[sl.n];
  let right=picture(d);
  if(W)right=`<div class="tabs in d2" role="tablist"><button class="tab on" data-f="pic" role="tab" aria-selected="true">DIAGRAM</button><button class="tab try" data-f="wg" role="tab" aria-selected="false">▶ TRY IT LIVE</button></div><div class="face" data-f="pic">${right}</div><div class="face" data-f="wg" hidden>${W.html()}</div>`;
  return head(sl)+`<div class="bd"><div class="two"><div class="col">${left}</div><div class="pic">${right}</div></div></div>`};
R.tbl=sl=>{const d=sl.d,W=WIDGETS[sl.n];let top='';
  d.callouts.forEach(c=>{if(/^(METAR|SPECI|UA |TAF)/.test(c[0]))top+=rawStrip(c[0])+(c[1]?`<div class="sub in d3">${catify(c[1])}</div>`:'');else top+=rmk(c,'RMK')});
  if(sl.n===131)top+=WIDGETS.tl();
  let body=table(d.table);
  if(W)body=`<div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 760px;gap:44px;align-items:start">${body}<div class="in d3">${W.html()}</div></div>`;
  return head(sl)+`<div class="bd">${top}${body}</div>`};
function rawStrip(s){return`<div class="raw" data-raw>${s.split(/\s+/).map((t,i)=>`<span data-i="${i}">${esc(t)}</span>`).join('')}</div>`}

/* ---------- split-flap ---------- */
const FLAPCH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&-?,';
function flapHTML(lines,w){return`<div class="flap" style="--w:${w}px">${lines.map((l,r)=>`<div class="fr ${r===0?'y':''}">${[...l].map(c=>`<b data-c="${c===' '?' ':esc(c)}">${c===' '?'':' '}</b>`).join('')}</div>`).join('')}</div>`}
function flapInit(el,k){
  el.querySelectorAll('.flap b').forEach((b,i)=>{const tgt=b.dataset.c;if(tgt===' ')return;let n=5+(i%8)+Math.floor(i/12)*2;
    if(RM){b.textContent=tgt;return}
    const step=()=>{if(n--<=0){b.textContent=tgt;return}b.textContent=FLAPCH[(Math.random()*FLAPCH.length)|0];b.classList.remove('fl');void b.offsetWidth;b.classList.add('fl');k.after(55,step)};
    k.after(200+i*14,step)});
}

/* ---------- interactive widgets ---------- */
const WIDGETS={};
const slider=(id,lab,min,max,step,val)=>`<label class="sl"><span>${lab}</span><input type="range" data-k="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output data-o="${id}"></output></label>`;
/* 42: cloud base from the temperature / dew point spread */
WIDGETS[42]={html:()=>`<div class="wg"><h4>CLOUD BASE ESTIMATOR · SPREAD ÷ 2.5 × 1,000</h4>${slider('t','Temperature °C',-10,40,1,25)}${slider('d','Dew point °C',-20,40,1,17)}
  <svg viewBox="0 0 760 300" style="width:100%;height:auto" aria-label="Cloud base drawing"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5fd3ff22"/><stop offset="1" stop-color="#5fd3ff00"/></linearGradient></defs>
  <rect x="0" y="0" width="760" height="270" fill="url(#gg)"/><path d="M0 270H760" stroke="#9fb0c8" stroke-width="3"/>
  ${[0,2000,4000,6000,8000].map(h=>`<g><path d="M40 ${270-h/8000*250}H760" stroke="#ffffff14"/><text x="34" y="${275-h/8000*250}" fill="#8f9bad" font-size="16" text-anchor="end" font-family="JetBrains Mono">${h/1000}k</text></g>`).join('')}
  <g data-cl><path d="M250 0h300c0-38-30-64-62-62c-10-40-60-60-100-38c-30-30-90-22-104 22c-38-4-60 40-34 78z" fill="#f2f6fb" opacity=".95"/><path d="M250 0H550" stroke="#5fd3ff" stroke-width="3" stroke-dasharray="10 8"/></g>
  <circle data-pc r="11" cx="400" cy="262" fill="#ffb547"/></svg>
  <div class="out" data-res></div></div>`,
 init(el,k){const q=s=>el.querySelector(s),t=q('[data-k=t]'),d=q('[data-k=d]'),cl=q('[data-cl]'),pc=q('[data-pc]'),res=q('[data-res]');let base=0;
  const up=()=>{if(+d.value>+t.value)d.value=t.value;const sp=t.value-d.value;base=Math.round(sp/2.5*1000/100)*100;
    q('[data-o=t]').textContent=t.value+'°';q('[data-o=d]').textContent=d.value+'°';
    const y=270-Math.min(base,8000)/8000*250;cl.setAttribute('transform',`translate(0 ${y})`);
    res.innerHTML=sp===0?`Spread 0 °C → <span style="color:var(--ifr)">saturated at the surface: fog or a cloud on the ground</span>`:`Spread ${sp} °C → base ≈ <span style="color:var(--acc)">${base.toLocaleString('en-US')} ft AGL</span>`};
  t.oninput=d.oninput=up;up();
  k.raf(now=>{const y=270-Math.min(base,8000)/8000*250,u=(now/2600)%1;pc.setAttribute('cy',262-(262-y-6)*u);pc.setAttribute('opacity',u>.92?0:1)})}};
/* 97: flight category from ceiling and visibility */
const catC=c=>c<500?'LIFR':c<1000?'IFR':c<=3000?'MVFR':'VFR',catV=v=>v<1?'LIFR':v<3?'IFR':v<=5?'MVFR':'VFR',RK={VFR:0,MVFR:1,IFR:2,LIFR:3};
WIDGETS[97]={html:()=>`<div class="wg"><h4>FLIGHT CATEGORY CALCULATOR</h4>${slider('c','Ceiling ft AGL',0,5000,100,1200)}${slider('v','Visibility SM',0,10,.25,4)}
  <div style="display:flex;align-items:center;gap:28px;margin-top:8px"><div class="big" data-cat>VFR</div><div style="font-size:24px;line-height:1.35;color:#cfd8e6" data-why></div></div></div>`,
 init(el,k){const q=s=>el.querySelector(s),c=q('[data-k=c]'),v=q('[data-k=v]');
  const up=()=>{const a=catC(+c.value),b=catV(+v.value),w=RK[a]>=RK[b]?a:b;q('[data-o=c]').textContent=(+c.value).toLocaleString('en-US');q('[data-o=v]').textContent=v.value;
    const col=getComputedStyle(document.documentElement).getPropertyValue('--'+w.toLowerCase());const g=q('[data-cat]');g.textContent=w;g.style.color=col;g.style.textShadow=`0 0 40px ${col}`;
    q('[data-why]').innerHTML=`Ceiling says <span class="cat ${a}">${a}</span> · visibility says <span class="cat ${b}">${b}</span><br>${a===b?'Both agree.':'The worse one sets the category.'}`;
    el.querySelectorAll('tbody tr').forEach(tr=>tr.classList.toggle('hot',tr.cells[0].textContent.trim()===w))};
  c.oninput=v.oninput=up;up()}};
/* 110: wind barb builder */
function barb(sp,dir){let s=`<circle r="14" fill="none" stroke="#e8eef6" stroke-width="4"/>`;
  if(sp<5)return s+`<circle r="24" fill="none" stroke="#e8eef6" stroke-width="3"/>`;
  let n=Math.round(sp/5)*5,pen=Math.floor(n/50);n-=pen*50;let full=Math.floor(n/10);n-=full*10;let half=n>=5?1:0;
  const L=170;let g=`<path d="M0 -14V-${L}" stroke="#e8eef6" stroke-width="5" stroke-linecap="round"/>`;let y=-L;
  for(let i=0;i<pen;i++){g+=`<path d="M0 ${y}L52 ${y+8}L0 ${y+26}z" fill="var(--acc)"/>`;y+=32}
  for(let i=0;i<full;i++){g+=`<path d="M0 ${y}L56 ${y-22}" stroke="#e8eef6" stroke-width="5" stroke-linecap="round"/>`;y+=20}
  if(half){if(y===-L)y+=20;g+=`<path d="M0 ${y}L28 ${y-11}" stroke="#e8eef6" stroke-width="5" stroke-linecap="round"/>`}
  return s+`<g transform="rotate(${dir})">${g}</g>`}
WIDGETS[110]={html:()=>`<div class="wg"><h4>WIND BARB BUILDER</h4>${slider('s','Speed kt',0,100,5,65)}${slider('a','From °',0,350,10,270)}
  <div style="display:grid;grid-template-columns:320px 1fr;align-items:center;gap:20px"><svg viewBox="-160 -160 320 320" style="width:320px;height:320px"><path d="M0 -150V-130M0 130V150M-150 0H-130M130 0H150" stroke="#5f6b80" stroke-width="3"/><text y="-122" fill="#8f9bad" font-size="18" text-anchor="middle" font-family="JetBrains Mono">N</text><g data-b transform="scale(.9)"></g></svg>
  <div style="font-size:25px;line-height:1.4;color:#cfd8e6" data-txt></div></div></div>`,
 init(el,k){const q=s=>el.querySelector(s),s=q('[data-k=s]'),a=q('[data-k=a]');
  const up=()=>{const sp=+s.value,dir=+a.value;q('[data-o=s]').textContent=sp;q('[data-o=a]').textContent=String(dir).padStart(3,'0');q('[data-b]').innerHTML=barb(sp,dir);
    let n=sp,p=Math.floor(n/50);n-=p*50;const f=Math.floor(n/10);n-=f*10;const h=n>=5?1:0;
    q('[data-txt]').innerHTML=sp<5?'Calm: a circle with no shaft.':`${[p&&`${p} pennant${p>1?'s':''} (${p*50})`,f&&`${f} full barb${f>1?'s':''} (${f*10})`,h&&'1 half barb (5)'].filter(Boolean).join(' + ')}<br><b style="font:800 54px/1.2 'Barlow Condensed';color:var(--acc)">${sp} kt from ${String(dir).padStart(3,'0')}°</b><br><span style="font-family:JetBrains Mono;font-size:22px">${String(dir).padStart(3,'0').slice(0,2)}${String(sp).padStart(2,'0')}KT → shaft points into the wind</span>`};
  s.oninput=a.oninput=up;up()}};
/* 120: probability x consequence */
const RCOL=v=>v>=15?'#ff3b4f':v>=10?'#ff8a3d':v>=5?'#ffd23f':'#2fe27f';
WIDGETS[120]={html:()=>`<div class="wg"><h4>RISK = PROBABILITY × CONSEQUENCE · ILLUSTRATIVE 5×5</h4>${slider('p','Probability',1,5,1,2)}${slider('c','Consequence',1,5,1,5)}
  <div style="display:grid;grid-template-columns:330px 1fr;gap:26px;align-items:center"><div class="mx">${Array.from({length:25},(_,i)=>{const r=5-Math.floor(i/5),c=i%5+1;return`<i data-p="${r}" data-c="${c}" style="background:${RCOL(r*c)};color:${RCOL(r*c)}"></i>`}).join('')}</div>
  <div><div class="big" data-sc>10</div><div style="font-size:25px;line-height:1.35;color:#cfd8e6" data-act></div></div></div></div>`,
 init(el){const q=s=>el.querySelector(s),p=q('[data-k=p]'),c=q('[data-k=c]');
  const L=['','Rare','Unlikely','Possible','Likely','Expected'],C=['','Negligible','Minor','Major','Hazardous','Catastrophic'];
  const up=()=>{const v=p.value*c.value;q('[data-o=p]').textContent=L[p.value];q('[data-o=c]').textContent=C[c.value];
    el.querySelectorAll('.mx i').forEach(i=>i.classList.toggle('on',i.dataset.p==p.value&&i.dataset.c==c.value));
    const sc=q('[data-sc]');sc.textContent=v;sc.style.color=RCOL(v);
    q('[data-act]').innerHTML=v>=15?'Avoid: delay, cancel or reroute.':v>=10?'Mitigate hard, or wait it out.':v>=5?'Mitigate: plan an out before you go.':'Accept, and keep watching.'};
  p.oninput=c.oninput=up;up()}};
/* 131: the TAF as a timeline */
WIDGETS.tl=()=>{const seg=[[0,6,'VFR'],[6,12,'MVFR'],[12,18,'IFR'],[18,21,'VFR'],[21,24,'VFR']],col={VFR:'var(--vfr)',MVFR:'var(--mvfr)',IFR:'var(--ifr)'};
  return`<div class="in d3" style="position:relative;margin:4px 0 2px"><div class="tl">${seg.map(([a,b,c],i)=>`<div style="flex:${b-a};background:${col[c]};${c!=='VFR'?'color:#fff;':''}">${c}</div>`).join('')}</div>
  <div class="tlm" style="left:${3.2/24*100}%;background:var(--lifr);box-shadow:0 0 14px var(--lifr)"><em style="background:var(--lifr);color:#fff">SPECI 0312Z LIFR</em></div>
  <div class="tlx">${[0,3,6,9,12,15,18,21,24].map(h=>`<span style="left:${h/24*100}%">${String(h).padStart(2,'0')}Z</span>`).join('')}</div></div>`};

/* ---------- decode table <-> raw report linking ---------- */
function linkRaw(el,k){
  const raw=el.querySelector('[data-raw]');if(!raw)return;
  const toks=[...raw.querySelectorAll('span')],used=new Set();
  el.querySelectorAll('tbody tr').forEach(tr=>{const cells=[...tr.cells];for(let j=0;j+1<cells.length;j+=2){
    const g=cells[j].textContent.trim().split(/\s+/),hits=[];
    g.forEach(w=>{const t=toks.find((s,i)=>!used.has(i)&&s.textContent===w);if(t){used.add(+t.dataset.i);hits.push(t)}});
    if(!hits.length)continue;const pair=[cells[j],cells[j+1]],all=[...pair,...hits];
    const on=v=>all.forEach(x=>x.classList.toggle('hot',v));
    hits.forEach(h=>h.classList.add('lnk'));
    all.forEach(x=>{k.on(x,'pointerenter',()=>on(true));k.on(x,'pointerleave',()=>on(false))})}});
  /* teletype the report in */
  toks.forEach((t,i)=>k.after(RM?0:300+i*85,()=>{t.classList.add('on');window.WX&&WX.tick()}));
  k.after(RM?0:300+toks.length*85,()=>raw.classList.add('done'));
}

/* ---------- deck engine ---------- */
(function(){
const stage=document.getElementById('stage'),vp=document.getElementById('vp'),fxl=document.getElementById('fx');
let cur=-1,curEl=null,kill=[],pend=null;
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`scale(${k})`;stage.style.left=((innerWidth-1920*k)/2)+'px';stage.style.top=((innerHeight-1080*k)/2)+'px'}
addEventListener('resize',fit);fit();
function ctx(){return{every:(ms,f)=>{const i=setInterval(f,ms);kill.push(()=>clearInterval(i))},after:(ms,f)=>{const i=setTimeout(f,ms);kill.push(()=>clearTimeout(i))},
  raf:f=>{let on=true,id;const go=t=>{if(!on)return;f(t);id=requestAnimationFrame(go)};id=requestAnimationFrame(go);kill.push(()=>{on=false;cancelAnimationFrame(id)})},
  on:(el,ev,f)=>{el.addEventListener(ev,f);kill.push(()=>el.removeEventListener(ev,f))}}}
function build(i){const sl=S[i],el=document.createElement('section');
  el.className='s ty-'+sl.type+(['two','tbl','road','sum'].includes(sl.type)?' content':'');el.style.setProperty('--acc',ACC[sl.mod]);
  el.setAttribute('aria-label',`Slide ${i+1}: ${sl.title}`);
  el.innerHTML=R[sl.type](sl)+(i>0?`<div class="pg"><b>${String(i+1).padStart(3,'0')}</b> / ${S.length}</div>`:'');
  return el}
function fitBody(el){const bd=el.querySelector('.bd');if(!bd)return;let fs=el.classList.contains('ty-tbl')?40:36;bd.style.fontSize=fs+'px';
  while(bd.scrollHeight>bd.clientHeight+2&&fs>17){fs-=1;bd.style.fontSize=fs+'px'}
  el.querySelectorAll('.frame img').forEach(im=>{const pic=im.closest('.pic');if(!pic)return;const tabs=pic.querySelector('.tabs'),pad=im.closest('.photo')?0:24;const H=Math.max(280,pic.clientHeight-(tabs?70:0)-30)-pad,W=pic.clientWidth-pad,iw=+im.getAttribute('width'),ih=+im.getAttribute('height');const s=Math.min(W/iw,H/ih);im.style.maxHeight='none';im.style.width=Math.round(iw*s)+'px';im.style.height=Math.round(ih*s)+'px'})}
function setup(el,i,k){const sl=S[i];
  if(sl.type==='div')flapInit(el,k);
  el.querySelectorAll('.frame').forEach(f=>{const open=()=>{lbImg.src=f.dataset.src;lbImg.alt=f.querySelector('img').alt;lb.classList.add('on')};k.on(f,'click',open);k.on(f,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();open()}});
    if(!RM){k.on(f,'pointermove',e=>{const r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;f.style.transform=`rotateY(${x*9}deg) rotateX(${-y*7}deg) translateZ(10px)`});k.on(f,'pointerleave',()=>f.style.transform='')}});
  el.querySelectorAll('.tab').forEach(b=>k.on(b,'click',e=>{e.stopPropagation();el.querySelectorAll('.tab').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});el.querySelectorAll('.face').forEach(f=>f.hidden=f.dataset.f!==b.dataset.f);window.WX&&WX.tick()}));
  el.querySelectorAll('.leg').forEach(b=>k.on(b,'click',e=>{e.stopPropagation();const m=+b.dataset.m;const j=S.findIndex(s=>s.type==='div'&&s.mod===m);if(j>=0)go(j)}));
  el.querySelectorAll('input').forEach(x=>{k.on(x,'keydown',e=>e.stopPropagation());k.on(x,'pointerdown',e=>e.stopPropagation())});
  el.querySelectorAll('.card .n').forEach((n,j)=>{if(RM)return;let c=0;k.every(40,()=>{if(c++<10)n.textContent=(Math.random()*9+1|0);else n.textContent=n.dataset.to})});
  if(WIDGETS[sl.n]&&WIDGETS[sl.n].init)WIDGETS[sl.n].init(el,k);
  linkRaw(el,k);
  fitBody(el);if(document.fonts)document.fonts.ready.then(()=>{if(curEl===el)fitBody(el)});
}
function notes(i){const sl=S[i],n=sl.notes||'',box=document.getElementById('notes');
  box.innerHTML=`<h4>SPEAKER NOTES · SLIDE ${i+1} · ${esc(sl.title)}</h4>`+(n?n.split(/\n+/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join(''):'<p style="color:#8f9bad">No notes on this slide.</p>')}
const bar=document.getElementById('bar');
MODS.forEach((m,j)=>{const c=S.filter(s=>s.mod===j).length;const i=document.createElement('i');i.style.setProperty('--f',c);i.style.setProperty('--c',ACC[j]);i.title=m;bar.appendChild(i)});
function go(n,dir){
  n=Math.max(0,Math.min(S.length-1,n));if(n===cur)return;
  if(pend){const p=pend;pend=null;p()}
  dir=dir||(n>cur?1:-1);kill.forEach(f=>f());kill=[];
  const old=curEl,el=build(n);stage.appendChild(el);
  const fx=RM||!old?'none':(dir<0?'back':(S[n].fx||'taxi'));
  cur=n;curEl=el;
  try{if(location.hash!=='#s'+(n+1))history.replaceState(null,'','#s'+(n+1))}catch(e){}
  [...bar.children].forEach((b,j)=>{b.classList.toggle('on',j===S[n].mod);b.classList.toggle('past',j<S[n].mod)});
  notes(n);markOv();
  if(old){old.classList.add('leaving');old.removeAttribute('aria-label')}
  const done=()=>{if(old){old.getAnimations().forEach(x=>{try{x.cancel()}catch(e){}});old.remove()}el.getAnimations().forEach(x=>{if(!(window.CSSAnimation&&x instanceof CSSAnimation)&&!(window.CSSTransition&&x instanceof CSSTransition)){try{x.cancel()}catch(e){}}});fxl.innerHTML=''};
  transit(old,el,fx,done);
  try{dispatchEvent(new CustomEvent('deck:go',{detail:{n,fx,sl:S[n],el}}))}catch(e){}
  try{setup(el,n,ctx())}catch(e){console.error('setup',n+1,e)}
}
const E='cubic-bezier(.65,0,.25,1)';
function transit(a,b,fx,done){
  if(fx==='none'){done();return}
  const an=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:E},o));
  const fin=(x,cl)=>{const my=()=>{cl&&cl();done()};pend=my;x.onfinish=()=>{if(pend===my){pend=null;my()}}};
  if(fx==='taxi'||fx==='back'){const s=fx==='back'?-1:1;
    an(a,[{transform:'none',opacity:1},{transform:`translateX(${-s*22}%)`,opacity:0}],{duration:650});
    fin(an(b,[{transform:`translateX(${s*22}%)`,opacity:0},{transform:'none',opacity:1}],{duration:650}));return}
  if(fx==='hold'){const h=document.createElement('div');h.className='hl';h.style.setProperty('--acc',getComputedStyle(b).getPropertyValue('--acc'));h.innerHTML='<i></i><i></i><i class="d"></i><i class="d"></i>';fxl.appendChild(h);
    an(h,[{transform:'translateX(-170px)'},{transform:'translateX(1940px)'}],{duration:1000});
    an(b,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:1000});
    fin(an(a,[{opacity:1},{opacity:.15}],{duration:1000}));return}
  if(fx==='beacon'){const o=document.createElement('div');o.style.cssText='position:absolute;left:960px;top:540px;width:4400px;height:4400px;margin:-2200px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 290deg,#5dff9c10 300deg,#c8ffe0cc 330deg,#5fd3ff66 345deg,transparent 360deg)';
    fxl.appendChild(o);an(o,[{transform:'rotate(-40deg)',opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{transform:'rotate(300deg)',opacity:0}],{duration:1300,easing:'linear'});
    an(a,[{opacity:1},{opacity:0}],{duration:700});
    fin(an(b,[{opacity:0,transform:'scale(1.03)'},{opacity:0,offset:.35},{opacity:1,transform:'none'}],{duration:1300}));return}
  if(fx==='rush'){const c=document.createElement('canvas');c.width=1920;c.height=1080;c.style.cssText='position:absolute;inset:0';const g=c.getContext('2d');
    for(let i=0;i<240;i++){const y=Math.random()*1080,x0=Math.random()*1920,l=200+Math.random()*900;g.strokeStyle=['#fff','#5fd3ff','#3ee6c4','#9fb7ff'][i%4];g.globalAlpha=.2+Math.random()*.5;g.lineWidth=1+Math.random()*3;g.beginPath();g.moveTo(x0,y);g.lineTo(x0+l,y+l*.04);g.stroke()}
    fxl.appendChild(c);an(c,[{transform:'translateX(60%)',opacity:0},{opacity:1,offset:.35},{transform:'translateX(-80%)',opacity:0}],{duration:1000,easing:'ease-in-out'});
    an(a,[{transform:'none',opacity:1,filter:'blur(0)'},{transform:'translateX(-30%) scaleX(1.2)',opacity:0,filter:'blur(8px)'}],{duration:600,easing:'ease-in'});
    fin(an(b,[{transform:'translateX(30%) scaleX(1.15)',opacity:0,filter:'blur(8px)'},{opacity:0,offset:.4},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:1000}));return}
  if(fx==='fog'){const o=document.createElement('div');o.style.cssText='position:absolute;inset:-200px;background:radial-gradient(40% 30% at 30% 40%,#c9d0d8,transparent 70%),radial-gradient(45% 35% at 70% 60%,#aeb6c0,transparent 70%),radial-gradient(60% 50% at 50% 50%,#8d96a2,transparent 80%)';
    fxl.appendChild(o);an(o,[{opacity:0,transform:'translateX(-80px)'},{opacity:.95,offset:.5},{opacity:0,transform:'translateX(80px)'}],{duration:1600,easing:'ease-in-out'});
    an(a,[{opacity:1},{opacity:0}],{duration:800});
    fin(an(b,[{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:1600}));return}
  if(fx==='flash'){const o=document.createElement('div');o.style.cssText='position:absolute;inset:0;background:radial-gradient(70% 70% at 60% 30%,#ffffff,#cfe0ff 40%,#7f9cff00 80%)';
    let p='M1150 -20',x=1150,y=-20;while(y<1100){x+=(Math.random()-.5)*140;y+=50+Math.random()*60;p+=`L${x|0} ${y|0}`}
    o.innerHTML=`<svg viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%"><path d="${p}" fill="none" stroke="#fff" stroke-width="10" style="filter:drop-shadow(0 0 18px #9fc3ff) drop-shadow(0 0 40px #6f9bff)"/><path d="${p}" fill="none" stroke="#e9f1ff" stroke-width="3"/></svg>`;
    fxl.appendChild(o);an(o,[{opacity:0},{opacity:.85,offset:.06},{opacity:.1,offset:.16},{opacity:.7,offset:.26},{opacity:0}],{duration:950,easing:'linear'});
    an(a,[{opacity:1},{opacity:0}],{duration:240,easing:'linear'});
    fin(an(b,[{opacity:0,filter:'brightness(2.2)'},{opacity:0,offset:.25},{opacity:1,filter:'brightness(1)'}],{duration:1100}));return}
  an(a,[{opacity:1},{opacity:0}],{duration:350});
  fin(an(b,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:700}));
}
/* lightbox */
const lb=document.getElementById('lb'),lbImg=lb.querySelector('img');lb.addEventListener('click',()=>lb.classList.remove('on'));
/* overview */
const ovg=document.getElementById('ovg');
function buildOv(){ovg.innerHTML=S.map((s,i)=>`<button data-i="${i}" style="--c:${ACC[s.mod]}"><span class="n">${String(i+1).padStart(3,'0')} · ${esc(s.part)}</span><span class="h">${esc(s.title)}</span></button>`).join('')}
function markOv(){ovg.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',i===cur))}
ovg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;toggle('ov',false);go(+b.dataset.i)});
function toggle(id,v){document.getElementById(id).classList.toggle('on',v)}
function tog(id){document.getElementById(id).classList.toggle('on')}
function full(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else document.exitFullscreen()}catch(e){}}
addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')){if(e.key==='Escape')e.target.blur();else return}
  const k=e.key;
  if(lb.classList.contains('on')&&k==='Escape'){lb.classList.remove('on');return}
  if(['ArrowRight','PageDown',' '].includes(k)||(k==='Enter'&&!e.target.matches('button,[role=button]'))){e.preventDefault();go(cur+1)}
  else if(['ArrowLeft','PageUp','Backspace'].includes(k)){e.preventDefault();go(cur-1)}
  else if(k==='Home')go(0);else if(k==='End')go(S.length-1);
  else if(k==='n'||k==='N')tog('notes');
  else if(k==='o'||k==='O'||k==='g'||k==='G')tog('ov');
  else if(k==='f'||k==='F')full();
  else if(k==='Escape'){toggle('ov',false);toggle('notes',false);lb.classList.remove('on')}
});
document.getElementById('prev').onclick=()=>go(cur-1);
document.getElementById('next').onclick=()=>go(cur+1);
document.getElementById('bn').onclick=()=>tog('notes');
document.getElementById('bo').onclick=()=>tog('ov');
document.getElementById('bf').onclick=full;
let tx=null;vp.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
vp.addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)go(cur+(d<0?1:-1));tx=null});
addEventListener('pointermove',e=>{const s=document.getElementById('spot');s.style.setProperty('--mx',e.clientX+'px');s.style.setProperty('--my',e.clientY+'px')},{passive:true});
window.DECK={go,S,start(){buildOv();const m=/^#s(\d+)$/.exec(location.hash);go(m?(+m[1]-1):0);const t=document.getElementById('toast');setTimeout(()=>t.style.opacity=0,5200)}};
addEventListener('hashchange',()=>{const m=/^#s(\d+)$/.exec(location.hash);if(m&&+m[1]-1!==cur)go(+m[1]-1)});
})();

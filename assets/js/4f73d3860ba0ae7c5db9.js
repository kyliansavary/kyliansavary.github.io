{
const D=JSON.parse(document.getElementById('data').textContent);
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

/* Flight maneuvers in flight order. Every flight maneuver lesson is in exactly one group
   (tools/titles.js --check fails if one is missing or listed twice). */
const GROUPS=[
["Preflight and ground","preflight-assessment flight-deck-management engine-starting taxiing before-takeoff-check after-landing-parking-securing maneuver-lesson"],
["Takeoffs and landings","normal-takeoff-climb traffic-patterns normal-approach-landing go-around forward-slip short-field-takeoff short-field-landing soft-field-takeoff soft-field-landing power-off-180"],
["Basic flight","straight-and-level level-turns climbs-climbing-turns descents-descending-turns"],
["Slow flight, stalls and spins","slow-flight flight-characteristics-demo power-off-stalls power-on-stalls accelerated-stalls secondary-stall elevator-trim-stall cross-controlled-stall spins"],
["Ground reference","rectangular-course s-turns turns-around-a-point"],
["Performance maneuvers","steep-turns steep-spiral chandelles lazy-eights eights-on-pylons"],
["Navigation and communication","communications-light-signals pilotage-dead-reckoning navigation-systems-radar diversion lost-procedures"],
["Flying by instruments","instr-straight-and-level change-of-airspeed instr-constant-airspeed-climbs instr-constant-airspeed-descents constant-rate-climbs-descents instr-turns-to-headings timed-turns-compass instr-steep-turns unusual-attitudes radio-nav-instrument-reference"],
["Emergencies","systems-equipment-malfunctions emergency-approach-landing emergency-descent emergency-equipment-survival-gear"],
["Multiengine","oei-performance oei-airspeeds-configurations-demo maneuvering-one-engine-inop vmc-demo engine-failure-takeoff-before-vmc engine-failure-after-liftoff approach-landing-inop-engine oei-instrument-straight-turns oei-instrument-approach"]
];

/* What people type, then what the lessons call it. Both are searched.
   Hyphens, plurals, word order and one-letter typing mistakes need no entry here. */
const SAY=[
["lost comms","loss of communications"],["lost comm","loss of communications"],["lost communication","loss of communications"],["radio failure","loss of communications"],["nordo","loss of communications"],
["carb","carburetor"],["carb ice","carburetor icing"],["carburetor ice","carburetor icing"],
["multi","multiengine"],["multi engine","multiengine"],["multi engine","one engine inoperative"],["multiengine","one engine inoperative"],["twin","multiengine"],["twin","seminole"],
["oei","one engine inoperative"],["engine out","engine failure"],["engine out","engine inoperative"],["engine failure","emergency approach landing"],["single engine approach","approach inoperative engine"],
["vmca","vmc"],["lazy 8","lazy eight"],["8","eight"],["pylon 8","eights on pylons"],
["forced landing","emergency approach landing"],["engine failure landing","emergency approach landing"],["power off landing","power-off 180"],
["emergency procedure","emergency"],["emergency procedure","malfunction"],["recovery","recover"],["stall recovery","stall reduce aoa"],
["left turning tendency","torque p-factor"],["left turning tendency","spiraling slipstream"],
["rejected landing","go-around"],["balked landing","go-around"],["go round","go-around"],
["run up","before takeoff check"],["runup","before takeoff check"],["walkaround","preflight assessment"],["walk around","preflight assessment"],["preflight inspection","preflight assessment"],["start up","engine starting"],["engine start","engine starting"],
["light gun","light signals"],["light gun signals","light signals"],["light gun signals","light gun"],["radio call","communications"],["traffic circuit","traffic pattern"],
["ils","precision approach"],["vor approach","nonprecision approach"],["circle to land","circling approach"],["non precision","nonprecision"],["partial panel","loss of primary flight instrument"],
["compass turn","magnetic compass"],["mag compass","magnetic compass"],["magneto","mags"],
["xc","cross-country"],["bravo","class b"],["class bravo","class b"],["class charlie","class c"],["class delta","class d"],["class echo","class e"],["class golf","class g"],["w and b","weight balance"],["w b","weight balance"],["wb","weight balance"],["cg","center of gravity"],["aoa","angle of attack"],
["tpa","traffic pattern"],["tpa","pattern altitude"],["ppl","private pilot"],["wx","weather"],["cockpit","flight deck"],["o2","oxygen"],["checkride","practical test"],["flight test","practical test"],["bfr","flight review"],["signoff","endorsement"],["sign off","endorsement"],
["manuever","maneuver"],["manoeuvre","maneuver"],["maneuver speed","maneuvering speed"],["ifr","instrument"]
];

/* ---------- words ---------- */
const stem=w=>w.length<4||/\d/.test(w)?w.replace(/^(\d+)s$/,'$1'):w.replace(/(ss|sh|ch|x)es$/,'$1').replace(/ies$/,'y').replace(/([^sui])s$/,'$1');
const clean=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’'‘§]/g,'').replace(/\u2011|\u2010|\u2013/g,'-');
/* "Short-Field 91.211(a)" gives short, field, 91.211, a; joined adds shortfield */
const words=(s,joined)=>{const o=[];for(const c of clean(s).match(/[a-z0-9]+(?:[-.][a-z0-9]+)*/g)||[]){const p=c.split('-');for(const w of p)o.push(stem(w));if(joined&&p.length>1)o.push(stem(p.join('')))}return o};
const SMALL=new Set('a an the of to in on for and or with by at is are vs'.split(' '));
const hit=(t,w)=>w===t||(/^\d+$/.test(t)?w.startsWith(t+'.'):t.length>1&&w.startsWith(t));

const slug=x=>(x.d||(x.g==='man'?'maneuvers':'lessons'))+'/'+x.s;
/* #s20, not #20: Weather and Human Factors know only the first form, every other lesson knows both */
const href=(x,i)=>slug(x)+'/index.html'+(i?'#s'+i:'');
const seminole=x=>x.a==='me';
const name=x=>x.t+(x.g==='me'?' · Seminole':'');
/* CFII task codes are not shown on the cards, but search still finds them */
const codes=x=>[...new Set([...(x.m||[]),...(!x.c?[]:x.g==='cfii'?['CFII.'+x.c]:x.g==='foi'?['FI.'+x.c,'AI.'+x.c]:x.g==='cfi'||x.g==='pre'?['AI.'+x.c]:[])])];

/* ---------- search ---------- */
let IX,VOC;
function index(){
  if(IX) return; VOC=new Set();
  /* equal matches: section order, and flight order inside the maneuvers */
  const twin={},order=GROUPS.flatMap(g=>g[1].split(' '));D.forEach((x,i)=>{twin[x.s]=x.g==='man'?100+order.indexOf(x.s):x.g==='cfii'?300+i:x.g==='gen'?500:i});
  IX=D.map((x,i)=>{
    const extra=(x.w||'').split('|'),regs={};
    (x.r||'').split(';').forEach(p=>{const [k,v]=p.split(':');if(v)v.split(',').forEach(n=>(regs[n]=regs[n]||[]).push(k))});
    const T=words(x.t,1);
    const o={x,at:x.g==='me'?twin[x.s.slice(0,-5)]+.5:twin[x.s],first:words(x.t),T,
      alt:T.concat(words((seminole(x)?'Seminole PA-44 multiengine ':'')+({foi:'FOI fundamentals of instructing',cfii:'CFII instrument'}[x.g]||''),1)),
      code:codes(x).map(c=>c.toLowerCase()),
      S:x.k.map((t,j)=>({n:j+1,t,T:words(t,1),W:words(extra[j]||''),R:regs[j+1]||[]}))};
    o.alt.forEach(w=>VOC.add(w));o.S.forEach(s=>{s.T.forEach(w=>VOC.add(w));s.W.forEach(w=>VOC.add(w));s.R.forEach(w=>VOC.add(w))});
    return o});
  VOC=[...VOC];
}
/* every way to say the query: as typed (first), with the names above, and with two words joined (take off, takeoff) */
function ways(q){
  q=clean(q).replace(/\b(pa|ca|ir|ai|fi|cfii)[ -]([ivx]+)[ -]([a-z])\b/g,'$1.$2.$3').replace(/\.[krs]\d+[a-z]?\b/g,'').replace(/(\d+\.\d+)\s*(\([a-z0-9]+\)\s*)+/g,'$1 ');
  let base=words(q);
  if(base.some(w=>/^\d+\.\d+$/.test(w))) base=base.filter(w=>!/^(14|cfr|far|faa|part|section|sec|reg|regulation|rule)$/.test(w));
  const keep=a=>{const b=a.filter((w,i)=>!SMALL.has(w)||(w==='a'&&a[i-1]==='class'));return b.length?b:a};
  const out=[base],add=a=>{const k=a.join(' ');if(out.length<16&&!out.some(o=>o.join(' ')===k)) out.push(a)};
  for(const [from,to] of SAY_W) for(const v of out.slice()) for(let i=0;i+from.length<=v.length;i++)
    if(from.every((w,j)=>v[i+j]===w)&&!(to.length>=from.length&&to.every(w=>v.includes(w)))) add([...v.slice(0,i),...to,...v.slice(i+from.length)]);
  for(const v of out.slice(0,6)) for(let i=0;i+1<v.length;i++){const j=v[i]+v[i+1];if(j.length>5&&!SMALL.has(v[i])&&!SMALL.has(v[i+1])&&VOC.includes(j)) add([...v.slice(0,i),j,...v.slice(i+2)])}
  return out.map(keep).filter(a=>a.length);
}
const SAY_W=SAY.map(([a,b])=>[words(a),words(b).filter(w=>!SMALL.has(w))]);

function find(vs){
  const res=[];
  /* a full number such as 61.5 should not bring in 61.57 when 61.5 itself is there */
  const exact=new Set(vs.flat().filter(t=>/\./.test(t)&&(VOC.includes(t)||IX.some(o=>o.code.includes(t)))));
  const has=(t,L)=>exact.has(t)?L.includes(t):L.some(w=>hit(t,w));
  for(const o of IX){
    let best=9,slides=new Map(),near=0;
    for(const v of vs){
      const f=o.first.filter(w=>!SMALL.has(w));
      const inCode=t=>/\./.test(t)&&o.code.some(c=>c===t||c.endsWith('.'+t)||(!exact.has(t)&&c.startsWith(t)));
      let r=9;
      if(v.length===f.length&&v.every((w,i)=>w===f[i])) r=0;
      else if(v.every((w,i)=>f[i]&&hit(w,f[i]))) r=1;
      else if(v.length===1&&inCode(v[0])) r=1;
      else if(v.every(t=>has(t,o.T))) r=2;
      else if(v.every(t=>has(t,o.alt)||inCode(t))) r=3;
      const whole=v.every(w=>f.includes(w))?0:.5;
      if(r<9) best=Math.min(best,r+(r>1?whole:v===vs[0]?0:.25)); /* a lesson called what was typed, before one found by another name */
      const named=v.filter(t=>has(t,o.alt));
      if(r===9) near=Math.max(near,named.length/v.length);
      for(const s of o.S){
        const own=t=>has(t,s.T)?2:has(t,s.W)?1:has(t,s.R)?1:0;
        let sum=0,any=0,ok=true;
        for(const t of v){const p=own(t);if(p){any++;sum+=p}else if(r===9&&named.includes(t)) sum+=1;else{ok=false;break}}
        if(ok&&any){const q=sum/v.length;if(!(slides.get(s.n)||{q:0}).q||slides.get(s.n).q<q) slides.set(s.n,{s,q,reg:v.filter(t=>/^\d+\.\d/.test(t)&&!has(t,s.T)).map(t=>s.R.find(w=>w===t||hit(t,w))).filter(Boolean)})}
      }
    }
    const S=[...slides.values()].sort((a,b)=>a.s.n-b.s.n);
    if(best<9||S.length) res.push({x:o.x,at:o.at,best,near,S,top:S.filter(s=>s.q===2).length,
      exact:o.S.some(s=>[s.t,s.t.split(':')[0]].some(t=>vs[0].join(' ')===words(t).filter(w=>!SMALL.has(w)).join(' ')))?1:0}); /* a slide called just that, or that and a colon */
  }
  return res.sort((a,b)=>a.best-b.best||(a.best<9?a.at-b.at:(b.near-a.near||b.exact-a.exact||Math.min(b.top,5)-Math.min(a.top,5)||b.S.length-a.S.length||a.at-b.at)));
}
/* Nothing has every word: the lessons and slides that have the most of them. A rare word counts
   more than a common one, so "required documents" goes to documents. When only common words of
   the search are found, nothing is shown. */
const ASK=new Set('what whats how when where which who why do does did can could should i im my me we you your it if there need needs best good find explain tell about'.split(' '));
/* a search that starts like a question */
const asks=/^\s*(what|whats|how|when|where|which|who|why|do|does|did|can|could|should)[’'\s]/i;
const plain=vs=>vs.map(v=>v.filter(t=>!ASK.has(t))).filter(v=>v.length);
function closest(vs){
  const same=(t,L)=>L.some(w=>t.length<3?w===t:hit(t,w)),
    heavy={},all=IX.reduce((a,o)=>a+o.S.length,0);
  for(const t of new Set(vs.flat())){
    let n=0;for(const o of IX) for(const s of o.S) if(same(t,s.T)||same(t,s.W)) n++;
    heavy[t]=n?Math.log(1+all/(n+1)):5;
  }
  const res=[];
  for(const o of IX){
    let score=0;const slides=new Map();
    for(const v of vs){
      const full=v.reduce((a,t)=>a+heavy[t],0),named=v.filter(t=>same(t,o.alt)),seen=new Set(named);let top=0;
      for(const s of o.S){
        let q=0;for(const t of v){const p=same(t,s.T)?1:same(t,s.W)||same(t,s.R)?.85:0;if(p){q+=p*heavy[t];seen.add(t)}}
        if(!q) continue;
        /* a slide called little else, such as "Documents to carry", first */
        const own=s.T.filter(w=>!SMALL.has(w)&&!ASK.has(w));
        q=q/full*(1+.4*own.filter(w=>v.some(t=>same(t,[w]))).length/(own.length||1));
        top=Math.max(top,q);if(!(slides.has(s.n)&&slides.get(s.n).q>=q)) slides.set(s.n,{s,q,reg:[]});
      }
      const sum=a=>a.reduce((n,t)=>n+heavy[t],0)/full;
      score=Math.max(score,sum([...seen])*.15+Math.max(top,sum(named))*.85);
    }
    if(score) res.push({x:o.x,at:o.at,score,best:9,S:[...slides.values()]});
  }
  const most=Math.max(0,...res.map(o=>o.score));
  if(most<.35) return [];
  const q=Math.max(0,...res.flatMap(o=>o.S.map(s=>s.q)));
  for(const o of res) o.S=o.S.filter(s=>s.q>=q*.7).sort((a,b)=>a.s.n-b.s.n);
  return res.filter(o=>o.score>=most*.65&&(o.S.length||o.score>=most*.9)).sort((a,b)=>b.score-a.score||b.S.length-a.S.length||a.at-b.at).slice(0,6);
}
/* one letter wrong, missing, extra or swapped (two in a long word) */
function dist(a,b,max){
  if(Math.abs(a.length-b.length)>max) return 9;
  let p2,p=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){const e=a[i-1]===b[j-1]?0:1;c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+e);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1)}p2=p;p=c}
  return p[b.length];
}
function spell(q){
  let changed=false;
  const out=words(q).map(t=>{
    if(t.length<4||/\d/.test(t)||VOC.some(w=>hit(t,w))) return t;
    const max=t.length>7?2:1;let b=null,bd=max+1;
    for(const w of VOC){if(/\d|\./.test(w)||w.length<4) continue;const d=dist(t,w,max)+(w[0]===t[0]?0:.5);if(d<bd){bd=d;b=w}}
    if(b){changed=true;return b}return t});
  return changed?out.join(' '):null;
}
/* the same lesson for both airplanes, equally good: the airplane chosen on this page first */
const PAIR=new Set(D.filter(x=>x.g==='me').map(x=>x.s.slice(0,-5)));
function chosen(res){
  const at={};res.forEach((o,i)=>{at[o.x.s]=i});
  for(const s of PAIR){
    const a=at[s],b=at[s+'-pa44'];if(a===undefined||b===undefined) continue;
    const [A,B]=[res[a],res[b]];
    if(A.best===B.best&&A.near===B.near&&(a<b)===(ac==='me')){res[a]=B;res[b]=A}
  }
  return res;
}
function mark(s,ts){
  return s.split(/([\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*)/u).map((p,i)=>{
    if(!(i%2)) return esc(p);
    const w=stem(clean(p)),t=ts.find(t=>hit(t,w));
    if(!t) return esc(p);
    const n=w===t?p.length:Math.min(p.length,t.length);
    return '<mark>'+esc(p.slice(0,n))+'</mark>'+esc(p.slice(n))}).join('');
}

/* ---------- saved places (written by the lessons) ---------- */
function place(x){
  try{
    const p=JSON.parse(localStorage.getItem('slp:pos:'+slug(x)));
    if(!p||!(p.i>=0)) return null;
    return {at:p.i>0&&p.i<x.n-1?Math.floor(p.i)+1:0,done:!!p.done,t:+p.t||0};
  }catch(e){return null}
}
const cont=(x,p)=>p&&p.at?`<a class="cont" href="${esc(href(x,p.at))}" aria-label="Continue ${esc(name(x))} at slide ${p.at}">Continue at slide ${p.at}</a>`:'';
const fin=p=>p&&p.done?'<span class="fin">Finished</span>':'';

/* ---------- cards ---------- */
function facts(x){
  const mt=x.g==='man'||x.g==='me'||(!x.c&&(x.m||[]).length);
  const line=x.g==='cfii'?'':mt?(x.m||[]).join(' · '):['foi','cfi','pre'].includes(x.g)?'CFI · Area '+x.c.split('.')[0]+', Task '+x.c.split('.').pop():'General';
  return {line:(line?line+' · ':'')+x.n+' slides'+(x.g==='man'&&seminole(x)?' · Seminole':''),
    badge:x.g==='cfii'?'CFII':mt?x.m[0].split('.').slice(-2).join('.'):x.c};
}
function card(x,h){
  const f=facts(x),p=place(x);
  return `<div class="card ${x.g==='me'?'man':x.g}"><span class="code" aria-hidden="true">${esc(f.badge)}</span><div class="cb"><${h} class="ct"><a href="${esc(href(x))}">${esc(name(x))}</a></${h}><p>${esc(f.line)}${fin(p)}</p>${cont(x,p)}</div></div>`;
}
const AC='savary-aircraft';/* shared with se-me-toggle.js */
let ac='se';
const getAc=()=>{try{ac=localStorage.getItem(AC)==='me'?'me':'se'}catch(e){}};
function cards(){
  document.querySelectorAll('.grid[data-g]').forEach(g=>{g.innerHTML=D.filter(x=>x.g===g.dataset.g).map(x=>card(x,'h3')).join('')});
  const by={};D.forEach(x=>{by[x.s]=x});
  $('mangroups').innerHTML=GROUPS.map(([t,l],i)=>`<h3 class="gh" id="mg-${i+1}">${t}</h3><div class="grid">`+l.split(' ').map(s=>(ac==='me'&&by[s+'-pa44'])||by[s]).filter(Boolean).map(x=>card(x,'h4')).join('')+'</div>').join('');
  document.querySelectorAll('.acsw button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ac===ac)));fold();
  const last=D.map(x=>({x,p:place(x)})).filter(o=>o.p&&o.p.at).sort((a,b)=>b.p.t-a.p.t)[0];
  $('resume').hidden=!last;
  if(last) $('resume').innerHTML=`<div><h2>Continue where you left off</h2><p>${esc(name(last.x))}</p></div><a class="btn" href="${esc(href(last.x,last.p.at))}">Continue at slide ${last.p.at}<span class="vh"> of ${esc(name(last.x))}</span></a>`;
}

/* ---------- phones: each subject is one row, and a tap opens it ---------- */
const phone=matchMedia('(max-width:760px)');
let opened=new Set();try{opened=new Set(JSON.parse(sessionStorage.getItem('slp:open'))||[])}catch(e){}
const folds=()=>[...document.querySelectorAll('#browse>section:not(.resume)>h2,#mangroups>.gh')];
const box=h=>h.matches('.gh')?h:h.parentNode;
function fold(){
  for(const h of folds()){
    const b=box(h),old=h.querySelector('.fold');
    if(!phone.matches){if(old) h.textContent=old.firstChild.textContent;continue}
    const on=opened.has(b.id);b.classList.toggle('open',on);
    if(!old){
      const n=(h===b?h.nextElementSibling:b).querySelectorAll('.card').length,t=h.textContent;
      h.innerHTML=`<button type="button" class="fold"><span>${esc(t)}</span><small>${count(n,b.id==='standards'?'page':'lesson')}</small></button>`;
    }
    h.firstChild.setAttribute('aria-expanded',String(on));
  }
}
function unfold(id,on=true){
  const t=document.getElementById(id);if(!t) return;
  const c=t.closest('#browse>section');
  for(const x of [c,t.matches('.gh')?t:null]) if(x) x===t&&!on?opened.delete(x.id):opened.add(x.id);
  try{sessionStorage.setItem('slp:open',JSON.stringify([...opened]))}catch(e){}
  fold();
}
$('browse').addEventListener('click',e=>{const f=e.target.closest('.fold');if(!f) return;unfold(box(f.parentNode).id,f.getAttribute('aria-expanded')!=='true')});
phone.addEventListener('change',fold);
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(!phone.matches||!id) return;unfold(id);const t=document.getElementById(id);if(t) t.scrollIntoView()});

/* ---------- results ---------- */
const FEW=5;let R=[],T=[],say;
const slideLi=o=>`<li><a href="${esc(o.h)}"><b>Slide ${o.s.n}</b><span>${mark(o.s.t,T)}${o.reg.length?` <i>mentions ${esc([...new Set(o.reg)].join(', '))}</i>`:''}</span></a></li>`;
const slidesOf=(r,all)=>(all?r.S:r.S.length<=FEW?r.S:r.S.slice().sort((a,b)=>b.q-a.q||a.s.n-b.s.n).slice(0,FEW).sort((a,b)=>a.s.n-b.s.n)).map(o=>slideLi({...o,h:href(r.x,o.s.n)})).join('');
const count=(n,w)=>n+' '+w+(n===1?'':'s');
/* the handout is not a slide, so say where it is */
const HAND=/\b(hand-?outs?|print(able|ed|ing|out|outs)?|pdfs?)\b/gi,ONLY=/^(one|page|a|the|for|lesson|lessons|summary|to|of|\W)*$/i;
function draw(){
  let q=$('q').value.trim();const hand=q.search(HAND)>=0,on=clean(q).replace(/[^a-z0-9]/g,'').length>1;
  document.body.classList.toggle('searching',on);
  $('browse').hidden=on;$('results').hidden=!on;
  if(!on){clearTimeout(say);$('live').textContent='';return}
  $('tip').hidden=!hand;
  if(hand){
    $('tip').textContent='Every lesson has a one-page handout to print. Open the lesson and choose “One-page handout” on its first slide.';
    q=q.replace(HAND,' ').replace(/\s+/g,' ').trim();
    if(ONLY.test(q)){clearTimeout(say);say=setTimeout(()=>{$('live').textContent=$('tip').textContent},600);$('count').textContent='';$('none').hidden=true;$('list').innerHTML='';return}
  }
  index();
  let vs=ways(q),note='';if(asks.test(q)&&plain(vs).length) vs=plain(vs);R=find(vs);
  if(!R.length){const s=spell(q);if(s){vs=ways(s);R=find(vs);note=` for “${s}”`}}
  let near=false;
  if(!R.length){
    /* a question: "what is a stall" is a search for stall */
    const p=plain(vs);
    if(p.length){R=find(p);if(!R.length){R=closest(p);near=R.length>0}if(R.length) vs=p}
  }
  chosen(R);
  T=[...new Set(vs.flat())];
  const n=R.reduce((a,r)=>a+r.S.length,0),named=R.filter(r=>r.best<9).length;
  const msg=near?`No lesson or slide title has all these words${note&&' ('+note.trim()+')'}. Closest matches:`:R.length?[count(R.length,'lesson'),n?count(n,'matching slide'):''].filter(Boolean).join(', ')+note:'No lesson or slide title matches “'+q+'”';
  $('count').textContent=msg;
  clearTimeout(say);say=setTimeout(()=>{$('live').textContent=msg},600);
  $('none').hidden=!!R.length;
  $('list').innerHTML=R.map((r,i)=>{
    const f=facts(r.x),p=place(r.x);
    return (i===named&&named?'<li class="div">More lessons with matching slides</li>':'')+
    `<li class="res ${r.x.g==='me'?'man':r.x.g}"><h3><a href="${esc(href(r.x))}">${mark(r.x.t,T)}${r.x.g==='me'?' <span class="me">Seminole</span>':ac==='me'&&PAIR.has(r.x.s)?' <span class="me">Pilot 100i</span>':''}</a></h3><p>${esc(f.line)}${fin(p)}</p>${cont(r.x,p)}`+
    (r.S.length?`<ul>${slidesOf(r)}</ul>`:'')+(r.S.length>FEW?`<button type="button" class="all" data-i="${i}">Show all ${r.S.length}<span class="vh"> matching slides in ${esc(name(r.x))}</span></button>`:'')+'</li>'}).join('');
}

/* ---------- wiring ---------- */
const q=$('q');let url;
/* keep the search in the address, so Back from a lesson returns to the results */
const keep=()=>{clearTimeout(url);url=setTimeout(()=>{try{history.replaceState(null,'',location.pathname+(q.value.trim()?'?q='+encodeURIComponent(q.value.trim()):'')+(q.value.trim()?'':location.hash))}catch(e){}},300)};
q.addEventListener('input',()=>{draw();keep()});
q.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key==='ArrowDown'){const a=!$('results').hidden&&$('list').querySelector('a');if(a){e.preventDefault();a.focus()}}
  else if(e.key==='Escape'&&q.value){e.preventDefault();clear()}
});
function clear(){q.value='';draw();keep()}
$('clear').addEventListener('click',()=>{clear();q.focus()});
$('list').addEventListener('click',e=>{
  const b=e.target.closest('.all');if(!b) return;
  const ul=b.previousElementSibling;ul.innerHTML=slidesOf(R[b.dataset.i],1);b.remove();
  const a=ul.children[0]&&ul.querySelector('a');if(a) a.focus({preventScroll:true});
});
document.querySelector('.acsw').addEventListener('click',e=>{
  const b=e.target.closest('button[data-ac]');if(!b) return;
  ac=b.dataset.ac;try{localStorage.setItem(AC,ac)}catch(e){}cards();draw();
});
/* the airplane was changed in another tab */
addEventListener('storage',e=>{if(e.key===AC){getAc();cards();draw()}});
/* a link to a section that the search has hidden clears the search first */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&$('browse').hidden) clear()});
/* coming back from a lesson: show the new place */
addEventListener('pageshow',e=>{if(e.persisted){getAc();cards();draw()}});
try{const v=new URLSearchParams(location.search).get('q');if(v) q.value=v}catch(e){}
getAc();cards();draw();
/* the cards are drawn after the browser has looked for the section in the address */
if(location.hash&&!location.search){if(phone.matches) unfold(location.hash.slice(1));const t=document.getElementById(location.hash.slice(1));if(t) t.scrollIntoView()}
}

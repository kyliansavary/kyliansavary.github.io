{
/* CFI Area II Task K, Endorsements and Logbook Entries. Deck engine after the Night Operations template; look: the logbook ledger */
const S = [];
const NOTES = window.__NOTES || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
/* Study view on an iPad: ordinary text at least 23 stage pixels (14 on the screen). big is true while a slide is built for Study;
   Teach, the phone reading view and the handout get the slide without the class kb and with the first sizes. o.b is the Study size in a drawing */
let big = false;
const txt = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||'#ecefe6'}" font-size="${(big&&o.b)||o.s||24}" font-weight="${o.w||700}" text-anchor="${o.a||'middle'}" font-family="${o.mono?'B612 Mono,monospace':'B612,sans-serif'}" ${o.extra||''}>${t}</text>`;
const card = (h,p,c='#d89a2b',cls='') => `<div class="card ${cls}" style="--c:${c}"><h3>${h}</h3><p>${p}</p></div>`;
const paper = (h,body,cls='',st='') => `<div class="paper ${cls}" style="${st}"><h3>${h}</h3>${body}</div>`;
/* AC 61-65K Appendix A signature line format */
const SIG = '/s/ [date] J. J. Jones 987654321CFI RE 12-31-2026';
function picker(el, sel, cb, k){
  const bs=[...el.querySelectorAll(sel)];
  bs.forEach(b=>k.on(b,'click',()=>{ bs.forEach(x=>x.classList.toggle('on',x===b)); cb(b.dataset.v,b); }));
  return bs;
}
/* month arithmetic for calendar-month rules */
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const mAdd=(y,m,n)=>{ const t=y*12+m+n; return [Math.floor(t/12), ((t%12)+12)%12]; };
const mStr=(y,m)=>MN[m]+' '+y;
const lastDay=(y,m)=>new Date(Date.UTC(y,m+1,0)).getUTCDate();

/* ---------- learning blocks: .check, .wx, .recap, .ce (styles and sprite injected once) ---------- */
const LRN_CSS="/* LEARNING BLOCKS copied from maneuvers/_deck/deck.css (this page does not load deck.css); tokens scoped to the stage */\n#stage,.rv,.rv-dlg{--cy:#26dcf2;--gn:#3dff8f;--ln:#2c4537;--mg:#ff4fd8;--rd:#ff6a5c;--am:#ffb21e}\n/* force colours: lift cyan, drag magenta, weight amber, thrust green; flight path light blue on any slide that shows forces */\n:root{--lift:#26dcf2;--drag:#ff4fd8;--weight:#ffb21e;--thrust:#3dff8f;--path:#9fd3ff}\n.lift{color:var(--lift)}.drag{color:var(--drag)}.weight{color:var(--weight)}.thrust{color:var(--thrust)}.path{color:var(--path)}\n/* shared SVG sprite (markers + airplane symbols), placed once per page; must not be display:none or markers vanish */\nsvg.lrn-defs{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}\n/* inline airplane icon: <svg class=\"acg\" viewBox=\"-32 -32 64 64\"><use href=\"#ac-top\" x=\"-32\" y=\"-32\" width=\"64\" height=\"64\"/></svg> */\nsvg.acg{display:inline-block;width:1.4em;height:1.4em;vertical-align:-.3em;overflow:visible;margin:0 .15em}\n\n/* ---------- .check: check-yourself card (native details/summary; works without JS and in print) ---------- */\ndetails.check{display:block;background:#04121acc;border:1.5px dashed #26dcf288;border-radius:14px;padding:16px 24px 18px;max-width:1400px;transition:border-color .3s,background .3s}\ndetails.check[open]{border-style:solid;border-color:#3dff8f88;background:#04140ccc}\ndetails.check>summary{display:block;list-style:none;cursor:pointer;position:relative;padding:26px 0 0 62px;min-height:44px;font-size:27px;line-height:1.35;color:#eef3f7}\ndetails.check>summary::-webkit-details-marker{display:none}\ndetails.check>summary::before{content:\"?\";position:absolute;left:0;top:4px;width:42px;height:42px;border-radius:50%;border:2px solid var(--cy);color:var(--cy);background:#000;font:700 24px/38px \"B612 Mono\",monospace;text-align:center;box-shadow:0 0 12px #26dcf244}\ndetails.check>summary::after{content:\"CHECK YOURSELF \\00B7  CLICK OR ENTER TO REVEAL\";position:absolute;left:62px;top:0;font:700 14px \"B612 Mono\",monospace;letter-spacing:.18em;color:#26dcf2aa;white-space:nowrap}\ndetails.check[open]>summary::before{content:\"\\2713\";border-color:var(--gn);color:#001a0a;background:var(--gn);box-shadow:0 0 12px #3dff8f66}\ndetails.check[open]>summary::after{content:\"CHECK YOURSELF \\00B7  ANSWER\";color:#3dff8faa}\ndetails.check>summary:hover::before{box-shadow:0 0 18px #26dcf2aa}\ndetails.check>summary:focus-visible{outline:3px solid var(--mg);outline-offset:6px;border-radius:6px}\ndetails.check>summary b{color:#fff}\ndetails.check>:not(summary){margin:12px 0 0 62px;font-size:24px;line-height:1.4;color:var(--gn);max-width:1250px}\ndetails.check>:not(summary) b{color:#fff}\n/* the answer keeps its space while closed, so opening it never moves the slide and the fit engine measures it */\ndetails.check::details-content{content-visibility:visible}\ndetails.check:not([open])>:not(summary){visibility:hidden}\ndetails.check.sm{padding:12px 18px 14px}\ndetails.check.sm>summary{font-size:22px;padding-left:54px;padding-top:24px}details.check.sm>summary::before{width:36px;height:36px;font-size:20px;line-height:32px}\ndetails.check.sm>summary::after{left:54px;font-size:13px}\ndetails.check.sm>:not(summary){margin-left:54px;font-size:21px}\n\n/* ---------- .recap: \"What you now know\" ---------- */\n.recap{display:flex;flex-direction:column;gap:28px;max-width:1500px}\n.recap>ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;counter-reset:rc}\n.recap>ol>li{counter-increment:rc;position:relative;padding:15px 24px 15px 88px;background:#0b1017e8;border:1px solid var(--ln);border-left:4px solid var(--gn);border-radius:12px;font-size:29px;line-height:1.3;color:#e3eaf1}\n.recap>ol>li::before{content:counter(rc,decimal-leading-zero);position:absolute;left:24px;top:15px;font:700 28px/1.3 \"B612 Mono\",monospace;color:var(--gn);text-shadow:0 0 10px #3dff8f66}\n.recap>ol>li b{color:#fff}\n.recap.two{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;align-items:start;max-width:none}\n.recap.sm>ol>li{font-size:24px;padding:11px 20px 11px 76px}.recap.sm>ol>li::before{font-size:23px;left:20px;top:11px}\n\n/* ---------- .wx: worked example, numbered steps (operation | result), final row highlighted, source line ---------- */\nfigure.wx{margin:0;max-width:1500px}\n.wx table{border-collapse:separate;border-spacing:0;width:100%;font-size:25px;counter-reset:wx;background:#0b1017e8;border:1px solid var(--ln);border-radius:14px;overflow:hidden}\n.wx thead th{font-family:\"Chakra Petch\",sans-serif;font-weight:600;text-align:left;color:#9fb0c2;font-size:20px;letter-spacing:.04em;padding:11px 18px;border-bottom:2px solid #2a3646;background:#0f141c}\n.wx tbody th,.wx tbody td{padding:13px 18px;border-bottom:1px solid #1b2430;vertical-align:middle;line-height:1.3;text-align:left}\n.wx tbody th{counter-increment:wx;position:relative;padding-left:70px;font-weight:700;color:#fff;width:28%}\n.wx tbody th::before{content:counter(wx);position:absolute;left:18px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:2px solid #3c4a5c;color:#9fb0c2;font:700 18px/30px \"B612 Mono\",monospace;text-align:center}\n.wx td.op{font-family:\"B612 Mono\",monospace;color:#cfd8e2;font-size:23px}\n.wx td.res{font-family:\"B612 Mono\",monospace;font-weight:700;color:var(--cy);text-align:right;white-space:nowrap;width:1%}\n.wx tbody tr:last-child>*{background:#3dff8f14;border-bottom:0}\n.wx tbody tr:last-child th{color:var(--gn)}\n.wx tbody tr:last-child th::before{border-color:var(--gn);background:var(--gn);color:#001a0a}\n.wx tbody tr:last-child td.res{color:var(--gn);font-size:30px;text-shadow:0 0 12px #3dff8f55}\n.wx figcaption{margin-top:10px;font-size:18px;color:#7d8898;line-height:1.35}\n.wx figcaption::before{content:\"SOURCE  \";font-family:\"B612 Mono\",monospace;color:#26dcf2aa;letter-spacing:.1em}\n.wx.sm table{font-size:21px}.wx.sm tbody th,.wx.sm tbody td{padding:9px 14px}.wx.sm tbody th{padding-left:60px}.wx.sm tbody th::before{left:14px;width:30px;height:30px;font-size:16px;line-height:26px}.wx.sm td.op{font-size:20px}.wx.sm tbody tr:last-child td.res{font-size:25px}\n\n/* ---------- .chartpath: annotated POH chart redraw (SVG) ---------- */\nsvg.chartpath{display:block;width:100%;height:auto;overflow:visible}\nsvg.chartpath text{font-family:B612,sans-serif}\n.chartpath .panel{fill:#070b11;stroke:#2a3646;stroke-width:1.5}\n.chartpath .grid{stroke:#1a2330;stroke-width:1;fill:none}\n.chartpath .grid.maj{stroke:#263142}\n.chartpath .axis{stroke:#5b6878;stroke-width:2;fill:none}\n.chartpath .curve{stroke:#5f7186;stroke-width:1.6;fill:none}\n.chartpath .curve.ref{stroke:#8d9aab;stroke-dasharray:7 6}\n.chartpath .tk{fill:#8d9aab;font:500 15px \"B612 Mono\",monospace}\n.chartpath .ttl{fill:#cfd8e2;font-size:17px;font-weight:700}\n.chartpath .rd{fill:none;stroke:var(--weight);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;marker-end:url(#lrn-arw-am);filter:drop-shadow(0 0 4px #ffb21e88)}\n.chartpath .dot{fill:var(--weight)}\n.chartpath .pill circle{fill:var(--weight)}\n.chartpath .pill .n{fill:#1a1000;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill rect{fill:#000;stroke:var(--weight);stroke-width:1.5}\n.chartpath .pill .v{fill:#fff;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill.fin circle{fill:var(--gn)}.chartpath .pill.fin rect{stroke:var(--gn)}.chartpath .pill.fin .v{fill:var(--gn)}\n/* optional: legs draw in order when the slide opens; give each .rd pathLength=\"1\" and style=\"--i:0\", \"--i:1\", ... */\n@keyframes lrnDraw{from{stroke-dashoffset:1;opacity:0}8%{opacity:1}to{stroke-dashoffset:0;opacity:1}}\n.s.on .chartpath .rd[pathLength]{stroke-dasharray:1 1;animation:lrnDraw .7s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(var(--i,0)*.55s + .3s)}\n@keyframes lrnFade{from{opacity:0}to{opacity:1}}\n.s.on .chartpath .pill[style*=\"--i\"]{animation:lrnFade .45s ease both;animation-delay:calc(var(--i,0)*.55s + .7s)}\n\n/* ---------- .ce: cause-and-effect diagram (SVG) ---------- */\nsvg.ce{display:block;width:100%;height:auto;overflow:visible}\nsvg.ce text{font-family:B612,sans-serif}\n.ce .nd rect{fill:#0b1017;stroke:#3a4656;stroke-width:1.5}\n.ce .nd text{fill:#eef3f7;font-size:22px;font-weight:700;text-anchor:middle;dominant-baseline:central}\n.ce .nd .sub{fill:#8d9aab;font-size:16px;font-weight:400}\n.ce .nd.lift rect{stroke:var(--lift)}.ce .nd.drag rect{stroke:var(--drag)}.ce .nd.weight rect{stroke:var(--weight)}.ce .nd.thrust rect{stroke:var(--thrust)}.ce .nd.path rect{stroke:var(--path)}.ce .nd.rd rect{stroke:var(--rd);fill:#1a0809}\n.ce .ar{fill:none;stroke:#cfd8e2;stroke-width:2;stroke-linecap:round;marker-end:url(#lrn-arw)}\n.ce .ar.lift{stroke:var(--lift);marker-end:url(#lrn-arw-lift)}\n.ce .ar.drag{stroke:var(--drag);marker-end:url(#lrn-arw-drag)}\n.ce .ar.weight{stroke:var(--weight);marker-end:url(#lrn-arw-weight)}\n.ce .ar.thrust{stroke:var(--thrust);marker-end:url(#lrn-arw-thrust)}\n.ce .ar.path{stroke:var(--path);marker-end:url(#lrn-arw-path)}\n.ce .ar.rd{stroke:var(--rd);marker-end:url(#lrn-arw-rd)}\n.ce .ar.dash{stroke-dasharray:8 7}\n.ce .ar.force{stroke-width:5}\n.ce .lb rect{fill:#04060a;stroke:#3a4656;stroke-width:1.2}\n.ce .lb text{fill:#cfd8e2;font:700 15px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central;letter-spacing:.04em}\n.ce .lb.lift text{fill:var(--lift)}.ce .lb.drag text{fill:var(--drag)}.ce .lb.weight text{fill:var(--weight)}.ce .lb.thrust text{fill:var(--thrust)}.ce .lb.path text{fill:var(--path)}.ce .lb.rd text{fill:var(--rd)}\n.ce .lb.lift rect{stroke:#26dcf266}.ce .lb.drag rect{stroke:#ff4fd866}.ce .lb.weight rect{stroke:#ffb21e66}.ce .lb.thrust rect{stroke:#3dff8f66}.ce .lb.rd rect{stroke:#ff454566}\n.ce .note{fill:#8d9aab;font-size:16px}\n@media print{details.check:not([open])>:not(summary){visibility:visible}}\n\n/* ledger tuning */\n.wx thead th{font-family:B612,sans-serif}\n.recap>ol>li{background:#0f1c15ee}\n.ce .nd rect{fill:#0d1913}\n.ce .nd.rd rect{fill:#2a1211}\n.ce .nd.thrust rect{fill:#0f2618}\n.ce .nd.weight rect{fill:#22190b}\n";
const LRN_SPRITE="<svg class=\"lrn-defs\" aria-hidden=\"true\" focusable=\"false\">\n  <defs>\n    <!-- arrowheads (fixed 16 px, user units) for .ce arrows and .chartpath reading paths -->\n    <marker id=\"lrn-arw\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#cfd8e2\"/></marker>\n    <marker id=\"lrn-arw-lift\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#26dcf2\"/></marker>\n    <marker id=\"lrn-arw-drag\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4fd8\"/></marker>\n    <marker id=\"lrn-arw-weight\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n    <marker id=\"lrn-arw-thrust\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#3dff8f\"/></marker>\n    <marker id=\"lrn-arw-path\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#9fd3ff\"/></marker>\n    <marker id=\"lrn-arw-rd\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4545\"/></marker>\n    <marker id=\"lrn-arw-am\" viewBox=\"0 0 10 10\" refX=\"7\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"18\" markerHeight=\"18\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n  </defs>\n  <!-- airplane, top view, nose toward -y -->\n  <symbol id=\"ac-top\" viewBox=\"-32 -32 64 64\" overflow=\"visible\">\n    <path d=\"M0-26 C3-26 4-20 4-12 L4-4 L30 4 L30 10 L4 7 L3 20 L11 25 L11 29 L0 27 L-11 29 L-11 25 L-3 20 L-4 7 L-30 10 L-30 4 L-4 -4 L-4-12 C-4-20 -3-26 0-26Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <circle r=\"2.5\" cy=\"-14\" style=\"fill:var(--ac-mark,#26dcf2)\"/>\n  </symbol>\n  <!-- airplane, side view, nose toward +x -->\n  <symbol id=\"ac-side\" viewBox=\"-42 -21 84 42\" overflow=\"visible\">\n    <path d=\"M30 0 C30-4 24-7 14-7 L4-8 L-2-15 L-8-15 L-6-7 L-26-6 L-34-18 L-40-18 L-37-3 C-37 2 -30 3 -20 3 L16 4 C25 4 30 3 30 0Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <path d=\"M8-6 L-8-5\" style=\"stroke:var(--ac-mark,#26dcf2)\" stroke-width=\"3\"/>\n    <rect x=\"28\" y=\"-9\" width=\"3\" height=\"18\" fill=\"#8d9aab\"/>\n  </symbol>\n</svg>";
(function(){ const st=document.createElement('style'); st.id='lrn-css'; st.textContent=LRN_CSS; document.head.appendChild(st); document.body.insertAdjacentHTML('afterbegin',LRN_SPRITE); })();
/* owner rule (Dec 22): no check-yourself reveals; each former check is shown as a labelled worked example, question and answer both visible */
const chk=(q,a,cls='')=>`<div class="exq ${cls}"><div class="exq-k">Worked example</div><p class="exq-q">${q}</p><p class="exq-a">${a}</p></div>`;
const wxT=(rows,cap,cls='')=>`<figure class="wx ${cls}"><table><thead><tr><th>Step</th><th>Working</th><th>Result</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th><td class="op">${r[1]}</td><td class="res">${r[2]}</td></tr>`).join('')}</tbody></table><figcaption>${cap}</figcaption></figure>`;
const nd=(x,y,w,h,t,sub,cls='')=>{ const L=[].concat(t); const y0=sub?-12-(L.length-1)*14:-(L.length-1)*14; return `<g class="nd ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14"/>${L.map((l,i)=>`<text y="${y0+i*28}">${l}</text>`).join('')}${sub?`<text class="sub" y="${y0+(L.length-1)*28+32}">${sub}</text>`:''}</g>`; };
/* the same box for Study: sub can be a list of lines */
const nb=(x,y,w,h,t,sub,cls='')=>{ const L=[].concat(t), U=[].concat(sub||[]); let v=-((L.length-1)*29+(U.length?(U.length-1)*27+33:0))/2; return `<g class="nd ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14"/>${L.map((l,i)=>`<text y="${v+i*29}">${l}</text>`).join('')}${U.map((l,i)=>`<text class="sub" y="${v+(L.length-1)*29+33+i*27}">${l}</text>`).join('')}</g>`; };
const ar=(d,cls='')=>`<path class="ar ${cls}" d="${d}"/>`;
const lb=(x,y,w,t,cls='')=>`<g class="lb ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="-16" width="${w}" height="32" rx="16"/><text>${t}</text></g>`;
const ce=(vb,label,inner,st='')=>`<svg class="ce" viewBox="${vb}" role="img" aria-label="${label}" style="${st}">${inner}</svg>`;
const AC=(c1='#1f3b73',c2='#6fa3d8')=>`<svg viewBox="-32 -32 64 64" width="44" height="44" aria-hidden="true"><use href="#ac-top" x="-32" y="-32" width="64" height="64" style="--ac-fill:${c1};--ac-mark:${c2}"/></svg>`;

/* ---------- deck engine ---------- */
(function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = -1, curEl = null, kill = [], pend = null;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

/* ambient: a pen nib slowly writing along the ledger rules */
const amb=document.getElementById('amb'), ac=amb.getContext('2d'); amb.width=960; amb.height=540;
const INK=[]; const pen={x:60,row:0};
function ambDraw(){
  ac.clearRect(0,0,960,540);
  pen.x+=1.4; if(pen.x>900){ pen.x=60; pen.row=(pen.row+1)%3; if(INK.length>1200) INK.splice(0,400); }
  const y=470+pen.row*27+Math.sin(pen.x/9)*4*Math.sin(pen.x/37);
  INK.push([pen.x,y,pen.row]);
  ac.lineWidth=1.3; ac.strokeStyle='rgba(156,195,236,.35)'; ac.beginPath();
  for(let i=1;i<INK.length;i++){ const a=INK[i-1], b=INK[i]; if(b[0]<a[0]||a[2]!==b[2]) continue; ac.moveTo(a[0],a[1]); ac.lineTo(b[0],b[1]); }
  ac.stroke();
  ac.fillStyle='rgba(216,154,43,.8)'; ac.beginPath(); ac.moveTo(pen.x,y); ac.lineTo(pen.x+10,y-26); ac.lineTo(pen.x+16,y-22); ac.closePath(); ac.fill();
}
let lastA=0; (function loop(t){ if(t-lastA>40){ambDraw(); lastA=t;} requestAnimationFrame(loop); })(0);

function ctx(){ const k={ every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;}, after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f)=>{el.addEventListener(ev,f); kill.push(()=>el.removeEventListener(ev,f));} }; return k; }

function chrome(sl, i){
  let h='';
  // the dot, the separator and the word on slide 1 are drawn by the style sheet: the reading view reads out only the words
  if (sl.tag) h += `<div class="kick in"${i?'':` data-p="· ${sl.part}"`}><span>${sl.tag}</span>${i?`<span class="dim">${sl.part||''}</span>`:''}</div>`;
  if (sl.reg) h += `<div class="tab"><small>REFERENCE</small><span>${sl.reg}</span></div>`;
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="pg">${String(i+1).padStart(2,'0')}</div>`;
  return h;
}
const plain=()=>document.body.classList.contains('lt-read')||document.body.classList.contains('ho-on'); // reading view, handout
const taught=()=>!!window.__lessonTeach&&window.__lessonTeach.mode()==='teach';
function build(i, again){
  big = !plain() && (again ? !document.body.classList.contains('teach') : !taught());
  const sl=S[i], el=document.createElement('section'); el.className='s '+(sl.cls||'')+(big?' kb kb-'+sl.from:'');
  el.innerHTML = chrome(sl,i) + sl.html();
  return el;
}
function notes(i){
  const sl=S[i]; const n = sl.notes!=null ? sl.notes : (NOTES[sl.from]||'');
  const box=document.getElementById('notes');
  box.innerHTML = `<h4>Speaker notes · slide ${i+1}: ${esc(sl.title||'')}</h4>` + (n ? n.split(/\n+/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join('') : '<p class="dim">No notes on this slide.</p>');
}
function go(n, dir, again){
  n=Math.max(0,Math.min(S.length-1,n)); if(n===cur&&!again) return; if(pend) pend(true);
  dir = dir || (n>cur?1:-1);
  kill.forEach(f=>f()); kill=[];
  const old=curEl, el=build(n,again); stage.appendChild(el);
  const fx = RM||!old||again ? 'none' : (dir<0 ? 'back' : (S[n].fx||'turn'));
  cur=n; curEl=el;
  try{ if(location.hash!=='#s'+(n+1)) history.replaceState(null,'','#s'+(n+1)); }catch(e){}
  document.getElementById('barf').style.width=((n+1)/S.length*100)+'%';
  notes(n); markOv();
  // pend is the transition under way; pend(true) ends it now, so a quick press is never lost
  const done=now=>{ if(pend!==done) return; pend=null; if(now===true){ GroundKit.settle([old,el,stage]); fxl.innerHTML=''; } if(old) old.remove(); };
  pend=done;
  transit(old,el,fx,done);
  if (S[n].init) { try{ S[n].init(el, ctx()); }catch(e){ console.error('init',n+1,e); } }
  kit.moved();
}
const E='cubic-bezier(.65,0,.25,1)';
function transit(a,b,fx,done){
  if(fx==='none'){ done(); return; }
  const an=(el,k,o)=>el.animate(k,Object.assign({fill:'forwards',easing:E},o));
  if(fx==='slide'||fx==='back'){ const s=fx==='back'?-1:1;
    an(a,[{transform:'none',opacity:1},{transform:`translateX(${-s*18}%)`,opacity:0}],{duration:600});
    an(b,[{transform:`translateX(${s*18}%)`,opacity:0},{transform:'none',opacity:1}],{duration:600}).onfinish=done; return; }
  if(fx==='turn'){ /* the page turns from the left edge like a logbook leaf */
    a.style.transformOrigin='0 50%';
    an(a,[{transform:'perspective(2600px) rotateY(0)',opacity:1},{transform:'perspective(2600px) rotateY(-70deg)',opacity:0}],{duration:560,easing:'ease-in'});
    an(b,[{transform:'translateX(40px)',opacity:0},{transform:'translateX(40px)',opacity:0,offset:.35},{transform:'none',opacity:1}],{duration:820}).onfinish=()=>{done();}; return; }
  if(fx==='stamp'){ /* an entry stamp comes down; the new page is under it */
    const st=document.createElement('div'); st.style.cssText='position:absolute;left:660px;top:390px;width:600px;height:300px;border:14px solid #c23b30;border-radius:22px;color:#c23b30;font:700 96px/272px "B612 Mono",monospace;text-align:center;letter-spacing:.12em';
    st.textContent='ENTRY'; fxl.appendChild(st);
    an(st,[{transform:'scale(2.4) rotate(-14deg)',opacity:0},{transform:'scale(.96) rotate(-7deg)',opacity:.95,offset:.35},{transform:'scale(1) rotate(-7deg)',opacity:.95,offset:.7},{transform:'scale(1) rotate(-7deg)',opacity:0}],{duration:1100});
    an(a,[{opacity:1},{opacity:0}],{duration:420});
    an(b,[{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:1100}).onfinish=()=>{st.remove();done();}; return; }
  /* 'dip' */
  an(a,[{opacity:1},{opacity:0}],{duration:350});
  an(b,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:700}).onfinish=done;
}
/* overview */
const ovg=document.getElementById('ovg');
function buildOv(){ ovg.innerHTML=S.map((s,i)=>`<button data-i="${i}"><span class="n">${i+1} · ${esc(s.part||'')}</span><span class="h">${esc(s.title||'')}</span></button>`).join(''); }
function markOv(){ ovg.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',i===cur)); }
ovg.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; kit.overview(false); go(+b.dataset.i); });
/* keys, buttons, swipes, slide links and window.__lesson: ground-kit.js */
const kit=GroundKit.deck({engine:'cfi',total:()=>S.length,cur:()=>cur,go,busy:()=>!!pend,replay:()=>go(cur,1,true),
  title:i=>S[i].title,notes:i=>{const sl=S[i];return GroundKit.paras(sl.notes!=null ? sl.notes : (NOTES[sl.from]||''))},el:i=>i===cur?curEl:null});
window.DECK={go,start(){ buildOv(); kit.start(); }};
/* the handout reads the slide in its first sizes; Study gets its own back afterwards */
let was=plain(); new MutationObserver(()=>{ const p=plain(); if(p===was) return; was=p; if(!taught()&&(!p||document.body.classList.contains('ho-on'))) go(cur,1,true); }).observe(document.body,{attributes:true,attributeFilter:['class']});
})();


const TK='Area II, Task K';
/* ===== 1 TITLE ===== */
S.push({title:'Endorsements and Logbook Entries', part:'Title', tag:TK, from:'title', reg:'AC 61-65K', src:'FAA-S-ACS-25 (Nov 2023), Area II, Task K; AC 61-65K Appendix A', html:()=>{
  let rules=''; for(let i=0;i<12;i++) rules+=`<path d="M40 ${90+i*52}H900" stroke="#9fb8d8" stroke-width="2" opacity=".7"/>`;
  const L=['I certify that [First name, MI, Last name]','has received the required training to qualify','for solo flying. I have determined they meet','the applicable requirements of 14 CFR § 61.87(n)','and are proficient to make solo flights in [M/M].'];
  return `<div class="row" style="align-items:center">
  <div class="col" style="flex:0 0 800px;gap:26px">
    <h1 class="t in d1" style="font-size:96px;margin:0">Endorsements and Logbook Entries</h1>
    <p class="lead in d2">Every line an instructor signs is a statement that training was given and a pilot is ready. Write it from the rule, with its limits and its dates.</p>
    <div class="chips in d3"><span class="chip">FAA-S-ACS-25</span><span class="chip">Area II · Task K (required)</span><span class="chip">Ground lesson · knowledge</span></div>
  </div>
  <div class="fig in d2" style="height:800px">${svg('0 0 940 760',`<rect x="10" y="20" width="920" height="720" rx="10" fill="#f4eedc"/><path d="M110 20V740" stroke="#b8322a" stroke-width="3"/>${rules}
    ${L.map((l,i)=>`<text x="130" y="${133+i*52}" font-family="B612 Mono,monospace" font-size="25" fill="#1f3b73" style="opacity:0;animation:rise .4s ${.4+i*.45}s both">${l}</text>`).join('')}
    <path class="wr" style="--len:900;animation-delay:2.6s" d="M140 520 c30 -40 50 30 80 -10 s40 -50 60 0 s30 40 60 -20 c20 -30 40 10 60 0 c30 -15 60 20 110 -10 c20 -10 40 -5 60 5" stroke="#1f3b73" stroke-width="4" fill="none" stroke-linecap="round"/>
    <text x="140" y="600" font-family="B612 Mono,monospace" font-size="24" fill="#1f3b73" style="opacity:0;animation:rise .4s 3.4s both">${SIG}</text>
    <g transform="translate(700 676)"><g class="thump" style="animation-delay:3.9s"><rect x="-175" y="-50" width="350" height="100" rx="10" fill="none" stroke="#c23b30" stroke-width="6"/>${txt(0,12,'AREA II · TASK K',{s:28,mono:true,c:'#c23b30'})}</g></g>`)}</div>
  </div>`;
}});

/* ===== 2 LESSON PLAN ===== */
S.push({title:'Task K is required: plan to write real entries on the checkride', part:'Lesson plan', tag:TK, from:'lp1', reg:'ACS II.K', fx:'slide', src:'FAA-S-ACS-25 Area II note and Task K objective; AC 61-65K para. 3', html:()=>`
  <h2 class="t sm in">Task K is required: plan to write real entries on the checkride</h2>
  <div class="row">
    <div class="col grow">
      ${paper('Task K objective (FAA-S-ACS-25)',`<p>“To determine the applicant understands logbook entries and endorsements, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.”</p>`,'in d1')}
      ${card('Why it matters · AC 61-65K para. 3','“Endorsements represent training requirements completed and privileges granted.” Applying the recommended endorsements “reduces the risk that someone will act without a prerequisite or will misunderstand a limitation.”','#3f9e6a','in d2')}
      <span class="stamp thump" style="align-self:flex-start;margin:18px 0 0 20px;animation-delay:.9s">REQUIRED TASK</span>
    </div>
  </div>`});

/* ===== 3 TASK K ELEMENTS ===== */
S.push({title:'Task K: seven knowledge elements, one risk, one skill', part:'Lesson plan', tag:TK, from:'acs', reg:'ACS II.K', fx:'slide', src:'FAA-S-ACS-25 (Nov 2023), Area II Task K, elements quoted in full; Area II note on Task selection', html:()=>{
  const E=[['K1','Required logbook entries for instruction given.'],['K2','Required student pilot pre-solo knowledge test, solo endorsements, and logbook entries.'],['K3','Other required pilot logbook endorsements (e.g., Class B Airspace, Special Federal Aviation Regulation (SFAR)).'],['K4','Preparation of a recommendation for a pilot practical test, including appropriate logbook entry and relevant certificate/rating application for:'],['K4a','a. Initial pilot certification'],['K4b','b. Additional pilot certification'],['K4c','c. Additional aircraft qualification'],['K5','Endorsement of a pilot logbook for the satisfactory completion of an FAA flight review.'],['K6','Required flight instructor records.'],['K7','Flight instructor renewal and reinstatement requirements.'],['R1','Endorsements without appropriate limitations or expiration dates.'],['S1','Describe and prepare logbook entries/endorsements required for at least two of the events specified in the elements or sub-elements of K1 through K5.']];
  return `<h2 class="t sm in">Task K: seven knowledge elements, one risk, one skill</h2>
  <div class="row" style="gap:34px"><div class="col" style="flex:0 0 1150px;gap:6px">${E.map((e,i)=>{ const sub=e[0].length===3; return `<div class="in d${Math.min(i+1,8)}" style="display:flex;gap:14px;align-items:center;padding:6px 14px;${sub?'margin-left:70px;':''}border-radius:8px;background:${e[0][0]==='K'?'#12231a':(e[0]==='R1'?'#2a1f10':'#10291b')};border-left:6px solid ${e[0][0]==='K'?'#6fa3d8':(e[0]==='R1'?'#d89a2b':'#3f9e6a')}"><span class="mono" style="font-size:19px;width:150px;flex:none;color:#fff">AI.II.K.${e[0]}</span><span style="font-size:21px;line-height:1.28">${e[1]}</span></div>`; }).join('')}</div>
  <div class="col grow" style="justify-content:center">${chk('Will the evaluator choose Task K on your checkride?','Yes. The Area II note: “The evaluator must select Tasks C, K, and at least one other Task from this Area of Operation.”','sm')}</div></div>`;
}});

/* ===== 6 WHAT AN ENDORSEMENT IS ===== */
S.push({title:'The rule says what to certify; the AC only suggests the words', part:'Foundations', tag:TK, from:'why', reg:'AC 61-65K', src:'AC 61-65K para. 1, para. 3, Appendix A introduction; 14 CFR 61.51(h)', html:()=>`
  <h2 class="t sm in">The rule says what to certify; the AC only suggests the words</h2>
  <div class="in d1">${big?ce('0 0 1680 390','Diagram: the Part 61 rule, which is binding, requires an endorsement; the instructor writes and signs it into the pilot logbook; AC 61-65K Appendix A only suggests the wording, as voluntary guidance',`
    ${nb(145,108,290,140,'14 CFR part 61','binding rule','rd')}
    ${ar('M292 108H452','rd')}${lb(372,66,146,'requires','rd')}
    ${nb(608,108,290,140,'An endorsement','what it must certify')}
    ${ar('M755 108H916')}${lb(835,66,168,'written by')}
    ${nb(1072,108,290,140,'The instructor',['signs, dates,','cert. no., RE'])}
    ${ar('M1219 108H1379')}${lb(1299,66,86,'into')}
    ${nb(1535,108,290,140,'Pilot’s logbook','the record')}
    ${nb(1072,328,440,112,'AC 61-65K Appendix A','sample wording · voluntary','path')}
    ${ar('M1072 272V190','path dash')}${lb(1205,232,232,'suggests words','path')}
    <path d="M40 302H110" stroke="#ff6a5c" stroke-width="3"/><text class="note" x="122" y="310">binding rule</text>
    <path d="M40 350H110" stroke="#9fd3ff" stroke-width="3" stroke-dasharray="8 7"/><text class="note" x="122" y="358">guidance, voluntary</text>`)
   :ce('0 0 1680 420','Diagram: the Part 61 rule, which is binding, requires an endorsement; the instructor writes and signs it into the pilot logbook; AC 61-65K Appendix A only suggests the wording, as voluntary guidance',`
    ${nd(170,120,300,124,'14 CFR part 61','binding rule','rd')}
    ${ar('M322 120H456','rd')}${lb(389,80,120,'requires','rd')}
    ${nd(610,120,300,124,'An endorsement','what it must certify')}
    ${ar('M762 120H906')}${lb(834,80,130,'written by')}
    ${nd(1060,120,300,124,'The instructor',['signs, dates, cert. no., RE'][0])}
    ${ar('M1212 120H1356')}${lb(1284,80,80,'into')}
    ${nd(1510,120,300,124,'Pilot’s logbook','the record')}
    ${nd(1060,340,440,110,'AC 61-65K Appendix A','sample wording · voluntary','path')}
    ${ar('M1060 284V188','path dash')}${lb(1195,236,200,'suggests words','path')}
    <path d="M40 318H110" stroke="#ff6a5c" stroke-width="3"/><text class="note" x="122" y="324">binding rule</text>
    <path d="M40 360H110" stroke="#9fd3ff" stroke-width="3" stroke-dasharray="8 7"/><text class="note" x="122" y="366">guidance, voluntary</text>`)}</div>
  <div class="row" style="margin-top:18px;flex:0 0 auto;align-items:stretch;gap:30px">
    <div class="paper in d2" style="flex:1"><h3>Every endorsement includes</h3><p>Legible wording · signature · date · certificate number · RE end date or expiration date</p></div>
    <div class="in d3" style="flex:0 0 640px">${chk('Must you copy the AC sample word for word?','No. The AC is guidance and conformity is voluntary. The entry must still certify what the rule requires.','sm')}</div>
  </div>`});

/* ===== 7 ANATOMY OF THE SIGNATURE LINE ===== */
S.push({title:'A signature line shows who signed, when, and until when', part:'Foundations', tag:TK, from:'anat', reg:'App. A intro', src:'AC 61-65K Appendix A introduction (signature line formats, quoted); 14 CFR 61.51(h)(2)(ii); 61.19(d)', html:()=>`
  <h2 class="t sm in">A signature line shows who signed, when, and until when</h2>
  <div class="ctl in d1"><button class="btn sm on tj-f" data-v="0">Flight instructor, RE date</button><button class="btn sm tj-f" data-v="1">Flight instructor, certificate with expiration</button><button class="btn sm tj-f" data-v="2">Ground instructor</button></div>
  <div class="paper in d2" style="margin-top:20px;padding-top:30px;padding-bottom:30px"><div id="tk-sig" style="font-family:'B612 Mono',monospace;font-size:46px;color:#1f3b73;line-height:1.4"></div></div>
  <div class="row" style="margin-top:22px"><div class="verdict grow" id="tk-sv">Tap a part of the line<small>The Appendix A introduction requires the signature, date of signature, certificate number, and RE end date or certificate expiration date, as applicable. A printed name is optional.</small></div></div>`,
 init(el,k){
  const F=[[['/s/','sig'],['[date]','date'],['J. J. Jones','name'],['987654321CFI','num'],['RE 12-31-2026','re']],[['/s/','sig'],['[date]','date'],['J. J. Jones','name'],['987654321CFI','num'],['Exp. 01-31-2025','exp']],[['/s/','sig'],['[date]','date'],['J. J. Jones','name'],['987654321','gnum']]];
  const W={sig:['Signature','Required: “the instructor’s signature”. The sample shows /s/ where the instructor signs.'],date:['Date of signature','Required: “date of signature”. For the 90-day solo and Class B endorsements (61.87(n), 61.95) this date shows when the 90 days began; the A.5 night solo sample counts its 90 calendar days from the night training.'],name:['Printed name','Optional: “The endorsing flight instructor may optionally include their printed name.”'],num:['Certificate number','Required: the CFI or ground instructor certificate number. The sample adds CFI to the number.'],re:['Recent experience end date','The format “for a flight instructor certificate without an expiration date”. 61.19(d)(1): a flight instructor certificate issued on or after December 1, 2024, has no expiration date.'],exp:['Certificate expiration date','The format “for a flight instructor certificate with an expiration date”. 61.19(d)(2): a certificate issued before December 1, 2024, expires 24 calendar months from the month it was issued, renewed, or reinstated.'],gnum:['Ground instructor','The ground instructor sample shows signature, date and certificate number only.']};
  const box=el.querySelector('#tk-sig'), out=el.querySelector('#tk-sv');
  const draw=i=>{ box.innerHTML=F[i].map(p=>`<span class="pick" data-p="${p[1]}" style="padding:0 6px">${p[0]}</span>`).join(' ');
    box.querySelectorAll('.pick').forEach(s=>k.on(s,'click',()=>{ box.querySelectorAll('.pick').forEach(x=>x.classList.remove('hit')); s.classList.add('hit'); const w=W[s.dataset.p]; out.className='verdict '+(s.dataset.p==='name'?'warn':'ok'); out.innerHTML=`${w[0]}<small>${w[1]}</small>`; })); };
  picker(el,'.tj-f',v=>{ draw(+v); out.className='verdict'; out.innerHTML='Tap a part of the line<small>The Appendix A introduction requires the signature, date of signature, certificate number, and RE end date or certificate expiration date, as applicable. A printed name is optional.</small>'; },k); draw(0);
}});
const divider=(n,t,sub,from,src,reg)=>({title:t, part:'Page '+n, tag:TK, from, fx:'stamp', reg, src, html:()=>`
  <div class="row" style="align-items:center">
    <div class="col" style="flex:0 0 1150px;gap:22px">
      <div class="mono in" style="font-size:26px;color:#ef7d72;letter-spacing:.2em">LEDGER PAGE ${n}</div>
      <h2 class="t in d1" style="font-size:104px;margin:0">${t}</h2>
      <p class="lead in d2">${sub}</p>
    </div>
    <div class="col grow" style="align-items:center"><span class="stamp thump" style="font-size:44px;padding:16px 26px;animation-delay:.5s">${reg}</span></div>
  </div>`});

S.push(divider(1,'Logging the instruction you give','K1: what goes in the pilot’s logbook every time you teach.','div1','FAA-S-ACS-25 Task K K1; 14 CFR 61.51','K1'));

/* ===== 8 61.51 ===== */
S.push({title:'Every training entry carries five instructor items: 61.51(h)', part:'K1 Logging', tag:TK, from:'k1', reg:'61.51(h)', src:'14 CFR 61.51(b)(1)–(3), (h); 61.189(a)', html:()=>{
  const C=[['date','Date'],['ac','Aircraft make, model, ID'],['rt','From / to'],['tt','Total time'],['cond','Conditions (day, night, sim. inst.)'],['dual','Training received'],['desc','Description of training'],['len','Length of lesson'],['sig','Signature, cert. no., RE or exp. date']];
  return `<h2 class="t sm in">Every training entry carries five instructor items: 61.51(h)</h2>
  <div class="paper in d1" style="padding:20px 26px 20px 60px"><h3>A logbook row: tap each column</h3>
   <div style="display:grid;grid-template-columns:110px 220px 160px 90px 200px 120px 1fr 110px 300px;border:2px solid #2a2a26;font-size:17px">${C.map(c=>`<div class="pick tk-c" data-v="${c[0]}" style="border-right:1px solid #2a2a26;padding:6px 8px;font-weight:700;color:#7a2a22;min-height:64px">${c[1]}</div>`).join('')}
   <div style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26" class="ink">03-14</div><div class="ink" style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26">PA-28-181 N____</div><div class="ink" style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26">Home-Home</div><div class="ink" style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26">1.3</div><div class="ink" style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26">Day</div><div class="ink" style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26">1.3</div><div class="ink" style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26;line-height:1.3">Slow flight, power-off stalls, steep turns</div><div class="ink" style="padding:6px 8px;border-right:1px solid #2a2a26;border-top:1px solid #2a2a26">1.3 + 0.5 gnd</div><div class="ink" style="padding:6px 8px;border-top:1px solid #2a2a26;font-size:16px;line-height:1.3">${SIG}</div></div></div>
  <div class="row" style="margin-top:22px"><div class="verdict grow" id="tk-c">Tap a column<small>61.51(b) lists what every pilot logs; 61.51(h) adds what the instructor must endorse for training time.</small></div>
  <div class="col" style="flex:0 0 560px">${card('61.189(a)','A flight instructor signs the logbook of each person given flight or ground training.','#c23b30','in d3')}</div></div>`;
}, init(el,k){
  const W={date:['Date','61.51(b)(1)(i): general information for each flight.'],ac:['Aircraft','61.51(b)(1)(iv): type and identification of aircraft.'],rt:['Departure and arrival','61.51(b)(1)(iii): location of departure and arrival.'],tt:['Total time','61.51(b)(1)(ii): total flight or lesson time.'],cond:['Conditions','61.51(b)(3): day or night, actual or simulated instrument conditions.'],dual:['Type of pilot experience','61.51(b)(2): training received from an authorized instructor.'],desc:['Description of the training','61.51(h)(2)(ii): the instructor endorses with a description of the training given.'],len:['Length of the lesson','61.51(h)(2)(ii): the length of the training lesson.'],sig:['Instructor’s signature line','61.51(h)(2)(ii): signature, certificate number, and certificate expiration date or recent experience end date.']};
  const out=el.querySelector('#tk-c'), cs=[...el.querySelectorAll('.tk-c')];
  cs.forEach(c=>k.on(c,'click',()=>{ cs.forEach(x=>x.classList.remove('hit')); c.classList.add('hit'); const w=W[c.dataset.v]; out.className='verdict ok'; out.innerHTML=`${w[0]}<small>${w[1]}</small>`; }));
}});

/* ===== 8b WORKED TRAINING ENTRY ===== */
S.push({title:'Worked entry: tick each item before you sign', part:'K1 Logging', tag:TK, from:'k1wx', reg:'61.51(h)', src:'14 CFR 61.51(b)(1)–(3), (h)(2)(ii); AC 61-65K Appendix A introduction (signature line)', html:()=>`
  <h2 class="t sm in">Worked entry: tick each item before you sign</h2>
  <div class="in d1" style="margin-top:6px">${wxT([
    ['Date','03-14-2026','✓ (b)(1)(i)'],
    ['Aircraft','PA-28-181, N____','✓ (b)(1)(iv)'],
    ['Time and kind','1.3 flight, dual received, day','✓ (b)(1)(ii), (b)(2), (b)(3)'],
    ['Description','slow flight, power-off stalls, steep turns','✓ (h)(2)(ii)'],
    ['Length of lesson','1.3 flight + 0.5 ground','✓ (h)(2)(ii)'],
    ['Signature line','/s/ 03-14-2026 J. J. Jones 987654321CFI RE 12-31-2026','✓ (h)(2)(ii)']],
    '14 CFR 61.51(b), (h)(2)(ii); AC 61-65K Appendix A introduction. Date, tail number and names are example values.')}</div>`});

S.push(divider(2,'Student pilot and solo','K2: eligibility, the pre-solo knowledge test, pre-solo training, solo endorsements and their limits.','div2','FAA-S-ACS-25 Task K K2; 14 CFR 61.83–61.95','K2'));

/* ===== 10 ELIGIBILITY ===== */
S.push({title:'Before solo: 16 years old and proficient in English', part:'K2 Student and solo', tag:TK, from:'elig', reg:'61.83', src:'14 CFR 61.83(a)–(c); AC 61-65K paras. 11.4.1, 11.4.3 (which point to AC 60-28, Appendix A)', html:()=>`
  <h2 class="t sm in">Before solo: 16 years old and proficient in English</h2>
  <div class="in d1">${big?ce('0 0 1680 410','Diagram: age 16 or older and English proficiency lead to accepting the application and endorsing solo or a test; if not met, the applicant is not eligible yet: the application is marked rejected and still processed (AC 61-65K para. 17), and no solo or test endorsement is given',`
   ${nb(185,95,340,160,'Age 16 or older',['61.83(a), (b): 14 for','glider, balloon'],'weight')}
   ${ar('M357 95H458')}${lb(408,53,66,'and')}
   ${nb(660,95,390,160,['Reads, speaks, writes,','understands English'],'61.83(c) · AC 61-65K 11.4')}
   ${ar('M857 95H1006','thrust')}${lb(931,53,66,'yes','thrust')}
   ${nb(1275,95,530,160,['Accept the application,','endorse solo or a test'],'AC 61-65K para. 11.4.3','thrust')}
   ${ar('M660 177V262','rd')}${lb(708,218,54,'no','rd')}
   ${nb(660,333,620,132,'Not eligible yet',['mark it Rejected, still process it (para. 17) ·','no endorsement'],'rd')}`)
   :ce('0 0 1680 400','Diagram: age 16 or older and English proficiency lead to accepting the application and endorsing solo or a test; if not met, the applicant is not eligible yet: the application is marked rejected and still processed (AC 61-65K para. 17), and no solo or test endorsement is given',`
   ${nd(190,120,330,130,'Age 16 or older','61.83(a), (b): 14 for glider, balloon','weight')}
   ${ar('M357 120H466')}${lb(411,80,70,'and')}
   ${nd(660,120,380,130,['Reads, speaks, writes,','understands English'],'61.83(c) · AC 61-65K 11.4')}
   ${ar('M852 120H1002','thrust')}${lb(927,80,70,'yes','thrust')}
   ${nd(1270,120,520,130,['Accept the application,','endorse solo or a test'],'AC 61-65K para. 11.4.3','thrust')}
   ${ar('M660 187V286','rd')}${lb(705,236,60,'no','rd')}
   ${nd(660,340,520,100,'Not eligible yet','mark it Rejected, still process it (para. 17) · no endorsement','rd')}`)}</div>
  <div class="row" style="margin-top:14px;flex:0 0 auto">${card('When to check English','Before you accept a student pilot application, and before any solo or practical test endorsement (AC 61-65K para. 11.4.3).','#6fa3d8','in d2 grow')}</div>`});

/* ===== 10b IDENTITY AND IACRA ===== */
S.push({title:'Identity: check the photo ID, record it, sign in IACRA', part:'K2 Student and solo', tag:TK, from:'ident', reg:'IACRA', src:'AC 61-65K paras. 11.1, 16.1, 16.2, 17, 18, 19.3', html:()=>`
  <h2 class="t sm in">Identity: check the photo ID, record it, sign in IACRA</h2>
  <div class="in d1">${big?ce('0 0 1680 240','Flow: the applicant applies in IACRA with an FAA Tracking Number, the instructor checks an unexpired government photo ID, records its type and number, then signs Instructor Action',`
   ${nb(180,92,350,170,['Applicant applies','in IACRA'],['FAA tracking number ·','para. 18'])}
   ${ar('M357 92H442')}
   ${nb(620,92,350,170,'Check photo ID','unexpired, government','weight')}
   ${ar('M797 92H882')}
   ${nb(1060,92,350,170,['Record ID type','and number'],'paras. 18, 19.3')}
   ${ar('M1237 92H1322','thrust')}
   ${nb(1500,92,350,170,['Sign Instructor','Action'],'para. 16.2','thrust')}
   <text class="note" x="620" y="216" text-anchor="middle">official government-issued, with photo and signature · para. 11.1</text>`)
   :ce('0 0 1680 300','Flow: the applicant applies in IACRA with an FAA Tracking Number, the instructor checks an unexpired government photo ID, records its type and number, then signs Instructor Action',`
   ${nd(200,120,340,140,['Applicant applies','in IACRA'],'FAA tracking number · para. 18')}
   ${ar('M372 120H448')}
   ${nd(620,120,340,140,'Check photo ID','unexpired, government','weight')}
   ${ar('M792 120H868')}
   ${nd(1040,120,340,140,['Record ID type','and number'],'paras. 18, 19.3')}
   ${ar('M1212 120H1288','thrust')}
   ${nd(1460,120,340,140,['Sign Instructor','Action'],'para. 16.2','thrust')}
   <text class="note" x="620" y="226" text-anchor="middle">official government-issued, with photo and signature · para. 11.1</text>`)}</div>
  <div class="row" style="margin-top:10px;gap:30px;flex:0 0 auto;align-items:stretch">
    ${paper('Who may accept it','<p>A CFI may accept a student pilot application in IACRA or on paper FAA Form 8710-1 (para. 16), after ensuring the applicant meets 61.83 and verifying identity (para. 17).</p>','in d2','flex:1')}
    <div class="in d3" style="flex:0 0 700px">${chk('The applicant’s driver license expired last month. Can you accept it?','No. The ID must be unexpired and government issued, with a photograph and signature (AC 61-65K para. 11.1).','sm')}</div>
  </div>`});

/* ===== 11 PATH TO FIRST SOLO ===== */
S.push({title:'Test, train, then endorse: the order to the first solo', part:'K2 Student and solo', tag:TK, from:'path', reg:'61.87', src:'14 CFR 61.87(b), (c), (n), (o), (p); AC 61-65K Appendix A, A.3–A.7', html:()=>{
  const P=[['A.3','61.87(b)','Pre-solo knowledge test','Administered by the instructor, who reviews all incorrect answers with the student before authorizing solo.'],['A.4','61.87(c)','Pre-solo flight training','Training received and logged in the 61.87(d) maneuvers; proficient and safe in this or a similar make and model.'],['A.6','61.87(n)','Solo endorsement','For the specific make and model, given within the 90 days before the solo flight.'],['A.5','61.87(o)','Night solo (if needed)','Night training at the airport and nearby; the sample endorsement expires 90 calendar days from the night training.'],['A.7','61.87(p)','Each additional 90 days','The authorized instructor updates the solo endorsement every 90 days to keep it current.']];
  return `<h2 class="t sm in">Test, train, then endorse: the order to the first solo</h2>
  <div class="fig in d1" style="flex:0 0 250px">${svg('0 0 1680 250',`<path d="M60 120H1620" stroke="#24382e" stroke-width="10"/><path class="gr0" d="M60 120H1620" stroke="#6fa3d8" stroke-width="10"/>${P.map((p,i)=>`<g class="tk-p hot" data-v="${i}" style="animation:rise .5s ${.3+i*.2}s both"><circle cx="${150+i*345}" cy="120" r="54" fill="${i===3?'#1f3b73':'#f4eedc'}" stroke="${i===3?'#9cc3ec':'#c23b30'}" stroke-width="6" ${i===3?'stroke-dasharray="10 8"':''}/>${txt(150+i*345,130,p[0],{s:30,mono:true,c:i===3?'#fff':'#1f3b73'})}${txt(150+i*345,215,p[2],{s:22,b:23.5,c:'#d8ded4'})}${txt(150+i*345,45,p[1],{s:20,b:23.5,mono:true,c:'#ef7d72'})}</g>`).join('')}`)}</div>
  <div class="row"><div class="paper grow in d2" id="tk-p"><h3>Tap a step</h3><p>Each step is its own endorsement, in order, for the make and model the student will fly solo.</p></div></div>`;
}, init(el,k){
  const P=[['A.3 · 61.87(b)','Pre-solo knowledge test','Administered by the instructor, who reviews all incorrect answers with the student before authorizing solo.'],['A.4 · 61.87(c)','Pre-solo flight training','Training received and logged in the 61.87(d) maneuvers; proficient and safe in this or a similar make and model.'],['A.6 · 61.87(n)','Solo endorsement','For the specific make and model, given within the 90 days before the solo flight.'],['A.5 · 61.87(o)','Night solo (if needed)','Night training at the airport and nearby; the sample endorsement expires 90 calendar days from the date the night training was received.'],['A.7 · 61.87(p)','Each additional 90 days','The authorized instructor updates the solo endorsement every 90 days to keep it current.']];
  const out=el.querySelector('#tk-p'); el.querySelectorAll('.tk-p').forEach(g=>k.on(g,'click',()=>{ const p=P[+g.dataset.v]; out.innerHTML=`<h3>${p[0]}: ${p[1]}</h3><p>${p[2]}</p>`; }));
}});

/* ===== 12 61.87(b) KNOWLEDGE TEST ===== */
S.push({title:'The pre-solo test covers three subjects, and you review every miss', part:'K2 Student and solo', tag:TK, from:'k87', reg:'61.87(b)', src:'14 CFR 61.87(b); AC 61-65K A.3', html:()=>{
  const I=[['<svg viewBox="0 0 48 48" width="40" height="40"><text x="24" y="35" text-anchor="middle" font-size="34" font-weight="700" fill="#1f3b73" font-family="B612,sans-serif">§</text></svg>','Parts 61 and 91','the rules that apply'],['<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="#1f3b73" stroke-width="3"><circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="3" fill="#1f3b73"/></svg>','Airspace','rules and procedures at the solo airport'],[AC(),'The make and model','flight characteristics and limitations']];
  return `<h2 class="t sm in">The pre-solo test covers three subjects, and you review every miss</h2>
  <div class="row" style="gap:36px"><div class="col" style="flex:0 0 640px;gap:16px;justify-content:center">
    ${I.map((x,i)=>`<div class="card in d${i+1}" style="--c:#6fa3d8;display:flex;gap:20px;align-items:center"><span style="flex:none;width:72px;height:72px;border-radius:50%;background:#f4eedc;display:grid;place-items:center">${x[0]}</span><div><h3 style="margin:0 0 4px">${x[1]}</h3><p>${x[2]}</p></div></div>`).join('')}
  </div><div class="col grow in d2" style="justify-content:center">${ce('0 0 900 600','Flow: the instructor administers the test covering the three subjects, reviews every incorrect answer with the student at the conclusion of the test, then signs the A.3 endorsement',`
     ${nd(450,60,560,96,'Instructor administers the test','61.87(b)(2)(i)')}
     ${ar('M450 110V166')}
     ${nd(450,215,560,96,'Test covers the three subjects','61.87(b)(1)')}
     ${ar('M450 265V321','weight')}
     ${nd(450,370,560,96,'Reviews every incorrect answer','with the student','weight')}
     ${ar('M450 420V476','thrust')}
     ${nd(450,525,560,96,'A.3 endorsement','then solo may be authorized','thrust')}`)}</div></div>`;
}});

/* ===== 12b 61.87(d) MANEUVERS ===== */
S.push({title:'Fifteen maneuvers must be trained and logged before the first solo', part:'K2 Student and solo', tag:TK, from:'k87d', reg:'61.87(d)', src:'14 CFR 61.87(c), (d) (single-engine airplane; items shortened, full wording in the speaker notes)', html:()=>{
  const M=['Preflight, powerplant, systems','Taxiing and runups','Normal and crosswind takeoffs, landings','Straight and level, turns both ways','Climbs and climbing turns','Traffic patterns, entry and departure','Collision, windshear, wake avoidance','Descents, high and low drag','Cruise down to slow flight','Stall entries and recoveries','Emergencies and malfunctions','Ground reference maneuvers','Simulated engine failure approaches','Slips to a landing','Go-arounds'];
  return `<h2 class="t sm in">Fifteen maneuvers must be trained and logged before the first solo</h2>
  <div class="row" style="gap:30px"><div class="col grow"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px 12px">${M.map((m,i)=>`<label class="in d${Math.min(i+1,8)}" style="display:flex;gap:12px;align-items:center;font-size:21px;line-height:1.25;cursor:pointer;background:#12231a;border-radius:8px;padding:10px 12px;min-height:74px"><input type="checkbox" class="tk-87"><span class="mono" style="flex:none;width:34px;height:34px;border-radius:50%;background:#f4eedc;color:#1f3b73;display:grid;place-items:center;font-size:17px">${i+1}</span><span>${m}</span></label>`).join('')}</div></div>
  <div class="col" style="flex:0 0 400px">${card('61.87(c)','Trained and logged in each, and proficient in this or a similar make and model.','#6fa3d8','in d2')}<div class="verdict" id="tk-87v" style="font-size:26px"></div></div></div>`;
}, init(el,k){ const cb=[...el.querySelectorAll('.tk-87')], v=el.querySelector('#tk-87v');
  const upd=()=>{ const n=cb.filter(c=>c.checked).length; v.className='verdict '+(n===cb.length?'ok':''); v.innerHTML=n===cb.length?'All 15 trained and logged: ready to consider A.4':`${n} of ${cb.length} trained`; };
  cb.forEach(c=>k.on(c,'change',upd)); upd(); }});

/* ===== 13 SAMPLE WORDING ===== */
S.push({title:'Copy the AC sample words, filled in for your student and airplane', part:'K2 Student and solo', tag:TK, from:'wording', reg:'App. A', src:'AC 61-65K Appendix A, A.3, A.4, A.5 (closing sentence), A.6', html:()=>`
  <h2 class="t sm in">Copy the AC sample words, filled in for your student and airplane</h2>
  <div class="ctl in d1">${['A.3 Pre-solo knowledge test','A.4 Pre-solo flight training','A.6 Solo, 90 days','A.5 Night solo (closing line)'].map((x,i)=>`<button class="btn sm tk-w${i?'':' on'}" data-v="${i}">${x}</button>`).join('')}<span style="flex:1"></span><button class="btn sm" id="tk-fill">Fill example names</button></div>
  <div class="paper in d2" style="margin-top:18px;flex:1"><h3 id="tk-wh"></h3><p class="ink" id="tk-wt" style="font-size:25px;line-height:44px"></p><p class="sig" id="tk-ws"></p></div>`,
 init(el,k){
  const T=[['A.3 · 14 CFR 61.87(b)','I certify that {N} has satisfactorily completed the pre-solo knowledge test of 14 CFR § 61.87(b) for the {M} aircraft.'],['A.4 · 14 CFR 61.87(c)(1), (2)','I certify that {N} has received and logged pre-solo flight training for the maneuvers and procedures that are appropriate to the {M} aircraft. I have determined they have demonstrated satisfactory proficiency and safety on the maneuvers and procedures required by 14 CFR § 61.87 in this or similar make and model of aircraft to be flown.'],['A.6 · 14 CFR 61.87(n)','I certify that {N} has received the required training to qualify for solo flying. I have determined they meet the applicable requirements of 14 CFR § 61.87(n) and are proficient to make solo flights in {M}.'],['A.5 · 14 CFR 61.87(o), closing sentence','… This endorsement expires 90 calendar days from the date the flight training at night was received.']];
  let cur=0, ex=false; const h=el.querySelector('#tk-wh'), t=el.querySelector('#tk-wt'), s=el.querySelector('#tk-ws');
  const draw=()=>{ const w=T[cur]; h.textContent=w[0]; const N=ex?'Jordan A. Lee':'[First name, MI, Last name]', M=ex?'Piper PA-28-181':'[M/M]';
    t.innerHTML=esc(w[1]).replace('{N}',`<span class="f">${N}</span>`).replace('{M}',`<span class="f">${M}</span>`); s.textContent=ex?'/s/ 03-20-2026 J. J. Jones 987654321CFI RE 12-31-2026':SIG; };
  picker(el,'.tk-w',v=>{cur=+v;draw();},k); k.on(el.querySelector('#tk-fill'),'click',()=>{ ex=!ex; el.querySelector('#tk-fill').classList.toggle('on',ex); draw(); }); draw();
}});

/* ===== 14a 90-DAY WORKED EXAMPLE ===== */
S.push({title:'Count the days: a 14 March solo endorsement is good through 12 June', part:'K2 Student and solo', tag:TK, from:'d90wx', reg:'61.87(n)', src:'14 CFR 61.87(n), (p); AC 61-65K A.6 (first 90-calendar-day period), A.7; dates are an example', html:()=>`
  <h2 class="t sm in">Count the days: a 14 March solo endorsement is good through 12 June</h2>
  <div class="row" style="gap:36px;align-items:flex-start"><div class="col grow in d1">${wxT([
   ['A.6 signed','14 Mar 2026','day 0'],
   ['Rest of March','31 − 14','17 days'],
   ['Solo on 13 May','17 + 30 (Apr) + 13','day 60 ✓'],
   ['Solo on 20 Jun','17 + 30 + 31 (May) + 20','day 98 ✗'],
   ['Last solo day','17 + 30 + 31 + 12','12 Jun · day 90']],'14 CFR 61.87(n): within the 90 days before the flight. Each further 90 days needs a new endorsement, A.7 (61.87(p)).')}</div>
  <div class="col in d2" style="flex:0 0 560px">${chk('Endorsed on 1 April. May the student solo on 1 July?','No. 29 + 31 + 30 = 90 reaches 30 June. 1 July is day 91 (61.87(n)).')}</div></div>`});

/* ===== 14 90-DAY CALCULATOR ===== */
S.push({title:'Slide the days: after day 90 the solo endorsement has expired', part:'K2 Student and solo', tag:TK, from:'d90', reg:'61.87(n)', src:'14 CFR 61.87(n), (p); 61.93(c)(2); 61.95(a), (b); AC 61-65K paras. 20.1, 20.3, 20.4; A.5', html:()=>`
  <h2 class="t sm in">Slide the days: after day 90 the solo endorsement has expired</h2>
  <div class="row"><div class="col" style="flex:0 0 700px">
    <div class="lbl">Days from the endorsement to the planned solo flight</div>
    <input type="range" min="0" max="120" value="60" id="tk-d" aria-label="Days since endorsement">
    <div class="verdict" id="tk-dv"></div>
    ${card('Where 90 days appears','61.87(n) solo, 61.87(o) night solo, 61.87(p) updates every 90 days, 61.95(a) and (b) Class B solo endorsements: each must be within the 90 days before the flight.','#d89a2b')}
  </div><div class="fig" id="tk-cal"></div></div>`,
 init(el,k){
  const r=el.querySelector('#tk-d'), v=el.querySelector('#tk-dv'), fig=el.querySelector('#tk-cal');
  const draw=()=>{ const d=+r.value, ok=d<=90; let s='';
    for(let i=0;i<120;i++){ const x=40+(i%15)*62, y=40+Math.floor(i/15)*62, inn=i<=90, past=i<=d;
      s+=`<rect x="${x}" y="${y}" width="54" height="54" rx="6" fill="${i===d?(ok?'#3f9e6a':'#c23b30'):(past?(inn?'#24452f':'#4a1e1b'):'#13241c')}" stroke="${inn?'#355343':'#5a2a26'}" stroke-width="2"/>`;
      if(i%15===0||i===90) s+=txt(x+27,y+36,String(i),{s:18,b:25.5,mono:true,c:i===90?'#ef7d72':'#93a39a'}); }
    fig.innerHTML=svg('0 0 980 540',s);
    v.className='verdict '+(ok?'ok':'no'); v.innerHTML=ok?`Day ${d}: within 90 days<small>The solo endorsement is good for this flight, within the limitations written in it.</small>`:`Day ${d}: expired<small>The student may not fly solo on it. A new endorsement after a check of proficiency is needed (61.87(p)).</small>`; };
  k.on(r,'input',draw); draw();
}});

/* ===== 15 SOLO DISTANCES ===== */
S.push({title:'Distance from home decides which solo endorsements apply', part:'K2 Student and solo', tag:TK, from:'xc', reg:'61.93', src:'14 CFR 61.93(a), (b)(1), (b)(2), (c)(1)–(3); AC 61-65K Appendix A, A.8–A.11', html:()=>`
  <h2 class="t sm in">Distance from home decides which solo endorsements apply</h2>
  <div class="row"><div class="fig in d1" style="flex:0 0 760px">${svg('0 0 760 700',`
    <circle class="tk-x hot" data-v="2" cx="380" cy="350" r="330" fill="#6fa3d81a" stroke="#6fa3d8" stroke-width="3" stroke-dasharray="12 10"/>
    <circle class="tk-x hot" data-v="1" cx="380" cy="350" r="220" fill="#d89a2b1f" stroke="#d89a2b" stroke-width="4"/>
    <circle class="tk-x hot" data-v="0" cx="380" cy="350" r="110" fill="#3f9e6a33" stroke="#3f9e6a" stroke-width="4"/>
    <circle cx="380" cy="350" r="14" fill="#f4eedc"/>${txt(380,330,'HOME',{s:18,b:26,mono:true})}
    ${txt(380,270,'25 NM',{s:24,b:27,mono:true,c:'#7fd0a0'})}${txt(380,160,'50 NM',{s:24,b:27,mono:true,c:'#e6b45a'})}${txt(380,50,'cross-country',{s:24,b:27,mono:true,c:'#9cc3ec'})}
    <circle cx="460" cy="300" r="9" fill="#7fd0a0"/><circle cx="560" cy="210" r="9" fill="#e6b45a"/><path d="M380 350L460 300M380 350L560 210" stroke="#ecefe6" stroke-width="2" stroke-dasharray="6 6"/>`)}</div>
  <div class="col grow"><div class="ctl"><button class="btn sm tk-xb on" data-v="0">Within 25 NM</button><button class="btn sm tk-xb" data-v="1">Repeated, within 50 NM</button><button class="btn sm tk-xb" data-v="2">Solo cross-country</button></div>
   <div class="paper" id="tk-xo" style="flex:1"></div>${chk('Repeated solo flights to an airport 40 NM away: what does the logbook need?','Training both ways, A.11, a current solo endorsement and an A.9 cross-country endorsement. No entry for each flight (61.93(b)(2)).','sm')}</div></div>`,
 init(el,k){
  const X=[['61.93(b)(1) · A.8','Solo takeoffs and landings at another airport within 25 NM',['Flight training at that airport, including flying both directions, entering and exiting the traffic pattern, takeoffs and landings','Endorsement that the student is proficient to practice solo takeoffs and landings there','A current 61.87 solo endorsement','The purpose of the flight is practicing takeoffs and landings at that airport']],['61.93(b)(2) · A.11','Repeated solo flights to another airport within 50 NM',['Training in both directions over the route, including pattern entries and exits, takeoffs and landings','Endorsement that the student is proficient to make those flights','A current 61.87 solo endorsement','A solo cross-country endorsement under 61.93(c); no separate endorsement for each flight']],['61.93(c) · A.9, A.10','Solo cross-country (beyond 25 NM, or landing somewhere else, as 61.93(a) sets out)',['(c)(1) category endorsement, from the instructor who conducted the cross-country training (A.9)','(c)(2) make and model endorsement, from an authorized instructor (A.9)','(c)(3) for each flight, from the instructor who reviewed the planning: make and model, planning correct, ready under known conditions, limitations met (A.10)','A current 61.87 solo endorsement']]];
  const o=el.querySelector('#tk-xo');
  const draw=i=>{ const x=X[i]; o.innerHTML=`<h3>${x[0]}</h3><p style="font-weight:700">${x[1]}</p><ul style="margin:0;padding-left:22px">${x[2].map(l=>`<li style="font-size:21px;line-height:34px">${l}</li>`).join('')}</ul>`; };
  const bs=picker(el,'.tk-xb',v=>draw(+v),k);
  el.querySelectorAll('.tk-x').forEach(c=>k.on(c,'click',()=>{ const i=+c.dataset.v; bs.forEach((b,j)=>b.classList.toggle('on',j===i)); draw(i); })); draw(0);
}});

/* ===== 16 LIMITATIONS AND CARRY ===== */
S.push({title:'The limits you write bind the student: 61.89(a)(8)', part:'K2 Student and solo', tag:TK, from:'lim', reg:'61.89', src:'14 CFR 61.89(a)(1)–(8); 61.51(i)(2); AC 61-65K Appendix A (A.8, A.10–A.13 limitation line)', html:()=>`
  <h2 class="t sm in">The limits you write bind the student: 61.89(a)(8)</h2>
  <div class="row"><div class="col grow">
    ${paper('61.89(a): a student pilot may not act as pilot in command',`<ul style="margin:0;padding-left:22px;columns:2;column-gap:40px"><li>Carrying a passenger</li><li>Carrying property for compensation or hire</li><li>For compensation or hire</li><li>In furtherance of a business</li><li>On an international flight (with a listed Alaska and Yukon exception)</li><li>With flight or surface visibility less than 3 SM by day or 5 SM at night</li><li>Without visual reference to the surface</li><li>Contrary to any limitation the instructor placed in the logbook</li></ul>`,'in d1')}
  </div><div class="col" style="flex:0 0 600px">
    ${card('Write the limits in','61.89(a)(8) binds the student to the limitations you place in the logbook. The AC samples leave a line: “[List any applicable conditions or limitations.]”','#c23b30','in d2')}
    ${card('61.51(i)(2)','On all solo cross-country flights the student carries the pilot logbook, the student pilot certificate, and any other record required by 61.51, as evidence of the instructor clearances and endorsements.','#6fa3d8','in d3')}
  </div></div>`});

/* ===== 17b WHICH SOLO ENDORSEMENT ===== */
S.push({title:'Where the solo flight lands decides which endorsements it needs', part:'K2 Student and solo', tag:TK, from:'flow', reg:'61.93', src:'14 CFR 61.87(n), (o), (p); 61.93(b)(1), (b)(2), (c)(1)–(3); 61.95(a), (b); 91.131(b)(2); AC 61-65K A.3–A.13', html:()=>`
  <h2 class="t sm in">Where the solo flight lands decides which endorsements it needs</h2>
  <div class="in d1" style="margin-top:4px">${big?ce('0 0 1720 660','Decision flow: every solo needs A.3, A.4 and a current A.6. Staying within 25 nautical miles and landing only at home needs nothing more. Another airport within 25 nautical miles for takeoffs and landings adds A.8. Repeated flights to one airport within 50 nautical miles add A.11 and A.9. Any other cross-country adds A.9 and A.10 for each flight. At night add A.5; in Class B add A.12 or A.13, never at a Section 4 airport',`
   ${nb(120,102,220,176,['Solo flight','planned'],['A.3 · A.4 ·','A.6 current'],'path')}
   ${ar('M232 102H286')}
   ${nb(455,102,330,176,['Stays within 25 NM,','lands only at home?'],null,'weight')}
   ${ar('M622 102H676')}${lb(650,60,50,'no')}
   ${nb(845,102,330,176,['Another airport within','25 NM, to practice','takeoffs and landings?'],null,'weight')}
   ${ar('M1012 102H1066')}${lb(1040,60,50,'no')}
   ${nb(1235,102,330,176,['Repeated flights to','one airport within','50 NM?'],null,'weight')}
   ${ar('M1402 102H1580V286')}${lb(1491,60,50,'no')}
   ${ar('M455 192V286','thrust')}${lb(500,236,66,'yes','thrust')}
   ${ar('M845 192V286','thrust')}${lb(890,236,66,'yes','thrust')}
   ${ar('M1235 192V286','thrust')}${lb(1280,236,66,'yes','thrust')}
   ${nb(455,360,330,140,'Nothing more',['keep A.6 within','90 days (A.7)'],'thrust')}
   ${nb(845,360,330,140,'Add A.8',['61.93(b)(1),','names the airport'],'thrust')}
   ${nb(1235,360,330,140,'Add A.11 and A.9',['61.93(b)(2),','no per-flight entry'],'thrust')}
   ${nb(1580,360,260,140,'Add A.9 + A.10','A.10 for each flight','thrust')}
   <text class="note" x="755" y="494" text-anchor="middle">ADD TO ANY BRANCH</text>
   ${nb(345,586,650,116,'At night: add A.5','61.87(o) · expires 90 days after the night training','path')}
   ${nb(1215,586,770,116,'Class B: add A.12 (airspace) or A.13 (airport)','61.95 · never at the twelve Section 4 airports (91.131(b)(2))','rd')}`)
   :ce('0 0 1720 690','Decision flow: every solo needs A.3, A.4 and a current A.6. Staying within 25 nautical miles and landing only at home needs nothing more. Another airport within 25 nautical miles for takeoffs and landings adds A.8. Repeated flights to one airport within 50 nautical miles add A.11 and A.9. Any other cross-country adds A.9 and A.10 for each flight. At night add A.5; in Class B add A.12 or A.13, never at a Section 4 airport',`
   ${nd(135,140,230,130,['Solo flight','planned'],'A.3 · A.4 · A.6 current','path')}
   ${ar('M250 140H303')}
   ${nd(455,140,300,130,['Stays within 25 NM,','lands only at home?'],null,'weight')}
   ${ar('M605 140H673')}${lb(639,104,56,'no')}
   ${nd(840,140,330,130,['Another airport within','25 NM, to practice','takeoffs and landings?'],null,'weight')}
   ${ar('M1005 140H1063')}${lb(1034,104,56,'no')}
   ${nd(1225,140,320,130,['Repeated flights to','one airport within','50 NM?'],null,'weight')}
   ${ar('M1385 140H1580V292')}${lb(1480,104,56,'no')}
   ${ar('M455 205V292','thrust')}${lb(495,248,64,'yes','thrust')}
   ${ar('M840 205V292','thrust')}${lb(880,248,64,'yes','thrust')}
   ${ar('M1225 205V292','thrust')}${lb(1265,248,64,'yes','thrust')}
   ${nd(455,360,300,124,'Nothing more','keep A.6 within 90 days (A.7)','thrust')}
   ${nd(840,360,330,124,'Add A.8','61.93(b)(1), names the airport','thrust')}
   ${nd(1225,360,320,124,'Add A.11 and A.9','61.93(b)(2), no per-flight entry','thrust')}
   ${nd(1580,360,250,124,'Add A.9 + A.10','A.10 for each flight','thrust')}
   <text class="note" x="860" y="500" text-anchor="middle">ADD TO ANY BRANCH</text>
   ${nd(455,590,600,110,'At night: add A.5','61.87(o) · expires 90 days after the night training','path')}
   ${nd(1225,590,760,110,'Class B: add A.12 (airspace) or A.13 (airport)','61.95 · never at the twelve Section 4 airports (91.131(b)(2))','rd')}`)}</div>`});

/* ===== 17c WORKED A.10 ===== */
S.push({title:'A.10, filled in: one endorsement for each solo cross-country', part:'K2 Student and solo', tag:TK, from:'a10', reg:'A.10', src:'AC 61-65K Appendix A, A.10 (sample wording, filled with example values); 14 CFR 61.93(c)(3), 61.89(a)(8)', html:()=>`
  <h2 class="t sm in">A.10, filled in: one endorsement for each solo cross-country</h2>
  <div class="row" style="gap:34px"><div class="paper grow in d1" style="padding-top:22px"><h3>A.10 Solo cross-country flight: 14 CFR § 61.93(c)(3)</h3>
   <p class="ink" style="font-size:24px;line-height:44px">I have reviewed the cross-country planning of <span class="f">Jordan A. Lee</span>. I find the planning and preparation to be correct to make the solo flight from <span class="f">KFMY</span> to <span class="f">KFMY</span> via <span class="f">Punta Gorda (KPGD)</span> with landings at <span class="f">KSRQ</span> in a <span class="f">Piper PA-28-181</span> aircraft on <span class="f">04-02-2026</span>. <span class="f">Limitations: daylight, wind 10 knots or less, visibility 6 SM or more.</span></p>
   <p class="sig">/s/ 04-02-2026 J. J. Jones 987654321CFI RE 12-31-2026</p></div>
  <div class="col" style="flex:0 0 520px">
   ${card('Make and model','61.93(c)(3)(i): written in every per-flight entry.','#d89a2b','in d2')}
   ${card('Planning correct','61.93(c)(3)(ii): you reviewed it, and the student is prepared for the known conditions.','#6fa3d8','in d3')}
   ${card('Your conditions','61.93(c)(3)(iii): any limits you set are met. 61.89(a)(8) makes them binding.','#c23b30','in d4')}
  </div></div>`});

S.push(divider(3,'Other required endorsements','K3: Class B, the 61.31 aircraft endorsements, an SFAR, and the TSA citizenship record.','div3k','FAA-S-ACS-25 Task K K3; AC 61-65K Appendix A','K3'));

/* ===== K3 OVERVIEW ===== */
S.push({title:'K3 covers every other endorsement a pilot may need', part:'K3 Other endorsements', tag:TK, from:'k3', reg:'K3', fx:'slide', src:'FAA-S-ACS-25 AI.II.K.K3 (quoted); AC 61-65K Appendix A table of contents (A.12–A.14, A.60–A.77)', html:()=>{
  const G=[['Class B airspace','A.12 · A.13','61.95: solo in a Class B area, or at an airport in Class B; 90 days','#6fa3d8'],['Aircraft features','A.72 – A.76','61.31: complex, high-performance, pressurized, tailwheel, solo without the category and class rating','#d89a2b'],['SFAR 73 (an SFAR)','A.60 – A.68','Robinson R-22 and R-44: ground training, solo, PIC, instructor, flight review','#c23b30'],['U.S. citizenship (TSA)','A.14','Recommended by the TSA, in the student pilot section of Appendix A','#3f9e6a'],['Currency','A.69 – A.71','Flight review, a WINGS phase, an instrument proficiency check (K5)','#9cc3ec'],['Retest after a failure','A.77','61.49: additional training and an endorsement before a knowledge or practical retest (K4)','#ef7d72']];
  return `<h2 class="t sm in">K3 covers every other endorsement a pilot may need</h2>
  <div class="paper in d1" style="flex:0 0 auto;padding-top:14px;padding-bottom:12px"><p class="ink" style="font-size:24px">AI.II.K.K3 · “Other required pilot logbook endorsements (e.g., Class B Airspace, Special Federal Aviation Regulation (SFAR)).”</p></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:22px;flex:1;align-content:start">${G.map((g,i)=>`<div class="card in d${i+2}" style="--c:${g[3]};min-height:170px"><h3 style="display:flex;justify-content:space-between;gap:10px"><span>${g[0]}</span><span class="mono" style="font-size:20px;color:#fff">${g[1]}</span></h3><p>${g[2]}</p></div>`).join('')}</div>`;
}});

/* ===== 17 CLASS B ===== */
S.push({title:'Class B solo needs a 90-day endorsement, and twelve airports allow none', part:'K3 Other endorsements', tag:TK, from:'classb', reg:'61.95 · 91.131', src:'14 CFR 61.95(a)–(c); 91.131(b)(1)(iv), (b)(2); part 91 App. D, Sec. 4 (quoted); AC 61-65K A.12, A.13', html:()=>{
  const A=[['Atlanta, GA','Hartsfield-Jackson Atlanta International'],['Boston, MA','General Edward Lawrence Logan International'],['Camp Springs, MD','Joint Base Andrews'],['Chicago, IL','Chicago-O’Hare International'],['Dallas, TX','Dallas/Fort Worth International'],['Los Angeles, CA','Los Angeles International'],['Miami, FL','Miami International'],['Newark, NJ','Newark Liberty International'],['New York, NY','John F. Kennedy International'],['New York, NY','LaGuardia'],['San Francisco, CA','San Francisco International'],['Washington, DC','Ronald Reagan Washington National']];
  return `<h2 class="t sm in">Class B solo needs a 90-day endorsement, and twelve airports allow none</h2>
  <div class="row"><div class="col" style="flex:0 0 640px">
    ${card('61.95(a) · A.12','Solo in a specific Class B area: ground and flight training on that area, flight training in it, and an endorsement dated within the 90 days before the flight, naming that area.','#6fa3d8','in d1')}
    ${card('61.95(b) · A.13','Solo to, from, or at an airport in Class B: ground and flight training at that airport, and an endorsement dated within the 90 days before the flight, naming that airport.','#6fa3d8','in d2')}
    ${card('91.131(b)(2)','At the Appendix D, Section 4 airports no one may take off or land unless the pilot in command holds at least a private pilot certificate.','#c23b30','in d3')}
  </div><div class="col grow"><div class="paper in d2" style="flex:1;padding-top:18px"><h3>Part 91 Appendix D, Section 4: locations at which solo student, sport, and recreational pilot activity is not permitted</h3>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 30px">${A.map((a,i)=>`<div class="in d${Math.min(i%6+2,8)}" style="display:flex;gap:12px;align-items:baseline;border-bottom:1px solid #9fb8d880;padding:5px 0"><span style="flex:none;font:700 15px 'B612 Mono',monospace;color:#c23b30;border:2px solid #c23b30;border-radius:4px;padding:0 5px">NO SOLO</span><span style="font-size:20px;line-height:1.3;color:#2a2a26"><b>${a[0]}</b> · ${a[1]}</span></div>`).join('')}</div><p style="margin-top:14px;font-size:21px;line-height:32px;color:#7a2a22"><b>An A.13 endorsement cannot open these airports to a solo student:</b> 91.131(b)(2) applies “notwithstanding” the student pilot provision of (b)(1)(iv).</p></div></div></div>`;
}});

/* ===== 19 61.31 ===== */
S.push({title:'The PA-28-181 needs neither a complex nor a high-performance endorsement', part:'K3 Other endorsements', tag:TK, from:'k31', reg:'61.31', src:'14 CFR 61.1 (complex airplane), 61.31(d)(2), (e), (f), (g), (i); AC 61-65K A.72–A.76; POH PA-28-181 VB-2960 1.5 and 1.7, p. 1-5', html:()=>`
  <h2 class="t sm in">The PA-28-181 needs neither a complex nor a high-performance endorsement</h2>
  <div class="row"><div class="col grow">
    <table class="tbl in d1"><tr><th>Endorsement</th><th>What triggers it</th><th>AC</th></tr>
     <tr><td class="n">61.31(e) complex</td><td>Retractable landing gear, flaps and a controllable pitch propeller (or a FADEC-type engine control)</td><td class="n">A.72</td></tr>
     <tr><td class="n">61.31(f) high-performance</td><td>An engine of more than 200 horsepower</td><td class="n">A.73</td></tr>
     <tr><td class="n">61.31(g) pressurized</td><td>Service ceiling or maximum operating altitude, whichever is lower, above 25,000 ft MSL · ground training and training in a pressurized aircraft</td><td class="n">A.74</td></tr>
     <tr><td class="n">61.31(i) tailwheel</td><td>Normal and crosswind takeoffs and landings, wheel landings, go-arounds</td><td class="n">A.75</td></tr>
     <tr><td class="n">61.31(d)(2)</td><td>Solo as PIC without the category and class rating, after training and endorsement</td><td class="n">A.76</td></tr></table>
  </div><div class="col" style="flex:0 0 560px">
    <div class="lbl in d2">The Pilot 100i (PA-28-181), from the POH</div>
    <div class="verdict ok in d2">High-performance? No: 180 BHP<small>POH 1.5 (p. 1-5): Lycoming IO-360-B4A, 180 BHP. 61.31(f) applies to more than 200 horsepower.</small></div>
    <div class="verdict ok in d3">Complex? No: fixed-pitch propeller<small>POH 1.7 (p. 1-5): Sensenich fixed-pitch propeller. 61.1: a complex airplane has retractable landing gear, flaps, and a controllable pitch propeller.</small></div>
  </div></div>`});

/* ===== SFAR 73 ===== */
S.push({title:'An SFAR adds endorsements: SFAR 73 for the Robinson R-22 and R-44', part:'K3 Other endorsements', tag:TK, from:'sfar', reg:'SFAR 73', src:'14 CFR part 61 SFAR No. 73, secs. 1, 2(a)(1), (3), 2(b)(1)–(4); AC 61-65K A.60–A.68 (A.62 quoted)', html:()=>{
  const A=[['A.60','R-22/R-44 ground training','2(a)(1) or (2)'],['A.61','R-22 solo','2(b)(3)'],['A.62','R-22 PIC','2(b)(1)(ii)'],['A.63','R-22 flight instructor','2(b)(5)(iv)'],['A.64','Flight review in an R-22','2(c)(1), (3)'],['A.65','R-44 solo','2(b)(4)'],['A.66','R-44 PIC','2(b)(2)(ii)'],['A.67','R-44 flight instructor','2(b)(5)(iv)'],['A.68','Flight review in an R-44','2(c)(2), (3)']];
  return `<h2 class="t sm in">An SFAR adds endorsements: SFAR 73 for the Robinson R-22 and R-44</h2>
  <div class="row" style="gap:34px"><div class="col grow">
    ${card('Section 1 · applicability','Applies to anyone who manipulates the controls, acts as PIC, gives training, or conducts a flight review in an R-22 or R-44. Its requirements are “in addition to the current requirements of this part.”','#c23b30','in d1')}
    ${card('2(a) ground training','Energy management · mast bumping · low rotor RPM and rotor stall · low G conditions · rotor RPM decay. Endorsed before manipulating the controls.','#d89a2b','in d2')}
    <div class="paper in d3"><h3>A.62 R-22 PIC endorsement (closing sentence)</h3><p class="ink" style="font-size:21px;line-height:36px">… An annual flight review must be completed by <span class="f">[date 12 calendar months after date of this endorsement]</span> unless the requirements of SFAR 73, section 2(b)(1)(i) are met.</p></div>
  </div><div class="col" style="flex:0 0 640px">
    <table class="tbl in d2"><tr><th>AC</th><th>Endorsement</th><th>SFAR 73</th></tr>${A.map(a=>`<tr><td class="n">${a[0]}</td><td>${a[1]}</td><td class="mono" style="font-size:19px;color:#cfd8d0">${a[2]}</td></tr>`).join('')}</table>
    <p class="dim in d4" style="font-size:20px;margin:4px 0 0">Not for the PA-28-181. SFAR 73 shows how an SFAR adds its own training, endorsements and dates on top of part 61.</p>
  </div></div>`;
}});

/* ===== 18 TSA ===== */
S.push({title:'U.S. citizenship: keep the document copies 5 years, or endorse both logbooks', part:'K3 Other endorsements', tag:TK, from:'tsa', reg:'A.14', src:'AC 61-65K Appendix A, A.14 (heading and sample wording quoted; it cites 49 CFR 1552.15(c) and 1552.7(a)); AC 61-65K para. 15.3', html:()=>`
  <h2 class="t sm in">U.S. citizenship: keep the document copies 5 years, or endorse both logbooks</h2>
  <div class="row"><div class="col grow">
    <div class="paper in d1"><h3>A.14 Endorsement of U.S. citizenship recommended by the TSA</h3><p class="ink" style="font-size:23px;line-height:40px">I certify that <span class="f">[First name, MI, Last name]</span> has presented me a <span class="f">[type of document presented, such as a U.S. birth certificate or U.S. passport, and the relevant control or sequential number on the document, if any]</span> establishing that they are a U.S. citizen or national in accordance with 49 CFR § 1552.7(a).</p><p class="sig">${SIG}</p></div>
  </div><div class="col" style="flex:0 0 600px">
    ${card('Option 1 · copies','“The flight instructor must keep a copy of the documents used to provide proof of citizenship for 5 years …”','#d89a2b','in d2')}
    ${card('Option 2 · the endorsement','“… or make the following endorsement in the student’s logbook <b>and</b> the instructor’s logbook or other record used to record flight student endorsements.”','#6fa3d8','in d3')}
    ${card('Student pilot certificate','Para. 15.3: a temporary student pilot certificate is available after the applicant is vetted by the TSA.','#3f9e6a','in d4')}
  </div></div>`});

S.push(divider(4,'Recommending for a practical test','K4: the endorsements, the experience check, and the application, for a first certificate, another certificate, or another aircraft rating.','div3','FAA-S-ACS-25 Task K K4a–c; 14 CFR 61.39, 61.63','K4'));

/* ===== 20 RECOMMENDATION STEPS ===== */
S.push({title:'Six steps, in order, from knowledge test to signed application', part:'K4 Recommendation', tag:TK, from:'rec', reg:'61.39', src:'14 CFR 61.39(a)(1)–(7); AC 61-65K A.1, A.2, A.36–A.39, A.42, A.43, paras. 14, 14.2, 16', html:()=>{
  const P=[['1','Knowledge test endorsement','A.36 private, A.38 commercial, A.42 instrument: the applicant is prepared for the knowledge test.'],['2','Review the test report','A.2: the applicant has shown satisfactory knowledge of the areas found deficient on the knowledge test.'],['3','Check aeronautical experience','61.39(a)(3): every training and experience requirement for the certificate or rating is met and logged (61.109, 61.129, 61.65).'],['4','2-calendar-month endorsement','A.1 / 61.39(a)(6): training within the 2 calendar months before the month of application, and prepared for the practical test.'],['5','Practical test endorsement','A.37 private, A.39 commercial, A.43 instrument: the applicant is prepared for the practical test.'],['6','The application','61.39(a)(7): a completed and signed application (FAA Form 8710-1 or 8710-11, in IACRA or on paper). The form has the instructor’s recommendation block.']];
  return `<h2 class="t sm in">Six steps, in order, from knowledge test to signed application</h2>
  <div class="row"><div class="col" style="flex:0 0 880px;gap:10px">${P.map((p,i)=>`<button class="btn tk-r in d${i+1}" data-v="${i}" style="text-align:left;display:flex;gap:18px;align-items:center"><span class="mono" style="width:40px;height:40px;border-radius:50%;background:#f4eedc;color:#1f3b73;display:grid;place-items:center;flex:none">${p[0]}</span>${p[1]}</button>`).join('')}</div>
  <div class="col grow"><div class="paper in d3" id="tk-ro" style="flex:1"><h3>Tap a step</h3><p>Six steps, in this order. The AC sample for each is in Appendix A.</p></div>
  <div class="verdict in d4" id="tk-rp" style="font-size:24px">0 of 6 steps reviewed</div></div></div>`;
}, init(el,k){ const P=[['Knowledge test endorsement','A.36 private, A.38 commercial, A.42 instrument: the applicant is prepared for the knowledge test.'],['Review the test report','A.2: the applicant has shown satisfactory knowledge of the areas found deficient on the knowledge test.'],['Check aeronautical experience','61.39(a)(3): every training and experience requirement for the certificate or rating is met and logged (61.109, 61.129, 61.65).'],['2-calendar-month endorsement','A.1 / 61.39(a)(6): training within the 2 calendar months before the month of application, and prepared for the practical test.'],['Practical test endorsement','A.37 private, A.39 commercial, A.43 instrument: the applicant is prepared for the practical test.'],['The application','61.39(a)(7): a completed and signed application (FAA Form 8710-1 or 8710-11, in IACRA or on paper). The form has the instructor’s recommendation block; AC 61-65K requires it for each retest after a Notice of Disapproval (para. 14.2, A.77).']];
  const seen=new Set(), o=el.querySelector('#tk-ro'), pr=el.querySelector('#tk-rp');
  picker(el,'.tk-r',v=>{ seen.add(v); const p=P[+v]; o.innerHTML=`<h3>Step ${+v+1}: ${p[0]}</h3><p>${p[1]}</p>`; pr.className='verdict'+(seen.size===6?' ok':''); pr.textContent=seen.size+' of 6 steps reviewed'; },k); }});

/* ===== 21a 61.39 WORKED EXAMPLE ===== */
S.push({title:'Training on 5 October keeps the application open through 31 December', part:'K4 Recommendation', tag:TK, from:'k39wx', reg:'61.39(a)(6)', src:'14 CFR 61.39(a)(6)(i); AC 61-65K A.1 (sample wording); dates are an example', html:()=>`
  <h2 class="t sm in">Training on 5 October keeps the application open through 31 December</h2>
  <div class="paper in d1" style="padding:14px 26px 12px 64px;flex:0 0 auto"><p class="ink" style="font-size:23px;line-height:40px">61.39(a)(6)(i) and A.1: “received and logged training time <span class="f">within 2 calendar months preceding the month of application</span> in preparation for the practical test”</p></div>
  <div class="row" style="margin-top:20px;gap:30px;align-items:flex-start"><div class="col grow in d2">${wxT([
    ['Last training','5 Oct 2026','October'],
    ['Apply in November','the 2 months before: Sep, Oct','✓'],
    ['Apply in December','the 2 months before: Oct, Nov','✓'],
    ['Apply in January','the 2 months before: Nov, Dec','✗ Oct is out'],
    ['Apply no later than','end of December','31 Dec 2026']],'14 CFR 61.39(a)(6)(i); AC 61-65K A.1','sm')}</div>
   <div class="col in d3" style="flex:0 0 520px">${chk('Last training on 31 January. What is the last month to apply?','March: its 2 preceding months are January and February. April is too late.','sm')}</div></div>`});

/* ===== 21 61.39 CLOCKS ===== */
S.push({title:'Two calendar clocks: 24 months for the knowledge test, 2 for training', part:'K4 Recommendation', tag:TK, from:'k39', reg:'61.39', src:'14 CFR 61.39(a)(1), (a)(6), (g), (h); AC 61-65K A.1', html:()=>`
  <h2 class="t sm in">Two calendar clocks: 24 months for the knowledge test, 2 for training</h2>
  <div class="row"><div class="col" style="flex:0 0 640px">
    <div class="lbl">Month of application (practical test completed the same month)</div>
    <div class="ctl"><select id="tk-m" aria-label="Month">${MN.map((m,i)=>`<option value="${i}"${i===5?' selected':''}>${m}</option>`).join('')}</select><select id="tk-y" aria-label="Year">${[2026,2027,2028].map(y=>`<option${y===2027?' selected':''}>${y}</option>`).join('')}</select></div>
    <div class="verdict" id="tk-39a"></div><div class="verdict" id="tk-39b"></div>
    ${card('Calendar months','Count whole months: the period ends on the last day of the month, whatever day the event happened.','#d89a2b')}
  </div><div class="fig" id="tk-39f"></div></div>`,
 init(el,k){ const ms=el.querySelector('#tk-m'), ys=el.querySelector('#tk-y'), a=el.querySelector('#tk-39a'), b=el.querySelector('#tk-39b'), f=el.querySelector('#tk-39f');
  const draw=()=>{ const y=+ys.value, m=+ms.value; const kt=mAdd(y,m,-24), tr=mAdd(y,m,-2);
    a.className='verdict ok'; a.innerHTML=`Knowledge test passed in ${mStr(kt[0],kt[1])} or later<small>61.39(a)(1): within the 24 calendar months before the month the applicant completes the practical test.</small>`;
    b.className='verdict ok'; b.innerHTML=`Training on or after 1 ${mStr(tr[0],tr[1])}<small>61.39(a)(6)(i) and A.1: training within the 2 calendar months before the month of application.</small>`;
    let s=''; for(let i=0;i<27;i++){ const [yy,mm]=mAdd(y,m,i-26); const x=20+i*35, inK=i>=2, inT=i>=24&&i<26, app=i===26;
      s+=`<rect x="${x}" y="${app?60:100}" width="30" height="${app?380:300}" rx="4" fill="${app?'#c23b30':(inT?'#3f9e6a':(inK?'#1f3b73':'#13241c'))}"/>`; if(mm===0||app||i===0) { const q=big?460:470; s+=txt(x+(big?22:15),q,MN[mm]+(mm===0||i===0?' '+String(yy).slice(2):''),{s:15,b:23.5,a:big?'end':'middle',mono:true,c:'#cfd8d0',extra:`transform="rotate(-50 ${x+(big?22:15)} ${q})"`}); }; }
    s+=txt(20,40,'blue: knowledge test · green: training · red: application month',{s:18,b:23.5,a:'start',mono:true,c:'#cfd8d0'});
    f.innerHTML=svg('0 0 980 540',s); };
  k.on(ms,'change',draw); k.on(ys,'change',draw); draw(); }});

/* ===== 22 ENDORSEMENT MAP ===== */
S.push({title:'Each practical test has its own set of Appendix A endorsements', part:'K4 Recommendation', tag:TK, from:'map', reg:'App. A', src:'AC 61-65K Appendix A table of contents (A.1, A.2, A.36–A.39, A.42–A.49, A.78–A.80); 14 CFR 61.63(b)–(d)', html:()=>{
  const R=[['Private pilot','a','A.36 knowledge · A.2 deficient areas · A.1 two months · A.37 practical'],['Instrument rating','b','A.42 knowledge · A.2 · A.1 · A.43 practical (A.44 prerequisites)'],['Commercial pilot','b','A.38 knowledge · A.2 · A.1 · A.39 practical'],['Flight instructor','b','A.45 FOI knowledge · A.46 CFI knowledge · A.47 practical · A.49 spin training'],['Add a category or class','c','A.78 (61.63(b) or (c)) · A.1 · no knowledge test if a listed rating is held at that certificate level (61.63(b)(4), (c)(4))'],['Type rating','c','A.79 type rating only, or A.80 concurrent with category or class (61.63(d)(2))']];
  return `<h2 class="t sm in">Each practical test has its own set of Appendix A endorsements</h2>
  <div class="ctl in d1"><button class="btn sm on tk-g" data-v="all">All</button><button class="btn sm tk-g" data-v="a">K4a initial</button><button class="btn sm tk-g" data-v="b">K4b additional certificate</button><button class="btn sm tk-g" data-v="c">K4c additional aircraft</button></div>
  <table class="tbl in d2" style="margin-top:16px;font-size:23px"><tr><th>Test</th><th>K4</th><th>Endorsements (Appendix A)</th></tr>${R.map(r=>`<tr class="tk-row" data-g="${r[1]}"><td style="font-weight:700;white-space:nowrap">${r[0]}</td><td class="n">${r[1]}</td><td class="mono" style="font-size:20px">${r[2]}</td></tr>`).join('')}</table>`;
}, init(el,k){ const rows=[...el.querySelectorAll('.tk-row')]; picker(el,'.tk-g',v=>rows.forEach(r=>r.classList.toggle('dimr',v!=='all'&&r.dataset.g!==v)),k); }});

/* ===== 23 PRIVATE 61.109 CHECKER ===== */
S.push({title:'Tick all eleven 61.109(a) items before recommending a private applicant', part:'K4 Recommendation', tag:TK, from:'p109', reg:'61.109(a)', src:'14 CFR 61.109(a)(1)–(5) (single-engine airplane); 61.39(a)(3)', html:()=>{
  const I=['40 hours total flight time','20 hours of flight training from an authorized instructor','10 hours of solo flight','3 hours of cross-country training','3 hours of night training, including one cross-country over 100 NM total distance','10 night takeoffs and landings to a full stop, each with a traffic pattern','3 hours of training by reference to instruments','3 hours of test preparation within the 2 calendar months before the test','5 hours of solo cross-country','One solo cross-country of 150 NM total, full-stop landings at three points, one segment over 50 NM straight-line','3 solo takeoffs and landings to a full stop at an airport with an operating control tower'];
  return `<h2 class="t sm in">Tick all eleven 61.109(a) items before recommending a private applicant</h2>
  <div class="row"><div class="col" style="flex:0 0 1100px;gap:7px">${I.map((x,i)=>`<label class="in d${Math.min(i+1,8)}" style="display:flex;gap:14px;align-items:center;padding:7px 14px;background:#12231a;border-radius:8px;font-size:21px;cursor:pointer"><input type="checkbox" class="tk-pc">${x}</label>`).join('')}</div>
  <div class="col grow"><div class="fig" id="tk-pf"></div><div class="verdict" id="tk-pv"></div></div></div>`;
}, init(el,k){ const cb=[...el.querySelectorAll('.tk-pc')], f=el.querySelector('#tk-pf'), v=el.querySelector('#tk-pv');
  const draw=()=>{ const n=cb.filter(c=>c.checked).length, a=n/cb.length*Math.PI*2, x=200+150*Math.sin(a), y=200-150*Math.cos(a);
    f.innerHTML=svg('0 0 400 400',`<circle cx="200" cy="200" r="150" fill="none" stroke="#24382e" stroke-width="30"/>${n===cb.length?'<circle cx="200" cy="200" r="150" fill="none" stroke="#3f9e6a" stroke-width="30"/>':(n?`<path d="M200 50 A150 150 0 ${a>Math.PI?1:0} 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#d89a2b" stroke-width="30"/>`:'')}${txt(200,215,n+' / '+cb.length,{s:56,mono:true})}`);
    v.className='verdict '+(n===cb.length?'ok':'warn'); v.innerHTML=n===cb.length?'Experience met<small>Now the A.1 and A.37 endorsements, and the application.</small>':`${cb.length-n} item${cb.length-n===1?'':'s'} open<small>61.39(a)(3): every requirement must be met before the recommendation.</small>`; };
  cb.forEach(c=>k.on(c,'change',draw)); draw(); }});

/* ===== 24 COMMERCIAL 61.129 ===== */
S.push({title:'Commercial: the subtotals sit inside the 250 hours, not on top of them', part:'K4 Recommendation', tag:TK, from:'c129', reg:'61.129(a)', src:'14 CFR 61.129(a), (a)(1)–(4) (single-engine airplane); detail in the speaker notes', html:()=>{
  const B=[['(a)','250 h as a pilot','the total; every line below counts inside it',250,'#9cc3ec'],['(a)(1)','100 h powered aircraft','50 in airplanes',100,'#d89a2b'],['(a)(2)','100 h PIC','50 in airplanes · 50 cross-country, 10 of it in airplanes',100,'#c23b30'],['(a)(3)','20 h training','10 instrument · 10 complex, turbine or TAA · day and night XC · 3 h prep',20,'#6fa3d8'],['(a)(4)','10 h solo or PIC, instructor aboard','300 NM XC · 5 h night VFR, towered airport',10,'#3f9e6a']];
  const k=big?4.05:4.4;
  return `<h2 class="t sm in">Commercial: the subtotals sit inside the 250 hours, not on top of them</h2>
  <div class="fig in d1" style="flex:0 0 460px">${svg('0 0 1660 450',`<path d="M120 8V438" stroke="#3a5446" stroke-width="2"/><path d="M${120+250*k} 8V438" stroke="#9cc3ec" stroke-width="2" stroke-dasharray="8 8" opacity=".6"/>`+B.map((b,i)=>{ const y=14+i*86; return `${txt(0,y+40,b[0],{a:'start',s:22,b:23.5,mono:true,c:'#ef7d72'})}<rect class="gr0" x="120" y="${y}" width="${b[3]*k}" height="60" rx="6" fill="${b[4]}" opacity=".92" style="animation-delay:${.2+i*.18}s"/>${txt(120+b[3]*k+18,y+27,b[1],{a:'start',s:26})}${txt(120+b[3]*k+18,y+55,b[2],{a:'start',s:19,b:23.5,extra:big?`paint-order="stroke" stroke="#0e1a15" stroke-width="12"`:'',w:400,c:'#c9d3cb'})}`; }).join(''))}</div>
  <div class="row" style="margin-top:6px;flex:0 0 auto">${chk('Do the 20 training hours add to the 250?','No. Each line is a minimum inside the 250 total: training, PIC and powered time all count toward it (61.129(a)).','sm')}</div>`;
}});

/* ===== 25 ADDING RATINGS 61.63 ===== */
S.push({title:'A new class rating needs training, A.78, A.1 and a practical test', part:'K4 Recommendation', tag:TK, from:'k63', reg:'61.63', src:'14 CFR 61.63(b), (c), (d); AC 61-65K A.1, A.72, A.78–A.80', html:()=>`
  <h2 class="t sm in">A new class rating needs training, A.78, A.1 and a practical test</h2>
  <div class="row"><div class="col grow">
    ${card('(b) Category · (c) Class','An instructor endorsement of knowledge and proficiency, and a practical test. A category needs the training and experience; a class does not need the specified training time (except balloon to airship). No knowledge test if the pilot holds an airplane, rotorcraft, powered-lift, weight-shift-control, powered parachute, or airship rating at that certificate level.','#6fa3d8','in d1')}
    ${card('(d) Type','Hold or obtain an instrument rating, an endorsement at the ATP level, and a practical test at the ATP level.','#d89a2b','in d2')}
  </div><div class="col" style="flex:0 0 700px">
    ${paper('Worked example: private SEL adds MEL',`<ul style="margin:0;padding-left:22px"><li>Training until competent and proficient in the multiengine land areas of operation (61.63(c)(1))</li><li><b>A.78</b>: the 61.63(c) endorsement</li><li><b>A.1</b>: training within 2 calendar months, prepared for the test</li><li>Practical test; no knowledge test</li><li><b>A.72</b> too, before acting as PIC if the multiengine airplane is complex and the pilot has no complex endorsement (61.31(e))</li></ul>`,'in d3','flex:1')}
  </div></div>`});

/* ===== 26 RETESTS AND TIME LIMITS ===== */
S.push({title:'After a disapproval, retrain and re-endorse; after a discontinuance, resume', part:'K4 Recommendation', tag:TK, from:'retest', reg:'61.43 · 61.49', src:'14 CFR 61.39(g), (h); 61.43(e), (f); 61.49(a); AC 61-65K paras. 12.5.1, 12.5.2, 14.2, 14.3, A.77', html:()=>`
  <h2 class="t sm in">After a disapproval, retrain and re-endorse; after a discontinuance, resume</h2>
  <div class="ctl in d1"><button class="btn sm on tk-rt" data-v="0">Notice of Disapproval</button><button class="btn sm tk-rt" data-v="1">Letter of Discontinuance</button><button class="btn sm tk-rt" data-v="2">Test finished in parts</button></div>
  <div class="row" style="margin-top:18px"><div class="paper grow in d2" id="tk-rto"></div><div class="fig in d3" id="tk-rtf" style="flex:0 0 640px"></div></div>`,
 init(el,k){ const T=[['Failed: Notice of Disapproval','<ul style="margin:0;padding-left:22px"><li>61.49(a): additional training, and an endorsement from the instructor who gave it, that the applicant is proficient to pass</li><li>AC 61-65K A.77 is the sample retest endorsement</li><li>AC para. 14.2: “An instructor’s recommendation on FAA Form 8710-1 or 8710-11 is required for each retest following a Notice of Disapproval”</li><li>61.43(f): credit for areas passed if the rest is passed within 60 days, presenting the original form</li></ul>',60,'60 days'],['Stopped: Letter of Discontinuance','<ul style="margin:0;padding-left:22px"><li>61.43(e)(2): discontinued for inclement weather, aircraft airworthiness, or any other safety-of-flight concern</li><li>AC para. 14.3: no new endorsements are needed to resume</li><li>Credit for areas passed if the remainder is passed within 60 days (AC: 60 calendar days); bring the letter</li></ul>',60,'60 days'],['Practical test taken in parts','<ul style="margin:0;padding-left:22px"><li>61.39(g): finish the remainder within 2 calendar months after the month the test began</li><li>61.39(h): otherwise the entire test must be retaken</li></ul>',2,'2 calendar months']];
  const o=el.querySelector('#tk-rto'), f=el.querySelector('#tk-rtf');
  const draw=i=>{ const t=T[i]; o.innerHTML=`<h3>${t[0]}</h3>${t[1]}`; const months=t[2]===2;
    let s=`<path d="M40 200H600" stroke="#24382e" stroke-width="14" stroke-linecap="round"/><path class="gr0" d="M40 200H560" stroke="${i===0?'#c23b30':'#d89a2b'}" stroke-width="14" stroke-linecap="round"/><circle cx="40" cy="200" r="20" fill="#f4eedc"/>${txt(40,150,i===2?'Test begins':'Form issued',{s:22,b:23.5,a:'start'})}<circle cx="560" cy="200" r="20" fill="#c23b30"/>${txt(560,150,'Deadline',{s:22,b:23.5,a:'end'})}${txt(300,270,t[3],{s:44,mono:true,c:'#fff'})}`;
    if(months) s+=txt(300,320,'counted from the end of the month the test began',{s:18,b:23.5,c:'#93a39a',w:400});
    f.innerHTML=svg('0 0 640 380',s); };
  picker(el,'.tk-rt',v=>draw(+v),k); draw(0); }});
S.push(divider(5,'The flight review','K5: what 61.56 requires, how to endorse it, and what to do when it is not satisfactory.','div4','FAA-S-ACS-25 Task K K5; 14 CFR 61.56; AC 61-65K A.69','K5'));

/* ===== 27 61.56 CONTENT ===== */
S.push({title:'A flight review is at least 1 hour on the ground and 1 hour in the air', part:'K5 Flight review', tag:TK, from:'fr', reg:'61.56(a)', src:'14 CFR 61.56(a); AC 61-65K A.69 (sample wording quoted, example values); 14 CFR 61.189(a)', html:()=>`
  <h2 class="t sm in">A flight review is at least 1 hour on the ground and 1 hour in the air</h2>
  <div class="in d1">${big?ce('0 0 1680 330','Diagram: at least one hour of ground and one hour of flight training, reviewing the part 91 general operating and flight rules and the maneuvers and procedures the reviewer judges necessary, lead to a decision; if satisfactory, the A.69 endorsement; if not, no endorsement and the session is logged as dual instruction given',`
   ${nb(235,80,450,110,'1 h ground, 1 h flight','minimum training, 61.56(a)','path')}
   ${nb(235,250,450,110,'Reviews part 91 rules','and the maneuvers you judge needed','path')}
   ${ar('M462 80C530 80 530 165 598 165')}${ar('M462 250C530 250 530 165 598 165')}
   ${nb(770,165,330,120,'Satisfactory?',null,'weight')}
   ${ar('M937 135C1010 75 1060 75 1124 75','thrust')}${lb(1030,58,66,'yes','thrust')}
   ${nb(1370,75,480,100,'A.69 endorsement','name, certificate, date','thrust')}
   ${ar('M937 195C1010 255 1060 255 1124 255','rd')}${lb(1030,274,56,'no','rd')}
   ${nb(1370,255,480,100,'No A.69 endorsement','log the training given','rd')}`)
   :ce('0 0 1680 330','Diagram: at least one hour of ground and one hour of flight training, reviewing the part 91 general operating and flight rules and the maneuvers and procedures the reviewer judges necessary, lead to a decision; if satisfactory, the A.69 endorsement; if not, no endorsement and the session is logged as dual instruction given',`
   ${nd(220,80,400,110,'1 h ground, 1 h flight','minimum training, 61.56(a)','path')}
   ${nd(220,250,400,110,'Reviews part 91 rules','and the maneuvers you judge needed','path')}
   ${ar('M422 80C510 80 520 165 598 165')}${ar('M422 250C510 250 520 165 598 165')}
   ${nd(770,165,330,120,'Satisfactory?',null,'weight')}
   ${ar('M937 135C1010 75 1060 75 1124 75','thrust')}${lb(1030,62,64,'yes','thrust')}
   ${nd(1370,75,480,100,'A.69 endorsement','name, certificate, date','thrust')}
   ${ar('M937 195C1010 255 1060 255 1124 255','rd')}${lb(1030,270,56,'no','rd')}
   ${nd(1370,255,480,100,'No A.69 endorsement','log the training given','rd')}`)}</div>
  <div class="paper in d2" style="margin-top:14px"><h3>A.69 Completion of a flight review: 14 CFR § 61.56(a) and (c), filled in</h3><p class="ink" style="font-size:23px;line-height:40px">I certify that <span class="f">Jordan A. Lee</span>, <span class="f">private pilot</span>, <span class="f">[certificate number]</span>, has satisfactorily completed a flight review of 14 CFR § 61.56(a) on <span class="f">03-05-2026</span>.</p><p class="sig" style="font-size:21px">/s/ 03-05-2026 J. J. Jones 987654321CFI RE 12-31-2026</p></div>`});

/* ===== 27b 61.56 TIMING ===== */
S.push({title:'Act as PIC only within 24 calendar months of the last flight review', part:'K5 Flight review', tag:TK, from:'frt', reg:'61.56(c)', src:'14 CFR 61.56(c)–(h); 61.57(d); AC 61-65K A.70, A.71; dates are an example', html:()=>`
  <h2 class="t sm in">Act as PIC only within 24 calendar months of the last flight review</h2>
  <div class="row" style="gap:30px;align-items:flex-start"><div class="col grow in d1">${wxT([
   ['Review completed','5 Mar 2026','March 2026'],
   ['A flight in Mar 2028','24th month before it: Mar 2026','✓ counts'],
   ['A flight in Apr 2028','24th month before it: Apr 2026','✗ too old'],
   ['PIC privileges through','end of the 24th month after March 2026','31 Mar 2028']],'14 CFR 61.56(c): since the beginning of the 24th calendar month before the month of the flight','sm')}</div>
  <div class="col in d2" style="flex:0 0 600px;gap:10px"><div class="lbl">Counts instead, or exempt</div>
   ${['(d) a practical test or proficiency check','(e) a WINGS phase: A.70','(f) a CFI current under 61.197: no ground hour','(g) a student with a current solo endorsement','(h) may be combined with 61.57'].map(x=>`<span class="chip" style="font-size:20px">${x}</span>`).join('')}
   <p class="dim" style="font-size:19px;margin:4px 0 0">A.71 is the IPC endorsement (61.57(d)).</p></div></div>`});

/* ===== 28 UNSATISFACTORY ===== */
S.push({title:'Not satisfactory: no A.69 endorsement, but log the training you gave', part:'K5 Flight review', tag:TK, from:'unsat', reg:'A.69', src:'AC 61-65K A.69 heading, para. 11.4.2; 14 CFR 61.56(c)(2); 61.51(h)(2); 61.189(a)', html:()=>`
  <h2 class="t sm in">Not satisfactory: no A.69 endorsement, but log the training you gave</h2>
  <div class="row"><div class="col grow">
    ${paper('AC 61-65K A.69',`<p class="ink" style="font-size:24px">“No logbook entry reflecting unsatisfactory performance on a flight review is required.”</p>`,'in d1')}
    ${card('61.56(c)(2)','The review counts only with a logbook endorsement from the instructor who gave it, “certifying that the person has satisfactorily completed the review.”','#c23b30','in d2')}
    ${card('61.189(a) · 61.51(h)(2)','The training was still given: sign the pilot’s logbook with the description, the length of the lesson and your signature line.','#3f9e6a','in d3')}
  </div><div class="col grow">
    ${paper('English language standard · AC 61-65K para. 11.4.2',`<p>“If the pilot does not meet the FAA Aviation English Language Standard (AELS) during a flight review or IPC, do not endorse the pilot’s logbook or training record as complete. Provide a logbook entry for the training received, advise the pilot, and contact the responsible Flight Standards District Office (FSDO).”</p>`,'in d2')}
  </div></div>`});

/* ===== 29 24-CALENDAR-MONTH CALCULATOR ===== */
S.push({title:'Try a date: the flight review lasts to the end of the 24th month', part:'K5 Flight review', tag:TK, from:'cal24', reg:'61.56(c)', src:'14 CFR 61.56(c); 61.197(a)', html:()=>`
  <h2 class="t sm in">Try a date: the flight review lasts to the end of the 24th month</h2>
  <div class="row"><div class="col" style="flex:0 0 640px">
    <div class="lbl">Flight review completed</div>
    <div class="ctl"><input type="range" min="1" max="31" value="3" id="tk-cd" aria-label="Day" style="width:220px"><select id="tk-cm" aria-label="Month">${MN.map((m,i)=>`<option value="${i}"${i===2?' selected':''}>${m}</option>`).join('')}</select><select id="tk-cy" aria-label="Year">${[2025,2026,2027].map(y=>`<option${y===2026?' selected':''}>${y}</option>`).join('')}</select></div>
    <div class="verdict" id="tk-cv"></div>
    ${card('Same arithmetic, other rules','61.197 CFI recent experience also runs on 24 calendar months. Count to the end of the month.','#d89a2b')}
  </div><div class="fig" id="tk-cf"></div></div>`,
 init(el,k){ const d=el.querySelector('#tk-cd'), m=el.querySelector('#tk-cm'), y=el.querySelector('#tk-cy'), v=el.querySelector('#tk-cv'), f=el.querySelector('#tk-cf');
  const draw=()=>{ const yy=+y.value, mm=+m.value, dd=Math.min(+d.value,lastDay(yy,mm)); const [ey,em]=mAdd(yy,mm,24);
    v.className='verdict ok'; v.innerHTML=`Good through ${lastDay(ey,em)} ${mStr(ey,em)}<small>Completed ${dd} ${mStr(yy,mm)}. PIC privileges last to the end of the 24th calendar month after that month.</small>`;
    let s=''; for(let i=0;i<=24;i++){ const [a,b]=mAdd(yy,mm,i); const x=30+(i%9)*104, r=Math.floor(i/9), yp=30+r*150;
      s+=`<rect x="${x}" y="${yp}" width="94" height="120" rx="8" fill="${i===0?'#1f3b73':(i===24?'#3f9e6a':'#13241c')}" stroke="#355343"/>${txt(x+47,yp+48,MN[b],{s:26})}${txt(x+47,yp+86,String(a),{s:20,b:23.5,mono:true,c:'#93a39a'})}`; }
    f.innerHTML=svg('0 0 980 480',s); };
  [d,m,y].forEach(x=>{ k.on(x,'input',draw); k.on(x,'change',draw); }); draw(); }});

S.push(divider(6,'Instructor records, renewal, reinstatement','K6 and K7: what the instructor keeps, and how the instructor keeps flying as one.','div5','FAA-S-ACS-25 Task K K6, K7; 14 CFR 61.189, 61.197, 61.199','K6 · K7'));

/* ===== 30 61.189 ===== */
S.push({title:'Keep a 3-year record of every solo and test endorsement you sign', part:'K6 Records', tag:TK, from:'k189', reg:'61.189', src:'14 CFR 61.189(a)–(c)', html:()=>`
  <h2 class="t sm in">Keep a 3-year record of every solo and test endorsement you sign</h2>
  <div class="row"><div class="col grow">
    ${paper('Instructor record (sample layout)',`<table style="width:100%;border-collapse:collapse;font-size:19px;color:#1f3b73;font-family:'B612 Mono',monospace"><tr style="color:#7a2a22;font-family:B612,sans-serif;font-weight:700"><td>Name</td><td>Endorsement</td><td>Date</td><td>Kind of test</td><td>Result</td></tr><tr><td>J. A. Lee</td><td>Solo (A.6)</td><td>03-20</td><td>n/a</td><td>n/a</td></tr><tr><td>J. A. Lee</td><td>Private knowledge (A.36)</td><td>05-02</td><td>Knowledge</td><td>Pass</td></tr><tr><td>R. M. Diaz</td><td>Private practical (A.37)</td><td>06-11</td><td>Practical</td><td>Pass</td></tr></table>`,'in d1')}
  </div><div class="col" style="flex:0 0 680px">
    ${card('(a) Sign every logbook','Sign the logbook of each person you give flight or ground training.','#6fa3d8','in d2')}
    ${card('(b) Keep a record','(1) each solo endorsement, with the date; (2) each knowledge or practical test endorsement, with the kind of test, date and result.','#d89a2b','in d3')}
    ${card('(c) Keep it 3 years','Keep these records for at least 3 years.','#c23b30','in d4')}
  </div></div>`});

/* ===== 31 ONE CLOCK: 61.19(d), 61.197(a), 61.199 ===== */
S.push({title:'One 24-month clock: renew near its end, reinstate after it runs out', part:'K7 Renewal', tag:TK, from:'k197a', reg:'61.197 · 61.199', src:'14 CFR 61.19(d); 61.197(a), (c), (e); 61.199(a)(1)–(3); AC 61-65K paras. 30, 30.3, 31', html:()=>{
  const X=i=>60+(i+7)*112, F=i=>i<-3?'#13241c':(i<0?'#24452f':(i===0?'#1f3b73':(i<=3?'#3a2c12':'#3a1715')));
  let s='';
  for(let i=-7;i<=6;i++) s+=`<rect x="${X(i)}" y="190" width="100" height="84" rx="8" fill="${F(i)}" stroke="#355343"/>${txt(X(i)+50,242,i===0?'LAST':(i>0?'+':'')+i,{s:i===0?22:26,b:i===0?23.5:26,mono:true})}`;
  const Z=(a,b,y,c,l1,l2,l3)=>`<path d="M${X(a)+6} ${y}H${X(b)+94}" stroke="${c}" stroke-width="4"/><path d="M${X(a)+6} ${y-10}V${y+10}M${X(b)+94} ${y-10}V${y+10}" stroke="${c}" stroke-width="4"/>${txt((X(a)+X(b)+100)/2,y<200?y-(big?67:62):y+38,l1,{s:23,b:24,c})}${txt((X(a)+X(b)+100)/2,y<200?y-(big?40:36):y+(big?65:64),l2,{s:19,b:23.5,w:400,c:'#d8ded4'})}${txt((X(a)+X(b)+100)/2,y<200?y-(big?14:12):y+(big?91:88),l3,{s:17,b:23.5,mono:true,c:'#93a39a'})}`;
  s+=Z(-7,-4,168,'#9cc3ec','Done early','new 24 months start that month','61.197(a)(2)');
  s+=Z(-3,-1,168,'#7fd0a0','Last 3 months before','24 months added from the end','61.197(a)(3)');
  s+=Z(1,3,296,'#e6b45a','Lapsed up to 3 months','FIRC or practical test','61.199(a)(1)');
  s+=Z(4,6,296,'#ef7d72','Lapsed more','practical test','61.199(a)(2)');
  s+=txt(X(0)+50,big?334:316,'last month',{s:18,b:23.5,c:'#9cc3ec'})+txt(X(0)+50,big?361:338,'of RE period',{s:18,b:23.5,c:'#9cc3ec'});
  return `<h2 class="t sm in">One 24-month clock: renew near its end, reinstate after it runs out</h2>
  <p class="lead in d1" style="font-size:27px">61.19(d)(1): a flight instructor certificate issued on or after December 1, 2024, has no expiration date. 61.197(a): privileges need recent experience (RE) within the preceding 24 calendar months.</p>
  <div class="fig in d2" style="flex:0 0 430px;margin-top:10px">${svg('0 0 1680 420',s)}</div>
  <div class="row in d3" style="flex:0 0 auto">${chk('Your RE period’s last month is June. You pass a CFII practical test in January. When does the new period start?','January. Done more than 3 calendar months early, the 24 months run from the month completed (61.197(a)(2)).','sm')}</div>`;
}});

/* ===== 32 61.197(b) SIX ACTIVITIES ===== */
S.push({title:'One of six activities restarts the 24-calendar-month clock', part:'K7 Renewal', tag:TK, from:'k197b', reg:'61.197(b)', src:'14 CFR 61.197(b)(1), (b)(2)(i)–(v) (shortened; full rule text in the speaker notes); AC 61-65K para. 30.1, A.70', html:()=>{
  const ic={test:'<rect x="10" y="8" width="28" height="34" rx="3"/><path d="M16 25l6 6 11-13"/>',rec:'<path d="M8 40H40M13 40V26M22 40V16M31 40V10"/>',pos:'<path d="M24 6l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>',firc:'<path d="M8 12c6-3 11-3 16 1 5-4 10-4 16-1v26c-6-3-11-3-16 1-5-4-10-4-16-1zM24 13v26"/>',mil:'<path d="M10 18l14-8 14 8M10 28l14-8 14 8M10 38l14-8 14 8"/>',wings:'<path d="M24 22c-6-8-14-10-20-8 4 2 6 5 7 8M24 22c6-8 14-10 20-8-4 2-6 5-7 8M18 26h12M24 22v12"/>'};
  const M=[['test','Practical test','for a rating held or an added rating','(b)(1)'],['rec','Student record','5+ applicants in 24 months, 80% pass first time','(b)(2)(i)'],['pos','Position','check pilot, chief instructor, check airman, 121/135','(b)(2)(ii)'],['firc','FIRC','approved course in the preceding 3 calendar months','(b)(2)(iii)'],['mil','Military','instructor pilot or examiner proficiency check','(b)(2)(iv)'],['wings','Pilot proficiency program','instructor in an FAA-sponsored program (WINGS, A.70): a phase in 12 months, 15 activities, 5 pilots','(b)(2)(v)']];
  return `<h2 class="t sm in">One of six activities restarts the 24-calendar-month clock</h2>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px;flex:1;align-content:center">${M.map((m,i)=>`<div class="card in d${i+1}" style="--c:#6fa3d8;display:flex;gap:20px;align-items:center;padding:24px"><span style="flex:none;width:84px;height:84px;border-radius:50%;background:#f4eedc;display:grid;place-items:center"><svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke="#1f3b73" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${ic[m[0]]}</svg></span><div><h3 style="margin:0 0 6px">${m[1]} <span class="mono" style="font-size:17px;color:#9fb2a6">${m[3]}</span></h3><p>${m[2]}</p></div></div>`).join('')}</div>`;
}});

/* ===== 33 RE TIMELINE ===== */
S.push({title:'Slide the finish month: early, on time, or lapsed', part:'K7 Renewal', tag:TK, from:'retl', reg:'61.197 · 61.199', src:'14 CFR 61.197(a), (c); 61.199(a)(1), (a)(2); AC 61-65K paras. 30, 31', html:()=>`
  <h2 class="t sm in">Slide the finish month: early, on time, or lapsed</h2>
  <div class="lbl in d1">Month the renewal activity is completed, relative to the last month of the current RE period</div>
  <input class="in d1" type="range" min="-8" max="8" value="-2" id="tk-re" aria-label="Months relative to end of period">
  <div class="fig in d2" id="tk-ref" style="flex:0 0 260px"></div>
  <div class="verdict in d3" id="tk-rev"></div>`,
 init(el,k){ const r=el.querySelector('#tk-re'), f=el.querySelector('#tk-ref'), v=el.querySelector('#tk-rev');
  const draw=()=>{ const d=+r.value; let s=''; for(let i=-8;i<=8;i++){ const x=860+i*100; s+=`<rect x="${x-44}" y="60" width="88" height="110" rx="8" fill="${i===0?'#1f3b73':(i<=0&&i>=-3?'#24452f':(i>0&&i<=3?'#3a2c12':(i>3?'#3a1715':'#13241c')))}" stroke="#355343"/>${txt(x,125,(i>0?'+':'')+i,{s:28,mono:true})}`; }
    s+=`<path d="M${860+d*100} 20V200" stroke="#f4eedc" stroke-width="6"/><circle cx="${860+d*100}" cy="20" r="14" fill="#c23b30"/>${txt(860,230,'0 = last month of the current RE period',{s:20,b:24,mono:true,c:'#93a39a'})}`;
    f.innerHTML=svg('0 0 1720 250',s);
    let h,t,c;
    if(d<-3){ h='Early: new period counts from this month'; t='61.197(a): the 24 months run from the month the (b) activity is completed. Doing it early gives up the remaining months.'; c='warn'; }
    else if(d<0){ h='In the 3 calendar months before the last month: period extends'; t='61.197(a)(3): completed within the 3 calendar months preceding the last month of the current period, the new 24 months count from that last month.'; c='ok'; }
    else if(d===0){ h='In the last month of the period: new 24 months from this month'; t='61.197(a)(2): the period starts from the month the (b) activity is accomplished, here the last month itself, so no months are lost.'; c='ok'; }
    else if(d<=3){ h='Lapsed up to 3 calendar months: reinstate'; t='61.199(a)(1): after filing the application, an approved FIRC, or the practical test of (a)(2). No instructing until reinstated.'; c='warn'; }
    else { h='Lapsed more than 3 calendar months: practical test'; t='61.199(a)(2): a flight instructor practical test for a rating held, or an additional rating.'; c='no'; }
    v.className='verdict '+c; v.innerHTML=`${h}<small>${t}</small>`; };
  k.on(r,'input',draw); draw(); }});

S.push(divider(7,'Limits, end dates, and a full page','R1 and S1: write every limitation and end date, then prepare a complete page of endorsements.','div6','FAA-S-ACS-25 Task K R1 and S1','R1 · S1'));

/* ===== 35 R1 ===== */
S.push({title:'An endorsement with no limits or no end date is the R1 risk', part:'R1 Risk', tag:TK, from:'r1', reg:'R1', src:'FAA-S-ACS-25 AI.II.K.R1; 14 CFR 61.51(h)(2)(ii), 61.87(n), (o), 61.89(a)(8), 61.93(c)(3), 61.95; AC 61-65K para. 3, A.5, Appendix A introduction', html:()=>{
  const R=[['Solo endorsement with no limits written','61.89(a)(8): the student may not fly contrary to any limitation the instructor writes. Write the conditions you require (for example wind, visibility, airports) on the line the AC samples leave for them.'],['Night solo with no expiry','A.5 closes with: this endorsement expires 90 calendar days from the date the night training was received.'],['Solo cross-country without make and model','61.93(c)(3): the per-flight endorsement specifies the make and model and that planning was correct and limitations met.'],['Class B endorsement left open-ended','61.95(a) and (b): the endorsement must be within the 90 days before the flight; date it, and name the Class B area or airport.'],['Signature line with no RE or expiration date','61.51(h)(2)(ii) and Appendix A: certificate expiration date or recent experience end date on every endorsement.']];
  return `<h2 class="t sm in">An endorsement with no limits or no end date is the R1 risk</h2>
  <div class="row"><div class="col" style="flex:0 0 700px;gap:10px">${R.map((r,i)=>`<button class="btn tk-r1 in d${i+1}" data-v="${i}" style="text-align:left">${r[0]}</button>`).join('')}</div>
  <div class="col grow"><div class="paper in d3" id="tk-r1" style="flex:1"><h3>Identify, assess, mitigate</h3><p>AC 61-65K para. 3: an endorsement formalizes “an operating privilege or authorization granted or a limitation incurred,” and applying the recommended endorsements “reduces the risk that someone will act without a prerequisite or will misunderstand a limitation.” Tap each case to see the gap and the rule that mitigates it.</p></div></div></div>`;
}, init(el,k){ const R=['61.89(a)(8): the student may not fly contrary to any limitation the instructor writes. Write the conditions you require (for example wind, visibility, airports) on the line the AC samples leave for them.','A.5 closes with: this endorsement expires 90 calendar days from the date the night training was received.','61.93(c)(3): the per-flight endorsement specifies the make and model and that planning was correct and limitations met.','61.95(a) and (b): the endorsement must be within the 90 days before the flight; date it, and name the Class B area or airport.','61.51(h)(2)(ii) and Appendix A: certificate expiration date or recent experience end date on every endorsement.'];
  const o=el.querySelector('#tk-r1'); const T=[...el.querySelectorAll('.tk-r1')].map(b=>b.textContent);
  picker(el,'.tk-r1',v=>{ o.innerHTML=`<h3>${T[+v]}</h3><p>${R[+v]}</p>`; },k); }});

/* ===== 37 WORKED EXAMPLE ===== */
S.push({title:'A full first-solo page: make and model, limitations, and an RE date on every line', part:'S1 Skill', tag:TK, from:'worked', reg:'A.3 · A.4 · A.6', src:'AC 61-65K Appendix A, A.3, A.4, A.6 (sample wording; name, dates and limitations are example values); 14 CFR 61.87(b), (c), (n); 61.89(a)(8); 61.189(b)(1)', html:()=>{
  const L=[['A.3','I certify that Jordan A. Lee has satisfactorily completed the pre-solo knowledge test of 14 CFR \u00a7 61.87(b) for the <span class="f">Piper PA-28-181</span> aircraft.'],['A.4','I certify that Jordan A. Lee has received and logged pre-solo flight training for the maneuvers and procedures that are appropriate to the <span class="f">Piper PA-28-181</span> aircraft. I have determined they have demonstrated satisfactory proficiency and safety on the maneuvers and procedures required by 14 CFR \u00a7 61.87 in this or similar make and model of aircraft to be flown.'],['A.6','I certify that Jordan A. Lee has received the required training to qualify for solo flying. I have determined they meet the applicable requirements of 14 CFR \u00a7 61.87(n) and are proficient to make solo flights in <span class="f">Piper PA-28-181</span>. <span class="f">Limitations: home airport only, daylight, wind 10 knots or less, crosswind 5 knots or less, visibility 6 SM or more, ceiling 3,000 ft or more.</span>']];
  return `<h2 class="t sm in">A full first-solo page: make and model, limitations, and an RE date on every line</h2>
  <div class="row"><div class="paper grow in d1" style="padding-top:18px">${L.map((l,i)=>`<div class="tk-wl" style="opacity:.12;transition:opacity .6s"><span class="tag" style="background:#1f3b73;color:#fff;border:none">${l[0]}</span><p class="ink" style="font-size:19px;line-height:33px">${l[1]}</p><p class="sig" style="font-size:18px;margin:2px 0 10px;padding-top:4px">/s/ 03-20-2026 J. J. Jones 987654321CFI <span style="background:#d89a2b40;border-bottom:2px solid #d89a2b;padding:0 4px">RE 12-31-2026</span></p></div>`).join('')}</div>
  <div class="col" style="flex:0 0 480px"><button class="btn in d2" id="tk-wb">Write the next entry</button>
   ${card('Check three fields on every entry','<b>Make and model</b> (61.87(b), (c), (n)) · the <b>limitations</b> (61.89(a)(8)) · the <b>RE end date</b> on every signature line (Appendix A introduction).','#d89a2b','in d3')}
   ${card('Then the instructor\u2019s record','61.189(b)(1): record the student\u2019s name and the date of the solo endorsement.','#6fa3d8','in d4')}${card('S1: a second event','S1 asks for at least two events from K1–K5. Write one more from the earlier pages: a 61.51(h) training entry (K1), A.1 (K4) or A.69 (K5).','#3f9e6a','in d5')}</div></div>`;
}, init(el,k){ const ls=[...el.querySelectorAll('.tk-wl')]; let n=0; const b=el.querySelector('#tk-wb');
  const step=()=>{ if(n<ls.length){ ls[n].style.opacity='1'; n++; } if(n>=ls.length) b.textContent='All three written'; };
  k.on(b,'click',step); k.after(900,step); }});

DECK.start();
}

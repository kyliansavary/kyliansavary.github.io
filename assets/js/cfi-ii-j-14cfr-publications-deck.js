{
/* CFI Area II Task J, 14 CFR and Publications. Deck engine after the Night Operations template; look: the reference stacks */
const S = [];
const NOTES = window.__NOTES || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
const txt = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||'#ebe5d6'}" font-size="${o.s||24}" font-weight="${o.w||700}" text-anchor="${o.a||'middle'}" font-family="${o.mono?'JetBrains Mono,monospace':(o.ff||'Barlow,sans-serif')}" ${o.extra||''}>${t}</text>`;
const card = (h,p,c='#d0a85c',cls='') => `<div class="card ${cls}" style="--c:${c}"><h3>${h}</h3><p>${p}</p></div>`;
const rf = s => `<span class="rf">${s}</span>`;
/* colours of the shelf: regulation red, guidance navy, information green, airplane brass */
const COL = {reg:'#c8574d', gd:'#5b86d6', inf:'#4fb38a', ap:'#d0a85c', std:'#a77ac0', tl:'#3aa7a0'};
/* one book spine in SVG. o:{x,y,w,h,c,t,sub,tilt} */
function book(o){
  const {x,y,w,h,c,t='',sub='',tilt=0,id='',cls=''} = o;
  const cx=x+w/2;
  let s = `<g ${id?`data-k="${id}"`:''} class="${cls}" transform="rotate(${tilt} ${cx} ${y+h})">`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`;
  s += `<rect x="${x}" y="${y}" width="${w*.28}" height="${h}" rx="4" fill="#ffffff" opacity=".10"/>`;
  s += `<rect x="${x+w*.72}" y="${y}" width="${w*.28}" height="${h}" fill="#000" opacity=".22"/>`;
  s += `<rect x="${x}" y="${y+16}" width="${w}" height="5" fill="#d0a85c" opacity=".85"/><rect x="${x}" y="${y+h-21}" width="${w}" height="5" fill="#d0a85c" opacity=".85"/>`;
  if (t) s += `<text x="${cx}" y="${y+h/2}" fill="#f6efdf" font-family="Chakra Petch,sans-serif" font-weight="700" font-size="${Math.min(30,w*.42)}" text-anchor="middle" dominant-baseline="central" transform="rotate(-90 ${cx} ${y+h/2})">${t}</text>`;
  if (sub) s += `<rect x="${x+6}" y="${y+28}" width="${w-12}" height="34" rx="3" fill="#f3ead6"/><text x="${cx}" y="${y+51}" fill="#2a241a" font-family="JetBrains Mono,monospace" font-weight="800" font-size="${Math.min(20,w*.3)}" text-anchor="middle">${sub}</text>`;
  return s + `</g>`;
}
const shelfBoard = (x,y,w) => `<rect x="${x-20}" y="${y}" width="${w+40}" height="26" rx="3" fill="#5a4426"/><rect x="${x-20}" y="${y}" width="${w+40}" height="6" fill="#8a6a3c"/><rect x="${x-20}" y="${y+26}" width="${w+40}" height="18" fill="#000" opacity=".35"/>`;
/* a picker: buttons that set a value, returns current value through cb */
function picker(el, sel, cb, k){
  const bs=[...el.querySelectorAll(sel)];
  bs.forEach(b=>k.on(b,'click',()=>{ bs.forEach(x=>x.classList.toggle('on',x===b)); cb(b.dataset.v,b); }));
  return bs;
}

/* ---------- learning blocks: .check, .wx, .recap, .ce (styles and sprite injected once) ---------- */
const LRN_CSS="/* LEARNING BLOCKS copied from maneuvers/_deck/deck.css (this page does not load deck.css); tokens scoped to the stage */\n#stage{--cy:#26dcf2;--gn:#3dff8f;--ln:#2c4537;--mg:#ff4fd8;--rd:#ff6a5c;--am:#ffb21e}\n/* force colours: lift cyan, drag magenta, weight amber, thrust green; flight path light blue on any slide that shows forces */\n:root{--lift:#26dcf2;--drag:#ff4fd8;--weight:#ffb21e;--thrust:#3dff8f;--path:#9fd3ff}\n.lift{color:var(--lift)}.drag{color:var(--drag)}.weight{color:var(--weight)}.thrust{color:var(--thrust)}.path{color:var(--path)}\n/* shared SVG sprite (markers + airplane symbols), placed once per page; must not be display:none or markers vanish */\nsvg.lrn-defs{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}\n/* inline airplane icon: <svg class=\"acg\" viewBox=\"-32 -32 64 64\"><use href=\"#ac-top\" x=\"-32\" y=\"-32\" width=\"64\" height=\"64\"/></svg> */\nsvg.acg{display:inline-block;width:1.4em;height:1.4em;vertical-align:-.3em;overflow:visible;margin:0 .15em}\n\n/* ---------- .check: check-yourself card (native details/summary; works without JS and in print) ---------- */\ndetails.check{display:block;background:#04121acc;border:1.5px dashed #26dcf288;border-radius:14px;padding:16px 24px 18px;max-width:1400px;transition:border-color .3s,background .3s}\ndetails.check[open]{border-style:solid;border-color:#3dff8f88;background:#04140ccc}\ndetails.check>summary{display:block;list-style:none;cursor:pointer;position:relative;padding:26px 0 0 62px;min-height:44px;font-size:27px;line-height:1.35;color:#eef3f7}\ndetails.check>summary::-webkit-details-marker{display:none}\ndetails.check>summary::before{content:\"?\";position:absolute;left:0;top:4px;width:42px;height:42px;border-radius:50%;border:2px solid var(--cy);color:var(--cy);background:#000;font:700 24px/38px \"B612 Mono\",monospace;text-align:center;box-shadow:0 0 12px #26dcf244}\ndetails.check>summary::after{content:\"CHECK YOURSELF \\00B7  CLICK OR ENTER TO REVEAL\";position:absolute;left:62px;top:0;font:700 14px \"B612 Mono\",monospace;letter-spacing:.18em;color:#26dcf2aa;white-space:nowrap}\ndetails.check[open]>summary::before{content:\"\\2713\";border-color:var(--gn);color:#001a0a;background:var(--gn);box-shadow:0 0 12px #3dff8f66}\ndetails.check[open]>summary::after{content:\"CHECK YOURSELF \\00B7  ANSWER\";color:#3dff8faa}\ndetails.check>summary:hover::before{box-shadow:0 0 18px #26dcf2aa}\ndetails.check>summary:focus-visible{outline:3px solid var(--mg);outline-offset:6px;border-radius:6px}\ndetails.check>summary b{color:#fff}\ndetails.check>:not(summary){margin:12px 0 0 62px;font-size:24px;line-height:1.4;color:var(--gn);max-width:1250px}\ndetails.check>:not(summary) b{color:#fff}\n/* the answer keeps its space while closed, so opening it never moves the slide and the fit engine measures it */\ndetails.check::details-content{content-visibility:visible}\ndetails.check:not([open])>:not(summary){visibility:hidden}\ndetails.check.sm{padding:12px 18px 14px}\ndetails.check.sm>summary{font-size:22px;padding-left:54px;padding-top:24px}details.check.sm>summary::before{width:36px;height:36px;font-size:20px;line-height:32px}\ndetails.check.sm>summary::after{left:54px;font-size:13px}\ndetails.check.sm>:not(summary){margin-left:54px;font-size:21px}\n\n/* ---------- .recap: \"What you now know\" ---------- */\n.recap{display:flex;flex-direction:column;gap:28px;max-width:1500px}\n.recap>ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;counter-reset:rc}\n.recap>ol>li{counter-increment:rc;position:relative;padding:15px 24px 15px 88px;background:#0b1017e8;border:1px solid var(--ln);border-left:4px solid var(--gn);border-radius:12px;font-size:29px;line-height:1.3;color:#e3eaf1}\n.recap>ol>li::before{content:counter(rc,decimal-leading-zero);position:absolute;left:24px;top:15px;font:700 28px/1.3 \"B612 Mono\",monospace;color:var(--gn);text-shadow:0 0 10px #3dff8f66}\n.recap>ol>li b{color:#fff}\n.recap.two{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;align-items:start;max-width:none}\n.recap.sm>ol>li{font-size:24px;padding:11px 20px 11px 76px}.recap.sm>ol>li::before{font-size:23px;left:20px;top:11px}\n\n/* ---------- .wx: worked example, numbered steps (operation | result), final row highlighted, source line ---------- */\nfigure.wx{margin:0;max-width:1500px}\n.wx table{border-collapse:separate;border-spacing:0;width:100%;font-size:25px;counter-reset:wx;background:#0b1017e8;border:1px solid var(--ln);border-radius:14px;overflow:hidden}\n.wx thead th{font-family:\"Chakra Petch\",sans-serif;font-weight:600;text-align:left;color:#9fb0c2;font-size:20px;letter-spacing:.04em;padding:11px 18px;border-bottom:2px solid #2a3646;background:#0f141c}\n.wx tbody th,.wx tbody td{padding:13px 18px;border-bottom:1px solid #1b2430;vertical-align:middle;line-height:1.3;text-align:left}\n.wx tbody th{counter-increment:wx;position:relative;padding-left:70px;font-weight:700;color:#fff;width:28%}\n.wx tbody th::before{content:counter(wx);position:absolute;left:18px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:2px solid #3c4a5c;color:#9fb0c2;font:700 18px/30px \"B612 Mono\",monospace;text-align:center}\n.wx td.op{font-family:\"B612 Mono\",monospace;color:#cfd8e2;font-size:23px}\n.wx td.res{font-family:\"B612 Mono\",monospace;font-weight:700;color:var(--cy);text-align:right;white-space:nowrap;width:1%}\n.wx tbody tr:last-child>*{background:#3dff8f14;border-bottom:0}\n.wx tbody tr:last-child th{color:var(--gn)}\n.wx tbody tr:last-child th::before{border-color:var(--gn);background:var(--gn);color:#001a0a}\n.wx tbody tr:last-child td.res{color:var(--gn);font-size:30px;text-shadow:0 0 12px #3dff8f55}\n.wx figcaption{margin-top:10px;font-size:18px;color:#7d8898;line-height:1.35}\n.wx figcaption::before{content:\"SOURCE  \";font-family:\"B612 Mono\",monospace;color:#26dcf2aa;letter-spacing:.1em}\n.wx.sm table{font-size:21px}.wx.sm tbody th,.wx.sm tbody td{padding:9px 14px}.wx.sm tbody th{padding-left:60px}.wx.sm tbody th::before{left:14px;width:30px;height:30px;font-size:16px;line-height:26px}.wx.sm td.op{font-size:20px}.wx.sm tbody tr:last-child td.res{font-size:25px}\n\n/* ---------- .chartpath: annotated POH chart redraw (SVG) ---------- */\nsvg.chartpath{display:block;width:100%;height:auto;overflow:visible}\nsvg.chartpath text{font-family:B612,sans-serif}\n.chartpath .panel{fill:#070b11;stroke:#2a3646;stroke-width:1.5}\n.chartpath .grid{stroke:#1a2330;stroke-width:1;fill:none}\n.chartpath .grid.maj{stroke:#263142}\n.chartpath .axis{stroke:#5b6878;stroke-width:2;fill:none}\n.chartpath .curve{stroke:#5f7186;stroke-width:1.6;fill:none}\n.chartpath .curve.ref{stroke:#8d9aab;stroke-dasharray:7 6}\n.chartpath .tk{fill:#8d9aab;font:500 15px \"B612 Mono\",monospace}\n.chartpath .ttl{fill:#cfd8e2;font-size:17px;font-weight:700}\n.chartpath .rd{fill:none;stroke:var(--weight);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;marker-end:url(#lrn-arw-am);filter:drop-shadow(0 0 4px #ffb21e88)}\n.chartpath .dot{fill:var(--weight)}\n.chartpath .pill circle{fill:var(--weight)}\n.chartpath .pill .n{fill:#1a1000;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill rect{fill:#000;stroke:var(--weight);stroke-width:1.5}\n.chartpath .pill .v{fill:#fff;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill.fin circle{fill:var(--gn)}.chartpath .pill.fin rect{stroke:var(--gn)}.chartpath .pill.fin .v{fill:var(--gn)}\n/* optional: legs draw in order when the slide opens; give each .rd pathLength=\"1\" and style=\"--i:0\", \"--i:1\", ... */\n@keyframes lrnDraw{from{stroke-dashoffset:1;opacity:0}8%{opacity:1}to{stroke-dashoffset:0;opacity:1}}\n.s.on .chartpath .rd[pathLength]{stroke-dasharray:1 1;animation:lrnDraw .7s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(var(--i,0)*.55s + .3s)}\n@keyframes lrnFade{from{opacity:0}to{opacity:1}}\n.s.on .chartpath .pill[style*=\"--i\"]{animation:lrnFade .45s ease both;animation-delay:calc(var(--i,0)*.55s + .7s)}\n\n/* ---------- .ce: cause-and-effect diagram (SVG) ---------- */\nsvg.ce{display:block;width:100%;height:auto;overflow:visible}\nsvg.ce text{font-family:B612,sans-serif}\n.ce .nd rect{fill:#0b1017;stroke:#3a4656;stroke-width:1.5}\n.ce .nd text{fill:#eef3f7;font-size:22px;font-weight:700;text-anchor:middle;dominant-baseline:central}\n.ce .nd .sub{fill:#8d9aab;font-size:16px;font-weight:400}\n.ce .nd.lift rect{stroke:var(--lift)}.ce .nd.drag rect{stroke:var(--drag)}.ce .nd.weight rect{stroke:var(--weight)}.ce .nd.thrust rect{stroke:var(--thrust)}.ce .nd.path rect{stroke:var(--path)}.ce .nd.rd rect{stroke:var(--rd);fill:#1a0809}\n.ce .ar{fill:none;stroke:#cfd8e2;stroke-width:2;stroke-linecap:round;marker-end:url(#lrn-arw)}\n.ce .ar.lift{stroke:var(--lift);marker-end:url(#lrn-arw-lift)}\n.ce .ar.drag{stroke:var(--drag);marker-end:url(#lrn-arw-drag)}\n.ce .ar.weight{stroke:var(--weight);marker-end:url(#lrn-arw-weight)}\n.ce .ar.thrust{stroke:var(--thrust);marker-end:url(#lrn-arw-thrust)}\n.ce .ar.path{stroke:var(--path);marker-end:url(#lrn-arw-path)}\n.ce .ar.rd{stroke:var(--rd);marker-end:url(#lrn-arw-rd)}\n.ce .ar.dash{stroke-dasharray:8 7}\n.ce .ar.force{stroke-width:5}\n.ce .lb rect{fill:#04060a;stroke:#3a4656;stroke-width:1.2}\n.ce .lb text{fill:#cfd8e2;font:700 15px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central;letter-spacing:.04em}\n.ce .lb.lift text{fill:var(--lift)}.ce .lb.drag text{fill:var(--drag)}.ce .lb.weight text{fill:var(--weight)}.ce .lb.thrust text{fill:var(--thrust)}.ce .lb.path text{fill:var(--path)}.ce .lb.rd text{fill:var(--rd)}\n.ce .lb.lift rect{stroke:#26dcf266}.ce .lb.drag rect{stroke:#ff4fd866}.ce .lb.weight rect{stroke:#ffb21e66}.ce .lb.thrust rect{stroke:#3dff8f66}.ce .lb.rd rect{stroke:#ff454566}\n.ce .note{fill:#8d9aab;font-size:16px}\n@media print{details.check:not([open])>:not(summary){visibility:visible}}\n\n/* stacks tuning: library palette */\n.wx thead th{font-family:B612,sans-serif}\n.recap>ol>li{background:#0f1c15ee}\n.ce .nd rect{fill:#0d1913}\n.ce .nd.rd rect{fill:#2a1211}\n.ce .nd.thrust rect{fill:#0f2618}\n.ce .nd.weight rect{fill:#22190b}\n.ce .nd.path rect{fill:#0f1a2e}\n.ce .note{font-size:18px}\n.ix p.l3{margin:0 0 10px;line-height:1.4}\n.ix p.l3 b{color:#7a2d27;font-family:\"Chakra Petch\",sans-serif;margin-right:6px}\n";
const LRN_SPRITE="<svg class=\"lrn-defs\" aria-hidden=\"true\" focusable=\"false\">\n  <defs>\n    <!-- arrowheads (fixed 16 px, user units) for .ce arrows and .chartpath reading paths -->\n    <marker id=\"lrn-arw\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#cfd8e2\"/></marker>\n    <marker id=\"lrn-arw-lift\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#26dcf2\"/></marker>\n    <marker id=\"lrn-arw-drag\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4fd8\"/></marker>\n    <marker id=\"lrn-arw-weight\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n    <marker id=\"lrn-arw-thrust\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#3dff8f\"/></marker>\n    <marker id=\"lrn-arw-path\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#9fd3ff\"/></marker>\n    <marker id=\"lrn-arw-rd\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4545\"/></marker>\n    <marker id=\"lrn-arw-am\" viewBox=\"0 0 10 10\" refX=\"7\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"18\" markerHeight=\"18\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n  </defs>\n  <!-- airplane, top view, nose toward -y -->\n  <symbol id=\"ac-top\" viewBox=\"-32 -32 64 64\" overflow=\"visible\">\n    <path d=\"M0-26 C3-26 4-20 4-12 L4-4 L30 4 L30 10 L4 7 L3 20 L11 25 L11 29 L0 27 L-11 29 L-11 25 L-3 20 L-4 7 L-30 10 L-30 4 L-4 -4 L-4-12 C-4-20 -3-26 0-26Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <circle r=\"2.5\" cy=\"-14\" style=\"fill:var(--ac-mark,#26dcf2)\"/>\n  </symbol>\n  <!-- airplane, side view, nose toward +x -->\n  <symbol id=\"ac-side\" viewBox=\"-42 -21 84 42\" overflow=\"visible\">\n    <path d=\"M30 0 C30-4 24-7 14-7 L4-8 L-2-15 L-8-15 L-6-7 L-26-6 L-34-18 L-40-18 L-37-3 C-37 2 -30 3 -20 3 L16 4 C25 4 30 3 30 0Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <path d=\"M8-6 L-8-5\" style=\"stroke:var(--ac-mark,#26dcf2)\" stroke-width=\"3\"/>\n    <rect x=\"28\" y=\"-9\" width=\"3\" height=\"18\" fill=\"#8d9aab\"/>\n  </symbol>\n</svg>";
(function(){ const st=document.createElement('style'); st.id='lrn-css'; st.textContent=LRN_CSS; document.head.appendChild(st); document.body.insertAdjacentHTML('afterbegin',LRN_SPRITE); })();
/* learning-block helpers */
const chk=(q,a,cls='')=>`<details class="check ${cls}"><summary>${q}</summary><p>${a}</p></details>`;
const wxT=(rows,cap,cls='')=>`<figure class="wx ${cls}"><table><thead><tr><th>Step</th><th>Working</th><th>Result</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th><td class="op">${r[1]}</td><td class="res">${r[2]}</td></tr>`).join('')}</tbody></table><figcaption>${cap}</figcaption></figure>`;
const recap=(items,q,a)=>`<div class="recap two in d1"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div>`;
const nd=(x,y,w,h,t,sub,cls='')=>{ const L=[].concat(t); const y0=sub?-12-(L.length-1)*14:-(L.length-1)*14; return `<g class="nd ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="14"/>${L.map((l,i)=>`<text y="${y0+i*28}">${l}</text>`).join('')}${sub?`<text class="sub" y="${y0+(L.length-1)*28+32}">${sub}</text>`:''}</g>`; };
const ar=(d,cls='')=>`<path class="ar ${cls}" d="${d}"/>`;
const lb=(x,y,w,t,cls='')=>`<g class="lb ${cls}" transform="translate(${x},${y})"><rect x="${-w/2}" y="-16" width="${w}" height="32" rx="16"/><text>${t}</text></g>`;
const ce=(vb,label,inner,st='')=>`<svg class="ce" viewBox="${vb}" role="img" aria-label="${label}" style="${st}">${inner}</svg>`;
const flipInit=(el,k)=>el.querySelectorAll('.fc').forEach(c=>{ k.on(c,'click',()=>c.classList.toggle('on')); k.on(c,'keydown',e=>{ if(e.key==='Enter'){ e.stopPropagation(); c.classList.toggle('on'); } }); });

/* ---------- deck engine ---------- */
(function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = -1, curEl = null, kill = [], busy = false;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

/* ambient: dust drifting through the reading-lamp beam */
const amb=document.getElementById('amb'), ac=amb.getContext('2d'); amb.width=960; amb.height=540;
let seed=11; const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const M=[]; for(let i=0;i<90;i++) M.push({x:rnd()*960,y:rnd()*540,r:.4+rnd()*1.4,vx:(rnd()-.5)*.12,vy:-.04-rnd()*.1,p:rnd()*6});
function ambDraw(t){
  ac.clearRect(0,0,960,540);
  const g=ac.createRadialGradient(180,-40,10,180,-40,620); g.addColorStop(0,'rgba(224,180,100,.13)'); g.addColorStop(1,'rgba(224,180,100,0)');
  ac.fillStyle=g; ac.fillRect(0,0,960,540);
  for(const m of M){ m.x+=m.vx; m.y+=m.vy; if(m.y<-4){m.y=544;m.x=rnd()*960;} if(m.x<-4)m.x=964; if(m.x>964)m.x=-4;
    const inBeam=Math.max(0,1-Math.hypot(m.x-180,m.y+40)/560);
    ac.globalAlpha=(.12+.5*inBeam)*(.6+.4*Math.sin(t/700+m.p)); ac.fillStyle='#f1d9a6'; ac.beginPath(); ac.arc(m.x,m.y,m.r,0,7); ac.fill(); }
  ac.globalAlpha=1;
}
let lastA=0; (function loop(t){ if(t-lastA>60){ambDraw(t); lastA=t;} requestAnimationFrame(loop); })(0);

function ctx(){ const k={ every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;}, after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f)=>{el.addEventListener(ev,f); kill.push(()=>el.removeEventListener(ev,f));} }; return k; }

function chrome(sl, i){
  let h='';
  if (sl.tag) h += `<div class="kick in"><span class="dot"></span><span>${sl.tag}</span><span class="dim">· ${sl.part||''}</span></div>`;
  if (sl.call) h += `<div class="spine ${sl.kind||''}"><span>${sl.call}</span></div>`;
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="pg">${i+1}</div>`;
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
  if(fx==='pull'){ /* a spine slides up out of the shelf and opens into the next slide */
    const sp=document.createElement('div'); sp.style.cssText='position:absolute;left:900px;top:0;width:120px;height:1080px;background:linear-gradient(90deg,#6e2a25,#b24a41 35%,#8a3530);box-shadow:0 0 60px #000,inset 0 40px 0 #d0a85c55,inset 0 -40px 0 #d0a85c55';
    fxl.appendChild(sp);
    an(sp,[{transform:'translateY(100%)'},{transform:'translateY(0)',offset:.45},{transform:'scaleX(16)',opacity:1,offset:.8},{transform:'scaleX(16)',opacity:0}],{duration:1150});
    an(a,[{opacity:1},{opacity:0}],{duration:500});
    an(b,[{opacity:0},{opacity:0,offset:.7},{opacity:1}],{duration:1150}).onfinish=()=>{sp.remove();done();}; return; }
  if(fx==='flip'){ /* a page turns over, hinged on the left edge */
    b.style.transformOrigin='0 50%'; a.style.transformOrigin='0 50%';
    an(a,[{transform:'perspective(2400px) rotateY(0)',opacity:1},{transform:'perspective(2400px) rotateY(-80deg)',opacity:0}],{duration:520,easing:'ease-in'});
    an(b,[{transform:'perspective(2400px) rotateY(80deg)',opacity:0},{transform:'perspective(2400px) rotateY(80deg)',opacity:0,offset:.45},{transform:'perspective(2400px) rotateY(0)',opacity:1}],{duration:1000,easing:'ease-out'}).onfinish=()=>{b.style.transformOrigin='';done();}; return; }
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
  if(['ArrowRight','PageDown',' '].includes(k)||k==='Enter'&&!e.target.matches('button,summary')){ e.preventDefault(); go(cur+1); }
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

const TJ='Area II, Task J';
/* extra styles for the upgraded slides (lesson-only file) */
(function(){ const st=document.createElement('style'); st.textContent=`
.elr{display:flex;gap:18px;align-items:flex-start;padding:12px 18px;border-radius:10px;background:#121b18;border:1px solid #25332d;border-left:6px solid var(--c,#d0a85c)}
.elr .cd{font:800 24px "JetBrains Mono",monospace;color:var(--c,#d0a85c);flex:0 0 150px;padding-top:2px}
.elr .tx{font-size:27px;line-height:1.3;color:#fff;font-weight:600}
.elr .tx small{display:block;font-size:21px;color:#a9b4ad;font-weight:500;margin-top:4px}
.qt{font-family:"JetBrains Mono",monospace;font-size:22px;line-height:1.5;color:#2e2a22;border-left:6px solid #7a2d27;padding:2px 0 2px 16px;margin:0}
.ix .qt+.qt{margin-top:12px}
.lst{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.lst li{display:flex;gap:14px;align-items:baseline;font-size:24px;line-height:1.3;color:#e6e0d1;padding:9px 14px;border-radius:8px;background:#121b18;border-left:5px solid var(--c,#3b4b44)}
.lst li .k{font:700 21px "JetBrains Mono",monospace;color:var(--c,#d0a85c);flex:0 0 auto;min-width:64px}
.lst.sm li{font-size:22px;padding:7px 12px}
.ixs p,.ixs li{font-size:22px;line-height:1.45}
.dfn{background:linear-gradient(180deg,#f2e9d6,#e5d8bc);color:#2a241a;border-radius:8px;padding:16px 20px;box-shadow:0 12px 28px #000a}
.dfn b{display:block;font:700 27px "Chakra Petch",sans-serif;color:#7a2d27;margin-bottom:6px}
.dfn p{margin:0;font-size:21px;line-height:1.38;color:#2e2a22}
.dfn .rf{display:block;margin-top:8px;color:#6b5427;font-size:16px;white-space:normal}
`; document.head.appendChild(st); })();
const elr=(code,text,sub,c,cls='')=>`<div class="elr ${cls}" style="--c:${c}"><span class="cd">${code}</span><span class="tx">${text}${sub?`<small>${sub}</small>`:''}</span></div>`;
const dfn=(t,p,r,cls='')=>`<div class="dfn ${cls}"><b>${t}</b><p>${p}</p><span class="rf">${r}</span></div>`;

/* ===== 1 TITLE ===== */
S.push({title:'14 CFR and Publications', part:'Title', tag:TJ, from:'title', call:'J', src:'FAA-S-ACS-25 (November 2023), Area II, Task J, pp. 16–17', html:()=>{
  const B=[['14 CFR 1',COL.reg,'P1'],['14 CFR 61',COL.reg,'P61'],['14 CFR 91',COL.reg,'P91'],['49 CFR 830',COL.reg,'830'],['ADVISORY CIRC.',COL.gd,'AC'],['InFO',COL.inf,'InFO'],['SAFO',COL.inf,'SAFO'],['ACS / PTS',COL.std,'ACS'],['POH / AFM',COL.ap,'POH'],['AIM',COL.gd,'AIM'],['CHART SUPP.',COL.tl,'CS']];
  let x=40, s='';
  B.forEach((b,i)=>{ const w=[70,86,86,80,78,62,62,76,84,70,66][i], h=[520,560,600,540,500,430,430,520,560,590,470][i];
    s+=`<g class="bk" data-i="${i}" style="transition:transform .6s cubic-bezier(.2,.7,.2,1)">${book({x,y:680-h,w,h,c:b[1],t:b[0],sub:b[2]})}</g>`; x+=w+10; });
  return `<div class="row" style="align-items:center">
  <div class="col" style="flex:0 0 860px;gap:28px">
    <h1 class="t in d1" style="font-size:112px;margin:0">14 CFR and Publications</h1>
    <p class="lead in d2">Where the rules live, which ones bind, and how to teach a pilot to find the <b class="y">current</b> answer instead of remembering an old one.</p>
    <div class="chips in d3"><span class="chip">FAA-S-ACS-25</span><span class="chip">AI.II.J</span><span class="chip">Ground lesson · knowledge</span><span class="chip">Piper Pilot 100i · PA-28-181</span></div>
  </div>
  <div class="fig in d2" style="height:820px">${svg('0 0 1000 760',`<defs><radialGradient id="lampj" cx=".3" cy="0" r=".9"><stop offset="0" stop-color="#e8c47a" stop-opacity=".35"/><stop offset="1" stop-color="#e8c47a" stop-opacity="0"/></radialGradient></defs><rect width="1000" height="760" fill="url(#lampj)"/>${s}${shelfBoard(30,680,x-40)}<g id="tj-lbl" opacity="0">${txt(500,60,'',{s:30,ff:'Chakra Petch,sans-serif',c:'#e8c47a'})}</g>`)}</div>
  </div>`;
}, init(el,k){
  const bs=[...el.querySelectorAll('.bk')], lbl=el.querySelector('#tj-lbl'), t=lbl.querySelector('text');
  const say=['Part 1: definitions and abbreviations','Part 61: pilots and instructors','Part 91: operating and flight rules','NTSB notification and reports','Advisory Circulars: guidance','InFO: Information for Operators','SAFO: Safety Alert for Operators','the practical test standard','the airplane’s approved manual','basic flight information, ATC procedures','Chart Supplement: every 56 days'];
  let i=0; k.every(1700,()=>{ bs.forEach(b=>b.style.transform=''); const b=bs[i%bs.length]; b.style.transform='translateY(-60px)'; t.textContent=say[i%bs.length]; lbl.setAttribute('opacity','1'); i++; });
}});

/* ===== 2 LESSON PLAN ===== */
S.push({title:'Lesson plan: find the current answer, then teach it', part:'Lesson plan', tag:TJ, from:'lp1', call:'LP', kind:'br', fx:'flip', src:'FAA-S-ACS-25 Area II Task J objective, p. 16; FAA-H-8083-9B pp. 7-7–7-9 (a lesson plan has objectives, content, completion standards)', html:()=>`
  <h2 class="t sm in">Lesson plan: find the current answer, then teach it</h2>
  <div class="row" style="gap:30px">
    <div class="col" style="flex:0 0 760px;gap:16px">
      <div class="ix ixs in d1"><h3>Objective (ACS)</h3><p class="qt">To determine the applicant understands the Code of Federal Regulations and other relevant publications, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.</p></div>
      <div class="card in d2"><h3>Content</h3><p>K1 14 CFR parts 1, 61, 91 · K2 49 CFR part 830 · K3 ACs, InFOs, SAFOs · K4 ACS/PTS · K5 POH/AFM · K6 AIM · R1 expired publications · S1 teach one element.</p></div>
    </div>
    <div class="col grow" style="gap:16px">
      <div class="card in d2" style="--c:#5b86d6"><h3>Equipment</h3><p>14 CFR parts 1, 61 and 91 · 49 CFR part 830 · AIM · FAA-S-ACS-25 · AC 61-65K · PHAK ch. 1 and 9 · the airplane’s POH (VB-2960) · a current sectional and Chart Supplement.</p></div>
      <div class="card in d3" style="--c:#4fb38a"><h3>Instructor · student</h3><p>The instructor models each look-up aloud. The student finds the text, reads it, applies it and teaches it back.</p></div>
      <div class="card in d4" style="--c:#a77ac0"><h3>Completion standards</h3><p>Explains each publication in K1–K6 and whether it binds · tells whether a copy is current · teaches one K element.</p></div>
    </div>
  </div>`});

/* ===== 3 TASK J ELEMENTS (exact ACS wording) ===== */
S.push({title:'Task J: six publications, one risk, one teach-back', part:'Lesson plan', tag:TJ, from:'acs', call:'AI.II.J', kind:'gd', src:'FAA-S-ACS-25 Area II note p. 9; Task J pp. 16–17 (element text exact)', html:()=>`
  <h2 class="t sm in">Task J: six publications, one risk, one teach-back</h2>
  <div class="row" style="gap:30px">
   <div class="col" style="flex:0 0 1080px;gap:9px">
    ${elr('AI.II.J.K1','14 CFR parts 1, 61, and 91.','',COL.reg,'in d1')}
    ${elr('AI.II.J.K2','49 CFR part 830.','',COL.reg,'in d1')}
    ${elr('AI.II.J.K3','Advisory Circulars, INFOs, and SAFOs.','',COL.gd,'in d2')}
    ${elr('AI.II.J.K4','Airman Certification Standards or Practical Test Standards.','',COL.std,'in d2')}
    ${elr('AI.II.J.K5','Pilot’s Operating Handbooks or flight manuals.','',COL.ap,'in d3')}
    ${elr('AI.II.J.K6','Aeronautical Information Manual (AIM).','',COL.gd,'in d3')}
    ${elr('AI.II.J.R1','Use of expired charts, manuals, or publications without current updates.','',COL.tl,'in d4')}
    ${elr('AI.II.J.S1','Teach at least one of the elements listed in K1 through K6.','',COL.inf,'in d4')}
   </div>
   <div class="col grow" style="gap:16px">
    <div class="ix ixs in d3"><h3>References (ACS)</h3><p>14 CFR parts 1, 61, 91; 49 CFR part 830; AIM; Chart Supplements; FAA-H-8083-2, FAA-H-8083-3, FAA-H-8083-25; POH/AFM</p></div>
    <div class="card in d5" style="--c:#5b86d6"><h3>Area II note</h3><p>“The evaluator must select Tasks C, K, and at least one other Task from this Area of Operation.” Task J can be that other Task.</p></div>
   </div>
  </div>`});

/* ===== 4 RULES BIND; GUIDANCE EXPLAINS ===== */
S.push({title:'Rules bind; guidance explains how to comply', part:'Overview', tag:TJ, from:'hier', call:'61.14 · 91.9', src:'14 CFR 61.14, 91.9(a), 91.103; AIM front matter (Flight Information Publication Policy d; Code of Federal Regulations and Advisory Circulars); AC 61-65K para. 1; AWH FAA-H-8083-28B p. iii', html:()=>`
  <h2 class="t sm in">Rules bind; guidance explains how to comply</h2>
  <div class="in d1">${ce('0 0 1720 600','Diagram: 14 CFR and 49 CFR 830 are regulations. 61.14 incorporates the ACS and PTS by reference for the practical test; 91.9(a) makes the operating limitations in the approved flight manual binding; 91.103 requires the pilot to become familiar with all available information. Advisory Circulars, the AIM and FAA handbooks are not binding in their own right',`
    <path d="M40 34H110" stroke="#ff6a5c" stroke-width="3"/><text class="note" x="122" y="40">binding link</text>
    <path d="M40 74H110" stroke="#9fd3ff" stroke-width="3" stroke-dasharray="8 7"/><text class="note" x="122" y="80">guidance, not binding</text>
    ${nd(860,62,560,104,'14 CFR · 49 CFR 830','regulations','rd')}
    ${ar('M600 104L330 206','rd')}${lb(450,150,260,'61.14 incorporates','rd')}
    ${ar('M860 116V206','rd')}${lb(860,160,110,'91.9(a)','rd')}
    ${ar('M1142 80C1400 80 1470 120 1470 206','rd')}${lb(1400,112,150,'91.103','rd')}
    ${nd(250,262,400,104,'ACS / PTS','the practical test standard','rd')}
    ${nd(860,262,400,104,'POH limitations','operating limitations','rd')}
    ${nd(1470,262,400,104,'Charts · Chart Supplement','“all available information”','thrust')}
    <rect x="60" y="372" width="1600" height="220" rx="18" fill="none" stroke="#9fd3ff" stroke-width="2" stroke-dasharray="10 8"/>
    <text class="note" x="86" y="402">NOT BINDING IN ITS OWN RIGHT</text>
    ${ar('M1100 370V120','path dash')}${lb(1100,342,250,'explains how to comply','path')}
    ${nd(360,500,400,110,'Advisory Circulars','not binding unless incorporated by reference','path')}
    ${nd(860,500,400,110,'AIM','“while not regulatory”','path')}
    ${nd(1360,500,400,110,'FAA handbooks','AWH: conformity “voluntary only”','path')}`,'width:1480px;margin:0 auto')}</div>
  <div class="card in d2" style="--c:#d0a85c;margin-top:10px;padding:14px 22px"><p style="font-size:24px"><b class="y">Example:</b> 14 CFR 91.129(c) requires two-way radio communications in Class D airspace (it binds); AIM 3-2-5 explains Class D airspace (it guides).</p></div>`});

/* ===== DIVIDER 1 ===== */
const divider=(n,t,sub,col,from,src)=>({title:t, part:'Shelf '+n, tag:TJ, from, fx:'pull', call:'SHELF '+n, src, html:()=>`
  <div class="row" style="align-items:center">
    <div class="col" style="flex:0 0 1100px;gap:24px">
      <div class="mono in" style="font-size:28px;color:${col};letter-spacing:.2em">SHELF ${n}</div>
      <h2 class="t in d1" style="font-size:120px;margin:0">${t}</h2>
      <p class="lead in d2">${sub}</p>
    </div>
    <div class="fig in d3" style="height:760px">${svg('0 0 500 760',book({x:150,y:40,w:200,h:680,c:col,t:t.toUpperCase()}))}</div>
  </div>`});
S.push(divider(1,'14 CFR','Part 1 defines the words, Part 61 certifies pilots and instructors, Part 91 governs the flying. (AI.II.J.K1)',COL.reg,'div1','FAA-S-ACS-25 AI.II.J.K1; PHAK FAA-H-8083-25C pp. 1-7–1-8, 3-1'));

/* ===== 6 HOW 14 CFR IS ORGANIZED ===== */
S.push({title:'14 CFR is filed by title, chapter, subchapter, part and section', part:'14 CFR', tag:TJ, from:'org', call:'CFR', src:'PHAK FAA-H-8083-25C pp. 1-7–1-8 and Figure 1-12 (Overview of 14 CFR); 14 CFR 61.87(n), 91.117(b)', html:()=>`
  <h2 class="t sm in">14 CFR is filed by title, chapter, subchapter, part and section</h2>
  <div class="row" style="gap:36px">
   <div class="col" style="flex:0 0 640px;gap:14px">
    <div class="ix ixs in d1"><h3>PHAK p. 1-7</h3><p>The CFR is “the codification of the general and permanent rules published by the executive departments and agencies.” It is divided into 50 Titles. FAA regulations are in <b>Title 14, Aeronautics and Space</b>; Chapter I (FAA) is broken into subchapters A through N.</p></div>
    <ul class="lst sm in d2">${[['A','Definitions and Abbreviations','#c8574d'],['D','Airmen','#d0a85c'],['F','Air Traffic and General Rules','#5b86d6'],['H','Schools and Other Certified Agencies','#4fb38a']].map(x=>`<li style="--c:${x[2]}"><span class="k">Subch. ${x[0]}</span>${x[1]}</li>`).join('')}</ul>
    <p class="dim in d3" style="font-size:20px;margin:0">Subchapter names as shown in PHAK Figure 1-12.</p>
   </div>
   <div class="col grow" style="gap:14px">
    <div class="ctl in d2">${['14 CFR 61.87(n)','14 CFR 91.117(b)'].map((c,i)=>`<button class="btn tj-c${i?'':' on'}" data-v="${i}">${c}</button>`).join('')}</div>
    <div class="in d3" id="tj-cite"></div>
   </div>
  </div>`,
 init(el,k){
  const D=[
   ['14 CFR','61','.87','(n)',['Title 14','Aeronautics and Space'],['Part 61','certification of pilots, flight instructors, and ground instructors'],['§ 61.87','Solo requirements for student pilots'],['(n)','solo needs a logbook endorsement for the specific make and model, from an instructor who gave the training within the 90 days preceding the flight']],
   ['14 CFR','91','.117','(b)',['Title 14','Aeronautics and Space'],['Part 91','general flight rules, VFR and IFR'],['§ 91.117','Aircraft speed'],['(b)','at or below 2,500 ft above the surface within 4 NM of the primary airport of Class C or D: no more than 200 knots IAS, unless ATC authorizes or requires otherwise']]];
  const out=el.querySelector('#tj-cite');
  const draw=i=>{ const d=D[i], cols=['#c8574d','#d0a85c','#5b86d6','#4fb38a'];
    let s=''; let x=20; const ws=[300,200,230,200];
    [d[0],d[1],d[2],d[3]].forEach((p,j)=>{ s+=`<g style="animation:rise .5s ${j*.15}s both"><rect x="${x}" y="10" width="${ws[j]}" height="110" rx="12" fill="#101a16" stroke="${cols[j]}" stroke-width="5"/>${txt(x+ws[j]/2,85,p,{s:54,mono:true,c:'#fff'})}</g>`; x+=ws[j]+24; });
    out.innerHTML=svg('0 0 1020 130',s)+`<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px">${d.slice(4).map((z,j)=>`<div class="card" style="--c:${cols[j]};padding:16px 20px;animation:rise .5s ${.2+j*.12}s both"><h3 style="font-size:26px">${z[0]}</h3><p style="font-size:22px">${z[1]}</p></div>`).join('')}</div>`;
  };
  picker(el,'.tj-c',v=>draw(+v),k); draw(0);
}});

/* ===== 7 PART 1 DEFINITIONS (14 CFR 1.1) ===== */
S.push({title:'Part 1 defines the words every other part uses', part:'14 CFR', tag:TJ, from:'part1', call:'1.1', src:'14 CFR 1.1 General definitions (Aircraft, Airplane, Large aircraft, Small aircraft, Night, Pilot in command, Flight time, Operational control, Extended over-water operation); PHAK FAA-H-8083-25C p. 3-1; AIM 10-2-2b (p. 10-2-9)', html:()=>`
  <h2 class="t sm in">Part 1 defines the words every other part uses</h2>
  <p class="lead in d1" style="font-size:26px;margin-bottom:16px">14 CFR part 1 is <b>Definitions and Abbreviations</b>. § 1.1 opens: “As used in this chapter, unless the context requires otherwise:”</p>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">
   ${dfn('Aircraft','“a device that is used or intended to be used for flight in the air.”','14 CFR 1.1','in d1')}
   ${dfn('Airplane','“an engine-driven fixed-wing aircraft heavier than air, that is supported in flight by the dynamic reaction of the air against its wings.”','14 CFR 1.1','in d2')}
   ${dfn('Large · small aircraft','Large: “more than 12,500 pounds, maximum certificated takeoff weight.” Small: “12,500 pounds or less, maximum certificated takeoff weight.”','14 CFR 1.1','in d3')}
   ${dfn('Night','“the time between the end of evening civil twilight and the beginning of morning civil twilight, as published in the Air Almanac, converted to local time.”','14 CFR 1.1 · civil twilight: Sun’s center 6° below the horizon (AIM 10-2-2b)','in d4')}
   ${dfn('Pilot in command','“the person who: (1) Has final authority and responsibility for the operation and safety of the flight; (2) Has been designated as pilot in command before or during the flight; and (3) Holds the appropriate category, class, and type rating, if appropriate, for the conduct of the flight.”','14 CFR 1.1','in d5')}
   ${dfn('Flight time','“Pilot time that commences when an aircraft moves under its own power for the purpose of flight and ends when the aircraft comes to rest after landing.”','14 CFR 1.1, paragraph (1)','in d6')}
   ${dfn('Operational control','“with respect to a flight, means the exercise of authority over initiating, conducting or terminating a flight.”','14 CFR 1.1','in d7')}
   ${dfn('Extended over-water operation','For aircraft other than helicopters: “an operation over water at a horizontal distance of more than 50 nautical miles from the nearest shoreline.”','14 CFR 1.1, paragraph (1)','in d8')}
  </div>`});

/* ===== 7b PART 1: ABBREVIATIONS AND RULES OF CONSTRUCTION (14 CFR 1.2, 1.3) ===== */
S.push({title:'1.3 tells you how to read a rule; 1.2 decodes its abbreviations', part:'14 CFR', tag:TJ, from:'part1b', call:'1.2 · 1.3', src:'14 CFR 1.3 Rules of construction (a)–(b); 14 CFR 1.2 Abbreviations and symbols (selected entries, exact meanings)', html:()=>{
  const A=[['AFM','airplane flight manual'],['AGL','above ground level'],['MSL','mean sea level'],['IAS','indicated airspeed'],['CAS','calibrated airspeed'],['TAS','true airspeed'],['VFR','visual flight rules'],['IFR','instrument flight rules'],['MEL','minimum equipment list'],['MDA','minimum descent altitude'],['MEA','minimum en route IFR altitude'],['VA','design maneuvering speed'],['VFE','maximum flap extended speed'],['VNO','maximum structural cruising speed'],['VNE','never-exceed speed'],['VX','speed for best angle of climb'],['VY','speed for best rate of climb'],['VS0','stalling speed or the minimum steady flight speed in the landing configuration']];
  return `<h2 class="t sm in">1.3 tells you how to read a rule; 1.2 decodes its abbreviations</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 760px;gap:14px">
   <div class="ix ixs in d1"><h3>§ 1.3 Rules of construction</h3>
    <p class="qt">(b)(1) Shall is used in an imperative sense;</p>
    <p class="qt">(b)(2) May is used in a permissive sense… the words “no person may * * *” or “a person may not * * *” mean that no person is required, authorized, or permitted to do the act prescribed; and</p>
    <p class="qt">(b)(3) Includes means “includes but is not limited to”.</p></div>
   <div class="card in d2" style="--c:#c8574d;padding:14px 20px"><h3 style="font-size:25px">1.3(a), unless the context requires otherwise</h3><p style="font-size:22px">The singular includes the plural, the plural includes the singular, and the masculine includes the feminine.</p></div>
  </div>
  <div class="col grow" style="gap:8px"><div class="lbl in d2">§ 1.2 Abbreviations and symbols · a few a student meets first</div>
   <div class="in d3" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px">${A.map(x=>`<div style="display:flex;gap:12px;align-items:baseline;padding:6px 12px;border-radius:7px;background:#121b18;border-left:4px solid #c8574d"><span class="mono" style="font-size:21px;font-weight:700;color:#ef8a80;flex:0 0 62px">${x[0]}</span><span style="font-size:19px;line-height:1.25;color:#e6e0d1">${x[1]}</span></div>`).join('')}</div></div></div>`;
}});

/* ===== 8 CATEGORY CLASS TYPE ===== */
S.push({title:'Category, class and type mean one thing for pilots, another for aircraft', part:'14 CFR', tag:TJ, from:'cct', call:'1.1', src:'14 CFR 1.1 (Category, Class, Type: paragraphs (1) and (2)); PHAK FAA-H-8083-25C pp. 1-15–1-16; POH VB-2960 title page', html:()=>`
  <h2 class="t sm in">Category, class and type: one meaning for pilots, another for aircraft</h2>
  <div class="row" style="gap:30px">
    <div class="fig in d1" style="flex:0 0 620px">${svg('0 0 900 760',`
      <circle cx="450" cy="390" r="350" fill="#c8574d22" stroke="#c8574d" stroke-width="5"/>
      <circle cx="450" cy="430" r="230" fill="#d0a85c22" stroke="#d0a85c" stroke-width="5"/>
      <circle cx="450" cy="480" r="115" fill="#5b86d633" stroke="#5b86d6" stroke-width="5"/>
      ${txt(450,90,'CATEGORY',{s:40,ff:'Chakra Petch,sans-serif',c:'#ef8a80'})}${txt(450,138,'airplane',{s:30,c:'#e6e0d1',w:500})}
      ${txt(450,248,'CLASS',{s:38,ff:'Chakra Petch,sans-serif',c:'#e8c47a'})}${txt(450,290,'single engine · land',{s:28,c:'#e6e0d1',w:500})}
      ${txt(450,470,'TYPE',{s:36,ff:'Chakra Petch,sans-serif',c:'#8fb0ee'})}${txt(450,508,'make + basic model',{s:22,c:'#e6e0d1',w:500})}`)}</div>
    <div class="col grow" style="gap:12px">
      <table class="tbl in d2" style="font-size:22px"><tr><th></th><th>For airmen (certificates, ratings)</th><th>For aircraft certification</th></tr>
       <tr><td class="n" style="color:#ef8a80">Category</td><td>A broad classification of aircraft. Examples: airplane; rotorcraft; glider; lighter-than-air.</td><td>A grouping based upon intended use or operating limitations. Examples: transport, normal, utility, acrobatic, limited, restricted, provisional.</td></tr>
       <tr><td class="n" style="color:#e8c47a">Class</td><td>A classification within a category having similar operating characteristics. Examples: single engine; multiengine; land; water; gyroplane, helicopter, airship, free balloon.</td><td>A broad grouping having similar characteristics of propulsion, flight, or landing. Examples: airplane, rotorcraft, glider, balloon, landplane, seaplane.</td></tr>
       <tr><td class="n" style="color:#8fb0ee">Type</td><td>A specific make and basic model, including modifications that do not change handling or flight characteristics.</td><td>Aircraft which are similar in design.</td></tr></table>
      <div class="card in d3" style="--c:#d0a85c;padding:14px 20px"><h3 style="font-size:25px">In the Pilot 100i</h3><p>For the pilot’s certificate: airplane category, single-engine land class. The POH title page says the airplane is “FAA approved in normal category” (aircraft certification meaning).</p></div>
    </div>
  </div>`});

/* ===== 9 PART 61 MAP (subparts A-K) ===== */
S.push({title:'Part 61 is arranged in subparts by certificate; a CFI works in all of it', part:'14 CFR', tag:TJ, from:'p61', call:'61', src:'14 CFR part 61, subpart headings A–K and section numbers; 61.1(a); PHAK p. 1-8', html:()=>{
  const G=[['A','61.1–61.60','General','logbooks (61.51), flight review (61.56), recent experience (61.57)',1],['B','61.61–61.77','Aircraft Ratings and Pilot Authorizations','',0],['C','61.81–61.95','Student Pilots','solo (61.87), limitations (61.89), solo cross-country (61.93)',1],['D','61.96–61.101','Recreational Pilots','',0],['E','61.102–61.117','Private Pilots','',0],['F','61.121–61.133','Commercial Pilots','',0],['G','61.151–61.169','Airline Transport Pilots','',0],['H','61.181–61.199','Flight Instructors Other than Flight Instructors With a Sport Pilot Rating','records (61.189), recent experience (61.197), reinstatement (61.199)',1],['I','61.211–61.217','Ground Instructors','',0],['J','61.301–61.331','Sport Pilots','',0],['K','61.401–61.429','Flight Instructors With a Sport Pilot Rating','',0]];
  return `<h2 class="t sm in">Part 61 is arranged in subparts by certificate; a CFI works in all of it</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 1180px;gap:7px">${G.map((g,i)=>`<div class="in d${Math.min(i+1,8)}" style="display:flex;gap:14px;align-items:center;padding:7px 16px;border-radius:8px;background:#121b18;border-left:8px solid ${g[4]?'#a8423b':'#6e2a25'}"><span style="flex:0 0 44px;font:800 26px 'Chakra Petch',sans-serif;color:${g[4]?'#ef8a80':'#d0a85c'}">${g[0]}</span><span class="mono" style="flex:0 0 190px;font-size:20px;color:#a9b4ad">${g[1]}</span><span style="font-size:22px;line-height:1.25"><b style="color:#fff">${g[2]}</b>${g[3]?`<span style="color:#cfc8b8">: ${g[3]}</span>`:''}</span></div>`).join('')}</div>
  <div class="col grow"><div class="ix ixs in d3" style="flex:1"><h3>61.1(a)</h3><p>Part 61 prescribes “the requirements for issuing pilot, flight instructor, and ground instructor certificates and ratings; the conditions under which those certificates and ratings are necessary; and the privileges and limitations of those certificates and ratings.”</p><p style="margin-top:10px">Subparts B through J each open with an applicability section: “This subpart prescribes…”.</p></div></div></div>`;
}});

/* ===== 10 PART 61 SECTIONS ===== */
S.push({title:'Twelve Part 61 sections answer most instructor questions', part:'14 CFR', tag:TJ, from:'p61s', call:'61.xx', src:'14 CFR 61.1(b), 61.14, 61.19(d), 61.31, 61.39, 61.51, 61.56, 61.87, 61.89, 61.189, 61.197, 61.199 (section titles and text)', html:()=>`
  <h2 class="t sm in">Twelve Part 61 sections answer most instructor questions</h2>
  <div class="row" style="gap:30px">
  <table class="tbl in d1" style="font-size:23px"><tr><th>Section</th><th>Go there for</th></tr>
   <tr><td class="n">61.1(b)</td><td>Definitions used in Part 61</td></tr>
   <tr><td class="n">61.14</td><td>Incorporation by reference (ACS and PTS)</td></tr>
   <tr><td class="n">61.19(d)</td><td>Instructor certificate: issued on or after Dec 1, 2024, no expiration; issued before, expires 24 calendar months from the month of issue, renewal or reinstatement</td></tr>
   <tr><td class="n">61.31</td><td>Type rating requirements, additional training, authorizations</td></tr>
   <tr><td class="n">61.39</td><td>Prerequisites for practical tests</td></tr>
   <tr><td class="n">61.51</td><td>Pilot logbooks</td></tr></table>
  <table class="tbl in d2" style="font-size:23px"><tr><th>Section</th><th>Go there for</th></tr>
   <tr><td class="n">61.56</td><td>Flight review</td></tr>
   <tr><td class="n">61.87</td><td>Solo requirements for student pilots</td></tr>
   <tr><td class="n">61.89</td><td>Student pilot general limitations: (a)(1) no passenger</td></tr>
   <tr><td class="n">61.189</td><td>Flight instructor records, kept at least 3 years</td></tr>
   <tr><td class="n">61.197</td><td>Recent experience, within the preceding 24 calendar months</td></tr>
   <tr><td class="n">61.199</td><td>Reinstatement of flight instructor privileges</td></tr></table>
  </div>`});

/* ===== 11 PART 91 MAP (subparts A-N) ===== */
S.push({title:'Part 91 has fourteen subparts; most training rules sit in A and B', part:'14 CFR', tag:TJ, from:'p91', call:'91.1', src:'14 CFR part 91, subpart headings A–N, subpart B subject groups and section numbers; 91.1(a), 91.101; PHAK p. 1-8', html:()=>{
  const SP=[['A','91.1–91.25','General','91.3 PIC responsibility and authority, 91.9 flight manual, markings, placards',1],['B','91.101–91.193','Flight Rules','General 91.101–91.147 · Visual Flight Rules 91.151–91.161 · Instrument Flight Rules 91.167–91.193',1],['C','91.203–91.227','Equipment, Instrument, and Certificate Requirements','91.203, 91.205, 91.207, 91.213, 91.215',0],['D','91.303–91.331','Special Flight Operations','91.303 aerobatic flight, 91.307 parachutes and parachuting',0],['E','91.401–91.421','Maintenance, Preventive Maintenance, and Alterations','91.403, 91.407, 91.409, 91.411, 91.413, 91.417',0],['F','91.501–91.535','Large and Turbine-Powered Multiengine Airplanes and Fractional Ownership Program Aircraft','',0],['G','91.601–91.613','Additional Equipment and Operating Requirements for Large and Transport Category Aircraft','',0],['H','91.701–91.715','Foreign Aircraft Operations and Operations of U.S.-Registered Civil Aircraft Outside of the United States; and Rules Governing Persons on Board Such Aircraft','',0],['I','91.801–91.883','Operating Noise Limits','',0],['J','91.903–91.905','Waivers','',0],['K','91.1001–91.1443','Fractional Ownership Operations','',0],['L','91.1501–91.1507','Continued Airworthiness and Safety Improvements','',0],['M','91.1603–91.1619','Special Federal Aviation Regulations','',0],['N','91.1701–91.1721','Mitsubishi MU-2B Series Special Training, Experience, and Operating Requirements','',0]];
  return `<h2 class="t sm in">Part 91 has fourteen subparts; most training rules sit in A and B</h2>
  <div class="row" style="gap:28px"><div class="col" style="flex:0 0 520px;gap:14px">
   <div class="ix ixs in d1"><h3>91.1(a) applicability</h3><p class="qt">this part prescribes rules governing the operation of aircraft within the United States, including the waters within 3 nautical miles of the U.S. coast.</p></div>
   <div class="card in d2" style="--c:#c8574d"><h3>91.101, subpart B applicability</h3><p>Flight rules “within the United States and within 12 nautical miles from the coast of the United States.”</p></div>
   <div class="card in d3" style="--c:#4fb38a"><h3>PHAK p. 1-8</h3><p>Part 91 covers general flight rules, visual flight rules (VFR), and instrument flight rules (IFR).</p></div>
  </div><div class="col grow" style="gap:4px">${SP.map((x,i)=>`<div class="in d${Math.min(i+1,8)}" style="display:flex;gap:12px;align-items:center;background:${x[4]?'#2a1614':'#121b18'};border:1px solid ${x[4]?'#c8574d':'#25332d'};border-radius:7px;padding:${x[4]?'6px':'3px'} 14px"><span style="flex:0 0 32px;font:800 ${x[4]?26:22}px 'Chakra Petch',sans-serif;color:${x[4]?'#ef8a80':'#d0a85c'}">${x[0]}</span><span class="mono" style="flex:0 0 172px;font-size:17px;color:#a9b4ad">${x[1]}</span><span style="font-size:${x[4]?22:18}px;line-height:1.22;${x[4]?'color:#fff':'color:#cfc8b8'}"><b>${x[2]}</b>${x[3]?`<small style="display:block;font-size:${x[4]?19:16}px;color:#c9c2b2;font-weight:500">${x[3]}</small>`:''}</span></div>`).join('')}</div></div>`;
}});

/* ===== 12 FOUR PART 91 RULES ===== */
S.push({title:'Four Part 91 rules every student should be able to read aloud', part:'14 CFR', tag:TJ, from:'p91k', call:'91', src:'14 CFR 91.9(a)–(b), 91.103, 91.117(a)–(d), 91.119(a)–(c)', html:()=>{
  const R=[['91.9','Civil aircraft flight manual, marking, and placard requirements','(a) No person may operate a civil aircraft without complying with the operating limitations in the approved flight manual, markings, and placards. (b) A current, approved flight manual must be available in the aircraft (where 21.5 requires one).'],['91.103','Preflight action','Each pilot in command shall, before beginning a flight, become familiar with all available information concerning that flight: for IFR or away from an airport, weather, fuel, alternatives and known ATC delays; for any flight, runway lengths and takeoff and landing distance data.'],['91.117','Aircraft speed','Below 10,000 ft MSL: 250 knots IAS. At or below 2,500 ft above the surface within 4 NM of the primary airport of Class C or D: 200 knots. Beneath Class B or in a VFR corridor through it: 200 knots. (d): a higher minimum safe airspeed may be used.'],['91.119','Minimum safe altitudes: General','Anywhere: an altitude allowing an emergency landing without undue hazard if a power unit fails. Congested areas: 1,000 ft above the highest obstacle within 2,000 ft. Elsewhere: 500 ft above the surface; over open water or sparsely populated areas, not closer than 500 ft to any person, vessel, vehicle, or structure.']];
  return `<h2 class="t sm in">Four Part 91 rules every student should be able to read aloud</h2>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">${R.map((r,i)=>`<div class="ix ixs in d${i+1}" style="padding:18px 24px;background-image:none;background:linear-gradient(180deg,#f2e9d6,#e5d8bc)"><h3 style="margin-bottom:8px"><span class="mono">${r[0]}</span> · ${r[1]}</h3><p style="font-size:22px;line-height:1.42">${r[2]}</p></div>`).join('')}</div>`;
}});

/* ===== 13 91.155 FINDER ===== */
S.push({title:'91.155: the minimums change with airspace class, altitude and time of day', part:'14 CFR', tag:TJ, from:'vfr', call:'91.155', src:'14 CFR 91.155(a)–(d); AIM 3-1-4, TBL 3-1-1 Basic VFR Weather Minimums', html:()=>{
  const A=['Class B','Class C','Class D','E below 10,000 MSL','E at or above 10,000 MSL','G ≤ 1,200 AGL · day','G ≤ 1,200 AGL · night','G above 1,200 AGL, below 10,000 MSL · day','G above 1,200 AGL, below 10,000 MSL · night','G above 1,200 AGL, at or above 10,000 MSL'];
  return `<h2 class="t sm in">91.155: minimums change with class, altitude and time of day</h2>
  <div class="row"><div class="col" style="flex:0 0 560px;gap:8px">${A.map((a,i)=>`<button class="btn sm tj-v${i===0?' on':''}" data-v="${i}" style="text-align:left">${a}</button>`).join('')}</div>
  <div class="col grow"><div class="fig" id="tj-vfr"></div><div class="verdict" id="tj-vfrv"></div></div></div>`;
}, init(el,k){
  const V=[['3','clear','clear','clear'],['3','500','1,000','2,000'],['3','500','1,000','2,000'],['3','500','1,000','2,000'],['5','1,000','1,000','1 SM'],['1','clear','clear','clear'],['3','500','1,000','2,000'],['1','500','1,000','2,000'],['3','500','1,000','2,000'],['5','1,000','1,000','1 SM']];
  const SA='Also 91.155(c),(d): within a surface area, no VFR beneath a ceiling below 1,000 ft, and to take off, land or enter the pattern, ground visibility at least 3 SM (flight visibility if not reported), except as provided in 91.157 (special VFR).';
  const NOTE=['Class B: clear of clouds. '+SA,SA,SA,SA,'','Airplanes, Class G, at or below 1,200 ft above the surface, by day.','Exception 91.155(b)(2): at night, an airplane in an airport traffic pattern within ½ mile of the runway may operate clear of clouds when visibility is less than 3 SM but not less than 1 SM.','','','Same as Class E at or above 10,000 MSL.'];
  const fig=el.querySelector('#tj-vfr'), vd=el.querySelector('#tj-vfrv');
  const draw=i=>{ const v=V[i], clear=v[1]==='clear';
    let s=`<rect x="560" y="210" width="420" height="160" rx="80" fill="#cfd6d8" opacity=".92"/><circle cx="640" cy="210" r="70" fill="#cfd6d8" opacity=".92"/><circle cx="760" cy="190" r="90" fill="#cfd6d8" opacity=".92"/><circle cx="890" cy="220" r="64" fill="#cfd6d8" opacity=".92"/>`;
    s+=`<g transform="translate(${clear?470:250} 290)"><path d="M-40 0H40M-6 -34V34M-18 -30H6M24 -12V12" stroke="#d0a85c" stroke-width="8" stroke-linecap="round"/></g>`;
    if(!clear){
      s+=`<path d="M770 120V30" stroke="#5b86d6" stroke-width="4"/>${txt(800,70,v[2]+' ft above',{a:'start',s:30,c:'#8fb0ee'})}`;
      s+=`<path d="M770 380V470" stroke="#c8574d" stroke-width="4"/>${txt(800,440,v[1]+' ft below',{a:'start',s:30,c:'#ef8a80'})}`;
      s+=`<path d="M300 290H540" stroke="#4fb38a" stroke-width="4" stroke-dasharray="10 8"/>${txt(420,270,v[3]+(v[3].includes('SM')?'':' ft')+' horizontal',{s:28,c:'#7fd1ac'})}`;
    } else s+=txt(470,380,'clear of clouds',{s:30,c:'#7fd1ac'});
    s+=`<path d="M40 540H${40+Math.min(+v[0],5)*170}" stroke="#d0a85c" stroke-width="10" stroke-linecap="round"/>${txt(60,520,'Flight visibility '+v[0]+' SM',{a:'start',s:30,c:'#e8c47a'})}`;
    fig.innerHTML=svg('0 0 1000 580',s);
    vd.className='verdict'; vd.innerHTML=`${v[0]} SM · ${clear?'clear of clouds':v[1]+' below, '+v[2]+' above, '+v[3]+(v[3].includes('SM')?'':' ft')+' horizontal'}${NOTE[i]?`<small>${NOTE[i]}</small>`:''}`; };
  picker(el,'.tj-v',v=>draw(+v),k); draw(0);
}});

/* ===== 14 TEACHING K1 ===== */
S.push({title:'Teaching K1: change one fact and the rule changes', part:'14 CFR', tag:TJ, from:'teachk1', call:'91.117', src:'14 CFR 91.117(a)–(d); FAA-H-8083-9B p. 7-9 (objectives, content, completion standards)', html:()=>`
  <h2 class="t sm in">Teaching K1: change one fact and the rule changes</h2>
  <div class="row">
   <div class="col" style="flex:0 0 560px">${pts(['<b>Ask</b> a real question: “How fast may I fly here?”','<b>Find</b> the part: an operating rule, so Part 91.','<b>Read</b> 91.117 aloud, exceptions too.','<b>Change one fact,</b> then read the paragraph that now applies.'],'sm')}</div>
   <div class="col grow">
     <div class="ctl"><span class="lbl">Altitude</span><button class="btn sm tj-s1 on" data-v="0">Below 10,000 MSL</button><button class="btn sm tj-s1" data-v="1">At or above 10,000 MSL</button></div>
     <div class="ctl"><span class="lbl">Where</span><button class="btn sm tj-s2 on" data-v="0">Away from C/D/B</button><button class="btn sm tj-s2" data-v="1">≤ 2,500 ft AGL, 4 NM of C/D primary</button><button class="btn sm tj-s2" data-v="2">Beneath Class B</button></div>
     <div class="ctl"><span class="lbl">Minimum safe airspeed higher?</span><button class="btn sm tj-s3 on" data-v="0">No</button><button class="btn sm tj-s3" data-v="1">Yes</button></div>
     <div class="verdict" id="tj-spd"></div>
   </div></div>`,
 init(el,k){
  const st=[0,0,0]; const out=el.querySelector('#tj-spd');
  const calc=()=>{ let v,why;
    if(st[1]===1){ v='200 knots IAS'; why='91.117(b), unless otherwise authorized or required by ATC. (b) does not apply within Class B.'; }
    else if(st[1]===2){ v='200 knots IAS'; why='91.117(c): airspace underlying Class B, or a VFR corridor through it.'; }
    else if(st[0]===0){ v='250 knots IAS'; why='91.117(a): below 10,000 ft MSL, unless otherwise authorized by the Administrator.'; }
    else { v='No 91.117 limit here'; why='91.117(a) applies below 10,000 ft MSL.'; }
    if(st[2]===1 && v!=='No 91.117 limit here') why+=' 91.117(d): if the minimum safe airspeed is greater, the aircraft may be operated at that minimum speed.';
    out.innerHTML=`${v}<small>${why}</small>`; };
  ['.tj-s1','.tj-s2','.tj-s3'].forEach((c,i)=>picker(el,c,v=>{st[i]=+v;calc();},k)); calc();
}});

/* ===== DIVIDER 2 ===== */
S.push(divider(2,'49 CFR 830','The NTSB rule: what counts as an accident, who notifies and what to say, what to preserve, and what to file afterwards. (AI.II.J.K2)',COL.reg,'div2','FAA-S-ACS-25 AI.II.J.K2; 49 CFR part 830, subparts A–D'));

/* ===== 15b 830.2 ACCIDENT, INJURY, INCIDENT ===== */
S.push({title:'830.2: an accident needs death, serious injury, or substantial damage', part:'49 CFR 830', tag:TJ, from:'d830', call:'830.2', src:'49 CFR 830.2 (definitions: aircraft accident, fatal injury, serious injury, incident, operator)', html:()=>{
  const SI=['Requires hospitalization for more than 48 hours, commencing within 7 days from the date of the injury was received;','results in a fracture of any bone (except simple fractures of fingers, toes, or nose);','causes severe hemorrhages, nerve, muscle, or tendon damage;','involves any internal organ; or','involves second- or third-degree burns, or any burns affecting more than 5 percent of the body surface.'];
  return `<h2 class="t sm in">830.2: an accident needs death, serious injury, or substantial damage</h2>
  <div class="row" style="gap:28px"><div class="col" style="flex:0 0 860px;gap:12px">
   <div class="ix ixs in d1"><h3>Aircraft accident</h3><p class="qt">an occurrence associated with the operation of an aircraft which takes place between the time any person boards the aircraft with the intention of flight and all such persons have disembarked, and in which any person suffers death or serious injury, or in which the aircraft receives substantial damage.</p></div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
    ${dfn('Incident','“an occurrence other than an accident, associated with the operation of an aircraft, which affects or could affect the safety of operations.”','49 CFR 830.2','in d2')}
    ${dfn('Operator','“any person who causes or authorizes the operation of an aircraft, such as the owner, lessee, or bailee of an aircraft.”','49 CFR 830.2','in d3')}
   </div>
  </div>
  <div class="col grow" style="gap:10px">
   ${dfn('Fatal injury','“any injury which results in death within 30 days of the accident.”','49 CFR 830.2','in d2')}
   <div class="lbl in d3">Serious injury: any injury which…</div>
   <ol class="lst sm in d3">${SI.map((x,i)=>`<li style="--c:#c8574d"><span class="k" style="min-width:40px">(${i+1})</span>${x}</li>`).join('')}</ol>
  </div></div>`;
}});

/* ===== 15c 830.2 SUBSTANTIAL DAMAGE ===== */
S.push({title:'Substantial damage: structure, performance or flight characteristics, needing major repair', part:'49 CFR 830', tag:TJ, from:'sd830', call:'830.2', src:'49 CFR 830.2, definition of substantial damage (exact text)', html:()=>{
  const NOT=['Engine failure or damage limited to an engine if only one engine fails or is damaged','bent fairings or cowling','dented skin','small punctured holes in the skin or fabric','ground damage to rotor or propeller blades','damage to landing gear, wheels, tires, flaps, engine accessories, brakes, or wingtips'];
  return `<h2 class="t sm in">Substantial damage: strength, performance or flight characteristics, needing major repair</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 760px;gap:16px">
   <div class="ix ixs in d1"><h3>Substantial damage means</h3><p class="qt">damage or failure which adversely affects the structural strength, performance, or flight characteristics of the aircraft, and which would normally require major repair or replacement of the affected component.</p></div>
   <div class="card in d3" style="--c:#d0a85c;padding:14px 20px"><h3 style="font-size:25px">Why it matters</h3><p style="font-size:22px">With no death or serious injury, the damage decides whether the event is an aircraft accident under 830.2, and an accident triggers immediate notification under 830.5.</p></div>
  </div>
  <div class="col grow" style="gap:8px"><div class="lbl in d2">…are <b style="color:#ef8a80">not</b> considered “substantial damage” for the purpose of this part</div>
   <ul class="lst in d2">${NOT.map(x=>`<li style="--c:#4fb38a"><span class="k" style="min-width:28px">✕</span>${x}</li>`).join('')}</ul></div></div>`;
}});

/* ===== 16 WHEN TO NOTIFY (830.5, current list) ===== */
S.push({title:'The operator notifies the NTSB immediately after an accident or a listed serious incident', part:'49 CFR 830', tag:TJ, from:'n830', call:'830.5', src:'49 CFR 830.5(a)(1)–(12) and (b), Immediate notification (long items shortened with “…”; EFIS, EICAS, ECAM as abbreviated in the rule); AIM 7-7-2a (pp. 7-7-1–7-7-2)', html:()=>{
  const L=[['(a)(1)','Flight control system malfunction or failure',1],['(a)(2)','Inability of any required flight crewmember to perform normal flight duties as a result of injury or illness',1],['(a)(3)','Failure of any internal turbine engine component that results in the escape of debris other than out the exhaust path',0],['(a)(4)','In-flight fire',1],['(a)(5)','Aircraft collision in flight',1],['(a)(6)','Damage to property, other than the aircraft, estimated to exceed $25,000 for repair (including materials and labor) or fair market value in the event of total loss, whichever is less',1],['(a)(7)','For large multiengine aircraft (more than 12,500 pounds maximum certificated takeoff weight): (i) In-flight failure of electrical systems… (ii) In-flight failure of hydraulic systems… (iii) Sustained loss of the power or thrust produced by two or more engines; and (iv) An evacuation of an aircraft in which an emergency egress system is utilized.',0],['(a)(8)','Release of all or a portion of a propeller blade from an aircraft, excluding release caused solely by ground contact',1],['(a)(9)','A complete loss of information, excluding flickering, from more than 50 percent of an aircraft’s cockpit displays known as: EFIS displays; EICAS displays; ECAM displays; or other displays of this type…',1],['(a)(10)','Airborne Collision and Avoidance System (ACAS) resolution advisories issued when an aircraft is being operated on an instrument flight rules flight plan and compliance with the advisory is necessary to avert a substantial risk of collision…',1],['(a)(11)','Damage to helicopter tail or main rotor blades, including ground damage, that requires major repair or replacement of the blade(s)',0],['(a)(12)','Any event in which an operator, when operating an airplane as an air carrier at a public-use airport on land: (i) Lands or departs on a taxiway, incorrect runway, or other area not designed as a runway; or (ii) Experiences a runway incursion that requires… immediate corrective action to avoid a collision.',0],['(b)','An aircraft is overdue and is believed to have been involved in an accident',1]];
  return `<h2 class="t sm in">The operator notifies the NTSB immediately after an accident or a listed serious incident</h2>
  <div class="row" style="gap:26px"><div class="col" style="flex:0 0 1170px;gap:4px">${L.map((l,i)=>`<div class="in d${Math.min(i+1,8)}" style="display:flex;gap:12px;align-items:center;padding:4px 12px;border-radius:7px;background:#121b18;border-left:6px solid ${l[2]?'#d0a85c':'#3b4b44'};${l[2]?'':'opacity:.6'}"><span class="mono y" style="font-size:18px;width:84px;flex:none;white-space:nowrap">${l[0]}</span><span style="font-size:18px;line-height:1.2">${l[1]}</span></div>`).join('')}</div>
  <div class="col grow" style="gap:12px"><div class="ix ixs in d2"><h3>830.5</h3><p class="qt" style="font-size:20px">The operator… shall immediately, and by the most expeditious means available, notify the nearest National Transportation Safety Board (NTSB) office, when: (a) An aircraft accident or any of the following listed serious incidents occur… (b) An aircraft is overdue and is believed to have been involved in an accident.</p></div>
  <div class="card in d4" style="--c:#d0a85c;padding:12px 16px"><h3 style="font-size:23px">Grey rows</h3><p style="font-size:20px">The rule’s own text limits these to turbine engines, large multiengine aircraft, helicopters, or air-carrier operations.</p></div></div></div>`;
}});

/* ===== 17 WHAT TO SAY (830.5 footnote, 830.6) ===== */
S.push({title:'Notification: how to call, and the nine items to give', part:'49 CFR 830', tag:TJ, from:'say830', call:'830.6', src:'49 CFR 830.5 footnote 1; 49 CFR 830.6(a)–(i), Information to be given in notification; AIM 7-7-2b (p. 7-7-2)', html:()=>{
  const I=['Type, nationality, and registration marks of the aircraft','Name of owner, and operator of the aircraft','Name of the pilot-in-command','Date and time of the accident','Last point of departure and point of intended landing of the aircraft','Position of the aircraft with reference to some easily defined geographical point','Number of persons aboard, number killed, and number seriously injured','Nature of the accident, the weather and the extent of damage to the aircraft, so far as is known','A description of any explosives, radioactive materials, or other dangerous articles carried'];
  return `<h2 class="t sm in">Notification: how to call, and the nine items to give</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 600px;gap:14px">
   <div class="ix ixs in d1"><h3>830.5, footnote 1</h3><p>“To report an accident or incident, you may call the NTSB Response Operations Center, at <b>844-373-9922</b> or <b>202-314-6290</b>.” Regional office contacts: ntsb.gov.</p></div>
   <div class="card in d2" style="--c:#5b86d6;padding:14px 20px"><h3 style="font-size:25px">AIM 7-7-2b</h3><p style="font-size:22px">The NTSB has advised that direct telephone notification, telegraphic notification, or notification to the FAA (who would in turn notify the NTSB) are acceptable examples of the most expeditious method.</p></div>
  </div>
  <div class="col grow"><div class="lbl in d2" style="margin-bottom:8px">830.6 · the notification shall contain, if available:</div><ol class="lst sm in d2">${I.map((x,i)=>`<li style="--c:#d0a85c"><span class="k">(${'abcdefghi'[i]})</span>${x}</li>`).join('')}</ol></div></div>`;
}});

/* ===== 17b PRESERVE (830.10) ===== */
S.push({title:'Preserve the wreckage and the records until the NTSB takes custody', part:'49 CFR 830', tag:TJ, from:'w830', call:'830.10', src:'49 CFR 830.10(a)–(d), Preservation of aircraft wreckage, mail, cargo, and records', html:()=>`
  <h2 class="t sm in">Preserve the wreckage and the records until the NTSB takes custody</h2>
  <div class="row" style="gap:28px"><div class="col" style="flex:0 0 820px;gap:14px">
   <div class="ix ixs in d1"><h3>830.10(a) · the operator is responsible</h3><p class="qt">for preserving to the extent possible any aircraft wreckage, cargo, and mail aboard the aircraft, and all records, including all recording mediums of flight, maintenance, and voice recorders, pertaining to the operation and maintenance of the aircraft and to the airmen until the Board takes custody thereof or a release is granted…</p></div>
   <div class="card in d3" style="--c:#5b86d6;padding:14px 20px"><h3 style="font-size:25px">830.10(d) · records</h3><p style="font-size:22px">The operator “shall retain all records, reports, internal documents, and memoranda dealing with the accident or incident, until authorized by the Board to the contrary.”</p></div>
  </div>
  <div class="col grow" style="gap:12px">
   <div class="lbl in d2">830.10(b) · before the Board takes custody, wreckage, mail, or cargo may not be disturbed or moved except to the extent necessary:</div>
   <ol class="lst in d2">${['To remove persons injured or trapped;','To protect the wreckage from further damage; or','To protect the public from injury.'].map((x,i)=>`<li style="--c:#c8574d"><span class="k" style="min-width:40px">(${i+1})</span>${x}</li>`).join('')}</ol>
   <div class="card in d4" style="--c:#d0a85c;padding:14px 20px"><h3 style="font-size:25px">830.10(c) · if it must be moved</h3><p style="font-size:22px">“sketches, descriptive notes, and photographs shall be made, if possible, of the original positions and condition of the wreckage and any significant impact marks.”</p></div>
  </div></div>`});

/* ===== 18 AFTER THE EVENT (830.15) ===== */
S.push({title:'After the call: the written report is due within 10 days of an accident', part:'49 CFR 830', tag:TJ, from:'tl830', call:'830.15', src:'49 CFR 830.15(a)–(c), Reports and statements to be filed; AIM 7-7-2d–e (p. 7-7-2)', html:()=>`
  <h2 class="t sm in">After the call: the written report is due within 10 days of an accident</h2>
  <div class="fig in d1" style="flex:0 0 250px">${svg('0 0 1700 250',`
   <path d="M100 120H1600" stroke="#3b4b44" stroke-width="8"/><path class="gr0" d="M100 120H1600" stroke="#d0a85c" stroke-width="8"/>
   ${[[180,'Event','day 0'],[600,'Notify NTSB','immediately (830.5)'],[1060,'Overdue, still missing','after 7 days: report'],[1480,'Accident report','within 10 days']].map((p,i)=>`<g style="animation:rise .5s ${.3+i*.25}s both"><circle cx="${p[0]}" cy="120" r="30" fill="${['#c8574d','#d0a85c','#5b86d6','#4fb38a'][i]}"/>${txt(p[0],60,p[1],{s:32,ff:'Chakra Petch,sans-serif'})}${txt(p[0],200,p[2],{s:26,c:'#a9b4ad',w:500})}</g>`).join('')}`)}</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
   ${card('Reports (a)','The operator files a report on Board Form 6120.1/2 within 10 days after an accident, or after 7 days if an overdue aircraft is still missing. A report on an incident that required immediate notification is filed only as requested by an authorized representative of the Board.','#4fb38a','in d2')}
   ${card('Crewmember statement (b)','Each crewmember, if physically able at the time the report is submitted, attaches a statement of the facts, conditions, and circumstances as they appear to him; if incapacitated, as soon as he is physically able.','#5b86d6','in d3')}
   ${card('Where to file (c)','With the field office of the Board nearest the accident or incident.','#d0a85c','in d4')}
  </div>`});

/* ===== 19 SEPARATE FROM FAA REPORTS ===== */
S.push({title:'NTSB notification is a separate duty from voluntary FAA safety reports', part:'49 CFR 830', tag:TJ, from:'asrs', call:'7-7', src:'AIM 11-8-4a (p. 11-8-2); AIM 7-7-1 (Aviation Safety Reporting Program), 7-7-3 (Near Midair Collision Reporting); 49 CFR 830.2, 830.5; RMH FAA-H-8083-2A p. 3-1', html:()=>`
  <h2 class="t sm in">NTSB notification is a separate duty from voluntary FAA safety reports</h2>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px">
   <div class="ix ixs in d1"><h3>49 CFR 830.5</h3><p>Required. “The NTSB reporting requirements listed in 49 CFR 830.5, Immediate Notification, are separate and distinct from the FAA reporting requirements.” (AIM 11-8-4a, in the UAS chapter)</p></div>
   <div class="ix ixs in d2"><h3>ASRS (AIM 7-7-1)</h3><p>Voluntary. Waives certain disciplinary actions for timely written reports: delivered or postmarked within 10 days of the incident. Submitted on NASA ARC Form 277.</p></div>
   <div class="ix ixs in d3"><h3>NMAC (AIM 7-7-3)</h3><p>A near midair collision: proximity of less than 500 feet to another aircraft, or a reported collision hazard. Say “I wish to report a near midair collision.”</p></div>
  </div>
  <div class="card in d4" style="--c:#c8574d;margin-top:22px"><h3>Where “accident” is defined</h3><p>49 CFR 830.2 defines aircraft accident (death, serious injury, or substantial damage). The Risk Management Handbook (p. 3-1) defines a hazard as a condition that could foreseeably cause or contribute to an aircraft accident “as defined in 49 CFR part 830, section 830.2.”</p></div>`});

/* ===== DIVIDER 3 ===== */
S.push(divider(3,'Publications','Advisory Circulars, InFOs and SAFOs, the ACS, the airplane’s own book, the AIM and the charts. (AI.II.J.K3–K6)',COL.gd,'div3','FAA-S-ACS-25 AI.II.J.K3–K6'));

/* ===== 21 ADVISORY CIRCULARS ===== */
S.push({title:'An Advisory Circular is guidance: one acceptable means, not a rule', part:'Publications', tag:TJ, from:'ac', call:'AC', kind:'gd', src:'PHAK FAA-H-8083-25C pp. 1-10–1-11; AIM front matter (Code of Federal Regulations and Advisory Circulars); AC 61-65K para. 1; AC 91-67A cover page', html:()=>`
  <h2 class="t sm in">An Advisory Circular is guidance: one acceptable means, not a rule</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 820px;gap:14px">
   <div class="ix ixs in d1"><h3>What ACs say about themselves</h3>
    <p class="qt">Unless incorporated into a regulation by reference, the contents of an advisory circular are not binding on the public. (AIM)</p>
    <p class="qt">This AC describes an acceptable means, but not the only means… (AC 91-67A)</p>
    <p class="qt">This is a guidance document. Its content is not legally binding in its own right… Conformity with the guidance document is voluntary only. (AC 61-65K)</p></div>
  </div><div class="col grow">
   <div class="lbl in d2">Some reasons an AC may be needed (PHAK pp. 1-10–1-11)</div>
   ${pts(['An acceptable, clearly understood method for complying with a regulation','Standardize or harmonize how a regulation is implemented','Resolve a general misunderstanding of a regulation','Help the industry and FAA effectively implement a regulation','Expand on standards needed to promote aviation safety'],'xs')}
  </div></div>`});

/* ===== 22 AC NUMBER ===== */
S.push({title:'An AC number gives the subject, the sequence and the revision', part:'Publications', tag:TJ, from:'acn', call:'61-65K', kind:'gd', src:'PHAK FAA-H-8083-25C p. 1-11 (three parts of an AC number); AIM front matter; AC 61-65K, AC 91-67A, AC 91-74B, AC 135-17 cover pages', html:()=>`
  <h2 class="t sm in">An AC number gives the subject, the sequence and the revision</h2>
  <div class="ctl in d1">${['61-65K','91-67A','91-74B','135-17'].map((a,i)=>`<button class="btn tj-n${i?'':' on'}" data-v="${i}">AC ${a}</button>`).join('')}</div>
  <div class="row" style="margin-top:20px;gap:30px">
   <div class="fig in d2" id="tj-acn" style="flex:0 0 960px"></div>
   <div class="col grow"><div class="ix ixs in d3" style="flex:1"><h3>PHAK p. 1-11</h3><p>The first part identifies the subject matter area and corresponds to the appropriate 14 CFR part. The second part, after the dash, is the sequence within that subject area. The third part is a letter showing the revision sequence. <b>The first version of an AC does not have a revision letter.</b></p></div></div>
  </div>`,
 init(el,k){
  const D=[['61','65','K','Part 61: certification of pilots and instructors','Certification: Pilots and Flight and Ground Instructors · 11/14/25'],['91','67','A','Part 91: operating rules','Minimum Equipment Requirements for General Aviation Operations Under 14 CFR Part 91 · 10/16/23'],['91','74','B','Part 91: operating rules','Pilot Guide: Flight in Icing Conditions · 10/8/15'],['135','17','','Part 135','Pilot Guide: Small Aircraft Ground Deicing · 12/14/94 · no letter: first version']];
  const out=el.querySelector('#tj-acn');
  const draw=i=>{ const d=D[i]; const c=['#c8574d','#d0a85c','#5b86d6'];
    let s=`${txt(70,140,'AC',{s:96,mono:true,c:'#6f8c7f',a:'start'})}`; const xs=[250,520,730], ws=[220,160,140], lab=['SUBJECT','SEQUENCE','REVISION'];
    [d[0],d[1],d[2]||'—'].forEach((v,j)=>{ s+=`<g style="animation:rise .45s ${j*.15}s both"><rect x="${xs[j]}" y="50" width="${ws[j]}" height="120" rx="10" fill="#101a16" stroke="${c[j]}" stroke-width="4"/>${txt(xs[j]+ws[j]/2,135,v,{s:72,mono:true,c:'#fff'})}${txt(xs[j]+ws[j]/2,205,lab[j],{s:20,mono:true,c:c[j]})}</g>`; if(j<2) s+=txt(xs[j]+ws[j]+28,135,'-',{s:76,mono:true,c:'#6f8c7f'}); });
    s+=`<g style="animation:rise .5s .5s both">${txt(60,290,d[3],{s:30,a:'start',c:'#ef8a80'})}${txt(60,345,'Sequence '+d[1]+' within that subject area.',{s:26,a:'start',c:'#e8c47a',w:500})}${txt(60,400,d[2]?'Revision letter '+d[2]+'.':'No revision letter.',{s:26,a:'start',c:'#8fb0ee',w:500})}${txt(60,470,d[4],{s:22,a:'start',c:'#e6e0d1'})}</g>`;
    out.innerHTML=svg('0 0 960 520',s); };
  picker(el,'.tj-n',v=>draw(+v),k); draw(0);
}});

/* ===== 23 FINDING THE CURRENT AC ===== */
S.push({title:'A new revision cancels the old AC; references often omit the letter', part:'Publications', tag:TJ, from:'acs61', call:'AC 61', kind:'gd', src:'AC 61-65K paras. 5–6 (11/14/25); AIM front matter (External References; NOTE on current AC information); PHAK p. 1-11', html:()=>`
  <h2 class="t sm in">A new revision cancels the old AC; references often omit the letter</h2>
  <div class="row" style="gap:30px">
   <div class="col" style="flex:0 0 760px;gap:16px">
    <div class="ix ixs in d1"><h3>AC 61-65K para. 5 · What this AC cancels</h3><p class="qt">AC 61-65J, Certification: Pilots and Flight and Ground Instructors, dated October 30, 2024, is canceled upon the final publication of this AC.</p></div>
    <div class="card in d2" style="--c:#5b86d6"><h3>AIM front matter</h3><p>References to ACs in the AIM give the number without the basic publication letter, “due to varied publication dates.” Current AC information: faa.gov Advisory Circulars page.</p></div>
   </div>
   <div class="col grow"><div class="lbl in d2" style="margin-bottom:8px">AC 61-65K para. 6 · related reading (current editions)</div>
    <ul class="lst in d3">${[['AC 60-28','FAA English Language Standard for an FAA Certificate Issued Under 14 CFR Parts 61, 63, 65, and 107'],['AC 61-98','Currency Requirements and Guidance for the Flight Review and Instrument Proficiency Check'],['AC 61-107','Aircraft Operations at Altitudes Above 25,000 Feet MSL or Mach Numbers Greater Than .75'],['AC 61-146','Pilot Certification and Operations for Sport Pilots, Flight Instructors with a Sport Pilot Rating, and Simplified Flight Controls']].map(x=>`<li style="--c:#5b86d6"><span class="k" style="min-width:130px">${x[0]}</span>${x[1]}</li>`).join('')}</ul></div>
  </div>`});

/* ===== 24 InFO and SAFO ===== */
S.push({title:'SAFOs and InFOs: fast, non-regulatory notices to operators', part:'Publications', tag:TJ, from:'info', call:'7-7-5', kind:'gn', src:'FAA-S-ACS-25 AI.II.J.K3 (p. 16); AIM 7-7-5, Safety Alerts For Operators (SAFO) and Information For Operators (InFO) (p. 7-7-4); AWH FAA-H-8083-28B p. 27-55', html:()=>`
  <h2 class="t sm in">SAFOs and InFOs: fast, non-regulatory notices to operators</h2>
  ${elr('AI.II.J.K3','Advisory Circulars, INFOs, and SAFOs.','',COL.gd,'in d1')}
  <div class="row" style="gap:28px;margin-top:18px">
   <div class="ix ixs in d2" style="flex:1"><h3>SAFO · Safety Alert For Operators (AIM 7-7-5a)</h3><p class="qt">SAFOs contain important safety information that is often time-critical. A SAFO may contain information and/or recommended (non-regulatory) action to be taken by the respective operators or parties identified in the SAFO.</p><p style="margin-top:10px">The audience varies with each subject and may include general aviation operators and training center managers.</p></div>
   <div class="ix ixs in d3" style="flex:1"><h3>InFO · Information For Operators (AIM 7-7-5b)</h3><p class="qt">InFOs are similar to SAFOs, but contain valuable information for operators that should help them meet administrative requirements or certain regulatory requirements with relatively low urgency or impact in safety.</p><p style="margin-top:10px">Example: the Aviation Weather Handbook (p. 27-55) refers to InFO 20002, dated March 25, 2020.</p></div>
  </div>
  <div class="card in d4" style="--c:#4fb38a;margin-top:18px"><h3>Where to find them (AIM 7-7-5c)</h3><p>The SAFO and InFO system rapidly distributes this information to operators on the FAA website (search “FAA SAFO” or “FAA INFO”). Free electronic subscription is available on the “ALL SAFOs” and “ALL InFOs” pages.</p></div>`});

/* ===== 25 ACS AND PTS ===== */
S.push({title:'61.14 incorporates the ACS and PTS by reference for the practical test', part:'Publications', tag:TJ, from:'acs1', call:'61.14', kind:'', src:'14 CFR 61.14(a)(4), (b)(3)–(5), (b)(12) (amended Sept. 14, 2026); FAA-S-ACS-25 p. 1 (ACS concept) and p. 94 (61.43)', html:()=>{
  const R=[['Private Pilot, Airplane','FAA-S-ACS-6C','ACS'],['Commercial Pilot, Airplane','FAA-S-ACS-7B','ACS'],['Instrument Rating, Airplane','FAA-S-ACS-8C','ACS'],['Flight Instructor, Airplane','FAA-S-ACS-25','ACS'],['Flight Instructor Instrument, Airplane','FAA-S-8081-9E','PTS']];
  return `<h2 class="t sm in">61.14 incorporates the ACS and PTS by reference for the practical test</h2>
  <div class="row"><div class="col" style="flex:0 0 640px;gap:16px">
   <div class="ix ixs in d1"><h3>61.14</h3><p>Lists each ACS and PTS by number and date, “IBR approved for §§ 61.43; appendix A to this part.” Every one shown here is dated November 2023.</p></div>
   <div class="card in d2" style="--c:#a77ac0"><h3>ACS-25 Introduction</h3><p>“The ACS integrates the elements of knowledge, risk management, and skill required for each airman certificate or rating.” Evaluators conduct the test under the current ACS and 61.43.</p></div>
  </div>
  <table class="tbl in d2" style="font-size:24px"><tr><th>Test</th><th>Standard</th><th></th></tr>${R.map(r=>`<tr><td>${r[0]}</td><td class="n" style="font-size:23px">${r[1]}</td><td><span class="tag" style="color:${r[2]==='ACS'?'#c9a6e0':'#e8c47a'}">${r[2]}</span></td></tr>`).join('')}</table></div>`;
}});

/* ===== 26 READING AN ACS TASK ===== */
S.push({title:'Reading an ACS Task: objective, elements, codes, and what is tested', part:'Publications', tag:TJ, from:'acs2', call:'ACS-25', kind:'', src:'FAA-S-ACS-25 Appendix 1, pp. 93–94 (Use of the ACS During a Practical Test); Task J p. 16', html:()=>`
  <h2 class="t sm in">Reading an ACS Task: objective, elements, codes, and what is tested</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 860px;gap:10px">
   ${elr('Objective','what the applicant must know, consider, and/or do','',COL.ap,'in d1')}
   ${elr('K · R · S','aeronautical knowledge, risk management, and skill elements','with the conditions and standards for acceptable performance',COL.std,'in d2')}
   ${elr('Code','AI.II.J.K1','AI = applicable ACS · II = Area of Operation · J = Task · K1 = Task element',COL.gd,'in d3')}
   ${elr('References','“indicate the source material for Task elements”','',COL.tl,'in d4')}
  </div>
  <div class="col grow" style="gap:14px"><div class="ix ixs in d3"><h3>Minimum elements tested (p. 93)</h3><ul style="margin:0;padding-left:24px"><li>any elements in which the applicant was shown to be deficient on the knowledge test</li><li>at least one knowledge element</li><li>at least one risk management element</li><li>all skill elements unless otherwise noted</li></ul></div>
  <div class="card in d5" style="--c:#a77ac0"><h3>Knowledge test report</h3><p>The Airman Knowledge Test Report lists ACS codes for any incorrect responses.</p></div></div></div>`});

/* ===== 27 POH / AFM ===== */
S.push({title:'The POH is the airplane’s own book; 91.9 makes its limitations binding', part:'Publications', tag:TJ, from:'poh', call:'POH', kind:'br', src:'PHAK FAA-H-8083-25C pp. 9-1–9-2; 14 CFR 91.9(a); POH PA-28-181 VB-2960 title page (p. i) and table of contents (p. vii)', html:()=>{
  const T=['General','Limitations','Emergency Procedures','Normal Procedures','Performance','Weight and Balance','Description and Operation of the Airplane and its Systems','Airplane Handling, Servicing and Maintenance','Supplements','Operating Tips'];
  return `<h2 class="t sm in">The POH is the airplane’s own book; 91.9 makes its limitations binding</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 700px;gap:14px">
   <div class="ix ixs in d1"><h3>PHAK pp. 9-1–9-2</h3><p>An AFM is developed by the manufacturer and approved by the FAA; it is specific to a make and model, usually by serial number. The POH “for most light aircraft built after 1975 is also designated as the FAA-approved flight manual.” An owner/information manual is not FAA approved, is not kept current, and cannot be substituted for the AFM/POH.</p></div>
   <div class="card in d2" style="--c:#d0a85c"><h3>Pilot 100i POH, title page</h3><p>Report VB-2960 “constitutes the approved airplane flight manual and must be carried in the airplane at all times.”</p></div>
  </div>
  <div class="col grow"><div class="lbl in d2" style="margin-bottom:8px">PA-28-181 POH sections (VB-2960, p. vii)</div>
   <ol class="lst sm in d3">${T.map((t,i)=>`<li style="--c:${i===1?'#c8574d':'#d0a85c'}"><span class="k">${i+1}</span>${t}${i===1?' <span class="r" style="font-size:19px">· binding under 91.9(a)</span>':''}</li>`).join('')}</ol></div></div>`;
}});

/* ===== 28 IS THIS BOOK CURRENT ===== */
S.push({title:'Only a current POH may be used; the training manual is no substitute', part:'Publications', tag:TJ, from:'pohcur', call:'VB-2960', kind:'br', src:'POH PA-28-181 VB-2960 pp. i–v; Paragon Standards Manual PA28 V1.6 (03/2026), Warning & Disclaimer (PDF p. 2); PHAK p. 9-2', html:()=>`
  <h2 class="t sm in">Only a current POH may be used; the training manual is no substitute</h2>
  <div class="row">
   <div class="col grow" style="gap:16px">
    <div class="ix ixs in d1"><h3>PA-28-181 POH front matter</h3><ul style="margin:0;padding-left:24px">
     <li>Report VB-2960, issued November 16, 2020; page ii shows revised February 17, 2021</li>
     <li>“Must be carried in the airplane at all times” (p. i)</li>
     <li>“This handbook cannot be used for operational purposes unless kept in a current status.” (p. iii)</li>
     <li>Revisions are complete page replacements, marked by a black vertical line; the log of revisions lists them (pp. iv–v)</li></ul></div>
    <div class="card in d2" style="--c:#c8574d"><h3>Paragon Standards Manual, warning</h3><p>“This training manual will not be kept current and cannot be used as a substitute for the official FAA approved Pilot’s Operating Handbook (POH)…”</p></div>
   </div>
   <div class="fig in d3" style="flex:0 0 560px">${svg('0 0 560 520',`${book({x:60,y:120,w:110,h:340,c:'#b08a45',t:'POH · CURRENT'})}${book({x:190,y:170,w:90,h:290,c:'#45524c',t:'TRAINING MANUAL',tilt:-8})}${shelfBoard(40,460,300)}
    <g><rect x="330" y="150" width="200" height="150" rx="10" fill="#efe6d2"/><path d="M350 190H500M350 220H480M350 250H460" stroke="#7fa6c9" stroke-width="3"/><path class="gr0" d="M420 250l30 30 60-80" stroke="#2f9a6a" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`)}</div>
  </div>`});

/* ===== 29 AIM ===== */
S.push({title:'The AIM explains procedures; it is not regulatory', part:'Publications', tag:TJ, from:'aim', call:'AIM', kind:'gd', src:'AIM (Basic 2/20/25 with Change 3, 7/9/26): Flight Information Publication Policy d, table of contents, Pilot/Controller Glossary; PHAK pp. 1-9–1-10', html:()=>{
  const C=['Air Navigation','Aeronautical Lighting and Other Airport Visual Aids','Airspace','Air Traffic Control','Air Traffic Procedures','Emergency Procedures','Safety of Flight','Medical Facts for Pilots','Aeronautical Charts and Related Publications','Helicopter Operations','Unmanned Aircraft Systems (UAS)'];
  return `<h2 class="t sm in">The AIM explains procedures; it is not regulatory</h2>
  <div class="row" style="gap:30px"><div class="col" style="flex:0 0 720px;gap:14px">
   <div class="ix ixs in d1"><h3>AIM, Flight Information Publication Policy</h3><p class="qt">This publication, while not regulatory, provides information which reflects examples of operating techniques and procedures which may be requirements in other federal publications or regulations.</p></div>
   <div class="card in d2" style="--c:#5b86d6"><h3>PHAK pp. 1-9–1-10</h3><p>“The official guide to basic flight information and ATC procedures for the aviation community flying in the NAS of the United States.” It also covers health and medical facts, flight safety, a pilot/controller glossary, and accident and hazard reporting.</p></div>
  </div>
  <div class="col grow"><div class="lbl in d2" style="margin-bottom:8px">Chapters, then the Pilot/Controller Glossary</div>
   <ol class="lst sm in d3">${C.map((c,i)=>`<li style="--c:#5b86d6;padding:5px 12px"><span class="k" style="min-width:40px">${i+1}</span>${c}</li>`).join('')}</ol></div></div>`;
}});

/* ===== 30 CHARTS ===== */
S.push({title:'Charts and the Chart Supplement are reissued every 56 days', part:'Publications', tag:TJ, from:'charts', call:'9-1-5', kind:'gn', src:'AIM 5-1-1d (p. 5-1-1); AIM 9-1-3, 9-1-5a and 9-1-5d (pp. 9-1-1–9-1-10); PHAK pp. 1-12–1-13 (NOTAMs)', html:()=>`
  <h2 class="t sm in">Charts and the Chart Supplement are reissued every 56 days</h2>
  <div class="row"><div class="col" style="flex:0 0 1000px;gap:14px">
   ${pts(['<b>Sectional and Terminal Area Charts:</b> revised every 56 days (AIM 9-1-5a).','<b>Chart Supplement:</b> a series of flight information publications issued by FAA every 56 days (AIM 9-1-5d).','<b>Between editions:</b> NOTAMs carry time-critical changes (PHAK p. 1-12); Safety Alerts and Charting Notices are listed on the FAA AIS website (AIM 9-1-3).'],'sm')}
   <div class="ix ixs in d2"><h3>AIM 5-1-1d</h3><p class="qt">Pilots are urged to use only the latest issue of aeronautical charts in planning and conducting flight operations… Charts that have been superseded by those of a more recent date may contain obsolete or incomplete flight information.</p></div>
  </div>
  <div class="fig in d2">${svg('0 0 600 600',`<circle cx="300" cy="300" r="230" fill="none" stroke="#1d2b25" stroke-width="40"/><circle class="tj-ring" cx="300" cy="300" r="230" fill="none" stroke="#4fb38a" stroke-width="40" stroke-dasharray="1445" stroke-dashoffset="1445" transform="rotate(-90 300 300)"/>${txt(300,320,'56',{s:150,ff:'Chakra Petch,sans-serif',c:'#fff'})}${txt(300,390,'days per edition',{s:30,c:'#cfd6d2',w:500})}`)}</div></div>`,
 init(el,k){ const r=el.querySelector('.tj-ring'); r.animate([{strokeDashoffset:1445},{strokeDashoffset:0}],{duration:2200,fill:'forwards',easing:'cubic-bezier(.2,.7,.2,1)',delay:400}); }});

/* ===== DIVIDER 4 ===== */
S.push(divider(4,'Risk and teaching','R1, the risk of an out-of-date copy, and S1, teaching one element well.',COL.tl,'div4','FAA-S-ACS-25 AI.II.J.R1 and AI.II.J.S1 (p. 17)'));

/* ===== 32 R1 ===== */
S.push({title:'R1: every publication has its own way of being out of date', part:'Risk and teaching', tag:TJ, from:'r1', call:'R1', kind:'gn', src:'FAA-S-ACS-25 AI.II.J.R1; AIM 5-1-1d, 9-1-5; POH VB-2960 pp. iii–iv; Paragon Standards Manual V1.6 Warning (PDF p. 2); AC 61-65K para. 5; FAA-H-8083-9B p. 7-9; 14 CFR 91.103', html:()=>`
  <h2 class="t sm in">R1: every publication has its own way of being out of date</h2>
  ${elr('AI.II.J.R1','Use of expired charts, manuals, or publications without current updates.','',COL.tl,'in d1')}
  <table class="tbl in d2" style="font-size:22px;margin-top:16px"><tr><th>Publication</th><th>How it goes out of date</th><th>How to confirm it is current</th></tr>
   <tr><td><b>Sectional chart</b></td><td>Revised every 56 days; a superseded chart “may contain obsolete or incomplete flight information” (AIM 5-1-1d)</td><td>Use the latest issue; check NOTAMs for changes since</td></tr>
   <tr><td><b>Chart Supplement</b></td><td>Issued every 56 days (AIM 9-1-5d)</td><td>Use the current edition; check NOTAMs</td></tr>
   <tr><td><b>POH (VB-2960)</b></td><td>“Cannot be used for operational purposes unless kept in a current status” (p. iii)</td><td>Revision pages inserted; log of revisions (p. iv)</td></tr>
   <tr><td><b>Training manual</b></td><td>“Will not be kept current” (Paragon warning)</td><td>Use it to study; operate from the POH</td></tr>
   <tr><td><b>Advisory Circular</b></td><td>A new revision cancels the old one (AC 61-65K para. 5)</td><td>Check the revision letter and date on faa.gov</td></tr>
   <tr><td><b>Lesson plans</b></td><td>“Changes in regulations, or new manuals and textbooks” call for revision (AIH p. 7-9)</td><td>Revise the plan when the source changes</td></tr></table>`});

/* ===== 33 MANAGE R1 ===== */
S.push({title:'Manage R1 with the 3P model: perceive the old copy, then eliminate it', part:'Risk and teaching', tag:TJ, from:'r1b', call:'3P', kind:'gn', src:'PHAK FAA-H-8083-25C pp. 2-15–2-16 (3P, PAVE, CARE, TEAM); 14 CFR 91.103; Paragon Standards Manual PA28 V1.6, Preflight Planning step 5, p. 7', html:()=>`
  <h2 class="t sm in">Manage R1 with the 3P model: perceive the old copy, then eliminate it</h2>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;flex:1">
   <div class="card in d1" style="--c:#c8574d"><h3>Perceive · PAVE</h3><p>Pilot, Aircraft, enVironment, External pressures. An outdated chart, Chart Supplement or manual is a hazard in the information the pilot is using: “what could hurt me, my passengers, or my aircraft?”</p></div>
   <div class="card in d2" style="--c:#d0a85c"><h3>Process · CARE</h3><p>Consequences, Alternatives, Reality, External factors. What has changed since the copy in hand was issued, and what would it mean for this flight?</p></div>
   <div class="card in d3" style="--c:#4fb38a"><h3>Perform · TEAM</h3><p>Transfer, Eliminate, Accept, Mitigate. Eliminate: replace the copy with the current edition. Mitigate: read the NOTAMs for changes since it was issued.</p></div>
  </div>
  <div class="ix ixs in d4" style="margin-top:20px"><h3>Where it happens: preflight action</h3><p>91.103: “become familiar with all available information concerning that flight.” Paragon’s preflight planning step 5: “Complete NWKRAFT (FAR 91.103).”</p></div>`});

/* ===== 34 S1 ===== */
S.push({title:'S1: teach one element with a written lesson plan', part:'Risk and teaching', tag:TJ, from:'s1', call:'S1', kind:'gn', src:'FAA-S-ACS-25 AI.II.J.S1 (p. 17); FAA-H-8083-9B p. 5-9 (introduction, development, conclusion) and pp. 7-7–7-9 (lesson plans); 49 CFR 830.5, 830.6, 830.15', html:()=>`
  <h2 class="t sm in">S1: teach one element with a written lesson plan</h2>
  ${elr('AI.II.J.S1','Teach at least one of the elements listed in K1 through K6.','Sample: K2, 49 CFR part 830, taught from the rule itself.',COL.inf,'in d1')}
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:18px">
   <div class="ix ixs in d2"><h3>Introduction</h3><p><b>Objective:</b> the learner can explain when the operator must notify the NTSB and what follows. Why it matters: the duty is immediate, and it falls on the operator.</p></div>
   <div class="ix ixs in d3"><h3>Development</h3><p>Read 49 CFR 830.5 aloud: the listed serious incidents and the overdue aircraft. Then 830.6 (nine items) and 830.15 (the 10-day report). The learner explains each in their own words.</p></div>
   <div class="ix ixs in d4"><h3>Conclusion</h3><p>Summarize who, when and what. <b>Completion standard:</b> the learner names the notification triggers and the follow-up report deadlines from the text.</p></div>
  </div>
  <div class="card in d5" style="--c:#a77ac0;margin-top:18px"><h3>AIH pp. 7-7–7-9</h3><p>“A lesson plan should be put into writing.” Every lesson plan should include objectives, content to support the objectives, and completion standards; the traditional organization is introduction, development, and conclusion (p. 5-9).</p></div>`});

DECK.start();
}

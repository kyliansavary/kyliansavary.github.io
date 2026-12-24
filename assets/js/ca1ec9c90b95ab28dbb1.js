/* ===== Aircraft Flight Controls & Systems · slides, widgets and deck engine ===== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG=window.IMGS,ORIG=n=>`img/o/${String(n).padStart(2,'0')}.avif`;

const fig=(names,cap)=>{const L=names.map(n=>typeof n==='number'?{f:ORIG(n),w:1600,h:901}:IMG[n]);const m=L[0];
  return`<div class="frame reveal" tabindex="0" role="button" aria-label="Enlarge figure" data-src="${m.f}"><img src="${m.f}" alt="Lesson figure" width="${m.w}" height="${m.h}"></div>`+(L.length>1?`<div class="thumbs">${L.map((x,i)=>`<button class="${i?'':'on'}" data-sw="${x.f}" data-w="${x.w}" data-h="${x.h}" aria-label="Show figure ${i+1}" style="background-image:url(${x.f})"></button>`).join('')}</div>`:'')+(cap?`<div class="cap">${cap}</div>`:'')};
const labs0=(a,newIdx,sw)=>`<div class="labs">${a.map((t,i)=>`<span class="lab${i===a.length-1&&newIdx?' new on':''}${sw&&i===0?' on':''}"${sw?` data-lsw="${i}" role="button" tabindex="0"`:''}>${esc(t)}</span>`).join('')}</div>`;
const pts=a=>`<ul class="pts">${a.map((x,i)=>`<li class="in d${Math.min(i+2,8)}">${x}</li>`).join('')}</ul>`;


/* ===== shared slide builders for the Human Factors and Visual Scanning decks ===== */
const rmk=(p,lab='KEY POINT')=>`<div class="rmk in d6"><b class="l">${lab}</b>${p}</div>`;
const fig1=(n,cls='')=>n?`<div class="${cls}">${fig([n])}</div>`:'';
const cols=(list,n)=>`<div class="cols" style="grid-template-columns:repeat(${n||list.length},1fr)">${list.map(([h,b],i)=>`<div class="colc in d${i*2+2}"><h4>${h}</h4>${pts(b)}</div>`).join('')}</div>`;
function acr(items,opt={}){/* items: [letter, word, sub, goTo?] */
  return`<div class="acr" style="grid-template-columns:repeat(${opt.cols||1},1fr)">${items.map(([l,w,s,g],i)=>`<button ${g?`data-goto="${g}"`:opt.check?'data-chk':''} style="animation-delay:${.2+i*.07}s"><b>${l}</b><span>${w}${s?`<i>${s}</i>`:''}</span></button>`).join('')}</div>`}
function condTable(rows){return`<div class="tw"><table class="tb"><thead><tr><th>Condition</th><th>Illusion</th><th>Result</th></tr></thead><tbody>${rows.map((r,i)=>`<tr class="row" style="animation-delay:${.25+i*.1}s">${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
const live=(left,right='')=>`<div class="bd" style="overflow:visible"><div class="livec"><div class="lc">${left}</div><div class="pic" style="align-items:flex-end;justify-content:flex-end">${right}</div></div></div>`;
const two=(left,right)=>`<div class="bd"><div class="two"><div class="col">${left}</div><div class="pic">${right}</div></div></div>`;
const ICEF=[['I','Inversion'],['C','Coriolis Effect'],['E','Elevator Illusion'],['F','False Horizon'],['L','Leans'],['A','Autokinesis'],['G','Graveyard Spiral'],['S','Somatogravic']];
/* the eight illusions: text from the decks, each with its own camera motion */
function illusions(sec,imgs){
  const D=[
    ['The Inversion',['Abrupt change from climb to straight-and-level flight creates a feeling of tumbling backward.','The disoriented pilot may push the aircraft into a nose-low attitude, which can further intensify the illusion.'],'inversion'],
    ['Coriolis Effect',['An abrupt head movement during a turn, once the vestibular system has equalized, can create the illusion of turning or accelerating on a different axis.','The disoriented pilot may maneuver the aircraft into a dangerous attitude or bank.'],'coriolis'],
    ['Elevator Illusion',['An abrupt upward or downward vertical acceleration, usually from an updraft or downdraft, creates the illusion of a climb or descent.','The disoriented pilot may push or pull the aircraft into a dangerous attitude.'],'elevator'],
    ['False Horizon',['Lights or clouds are mistaken for the horizon in place of the real horizon.','Can put the aircraft into a dangerous attitude or bank angle.'],'falseh'],
    ['The Leans',['A gradual bank goes undetected by the vestibular system, causing an undesired slight bank angle.','Even after correcting, the vestibular system feels as though the aircraft is turning in the opposite direction.','The disoriented pilot may correct by leaning back into the undesired bank.'],'leans'],
    ['Autokinesis',['When flying at night and staring at a stationary light for a long time, it gives the impression the light is moving.'],'auto'],
    ['Graveyard Spiral',['A pilot in a prolonged turn believes they are in straight-and-level flight.','The pilot notices a loss of altitude and pulls back on the controls to stop the descent.','The pilot ends up in a nose-low, high-bank situation: further back pressure tightens the spiral and increases the rate of descent.'],'spiral'],
    ['Somatogravic Illusion',['Rapid acceleration stimulates the otolith organs, creating the sensation of a nose-up attitude.','Deceleration creates the opposite sensation.'],'soma']];
  return D.map(([t,b,mode],i)=>({sec,type:'live',kick:'SPATIAL DISORIENTATION',title:t,fx:i?'dip':'rush',
    scene:{mode,panel:1,sky:mode==='auto'||mode==='falseh'?'night':'dusk',only:mode==='auto'?[10]:mode==='falseh'?[0,2,7,11]:null,e:.5+i*.03},
    html:()=>live(`<div class="card2 in d2">${pts(b)}</div>`,mode==='leans'?`<div class="lrn-panel in d4" style="width:1010px">${LEANS}<div class="lrn-cap">PHAK ch. 17, vestibular illusions · AIM 8-1-5 · FAA brochure Spatial Disorientation</div></div>`:imgs[i]?`<div class="mini in d4">${fig([imgs[i]])}</div>`:''),
    ntAdd:mode==='leans'?'Diagram (PHAK ch. 17; AIM 8-1-5; FAA brochure Spatial Disorientation). Panel 1: a roll of 2 degrees per second or less is below the detection threshold of the semicircular canals, so the fluid moves with the canal, the hairs stay upright, and the bank is not sensed. Panel 2: an abrupt correction turns the canal quickly; the fluid lags, bends the hairs, and the pilot feels a roll the other way. Panel 3: the pilot leans toward, or rolls back into, the original bank. The fix is to level the wings on the attitude indicator and hold them there until the sensation fades. Have the learner predict panel 2 before you reveal it.':''}))}
/* shared interactions: acronym buttons that jump, checklists that turn GO */
function wireCommon(el,k){
  el.querySelectorAll('[data-goto]').forEach(b=>k.on(b,'click',e=>{e.stopPropagation();const j=DECK.S.findIndex(s=>s.title===b.dataset.goto);if(j>=0)DECK.go(j)}));
  const chk=[...el.querySelectorAll('[data-chk]')];if(chk.length){const g=el.querySelector('.gonogo');chk.forEach(b=>k.on(b,'click',e=>{e.stopPropagation();b.classList.toggle('ok');window.WX&&WX.tick();const all=chk.every(x=>x.classList.contains('ok'));if(g){g.classList.toggle('go',all);g.textContent=all?'READY TO GO':`${chk.filter(x=>x.classList.contains('ok')).length} / ${chk.length} CHECKED`}if(all&&window.WX)WX.chime()}))}
}

/* ---------- learning blocks: styles copied from maneuvers/_deck/deck.css (LEARNING BLOCKS) plus the shared sprite, because this deck does not load deck.css ---------- */
(function(){
  const st=document.createElement('style'); st.id='lrn-css';
  st.textContent=String.raw`/* LEARNING BLOCKS, copied from maneuvers/_deck/deck.css */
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
/* tokens deck.css defines and this page does not */
:root{--ln:#212b38;--cy:#26dcf2;--mg:#ff4fd8;--gn:#3dff8f;--am:#ffb21e;--rd:#ff4545}
/* this deck's type */
details.check>summary,.recap>ol>li,.wx table,svg.ce text,.ce .nd text{font-family:Barlow,"Segoe UI",sans-serif}
.wx thead th{font-family:"Barlow Condensed",sans-serif;font-size:22px}
.wx td.op,.wx td.res,.ce .lb text,.recap>ol>li::before,details.check>summary::before,details.check>summary::after{font-family:"JetBrains Mono",monospace}
.ce .nd text{font-size:24px}.ce .nd .sub{font-size:18px;fill:#a9b4c8}.ce .note{font-size:19px;fill:#a9b4c8}
/* this deck's learning slides */
.recap.rc2{display:grid;grid-template-columns:1.15fr 1fr;gap:40px;align-items:start;max-width:none}
details.check{max-width:none}
.lrn-panel{background:#05080fe6;border:1px solid #ffffff22;border-radius:18px;padding:12px 16px;box-shadow:0 24px 60px #0009}
.lrn-cap{font:500 16px/1.35 "JetBrains Mono",monospace;color:#8f9bad;margin-top:6px}
svg.o2 .hdr{fill:#ff9fb4;font:700 17px "JetBrains Mono",monospace;letter-spacing:.14em}
svg.o2 .nd text{font-size:30px}svg.o2 .nd .sub{font-size:21px}
.brk circle{fill:#ff4545;stroke:#000;stroke-width:3}.brk text{fill:#fff;font:800 28px "Barlow Condensed",sans-serif;text-anchor:middle;dominant-baseline:central}
.a4w .acr button{grid-template-columns:52px 1fr;min-height:74px;padding:8px 14px;gap:12px}
.a4w .acr button b{font-size:50px;color:#fff;background:#ff4545;border-radius:50%;width:50px;height:50px;line-height:50px;text-shadow:none}
.a4w .acr button span{font-size:28px}.a4w .acr button i{font-size:21px}
svg.leans text{text-anchor:middle;font-family:Barlow,sans-serif}
svg.leans .h{fill:#fff;font-size:24px;font-weight:800}
svg.leans .s{fill:#a9b4c8;font-size:19px}
svg.leans .c{fill:#e3e9f2;font-size:21px}
svg.leans .g{fill:#3dff8f;font:800 24px "JetBrains Mono",monospace;letter-spacing:.2em}
svg.leans .k{text-anchor:start;fill:#8f9bad;font:700 16px "JetBrains Mono",monospace;letter-spacing:.1em}
svg.leans .r{text-anchor:start;font-size:21px;font-weight:700}
svg.tl text{font-family:"JetBrains Mono",monospace}
.wx.nogo tbody tr:last-child>*{background:#ff45451c}.wx.nogo tbody tr:last-child th{color:#ff6b6b}.wx.nogo tbody tr:last-child th::before{border-color:#ff4545;background:#ff4545;color:#1a0000}.wx.nogo tbody tr:last-child td.res{color:#ff4545;text-shadow:0 0 12px #ff454566}
.wx .bad{color:#ff4545}
svg.tl text{font-family:"JetBrains Mono",monospace}
svg.tl .tk{fill:#8d9aab;font-size:16px;text-anchor:middle}
svg.tl .mk{font-size:18px;font-weight:700}
svg.tl .bl{fill:#fff;font-size:17px;font-weight:700;text-anchor:middle;letter-spacing:.06em}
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
/* "What you now know" recap slide: four lines and one check */
const recapS=(sec,title,items,q,a,scene,nt)=>({sec,kick:'WHAT YOU NOW KNOW',title,fx:'hold',added:true,scene,nt,
  html:()=>`<div class="bd"><div class="recap rc2 in d1"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div></div>`});

/* the oxygen path: where each type of hypoxia breaks it (PHAK ch. 17) */
const O2PATH=(()=>{const X=[160,500,840,1180,1520],Y=135,W=280,H=130;
  const N=[['AIR','O₂ pressure falls as you climb'],['LUNGS','O₂ crosses into the blood'],['BLOOD','hemoglobin carries the O₂'],['CIRCULATION','the heart pumps it to tissue'],['CELLS','tissue uses the O₂']];
  let s=`<svg class="ce o2" viewBox="0 0 1700 215" role="img" aria-label="The oxygen path from the air to the lungs, the blood, the circulation and the cells, with the break point of each type of hypoxia">`;
  s+=`<text x="20" y="24" class="hdr">FOLLOW THE OXYGEN · EACH TYPE BREAKS THE PATH IN ONE PLACE</text>`;
  N.forEach(([t,sub],i)=>{s+=`<g class="nd path" transform="translate(${X[i]},${Y})"><rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="14"/><text y="-16">${t}</text><text class="sub" y="22">${sub}</text></g>`;
    if(i<4)s+=`<path class="ar path" d="M${X[i]+W/2+4} ${Y}H${X[i+1]-W/2-6}"/>`});
  const brk=(x,y,n)=>`<g class="brk" transform="translate(${x},${y})"><circle r="25"/><text y="1">${n}</text></g>`;
  s+=brk(330,Y,1)+brk(X[2]+W/2-22,Y-H/2,2)+brk(X[3]+W/2-22,Y-H/2,3)+brk(X[4]+W/2-22,Y-H/2,4);
  return s+`</svg>`})();

/* the leans: fluid in the roll canal (PHAK ch. 17, Fig. 17-5; AIM 8-1-5) */
const arcP=(cx,cy,r,a0,a1)=>{const d=v=>v*Math.PI/180,f=v=>v.toFixed(1);return`M${f(cx+r*Math.cos(d(a0)))} ${f(cy+r*Math.sin(d(a0)))}A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?1:0} ${f(cx+r*Math.cos(d(a1)))} ${f(cy+r*Math.sin(d(a1)))}`};
const rv=(x,y,deg,col)=>`<path d="M${x-58} ${y}H${x+58}" stroke="#ffffff38" stroke-width="2" stroke-dasharray="5 6"/><g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-44 0H44M0 -6V-22" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle r="9" fill="${col}"/></g>`;
const LEANS=(()=>{const P=[0,355,710],PW=310;let s=`<svg class="ce leans" viewBox="0 0 1020 470" role="img" aria-label="The leans: a slow roll into a left bank is not sensed; an abrupt roll back to level bends the canal hairs and feels like a bank to the right; the pilot rolls back into the left bank">`;
  const canal=(ox,hair,canalArc,fluidArc,big)=>{const cx=ox+PW/2,cy=178,r=70;
    return`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#33445f" stroke-width="26"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#26dcf2" stroke-opacity=".38" stroke-width="13"/>`+
    `<path d="M${cx} ${cy+r+12}V${cy+r-14}" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" transform="rotate(${hair} ${cx} ${cy+r+12})"/>`+
    `<path class="ar" style="stroke-width:${big?5:2.5}" d="${arcP(cx,cy,r+30,canalArc[0],canalArc[1])}"/>`+
    `<path class="ar lift dash" style="stroke-width:3.5" d="${arcP(cx,cy,r-28,fluidArc[0],fluidArc[1])}"/>`};
  const box=(ox)=>`<rect x="${ox}" y="0" width="${PW}" height="470" rx="16" fill="#070c16e6" stroke="#ffffff1f"/>`;
  const hd=(ox,t,sub)=>`<text x="${ox+PW/2}" y="38" class="h">${t}</text><text x="${ox+PW/2}" y="68" class="s">${sub}</text>`;
  const row=(ox,y,lab,deg,col,txt)=>`<text x="${ox+14}" y="${y+6}" class="k">${lab}</text>${rv(ox+122,y,deg,col)}<text x="${ox+188}" y="${y+7}" class="r" fill="${col}">${txt}</text>`;
  /* 1 slow roll left: canal and fluid turn together, hairs upright */
  s+=box(P[0])+hd(P[0],'1 · SLOW ROLL LEFT','2°/s or less: not sensed')+canal(P[0],0,[305,235],[305,235],0)+
    `<text x="${P[0]+PW/2}" y="300" class="c">Fluid keeps pace: hairs upright</text>`+row(P[0],362,'TRUE',-22,'#ffffff','banked left')+row(P[0],428,'FEEL',0,'#ffd23f','level');
  /* 2 abrupt roll back to level: canal turns right, fluid lags, hairs bend */
  s+=box(P[1])+hd(P[1],'2 · SNAP BACK LEVEL','abrupt: the canal turns fast')+canal(P[1],34,[215,325],[310,230],1)+
    `<text x="${P[1]+PW/2}" y="300" class="c">Fluid lags: hairs bend</text>`+row(P[1],362,'TRUE',0,'#ffffff','level')+row(P[1],428,'FEEL',22,'#ffd23f','bank right');
  /* 3 the leans */
  s+=box(P[2])+hd(P[2],'3 · THE LEANS','the false bank feels real')+rv(P[2]+PW/2,165,-22,'#ff4545')+
    `<text x="${P[2]+PW/2}" y="232" class="c">You lean or roll back</text><text x="${P[2]+PW/2}" y="262" class="c">into the left bank</text>`+
    `<rect x="${P[2]+18}" y="300" width="${PW-36}" height="150" rx="12" fill="#04140c" stroke="#3dff8f88"/><text x="${P[2]+PW/2}" y="340" class="g">FIX</text><text x="${P[2]+PW/2}" y="376" class="c">Level the wings on the</text><text x="${P[2]+PW/2}" y="406" class="c">attitude indicator and</text><text x="${P[2]+PW/2}" y="436" class="c">hold them there</text>`;
  s+=`<path class="ar" d="M${P[0]+PW+4} 178H${P[1]-8}"/><path class="ar" d="M${P[1]+PW+4} 178H${P[2]-8}"/>`;
  return s+`</svg>`})();

/* 91.17 timeline: last drink 22:00, flight planned 07:00 */
const TL=(()=>{const x=h=>60+h*65.833,y=104;let s=`<svg class="ce tl" viewBox="0 0 1700 200" role="img" aria-label="Timeline from the last drink at 22:00: no flying for 8 hours under 91.17(a)(1); at 9 hours a test reads 0.04, which 91.17(a)(4) still prohibits; the AIM advises 12 to 24 hours">`;
  s+=`<rect x="${x(0)}" y="${y-18}" width="${x(8)-x(0)}" height="36" fill="#ff4545" fill-opacity=".42"/><rect x="${x(8)}" y="${y-18}" width="${x(12)-x(8)}" height="36" fill="#ffb21e" fill-opacity=".34"/><rect x="${x(12)}" y="${y-18}" width="${x(24)-x(12)}" height="36" fill="#3dff8f" fill-opacity=".2"/>`;
  s+=`<text x="${(x(0)+x(8))/2}" y="${y+7}" class="bl">91.17(a)(1): NO FLYING</text><text x="${(x(12)+x(24))/2}" y="${y+7}" class="bl">AIM 8-1-1: ALLOW 12 TO 24 HOURS</text>`;
  for(let h=0;h<=24;h+=2){const t=String((22+h)%24).padStart(2,'0')+':00';s+=`<path d="M${x(h)} ${y+18}v10" stroke="#8d9aab" stroke-width="2"/><text x="${x(h)}" y="${y+48}" class="tk">${t}</text>`}
  const up=(h,t,c,a='middle')=>`<path d="M${x(h)} ${y-18}V${y-40}" stroke="${c}" stroke-width="3"/><text x="${x(h)}" y="${y-50}" class="mk" fill="${c}" text-anchor="${a}">${t}</text>`;
  s+=up(0,'LAST DRINK 22:00','#ffffff','start')+up(8,'+8 H · 06:00','#ffb21e')+up(12,'+12 H · 10:00','#3dff8f')+up(24,'+24 H · 22:00','#3dff8f','end');
  s+=`<path d="M${x(9)} ${y-18}V${y+70}" stroke="#ff4545" stroke-width="4"/><text x="${x(9)+12}" y="${y+88}" class="mk" fill="#ff4545">07:00 DEPARTURE · TEST READS 0.04 · NO-GO</text>`;
  return s+`</svg>`})();

/* ===== Human Factors · the slides ===== */
const SEC=[['Introduction','#5fd3ff'],['Hypoxia & hyperventilation','#ff6b8a'],['Ears & sinuses','#ffb547'],['Spatial disorientation','#b98cff'],['Optical illusions','#3ee6c4'],['The body in flight','#ffd23f'],['Alcohol & drugs','#ff4f6d'],['ADM & risk','#7fb8ff']];
const S=[];const add=o=>S.push(o);
/* 1-3 introduction */
add({sec:0,type:'title',title:'Human Factors',fx:'dip',scene:{mode:'cruise',panel:1,e:.3},html:()=>`<div class="hero" style="max-width:1400px"><div class="hd in"><span class="kk">TECHNICAL SUBJECT AREAS · TASK A</span><span class="ref">PHAK CH. 17</span><span class="ref">AIM CH. 8</span></div><h1 class="in d1" style="font-size:200px">Human<span>Factors</span></h1><div class="in d3" style="font:700 32px/1 Barlow;color:#ffd0dc">Kylian Savary</div>
  <div class="rmk in d4" style="max-width:1150px;font-size:26px"><b class="l">OBJECTIVE</b>To determine the applicant understands personal health, flight physiology, aeromedical and human factors, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.</div>
  <p class="in d6" style="font-size:28px;color:#ffd38a;max-width:1150px;font-style:italic">“Today I want you to understand the causes, symptoms, and corrective actions for the human factors that can affect you in flight.”</p></div>`});
add({sec:0,kick:'LESSON PLAN',ref:'FAA-S-ACS-25, AREA II, TASK A (K1–K4, R1–R4, S1–S2)',title:'Human Factors: Lesson Plan',scene:{mode:'cruise',dim:1},html:()=>`<div class="bd"><div class="grid2" style="flex:1;min-height:0;gap:24px">
  <div class="col" style="gap:16px;justify-content:flex-start"><div class="rmk in d1"><b class="l">OBJECTIVE</b>To determine that the student understands personal health, flight physiology, aeromedical and human factors, can apply that knowledge, manage associated risks, and demonstrate appropriate skills.</div>
  <div class="rmk in d2" style="--acc:#ff4f6d"><b class="l">PURPOSE (ATTENTION)</b>On February 12, 2009, Colgan Air Flight 3407 stalled on approach to Buffalo, New York, killing 50 people. The captain pulled back when the stick shaker activated, and both pilots had commuted long distances with little rest. Investigators believed fatigue may have impaired their performance (FAA Lessons Learned, Colgan Air 3407). Human factors kill pilots who are otherwise skilled.</div>
  <div class="box in d3"><h4>ELEMENTS (FAA-S-ACS-25 AI.II.A)</h4>${pts(['<b>K1</b> Symptoms, recognition, causes, effects, and corrective actions associated with aeromedical and physiological issues, including: hypoxia; hyperventilation; middle ear and sinus problems; spatial disorientation; motion sickness; carbon monoxide poisoning; stress; fatigue; dehydration and nutrition; hypothermia; optical illusions; dissolved nitrogen in the bloodstream after scuba dives','<b>K2</b> Regulations regarding use of alcohol and drugs. <b>K3</b> Effects of alcohol, drugs, and over-the-counter medications.','<b>K4</b> Aeronautical Decision-Making (ADM) to include using Crew Resource Management (CRM) or Single-Pilot Resource Management (SRM), as appropriate.','<b>R1–R4</b> Identify and manage risk associated with: aeromedical and physiological issues; hazardous attitudes; distractions, task prioritization, loss of situational awareness, or disorientation; confirmation and expectation bias.','<b>S1</b> Associate the symptoms and effects for at least three of the conditions listed in K1a through K1l with the cause(s) and corrective action(s). <b>S2</b> Perform self-assessment, including fitness for flight and personal minimums, for actual flight or a scenario given by the evaluator.'])}</div></div>
  <div class="col" style="gap:16px;justify-content:flex-start"><div class="grid2" style="gap:16px"><div class="box in d3"><h4>SCHEDULE</h4>${pts(['Instruction: 60 minutes','Student Q&amp;A: 15 minutes'])}</div><div class="box in d4"><h4>EQUIPMENT</h4>${pts(['Presentation','Whiteboard / markers','IMSAFE and PAVE checklists'])}</div></div>
  <div class="box in d5"><h4>INSTRUCTOR ACTIONS</h4>${pts(['Open with the attention getter, then state the objective and completion standards','Teach each element from the presentation and whiteboard, using real-world examples','Check understanding with open-ended questions throughout','Give a scenario and have the student apply the material','Summarize key points, answer questions and assign review references'])}</div>
  <div class="box in d6"><h4>STUDENT ACTIONS</h4>${pts(['Participate in the discussion and ask clarifying questions','Answer questions in their own words','Work through the scenario and explain their decisions','Review the lesson references afterward'])}</div></div></div></div>`});
add({sec:0,kick:'LESSON PLAN',title:'Lesson Overview',scene:{mode:'cruise',dim:1},html:()=>two(`<div class="box in d2"><h4>OVERVIEW</h4>${pts(['Causes, Effects, and Treatment of Medical Conditions','Alcohol and Drugs','Aeronautical Decision Making (ADM)'])}</div><div class="box in d4"><h4>SOURCES</h4>${pts(['Pilot’s Handbook of Aeronautical Knowledge: Chapter 17: Aeromedical Factors','Aeronautical Information Manual: Chapter 8 (8-1-1 – 8-1-5)','Risk Management Handbook (FAA-H-8083-2A)','Aviation Instructor’s Handbook (FAA-H-8083-9B); 14 CFR parts 61 and 91'])}</div>`,fig(['03_0']))});
/* 4-16 hypoxia and hyperventilation */
add({sec:1,kick:'HYPOXIA',title:'Hypoxia',fx:'beacon',scene:{mode:'climb',alt:2500,hyp:.12,e:.4,hb:.2},ntAdd:'Oxygen path diagram (PHAK ch. 17). Walk it left to right, then ask where each type breaks it. 1 Hypoxic: the percentage of oxygen in the air is constant, but its pressure falls with altitude, so less crosses into the blood. 2 Hypemic: the blood cannot take up and carry enough oxygen; CO poisoning is the most common form; severe bleeding, anemia and a recent blood donation also cause it. 3 Stagnant: the oxygen-rich blood in the lungs is not moving to the tissues: shock, a heart not pumping effectively, a constricted artery, excessive G; cold reduces flow to the extremities. 4 Histotoxic: the oxygen arrives but the cells cannot use it: alcohol and other drugs. Ask the learner: where does carbon monoxide break the path? Where does a glass of wine break it? The four buttons open the slide for each type.',html:()=>`<div class="bd" style="gap:20px"><div class="grid2" style="align-items:center;grid-template-columns:.85fr 1.15fr;gap:30px"><div class="alt2k in d1" style="font-size:44px;font-style:italic">“Reduced oxygen” or “not enough oxygen.”</div><div class="colc in d2" style="padding:16px 22px;gap:8px"><h4>Caused By</h4>${pts(['An insufficient supply of oxygen','Inadequate transportation of oxygen','Inability of the body tissues to use oxygen'])}</div></div>
  <div class="lrn-panel in d3">${O2PATH}</div>
  <div class="a4w in d4">${acr([['1','Hypoxic','Too little O₂ pressure','Hypoxic Hypoxia'],['2','Hypemic','Blood can’t carry the O₂','Hypemic Hypoxia'],['3','Stagnant','Blood isn’t flowing','Stagnant Hypoxia'],['4','Histotoxic','Cells can’t use the O₂','Histotoxic Hypoxia']],{cols:4})}</div></div>`});
add({sec:1,kick:'TYPE 1',title:'Hypoxic Hypoxia',fx:'dip',scene:{mode:'climb',alt:4500,hyp:.3,e:.42,hb:.3},html:()=>two(rmk('A result of insufficient oxygen available to the body.','DEFINITION')+pts(['Percentage of O<sub>2</sub> in the atmosphere is constant.','Partial pressure decreases as altitude increases.']),fig(['05_0']))});
add({sec:1,kick:'TYPE 2',title:'Hypemic Hypoxia',fx:'dip',scene:{mode:'cruise',dim:1},html:()=>two(rmk('When the blood is not able to take up and transport sufficient oxygen to the cells in the body.','DEFINITION')+pts(['Hypemic means “not enough blood.”','Oxygen deficiency in the blood.'])+`<div class="colc in d5"><h4>Possible Causes</h4>${pts(['Reduced blood volume (severe bleeding, blood donation)','Certain blood diseases (anemia)','Hemoglobin unable to bind oxygen','Carbon monoxide poisoning (most common)'])}</div>`,fig(['06_0','06_1']))});
add({sec:1,kick:'HYPEMIC HYPOXIA',title:'Carbon Monoxide Poisoning',fx:'flash',scene:{mode:'cruise',hyp:.25,dim:1,e:.5},ntAdd:'Symptoms and corrective action (AI.II.A.K1f), PHAK p. 17-12: some effects of CO poisoning are headache, blurred vision, dizziness, drowsiness and/or loss of muscle power. Any time a pilot smells exhaust odor, or any time these symptoms are experienced, immediate corrective action should be taken: turn off the heater, open fresh-air vents and windows, and use supplemental oxygen if available. CO attaches to hemoglobin about 200 times more easily than oxygen, and the body requires up to 48 hours to dispose of it. CO may be present in dangerous amounts even with no exhaust odor; disposable CO detectors change color in its presence. AIM 8-1-4: suspect CO with exhaust odor or headache, drowsiness or dizziness while using the heater.',html:()=>two(pts(['Colorless / odorless gas.','CO attaches itself to the hemoglobin about 200 times more easily than oxygen.','Results in Hypemic Hypoxia.'])+`<div class="colc in d5"><h4>Symptoms</h4>${pts(['Headache, blurred vision, dizziness','Drowsiness, loss of muscle power'])}</div><div class="colc in d6"><h4>Corrective Action</h4>${pts(['Turn off the heater','Open fresh-air vents and windows','Use supplemental oxygen, if available'])}</div>`,fig(['07_0']))});
add({sec:1,kick:'TYPE 3',title:'Stagnant Hypoxia',fx:'dip',scene:{mode:'spiral',dim:1},html:()=>two(rmk('When the oxygen-rich blood in the lungs isn’t moving to the tissues that need it.','DEFINITION')+pts(['Stagnant means “not flowing.”','Results from shock, the heart failing to pump blood effectively, or a constricted artery.','In flight, can occur when pulling excessive G’s.','Cold temperature can also decrease the blood supplied to extremities.']),fig(['08_0']))});
add({sec:1,kick:'TYPE 4',title:'Histotoxic Hypoxia',fx:'dip',scene:{mode:'cruise',dim:1},html:()=>two(rmk('The inability of the cells to effectively use oxygen.','DEFINITION')+pts(['“Histo” refers to tissues or cells, and “toxic” means poison.','Oxygen is being transported to the cells, but they are unable to use it.'])+`<div class="colc in d6"><h4>Possible Causes</h4>${pts(['Alcohol and other drugs, such as narcotics and poisons'])}</div>`,fig(['09_0']))});
add({sec:1,kick:'HYPOXIA',title:'Symptoms of Hypoxia',scene:{mode:'climb',alt:5200,hyp:.55,e:.5,hb:.6},html:()=>two(`<div class="grid2" style="gap:10px 30px">${pts(['Cyanosis (blue fingernails and lips)','Decreased response to stimuli, increased reaction time','Euphoria','Drowsiness','Tingling in fingers or toes'])}${pts(['Headache','Impaired judgement','Visual impairment','Lightheaded or dizzy sensation','Numbness'])}</div>`,fig(['10_0']))});
add({sec:1,kick:'HYPOXIA',title:'Time of Useful Consciousness',fx:'hold',scene:{mode:'climb',alt:6000,hyp:.3,e:.5,hb:.5},html:()=>two(rmk('Maximum time the pilot has to make rational, life-saving decisions and carry them out at altitude without supplemental oxygen.','DEFINITION')+pts(['Above 10,000 ft, symptoms increase in severity and time of useful consciousness rapidly decreases.'])+`<div class="wg in d6"><h4>TUC FROM THE TABLE · DRAG THE ALTITUDE</h4><label class="sl"><span>Altitude</span><input type="range" data-k="a" min="0" max="7" step="1" value="2"><output data-o="a"></output></label><div class="out" data-tuc></div></div>`,fig(['11_0'])),
  init(el,k){const T=[['20,000','30 minutes or more'],['22,000','5 to 10 minutes'],['25,000','3 to 5 minutes'],['28,000','2½ to 3 minutes'],['30,000','1 to 2 minutes'],['35,000','30 to 60 seconds'],['40,000','15 to 20 seconds'],['45,000','9 to 15 seconds']];const r=el.querySelector('[data-k=a]');
    const up=()=>{const i=+r.value;el.querySelector('[data-o=a]').textContent=T[i][0]+'′';el.querySelector('[data-tuc]').innerHTML=`<span style="color:var(--acc)">${T[i][1]}</span>`;const h=.15+i/7*.75;applyVision({hyp:h});if(WORLD)WORLD.set({alt:4000+i*900});window.WX&&WX.tick()};r.oninput=up;up()}});
add({sec:1,kick:'HYPOXIA',title:'Hypoxia: Treatment',fx:'dip',scene:{mode:'climb',alt:1200,hyp:0,e:.35},html:()=>two(pts(['Fly at lower altitudes.','Use supplemental oxygen.']),fig(['12_0']))});
add({sec:1,kick:'14 CFR 91.211',title:'Supplemental Oxygen',scene:{mode:'climb',alt:3800,e:.4},html:()=>two(`<div class="wg in d2"><h4>WHAT DOES 91.211 REQUIRE? · CABIN PRESSURE ALTITUDE</h4><label class="sl"><span>Cabin altitude</span><input type="range" data-k="c" min="10000" max="18000" step="500" value="13000"><output data-o="c"></output></label><div style="font-size:26px;line-height:1.4" data-req></div><div style="font:500 16px/1.4 'JetBrains Mono';color:#8f9bad">Summary of 14 CFR 91.211(a) for unpressurized flight. See the figure for the regulation text.</div></div>`,fig(['13_0'])),
  init(el){const r=el.querySelector('[data-k=c]');const up=()=>{const a=+r.value;el.querySelector('[data-o=c]').textContent=a.toLocaleString('en-US')+'′';
    el.querySelector('[data-req]').innerHTML=a>15000?'<b style="color:#ff6b8a">Above 15,000′:</b> each occupant must be provided supplemental oxygen, and the required minimum flight crew must use it.':a>14000?'<b style="color:#ffb547">Above 14,000′:</b> the required minimum flight crew must use oxygen the entire time.':a>12500?'<b style="color:#ffd23f">Above 12,500′ up to 14,000′:</b> the required minimum flight crew must use oxygen for the part of the flight at those altitudes that is more than 30 minutes.':'<b style="color:#2fe27f">At or below 12,500′:</b> no 91.211 requirement.';
    applyVision({hyp:Math.max(0,(a-10000)/8000*.7)});window.WX&&WX.tick()};r.oninput=up;up()}});
add({sec:1,kick:'HYPERVENTILATION',title:'Hyperventilation',fx:'flash',scene:{mode:'elevator',hyp:.15,e:.65,hb:1},html:()=>two(pts(['Occurs when experiencing emotional stress, fright, or pain, and breathing rate increases.','Excessive loss of carbon dioxide from the blood.','Can lead to unconsciousness.','Can happen during stressful conditions.','More likely at higher altitudes.']),fig(['14_0']))});
add({sec:1,kick:'HYPERVENTILATION',title:'Symptoms of Hyperventilation',fx:'dip',scene:{mode:'elevator',hyp:.25,e:.65,hb:1},html:()=>two(`<div class="grid2" style="gap:10px 30px">${pts(['Visual impairment','Lightheaded or dizzy sensation','Hot and cold sensations'])}${pts(['Unconsciousness','Tingling sensation','Muscle spasms'])}</div>`,fig(['15_0']))});
add({sec:1,kick:'HYPERVENTILATION',title:'Hyperventilation: Treatment',fx:'dip',scene:{mode:'cruise',e:.35,hb:.2},html:()=>two(rmk('Involves restoring the proper carbon dioxide level in the body.','TREATMENT')+pts(['Breathe at a normal rate.','Breathe into a paper bag or talk aloud.','On supplemental oxygen: check the equipment and flow rate to rule out hypoxia.']),fig(['16_0']))});
/* 17-19 ears */
add({sec:2,kick:'EARS & SINUSES',title:'Middle Ear and Sinus Problems',fx:'beacon',scene:{mode:'climb',alt:1500,dim:1},html:()=>two(pts(['Difference between outside air pressure and air inside the middle ear and nasal sinuses.','The middle ear equalizes through the Eustachian tube; the sinuses through small openings to the nasal passages.']),fig(['17_0']))});
add({sec:2,kick:'EARS & SINUSES',title:'Ear Block: Climb vs Descent',fx:'dip',scene:{mode:'climb',alt:1500,dim:1},html:()=>two(`<div class="tabs in d2" role="tablist"><button class="tab on" data-ear="out">IN A CLIMB</button><button class="tab" data-ear="in">IN A DESCENT</button></div><svg viewBox="0 0 600 300" style="width:100%;max-width:600px" aria-label="Eardrum bulging"><rect x="40" y="60" width="200" height="180" rx="20" fill="#16233a" stroke="#ffffff30"/><text x="140" y="45" text-anchor="middle" fill="#8f9bad" font-family="JetBrains Mono" font-size="16">OUTSIDE AIR</text><rect x="360" y="60" width="200" height="180" rx="20" fill="#2a1a2a" stroke="#ffffff30"/><text x="460" y="45" text-anchor="middle" fill="#8f9bad" font-family="JetBrains Mono" font-size="16">MIDDLE EAR</text><path data-drum d="M300 60Q300 150 300 240" stroke="var(--acc)" stroke-width="10" fill="none" style="transition:d .6s"/><text x="300" y="285" text-anchor="middle" fill="#fff" font-family="Barlow" font-weight="800" font-size="24" data-ecap>Eardrum bulges outward.</text></svg>`,fig(['18_0'])),
  init(el,k){const d=el.querySelector('[data-drum]'),c=el.querySelector('[data-ecap]');const set=m=>{el.querySelectorAll('[data-ear]').forEach(b=>b.classList.toggle('on',b.dataset.ear===m));d.setAttribute('d',m==='out'?'M300 60Q220 150 300 240':'M300 60Q380 150 300 240');c.textContent=m==='out'?'Eardrum bulges outward.':'Eardrum bulges inward.';if(WORLD)WORLD.set({alt:m==='out'?2600:600})};
    el.querySelectorAll('[data-ear]').forEach(b=>k.on(b,'click',e=>{e.stopPropagation();set(b.dataset.ear);WX.tick()}));set('out')}});
add({sec:2,kick:'EARS & SINUSES',title:'Symptoms and Treatment',fx:'dip',scene:{mode:'cruise',dim:1},html:()=>two(cols([['Symptoms',['Temporary reduction in hearing','Pain (ear, sinus, upper teeth)','Bloody mucus from the nose (sinus block)','Ruptured eardrum']],['Treatment',['Swallow, yawn, chew, or tense the throat muscles','Valsalva method','Slow the descent rate','Don’t fly with a cold, sore throat or nasal allergy']]]),fig(['19_0','19_1']))});
/* 20-29 spatial disorientation */
add({sec:3,kick:'HUMAN FACTORS',title:'Spatial Disorientation',fx:'rush',scene:{mode:'coriolis',panel:1,dim:1,e:.5},html:()=>`<div class="bd"><div class="grid2" style="flex:1;min-height:0;grid-template-columns:1fr 1.25fr"><div class="col"><div class="alt2k in d1" style="font-size:38px;font-style:italic;line-height:1.2">“Lack of orientation with regard to the position, attitude, or movement of the airplane in space.”</div><div class="chips in d3">${['Visual','Somatosensory','Vestibular System'].map(t=>`<span class="lab">${t}</span>`).join('')}</div></div><div class="col"><div class="lbl in d2">THE ICEFLAGS ILLUSIONS · TAP ONE</div>${acr(ICEF.map(([l,w])=>[l,w,'',w==='Inversion'?'The Inversion':w==='Leans'?'The Leans':w]),{cols:2})}</div></div></div>`});
illusions(3,['21_0',null,'23_0','24_0',null,'26_0','27_0','28_0']).forEach(add);
add({sec:3,kick:'SPATIAL DISORIENTATION',title:'Countering the Sensation',fx:'hold',scene:{mode:'cruise',panel:1,e:.4},html:()=>two(`<div class="steps">${['Recognize the problem.','Disregard the false sensation.','Rely totally on your flight instruments.'].map((t,i)=>`<div class="step" style="animation-delay:${.2+i*.15}s"><b>${i+1}</b><span>${t}</span></div>`).join('')}</div>`,fig(['29_0']))});
/* 30-35 optical illusions: approach lab */
const lab=(rows,ill)=>`<div class="wg in d5" style="padding:14px 20px"><h4>APPROACH LAB · WATCH THE PAPI</h4><div class="sel" data-ap><button data-g="3" class="">FLY A NORMAL 3° PATH</button><button data-g="${ill}" class="on">FLY THE ILLUSION</button></div><div class="rd" data-pr></div></div>`;
const wireLab=ill=>(el,k)=>{const pr=el.querySelector('[data-pr]');const set=g=>{el.querySelectorAll('[data-ap] button').forEach(b=>b.classList.toggle('on',+b.dataset.g===g));if(WORLD)WORLD.set({glide:g});pr.innerHTML=g===3?'On a 3° path: PAPI shows <b style="color:#fff">2 white</b>, <b style="color:#ff4f5e">2 red</b>.':g<3?'Lower than 3°: PAPI shows <b style="color:#ff4f5e">more red</b>, a low approach.':'Higher than 3°: PAPI shows <b style="color:#fff">more white</b>, a high approach.'};el.querySelectorAll('[data-ap] button').forEach(b=>k.on(b,'click',e=>{e.stopPropagation();set(+b.dataset.g);WX.tick()}));set(ill)};
const OPT=[
  ['Runway Width Illusion',[['A narrower-than-usual runway','Aircraft is at a higher altitude than it is','Lower approach'],['A wider-than-usual runway','Aircraft is at a lower altitude than it is','Higher approach']],'30_0',{rwy:[22,0]},2.1],
  ['Runway and Terrain Slope',[['An upsloping runway / terrain','Aircraft is higher than it is','Lower approach'],['A downsloping runway / terrain','Aircraft is lower than it is','Higher approach']],'31_0',{rwy:[45,3]},2.1],
  ['Featureless Terrain',[['An absence of ground features','Aircraft is higher than it is','Lower approach']],'32_0',{hide:[1,2,6,8]},2.1],
  ['Atmospheric Illusions',[['Water refraction','Illusion of greater height','Lower approach'],['Haze','Illusion of greater distance from the runway','Lower approach'],['Fog','Pitch-up attitude','Steep approach']],'33_0',{fog:.0005,rain:1},2.2],
  ['Ground Lighting Illusions',[['Lights along a straight path (road, train)','Mistaken for runway or approach lights','Lining up on the wrong lights'],['Bright runway and approach lights, few lights around','Less distance to the runway','Higher approach']],null,{},4.2]];
OPT.forEach(([t,rows,im,sc,ill],i)=>add({sec:4,type:'live',kick:'OPTICAL ILLUSIONS',title:t,fx:i?'dip':'beacon',scene:Object.assign({mode:'approach',glide:ill,panel:1,sky:'night',e:.45,rwy:[45,0]},sc),html:()=>live(`<div class="card2 in d2" style="font-size:.82em">${condTable(rows)}</div>`+lab(rows,ill),im?`<div class="mini in d4">${fig([im])}</div>`:''),init:wireLab(ill)}));
add({sec:4,type:'live',kick:'OPTICAL ILLUSIONS',title:'Preventing Optical Illusions',fx:'hold',scene:{mode:'approach',glide:3,panel:1,sky:'night',e:.4,rwy:[45,0]},html:()=>live(`<div class="card2 in d2">${pts(['Anticipate them during approaches.','Make frequent reference to the altimeter.','Perform an aerial visual inspection of an unfamiliar airport.','Use glide slope or VASI / PAPI.','Use the Visual Descent Point (VDP).'])}</div>`,`<div class="mini in d4">${fig(['35_0'])}</div>`)});
/* 36-48 the body in flight */
add({sec:5,kick:'WHY IS IT A DANGER?',title:'Scuba Diving: Why Nitrogen Matters',fx:'beacon',scene:{mode:'climb',alt:2400,dim:1,e:.45},html:()=>two(pts(['Increase in the amount of nitrogen dissolved in the body.','The deeper the dive, the greater the nitrogen load.','When atmospheric pressure decreases, the nitrogen comes out of solution.','If it leaves too quickly, bubbles form in different areas of the body: joints, brain, spinal cord, lungs, skin.']),fig(['36_0']))});
add({sec:5,kick:'RECOMMENDED WAIT TIME',title:'Scuba Diving: Wait Before You Fly',fx:'dip',scene:{mode:'climb',alt:2400,dim:1,e:.45},html:()=>two(pts(['Wait 12 hours if the dive does not require a controlled ascent, at or below 8,000 ft MSL.','Wait 24 hours if the dive requires a controlled ascent.','When flying above 8,000 ft MSL, the recommended wait time is 24 hours after any dive.'])+`<div class="wg in d6"><h4>HOW LONG DO I WAIT?</h4><div class="lbl">THE DIVE</div><div class="sel" data-d><button data-v="0" class="on">NO CONTROLLED ASCENT</button><button data-v="1">CONTROLLED ASCENT</button></div><div class="lbl">PLANNED FLIGHT</div><div class="sel" data-f><button data-v="0" class="on">AT OR BELOW 8,000′ MSL</button><button data-v="1">ABOVE 8,000′ MSL</button></div><div class="big" data-w style="color:var(--acc)">12 h</div></div>`,fig(['37_0'])),
  init(el,k){const st={d:0,f:0};const up=()=>{el.querySelector('[data-w]').textContent=(st.d||st.f?24:12)+' h'};[['d','[data-d]'],['f','[data-f]']].forEach(([key,s])=>el.querySelectorAll(s+' button').forEach(b=>k.on(b,'click',e=>{e.stopPropagation();el.querySelectorAll(s+' button').forEach(x=>x.classList.toggle('on',x===b));st[key]=+b.dataset.v;up();WX.tick()})));up()}});
add({sec:5,kick:'SCUBA',title:'Decompression Sickness: Symptoms, Treatment, Prevention',fx:'dip',ntAdd:'Sources: PHAK p. 17-18 (what to do when altitude-induced DCS occurs: oxygen mask on, regulator to 100 percent; emergency descent and land as soon as possible, and even if symptoms disappear, land and seek medical evaluation while continuing to breathe oxygen; keep a painful joint still; seek an FAA medical officer, AME, military flight surgeon or hyperbaric medicine specialist; delayed signs and symptoms can occur after return to ground level) and Figure 17-10 (bends, neurologic, chokes and skin bends symptoms). The most common symptom is joint pain, known as the bends.',scene:{mode:'cruise',dim:1},html:()=>`<div class="bd">${cols([['Symptoms',['Joint pain (“the bends”): the most common','Confusion, headache, visual changes','Tingling, numbness, weakness','Chest pain, shortness of breath, cough','Itching or mottled skin']],['Treatment',['Oxygen mask, regulator to 100%','Emergency descent','Land as soon as possible; keep breathing oxygen','Joint pain: keep the joint still','Seek medical help: AME, flight surgeon or hyperbaric specialist','Delayed symptoms can occur after landing']],['Prevention',['Wait the AIM 8-1-2 time after a dive before flying (previous slide)']]])}</div>`});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Motion Sickness',fx:'taxi',scene:{mode:'elevator',dim:1,e:.4},html:()=>`<div class="bd">${cols([['Cause',['Brain is receiving conflicting messages about the state of the body','Anxiety and stress']],['Symptoms',['General discomfort','Nausea','Dizziness','Paleness','Sweating','Vomiting']],['Treatment',['Open fresh air vents','Focus on an object outside the plane','Avoid unnecessary head movement']]])}</div>`});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Fatigue',ntAdd:'Sources: PHAK p. 17-13. Effects: degradation of attention and concentration, impaired coordination, decreased ability to communicate. Physical fatigue results from sleep loss, exercise or physical work; stress and prolonged cognitive work result in mental fatigue. If suffering from acute fatigue, stay on the ground; if fatigue occurs in the flight deck, no amount of training or experience can overcome its effects; getting adequate rest is the only way to prevent fatigue. AIM 8-1-1e: acute fatigue is prevented by adequate rest and sleep, regular exercise and proper nutrition.',scene:{mode:'cruise',hyp:.2,dim:1,e:.3},html:()=>`<div class="bd">${cols([['Causes',['Sleep loss','Exercise','Physical work','Stress and prolonged cognitive work (mental fatigue)']],['Effects',['Degradation of attention and concentration','Impaired coordination','Decreased ability to communicate']],['Corrective Action',['Acute fatigue: stay on the ground','In the flight deck, no amount of training or experience overcomes it','Adequate rest is the only way to prevent it']]])}</div>`});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Fatigue: Two Types',fx:'dip',scene:{mode:'cruise',hyp:.2,dim:1,e:.3},html:()=>two(cols([['ACUTE',['Short term','Tiredness after strenuous effort, excitement or lack of sleep','Cured by rest and 8 hours of sound sleep']],['CHRONIC',['Long term','Psychological roots; sometimes an underlying disease','Not relieved by rest: consult a physician']]]),fig(['41_0','41_1']))});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Stress',scene:{mode:'elevator',dim:1,e:.6,hb:.8},html:()=>`<div class="bd">${cols([['Types of Stressors',['Physical stress','Physiological stress','Psychological stress']],['Body’s Response',['Releasing chemical hormones','Increasing metabolism','Blood sugar, heart rate, respiration, and blood pressure increase']]])}</div>`});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Stress: Two Types',fx:'dip',scene:{mode:'elevator',dim:1,e:.6,hb:.8},html:()=>two(cols([['ACUTE',['Short term','Immediate threat is perceived as danger','Fight or flight']],['CHRONIC',['Long term','Psychological pressures','Not safe to exercise airman privileges','Consult a physician']]]),fig(['41_1']))});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Dehydration',ntAdd:'Sources: PHAK pp. 17-14 and 17-15. Causes: hot flight decks and flight lines, wind, humidity, and diuretic drinks (coffee, tea, alcohol, caffeinated soft drinks); long flights in hot summer temperatures or at high altitudes increase susceptibility. Signs: headache, fatigue, cramps, sleepiness, dizziness; the first noticeable effect is fatigue. Prevention: two to four quarts of water every 24 hours as a guide; carry water and drink at frequent intervals on any long flight, thirsty or not; limit caffeine and alcohol; light-colored porous clothing and a hat; keep the flight deck ventilated.',scene:{mode:'cruise',dim:1,e:.35},html:()=>two(cols([['Cause',['Hot flight deck and flight line','Wind and humidity','Coffee / tea / alcohol','Long flights in heat or at altitude']],['Effect',['Fatigue (the first effect)','Headache, cramps, sleepiness, dizziness']],['Prevention',['Carry water; drink often, thirsty or not','Light-colored, porous clothing and a hat','Limit caffeine and alcohol']]]),fig(['44_0','44_1','44_2']))});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Nutrition',ntAdd:'Sources: PHAK p. 17-25 (missing or postponing meals can cause low blood sugar; low blood sugar may result in stomach contractions, distraction, breakdown in habit pattern and a shortened attention span), p. 17-18 (eat regular balanced meals, bring a snack for you and your passengers) and p. 17-13 (acute fatigue can be prevented by proper diet and adequate rest and sleep).',fx:'dip',scene:{mode:'cruise',dim:1,e:.35},html:()=>`<div class="bd">${cols([['Cause',['Missing or postponing meals']],['Effect',['Low blood sugar','Stomach contractions, distraction','Breakdown in habit pattern, shortened attention span']],['Prevention',['Eat regular, balanced meals','Bring a snack for you and your passengers','A well-balanced diet helps prevent acute fatigue']]])}</div>`});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Hypothermia',fx:'fog',scene:{mode:'cruise',sky:'night',dim:1,e:.35},html:()=>`<div class="bd" style="gap:24px"><div class="alt2k in d1" style="font-size:42px;font-style:italic">“The body loses heat faster than it can be produced.”</div><div class="temps in d2"><div><b style="color:#2fe27f">37°C</b><span>NORMAL BODY TEMPERATURE</span></div><div><b style="color:#5fd3ff">&lt;35°C</b><span>ONSET OF HYPOTHERMIA</span></div></div><div class="colc in d4"><h4>Contributing Factors</h4><div class="grid2" style="gap:6px 30px">${pts(['Clothes that aren’t warm enough for the weather','Too much time in cold weather'])}${pts(['Falling into cold water','Unable to get out of wet clothes or move to a warm, dry location'])}</div></div></div>`});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Symptoms of Hypothermia',fx:'dip',scene:{mode:'cruise',sky:'night',dim:1},html:()=>two(`<div class="grid2" style="gap:10px 30px">${pts(['Confusion','Slurred speech','Uncoordinated movements'])}${pts(['Altered vision','Withdrawn or bizarre behavior'])}</div>`,fig(['47_0']))});
add({sec:5,kick:'THE BODY IN FLIGHT',title:'Preventing Hypothermia',fx:'dip',scene:{mode:'cruise',sky:'night',dim:1},html:()=>two(acr([['C','Cover','Wear proper clothing for the weather and keep extra clothing available.'],['O','Overexertion','Take rest breaks to warm up; avoid soaking your clothes with sweat.'],['L','Layers','Three layers: outer blocks wind and water, middle insulates, inner wicks moisture.'],['D','Dry','Replace wet clothing immediately.']]),fig(['48_0']))});
/* 49-50 alcohol and drugs */
add({sec:6,kick:'14 CFR 91.17',title:'Alcohol and Drugs',fx:'flash',scene:{mode:'leans',panel:1,hyp:.2,dim:1,e:.5},html:()=>two(cols([['Effects',['Impairs judgement','Decreases sense of responsibility','Affects coordination','Constricts visual field','Diminishes memory','Reduces reasoning ability','Lowers attention span']],['Under the Influence',['Cannot fly within 8 hours of drinking','Alcohol concentration of 0.04 or greater','Under the influence']]]),`<div class="wg in d4" style="max-width:640px"><h4>BOTTLE TO THROTTLE · 8-HOUR CHECK</h4><label class="sl"><span>Hours since last drink</span><input type="range" data-k="h" min="0" max="16" step=".5" value="6"><output data-o="h"></output></label><div class="gonogo" data-g>–</div><div style="font-size:21px;line-height:1.4;color:#c9d2df">Meeting 8 hours is not enough by itself: 91.17 also bars flying while under the influence or with an alcohol concentration of 0.04 or more.</div></div>`),
  init(el){const r=el.querySelector('[data-k=h]'),g=el.querySelector('[data-g]');const up=()=>{const h=+r.value;el.querySelector('[data-o=h]').textContent=h+' h';const ok=h>=8;g.classList.toggle('go',ok);g.textContent=ok?'8 HOURS MET':'NO-GO · '+(8-h)+' H TO WAIT';window.WX&&WX.tick()};r.oninput=up;up()}});
add({sec:6,kick:'14 CFR 91.17 · AIM 8-1-1',title:'Bottle to Throttle: Work the Timeline',fx:'dip',added:true,scene:{mode:'cruise',dim:1,e:.4},
  nt:'Worked example. 14 CFR 91.17(a), quoted from the eCFR: no person may act or attempt to act as a crewmember of a civil aircraft (1) within 8 hours after the consumption of any alcoholic beverage; (2) while under the influence of alcohol; (3) while using any drug that affects the person\'s faculties in any way contrary to safety; or (4) while having an alcohol concentration of 0.04 or greater in a blood or breath specimen. AIM 8-1-1: as little as one ounce of liquor, one bottle of beer or four ounces of wine can impair flying skills, and the alcohol is detectable in the breath and blood for at least 3 hours; a pilot may still be under the influence 8 hours after a moderate amount, so allow at least 12 to 24 hours between bottle and throttle, depending on the amount consumed. The 0.04 test result is a teaching scenario. The point: the 8-hour clock is only one of four conditions, and 0.04 itself is already prohibited (or greater). Ask the learner to predict the verdict before you reveal step 5.',
  html:()=>`<div class="bd" style="gap:16px"><div class="lrn-panel in d1">${TL}</div><div class="in d3">${wxT([
    ['Last drink','Friday night, the last beer is finished','22:00'],
    ['8-hour rule','91.17(a)(1): “within 8 hours after the consumption of any alcoholic beverage”. 22:00 + 8 h','06:00 ✓'],
    ['0.04 limit','91.17(a)(4): “alcohol concentration of 0.04 or greater”. A test at 06:45 reads 0.04, and 0.04 ≥ 0.04','<span class="bad">✗ 0.04</span>'],
    ['AIM advice','8-1-1: allow at least 12 to 24 h. 22:00 + 12 h; 22:00 + 24 h','10:00 · 22:00'],
    ['07:00 departure','Clock met, but 91.17(a)(4) is not: 0.04 or greater is prohibited','NO-GO']],
    '14 CFR 91.17(a), eCFR; AIM 8-1-1. The 0.04 reading is a teaching scenario.','sm nogo')}</div></div>`});
add({sec:6,kick:'AI.II.A.K2 · 14 CFR',title:'Alcohol and Drug Regulations',fx:'dip',added:true,scene:{mode:'cruise',dim:1,e:.4},
  nt:'AI.II.A.K2, regulations regarding use of alcohol and drugs, quoted from the eCFR (current to 12/18/2026). 14 CFR 91.17(a): no person may act or attempt to act as a crewmember of a civil aircraft (1) within 8 hours after the consumption of any alcoholic beverage; (2) while under the influence of alcohol; (3) while using any drug that affects the person\'s faculties in any way contrary to safety; or (4) while having an alcohol concentration of 0.04 or greater in a blood or breath specimen. 91.17(b): except in an emergency, no pilot may allow a person who appears to be intoxicated or under the influence of drugs (except a medical patient under proper care) to be carried. 91.17(c): a crewmember must, on request of a law enforcement officer, submit to an alcohol test, and on FAA request furnish the results of tests taken within 4 hours after acting as a crewmember. 91.19(a): no person may operate a civil aircraft within the United States with knowledge that narcotic drugs, marihuana, and depressant or stimulant drugs or substances are carried (unless authorized under Federal or State statute). 61.15(a): a drug conviction is grounds for denial of an application for up to 1 year, or suspension or revocation. 61.15(b): committing an act prohibited by 91.17(a) or 91.19(a) is grounds for the same. 61.15(c) to (f): a motor vehicle action (alcohol or drug driving conviction, or a license cancellation, suspension, revocation or denial for that cause) must be reported in writing to the FAA Civil Aviation Security Division (AMC-700) not later than 60 days after it; two motor vehicle actions within 3 years, or failing to report, are grounds for denial, suspension or revocation. 61.16: refusing an alcohol test requested under 91.17(c), or refusing to furnish or release the results, is grounds for the same. 61.53: no acting as PIC or required crewmember while knowing or having reason to know of a medical condition, or while taking medication or receiving treatment, that makes the pilot unable to meet the requirements of the required medical certificate.',
  html:()=>`<div class="bd">${cols([['14 CFR 91.17 · 91.19',['(a) No crewmember within 8 hours of drinking, under the influence, on a drug contrary to safety, or at 0.04 or greater','(b) Do not carry a person who appears intoxicated or drugged, except in an emergency or a medical patient under proper care','(c) Submit to a law enforcement alcohol test; give the FAA test results on request','91.19: no operating with knowledge that unauthorized drugs are carried']],['14 CFR 61.15 · 61.16',['Drug conviction, or a 91.17(a) / 91.19(a) violation: grounds for denial (up to 1 year), suspension or revocation','Report each motor vehicle action (alcohol or drug) to the FAA in writing within 60 days','Two motor vehicle actions within 3 years, or not reporting one: same grounds','Refusing an alcohol test or the results (61.16): same grounds']],['14 CFR 61.53',['(a) Medical certificate holder: no acting as PIC or required crewmember with a known medical condition that fails your medical standards','Same while taking medication or treatment that fails them','(b) No medical certificate required: not with a known condition that makes you unable to operate the aircraft safely']]])}</div>`});
add({sec:6,kick:'14 CFR 61.53 · 14 CFR 91.17',title:'Medication',fx:'dip',ntAdd:'Sources for this slide (AI.II.A.K3): PHAK pp. 17-16 to 17-18 and AIM 8-1-1c. Many medications (tranquilizers, sedatives, strong pain relievers, cough suppressants) impair judgment, memory, alertness, coordination, vision and the ability to make calculations; antihistamines, blood pressure drugs, muscle relaxants and agents for diarrhea and motion sickness have side effects that impair the same functions. OTC antihistamines and decongestants can cause drowsiness and cognitive deficits; diphenhydramine (e.g., Benadryl) has a prolonged half-life. Any medication that depresses the nervous system makes a pilot more susceptible to hypoxia. PHAK: wait at least 48 hours after the first dose of any new medication, OTC or prescribed, and at least five maximal dosing intervals after a medication with potentially adverse side effects (a 5 to 6 hour interval means 30 hours). The safest rule is not to fly as a crewmember while taking any medication, unless approved to do so by the FAA; if in doubt, consult an AME.',scene:{mode:'cruise',dim:1},html:()=>two(cols([['Regulations',['14 CFR 61.53','14 CFR 91.17']],['Can Impair',['Judgment','Memory','Alertness','Coordination','Vision']]])+rmk('The safest rule: do not fly as a crewmember while taking any medication, unless approved to do so by the FAA. If in doubt, consult an AME.'),fig(['50_0']))});
add({sec:6,kick:'AI.II.A.K3 · PHAK CH. 17',title:'Over-the-Counter Medications',fx:'dip',added:true,scene:{mode:'cruise',dim:1},
  nt:'AI.II.A.K3, effects of over-the-counter medications. PHAK pp. 17-16 to 17-18: some of the most commonly used OTC drugs, antihistamines and decongestants, can cause noticeable adverse side effects, including drowsiness and cognitive deficits. Medications containing diphenhydramine (e.g., Benadryl) cause drowsiness and have a prolonged half-life, so the side effects last longer. OTC analgesics such as aspirin, acetaminophen and ibuprofen have few side effects when taken in the correct dosage, and flying usually is not restricted. Any medication that depresses the nervous system, such as a sedative, tranquilizer or antihistamine, can make a pilot more susceptible to hypoxia. For any new medication, OTC or prescribed, wait at least 48 hours after the first dose before flying; after any medication with potentially adverse side effects (sedating or dizziness), wait at least five maximal dosing intervals (a 5 to 6 hour interval means 30 hours). Do not take unnecessary or elective medications; unless prescribed, do not take more than one drug at a time, and never mix drugs with alcohol. The medical condition being treated may itself be disqualifying.',
  html:()=>`<div class="bd">${cols([['Common OTC Drugs',['Antihistamines and decongestants: drowsiness and cognitive deficits','Diphenhydramine (e.g., Benadryl): drowsiness, long-lasting','Aspirin, acetaminophen, ibuprofen: few side effects at the correct dose']],['Before You Fly',['New medication, OTC or prescribed: wait at least 48 hours after the first dose','Side effects possible: wait at least five maximal dosing intervals (5 to 6 h interval = 30 h)','Nervous-system depressants make you more susceptible to hypoxia']],['Also Consider',['Do not take unnecessary or elective medications','Never mix drugs with alcohol','The condition being treated may itself be disqualifying']]])}</div>`});
/* 51-59 ADM and risk */
add({sec:7,kick:'AI.II.A.K4',title:'ADM, CRM & SRM',fx:'beacon',ntAdd:'Sources: PHAK p. 2-1 (ADM is a systematic approach to the mental process used by pilots to consistently determine the best course of action in response to a given set of circumstances), p. 2-4 (while CRM focuses on pilots operating in crew environments, many of the concepts apply to single-pilot operations; SRM definition; SRM includes ADM, risk management, task management, automation management, CFIT awareness and situational awareness; the use of available resources such as autopilot and ATC replicates the principles of CRM) and the PHAK glossary (CRM: the application of team management concepts in the flight deck environment).',scene:{mode:'cruise',panel:1,dim:1,e:.45},html:()=>`<div class="bd">${`<div class="cols" style="grid-template-columns:1fr 1fr">`}<div class="colc in d2"><h4>Aeronautical Decision-Making (ADM)</h4><p style="margin:0;font-size:.9em;line-height:1.35">A systematic approach to the mental process used by pilots to consistently determine the best course of action in response to a given set of circumstances.</p></div><div class="colc in d4"><h4>CRM vs. SRM</h4>${pts(['<b>Crew Resource Management (CRM):</b> the application of team management concepts in the flight deck environment; it focuses on pilots operating in crew environments.','<b>Single-Pilot Resource Management (SRM):</b> the art and science of managing all the resources (on board and from outside sources) available to a single pilot, before and during flight, to ensure the successful outcome of the flight. Autopilot and ATC replicate the principles of CRM.'])}</div></div></div>`});
add({sec:7,kick:'ADM',title:'PAVE Checklist',fx:'hold',scene:{mode:'cruise',dim:1,e:.45},html:()=>two(acr([['P','Pilot'],['A','Airplane'],['V','enVironment'],['E','External Pressure']],{check:1})+`<div class="gonogo in d6">0 / 4 CHECKED</div>`,fig(['52_0']))});
add({sec:7,kick:'ADM',title:'IMSAFE Checklist',fx:'dip',scene:{mode:'cruise',dim:1,e:.45},html:()=>two(acr([['I','Illness','Symptoms?'],['M','Medication','Taking any?'],['S','Stress','Acute or chronic?'],['A','Alcohol','Been drinking? 91.17?'],['F','Fatigue','Acute or chronic?'],['E','Emotion','Emotionally upset?']],{check:1,cols:2})+`<div class="gonogo in d6">0 / 6 CHECKED</div>`,fig(['53_0']))});
add({sec:7,kick:'ADM',title:'Personal Minimums',fx:'taxi',scene:{mode:'cruise',dim:1},html:()=>`<div class="bd"><div class="pic" style="flex:1">${fig(['54_0'])}</div></div>`});
add({sec:7,kick:'ADM',title:'Flight Risk Assessment Tool (FRAT)',fx:'dip',scene:{mode:'cruise',dim:1},html:()=>`<div class="bd"><div class="pages" style="grid-template-columns:1fr 1fr">${['55_0','55_1'].map((p,i)=>`<div class="in d${i*2+2}">${fig([p])}</div>`).join('')}</div></div>`});
add({sec:7,kick:'ADM',title:'Hazardous Attitudes',fx:'flash',scene:{mode:'leans',dim:1,e:.55},html:()=>two(pts(['Attitudes affect the quality of decisions.','Five hazardous attitudes can interfere with the ability to make sound decisions.','They contribute to poor judgement.','Neutralize them: recognize the thought, label it as hazardous, then state the antidote.']),fig(['56_0']))});
add({sec:7,kick:'AI.II.A.R3',title:'Situational Awareness & Distractions',ntAdd:'Sources: AIH FAA-H-8083-9B pp. 1-13 (obstacles to maintaining situational awareness: fatigue, stress or work overload cause fixation on a single item; distractions divert attention from monitoring the instruments or scanning outside; many begin as a minor problem such as a gauge not reading correctly) and 1-25 (plan, prioritize and sequence tasks; in an emergency the first priority is to fly the aircraft and maintain a safe airspeed; when overloaded: stop, think, slow down and prioritize); PHAK p. 2-24; PHAK p. 17-10 (rely on the flight instruments and disregard sensory perceptions).',fx:'taxi',scene:{mode:'cruise',panel:1,dim:1,e:.5},html:()=>`<div class="bd"><div class="col" style="max-width:1400px">${pts(['<b>Distractions</b> divert attention from monitoring the instruments or scanning outside. Many begin as a minor problem, like a gauge not reading correctly, and end in an accident when the pilot stops controlling the aircraft.','<b>Task prioritization:</b> plan, prioritize and sequence tasks to avoid overload. In an emergency, the first priority is to fly the aircraft and maintain a safe airspeed.','<b>Loss of situational awareness:</b> fatigue, stress and work overload make a pilot fixate on one item. When overloaded: stop, think, slow down, and prioritize.','<b>Disorientation:</b> recognize it, disregard the sensations, and rely on the flight instruments.'])}</div></div>`});
add({sec:7,kick:'AI.II.A.R4',title:'Confirmation & Expectation Bias',ntAdd:'Sources: Risk Management Handbook FAA-H-8083-2A pp. 6-2 and 6-3. Expectation bias: a pilot\'s erroneous assessment may persist even though it is wrong and despite available evidence. Example: in January 2014 a Boeing 737 landed at the wrong airport in Branson, Missouri, at night; the crew expected the visually identified airport was the destination and did not reference flight deck displays to verify it. Confirmation bias: when presented with conflicting information, some pilots suppress it if it does not fit the expectation rather than triggering an internal uh-oh. Fatigue tends to stop pilots from taking extra steps to verify perceived reality and increases susceptibility to both. Expectation bias often occurs while taxiing: the clearance is perceived as expected rather than as given.',fx:'dip',scene:{mode:'cruise',dim:1,e:.5},html:()=>`<div class="bd"><div class="col" style="max-width:1400px">${pts(['<b>Expectation bias:</b> an erroneous assessment persists even though it is wrong and despite evidence of the error, e.g., perceiving a taxi clearance as expected rather than as given.','<b>Confirmation bias:</b> when information conflicts with the expectation, the pilot suppresses it rather than triggering an internal “uh-oh.”','Either can keep a pilot on a plan despite clues that the situation is not as perceived. Fatigue increases the susceptibility.','Manage them: take the extra step to verify, e.g., confirm the airport and runway on the flight deck displays, and read the clearance as given.'])}</div></div>`});
add({sec:7,kick:'SRM',title:'Use All Available Resources',fx:'hold',scene:{mode:'orbit',dim:1,e:.6},html:()=>two(cols([['Internal Resources',['Autopilot: reduces workload','Other passengers: can scan for traffic']],['External Resources',['ATC','FSS','GUARD (121.5): emergency frequency: emergency assistance']]]),fig(['59_0','59_1']))});

/* speaker notes: original slides keep their notes in order; added slides carry their own */
{let k=0;S.forEach(s=>{if(!s.added){k++;s.nt=(window.NOTES[k]||'')+(s.ntAdd?'\n\n'+s.ntAdd:'')}})}
S.forEach((s,i)=>{s.n=i+1;s.part=SEC[s.sec][0];s.type=s.type||'fig';if(!s.fx)s.fx='taxi';const i0=s.init;s.init=(el,k)=>{wireCommon(el,k);i0&&i0(el,k)}});

/* ---------- deck engine ---------- */
(function(){
const stage=document.getElementById('stage'),vp=document.getElementById('vp'),fxl=document.getElementById('fx');
let cur=-1,curEl=null,kill=[],pend=null;
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`scale(${k})`;stage.style.left=((innerWidth-1920*k)/2)+'px';stage.style.top=((innerHeight-1080*k)/2)+'px'}
addEventListener('resize',fit);fit();
function ctx(){return{every:(ms,f)=>{const i=setInterval(f,ms);kill.push(()=>clearInterval(i))},after:(ms,f)=>{const i=setTimeout(f,ms);kill.push(()=>clearTimeout(i))},
  raf:f=>{let on=true,id;const go=t=>{if(!on)return;f(t);id=requestAnimationFrame(go)};id=requestAnimationFrame(go);kill.push(()=>{on=false;cancelAnimationFrame(id)})},
  on:(el,ev,f)=>{el.addEventListener(ev,f);kill.push(()=>el.removeEventListener(ev,f))}}}
function head(sl){return`<div class="hd in">${sl.kick?`<span class="kk">${esc(sl.kick)}</span>`:''}${sl.ref?`<span class="ref">${esc(sl.ref)}</span>`:''}<span class="md">${esc(sl.part)}</span></div><h2 class="t">${esc(sl.title)}</h2>`}
function build(i){const sl=S[i],el=document.createElement('section');
  el.className='s ty-'+sl.type+(sl.type!=='title'&&sl.type!=='mos'&&sl.type!=='live'?' content':'');el.style.setProperty('--acc',SEC[sl.sec][1]);
  el.setAttribute('aria-label',`Slide ${i+1}: ${sl.title}`);
  el.innerHTML=(sl.type==='title'||sl.type==='mos'?'':head(sl))+sl.html()+(i>0?`<div class="pg"><b>${String(i+1).padStart(2,'0')}</b> / ${S.length}</div>`:'');
  return el}
function fitBody(el){const bd=el.querySelector('.bd');if(!bd)return;let fs=34;bd.style.fontSize=fs+'px';
  el.querySelectorAll('.pic>.frame img').forEach(im=>{const pic=im.closest('.pic');const extra=(pic.querySelector('.thumbs')?90:0)+(pic.querySelector('.cap')?40:0);const H=Math.max(240,pic.clientHeight-extra-30)-24,W=pic.clientWidth-24,iw=+im.getAttribute('width'),ih=+im.getAttribute('height');const s=Math.min(W/iw,H/ih);im.style.maxHeight='none';im.style.width=Math.round(iw*s)+'px';im.style.height=Math.round(ih*s)+'px'});
  const f0=fs,ov=()=>bd.scrollHeight>bd.clientHeight+30;while(ov()&&fs>17){fs-=1;bd.style.fontSize=fs+'px'}if(ov())bd.style.fontSize=f0+'px'}
function setup(el,i,k){const sl=S[i],sc=sl.scene||{};
  const open=src=>{lbImg.src=src;lb.classList.add('on')};
  el.querySelectorAll('.frame').forEach(f=>{k.on(f,'click',e=>{e.stopPropagation();open(f.dataset.src)});k.on(f,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();open(f.dataset.src)}});
    if(!RM){k.on(f,'pointermove',e=>{const r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;f.style.transform=`rotateY(${x*9}deg) rotateX(${-y*7}deg) translateZ(10px)`});k.on(f,'pointerleave',()=>f.style.transform='')}});
  el.querySelectorAll('.mos div,[data-big]').forEach(d=>k.on(d,'click',e=>{e.stopPropagation();open(d.dataset.src||d.dataset.big)}));
  const swap=(f,src,w,h)=>{const im=f.querySelector('img');im.setAttribute('width',w);im.setAttribute('height',h);im.src=src;f.dataset.src=src;f.classList.remove('reveal');void f.offsetWidth;f.classList.add('reveal');fitBody(el);window.WX&&WX.tick()};
  el.querySelectorAll('.thumbs button[data-sw]').forEach((b,j)=>k.on(b,'click',e=>{e.stopPropagation();const pic=b.closest('.pic');pic.querySelectorAll('.thumbs button').forEach(x=>x.classList.toggle('on',x===b));swap(pic.querySelector('.frame'),b.dataset.sw,b.dataset.w,b.dataset.h);el.querySelectorAll('[data-lsw]').forEach((l,m)=>l.classList.toggle('on',m===j))}));
  el.querySelectorAll('[data-lsw]').forEach(l=>{const go2=e=>{e.stopPropagation();const b=el.querySelectorAll('.thumbs button[data-sw]')[+l.dataset.lsw];b&&b.click()};k.on(l,'click',go2);k.on(l,'keydown',e=>{if(e.key==='Enter'||e.key===' ')go2(e)})});
  
  if(sl.init)sl.init(el,k);
  fitBody(el);if(document.fonts)document.fonts.ready.then(()=>{if(curEl===el)fitBody(el)});k.after(900,()=>fitBody(el));
}
function notes(i){const sl=S[i],n=sl.nt||'',box=document.getElementById('notes');
  box.innerHTML=`<h4>SPEAKER NOTES · SLIDE ${i+1} · ${esc(sl.title)}</h4>`+(n?n.split(/\n+/).filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join(''):'<p style="color:#8f9bad">No notes on this slide.</p>')}
const bar=document.getElementById('bar');
SEC.forEach(([m,c],j)=>{const i=document.createElement('i');i.style.setProperty('--f',S.filter(s=>s.sec===j).length);i.style.setProperty('--c',c);i.title=m;bar.appendChild(i)});
function go(n,dir){
  n=Math.max(0,Math.min(S.length-1,n));if(n===cur)return;
  if(pend){const p=pend;pend=null;p()}
  dir=dir||(n>cur?1:-1);kill.forEach(f=>f());kill=[];
  const old=curEl,el=build(n);stage.appendChild(el);
  const fx=RM||!old?'none':(dir<0?(S[n].fx==='dip'?'dip':'back'):(S[n].fx||'taxi'));
  cur=n;curEl=el;
  try{if(location.hash!=='#s'+(n+1))history.replaceState(null,'','#s'+(n+1))}catch(e){}
  [...bar.children].forEach((b,j)=>{b.classList.toggle('on',j===S[n].sec);b.classList.toggle('past',j<S[n].sec)});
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
  if(fx==='beacon'){const o=document.createElement('div');o.style.cssText='position:absolute;left:960px;top:540px;width:4400px;height:4400px;margin:-2200px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 290deg,#ffffff10 300deg,#ffe0eecc 330deg,#e0659b66 345deg,transparent 360deg)';
    fxl.appendChild(o);an(o,[{transform:'rotate(-40deg)',opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{transform:'rotate(300deg)',opacity:0}],{duration:1300,easing:'linear'});
    an(a,[{opacity:1},{opacity:0}],{duration:700});
    fin(an(b,[{opacity:0,transform:'scale(1.03)'},{opacity:0,offset:.35},{opacity:1,transform:'none'}],{duration:1300}));return}
  if(fx==='rush'){const c=document.createElement('canvas');c.width=1920;c.height=1080;c.style.cssText='position:absolute;inset:0';const g=c.getContext('2d');
    for(let i=0;i<220;i++){const t=Math.random()*Math.PI*2,r0=60+Math.random()*300,r1=r0+300+Math.random()*900;g.strokeStyle=['#fff','#e0659b','#b98cff','#5fd3ff'][i%4];g.globalAlpha=.25+Math.random()*.5;g.lineWidth=1+Math.random()*3;g.beginPath();g.moveTo(960+Math.cos(t)*r0,540+Math.sin(t)*r0*.6);g.lineTo(960+Math.cos(t)*r1,540+Math.sin(t)*r1*.6);g.stroke()}
    fxl.appendChild(c);an(c,[{transform:'scale(.5)',opacity:0},{opacity:1,offset:.4},{transform:'scale(2.2)',opacity:0}],{duration:1000,easing:'ease-in'});
    an(a,[{transform:'none',opacity:1},{transform:'scale(1.35)',opacity:0}],{duration:600,easing:'ease-in'});
    fin(an(b,[{transform:'scale(.82)',opacity:0},{opacity:0,offset:.4},{transform:'none',opacity:1}],{duration:1000}));return}
  if(fx==='fog'){const o=document.createElement('div');o.style.cssText='position:absolute;inset:-200px;background:radial-gradient(40% 30% at 30% 40%,#c9d0d8,transparent 70%),radial-gradient(45% 35% at 70% 60%,#aeb6c0,transparent 70%),radial-gradient(60% 50% at 50% 50%,#8d96a2,transparent 80%)';
    fxl.appendChild(o);an(o,[{opacity:0,transform:'translateX(-80px)'},{opacity:.95,offset:.5},{opacity:0,transform:'translateX(80px)'}],{duration:1600,easing:'ease-in-out'});
    an(a,[{opacity:1},{opacity:0}],{duration:800});
    fin(an(b,[{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:1600}));return}
  if(fx==='flash'){const o=document.createElement('div');o.style.cssText='position:absolute;inset:0;background:radial-gradient(70% 70% at 50% 45%,#ffffff,#ffd6e6aa 45%,#ff4f6d00 80%)';
    fxl.appendChild(o);an(o,[{opacity:0},{opacity:.85,offset:.08},{opacity:.12,offset:.2},{opacity:.6,offset:.3},{opacity:0}],{duration:950,easing:'linear'});
    an(a,[{opacity:1},{opacity:0}],{duration:240,easing:'linear'});
    fin(an(b,[{opacity:0,filter:'brightness(2)'},{opacity:0,offset:.25},{opacity:1,filter:'brightness(1)'}],{duration:1100}));return}
  an(a,[{opacity:1},{opacity:0}],{duration:280});
  fin(an(b,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:560}));
}
const lb=document.getElementById('lb'),lbImg=lb.querySelector('img');lb.addEventListener('click',()=>lb.classList.remove('on'));
const ovg=document.getElementById('ovg');
function buildOv(){ovg.innerHTML=S.map((s,i)=>`<button data-i="${i}" style="--c:${SEC[s.sec][1]}"><span class="n">${String(i+1).padStart(2,'0')} · ${esc(s.part)}</span><span class="h">${esc(s.title)}</span></button>`).join('')}
function markOv(){ovg.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',i===cur))}
ovg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;toggle('ov',false);go(+b.dataset.i)});
function toggle(id,v){document.getElementById(id).classList.toggle('on',v)}
function tog(id){document.getElementById(id).classList.toggle('on')}
function full(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else document.exitFullscreen()}catch(e){}}
addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')){if(e.key==='Escape')e.target.blur();else return}
  const k=e.key;
  if(lb.classList.contains('on')&&(k==='Escape'||k==='v'||k==='V')){lb.classList.remove('on');return}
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
vp.addEventListener('touchend',e=>{if(tx==null||e.target.closest('[data-yoke]'))return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)go(cur+(d<0?1:-1));tx=null});
addEventListener('pointermove',e=>{const s=document.getElementById('spot');s.style.setProperty('--mx',e.clientX+'px');s.style.setProperty('--my',e.clientY+'px')},{passive:true});
window.DECK={go,S,start(){buildOv();const m=/^#s(\d+)$/.exec(location.hash);go(m?(+m[1]-1):0);const t=document.getElementById('toast');setTimeout(()=>t.style.opacity=0,5200)}};
addEventListener('hashchange',()=>{const m=/^#s(\d+)$/.exec(location.hash);if(m&&+m[1]-1!==cur)go(+m[1]-1)});
})();

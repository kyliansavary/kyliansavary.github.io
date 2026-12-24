{
/* ======================================================================
   CFI Area I, Task C: Course Development, Lesson Plans, and Classroom Training Techniques
   Deck engine + slides. Visual idea: the drafting table (blueprint sheets, title blocks, revision bubbles).
   ====================================================================== */
const S = [];
const NOTES = window.__NOTES || {};
const TASK = 'AREA I · TASK C';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts = (a, cls='') => `<ul class="pts ${cls}">${a.map((x,i)=>`<li class="in d${Math.min(i+1,8)}">${x}</li>`).join('')}</ul>`;
const card = (h,p,d=1,hc='y',extra='') => `<div class="card in d${d}" ${extra}><h3 class="${hc}">${h}</h3><p>${p}</p></div>`;
/* compact card for denser sheets */
const cardS = (h,p,d=1,hc='y') => `<div class="card in d${d}" style="padding:16px 24px"><h3 class="${hc}" style="font-size:31px;margin-bottom:6px">${h}</h3><p style="font-size:26px;line-height:1.34">${p}</p></div>`;
const svg = (vb, inner, extra='') => `<svg viewBox="${vb}" ${extra} preserveAspectRatio="xMidYMid meet">${DEFS}${inner}</svg>`;
const ma = t => `<span class="ma">memory aid: ${t}</span>`;
const DEFS = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8fd6ff"/></marker>
<marker id="ahy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffd84d"/></marker>
<pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V14" stroke="#8fd6ff" stroke-opacity=".28" stroke-width="3"/></pattern>
<pattern id="hatchy" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V14" stroke="#ffd84d" stroke-opacity=".35" stroke-width="3"/></pattern></defs>`;
const T = (x,y,t,o={}) => `<text x="${x}" y="${y}" fill="${o.c||'#eef5ff'}" font-size="${o.s||24}" font-weight="${o.w||600}" text-anchor="${o.a||'middle'}" font-family="${o.f||'JetBrains Mono,monospace'}" ${o.x||''}>${t}</text>`;
const L = (x1,y1,x2,y2,c='#8fd6ff',w=2.5,da='',m='') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none"${da?` stroke-dasharray="${da}"`:''}${m?` marker-end="url(#${m})"`:''}/>`;
/* dimension line with arrowheads both ends and a label */
const dim = (x1,y,x2,label,c='#8fd6ff') => `<g>${L(x1,y-14,x1,y+14,c,1.5)}${L(x2,y-14,x2,y+14,c,1.5)}<path d="M${x1+2} ${y}L${x2-2} ${y}" stroke="${c}" stroke-width="2" marker-start="url(#ah)" marker-end="url(#ah)"/>${T((x1+x2)/2,y-12,label,{s:18,c})}</g>`;
/* a drawn block of learning */
const blk = (x,y,w,h,label,o={}) => `<g ${o.id?`id="${o.id}"`:''} ${o.cls?`class="${o.cls}"`:''} ${o.st?`style="${o.st}"`:''}><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill||'url(#hatch)'}" stroke="${o.c||'#8fd6ff'}" stroke-width="3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0a2142" opacity=".55"/>${T(x+w/2,y+h/2+8,label,{s:o.s||22,c:o.tc||'#eef5ff',f:'Barlow Condensed,sans-serif',w:700})}</g>`;
const idx = id => S.findIndex(s=>s.from===id);
/* exact FAA-S-ACS-25 (Nov. 2023) Area I Task C element wording, shown in the kicker of every slide that teaches it */
const ACS = {
 K1a:'Teaching, including: a. Process', K1b:'Teaching, including: b. Essential skills', K2:'Course of training.',
 K3a:'Preparation of a lesson, including: a. Training objectives and completion standards', K3b:'Preparation of a lesson, including: b. Performance-based objectives',
 K3c:'Preparation of a lesson, including: c. Importance of Airman Certification Standards (ACS) in aviation training curricula', K3d:'Preparation of a lesson, including: d. Decision-based objectives',
 K4:'Organization of material.', K5a:'Training delivery methods, including: a. Lecture', K5b:'Training delivery methods, including: b. Discussion', K5c:'Training delivery methods, including: c. Guided discussion',
 K5d:'Training delivery methods, including: d. Cooperative or group learning', K5e:'Training delivery methods, including: e. Demonstration-performance', K5f:'Training delivery methods, including: f. Drill and practice',
 K6:'Electronic learning (e-Learning).', K7a:'Instructional aids and training technologies, including: a. Characteristics of effective instructional aids', K7b:'Instructional aids and training technologies, including: b. Reasons for use',
 K7c:'Instructional aids and training technologies, including: c. Guidelines for use', K7d:'Instructional aids and training technologies, including: d. Types', K8:'Integrated flight instruction.', K9:'Problem-based instruction.',
 K10a:'Planning instructional activity, including: a. Blocks of learning', K10b:'Planning instructional activity, including: b. Training syllabus', K10c:'Planning instructional activity, including: c. Lesson plans',
 R1:'Selection of teaching method.', S1:'Prepare an instructional lesson plan using teaching methods and materials appropriate for Task and learner characteristics, including:',
 S1a:'a. Aeronautical knowledge ground lesson applicable for a classroom', S1b:'b. Maneuver introduction and ground lesson' };
(function(){ const st=document.createElement('style'); st.textContent='.kick .tx{display:flex;flex-direction:column;gap:2px;font-size:20px;letter-spacing:.01em;max-width:1560px}.acsel b{color:#ffd84d;font-weight:700;margin-right:6px}.figi{background:#fff;border:2px solid #8fd6ff88;border-radius:6px;padding:10px;display:block;max-width:100%;max-height:100%;object-fit:contain}.figc{font-size:19px;color:#9db6d6;margin-top:8px;font-family:"JetBrains Mono",monospace}.figc b{color:#eef5ff}.tbl{border-collapse:collapse;width:100%;font-size:21px}.tbl th{font-family:"Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#ffd84d;text-align:left;padding:10px 16px;border-bottom:2px solid #8fd6ff88;font-size:24px}.tbl td{padding:7px 14px;border-bottom:1px solid #8fd6ff33;vertical-align:top;line-height:1.3;color:#dbe8f8}.tbl td:first-child{color:#fff;font-weight:700;white-space:nowrap}.tbl td.p{font-family:"JetBrains Mono",monospace;font-size:17px;color:#9db6d6;white-space:nowrap}'; document.head.appendChild(st); })();
/* ---------- learning blocks: styles copied from maneuvers/_deck/deck.css (LEARNING BLOCKS) and the shared sprite, injected here because this deck does not load deck.css ---------- */
const LRN_CSS="/* ======================================================================\n   LEARNING BLOCKS.\n   New classes only: .check .recap .wx .chartpath .ce .lrn-defs .acg, text helpers .lift .drag .weight .thrust .path, and colour tokens.\n   Nothing above this line was changed.\n   ====================================================================== */\n/* force colours: lift cyan, drag magenta, weight amber, thrust green; flight path light blue on any slide that shows forces */\n:root{--lift:#26dcf2;--drag:#ff4fd8;--weight:#ffb21e;--thrust:#3dff8f;--path:#9fd3ff}\n.lift{color:var(--lift)}.drag{color:var(--drag)}.weight{color:var(--weight)}.thrust{color:var(--thrust)}.path{color:var(--path)}\n/* shared SVG sprite (markers + airplane symbols), placed once per page; must not be display:none or markers vanish */\nsvg.lrn-defs{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}\n/* inline airplane icon: <svg class=\"acg\" viewBox=\"-32 -32 64 64\"><use href=\"#ac-top\" x=\"-32\" y=\"-32\" width=\"64\" height=\"64\"/></svg> */\nsvg.acg{display:inline-block;width:1.4em;height:1.4em;vertical-align:-.3em;overflow:visible;margin:0 .15em}\n\n/* ---------- .check: check-yourself card (native details/summary; works without JS and in print) ---------- */\ndetails.check{display:block;background:#04121acc;border:1.5px dashed #26dcf288;border-radius:14px;padding:16px 24px 18px;max-width:1400px;transition:border-color .3s,background .3s}\ndetails.check[open]{border-style:solid;border-color:#3dff8f88;background:#04140ccc}\ndetails.check>summary{display:block;list-style:none;cursor:pointer;position:relative;padding:26px 0 0 62px;min-height:44px;font-size:27px;line-height:1.35;color:#eef3f7}\ndetails.check>summary::-webkit-details-marker{display:none}\ndetails.check>summary::before{content:\"?\";position:absolute;left:0;top:4px;width:42px;height:42px;border-radius:50%;border:2px solid var(--cy);color:var(--cy);background:#000;font:700 24px/38px \"B612 Mono\",monospace;text-align:center;box-shadow:0 0 12px #26dcf244}\ndetails.check>summary::after{content:\"CHECK YOURSELF \\00B7  CLICK OR ENTER TO REVEAL\";position:absolute;left:62px;top:0;font:700 14px \"B612 Mono\",monospace;letter-spacing:.18em;color:#26dcf2aa;white-space:nowrap}\ndetails.check[open]>summary::before{content:\"\\2713\";border-color:var(--gn);color:#001a0a;background:var(--gn);box-shadow:0 0 12px #3dff8f66}\ndetails.check[open]>summary::after{content:\"CHECK YOURSELF \\00B7  ANSWER\";color:#3dff8faa}\ndetails.check>summary:hover::before{box-shadow:0 0 18px #26dcf2aa}\ndetails.check>summary:focus-visible{outline:3px solid var(--mg);outline-offset:6px;border-radius:6px}\ndetails.check>summary b{color:#fff}\ndetails.check>:not(summary){margin:12px 0 0 62px;font-size:24px;line-height:1.4;color:var(--gn);max-width:1250px}\ndetails.check>:not(summary) b{color:#fff}\n/* the answer keeps its space while closed, so opening it never moves the slide and the fit engine measures it */\ndetails.check::details-content{content-visibility:visible}\ndetails.check:not([open])>:not(summary){visibility:hidden}\ndetails.check.sm{padding:12px 18px 14px}\ndetails.check.sm>summary{font-size:22px;padding-left:54px;padding-top:24px}details.check.sm>summary::before{width:36px;height:36px;font-size:20px;line-height:32px}\ndetails.check.sm>summary::after{left:54px;font-size:13px}\ndetails.check.sm>:not(summary){margin-left:54px;font-size:21px}\n\n/* ---------- .recap: \"What you now know\" ---------- */\n.recap{display:flex;flex-direction:column;gap:28px;max-width:1500px}\n.recap>ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;counter-reset:rc}\n.recap>ol>li{counter-increment:rc;position:relative;padding:15px 24px 15px 88px;background:#0b1017e8;border:1px solid var(--ln);border-left:4px solid var(--gn);border-radius:12px;font-size:29px;line-height:1.3;color:#e3eaf1}\n.recap>ol>li::before{content:counter(rc,decimal-leading-zero);position:absolute;left:24px;top:15px;font:700 28px/1.3 \"B612 Mono\",monospace;color:var(--gn);text-shadow:0 0 10px #3dff8f66}\n.recap>ol>li b{color:#fff}\n.recap.two{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;align-items:start;max-width:none}\n.recap.sm>ol>li{font-size:24px;padding:11px 20px 11px 76px}.recap.sm>ol>li::before{font-size:23px;left:20px;top:11px}\n\n/* ---------- .wx: worked example, numbered steps (operation | result), final row highlighted, source line ---------- */\nfigure.wx{margin:0;max-width:1500px}\n.wx table{border-collapse:separate;border-spacing:0;width:100%;font-size:25px;counter-reset:wx;background:#0b1017e8;border:1px solid var(--ln);border-radius:14px;overflow:hidden}\n.wx thead th{font-family:\"Chakra Petch\",sans-serif;font-weight:600;text-align:left;color:#9fb0c2;font-size:20px;letter-spacing:.04em;padding:11px 18px;border-bottom:2px solid #2a3646;background:#0f141c}\n.wx tbody th,.wx tbody td{padding:13px 18px;border-bottom:1px solid #1b2430;vertical-align:middle;line-height:1.3;text-align:left}\n.wx tbody th{counter-increment:wx;position:relative;padding-left:70px;font-weight:700;color:#fff;width:28%}\n.wx tbody th::before{content:counter(wx);position:absolute;left:18px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:2px solid #3c4a5c;color:#9fb0c2;font:700 18px/30px \"B612 Mono\",monospace;text-align:center}\n.wx td.op{font-family:\"B612 Mono\",monospace;color:#cfd8e2;font-size:23px}\n.wx td.res{font-family:\"B612 Mono\",monospace;font-weight:700;color:var(--cy);text-align:right;white-space:nowrap;width:1%}\n.wx tbody tr:last-child>*{background:#3dff8f14;border-bottom:0}\n.wx tbody tr:last-child th{color:var(--gn)}\n.wx tbody tr:last-child th::before{border-color:var(--gn);background:var(--gn);color:#001a0a}\n.wx tbody tr:last-child td.res{color:var(--gn);font-size:30px;text-shadow:0 0 12px #3dff8f55}\n.wx figcaption{margin-top:10px;font-size:18px;color:#7d8898;line-height:1.35}\n.wx figcaption::before{content:\"SOURCE  \";font-family:\"B612 Mono\",monospace;color:#26dcf2aa;letter-spacing:.1em}\n.wx.sm table{font-size:21px}.wx.sm tbody th,.wx.sm tbody td{padding:9px 14px}.wx.sm tbody th{padding-left:60px}.wx.sm tbody th::before{left:14px;width:30px;height:30px;font-size:16px;line-height:26px}.wx.sm td.op{font-size:20px}.wx.sm tbody tr:last-child td.res{font-size:25px}\n\n/* ---------- .chartpath: annotated POH chart redraw (SVG) ---------- */\nsvg.chartpath{display:block;width:100%;height:auto;overflow:visible}\nsvg.chartpath text{font-family:B612,sans-serif}\n.chartpath .panel{fill:#070b11;stroke:#2a3646;stroke-width:1.5}\n.chartpath .grid{stroke:#1a2330;stroke-width:1;fill:none}\n.chartpath .grid.maj{stroke:#263142}\n.chartpath .axis{stroke:#5b6878;stroke-width:2;fill:none}\n.chartpath .curve{stroke:#5f7186;stroke-width:1.6;fill:none}\n.chartpath .curve.ref{stroke:#8d9aab;stroke-dasharray:7 6}\n.chartpath .tk{fill:#8d9aab;font:500 15px \"B612 Mono\",monospace}\n.chartpath .ttl{fill:#cfd8e2;font-size:17px;font-weight:700}\n.chartpath .rd{fill:none;stroke:var(--weight);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;marker-end:url(#lrn-arw-am);filter:drop-shadow(0 0 4px #ffb21e88)}\n.chartpath .dot{fill:var(--weight)}\n.chartpath .pill circle{fill:var(--weight)}\n.chartpath .pill .n{fill:#1a1000;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill rect{fill:#000;stroke:var(--weight);stroke-width:1.5}\n.chartpath .pill .v{fill:#fff;font:700 17px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central}\n.chartpath .pill.fin circle{fill:var(--gn)}.chartpath .pill.fin rect{stroke:var(--gn)}.chartpath .pill.fin .v{fill:var(--gn)}\n/* optional: legs draw in order when the slide opens; give each .rd pathLength=\"1\" and style=\"--i:0\", \"--i:1\", ... */\n@keyframes lrnDraw{from{stroke-dashoffset:1;opacity:0}8%{opacity:1}to{stroke-dashoffset:0;opacity:1}}\n.s.on .chartpath .rd[pathLength]{stroke-dasharray:1 1;animation:lrnDraw .7s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(var(--i,0)*.55s + .3s)}\n@keyframes lrnFade{from{opacity:0}to{opacity:1}}\n.s.on .chartpath .pill[style*=\"--i\"]{animation:lrnFade .45s ease both;animation-delay:calc(var(--i,0)*.55s + .7s)}\n\n/* ---------- .ce: cause-and-effect diagram (SVG) ---------- */\nsvg.ce{display:block;width:100%;height:auto;overflow:visible}\nsvg.ce text{font-family:B612,sans-serif}\n.ce .nd rect{fill:#0b1017;stroke:#3a4656;stroke-width:1.5}\n.ce .nd text{fill:#eef3f7;font-size:22px;font-weight:700;text-anchor:middle;dominant-baseline:central}\n.ce .nd .sub{fill:#8d9aab;font-size:16px;font-weight:400}\n.ce .nd.lift rect{stroke:var(--lift)}.ce .nd.drag rect{stroke:var(--drag)}.ce .nd.weight rect{stroke:var(--weight)}.ce .nd.thrust rect{stroke:var(--thrust)}.ce .nd.path rect{stroke:var(--path)}.ce .nd.rd rect{stroke:var(--rd);fill:#1a0809}\n.ce .ar{fill:none;stroke:#cfd8e2;stroke-width:2;stroke-linecap:round;marker-end:url(#lrn-arw)}\n.ce .ar.lift{stroke:var(--lift);marker-end:url(#lrn-arw-lift)}\n.ce .ar.drag{stroke:var(--drag);marker-end:url(#lrn-arw-drag)}\n.ce .ar.weight{stroke:var(--weight);marker-end:url(#lrn-arw-weight)}\n.ce .ar.thrust{stroke:var(--thrust);marker-end:url(#lrn-arw-thrust)}\n.ce .ar.path{stroke:var(--path);marker-end:url(#lrn-arw-path)}\n.ce .ar.rd{stroke:var(--rd);marker-end:url(#lrn-arw-rd)}\n.ce .ar.dash{stroke-dasharray:8 7}\n.ce .ar.force{stroke-width:5}\n.ce .lb rect{fill:#04060a;stroke:#3a4656;stroke-width:1.2}\n.ce .lb text{fill:#cfd8e2;font:700 15px \"B612 Mono\",monospace;text-anchor:middle;dominant-baseline:central;letter-spacing:.04em}\n.ce .lb.lift text{fill:var(--lift)}.ce .lb.drag text{fill:var(--drag)}.ce .lb.weight text{fill:var(--weight)}.ce .lb.thrust text{fill:var(--thrust)}.ce .lb.path text{fill:var(--path)}.ce .lb.rd text{fill:var(--rd)}\n.ce .lb.lift rect{stroke:#26dcf266}.ce .lb.drag rect{stroke:#ff4fd866}.ce .lb.weight rect{stroke:#ffb21e66}.ce .lb.thrust rect{stroke:#3dff8f66}.ce .lb.rd rect{stroke:#ff454566}\n.ce .note{fill:#8d9aab;font-size:16px}\n@media print{details.check:not([open])>:not(summary){visibility:visible}}\n/* ---- this deck: blueprint palette and type for the learning blocks ---- */\n#stage{--cy:#8fd6ff;--gn:#5ee3a6;--ln:#2d6aa8;--mg:#ff6b4a;--rd:#ff6b4a;--am:#ffd84d}\ndetails.check{background:#0a2142e8;border-color:#8fd6ff88}\ndetails.check[open]{background:#0b2a3ae8;border-color:#5ee3a688}\ndetails.check>summary{font-family:Barlow,\"Segoe UI\",sans-serif;font-weight:600;color:#eef5ff}\ndetails.check>summary::before{background:#0a2142;font-family:\"JetBrains Mono\",monospace}\ndetails.check>summary::after{color:#8fd6ffaa;font-family:\"JetBrains Mono\",monospace}\ndetails.check[open]>summary::after{color:#5ee3a6aa}\ndetails.check>:not(summary){color:#5ee3a6}\n.recap>ol>li{background:#0d2a52e8;border-color:#2d6aa8;font-family:Barlow,\"Segoe UI\",sans-serif;color:#eef5ff}\n.recap>ol>li::before{font-family:\"JetBrains Mono\",monospace;text-shadow:none}\n.wx table{background:#0d2a52e8;border-color:#2d6aa8;font-family:Barlow,\"Segoe UI\",sans-serif}\n.wx thead th{background:#0a2142;color:#9db6d6;border-bottom-color:#2d6aa8;font-family:\"Barlow Condensed\",sans-serif;font-size:22px}\n.wx tbody th,.wx tbody td{border-bottom-color:#1c3e6b}\n.wx tbody th::before{font-family:\"JetBrains Mono\",monospace;border-color:#2d6aa8}\n.wx td.op{font-family:Barlow,\"Segoe UI\",sans-serif;font-size:24px;color:#d6e4f7}\n.wx td.res{font-family:\"JetBrains Mono\",monospace;font-size:20px;white-space:normal;width:24%;color:#ffd84d}\n.wx tbody tr:last-child td.res{font-size:22px;text-shadow:none;color:#5ee3a6}\n.wx figcaption{font-family:\"JetBrains Mono\",monospace;font-size:17px;color:#9db6d6}\n.wx figcaption::before{color:#8fd6ffaa}\nsvg.ce text{font-family:Barlow,\"Segoe UI\",sans-serif}\n.ce .nd rect{fill:#0a2142;stroke:#8fd6ff;stroke-width:2.5}\n.ce .nd text{fill:#eef5ff;font-size:25px}\n.ce .nd .sub{fill:#9db6d6;font-size:19px;font-weight:600}\n.ce .nd.ok rect{stroke:#5ee3a6;fill:#0b2a2a}.ce .nd.bad rect{stroke:#ff6b4a;fill:#2a1420}.ce .nd.key rect{stroke:#ffd84d;fill:#1a2a3a}\n.ce .ar{stroke:#8fd6ff;stroke-width:3.5;marker-end:url(#lrn-arw-cy)}\n.ce .ar.ok{stroke:#5ee3a6;marker-end:url(#lrn-arw-gr)}.ce .ar.bad{stroke:#ff6b4a;marker-end:url(#lrn-arw-rr)}.ce .ar.key{stroke:#ffd84d;marker-end:url(#lrn-arw-yl)}\n.ce .lb rect{fill:#0a2142;stroke:#2d6aa8}\n.ce .lb text{fill:#cfe0f5;font:700 17px \"JetBrains Mono\",monospace}\n.ce .lb.ok text{fill:#5ee3a6}.ce .lb.bad text{fill:#ff6b4a}.ce .lb.key text{fill:#ffd84d}\n.mgrid{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px}\n.mgrid details.check{max-width:none}\n/* ---- larger type now that the sheets carry less text; takeaway headings in sentence case ---- */\n.s h2.t{text-transform:none}\n.s .card p{font-size:28px}.s .card h3{font-size:36px}\n.pts.sm li{font-size:29px}.pts.xs li{font-size:26px}\nfigure.wx{max-width:none}\n.wx table{font-size:29px}.wx thead th{font-size:24px;padding:14px 22px}.wx tbody th,.wx tbody td{padding:16px 22px}.wx tbody th{padding-left:80px}\n.wx tbody th::before{width:38px;height:38px;line-height:34px;font-size:19px}\n.wx td.op{font-size:27px}.wx td.res{font-size:22px}.wx tbody tr:last-child td.res{font-size:24px}.wx figcaption{font-size:18px;margin-top:14px}\n.recap>ol>li{font-size:31px;padding:18px 26px 18px 92px}.recap>ol>li::before{top:18px}\ndetails.check>summary{font-size:29px}details.check>:not(summary){font-size:27px}\ndetails.check.sm>summary{font-size:25px}details.check.sm>:not(summary){font-size:23px}\n.ce .nd text{font-size:30px}.ce .nd .sub{font-size:22px}.ce .lb text{font-size:20px}\n.ma{white-space:nowrap}\n";
const LRN_SPRITE="<svg class=\"lrn-defs\" aria-hidden=\"true\" focusable=\"false\">\n  <defs>\n    <!-- arrowheads (fixed 16 px, user units) for .ce arrows and .chartpath reading paths -->\n    <marker id=\"lrn-arw\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#cfd8e2\"/></marker>\n    <marker id=\"lrn-arw-lift\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#26dcf2\"/></marker>\n    <marker id=\"lrn-arw-drag\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4fd8\"/></marker>\n    <marker id=\"lrn-arw-weight\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n    <marker id=\"lrn-arw-thrust\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#3dff8f\"/></marker>\n    <marker id=\"lrn-arw-path\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#9fd3ff\"/></marker>\n    <marker id=\"lrn-arw-rd\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff4545\"/></marker>\n    <marker id=\"lrn-arw-am\" viewBox=\"0 0 10 10\" refX=\"7\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"18\" markerHeight=\"18\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffb21e\"/></marker>\n  </defs>\n  <!-- airplane, top view, nose toward -y -->\n  <symbol id=\"ac-top\" viewBox=\"-32 -32 64 64\" overflow=\"visible\">\n    <path d=\"M0-26 C3-26 4-20 4-12 L4-4 L30 4 L30 10 L4 7 L3 20 L11 25 L11 29 L0 27 L-11 29 L-11 25 L-3 20 L-4 7 L-30 10 L-30 4 L-4 -4 L-4-12 C-4-20 -3-26 0-26Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <circle r=\"2.5\" cy=\"-14\" style=\"fill:var(--ac-mark,#26dcf2)\"/>\n  </symbol>\n  <!-- airplane, side view, nose toward +x -->\n  <symbol id=\"ac-side\" viewBox=\"-42 -21 84 42\" overflow=\"visible\">\n    <path d=\"M30 0 C30-4 24-7 14-7 L4-8 L-2-15 L-8-15 L-6-7 L-26-6 L-34-18 L-40-18 L-37-3 C-37 2 -30 3 -20 3 L16 4 C25 4 30 3 30 0Z\" style=\"fill:var(--ac-fill,#fff)\" stroke=\"#000\" stroke-width=\"1.5\"/>\n    <path d=\"M8-6 L-8-5\" style=\"stroke:var(--ac-mark,#26dcf2)\" stroke-width=\"3\"/>\n    <rect x=\"28\" y=\"-9\" width=\"3\" height=\"18\" fill=\"#8d9aab\"/>\n  </symbol>\n</svg>\n<svg class=\"lrn-defs\" aria-hidden=\"true\" focusable=\"false\"><defs><marker id=\"lrn-arw-cy\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#8fd6ff\"/></marker><marker id=\"lrn-arw-yl\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ffd84d\"/></marker><marker id=\"lrn-arw-gr\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#5ee3a6\"/></marker><marker id=\"lrn-arw-rr\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerUnits=\"userSpaceOnUse\" markerWidth=\"16\" markerHeight=\"16\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\" fill=\"#ff6b4a\"/></marker></defs></svg>";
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
function recapS(from,title,h2,items,q,a,src){ return { title, part:'What you now know', tag:'✓', from,
  html:()=>`<h2 class="t sm in">${h2}</h2><div class="recap two in d1" style="margin-top:6px"><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol>${chk(q,a)}</div><div class="src">${src}</div>` }; }

/* ---------- deck engine ---------- */
(function(){
const stage = document.getElementById('stage');
const vp = document.getElementById('vp');
const fxl = document.getElementById('fx');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = -1, curEl = null, kill = [], busy = false;

function fit(){ const k=Math.min(innerWidth/1920, innerHeight/1080); stage.style.transform=`scale(${k})`; stage.style.left=((innerWidth-1920*k)/2)+'px'; stage.style.top=((innerHeight-1080*k)/2)+'px'; }
addEventListener('resize', fit); fit();

/* ambient: faint construction lines and compass arcs being drafted */
const amb=document.getElementById('amb'), ac=amb.getContext('2d'); amb.width=960; amb.height=540;
let seed=11; const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const C=[]; for(let i=0;i<14;i++) C.push({x:rnd()*960,y:rnd()*540,r:40+rnd()*160,a:rnd()*6,s:(rnd()-.5)*.0004,k:rnd()<.5});
function ambDraw(t){ ac.clearRect(0,0,960,540); ac.lineWidth=1; for(const c of C){ const a0=c.a+t*c.s; ac.strokeStyle='rgba(143,214,255,0.10)'; ac.beginPath(); ac.arc(c.x,c.y,c.r,a0,a0+2.2); ac.stroke();
  if(c.k){ ac.strokeStyle='rgba(143,214,255,0.06)'; ac.beginPath(); ac.moveTo(c.x-c.r*1.4,c.y); ac.lineTo(c.x+c.r*1.4,c.y); ac.moveTo(c.x,c.y-c.r*1.4); ac.lineTo(c.x,c.y+c.r*1.4); ac.stroke(); } } }
let lastA=0; (function loop(t){ if(t-lastA>160){ambDraw(t); lastA=t;} requestAnimationFrame(loop); })(0);

function ctx(){ const k={ every:(ms,f)=>{const i=setInterval(f,ms); kill.push(()=>clearInterval(i)); return i;}, after:(ms,f)=>{const i=setTimeout(f,ms); kill.push(()=>clearTimeout(i)); return i;},
  raf:f=>{let on=true,id; const go=t=>{ if(!on)return; f(t); id=requestAnimationFrame(go); }; id=requestAnimationFrame(go); kill.push(()=>{on=false;cancelAnimationFrame(id);});},
  on:(el,ev,f)=>{el.addEventListener(ev,f); kill.push(()=>el.removeEventListener(ev,f));} }; return k; }

function chrome(sl, i){
  let h='';
  if (sl.tag) h += `<div class="kick in"><span class="rev">${sl.tag}</span><span class="tx">${sl.el ? sl.el.map(c=>`<span class="acsel"><b>FI.I.C.${c}</b> ${ACS[c]}</span>`).join('') : esc(sl.part||'')}</span></div>`;
  if (sl.src) h += `<div class="src">${sl.src}</div>`;
  if (i>0) h += `<div class="tb"><div><i>STANDARD</i><b>FAA-S-ACS-25</b></div><div><i>TASK</i><b>${TASK}</b></div><div><i>SHEET</i><b>${String(i+1).padStart(2,'0')} / ${S.length}</b></div></div>`;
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
  const fx = RM||!old ? 'none' : (dir<0 ? 'back' : (S[n].fx||'draft'));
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
  if(fx==='back'){ an(a,[{transform:'none',opacity:1},{transform:'translateX(18%)',opacity:0}],{duration:600});
    an(b,[{transform:'translateX(-18%)',opacity:0},{transform:'none',opacity:1}],{duration:600}).onfinish=done; return; }
  if(fx==='draft'){ /* a parallel rule sweeps across and the new sheet is drawn behind it */
    const r=document.createElement('div'); r.className='rule'; fxl.appendChild(r);
    an(r,[{transform:'translateX(-40px)'},{transform:'translateX(1960px)'}],{duration:850});
    an(b,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:850});
    an(a,[{opacity:1},{opacity:0}],{duration:850}).onfinish=()=>{r.remove();done();}; return; }
  if(fx==='stack'){ /* the new sheet drops onto the table like a block */
    an(a,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(60px) scale(.97)'}],{duration:600});
    an(b,[{opacity:0,transform:'translateY(-120px)'},{opacity:1,transform:'translateY(6px)',offset:.75},{opacity:1,transform:'none'}],{duration:800}).onfinish=done; return; }
  if(fx==='blue'){ /* section break: blueprint wash */
    const o=document.createElement('div'); o.style.cssText='position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#8fd6ff 0,#2d6aa8 40%,#0a2142 75%)';
    fxl.appendChild(o); an(o,[{opacity:0,transform:'scale(.2)'},{opacity:.85,offset:.45},{opacity:0,transform:'scale(1.6)'}],{duration:1100,easing:'ease-in-out'});
    an(a,[{opacity:1},{opacity:0}],{duration:500});
    an(b,[{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:1100}).onfinish=()=>{o.remove();done();}; return; }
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

/* ---------- section divider: a new drawing sheet with a section cut ---------- */
function divider(n, l1, l2, sub, from, els){
  return { part:`Part ${n}`, title:`Part ${n}: ${l1} ${l2}`.replace(/&amp;/g,'&'), fx:'blue', from,
    html:()=>`<div style="flex:1;display:flex;align-items:center;gap:80px">
      <div class="in" style="display:flex;flex-direction:column;align-items:center;gap:18px"><span class="rev big">${n}</span><span class="mono dim" style="font-size:20px;letter-spacing:.2em">SECTION</span></div>
      <div style="display:flex;flex-direction:column;gap:26px">
        <div class="flapdiv in d1" style="font-size:150px">${l1}</div>
        <div class="flapdiv in d2 y" style="font-size:150px">${l2}</div>
        <svg class="in d3" viewBox="0 0 1100 60" style="width:1100px;height:60px">${L(0,30,1100,30,'#8fd6ff',3,'40 12 8 12')}<path d="M0 30l30-22v44z" fill="#8fd6ff"/><path d="M1100 30l-30-22v44z" fill="#8fd6ff"/></svg>
        <p class="lead in d4" style="font-size:30px;max-width:1200px">${sub}</p>
        <div class="in d5" style="display:flex;gap:12px">${els.map(e=>`<span class="tag">${e}</span>`).join('')}</div>
      </div></div>` };
}

/* ======================================================================
   SLIDES
   ====================================================================== */

/* 1 TITLE */
S.push({ title:'Course Development, Lesson Plans, and Classroom Training Techniques', part:'Title', from:'title', fx:'stack',
html:()=>`<div class="fig" style="position:absolute;inset:0">${svg('0 0 1920 1080',`
  <g transform="translate(1180 150)">
   ${L(0,760,640,760,'#8fd6ff',3)}
   ${blk(20,660,200,100,'FOUR FORCES',{cls:'dp d1'})}${blk(220,660,200,100,'CONTROLS',{cls:'dp d1'})}${blk(420,660,200,100,'ATTITUDE',{cls:'dp d2'})}
   ${blk(70,560,250,100,'STRAIGHT &amp; LEVEL',{cls:'dp d3'})}${blk(320,560,250,100,'CLIMBS · TURNS',{cls:'dp d3'})}
   ${blk(120,460,200,100,'SLOW FLIGHT',{cls:'dp d4'})}${blk(320,460,200,100,'STALLS',{cls:'dp d4'})}
   ${blk(170,360,300,100,'PATTERN · LANDINGS',{cls:'dp d5'})}
   ${blk(220,260,200,100,'FIRST SOLO',{cls:'dp d6',c:'#ffd84d',fill:'url(#hatchy)',tc:'#ffd84d'})}
   <path d="M320 250V90" stroke="#ffd84d" stroke-width="3" stroke-dasharray="10 8" class="in d7"/>
   <g class="in d8"><rect x="200" y="20" width="240" height="70" fill="#0a2142" stroke="#5ee3a6" stroke-width="3"/>${T(320,64,'CERTIFICATE',{s:26,c:'#5ee3a6',f:'Barlow Condensed,sans-serif',w:700})}</g>
   ${dim(20,820,620,'COURSE OF TRAINING')}
   <g class="in d6">${L(680,760,680,260,'#8fd6ff',1.5)}${L(665,760,695,760,'#8fd6ff',1.5)}${L(665,260,695,260,'#8fd6ff',1.5)}${T(712,520,'SYLLABUS',{s:18,c:'#8fd6ff',x:'transform="rotate(-90 712 520)"'})}</g>
  </g>`)}</div>
<div style="position:absolute;left:110px;top:150px;width:1050px">
  <div class="in" style="display:flex;gap:18px;align-items:center"><span class="rev">I·C</span><span class="kick"><span class="tx">CFI · FUNDAMENTALS OF INSTRUCTING · AREA I, TASK C</span></span></div>
  <h1 class="in d1 cond" style="font-size:118px;line-height:.92;letter-spacing:.005em;margin:34px 0 26px;text-transform:uppercase;font-weight:700">Course Development,<br><span class="y">Lesson Plans</span> &amp;<br>Classroom Training Techniques</h1>
  <p class="in d2" style="font-size:31px;color:#d6e4f7;margin:0;max-width:900px">A course is drawn before it is built: objectives first, then blocks of learning, then the lesson in front of the learner.</p>
</div>
<div class="src" style="max-width:1020px">FAA-S-ACS-25 (Nov. 2023), Area I Task C · Aviation Instructor's Handbook FAA-H-8083-9B, Ch. 3, 5, 7, 9</div>`});

/* 2-5 LESSON PLAN FRONT MATTER */
S.push({ title:'Lesson Plan: Objective and Purpose', part:'Lesson plan', tag:'LP', from:'lp1',
html:()=>`<h2 class="t sm in">The ACS objective: understand the teaching process, apply it, manage its risk, and teach well</h2>
<div class="lp in d1" style="max-width:1650px">
 <div>ACS objective</div><div>“To determine the applicant understands the teaching process, can apply that knowledge, manage associated risks, demonstrate appropriate skills, and provide effective instruction.”</div>
 <div>Task</div><div>FAA-S-ACS-25, Area of Operation I (Fundamentals of Instructing), Task C: Course Development, Lesson Plans, and Classroom Training Techniques · elements FI.I.C.K1–K10, FI.I.C.R1, FI.I.C.S1</div>
 <div>Task references</div><div>FAA-H-8083-2 (Risk Management Handbook) · FAA-H-8083-9 (Aviation Instructor’s Handbook) · FAA-H-8083-25 (Pilot’s Handbook of Aeronautical Knowledge)</div>
 <div>Why it matters</div><div>The FAA “places greater emphasis on the instructor’s role and skill as a teacher and mentor. The instructor should understand how to create and use lesson objectives and lesson plans.”</div>
</div>
<div class="src">FAA-S-ACS-25 (Nov. 2023), Area I Task C, objective and references · AIH FAA-H-8083-9B Ch. 7, p. 7-1</div>`});

S.push({ title:'Lesson Plan: Elements', part:'Lesson plan', tag:'LP', from:'lp2',
html:()=>`<h2 class="t sm in">Six elements, from planning a course down to delivering one lesson</h2>
<div class="lp in d1" style="max-width:1650px">
 <div>Elements</div><div>1 Teaching: process and essential skills (K1)<br>2 Course of training, blocks of learning, syllabus, lesson plans (K2, K10)<br>3 Lesson preparation: objectives, standards, the ACS (K3)<br>4 Organization of material (K4)<br>5 Delivery methods, e-learning, instructional aids, integrated flight instruction, problem-based instruction (K5–K9)<br>6 Selecting a teaching method (R1) · preparing lesson plans (S1)</div>
</div>
<div class="src">Elements: FAA-S-ACS-25 Area I Task C, FI.I.C.K1–K10, R1, S1</div>`});

S.push({ title:'Lesson Plan: Equipment and Actions', part:'Lesson plan', tag:'LP', from:'lp3',
html:()=>`<h2 class="t sm in">I build a lesson plan in front of you; you draft two of your own</h2>
<div class="lp in d1" style="max-width:1650px">
 <div>Equipment</div><div>This deck · marker board · AIH FAA-H-8083-9B · FAA-S-ACS-25 · FAA-S-ACS-6C · blank lesson plan form</div>
 <div>Instructor actions</div><div>Teaching lecture with how/why questions · build a lesson plan on the board · supervise your drafts · assess against the ACS</div>
 <div>Student actions</div><div>Answer lead-off questions · relate each element to your own training · draft a classroom lesson and a maneuver lesson · self-assess</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-11 (teaching lecture), p. 5-14 to 5-15 (guided discussion) · Ch. 7, p. 7-7 to 7-9</div>`});

S.push({ title:'Lesson Plan: Completion Standards and References', part:'Lesson plan', tag:'LP', from:'lp4',
html:()=>`<h2 class="t sm in">Done when you can explain every element and produce both lesson plans</h2>
<div class="lp in d1" style="max-width:1650px">
 <div>Completion standards</div><div>Explains every Task C knowledge element in their own words, manages the risk of a poorly chosen method, and prepares lesson plans for (a) a classroom knowledge lesson and (b) a maneuver introduction (FI.I.C.S1).</div>
 <div>References</div><div><b>Aviation Instructor’s Handbook FAA-H-8083-9B</b> · <b>FAA-S-ACS-25</b> · Risk Management Handbook FAA-H-8083-2A · PHAK FAA-H-8083-25C · Private Pilot ACS FAA-S-ACS-6C · Airplane Flying Handbook FAA-H-8083-3C · AIM</div>
</div>
<div class="src">FAA-S-ACS-25 Area I Task C, FI.I.C.S1 · task references FAA-H-8083-2, FAA-H-8083-9, FAA-H-8083-25 · completion standards are the instructor’s plan</div>`});

/* 7 ATTENTION */
S.push({ title:'A Great Pilot Is Not Automatically a Great Instructor', part:'Introduction', tag:'!', from:'attn',
html:()=>`<div class="row">
 <div class="col" style="width:820px"><h2 class="t sm in">A great pilot is not automatically a great instructor</h2>
  ${pts(['In the past the instructor was “a capable pilot … with a general understanding of basic teaching methods”','Today the FAA places <b>greater emphasis on the instructor’s role and skill as a teacher and mentor</b>','“The learning that takes place is a direct result of the instructor’s active lesson <b>preparation, delivery, observation, and assessment</b>”','Planning order: <b>objectives and standards</b> first, then the <b>blocks of learning</b>, then syllabus and lesson plans'],'sm')}
 </div>
 <div class="fig grow">${svg('0 0 860 760',`
  <rect x="60" y="60" width="740" height="640" fill="none" stroke="#8fd6ff" stroke-width="2"/>
  <g class="in d2">${T(430,120,'PLAN  →  BUILD',{s:30,c:'#ffd84d',f:'Barlow Condensed,sans-serif',w:700})}</g>
  <g class="in d3">${blk(120,520,280,110,'OBJECTIVES')}${blk(460,520,280,110,'STANDARDS')}</g>
  <g class="in d4">${blk(180,400,500,110,'BLOCKS OF LEARNING')}</g>
  <g class="in d5">${blk(240,280,380,110,'LESSON PLANS')}</g>
  <g class="in d6">${blk(300,160,260,110,'THE LESSON',{c:'#ffd84d',fill:'url(#hatchy)',tc:'#ffd84d'})}</g>
  <path d="M780 630V170" stroke="#5ee3a6" stroke-width="4" marker-end="url(#ah)" class="in d7"/>${T(812,400,'BUILT IN THIS ORDER',{s:18,c:'#5ee3a6',x:'transform="rotate(-90 812 400)"'})}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 7, p. 7-1 (instructor’s role; course of training) and p. 7-2 (blocks of learning follow the objectives) · Ch. 5, p. 5-5</div>`});

/* PART 1 */
S.push(divider(1,'THE','TEACHING','The teaching process · Essential skills of an instructor','div1',['K1a process','K1b essential skills']));

/* 9 TEACHING PROCESS */
const PROC=[['Preparation','“A determination of objectives and standards precedes instruction.” The objectives listed in the syllabus are the beginning point for instruction.','p. 5-5'],['Presentation','Deliver the lesson with a training delivery method (lecture, discussion, demonstration-performance…), organized into an introduction, development and conclusion.','p. 5-8 to 5-10'],['Application','“Application is the learner’s use of the presented material.” In class the learner explains the new material; in flight the learner performs the maneuver just demonstrated.','p. 5-23'],['Assessment','Before the end of the period, review what was covered and have the learners demonstrate how well the lesson objectives have been met. It may be informal or formal.','p. 5-23']];
S.push({ title:'The Teaching Process', part:'Teaching', tag:'K1a', el:['K1a'], from:'proc',
html:()=>`<div class="row">
 <div class="col" style="width:760px"><div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">Every lesson runs the same four steps</h2><div class="in d1" style="margin-bottom:34px">${ma('PPAA')}</div></div>
  <div class="card in d2" id="pd" style="min-height:230px"><h3 class="y" id="pdh"></h3><p id="pdp"></p><p class="mono dim" id="pds" style="margin-top:12px;font-size:19px"></p></div>
  <div class="note in d3"><b>Wording:</b> Ch. 5 says <b>assessment</b>; the glossary and Ch. 7 still say “review and evaluation.”</div>
 </div>
 <div class="fig grow">${svg('0 0 820 800',`
  <circle cx="410" cy="400" r="250" fill="none" stroke="#2d6aa8" stroke-width="2" stroke-dasharray="6 10"/>
  ${PROC.map((p,i)=>{ const a=-Math.PI/2+i*Math.PI/2, x=410+250*Math.cos(a), y=400+250*Math.sin(a); return `<g class="pn" data-i="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="98" fill="#0a2142" stroke="#8fd6ff" stroke-width="4"/>${T(x,y-6,String(i+1),{s:40,c:'#ffd84d',f:'Barlow Condensed,sans-serif',w:700})}${T(x,y+30,p[0].toUpperCase(),{s:22,f:'Barlow Condensed,sans-serif',w:700})}</g>`; }).join('')}
  ${[0,1,2,3].map(i=>{ const a0=-Math.PI/2+i*Math.PI/2+0.44, a1=a0+Math.PI/2-0.88; return `<path d="M${410+250*Math.cos(a0)} ${400+250*Math.sin(a0)} A250 250 0 0 1 ${410+250*Math.cos(a1)} ${400+250*Math.sin(a1)}" fill="none" stroke="#8fd6ff" stroke-width="4" marker-end="url(#ah)"/>`; }).join('')}
  <circle id="pdot" r="14" fill="#ffd84d"/>
  ${T(410,395,'SAME ORDER',{s:22,c:'#9db6d6'})}${T(410,425,'EVERY METHOD',{s:22,c:'#9db6d6'})}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-1 (four steps, same sequence for every method), 5-5, 5-8 to 5-10, 5-23 · Ch. 7, p. 7-9 · Glossary (“review and evaluation”) · “PPAA” is a memory aid</div>`,
init(el,k){ let i=0, auto=true; const set=n=>{ i=n; el.querySelector('#pdh').textContent=(n+1)+' · '+PROC[n][0]; el.querySelector('#pdp').textContent=PROC[n][1]; el.querySelector('#pds').textContent='AIH Ch. 5, '+PROC[n][2]; el.querySelectorAll('.pn circle').forEach((c,j)=>{ c.setAttribute('stroke',j===n?'#ffd84d':'#8fd6ff'); c.setAttribute('fill',j===n?'#1a3563':'#0a2142'); }); };
  el.querySelectorAll('.pn').forEach(g=>k.on(g,'click',()=>{ auto=false; set(+g.dataset.i); }));
  const dot=el.querySelector('#pdot'); k.raf(t=>{ const a=-Math.PI/2+t/1000*0.6; dot.setAttribute('cx',410+250*Math.cos(a)); dot.setAttribute('cy',400+250*Math.sin(a)); });
  set(0); k.every(3500,()=>{ if(auto) set((i+1)%4); }); }});

/* 10 ESSENTIAL SKILLS */
S.push({ title:'Essential Skills of an Instructor', part:'Teaching', tag:'K1b', el:['K1b'], from:'skills',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">Four skills turn a pilot into an instructor</h2><div class="in d1" style="margin-bottom:34px">${ma('SPAM')}</div></div>
<div class="row" style="gap:40px">
 <div class="col" style="flex:1.25">
 <div class="grid2" style="gap:18px">
 ${cardS('<span class="rev" style="height:44px;min-width:44px;font-size:20px">P</span> People skills','Effective communication, including active listening. Interact respectfully, notice when learners are not following, motivate, adapt, and challenge learners intellectually while supporting their efforts.',2)}
 ${cardS('<span class="rev" style="height:44px;min-width:44px;font-size:20px">S</span> Subject matter expertise','A high level of expertise, knowledge or skill in a particular area. A lifelong learner stays current in both aviation and education.',3)}
 ${cardS('<span class="rev" style="height:44px;min-width:44px;font-size:20px">A</span> Assessment skills','Learning is a measurable change in behavior, so it can be assessed: before, during and after training (Ch. 6).',4)}
 ${cardS('<span class="rev" style="height:44px;min-width:44px;font-size:20px">M</span> Management skills','Plan, organize, lead and supervise: plan and carry out a lesson, manage the time, and make sure learners complete hands-on tasks correctly.',5)}
 </div></div>
 <div class="fig in d6" style="flex:.75">${svg('0 0 700 700',`
  <circle cx="350" cy="350" r="120" fill="url(#hatchy)" stroke="#ffd84d" stroke-width="4"/>${T(350,342,'EFFECTIVE',{s:26,c:'#ffd84d',f:'Barlow Condensed,sans-serif',w:700})}${T(350,374,'INSTRUCTOR',{s:26,c:'#ffd84d',f:'Barlow Condensed,sans-serif',w:700})}
  ${[['PEOPLE',350,95],['SUBJECT MATTER',605,350],['ASSESSMENT',350,605],['MANAGEMENT',95,350]].map(([n,x,y],i)=>`<g class="in d${i+3}"><circle cx="${x}" cy="${y}" r="88" fill="#0a2142" stroke="#8fd6ff" stroke-width="3"/>${T(x,y+8,n,{s:n.length>10?17:21,f:'Barlow Condensed,sans-serif',w:700})}</g>`).join('')}
  ${L(350,183,350,228,'#8fd6ff',3)}${L(517,350,472,350,'#8fd6ff',3)}${L(350,517,350,472,'#8fd6ff',3)}${L(183,350,228,350,'#8fd6ff',3)}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-1 to 5-3 (four essential teaching skills, listed in this order) · “SPAM” is a memory aid, not FAA wording</div>`});

/* PART 2 */
S.push(divider(2,'COURSE OF','TRAINING','Course, curriculum, syllabus, lesson plan · Blocks of learning · Planning instructional activity','div2',['K2 course of training','K10a blocks','K10b syllabus','K10c lesson plans']));

/* 13 COURSE TERMS */
const CT=[['curr','Curriculum','A curriculum for pilot training usually includes courses for the various pilot certificates and ratings.','Example: a flight school offers Private, Instrument, Commercial and CFI courses. That set is the curriculum.'],['crs','Course of training','“A complete series of studies leading to attainment of a specific goal.”','Example: the Private Pilot course. The goal is the certificate.'],['syl','Syllabus','A summary or outline of an individual course of study that generally contains multiple lessons; in aviation a step-by-step, building-block progression of learning.','Example: the private pilot syllabus, lesson by lesson, with reviews and stage checks at prescribed stages.'],['lp','Lesson plan','A detailed plan for how a specific lesson will be conducted: objectives, organization, aids, instructor and learner actions, completion standards.','Example: today’s steep-turns lesson.']];
S.push({ title:'Course of Training, Curriculum, Syllabus, Lesson Plan', part:'Course of training', tag:'K2', el:['K2'], from:'course',
html:()=>`<div class="row">
 <div class="col" style="width:760px"><h2 class="t sm in">Each level holds the next: curriculum, course, syllabus, lesson plan</h2>
  <div class="card in d1" style="min-height:200px"><h3 class="y" id="cth"></h3><p id="ctp"></p><p id="cte" style="margin-top:14px;color:#ffd84d"></p></div>
  <div class="card in d2" style="padding:18px 24px"><h3 class="b">Training course outline</h3><p>One course’s objectives, aids, evaluation criteria and desired outcome (glossary).</p></div>
 </div>
 <div class="fig grow">${svg('0 0 860 800',`
  <g class="ct" data-i="0" style="cursor:pointer"><rect x="30" y="30" width="800" height="740" fill="#0a2142" stroke="#8fd6ff" stroke-width="3"/>${T(60,72,'CURRICULUM',{s:26,a:'start',f:'Barlow Condensed,sans-serif',w:700})}
   ${['INSTRUMENT','COMMERCIAL','CFI'].map((c,i)=>`<rect x="${560}" y="${110+i*90}" width="240" height="70" fill="url(#hatch)" stroke="#2d6aa8" stroke-width="2"/>${T(680,(152+i*90),c,{s:20,c:'#9db6d6'})}`).join('')}</g>
  <g class="ct" data-i="1" style="cursor:pointer"><rect x="70" y="100" width="460" height="640" fill="#0d2a52" stroke="#8fd6ff" stroke-width="3"/>${T(96,140,'COURSE: PRIVATE PILOT',{s:24,a:'start',f:'Barlow Condensed,sans-serif',w:700})}</g>
  <g class="ct" data-i="2" style="cursor:pointer"><rect x="110" y="170" width="380" height="540" fill="#12345f" stroke="#8fd6ff" stroke-width="3"/>${T(136,210,'SYLLABUS',{s:24,a:'start',f:'Barlow Condensed,sans-serif',w:700})}
   ${[1,2,3,4,5,6,7].map(n=>`${T(140,(240+n*52),'Lesson '+n,{s:18,a:'start',c:'#9db6d6'})}${L(250,(234+n*52),460,(234+n*52),'#2d6aa8',2,'4 6')}`).join('')}</g>
  <g class="ct" data-i="3" style="cursor:pointer"><rect x="130" y="366" width="340" height="46" fill="#1a3563" stroke="#ffd84d" stroke-width="3"/>${T(300,397,'LESSON PLAN · L3',{s:22,c:'#ffd84d'})}</g>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-4 (course of training, curriculum, syllabus, lesson plan) · Ch. 7, p. 7-1 · Glossary (curriculum, training course outline, training syllabus)</div>`,
init(el,k){ const set=n=>{ el.querySelector('#cth').textContent=CT[n][1]; el.querySelector('#ctp').textContent=CT[n][2]; el.querySelector('#cte').textContent=CT[n][3]; el.querySelectorAll('.ct>rect:first-child').forEach((r,j)=>r.setAttribute('stroke',j===n?'#ffd84d':(j===3?'#ffd84d':'#8fd6ff'))); el.querySelectorAll('.ct').forEach((g,j)=>g.style.opacity=j===n||n===0?1:(j<n?.55:1)); };
  el.querySelectorAll('.ct').forEach(g=>k.on(g,'click',e=>{ e.stopPropagation(); set(+g.dataset.i); })); set(1); }});

/* 12 BLOCKS OF LEARNING */
const BL=[[0,0,'COMM. &amp; FLIGHT INFO'],[1,0,'GROUND OPERATIONS'],[2,0,'BASIC MANEUVERS'],[3,0,'AIRPORT OPERATIONS'],[0.5,1,'GROUND REFERENCE'],[1.5,1,'SLOW FLIGHT &amp; STALLS'],[2.5,1,'TAKEOFFS &amp; LANDINGS'],[1,2,'EMERGENCY PROC.'],[2,2,'PRESOLO WRITTEN'],[1.5,3,'FIRST SOLO']];
S.push({ title:'Blocks of Learning', part:'Planning instructional activity', tag:'K10a', el:['K10a'], from:'blocks',
html:()=>`<div class="row">
 <div class="col" style="width:760px"><h2 class="t sm in">A weak foundation block makes every block above it harder</h2>
  ${pts(['Identified right after the overall objectives; like a pyramid, some blocks never show on the surface but each is <b>integral</b>','Blocks are <b>units of learning which can be measured and evaluated</b>, not a sequence of periods; extraneous blocks are “expensive frills”','Major private pilot blocks: <b>solo</b>, <b>solo cross-country</b>, the <b>certificate</b>','Each completed block boosts self-confidence; <b>simple to complex</b>: normal landing before short- and soft-field','<b>Primacy:</b> what is learned first creates a strong, almost unshakable impression'],'xs')}
  <div class="ctl in d6"><button class="btn" id="pull">Pull out “Basic maneuvers”</button><button class="btn" id="reb">Rebuild</button></div>
  <div class="read in d7" id="blr" style="color:#9db6d6;font-size:24px">Presolo blocks of AIH Figure 7-1, redrawn</div>
 </div>
 <div class="fig grow">${svg('0 0 860 820',`${L(40,760,820,760,'#8fd6ff',3)}
  ${BL.map(([c,r,n],i)=>`<g class="bb" data-r="${r}" data-c="${c}" style="transition:transform .9s cubic-bezier(.5,0,.6,1),opacity .9s;transform-origin:${105+c*200}px ${760-r*140}px">${blk(10+c*200,760-(r+1)*140+10,192,130,n,{s:18,c:i===9?'#ffd84d':'#8fd6ff',tc:i===9?'#ffd84d':'#eef5ff',fill:i===9?'url(#hatchy)':'url(#hatch)',cls:'dp d'+Math.min(8,r*2+1)})}</g>`).join('')}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 7, p. 7-2 (blocks of learning; Figure 7-1 presolo blocks, redrawn) · Ch. 3, p. 3-13 (law of primacy)</div>`,
init(el,k){ const bs=[...el.querySelectorAll('.bb')], r=el.querySelector('#blr');
  k.on(el.querySelector('#pull'),'click',()=>{ bs.forEach(b=>{ const rr=+b.dataset.r, cc=+b.dataset.c; if(rr===0&&cc===2){ b.style.transform='translateY(140px)'; b.style.opacity=.15; } else if(rr>=1&&cc>=1.5){ b.style.transform=`translate(${40+rr*20}px,${60+rr*12}px) rotate(${8+rr*4}deg)`; b.style.opacity=.6; } });
    r.textContent='A missing foundation block leaves the blocks above it unsupported.'; r.style.color='#ff6b4a'; });
  k.on(el.querySelector('#reb'),'click',()=>{ bs.forEach(b=>{ b.style.transform=''; b.style.opacity=1; }); r.textContent='Presolo blocks of AIH Figure 7-1, redrawn'; r.style.color='#9db6d6'; }); }});

/* 14 SYLLABUS */
S.push({ title:'The Training Syllabus', part:'Planning instructional activity', tag:'K10b', el:['K10b'], from:'syllabus',
html:()=>`<div class="row">
 <div class="col" style="width:880px"><h2 class="t sm in">The syllabus orders the blocks, and it is a guide, not a script</h2>
  ${pts(['An <b>abstract or digest</b> of the course: blocks of learning in the <b>most efficient order</b>, usually lesson by lesson','<b>Objectives and standards</b> for the overall course, the ground and flight segments, and each stage','<b>Flexible, used primarily as a guide</b>: under part 61 the order can and should change to suit the learner; check how the change affects the blocks','Approved schools: syllabus content outlined in <b>14 CFR parts 141 and 142</b>; compliance is a condition for graduation','Flight syllabi include <b>risk management</b> for each stage, phase or element'],'xs')}
 </div>
 <div class="fig grow">${svg('0 0 760 800',`
  <rect x="60" y="40" width="640" height="720" fill="#0d2a52" stroke="#8fd6ff" stroke-width="3"/>
  ${T(90,90,'PRIVATE PILOT · SYLLABUS',{s:24,a:'start',f:'Barlow Condensed,sans-serif',w:700})}
  ${[['BLOCK 1','Knowledge and skills for solo',3],['BLOCK 2','Solo cross-country flight',3],['BLOCK 3','Private pilot certificate',2]].map(([s,n,c],i)=>`<g class="in d${i*2+1}"><rect x="90" y="${130+i*200}" width="580" height="170" fill="none" stroke="#2d6aa8" stroke-width="2"/>${T(110,(165+i*200),s,{s:20,a:'start',c:'#ffd84d'})}${T(230,(165+i*200),n,{s:20,a:'start',c:'#cfe0f5',f:'Barlow,sans-serif'})}
   ${Array.from({length:c},(_,j)=>`<rect x="${110+j*140}" y="${185+i*200}" width="120" height="60" fill="url(#hatch)" stroke="#8fd6ff" stroke-width="2"/>${T(170+j*140,(222+i*200),'L'+(i*3+j+1),{s:18})}`).join('')}
   <g>${T(110,(280+i*200),'Objectives · Standards · Stage check',{s:16,a:'start',c:'#5ee3a6'})}</g></g>`).join('')}
  <path d="M700 230 C760 230 760 430 700 430" fill="none" stroke="#ff6b4a" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#ah)" class="in d7"/>${T(735,330,'ADAPT',{s:16,c:'#ff6b4a',x:'transform="rotate(90 735 330)"'})}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 7, p. 7-2 (three major private pilot blocks), p. 7-3 to 7-6 (training syllabus) · lesson boxes are illustrative</div>`});

/* 15 LESSON PLANS */
S.push({ title:'Lesson Plans', part:'Planning instructional activity', tag:'K10c', el:['K10c'], from:'lplans',
html:()=>`<h2 class="t sm in">A lesson plan is a written outline for one period; a mental outline doesn’t count</h2>
<div class="row" style="gap:28px">
 <div class="col" style="flex:1">
 ${cardS('What it is','“An organized outline for a single instructional period.” It tells what to do, in what order, and what procedure to use. Written, so another instructor could conduct the same period.',1)}
 ${cardS('What it holds','All lesson plans include <b>objectives, content to support the objectives, and completion standards</b> (Ch. 7). Ch. 5 lists objectives, organization of material, teaching aids, instructor and learner actions, evaluation criteria and completion standards.',2)}
 </div>
 <div class="card in d3" style="flex:1"><h3 class="y">An adequate lesson plan, properly used, should:</h3>${pts(['Assure a wise selection of material and eliminate unimportant details','Give due consideration to each part of the lesson','Present the material in a suitable sequence','Outline the teaching procedure','Relate the lesson to the course objectives','Give the inexperienced instructor confidence','Promote uniformity of instruction'],'xs')}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-4 (lesson plan contents) · Ch. 7, p. 7-7 (definition; a mental outline is not a lesson plan), 7-8 (purpose), 7-9 (formats)</div>`});

S.push({ title:'Characteristics of a Well-Planned Lesson', part:'Planning instructional activity', tag:'K10c', el:['K10c'], from:'lpchar',
html:()=>`<h2 class="t sm in">A well-planned lesson is one unified piece, sized to fit, tied to the course</h2>
<div class="grid4" style="gap:16px">
 ${[['Unity','A unified segment of instruction with limited objectives, stated as desired learning outcomes.'],['Content','New material, related to the lesson previously presented; a short review of earlier lessons is usually necessary.'],['Scope','Reasonable in scope. Too much material results in confusion; too little results in inefficiency.'],['Practicality','Planned for the conditions of training: airplane or ground trainer differs from classroom; the aids available matter.'],['Flexibility','An outline and sequence, with room to change, for example blank spaces for add-on material.'],['Relation to course','Its relation to the course objectives is clear to each learner, e.g. short-field landings tied to certification and safety.'],['Instructional steps','Falls into the four steps: preparation, presentation, application, and review and evaluation.']].map(([h,p],i)=>`<div class="card in d${i+1}" style="padding:16px 22px"><h3 class="y" style="font-size:29px">${h}</h3><p style="font-size:23px">${p}</p></div>`).join('')}
 <div class="card in d8" style="padding:16px 22px;border-color:#5ee3a688"><h3 class="g" style="font-size:29px">Planning cycle</h3><p style="font-size:23px">Objective → research → method and format → organization and support material → aids → write the outline (beginning and ending first), then revise.</p></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 7, p. 7-8 to 7-9 (characteristics of a well-planned lesson; planning cycle)</div>`});

/* 16 USING A LESSON PLAN */
S.push({ title:'Using a Lesson Plan', part:'Planning instructional activity', tag:'K10c', el:['K10c'], from:'lpuse',
html:()=>`<h2 class="t sm in">Use the plan as a guide: know it, adapt it, revise it</h2>
<div class="in d1">${chain([['Be familiar','study each step',''],['Use it as a guide','order and unity','key'],['Adapt','to the learner','ok'],['Revise','when aids or rules change','ok']],['','',''],'How to use a lesson plan')}</div>
<div class="grid2 in d3" style="margin-top:26px">
 <div class="card"><h3 class="y">Adapt</h3><p>If the procedures are not leading to the desired results, change the approach. In flight a plan may be modified considerably, or abandoned in favor of review.</p></div>
 <div class="card"><h3 class="y">Revise periodically</h3><p>Because of the availability or non-availability of instructional aids, changes in regulations, or new manuals and textbooks.</p></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 7, p. 7-9 (how to use a lesson plan properly)</div>`});

/* 16b WORKED EXAMPLE: build a lesson plan from the ACS */
S.push({ title:'Worked Example: Steep-Turn Lesson Plan from the ACS', part:'Planning instructional activity', tag:'K10c', el:['K10c'], from:'lpwx',
html:()=>`<h2 class="t sm in">Worked example: build the steep-turn plan from objective to completion standards</h2>
<div class="in d1">${wxT([
 ['Start from the standard','FAA-S-ACS-6C, Area V Task A, Steep Turns','Task chosen'],
 ['Description','Roll into a coordinated 360° steep turn, about 45° of bank','What is learned (S3)'],
 ['Conditions','Area cleared; manufacturer’s recommended airspeed, or no faster than VA','Framework (S1, S2)'],
 ['Elements','Overbanking tendency · load factor, 1.41 G at 45° · back pressure for more lift','Content (K2)'],
 ['Method','Demonstration-performance: explanation, demonstration, learner performance, instructor supervision, evaluation','Delivery (K5e)'],
 ['Criteria = completion','Altitude ±100 ft · airspeed ±10 kt · bank ±5° · rollout heading ±10°','Measurable (S5)']],
 'FAA-S-ACS-6C (Nov. 2023) PA.V.A.K2, S1 to S5 · AFH FAA-H-8083-3C Ch. 10, p. 10-2 · AIH FAA-H-8083-9B Ch. 5, p. 5-5 to 5-6, 5-21; Ch. 7, p. 7-9')}</div>
<div class="src">FAA-S-ACS-6C Area V Task A · AFH FAA-H-8083-3C Ch. 10, p. 10-2 (load factor, overbanking tendency) · AIH FAA-H-8083-9B Ch. 5, p. 5-4 to 5-6, 5-21 · Ch. 7, p. 7-9</div>`});

/* PART 3 */
S.push(divider(3,'LESSON','PREPARATION','Training objectives and completion standards · Performance-based objectives · The ACS · Decision-based objectives','div3',['K3a objectives & standards','K3b performance-based','K3c the ACS','K3d decision-based']));

/* 18 ODPS */
S.push({ title:'Objectives and Standards', part:'Lesson preparation', tag:'K3a', el:['K3a'], from:'odps',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">Write the objective and its standards before planning any activity</h2><div class="in d1" style="margin-bottom:34px">${ma('ODPS')}</div></div>
<div class="in d1">${chain([['Overall objective','competent, efficient, safe pilot','key'],['Performance-based','description · conditions · criteria',''],['Completion standards','the criteria','ok'],['ACS standards','the checkride','ok']],['broken into','sets','point at'],'From the overall objective to the ACS')}</div>
<div class="grid3 in d3" style="margin-top:24px">
 <div class="card"><h3 class="y">Two types of objectives</h3><p><b>Performance-based</b> define exactly what is done and how. As the learner progresses, shift to <b>decision-based</b>: critical thinking, risk management, ADM.</p></div>
 <div class="card"><h3 class="y">Domains ${ma('CAP')}</h3><p><b>C</b>ognitive (knowledge), <b>A</b>ffective (attitudes, beliefs, values), <b>P</b>sychomotor (physical skills). Objectives state the desired level of learning.</p></div>
 <div class="card"><h3 class="y">Standards</h3><p>The desired knowledge, behavior or skill “stated in specific terms, along with conditions and criteria.” Don’t stop at the minimum published requirements.</p></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-5 (training objectives and standards), 5-7 (other uses of training objectives) · Ch. 3, p. 3-13 (domains of learning) · “ODPS” and “CAP” are memory aids</div>`});

/* 19 PERFORMANCE-BASED OBJECTIVES */
S.push({ title:'Performance-Based Objectives', part:'Lesson preparation', tag:'K3b', el:['K3b'], from:'pbo',
html:()=>`<h2 class="t sm in">A measurable objective has a description, conditions and criteria</h2>
<div class="row">
 <div class="col" style="flex:1.25">
  <p class="lead in d1" style="font-size:23px">They “set measurable, reasonable standards describing the learner’s desired performance”: clear, measurable, repeatable, and meaning the same thing to any knowledgeable reader. ${ma('DCC')}</p>
  ${cardS('Description of the skill or behavior','The desired outcome as a change in knowledge, skill or attitude, in concrete, measurable terms. Avoid “knowledge of …” and “awareness of …”.',2,'b')}
  ${cardS('Conditions','The rules for the demonstration: equipment, tools, reference material, limiting parameters. A reader’s “But, what if …?” means they need clarification.',3,'y')}
  ${cardS('Criteria','The standards that measure accomplishment, defined “so there can be no question whether or not the performance meets the objective.”',4,'g')}
 </div>
 <div class="col in d3" style="flex:.75;align-items:center;justify-content:center">
  <img class="figi" src="img/fig5-4.webp" alt="AIH Figure 5-4: a die whose three faces read description of the skill or behavior, conditions, and criteria" style="max-height:600px">
  <div class="figc"><b>Figure 5-4.</b> Performance-based objectives. AIH p. 5-6</div>
 </div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-5 to 5-6 (performance-based objectives; Figure 5-4) · “DCC” is a memory aid</div>`});

/* 19b WORKED EXAMPLE: the AIH navigation objective */
S.push({ title:'Worked Example: A Measurable Navigation Objective', part:'Lesson preparation', tag:'K3b', el:['K3b'], from:'pbowx',
html:()=>`<h2 class="t sm in">Worked example: turn “knowledge of navigation” into an objective you can grade</h2>
<div class="in d1">${wxT([
 ['Start vague','“Knowledge of cross-country navigation”','Can’t be measured'],
 ['Description','Navigate from point A to point B','The skill'],
 ['Conditions','Using appropriate charts, a prepared flight log and the training aircraft; standard hemispheric altitudes','The framework'],
 ['Criteria','Within 5 minutes of the preplanned flight time; en route altitude within 200 feet','Pass or fail is clear']],
 'AIH FAA-H-8083-9B Ch. 5, p. 5-5 to 5-6: avoid “knowledge of …”; the A-to-B example, conditions and criteria are the handbook’s own')}</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-5 to 5-6 (performance-based objectives)</div>`});

/* 20 THE ACS */
S.push({ title:'The ACS in Training Curricula', part:'Lesson preparation', tag:'K3c', el:['K3c'], from:'acs',
html:()=>`<div class="row">
 <div class="col" style="width:900px"><h2 class="t sm in">Build lessons from the ACS, and the checkride holds no surprises</h2>
  ${pts(['ACS documents “supply the instructor with <b>specific performance objectives</b>” for a particular certificate or rating; the FAA reviews them frequently','Test items should be <b>content valid</b> (mimics actual flying) and <b>criterion valid</b> (standards reflect acceptable standards)','ACS/PTS standards are limited to the <b>most critical job tasks</b>: certification tests do not represent an entire training syllabus','Use the maneuver-based ACS, but present the objectives <b>in a scenario</b>: SBT learners flew <b>equal to or better</b> and decided better'],'xs')}
 </div>
 <div class="fig grow">${svg('0 0 740 780',`
  <rect x="80" y="60" width="560" height="660" fill="#0d2a52" stroke="#8fd6ff" stroke-width="3"/>
  ${T(110,110,'ACS TASK',{s:22,a:'start',c:'#ffd84d'})}
  ${[['K','KNOWLEDGE','#8fd6ff'],['R','RISK MANAGEMENT','#ff6b4a'],['S','SKILLS','#5ee3a6']].map(([c,n,col],i)=>`<g class="in d${i*2+1}"><rect x="110" y="${150+i*170}" width="500" height="140" fill="none" stroke="${col}" stroke-width="3"/>${T(160,(235+i*170),c,{s:64,c:col,f:'Barlow Condensed,sans-serif',w:700})}${T(220,(215+i*170),n,{s:24,a:'start',c:col})}${T(220,(250+i*170),i===0?'what the learner knows':i===1?'risks the learner can manage':'what the learner can do',{s:18,a:'start',c:'#cfe0f5',f:'Barlow,sans-serif'})}</g>`).join('')}
  <path d="M640 390H700" stroke="#ffd84d" stroke-width="4" marker-end="url(#ahy)"/>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-5 (critical job tasks), 5-6 to 5-7 (importance of the ACS; SBT results) · FAA-S-ACS-25 task structure (K, R, S elements)</div>`});

/* 21 DECISION-BASED */
S.push({ title:'Decision-Based Objectives and Scenario-Based Training', part:'Lesson preparation', tag:'K3d', el:['K3d'], from:'dbo',
html:()=>`<div class="row">
 <div class="col" style="width:820px"><h2 class="t sm in">As training goes on, objectives shift from performance to decisions</h2>
  ${pts(['“Specifically develops <b>pilot judgment and ADM</b> skills”; improper decisions cause a significant percentage of all accidents and the majority of fatal accidents','Rely on a more <b>dynamic</b> environment, ideally suited to <b>scenario-based training</b>: “a highly structured script of real-world experiences”','Teach the learner to gather information and make <b>informed, safe, and timely decisions</b>','They do <b>not preclude maneuver-based training</b>: maneuvers are learned, then integrated into realistic flight situations'],'xs')}
 </div>
 <div class="fig grow">${svg('0 0 800 780',`
  ${T(400,60,'EMPHASIS ACROSS THE COURSE',{s:22,c:'#9db6d6'})}
  <path d="M80 700 L720 700" stroke="#8fd6ff" stroke-width="2" marker-end="url(#ah)"/>${T(400,745,'TRAINING PROGRESS →',{s:18,c:'#9db6d6'})}
  <path d="M80 140 L720 560 L720 700 L80 700Z" fill="url(#hatch)" stroke="#8fd6ff" stroke-width="3" class="in d2"/>
  <path d="M80 700 L80 600 L720 160 L720 700Z" fill="url(#hatchy)" stroke="#ffd84d" stroke-width="3" opacity=".9" class="in d4"/>
  ${T(84,118,'PERFORMANCE-BASED',{s:22,a:'start',c:'#8fd6ff'})}${T(724,138,'DECISION-BASED',{s:22,a:'end',c:'#ffd84d'})}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-5 (shift to decision-based), 5-7 (decision-based objectives), 5-17 (SBT) · shaded areas are conceptual, not data</div>`});

/* PART 4 */
S.push(divider(4,'ORGANIZING','THE MATERIAL','Introduction · Development · Conclusion','div4',['K4 organization of material']));

/* 23 INTRODUCTION */
S.push({ title:'Introduction: Attention, Motivation, Overview', part:'Organization of material', tag:'K4', el:['K4'], from:'amo',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">Open with attention, motivation and an overview, then keep it short</h2><div class="in d1" style="margin-bottom:34px">${ma('AMO')}</div></div>
<div class="grid3" style="flex:1">
 ${card('Attention','Focus each learner on the lesson: tell a story, show a video clip, ask a question, or tell a joke. It must relate to the subject; an unrelated story or joke distracts.',1)}
 ${card('Motivation','Specific reasons why the content is important to know, understand, apply or perform (law of readiness): an example of someone applying it, or an upcoming assessment.',2)}
 ${card('Overview','What is to be covered: a clear, concise presentation of the objective and the key ideas, a road map. A good visual aid can show the path.',3)}
</div>
<div class="fig in d4" style="flex:.8">${svg('0 0 1700 240',`
  ${[['INTRODUCTION','#ffd84d',0,300],['DEVELOPMENT','#8fd6ff',300,1100],['CONCLUSION','#5ee3a6',1400,300]].map(([n,c,x,w])=>`<rect x="${x}" y="70" width="${w}" height="100" fill="none" stroke="${c}" stroke-width="3"/>${T(x+w/2,130,n,{s:30,c,f:'Barlow Condensed,sans-serif',w:700})}`).join('')}
  ${dim(0,40,300,'SHORT')}${dim(300,40,1400,'MOST OF THE LESSON')}${dim(1400,40,1700,'SHORT')}`)}</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-9 (introduction: attention, motivation, overview; story, video clip, question, joke) · “AMO” is a memory aid · bar lengths are illustrative</div>`});

/* 24 DEVELOPMENT PATTERNS */
const DEV=[['Past to present','The subject is arranged chronologically, from the past to the present or from the present to the past. Best when history is an important consideration.','AIH example: tracing the development of radio navigation systems.'],['Simple to complex','From simple facts or ideas to an understanding of the phenomena or concepts involved. Omit less important information at first.','AIH examples: a toy balloon before a gas turbine engine; Class D, E and G airspace before A, B and C.'],['Known to unknown','Use something the learner already knows as the point of departure, then lead into new ideas and concepts.','AIH example: the magnetic compass before gyroscopic heading indicators.'],['Most frequently used to least used','Start with common usage before progressing to the rarer ones.','AIH example: the basics of navigation, which all pilots use, before a computerized navigation system.']];
S.push({ title:'Development: Four Patterns', part:'Organization of material', tag:'K4', el:['K4'], from:'dev',
html:()=>`<div class="row">
 <div class="col" style="width:760px"><h2 class="t sm in">Order the main body so it makes sense: four patterns</h2>
  <div class="ctl in d2" id="dvb">${DEV.map((d,i)=>`<button class="btn" data-i="${i}" style="font-size:22px">${d[0]}</button>`).join('')}</div>
  <div class="card in d3" style="min-height:250px"><h3 class="y" id="dvh"></h3><p id="dvp"></p><p id="dve" style="margin-top:14px;color:#ffd84d"></p></div>
 </div>
 <div class="fig grow" id="dvf"></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-10 (development: four patterns and their examples)</div>`,
init(el,k){ const f=el.querySelector('#dvf');
  const pics=[
   svg('0 0 800 700',`${L(60,350,740,350,'#8fd6ff',4,'','ah')}${[0,1,2,3].map(i=>`<circle cx="${120+i*190}" cy="350" r="22" fill="#0a2142" stroke="#ffd84d" stroke-width="4"/>${T(120+i*190,300,['EARLY','LATER','RECENT','TODAY'][i],{s:20})}`).join('')}${T(400,450,'CHRONOLOGICAL',{s:26,c:'#ffd84d'})}`),
   svg('0 0 800 700',`${[0,1,2,3].map(i=>blk(120+i*150,560-i*130,150,120+i*130,'',{}) ).join('')}${T(195,520,'SIMPLE',{s:20})}${T(560,100,'COMPLEX',{s:20,c:'#ffd84d'})}<path d="M160 600 L700 120" stroke="#ffd84d" stroke-width="3" marker-end="url(#ahy)"/>`),
   svg('0 0 800 700',`<circle cx="260" cy="350" r="150" fill="url(#hatch)" stroke="#8fd6ff" stroke-width="4"/>${T(260,358,'KNOWN',{s:30})}<circle cx="560" cy="350" r="150" fill="none" stroke="#ffd84d" stroke-width="4" stroke-dasharray="14 10"/>${T(560,358,'NEW',{s:30,c:'#ffd84d'})}<path d="M330 260 C400 200 480 200 520 240" fill="none" stroke="#ffd84d" stroke-width="3" marker-end="url(#ahy)"/>`),
   svg('0 0 800 700',`${[520,380,240,120,50].map((h,i)=>`<rect x="${120+i*120}" y="${620-h}" width="90" height="${h}" fill="url(#hatch)" stroke="${i?'#8fd6ff':'#ffd84d'}" stroke-width="3"/>`).join('')}${T(165,640+28,'COMMON',{s:18})}${T(645,640+28,'RARE',{s:18})}${L(100,620,720,620,'#8fd6ff',2)}`)];
  const set=n=>{ el.querySelector('#dvh').textContent=DEV[n][0]; el.querySelector('#dvp').textContent=DEV[n][1]; el.querySelector('#dve').textContent=DEV[n][2]; f.innerHTML=pics[n]; el.querySelectorAll('#dvb .btn').forEach((b,j)=>b.classList.toggle('on',j===n)); };
  el.querySelectorAll('#dvb .btn').forEach(b=>k.on(b,'click',()=>set(+b.dataset.i))); set(1); }});

/* 25 CONCLUSION */
S.push({ title:'Conclusion', part:'Organization of material', tag:'K4', el:['K4'], from:'concl',
html:()=>`<div class="row">
 <div class="col" style="width:880px"><h2 class="t sm in">The conclusion retraces, relates to the objective, and adds nothing new</h2>
  ${pts(['<b>Retrace</b> the important elements of the lesson','<b>Relate</b> them to the objective: this review and wrap-up reinforces learning and improves retention','<b>No new ideas</b>: they are likely to confuse the learners'],'sm')}
 </div>
 <div class="fig grow">${svg('0 0 760 760',`
  <circle cx="380" cy="380" r="90" fill="url(#hatchy)" stroke="#ffd84d" stroke-width="4"/>${T(380,388,'OBJECTIVE',{s:24,c:'#ffd84d'})}
  ${['ELEMENT 1','ELEMENT 2','ELEMENT 3','ELEMENT 4'].map((n,i)=>{ const a=i*Math.PI/2-Math.PI/4, x=380+260*Math.cos(a), y=380+260*Math.sin(a); return `<g class="in d${i+2}"><rect x="${x-90}" y="${y-36}" width="180" height="72" fill="#0a2142" stroke="#8fd6ff" stroke-width="3"/>${T(x,y+8,n,{s:20})}<path d="M${x-(x-380)*.4} ${y-(y-380)*.4} L${380+(x-380)*.42} ${380+(y-380)*.42}" stroke="#8fd6ff" stroke-width="3" marker-end="url(#ah)"/></g>`; }).join('')}
  <g class="in d7"><rect x="560" y="640" width="180" height="70" fill="none" stroke="#ff6b4a" stroke-width="3" stroke-dasharray="8 6"/>${T(650,683,'NEW IDEA',{s:20,c:'#ff6b4a'})}${L(560,640,740,710,'#ff6b4a',4)}${L(740,640,560,710,'#ff6b4a',4)}</g>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-10 (conclusion)</div>`});

/* PART 5 */
S.push(divider(5,'DELIVERY','METHODS','Lecture · Discussion · Guided discussion · Cooperative learning · Demonstration-performance · Drill and practice · E-learning · Aids · Integrated flight instruction · Problem-based instruction','div5',['K5','K6','K7','K8','K9']));

/* 27 LECTURE */
S.push({ title:'The Lecture', part:'Delivery methods', tag:'K5a', el:['K5a'], from:'lect',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">A lecture fits big groups and new subjects, but can’t measure understanding</h2><div class="in d1" style="margin-bottom:34px">${ma('FIBT')}</div></div>
<div class="grid4">
 ${cardS('F · Formal lecture','To inform, to persuade, or to entertain, with little or no verbal participation by the learners.',1)}
 ${cardS('I · Illustrated talk','The speaker relies heavily on visual aids to convey ideas.',2)}
 ${cardS('B · Briefing','A concise array of facts; listeners normally do not expect elaboration.',3)}
 ${cardS('T · Teaching lecture','Allows some participation and directs learners toward the outcomes. Favored by aviation instructors; prepare it in four steps and rehearse it.',4)}
</div>
<div class="row" style="margin-top:24px;flex:0 0 auto">
 <div class="card in d5" style="flex:1"><h3 class="g">Advantages</h3><p>A convenient way to instruct large groups; introduces new subjects; presents many ideas in a relatively short time; suits background information; supplements other methods.</p></div>
 <div class="card in d6" style="flex:1"><h3 class="r">Limits</h3><p>No precise measure of learner understanding. Retention drops after the first 10–15 minutes. Does not foster motor skills: add active participation mid-lecture.</p></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-10 to 5-11 (lecture method, types of lecture, teaching lecture), p. 5-13 (advantages and disadvantages) · “FIBT” is a memory aid</div>`});

/* 28 DISCUSSION + GUIDED DISCUSSION */
S.push({ title:'Discussion and Guided Discussion', part:'Delivery methods', tag:'K5b/K5c', el:['K5b', 'K5c'], from:'gd',
html:()=>`<h2 class="t sm in">Guided discussion draws the answer out with how and why questions</h2>
<div class="row">
 <div class="col" style="flex:1">
  ${cardS('Discussion','A short lecture for basic knowledge, then instructor-learner and learner-learner discussion. Improves recall and use of the information and develops HOTS. Keep the instructor’s own talk to a minimum.',1)}
  ${cardS('Guided discussion','Draws out the learner’s knowledge to make sure information was correctly received and interpreted. The learner needs background first (reading or a short lecture). Usable in class and in pre- and postflight briefings; introduction, discussion, conclusion.',2)}
 </div>
 <div class="col" style="flex:1">
  <div class="card in d3"><h3 class="y">Lead-off and follow-up questions</h3>${pts(['<b>Lead-off:</b> opens an area; plan at least one per learning outcome; usually begins with <b>how</b> or <b>why</b>','<b>Follow-up:</b> explain more thoroughly, or bring the discussion back on track','Avoid short-fact and yes/no questions','After each outcome, an <b>interim summary</b>'],'xs')}
  <p style="font-size:22px;margin:14px 0 0;color:#cfe0f5">“Why does an aircraft normally require a longer takeoff run at Denver than at New Orleans?” opens a discussion; “Would you expect … Denver or New Orleans?” ends with one word.</p></div>
 </div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-13 (discussion and guided discussion methods), p. 5-14 to 5-15 (questions; planning; Denver example; interim summary)</div>`});

S.push({ title:'Question Types: Overhead, Rhetorical, Direct, Reverse, Relay', part:'Delivery methods', tag:'K5c', el:['K5c'], from:'gd2',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">Five question types defined in the AIH glossary</h2><div class="in d1" style="margin-bottom:34px">${ma('ORDRR')}</div></div>
<div class="row">
 <div class="col" style="flex:1.2">${pts(['<b>Overhead:</b> directed to the entire group to stimulate thought; may be used as the lead-off question','<b>Rhetorical:</b> asked to stimulate group thought; normally answered by the instructor; more common in lecturing','<b>Direct:</b> used for follow-up, directed at a specific individual','<b>Reverse:</b> a learner’s question returned to the same individual to answer','<b>Relay:</b> a learner’s question redirected to another individual'],'sm')}</div>
 <div class="col in d4" style="flex:1"><div class="card"><h3 class="y">In Chapter 5</h3><p>“An instructor may answer a question with a question and direct that question back to the person posing the question or other participant.” Back to the asker is a <b>reverse</b> question; to someone else, a <b>relay</b> question.</p><p style="margin-top:14px">“Effective use of questions may result in more learning than any other single technique used by instructors.”</p></div></div>
</div>
<div class="src">AIH FAA-H-8083-9B Glossary (overhead, rhetorical, direct, reverse, relay questions) · Ch. 5, p. 5-14 · “ORDRR” is a memory aid</div>`});

/* 30 COOPERATIVE */
S.push({ title:'Cooperative or Group Learning', part:'Delivery methods', tag:'K5d', el:['K5d'], from:'coop',
html:()=>`<div class="row">
 <div class="col" style="width:820px"><h2 class="t sm in">Small mixed groups learn from each other, and each learner stays accountable</h2>
  <p class="lead in d1" style="font-size:23px">Research: better test scores, higher self-esteem, improved social skills, greater comprehension; it continually requires active participation.</p>
  ${pts(['<b>Small, heterogeneous groups</b>; <b>clear, complete instructions</b>','Learners own the objectives; opportunity for success; access to the information; <b>sufficient time</b>','<b>Individual accountability</b>; recognition for group success','Time afterward to <b>reflect</b> on how they worked as a team','The leader or instructor is a <b>coach or facilitator</b>'],'xs')}
  <div class="card in d6" style="padding:12px 22px"><p style="font-size:22px"><b class="y">AIH example.</b> After a weight and balance lecture, small groups solve a problem together, then each learner solves one alone.</p></div>
 </div>
 <div class="fig grow">${svg('0 0 800 760',`
  ${[[230,230],[570,230],[230,560],[570,560]].map(([x,y],g)=>`<g class="in d${g+2}"><circle cx="${x}" cy="${y}" r="120" fill="url(#hatch)" stroke="#8fd6ff" stroke-width="3"/>${[0,1,2].map(j=>{ const a=j*2.09+g; return `<circle cx="${x+55*Math.cos(a)}" cy="${y+55*Math.sin(a)}" r="22" fill="#0a2142" stroke="${['#8fd6ff','#ffd84d','#5ee3a6'][j]}" stroke-width="4"/>`; }).join('')}</g>`).join('')}
  <circle cx="400" cy="395" r="30" fill="#0a2142" stroke="#ff6b4a" stroke-width="4"/>${T(400,402,'CFI',{s:16,c:'#ff6b4a'})}
  ${[[230,230],[570,230],[230,560],[570,560]].map(([x,y])=>L(400+(x-400)*.18,395+(y-395)*.18,400+(x-400)*.55,395+(y-395)*.55,'#ff6b4a',2,'6 6')).join('')}`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-21 (cooperative or group learning; conditions and controls) · Ch. 5, p. 5-1 (weight and balance scenario)</div>`});

/* 31 DEMONSTRATION-PERFORMANCE */
const DP=[['Explanation','Instructor','Clear, pertinent to the objectives, based on the learners’ experience: the precise actions and the end result. Encourage questions before leaving this phase.'],['Demonstration','Instructor','Show the actions necessary to perform the skill; exclude extraneous activity. Any deviation from the explanation is acknowledged and explained at once.'],['Learner performance','Learner','The learner performs the skill as soon as possible after the demonstration; allot enough time for meaningful activity…'],['Instructor supervision','Instructor + learner','…while the instructor supervises and coaches as necessary. Separate actions that occur at the same time.'],['Evaluation','Learner alone','The learner works independently; the instructor judges the performance and, from it, the effectiveness of the instruction.']];
S.push({ title:'Demonstration-Performance Method', part:'Delivery methods', tag:'K5e', el:['K5e'], from:'dp',
html:()=>`<h2 class="t sm in">Explain, show, let them do it, coach, then evaluate</h2>
<div class="fig in d1" style="flex:0 0 270px">${svg('0 0 1700 330',`
  ${DP.map((d,i)=>{ const x=i===3?660:i===4?1300:i*340, w=i===2||i===3?600:i===4?400:320, y=i===3?190:60; return `<g class="dpp" data-i="${i}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="110" fill="#0a2142" stroke="#8fd6ff" stroke-width="3"/>${T(x+w/2,y+48,(i+1)+' · '+d[0].toUpperCase(),{s:24,f:'Barlow Condensed,sans-serif',w:700})}${T(x+w/2,y+84,d[1],{s:17,c:'#9db6d6'})}</g>`; }).join('')}
  ${L(660,170,660,190,'#ffd84d',2)}${L(1260,170,1260,190,'#ffd84d',2)}${T(960,320,'PERFORMANCE + SUPERVISION OVERLAP',{s:18,c:'#ffd84d'})}
  <rect id="dpt" x="0" y="20" width="6" height="290" fill="#ffd84d"/>`)}</div>
<div class="row" style="margin-top:20px;gap:36px">
 <div class="card in d2" style="flex:.85"><h3 class="y" id="dph"></h3><p id="dpp"></p><p style="margin-top:14px;font-size:22px;color:#9db6d6">Best for mental or physical skills that require practice; based on the principle that <b style="color:#fff">people learn by doing</b>.</p></div>
 <div class="col in d3" style="flex:1.15;gap:6px"><img class="figi" src="img/fig9-7.webp" alt="AIH Figure 9-7: the teaching process, the demonstration-performance method and the telling-and-doing technique side by side"><div class="figc"><b>Figure 9-7.</b> Teaching process · demonstration-performance · telling-and-doing (learner tells, instructor does is the key transition). AIH p. 9-7</div></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-21 to 5-22 (demonstration-performance method, five phases) · Ch. 9, p. 9-6 to 9-8 (telling-and-doing technique; Figure 9-7)</div>`,
init(el,k){ let i=0, man=false; const set=n=>{ i=n; el.querySelector('#dph').textContent=(n+1)+' · '+DP[n][0]; el.querySelector('#dpp').textContent=DP[n][2]; el.querySelectorAll('.dpp rect').forEach((r,j)=>r.setAttribute('stroke',j===n?'#ffd84d':'#8fd6ff')); };
  el.querySelectorAll('.dpp').forEach(g=>k.on(g,'click',()=>{ man=true; set(+g.dataset.i); })); set(0);
  const t=el.querySelector('#dpt'); k.raf(ts=>{ const x=(ts/12)%1700; t.setAttribute('x',x); if(!man){ const n=x<340?0:x<660?1:x<1300?2:4; if(x>=660&&x<1260&&Math.floor(ts/1500)%2) { if(i!==3) set(3);} else if(n!==i) set(n); } }); }});

/* 32 DRILL AND PRACTICE */
S.push({ title:'Drill and Practice', part:'Delivery methods', tag:'K5f', el:['K5f'], from:'drill',
html:()=>`<div class="row">
 <div class="col" style="width:780px"><h2 class="t sm in">Drill and practice: use it or lose it</h2>
  ${pts(['Based on Thorndike’s <b>law of exercise</b>: connections are strengthened with practice and weakened when practice is discontinued (“use it or lose it”)','The human mind rarely retains, evaluates and applies new concepts or practices after <b>one exposure</b>','Learners do not “perform crosswind landings during one instructional flight”: every time practice occurs, learning continues','The instructor provides practice opportunities and <b>directs the process toward an objective</b>'],'xs')}
  <div class="ctl in d6"><button class="btn on" id="dk">Keep practicing</button><button class="btn" id="ds">Stop practicing</button></div>
 </div>
 <div class="fig grow"><canvas id="dc"></canvas></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-22 (drill and practice method) · Ch. 3, p. 3-13 (law of exercise) · curve is conceptual, not data</div>`,
init(el,k){ const c=el.querySelector('#dc'), g=c.getContext('2d'); c.width=820; c.height=760; let stop=false, t0=0;
  const b1=el.querySelector('#dk'), b2=el.querySelector('#ds');
  k.on(b1,'click',()=>{stop=false; t0=0; b1.classList.add('on'); b2.classList.remove('on');}); k.on(b2,'click',()=>{stop=true; t0=0; b2.classList.add('on'); b1.classList.remove('on');});
  k.raf(t=>{ if(!t0) t0=t; const p=Math.min(1,(t-t0)/3500); g.clearRect(0,0,820,760);
   g.strokeStyle='#8fd6ff'; g.lineWidth=2; g.beginPath(); g.moveTo(80,40); g.lineTo(80,680); g.lineTo(780,680); g.stroke();
   g.fillStyle='#9db6d6'; g.font='600 20px JetBrains Mono, monospace'; g.fillText('SKILL',90,40); g.fillText('SESSIONS →',620,720);
   g.lineWidth=5; g.strokeStyle='#5ee3a6'; g.beginPath(); for(let i=0;i<=300;i++){ const x=80+i*1.4, y=680-560*(1-Math.exp(-i/70)); i?g.lineTo(x,y):g.moveTo(x,y);} g.stroke();
   for(let i=0;i<6;i++){ const xi=80+i*70; g.fillStyle='#ffd84d'; g.beginPath(); g.arc(xi,680-560*(1-Math.exp(-i*50/70)),8,0,7); g.fill(); }
   const y0=680-560*(1-Math.exp(-300/70)); g.strokeStyle=stop?'#ff6b4a':'#5ee3a6'; g.setLineDash(stop?[12,8]:[]); g.beginPath(); g.moveTo(500,y0);
   for(let i=0;i<=p*200;i++){ const x=500+i*1.4, y= stop ? y0+ (680-y0)*.55*(1-Math.exp(-i/80)) : y0-(y0-110)*(1-Math.exp(-i/120)); g.lineTo(x,y);} g.stroke(); g.setLineDash([]);
   g.fillStyle=stop?'#ff6b4a':'#5ee3a6'; g.font='700 24px Barlow, sans-serif'; g.fillText(stop?'practice stops: skill fades':'practice continues: skill holds',470,stop?560:90); }); }});

/* 33 E-LEARNING */
S.push({ title:'E-Learning', part:'Delivery methods', tag:'K6', el:['K6'], from:'elearn',
html:()=>`<h2 class="t sm in">E-learning is flexible, but the computer can’t tell when a learner struggles</h2>
<div class="row">
 <div class="card in d2" style="flex:1"><h3 class="g">Advantages</h3>${pts(['Time flexible, accessible anytime and anywhere','Cost competitive, easily updated','Learner-centered; learners control content and pace','Less time on instruction; higher mastery and retention','Distance learning; computer-assisted learning (CAL) is interactive'],'xs')}</div>
 <div class="card in d3" style="flex:1"><h3 class="r">Limitations</h3>${pts(['Lack of peer interaction and personal feedback','Control of the learning situation may be difficult','Good programs may be hard to find; equipment cost','Avoid improper or excessive use: software alone on patterns and landings does not prepare a learner to fly them','“The computer has no way of knowing when a learner is having difficulty”: the instructor monitors'],'xs')}</div>
 <div class="fig" style="flex:.8">${svg('-40 0 640 600',`<g class="in d4"><path d="M280 120V520" stroke="#8fd6ff" stroke-width="5"/><path d="M200 520H360" stroke="#8fd6ff" stroke-width="6"/><g id="bm" style="transition:transform 1s;transform-origin:280px 140px"><path d="M60 140H500" stroke="#8fd6ff" stroke-width="6"/><path d="M60 140L20 260H140Z" fill="url(#hatch)" stroke="#5ee3a6" stroke-width="3"/><path d="M500 140L460 260H580Z" fill="url(#hatch)" stroke="#ff6b4a" stroke-width="3"/>${T(80,300,'FLEXIBLE',{s:20,c:'#5ee3a6'})}${T(520,300,'FEEDBACK',{s:20,c:'#ff6b4a'})}</g><circle cx="280" cy="140" r="14" fill="#ffd84d"/>${T(280,580,'INSTRUCTOR MONITORS',{s:20,c:'#ffd84d'})}</g>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-18 to 5-20 (e-learning: advantages, limitations, improper use, computer-assisted learning)</div>`,
init(el,k){ const b=el.querySelector('#bm'); let s=1; k.every(2200,()=>{ s=-s; b.style.transform=`rotate(${s*4}deg)`; }); }});

/* 34 INSTRUCTIONAL AIDS: characteristics and reasons */
S.push({ title:'Instructional Aids: What, Why, How', part:'Delivery methods', tag:'K7a/K7b', el:['K7a', 'K7b'], from:'aids',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end"><h2 class="t sm in">An aid supports, supplements or reinforces; it is not self-supporting</h2><div class="in d1" style="margin-bottom:34px">${ma('CRG')}</div></div>
<div class="grid2" style="flex:1">
 <div class="card in d2"><h3 class="y">C · Characteristics (instructional aid theory)</h3>${pts(['Carefully selected, well-organized visuals help learners <b>understand and retain</b>','Ideally cover the <b>key points and concepts</b>','Coverage <b>straightforward and factual</b>, easy to recall','Generally, <b>relatively simple</b> aids are best','Must be <b>heard and seen</b> by everyone; colors in clear contrast'],'xs')}</div>
 <div class="card in d3"><h3 class="y">R · Reasons for use</h3>${pts(['<b>Gain and hold attention</b>; audio plus visual is particularly effective; no distracting gimmicks','<b>Retention</b>: studies range from a 10 to 15 percent increase up to as much as 80 percent','Help solve <b>language barrier</b> problems','<b>Clarify relationships</b> between objects and concepts','<b>Teach more in less time</b>'],'xs')}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-23 to 5-25 (instructional aid theory, reasons for use, visibility) · “CRG” is a memory aid</div>`});

/* 34b WORKED: plan an aid with the guidelines */
S.push({ title:'Guidelines for Use of Instructional Aids', part:'Delivery methods', tag:'K7c', el:['K7c'], from:'aidsg',
html:()=>`<h2 class="t sm in">Guidelines: plan each aid from the objective, for a specific point in the lesson</h2>
<div class="in d1">${wxT([
 ['Clearly establish the lesson objective','Example: a wing stalls when the critical AOA is exceeded, regardless of airspeed','Be certain what is to be communicated'],
 ['Gather the necessary data','AFH: critical angle of attack, full stall','Research support material'],
 ['Organize into an outline or lesson plan','Stall drawing at its key point, with safety considerations','All key points in the plan'],
 ['Select the ideas to support with aids','AOA is hard to put into words: one drawing of wing, relative wind, AOA','Concentrate on key points']],
 '').replace('<figcaption></figcaption>','')}</div>
<div class="grid3 in d3" style="margin-top:12px">
 <div class="card" style="padding:10px 18px"><p style="font-size:21px"><b class="y">Simple and compatible</b> with the outcomes; words kept to a minimum; no crutch, no distracting artwork.</p></div>
 <div class="card" style="padding:10px 18px"><p style="font-size:21px"><b class="y">Appeal to the learner</b>, encourage participation, lead to the objective; test sound and visibility.</p></div>
 <div class="card" style="padding:10px 18px"><p style="font-size:21px"><b class="y">Rough draft first</b>: check accuracy, terminology, grammar, spelling, balance, clarity and simplicity.</p></div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-24 to 5-25 (guidelines for use of instructional aids) · AFH FAA-H-8083-3C p. 5-12, Glossary</div>`});

/* 35 AIDS DEMO + TYPES */
S.push({ title:'Instructional Aids: Keep It Simple, and the Types', part:'Delivery methods', tag:'K7d/K7a', el:['K7d', 'K7a'], from:'aids2',
html:()=>`<div class="row">
 <div class="col" style="width:760px"><h2 class="t sm in">Keep it simple: four arrows beat fifteen labels</h2>
  <div class="ctl in d2"><button class="btn" id="ac1">Cluttered</button><button class="btn on" id="ac2">Clean</button></div>
  <div class="card in d3"><h3 class="y">Types of instructional aids</h3>${pts(['<b>Marker board</b>: reusable, joint activity','<b>Supplemental print</b>: charts, diagrams, pictures','<b>Enhanced training materials</b>: syllabi with endorsements; maneuvers guides with the ACS','<b>Projected material</b> · <b>video</b> (does not replace the instructor)','<b>Interactive systems</b> · <b>CAL</b> · <b>models, mock-ups, cut-aways</b>','<b>Test preparation material</b>: rote only, a supplement'],'xs')}</div>
 </div>
 <div class="fig grow">${svg('0 0 860 780',`
  <g transform="translate(430 390)">
   <path d="M-220 0 C-160 -40 160 -40 220 0 C160 20 -160 20 -220 0Z" fill="url(#hatch)" stroke="#8fd6ff" stroke-width="4"/>
   <path d="M0 -40V-230" stroke="#5ee3a6" stroke-width="8" marker-end="url(#ah)"/>${T(0,-250,'LIFT',{s:30,c:'#5ee3a6'})}
   <path d="M0 30V220" stroke="#ff6b4a" stroke-width="8" marker-end="url(#ah)"/>${T(0,262,'WEIGHT',{s:30,c:'#ff6b4a'})}
   <path d="M230 0H390" stroke="#ffd84d" stroke-width="8" marker-end="url(#ah)"/>${T(320,-56,'THRUST',{s:30,c:'#ffd84d'})}
   <path d="M-230 0H-390" stroke="#c7a6ff" stroke-width="8" marker-end="url(#ah)"/>${T(-320,-56,'DRAG',{s:30,c:'#c7a6ff'})}
   <g id="clut" style="opacity:0;transition:opacity .5s">${['CG','CP','AOA','RW','CHORD','DOWNWASH','INDUCED','PARASITE','Vy','Vx','MAC','TAIL LOAD','P-FACTOR','TORQUE','LOAD FACTOR'].map((w,i)=>T(-360+(i*173)%720,-320+((i*97)%640),w,{s:22,c:'#9db6d6'})+L(-360+(i*173)%720,-310+((i*97)%640),(i%3-1)*80,(i%2?-1:1)*30,'#9db6d6',1.5)).join('')}</g>
  </g>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-24 (simple aids, minimal words), 5-25 to 5-28 (types of instructional aids) · PHAK FAA-H-8083-25C Ch. 5, p. 5-1 (four forces)</div>`,
init(el,k){ const c=el.querySelector('#clut'), b1=el.querySelector('#ac1'), b2=el.querySelector('#ac2'); k.on(b1,'click',()=>{c.style.opacity=1;b1.classList.add('on');b2.classList.remove('on');}); k.on(b2,'click',()=>{c.style.opacity=0;b2.classList.add('on');b1.classList.remove('on');}); }});

/* 36 INTEGRATED FLIGHT INSTRUCTION */
S.push({ title:'Integrated Flight Instruction', part:'Delivery methods', tag:'K8', el:['K8'], from:'ifi',
html:()=>`<div class="row">
 <div class="col" style="width:760px"><h2 class="t sm in">Integrated instruction uses outside references and instruments from day one</h2>
  ${pts(['Maneuvers taught <b>both by outside visual references and by flight instruments</b>, from the first time each is introduced; control use is identical','Begins with the <b>first briefing on the flight controls</b>','Builds the habit of monitoring: more precise airspeed control, better landings, navigation and coordination','Some ability to keep control <b>if outside references are lost</b>','It does <b>not</b> prepare learners for marginal weather or IMC'],'xs')}
  <div class="ctl in d6"><button class="btn" data-m="0">Outside</button><button class="btn" data-m="1">Instruments</button><button class="btn on" data-m="2">Integrated</button></div>
 </div>
 <div class="fig grow">${svg('0 0 860 780',`
  <g id="ifo"><path d="M40 60 H820 V420 C700 460 160 460 40 420Z" fill="#12345f" stroke="#8fd6ff" stroke-width="3"/><path d="M40 300 H820 V420 C700 460 160 460 40 420Z" fill="url(#hatch)"/>${L(40,300,820,300,'#eef5ff',3)}${T(430,120,'NOSE ON THE HORIZON',{s:22,c:'#9db6d6'})}<path d="M380 300 L430 260 L480 300" fill="none" stroke="#ffd84d" stroke-width="5"/></g>
  <g id="ifi" transform="translate(430 600)"><rect x="-150" y="-140" width="300" height="280" rx="26" fill="#0a2142" stroke="#8fd6ff" stroke-width="3"/><clipPath id="aic"><circle r="110"/></clipPath><g clip-path="url(#aic)"><rect x="-130" y="-130" width="260" height="130" fill="#2d6aa8"/><rect x="-130" y="0" width="260" height="130" fill="#5b3f22"/>${L(-130,0,130,0,'#eef5ff',3)}</g><circle r="110" fill="none" stroke="#eef5ff" stroke-width="3"/><path d="M-70 0H-22L0 14L22 0H70" fill="none" stroke="#ffd84d" stroke-width="6"/>${T(0,170,'ATTITUDE INDICATOR',{s:18,c:'#9db6d6'})}</g>
  <path id="ifa" d="M730 320 C800 420 760 520 600 590" fill="none" stroke="#5ee3a6" stroke-width="4" stroke-dasharray="10 8" marker-end="url(#ah)"/>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 9, p. 9-10 to 9-11 (integrated flight instruction; habit patterns; procedures) · drawing is illustrative</div>`,
init(el,k){ const o=el.querySelector('#ifo'), i=el.querySelector('#ifi'), a=el.querySelector('#ifa'), bs=[...el.querySelectorAll('[data-m]')];
  const set=m=>{ o.style.opacity=m===1?.2:1; i.style.opacity=m===0?.2:1; a.style.opacity=m===2?1:0; bs.forEach(b=>b.classList.toggle('on',+b.dataset.m===m)); };
  [o,i,a].forEach(x=>x.style.transition='opacity .5s'); bs.forEach(b=>k.on(b,'click',()=>set(+b.dataset.m))); set(2); }});

/* 37 PROBLEM-BASED */
S.push({ title:'Problem-Based Instruction', part:'Delivery methods', tag:'K9', el:['K9'], from:'pbl',
html:()=>`<h2 class="t sm in">Real problems build higher-order thinking: analysis, synthesis, evaluation</h2>
<p class="lead in d1" style="font-size:27px;max-width:1650px">Problem-based learning: lessons involve learners with problems encountered in real life and ask them to find real-world solutions. It starts with a carefully constructed problem with no single solution.</p>
<div class="row" style="margin-top:20px;gap:28px">
 <div class="col" style="flex:1.2">
 ${cardS('Scenario-based training','A highly structured script of real-world experiences in an operational environment. A good scenario tells a story that begins with a reason to fly.',2)}
 ${cardS('Collaborative problem solving','The instructor gives a group (or one learner) a problem and helps only when needed; solving it is part of the learning.',3)}
 ${cardS('Case study','An NTSB accident description with the probable cause removed; learners analyze it, then the instructor shares the NTSB’s determination.',4)}
 </div>
 <div class="card in d5" style="flex:1"><h3 class="y">Effective problems</h3>${pts(['Relate to the real world','Require learners to make decisions','Are open-ended, not limited to one correct answer','Connect to previously learned and new knowledge','Reflect lesson objectives','Challenge learners to think critically'],'xs')}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-16 (problem-based learning; effective problems), 5-17 (SBT), 5-18 (collaborative problem solving, case study)</div>`});

/* 38 HOTS */
const HS=['Set up the problem.','Determine learning outcomes for the problem.','Solve the problem or task.','Reflect on problem-solving process.','Consider additional solutions through guided discovery.','Reevaluate solution with additional options.','Reflect on this solution and why it could be the best solution.','Consider what “best” means (Is it situational?).'];
S.push({ title:'Teaching HOTS: The Basic Approach', part:'Delivery methods', tag:'K9', el:['K9'], from:'hots',
html:()=>`<div class="row">
 <div class="col" style="width:700px"><h2 class="t sm in">Teach higher-order thinking in eight steps, inside a good scenario</h2>
  <p class="lead in d1" style="font-size:23px">Analysis, synthesis and evaluation, taught throughout the curriculum, simple to complex and concrete to abstract.</p>
  <div class="card in d2"><h3 class="y">A good scenario</h3>${pts(['Is not a test','Will not have one right answer','Does not offer an obvious answer','Should not promote errors','Should promote situational awareness and opportunities for decision-making'],'xs')}</div>
 </div>
 <div class="fig grow">${svg('0 0 900 820',HS.map((h,i)=>`<g class="in d${i+1}"><rect x="${60+(i%2)*420}" y="${40+Math.floor(i/2)*190}" width="380" height="150" fill="#0a2142" stroke="${i===7?'#ffd84d':'#2d6aa8'}" stroke-width="3"/>${T(100+(i%2)*420,(115+Math.floor(i/2)*190),String(i+1),{s:46,c:'#ffd84d',f:'Barlow Condensed,sans-serif',w:700})}<foreignObject x="${140+(i%2)*420}" y="${55+Math.floor(i/2)*190}" width="285" height="125"><div style="font:600 23px/1.25 Barlow,sans-serif;color:#e3edfa">${h}</div></foreignObject></g>`).join('')+`<path d="M440 115H470M440 305H470M440 495H470M440 685H470" stroke="#8fd6ff" stroke-width="3" marker-end="url(#ah)"/>`)}</div>
</div>
<div class="src">AIH FAA-H-8083-9B Ch. 5, p. 5-16 (teaching HOTS), 5-17 (basic approach to teaching HOTS, exact steps; a good scenario)</div>`});

/* PART 6 */
S.push(divider(6,'RISK &amp;','SKILL','Selecting a teaching method · Preparing the lesson plan','div6',['R1 selecting a teaching method','S1 prepare a lesson plan']));

/* 40 R1 */
S.push({ title:'Risk: Selection of Teaching Method', part:'Risk management', tag:'R1', el:['R1'], from:'r1',
html:()=>`<h2 class="t sm in">R1: a method that cannot reach the objective leaves a learner who looks trained but is not</h2>
<div class="in d1">${chain([['Method does not fit the outcome','e.g. lecture for a motor skill','bad'],['Words without the skill','or rote answers only',''],['Gaps and faulty habits','difficult to correct later','bad']],['hazard','risk'],'Selecting a teaching method that does not fit the objective')}</div>
<div class="grid3" style="margin-top:22px">
 <div class="card in d2"><h3 class="y">Identify</h3><p>The lecture “does not foster … motor skills.” Relying only on software for patterns and landings, or on test-prep material (rote, the lowest level of learning), are named FAA examples.</p></div>
 <div class="card in d3"><h3 class="r">Assess</h3><p>Applicants who passed the knowledge test “sometimes exhibit a lack of knowledge during oral questioning.” Faulty habits are difficult to correct and need to be addressed as soon as possible.</p></div>
 <div class="card in d4" style="border-color:#5ee3a688"><h3 class="g">Mitigate</h3><p>Let “the setting and purpose of the lesson” determine the method; normally combine methods; skills that require practice get demonstration-performance; monitor, review and assess periodically.</p></div>
</div>
<div class="src">FAA-S-ACS-25 FI.I.C.R1 · AIH FAA-H-8083-9B Ch. 5, p. 5-10 (method choice), 5-13 (lecture), 5-19 (e-learning misuse), 5-21 (demonstration-performance), 5-22 (selecting a method), 5-23 (faulty habits), 5-28 (test preparation) · RMH FAA-H-8083-2A Preface</div>`});

const R1=[['Lecture','Large groups; many ideas in a short time; background information','No precise measure of understanding; does not foster motor skills','5-13'],['Discussion / guided discussion','Active participation; draws out and checks the learner’s knowledge; leads to risk management and ADM','Learners need background first; the instructor keeps it on the subject','5-13 to 5-16'],['Cooperative or group learning','Better scores and comprehension; continual active participation','Depends on conditions and controls: groups, instructions, accountability, time','5-21'],['Demonstration-performance','Mental or physical skills that require practice','Needs enough time for meaningful practice; demonstration must match the explanation','5-21 to 5-22'],['Drill and practice','Strengthens connections with practice','Must be directed toward an objective','5-22'],['E-learning / CAL','Time flexible, learner-centered, high mastery and retention','No peer interaction or personal feedback; improper or excessive use; the computer can’t tell when a learner struggles','5-18 to 5-19'],['Problem-based instruction','Develops HOTS and decision-making','The problem must be well built: real, open-ended, tied to the objective','5-16 to 5-17']];
S.push({ title:'Matching the Method to the Lesson', part:'Risk management', tag:'R1', el:['R1'], from:'r1sel',
html:()=>`<h2 class="t sm in">Each method has a job it does well and a limit the FAA names</h2>
<div class="card in d1" style="padding:8px 14px"><table class="tbl"><thead><tr><th>Method</th><th>Best use (AIH)</th><th>Limit or risk (AIH)</th><th>AIH p.</th></tr></thead><tbody>${R1.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td style="color:#ffd2c7">${r[2]}</td><td class="p">${r[3]}</td></tr>`).join('')}</tbody></table></div>
<p class="in d2" style="font-size:21px;color:#cfe0f5;margin:10px 0 0">“The instructor’s success is determined to a large degree by the ability to organize material and to select and utilize a teaching method appropriate to a particular lesson.” (p. 5-22)</p>
<div class="src">FAA-S-ACS-25 FI.I.C.R1 · AIH FAA-H-8083-9B Ch. 5 (pages per row)</div>`});

/* 41 S1 LESSON PLAN BUILDER */
const LPA={ a:[['Lesson','Airspace · classroom ground lesson'],['Objective','Identify each airspace class and its entry, equipment and weather requirements'],['Elements','Classes A, B, C, D, E and G · special use airspace'],['Equipment','Sectional chart · whiteboard'],['Method','Teaching lecture with lead-off questions; simple to complex: Class D, E and G before A, B and C'],['Instructor','Introduce (attention, motivation, overview) · teach with the sectional · ask lead-off questions · conclude: retrace and relate to the objective'],['Student','Identify airspace on the sectional · answer questions'],['Completion','Correctly identifies all classes and their requirements on a sample route']],
 b:[['Lesson','Steep Turns · maneuver introduction and ground lesson'],['Objective','Learner performs steep turns to Private Pilot ACS standards'],['Elements','Back pressure for more total lift · load factor · overbanking tendency · entry, roll-in, rollout · clearing the area'],['Equipment','Piper Pilot 100i · whiteboard · Private Pilot ACS'],['Method','Demonstration-performance: explanation on the ground, demonstration in flight, learner performance under supervision, evaluation'],['Instructor','Explain and demonstrate · coach during practice · evaluate'],['Student','Explain the maneuver · fly it after the demonstration · self-assess'],['Completion','About 45° bank · altitude ±100 ft · airspeed ±10 kt · bank ±5° · roll out on entry heading ±10°']]};
S.push({ title:'Skill: Prepare a Lesson Plan', part:'Skill', tag:'S1', el:['S1'], from:'s1',
html:()=>`<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:28px"><h2 class="t sm in" style="flex:1;font-size:46px;white-space:nowrap">Two lesson plans</h2>
 <div class="ctl in d1" style="margin-bottom:30px"><button class="btn on" id="s1a" style="font-size:21px">a. Aeronautical knowledge ground lesson applicable for a classroom</button><button class="btn" id="s1b" style="font-size:21px">b. Maneuver introduction and ground lesson</button></div></div>
<div class="row">
 <div class="lp in d2" id="s1g" style="flex:1;align-self:flex-start;font-size:22px"></div>
 <div class="col" style="width:420px">
  <div class="card in d3"><h3 class="y">Checklist</h3>${pts(['Measurable objective','Method fits content','Aids: key points only','Intro · development · conclusion','Standards tie to the ACS'],'xs')}</div>
  <button class="btn in d4" id="s1r">Draw it again</button>
 </div>
</div>
<div class="src">FAA-S-ACS-25 FI.I.C.S1 · AIH FAA-H-8083-9B Ch. 5, p. 5-9 to 5-11, 5-21 · Ch. 7, p. 7-7 to 7-9 · AIM Ch. 3 (airspace) · AFH FAA-H-8083-3C p. 10-2 · FAA-S-ACS-6C PA.V.A.S2–S5 · plans are examples</div>`,
init(el,k){ let m='a'; const g=el.querySelector('#s1g'); const draw=()=>{ g.innerHTML=LPA[m].map(([h,v])=>`<div>${h}</div><div class="s1v" style="opacity:0;transition:opacity .4s">${v}</div>`).join(''); [...g.querySelectorAll('.s1v')].forEach((d,i)=>k.after(150+i*220,()=>d.style.opacity=1)); };
  const a=el.querySelector('#s1a'), b=el.querySelector('#s1b');
  k.on(a,'click',()=>{m='a';a.classList.add('on');b.classList.remove('on');draw();}); k.on(b,'click',()=>{m='b';b.classList.add('on');a.classList.remove('on');draw();}); k.on(el.querySelector('#s1r'),'click',draw); draw(); }});



DECK.start();
}

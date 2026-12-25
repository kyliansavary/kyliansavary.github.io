/* Teach view, 'deck' family (Pilot Qualifications, Cross-Country, Systems, Performance, Principles of Flight): what a block of
   text is and how the slides of maneuvers/_deck are laid out in large type. Used by teach.js; styles in teach-deck.css.
   A slide is a title, a line of introduction, a row of columns (text, and a drawing in .fig) and often a flow strip (svg.ce) below.
   A slide with controls (sliders, buttons, date fields) keeps the controls and their result together: LIVE is one block. */
(() => {
'use strict';
const LIVE = '.scn,.fcsim,.stroke4,.leansim,.pss,.altchoose,.fuelcalc,.gscheck,.dacalc,.wbcalc,.liftx,.bankx,#medCalc,#bmCheck,#curCalc,#cfiTl';
const LIST = '.pts>li,.steps>li,ol.wk>li,.ws>li,.route-l>li';
const TEXT = '.tk,.why,.lead,.quote,.eq,.eqn,.wkh,.legend,.figcap,p.dim,.card,.tile,.smap>div,.ann,.rstrip>.cert,div.wk>div,table tr:has(td),div:has(>svg.ce),.row p:not([class]),.col>h3';
const GRID = '.stats3,.grid2,.grid3,.grid4,.smap,.rstrip,.errs,div.wk,.s>div[style*="grid-template"]';
const COUNT = [['ol.steps', 'st'], ['ol.wk', 'w'], ['ol.ws', 'w'], ['ol.route-l', 'r'], ['.wx tbody', 'wx']];
const each = (root, sel, fn) => root.querySelectorAll(sel).forEach(x => { if (!x.closest('aside')) fn(x); });
const larger = (t, k) => { t.style.setProperty('--tc-lab', (parseFloat(getComputedStyle(t).fontSize) * k).toFixed(1) + 'px'); t.classList.add('tc-lab'); }; // no effect in Study
const shown = x => x.offsetHeight > 0;

/* larger labels in a drawing: each grows as far as its box, the other labels and the lines beside it allow, up to 'top' times */
function labels(v, top) {
  const rect = x => { const b = x.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
  const meet = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b, holds = (a, b) => a.l <= b.l + 1 && a.r >= b.r - 1 && a.t <= b.t + 1 && a.b >= b.b - 1;
  const list = [...v.querySelectorAll('text')].map(t => ({ t, o: rect(t), a: getComputedStyle(t).textAnchor, k: top })).filter(x => x.o.r > x.o.l);
  const grown = ({ o, a, k }) => { const w = (o.r - o.l) * (k - 1), h = (o.b - o.t) * (k - 1), m = 2; return { l: o.l - m - (a === 'end' ? w : a === 'middle' ? w / 2 : 0), r: o.r + m + (a === 'end' ? 0 : a === 'middle' ? w / 2 : w), t: o.t - h * .7, b: o.b + h * .2 }; };
  const shapes = [v, ...v.querySelectorAll('rect,line,path,circle')].map(rect).filter((q, i, all) => !i || q.r - q.l < all[0].r - all[0].l || q.b - q.t < 4);
  const bad = x => { const g = grown(x); return shapes.some(q => holds(q, x.o) ? !holds(q, g) : meet(q, g) && !meet(q, x.o)) || list.some(y => y !== x && meet(g, grown(y)) && !meet(x.o, y.o)); };
  for (let n = 0; n < 12; n++) { const hit = list.filter(x => x.k > 1.02 && bad(x)); if (!hit.length) break; hit.forEach(x => { x.k = Math.max(1, x.k - .05); }); }
  list.forEach(x => { if (x.k > 1.02) larger(x.t, x.k); });
}

window.__teachFamily = {
  size: 'scale',
  units: LIVE.split(',').concat((LIST + ',' + TEXT).split(',').map(x => `${x}:not(:is(${LIVE},.card,.tc-pic) *)`)).join(','),
  heads: '.tk,.why,.lead,.quote,.eqn,.eq,.wkh,h3',
  cites: !/pilot-qualifications/.test(location.pathname), // that lesson is about the regulations: their numbers stay
  hide: '.s>div.acs,.card .src,.col>.src,.scn>*>.src,.src2,.dsrc,.quote cite',
  prepare(el, r) {
    each(el, '.pg,.pg *', x => x.classList.add('tc-fixed'));
    if (el.querySelector('h1')) { el.classList.add('tc-first'); each(el, '.row *', x => x.classList.add('tc-fixed')); return; }
    if (r.fig) el.style.setProperty('--tc-figh', r.fig + 'px'); // height of a drawing that has a text above or below it
    if (r.solid) each(el, r.solid, x => { x.classList.add('tc-fixed'); x.querySelectorAll('*').forEach(y => y.classList.add('tc-fixed')); }); // sizes given in teach-deck.css
    each(el, '.row>.col', x => { if (!x.textContent.trim() && !x.querySelector('svg,img,input')) x.classList.add('tc-hide'); });
    each(el, '.fig,.draw-wrap,.row svg:not(.ce)', x => { // the proportions of each drawing
      const v = (x.matches('svg') ? x : x.querySelector('svg')), b = v && v.viewBox.baseVal; if (b && b.width) x.style.setProperty('--tc-ar', (b.width / b.height).toFixed(3));
    });
    // a drawing outside a control panel is the picture: with its whole column if there is nothing else in it but a caption
    each(el, '.fig,.ffig,.pf,.draw-wrap,.col>svg,.col>img', x => {
      if (x.closest(LIVE + ',.card')) return;
      const c = x.parentElement;
      (c.matches('.row>.col') && ![...c.children].some(k => k !== x && !k.matches('.figcap,.fig,.ffig,.pf,img')) ? c : x).classList.add('tc-pic');
    });
    each(el, 'td.v,td.res', x => { if (x.textContent.trim().length < 14) x.classList.add('tc-nb'); }); // "1.3 gal" stays on one line
    // the flow strip and the drawings named in a rule (lab: how much larger): larger labels, never wider than their box
    each(el, 'svg.ce', v => {
      const two = [...v.querySelectorAll('.nd')].some(g => g.querySelectorAll('.sub').length > 1);
      [['.nd text:not(.sub)', 1.16], ['.nd .sub', two ? 1.12 : 1.28], ['.lb text', 1.2]].forEach(([q, k]) => {
        const list = [...v.querySelectorAll(q)];
        list.forEach(t => { const b = t.parentElement.querySelector('rect'), w = t.getBBox().width; if (b && w) k = Math.min(k, (b.width.baseVal.value - 16) / w); });
        if (k > 1) list.forEach(t => larger(t, k));
      });
    });
    if (r.lab) each(el, 'svg:not(.ce)', v => labels(v, r.lab));
    each(el, '.gauge svg', x => x.closest('.gauge').classList.add('tc-fixed'));
  },
  skip(el) { each(el, '.wx.tc-pic,.tc-pic .tc-pic', x => x.classList.remove('tc-pic')); return el.matches('.tc-first'); },
  layout(el) {
    if (el.matches('.tc-first')) return;
    later(el);
    each(el, '.tc-void', x => { if (!x.closest('.tc-off,.tc-hide') && [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) for (let q = x; q !== el; q = q.parentElement) q.classList.remove('tc-void'); }); // only its source was hidden
    // a column whose blocks are all on other parts leaves its place to the others
    each(el, '.row>*', x => { if (!x.matches('.tc-pic,.tc-off,.tc-hide') && ![...x.querySelectorAll('*')].concat(x).some(y => y.getClientRects().length && (y.matches('svg,img,input,button') || [...y.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !y.closest('thead,figcaption') && !(y.matches('th') && !x.querySelector('td')?.offsetHeight)))) x.classList.add('tc-void'); });
    // hidden items do not count: later parts go on with the right number
    COUNT.forEach(([sel, name]) => each(el, sel, l => {
      let n = +((/counter-reset:\s*\w+\s+(\d+)/.exec(l.getAttribute('style') || '') || [])[1] || 0);
      for (const k of l.children) { if (k.matches('.tc-off,.tc-hide')) n++; else break; }
      l.style.setProperty('--tc-n', n);
    }));
    // as many columns as suit the boxes that are left: long texts one above the other, short ones side by side
    each(el, GRID, g => {
      const k = [...g.children].filter(shown), n = k.length; if (!n) return;
      const long = k.reduce((s, x) => s + x.textContent.length, 0) / n, drawn = k.some(x => x.querySelector('svg,.big'));
      const cols = g.clientWidth < 1100 && !drawn ? (long < 45 ? Math.min(2, n) : 1) : drawn ? Math.min(4, n) : long > 110 ? (n > 3 ? 2 : 1) : n === 4 ? 2 : Math.min(3, n);
      g.style.setProperty('--tc-cols', cols);
    });
    // a row with only the drawing left: the drawing takes the width
    each(el, '.row', x => { const k = [...x.children].filter(shown); x.classList.toggle('tc-solo', k.length === 1 && k[0].matches('.tc-pic')); });
    // what stands under the title is centred in the free height, unless a row fills it
    const kids = [...el.children].filter(x => !x.matches('.pg,.src,.kick,aside,.tc-scope,h2') && x.offsetHeight);
    el.querySelectorAll(':scope>.tc-top,:scope>.tc-end').forEach(x => x.classList.remove('tc-top', 'tc-end'));
    if (kids.length) { kids[0].classList.add('tc-top'); kids[kids.length - 1].classList.add('tc-end'); }
  }
};

/* a control was used: the text it wrote gets the size of the rest, and if the new text is longer than the first one was,
   the whole slide gets the largest size that still fits. Text in .tc-fixed has its size from teach-deck.css. */
const TOP = 984, SIDE = 1850, LEAST = 27, teach = () => document.body.classList.contains('teach');
const top = el => parseFloat(el.style.getPropertyValue('--tc-fs')) || 0;
const texts = el => [...el.querySelectorAll('*')].filter(x => x instanceof HTMLElement && !x.closest('h1,h2,svg,aside,.src,.srcl,.tc-scope,.tc-fixed') && [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
function resize(el, v, list) { // the same proportions as in teach.js
  const base = el.tcBase; if (!base) return;
  list.forEach(x => { if (x.tcFs) return; const c = getComputedStyle(x), f = parseFloat(c.fontSize); x.tcFs = f; x.tcWas = x.getAttribute('style'); x.tcLh = parseFloat(c.lineHeight) / f || 1.3; });
  const k = v / base;
  list.forEach(x => {
    const f = x.tcFs, big = f > base * 1.25, to = Math.max(26, big ? Math.max(f, Math.min(f * k, f * (1 + (k - 1) * .5))) : f * k);
    x.style.setProperty('font-size', to.toFixed(1) + 'px', 'important'); x.style.setProperty('line-height', Math.max(1.05, Math.min(x.tcLh, 1.32)).toFixed(2), 'important');
  });
}
function past(el) { // stage pixels below or beside the free area
  const note = el.querySelector('.tc-scope'), room = note && el.matches('.tc-noted') ? note.offsetHeight + 14 : 0; let o = 0;
  el.querySelectorAll('*').forEach(x => {
    if (!(x instanceof HTMLElement) || !x.offsetHeight || /^(B|I|SPAN|SMALL|TC-NB)$/.test(x.tagName) || x.closest('.src,.srcl,.pg,aside,.tc-pic,.tc-scope')) return;
    let t = 0, l = 0; for (let q = x; q && q !== el; q = q.offsetParent) { t += q.offsetTop; l += q.offsetLeft; }
    o = Math.max(o, t + x.offsetHeight - TOP + room, l + x.offsetWidth - SIDE);
  });
  return o;
}
let due = 0;
function later(el) { cancelAnimationFrame(due); due = requestAnimationFrame(() => check(el)); }
function check(el) {
  const v0 = top(el); if (!teach() || !v0 || !el.tcBase || !el.offsetHeight) return;
  const list = texts(el), ok = v => { resize(el, v, list); el.tcNow = v; return past(el) <= 0; };
  if (ok(v0)) return;
  const far = past(el); let lo = Math.min(LEAST, v0), hi = v0; if (!ok(lo)) { if (past(el) > far - 6) ok(v0); return; } // smaller type does not help: leave it
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ok(m)) lo = m; else hi = m; }
  ok(lo);
}
const stage = document.querySelector('#stage') || document.body;
new MutationObserver(list => {
  if (!teach()) return;
  const m = list.find(x => x.addedNodes.length && x.target instanceof HTMLElement && x.target.closest('.s')), el = m && m.target.closest('.s'); if (!el || !el.tcBase) return;
  const fresh = texts(el).filter(x => !x.tcFs); if (!fresh.length) return;
  resize(el, el.tcNow || top(el), fresh); later(el);
}).observe(stage, { childList: true, subtree: true });
['click', 'change'].forEach(n => stage.addEventListener(n, e => { const el = teach() && e.target.closest && e.target.closest('.s'); if (el && el.tcBase && e.target.closest('button,input,select')) later(el); }, true)); // the lessons' buttons stop the event
// some panels go to their next state by themselves until they are touched
new MutationObserver(list => { const m = teach() && list.find(x => x.target.matches('.s button')); if (m) { const el = m.target.closest('.s'); if (el.tcBase) later(el); } }).observe(stage, { attributes: true, attributeFilter: ['class'], subtree: true });

/* deck.js shrinks a full slide with zoom, measured once the page is loaded. If the page opens in Teach it would measure the
   large type, so it measures again as Study. It listens to the load event and has no other door. */
let again = false;
function remeasure() {
  const b = document.body; if (again || !b.classList.contains('teach')) return;
  const sized = [...document.querySelectorAll('.s *')].filter(x => x.tcFs).map(x => [x, x.getAttribute('style')]);
  const put = (x, v) => { if (v == null) x.removeAttribute('style'); else x.setAttribute('style', v); };
  again = true; b.classList.remove('teach'); sized.forEach(([x]) => put(x, x.tcWas));
  dispatchEvent(new Event('load'));
  sized.forEach(([x, v]) => put(x, v)); b.classList.add('teach'); again = false;
}
addEventListener('load', remeasure);
if (document.fonts) document.fonts.ready.then(remeasure);
})();

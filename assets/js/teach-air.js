/* Teach view, 'air' family (Weather, Human Factors, Visual Scanning, Runway Incursion): what a block of text is.
   Used by teach.js. The pictures and drawings keep their own column on every part; the text beside them is divided.
   RULES holds the corrections for single slides (slide numbers as on the page): check it when slides are added or
   removed. They are kept here and not in the pages, because the Weather and Human Factors pages are not to be edited. */
(() => {
'use strict';
const ID = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop();
const RWY = ID === 'runway-incursion', shown = x => x.offsetHeight > 0;
document.documentElement.dataset.air = ID;

const rows = (...n) => ({ parts: { by: 'tr.row', n } }), LAB = ['tr.row', '.wg'];
const RULES = {
  'weather': {
    2: { parts: { by: '.leg', n: [4, 3] } }, 6: { parts: { by: 'tr.row', n: 4 }, cls: 'air-code' }, 128: rows(2), 56: rows(4), 103: rows(5, 4), 109: rows(4, 3), 118: rows(4),
    110: { parts: ['tr.row,.wg'] }, 124: { parts: LAB },
    129: rows(3), 132: rows(3), 133: rows(3), 134: rows(4, 3), 151: rows(3)
  },
  'human-factors': {
    2: { parts: ['.bd>.grid2>.col:first-child>.rmk', '.bd>.grid2>.col:first-child li:nth-child(-n+3)', '.bd>.grid2>.col:first-child li:nth-child(n+4)', '.bd>.grid2>.col:last-child>:nth-child(-n+2)', '.bd>.grid2>.col:last-child>:nth-child(3)'] },
    30: { parts: LAB }, 31: { parts: LAB }, 32: { parts: LAB }, 33: { parts: LAB }, 34: { parts: LAB },
    37: { parts: ['.pts li', '.wg'] }, 38: { parts: { by: '.colc', n: [1, 2] } },
    50: { parts: { by: 'tbody tr', n: [3, 2] } },
    49: { parts: ['.colc:first-child', '.colc:last-child,.wg'] },
    54: { parts: { by: '.colc', n: 1 } }
  },
  'visual-scanning': {
    3: { parts: { by: '.els', n: 1 } }, 5: { parts: ['.quote', '.pts li'] }, 8: { parts: ['.step', '.wg'] },
    14: { parts: ['tr', '.rmk'], picOff: [1] },
    19: { parts: ['tr', '.rmk'], picOff: [1] },
    20: { parts: ['tr.row:nth-child(-n+3)', 'tr.row:nth-child(n+4)', '.g2c>.col'], max: 38 },
    26: { step: 38 }, 28: { parts: ['.colc:first-child', '.colc:last-child,.rmk'] }, 29: { parts: ['.step', '.colc,.box,.rmk'], step: 42 },
    21: { parts: ['.pts li', '.wg'] }, 25: { parts: ['.pts li', '.wg'] }
  },
  'runway-incursion': {
    3: { parts: ['.row>.col:first-child', '.row>.col:last-child>div:nth-child(-n+7)', '.row>.col:last-child>div:nth-child(n+8)'] },
    6: { parts: ['.row>.col:first-child', '.row>.col:last-child'] },
    9: { pic: 58 }, 48: { pic: 44 }, 50: { pic: 26, parts: { by: 'tbody tr', n: 3 } },
    53: { parts: ['.pts li', '.row .card'] }, 60: { parts: ['.pts li', '.row .card'] }
  }
};
if (RULES[ID] && !document.getElementById('teach-rules')) {
  const s = document.createElement('script'); s.type = 'application/json'; s.id = 'teach-rules'; s.textContent = JSON.stringify(RULES[ID]);
  document.head.append(s);
}

const HEADS = 'h4,h5,.lbl,.ref,.tg,b.l,thead,.tc-hide,.tc-off,.tc-void,.tc-nopic';
const BOXES = '.colc,.box,.card2,.els';
const GRIDS = '.cols,.g2c,.g3,.bd>.grid2,.els,.cards';

window.__teachFamily = {
  size: 'scale',
  units: RWY ? '.pts li,.row .card,.s>div>.card,table tbody tr'
    : '.colc,.box,.pts li,.rmk,tr.row,.cards>.card,.leg,.quote,.bd .step,.els .el,.wg,.a4w,.temps,.wx tbody tr',
  hide: RWY ? '' : '.tg', // under a heading: the reference only
  pics: '.air-pic',
  skip: el => el.matches('.ty-title,.ty-div,.div') || RWY && !!el.querySelector('#appr'),
  prepare(el, r) {
    el.querySelectorAll('.pg,.sel button,.tab,.card .n,.lrn-cap,.el .c').forEach(x => x.classList.add('tc-fixed'));
    /* controls have one size of their own: the text beside them decides how large the rest gets */
    el.querySelectorAll('.wg').forEach(w => [w, ...w.querySelectorAll('*')].forEach(x => {
      if (!(x instanceof HTMLElement)) return;
      x.classList.add('tc-fixed');
      if (/font/.test(x.getAttribute('style') || '')) { const f = parseFloat(getComputedStyle(x).fontSize); x.style.setProperty('font-size', (f < 20 ? 30 : f < 34 ? 36 : f) + 'px', 'important'); }
    }));
    if (this.skip(el)) { [...el.children].forEach(x => x.classList.add('tc-fixed')); if (RWY) el.querySelectorAll('h1~p').forEach(x => x.style.setProperty('font-size', '38px', 'important')); return; }
    if (RWY) runway(el, r); else ground(el, r);
  },
  layout(el) {
    /* a box with only its heading left goes too */
    el.querySelectorAll(BOXES).forEach(b => {
      if (!b.matches('.tc-hide,.tc-off,.tc-void') && b.querySelector('.tc-off') && [...b.children].every(c => c.matches(HEADS))) b.classList.add('tc-void');
      for (let q = b.parentElement; b.matches('.tc-void') && q && q !== el && q.children.length && [...q.children].every(c => c.matches(HEADS)); q = q.parentElement) q.classList.add('tc-void');
    });
    el.querySelectorAll(GRIDS).forEach(g => {
      const n = [...g.children].filter(shown).length, half = !!g.closest('.two,.livec');
      g.style.setProperty('--air-cols', half ? 1 : Math.max(1, Math.min(g.matches('.g3,.cols') && n === 3 ? 3 : 2, n)));
    });
  }
};

function ground(el, r) {
  /* a second column of text is not a picture */
  el.querySelectorAll('.two>.pic').forEach(p => { if (!p.querySelector('.frame,svg')) p.classList.replace('pic', 'col'); });
  /* the picture gets the width its own proportions can use; a long strip goes above the text, across the slide */
  const im = el.querySelector('.two>.pic>.frame img'), w = im && +im.getAttribute('width'), h = im && +im.getAttribute('height');
  if (w && h) {
    if (w / h > 2.9 && !el.querySelector('.thumbs,.tabs')) { el.classList.add('air-wide'); el.style.setProperty('--air-h', Math.min(440, Math.round(1690 * h / w + 40)) + 'px'); }
    else if (!r.pic) { const wide = Math.max(30, Math.min(54, (730 * w / h + 40) / 1712 * 100)); el.style.setProperty('--tc-pic', wide.toFixed(1) + '%'); if (wide > 42) el.classList.add('air-one'); }
  }
  el.querySelectorAll('.tw').forEach(t => { const lab = t.nextElementSibling; if (lab && lab.querySelector('.wg')) t.parentElement.classList.add('air-lab'); });
  el.querySelectorAll('.wx tr:last-child td.res').forEach(x => { x.classList.add('tc-fixed'); x.style.setProperty('font-size', '44px', 'important'); });
  el.querySelectorAll('.tlm').forEach(t => t.parentElement.classList.add('air-time'));
  el.querySelectorAll('.bd .step').forEach(x => { x.classList.add('vis'); if (r.step) [x, ...x.querySelectorAll('*')].forEach(y => { y.classList.add('tc-fixed'); if (y.childElementCount === 0 && y.matches('.n,h4,b.n,i.n')) return; y.style.setProperty('font-size', r.step + 'px', 'important'); }); }); // numbered steps, all on the slide at once: nothing builds up here, so Next may go on to the next part
  if (el.querySelector('.livec table')) el.classList.add('air-table');
  if (el.querySelector('.livec .lrn-panel')) el.classList.add('air-panel');
  if (el.querySelector('.bd>.grid2 .acr')) el.classList.add('air-tiles');
}
function runway(el, r) {
  el.querySelectorAll('.btn').forEach(b => b.classList.add('tc-fixed'));
  el.querySelectorAll('.col>div>span.tag').forEach(b => { b.classList.add('tc-fixed'); b.style.setProperty('font-size', '30px', 'important'); });
  el.querySelectorAll('.row>.col>div:first-child').forEach(d => { if (!d.children.length && d.style.fontSize) { d.classList.add('tc-fixed'); d.style.setProperty('font-size', '34px', 'important'); } });
  /* the title stands above the text column in the page: here it goes across the slide, so it stays in place from part to part */
  const row = el.querySelector('.s>.row') || [...el.children].find(x => x.matches('.row')); if (!row) return;
  const h = row.querySelector('h2');
  if (h) { const lead = h.nextElementSibling; row.before(h); if (lead && lead.matches('p.lead')) row.before(lead); }
  el.querySelectorAll('p.lead').forEach(p => { if (p.parentElement === el) p.classList.add('air-sub', 'tc-fixed'); });
  const cols = [...row.children], list = cols.filter(c => [...c.children].filter(x => /flex/.test(x.style.display) && x.querySelector('.sg.l,.sg.m')).length > 3);
  list.forEach(c => { c.classList.add('air-list'); [...c.children].forEach(x => { if (x.querySelector('.sg')) x.classList.add('air-item'); }); });
  if (list.length || (r.parts && !r.pic && Array.isArray(r.parts) && r.parts.some(p => p.startsWith('.row>.col')))) return; // the columns are the parts
  if (row.querySelector('.wx')) el.classList.add('air-said');
  cols.forEach(c => { if (c.matches('.fig') || c.querySelector('.fig') || !c.querySelector('.pts,table,.card,blockquote') || row.querySelector('.pts,table') && c.matches('.grow') && !c.querySelector('.pts,table')) c.classList.add('air-pic'); });
  el.querySelectorAll('.air-pic>.card').forEach(c => { if (c.querySelector(':scope>.btn') && c.children.length > 2) c.classList.add('air-wrap'); });
  /* words in the picture's column: not fitted by teach.js, so one step larger here */
  el.querySelectorAll('.air-pic').forEach(c => c.querySelectorAll('*').forEach(x => {
    if (!(x instanceof HTMLElement) || x.closest('svg,.sg,.btn') || ![...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) return;
    const f = parseFloat(getComputedStyle(x).fontSize); if (f < 34) x.style.setProperty('font-size', (f < 28 ? 32 : 36) + 'px', 'important');
  }));
}
})();

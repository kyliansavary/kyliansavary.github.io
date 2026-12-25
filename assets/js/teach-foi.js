/* Teach view, 'foi' family: the six Fundamentals of Instructing lessons, 14 CFR and Publications, Endorsements, Night
   Operations. Each of them has its own look, but the slides are made of the same pieces: .t (title), .row, .col, .card,
   .pts, .fig, .ctl. prepare() finds the blocks of text (class tc-u) and the pictures (tc-pic) by their shape; teach.js
   divides the slide. It never changes a word. Extra rules a page may use in #teach-rules (see teach.js for the others):
     whole  selector: this stays together as one block        free   selector: this is on every part
     under  selector: controls that belong under the picture  side   true / false: a picture above the text goes beside it
     cols   number of columns for boxes                        solo   true: the picture is a part of its own
     fixed  selector: a diagram made of boxes keeps its own type size
   Classes for cls are in teach-foi.css: tc-down puts the columns under each other. */
(() => {
'use strict';
const BLOCK = /^(DIV|P|UL|OL|TABLE|FIGURE|H3|H4|LABEL|BUTTON|SVG|CANVAS|INPUT|SELECT|DL|IMG)$/i;
const BOX = '.card,.panel,.ix,.paper,.exq,.call,.quote,.lcd,.verdict,.note,.dfn,.lp>div';
const HEAD = 'h3,h4,.lbl,.exq-k';
const CHROME = '.kick,.src,.pg,.tb,.ro,.spine,.tab,aside,.tc-scope';
const len = x => (x.textContent || '').replace(/\s+/g, ' ').trim().length;
const kids = x => [...x.children].filter(c => !c.matches('style,script'));
const ownText = x => [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim());
const wrap = (list, cls) => { const d = document.createElement('div'); d.className = cls; list[0].before(d); d.append(...list); return d; };

/* a drawing, photo or animation, with nothing to read beside it */
function isPic(x) {
  if (!(x instanceof HTMLElement)) return /^(svg)$/i.test(x.tagName);
  if (x.matches('table,.wx')) return false;
  if (x.matches('.fig,figure,canvas,.cebox') || x.matches('img')) return true;
  const k = kids(x); if (ownText(x) || !k.length || x.matches('.card,.row') || live(x)) return false;
  return k.every(c => /^(svg|canvas|img)$/i.test(c.tagName) || c.matches('.figc,figure:not(.wx)')) || x.matches('.col,.grow') && k.some(isPic) && k.every(c => isPic(c) || len(c) < 30);
}
const CONTROL = 'button.btn,button.chk,input,select';
const live = x => x.matches(CONTROL) || !!x.querySelector(CONTROL);
const output = x => !!x.id || x.matches('.read,.verdict') || !!x.querySelector('[id]:not(button):not(input):not(select):not(svg):not(svg *)');
/* width : height of a drawing */
function shape(x) {
  const s = x.matches('svg,canvas,img') ? x : x.querySelector('svg,canvas,img'); if (!s) return 1.5;
  if (/svg/i.test(s.tagName)) { const b = s.viewBox.baseVal; return b && b.height ? b.width / b.height : 1.5; }
  return (+s.getAttribute('width') || s.naturalWidth || s.width || 3) / (+s.getAttribute('height') || s.naturalHeight || s.height || 2);
}

function prepare(el, r) {
  el.tcOwn = true; el.tcRule = r; el.tcPairs = []; el.tcFree = r.free ? [...el.querySelectorAll(r.free)] : [];
  const free = r.free ? [...el.querySelectorAll(r.free)] : [], whole = r.whole ? [...el.querySelectorAll(r.whole)] : [];
  const h = el.querySelector('h2.t');
  if (!h || el.matches('.div') || el.querySelector('.divs,.flapdiv') || el.querySelector('h1')) { el.classList.add('tc-cover'); sizes(el); return; }
  el.classList.add('tc-foi');
  if (r.fixed) el.querySelectorAll(r.fixed).forEach(x => x.classList.add('tc-fixed'));
  const pg = el.querySelector('.pg'); if (pg && parseFloat(getComputedStyle(pg).right) > 200) pg.style.right = '90px'; // clear of the title
  // the title stands on a line of its own above everything
  if (h.parentElement !== el) {
    const box = h.parentElement, top = [...el.children].find(c => c.contains(h));
    top.before(h);
    if (!kids(box).length) box.remove(); else if (box === top && !box.matches('.row')) box.classList.add('tc-subline');
  }
  // controls under the picture they work
  const rows = [...el.querySelectorAll('.row')];
  rows.forEach(row => { const p = kids(row).filter(isPic); if (p.length > 1 && !p.some(c => free.includes(c))) wrap(p, 'col grow tc-stack'); });
  // a photo that shares its column with text: the photo beside, all the text in the other column
  rows.forEach(row => {
    const c = kids(row); if (c.length !== 2 || c.some(isPic) || row.querySelector(r.whole || ':not(*)')) return;
    const with1 = c.filter(x => kids(x).filter(isPic).length === 1 && kids(x).length > 1); if (with1.length !== 1) return;
    const [from] = with1, to = c.find(x => x !== from), pic = kids(from).find(isPic), rest = kids(from).filter(x => x !== pic); if (!to.matches('.col')) return;
    from.before(pic); if (c[0] === from) to.prepend(...rest); else to.append(...rest); from.remove();
  });
  rows.forEach(row => {
    const pic = kids(row).find(isPic); if (!pic) return;
    if (free.includes(pic)) return;
    const list = r.under ? [...row.querySelectorAll(r.under)] : [];
    if (r.under !== '') list.push(...kids(pic).filter(c => c.matches('.ctl')));
    if (!r.under && r.under !== '') kids(row).filter(c => c !== pic && !isPic(c)).forEach(col => {
      const group = kids(col).filter(c => (live(c) || output(c)) && !whole.includes(c));
      if (group.some(live) && group.every(c => len(c) < 130 || c.matches('.ctl'))) list.push(...group);
    });
    if (list.length) { const w = document.createElement('div'); w.className = 'tc-figcol tc-pic'; pic.before(w); w.append(pic, ...list); pic.classList.add('tc-inpic'); }
    else pic.classList.add('tc-pic');
  });
  // a drawing above the text: beside it when it is not a wide strip
  const main = kids(el).filter(c => !c.matches(CHROME) && c !== h);
  const top = main.find(c => !c.matches('.row') && isPic(c) && !free.includes(c));
  if (top) {
    const rest = main.filter(c => c !== top), wide = shape(top);
    if (rest.length && (r.side === undefined ? wide < 2.3 : r.side)) {
      const row = document.createElement('div'); row.className = 'row tc-made'; top.before(row);
      const col = document.createElement('div'); col.className = 'col tc-flat';
      (main.indexOf(top) === 0 ? [top, col] : [col, top]).forEach(x => row.append(x)); col.append(...rest); top.classList.add('tc-pic');
    } else if (r.solo) { top.classList.add('tc-strip', 'tc-u', 'tc-alone'); top.style.setProperty('--tc-r', wide); }
    else { top.classList.add('tc-strip'); top.style.setProperty('--tc-r', wide); if (!rest.length) top.classList.add('tc-alone'); }
  }
  kids(el).forEach(c => { if (!c.matches(CHROME) && c !== h && !c.matches('.tc-subline')) walk(c, el, free, whole); });
  sizes(el); widths(el);
  // words between two marks in a flexible line stay one piece of text
  el.querySelectorAll('li,label,div,p,span').forEach(x => { if (x instanceof HTMLElement && ownText(x) && !x.closest('.src,.pg,.kick,aside') && /flex|grid/.test(getComputedStyle(x).display)) [...x.childNodes].forEach(n => { if (n.nodeType === 3 && n.data.trim()) { const w = document.createElement('tc-run'); n.before(w); w.append(n); } }); });
}

const unit = x => x.classList.add('tc-u');
/* find the blocks inside x */
function walk(x, el, free, whole) {
  if (free.includes(x) || x.matches('.tc-pic,.tc-strip,.tc-hide')) return;
  if (whole.includes(x)) { unit(x); return; }
  if (!(x instanceof HTMLElement) || isPic(x)) { if (x instanceof HTMLElement) { x.classList.add('tc-mid'); unit(x); } return; }
  if (x.matches('ul,ol')) { kids(x).forEach(unit); return; }
  const table = x.matches('table') ? x : x.matches('.card,figure,div') && x.querySelector(':scope>table,:scope>figure>table');
  if (table && !live(x)) {
    const rows = [...table.querySelectorAll('tr')].filter(t => t.querySelector('td')); rows.forEach(unit);
    [...table.querySelectorAll('tr')].filter(t => !t.querySelector('td')).forEach(t => el.tcPairs.push([t, rows]));
    if (x !== table) kids(x).filter(c => !c.contains(table) && !c.matches('figcaption')).forEach(c => c.matches(HEAD) ? el.tcPairs.push([c, rows]) : unit(c));
    return;
  }
  const k = kids(x);
  // a pair of label and text, as in the lesson plan slides
  if (x.matches('.lp') && k.length > 2 && !k[0].querySelector('h4')) { x.classList.add('tc-label'); for (let i = 1; i < k.length; i += 2) { unit(k[i]); el.tcPairs.push([k[i - 1], [k[i]]]); } return; }
  // buttons with the text they change stay together
  if (live(x) && (x.matches('.row') || k.some(output))) {
    const act = k.filter(c => live(c) || output(c));
    if (x.matches('.row') && k.every(c => !live(c) || !k.some(d => d !== c && output(d)))) { k.forEach(c => walk(c, el, free, whole)); return; }
    if (act.length === k.length || x.matches('.row')) { unit(x); return; }
    k.filter(c => !act.includes(c)).forEach(c => walk(c, el, free, whole));
    let run = []; const end = () => { if (run.length > 1) unit(wrap(run, 'col tc-act')); else run.forEach(unit); run = []; };
    [...k, null].forEach(c => { if (c && act.includes(c)) run.push(c); else end(); });
    return;
  }
  if (ownText(x) || !k.some(c => BLOCK.test(c.tagName)) || x.matches('button,label') || k.some(c => c.matches('span') && len(c)) && len(x) < 700) { unit(x); return; }
  if (x.matches(BOX)) {
    const parts = k.filter(c => !c.matches(HEAD)), lines = parts.flatMap(c => c.matches('ul,ol') || c.matches('div') && !ownText(c) && !c.matches('.exq') && kids(c).length > 2 ? kids(c) : [c]);
    if (!x.matches('.lp>div') && (len(x) < 330 || lines.length < 2 || x.matches('.exq,.verdict'))) { unit(x); return; }
  }
  // a heading inside a box or column is shown with whatever follows it
  let heads = []; const close = () => { heads.forEach(([hd, from]) => { const u = [...x.querySelectorAll('.tc-u')].filter(q => from.compareDocumentPosition(q) & 4); el.tcPairs.push([hd, u]); }); };
  let last = null;
  k.forEach(c => {
    if (c.matches(HEAD) || c.matches('div,p') && !ownText(c) === false && len(c) < 60 && c.matches('.dim.mono,.mono.dim')) { last = [c, []]; heads.push(last); return; }
    walk(c, el, free, whole);
    if (last) last[1].push(...(c.matches('.tc-u') ? [c] : c.querySelectorAll('.tc-u')));
  });
  heads.forEach(([hd, u]) => { if (u.length) el.tcPairs.push([hd, u]); else unit(hd); });
}

/* ---------- sizes: the Study size of every text, small print brought up to the ordinary text ---------- */
const SMALLER = '.mono,.tag,.tagx,.memo,.lbl,.rf,.exq-k,.dim,small,.ma,.src,.chip,.lcd,.cal,.sig,.ann,.sg';
const TINTED = '.lead,.pts li,.call,.rmk,.card p,.dim,.quote,.el,.tab,.call *,.icons *'; // teach.css has colours for a dark slide: each lesson keeps its own
const text = el => [...el.querySelectorAll('*')].filter(x => x instanceof HTMLElement && !x.closest('h1,h2,svg,aside,.src,.srcl,.tc-scope,.tc-fixed') && ownText(x));
function sizes(el) {
  const teach = document.body.classList.contains('teach'); if (teach) document.body.classList.remove('teach');
  const list = text(el), w = [];
  list.forEach(x => { const c = getComputedStyle(x), f = parseFloat(c.fontSize); x.tcFs = f; x.tcWas = x.getAttribute('style'); x.tcLh = parseFloat(c.lineHeight) / f || 1.3; if (x.matches(TINTED)) x.style.color = c.color; if (!x.closest('.tc-pic')) w.push([f, x.textContent.length]); });
  if (teach) document.body.classList.add('teach');
  w.sort((a, b) => a[0] - b[0]); let sum = w.reduce((s, x) => s + x[1], 0) / 2; const base = (w.find(x => (sum -= x[1]) <= 0) || [28])[0];
  el.tcBase = base;
  if (el.matches('.tc-foi')) list.forEach(x => { if (x.closest('.tc-inpic,.tc-pic')) return; const lo = x.closest(SMALLER) ? .82 : 1; x.tcFs = x.closest('.wx') ? base : Math.max(x.tcFs, base * lo); if (x.tcFs > base && x.tcFs < base * 1.22 && !x.matches('h3,h4')) x.tcFs = base; });
}
/* a column of fixed width, such as the code before each ACS element, grows with the type */
function widths(el) {
  const b = el.tcBase, k = n => `calc(var(--tc-fs)*${(n / b * 1.12).toFixed(3)})`;
  el.querySelectorAll('[style*="px"]').forEach(x => {
    if (!(x instanceof HTMLElement) || x.closest('.tc-pic,.tc-strip') || x.parentElement.matches('.row') || x.matches('input,img')) return;
    const s = x.style, px = v => /^(\d+(\.\d+)?)px$/.exec(v);
    const w0 = px(s.width || s.flexBasis), h0 = px(s.height); if (h0 && len(x)) { if (w0 && w0[1] === h0[1]) s.height = k(+h0[1]); else { s.minHeight = s.height; s.height = 'auto'; } }
    ['width', 'minWidth', 'flexBasis'].forEach(p => { const m = px(s[p]); if (m && +m[1] < 620 && len(x)) s[p] = k(+m[1]); });
    if (/\dpx/.test(s.gridTemplateColumns) && !x.matches('.tc-g')) {
      const g = s.gridTemplateColumns, sum = [...g.matchAll(/(\d+(?:\.\d+)?)px/g)].reduce((t, m) => t + +m[1], 0);
      s.gridTemplateColumns = sum > 900 ? g.replace(/\b1fr\b/g, 'minmax(0,300fr)').replace(/(\d+(?:\.\d+)?)px/g, 'minmax(0,$1fr)') : g.replace(/(\d+(?:\.\d+)?)px/g, (m, n) => k(+n));
    }
  });
  el.querySelectorAll('.acsl .c,.elr .cd,.elr .ec,.lst .k').forEach(x => { x.style.width = 'auto'; x.style.flex = 'none'; x.style.minWidth = Math.max(...[...x.parentElement.parentElement.querySelectorAll(':scope>*>:is(.c,.cd,.ec,.k)')].map(len)) + 1 + 'ch'; });
}
/* text that a button writes later gets its size too */
function fresh(el) {
  if (!el.isConnected || !document.body.classList.contains('teach') || !el.tcBase) return;
  const list = text(el).filter(x => !x.tcFs && !(/px/.test(x.style.width) && /px/.test(x.style.height))); if (!list.length) return;
  const k = parseFloat(el.style.getPropertyValue('--tc-fs')) / el.tcBase;
  // measured once in the Study look, then remembered: a readout rewritten in every frame must not switch the look each time
  const seen = el.tcSeen || (el.tcSeen = {}), key = x => { const p = x.parentElement; return [x.tagName, x.className, x.getAttribute('style'), p.tagName, p.id, p.className].join('|'); }, keys = list.map(key);
  if (keys.some(q => !seen[q])) {
    document.body.classList.remove('teach');
    list.forEach((x, i) => { const c = getComputedStyle(x); seen[keys[i]] = [parseFloat(c.fontSize), parseFloat(c.lineHeight) / parseFloat(c.fontSize) || 1.3]; });
    document.body.classList.add('teach');
  }
  const f = list.map((x, i) => [...seen[keys[i]], x.getAttribute('style')]);
  list.forEach((x, i) => {
    // inside a text that is already enlarged, only the difference counts
    const p = x.parentElement.closest('*'), up = p && p.style.fontSize && !/font/.test(x.getAttribute('style') || '');
    const inh = up ? parseFloat(p.style.fontSize) : 0, size = Math.max(26, inh && f[i][0] >= inh - 1 ? inh : Math.max(f[i][0], el.tcBase * (x.closest(SMALLER) ? .82 : 1)) * k);
    x.tcFs = size / k; x.tcWas = f[i][2]; x.tcLh = f[i][1];
    x.style.setProperty('font-size', size.toFixed(1) + 'px', 'important'); x.style.setProperty('line-height', Math.min(1.32, f[i][1]).toFixed(2), 'important');
  });
}

/* a choice with a longer text: the type of the slide gets smaller until all of it is on the slide, and stays so until the next part */
function refit(el) {
  if (!el.isConnected || !el.tcBase || !document.body.classList.contains('teach') || !el.matches('.tc-foi')) return;
  const list = [...el.querySelectorAll('*')].filter(x => x.tcFs && x.style.fontSize && !x.closest('.src,.pg,.tc-scope,h2')), note = el.querySelector('.tc-scope'), end = 994 - (note && el.classList.contains('tc-noted') ? note.offsetHeight + 14 : 0);
  const low = () => Math.max(0, ...list.map(x => { if (!x.offsetHeight || /^(B|I|SPAN|SMALL|TC-NB|TC-RUN)$/.test(x.tagName)) return 0; let t = x.offsetHeight, q = x; for (; q && q !== el; q = q.offsetParent) t += q.offsetTop; return t; }));
  let v = parseFloat(el.style.getPropertyValue('--tc-fs')); if (!v) return;
  while (v > 30 && low() > end) {
    v--; const k = v / el.tcBase; el.style.setProperty('--tc-fs', v + 'px');
    list.forEach(x => { const f = x.tcFs; x.style.setProperty('font-size', Math.max(26, f > el.tcBase * 1.25 ? Math.max(f, Math.min(f * k, f * (1 + (k - 1) * .5))) : f * k).toFixed(1) + 'px', 'important'); });
  }
}

/* small labels in a drawing grow as far as their box, the other labels and the lines around them allow */
function labels(el) {
  if (!el.isConnected || !document.body.classList.contains('teach')) return;
  const unitPx = document.getElementById('stage').getBoundingClientRect().width / 1920;
  el.querySelectorAll('svg').forEach(svg => {
    const m = svg.getScreenCTM(); if (!m || !svg.getBoundingClientRect().width || svg.closest('h2,.pg')) return;
    const todo = [...svg.querySelectorAll('text')].filter(t => !t.tcGrown && t.textContent.trim()); if (!todo.length) return;
    const box = x => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, hit = (a, b, p) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > p && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > p;
    const inside = (a, b) => a[0] >= b[0] - 1 && a[2] <= b[2] + 1 && a[1] >= b[1] - 1 && a[3] <= b[3] + 1;
    const frame = box(svg), shapes = [...svg.querySelectorAll('rect,circle,ellipse,line,path,polygon,polyline,image')].filter(x => !x.closest('defs,clipPath,mask,pattern,marker')).map(box).filter(b => b[2] - b[0] + b[3] - b[1] > 0), all = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
    const at = new Map(all.map(t => [t, box(t)])), live = !!el.querySelector('button.btn,input,select');
    todo.forEach(t => {
      t.tcGrown = true; const f = parseFloat(getComputedStyle(t).fontSize), c = t.getScreenCTM(); if (!c) return;
      const now = f * Math.hypot(c.a, c.b) / unitPx, was = at.get(t); if (now >= 30 || was[2] - was[0] < 1) return;
      const others = all.filter(q => q !== t && !t.contains(q)).map(q => at.get(q)).filter(b => b[2] > b[0]), home = shapes.filter(b => inside(was, b)), away = shapes.filter(b => !hit(was, b, 0)), keep = t.style.fontSize;
      let k = Math.min(live ? 1.25 : 1.6, 30 / now);
      for (; k > 1.04; k -= .06) {
        t.style.fontSize = (f * k).toFixed(2) + 'px'; const b = box(t), pad = 3 * unitPx * 2, wide = [b[0] - pad, b[1], b[2] + pad, b[3]];
        if (inside(b, frame) && home.every(h => inside(wide, h)) && !others.some(o => hit(b, o, -1)) && !away.some(o => hit(b, o, -1))) { at.set(t, b); return; }
      }
      t.style.fontSize = keep;
    });
  });
}
/* text in the boxes of a drawing: as large as its box allows */
function boxed(el) {
  if (!el.isConnected || !document.body.classList.contains('teach')) return;
  const px = document.getElementById('stage').getBoundingClientRect().width / 1920;
  el.querySelectorAll('svg foreignObject').forEach(f => {
    const c = f.getScreenCTM(), H = f.height.baseVal.value, W = f.width.baseVal.value; if (f.tcGrown || !c || !W || !f.textContent.trim()) return;
    f.tcGrown = true; const list = [...f.querySelectorAll('*')].filter(ownText), was = list.map(x => [x.style.fontSize, parseFloat(getComputedStyle(x).fontSize)]), z = Math.hypot(c.a, c.b) / px; if (!list.length) return;
    const top = f.firstElementChild, min = Math.min(...was.map(w => w[1])) * z, over = () => { const r = document.createRange(); r.selectNodeContents(top); const b = r.getBoundingClientRect(), o = f.getBoundingClientRect(); return b.height > o.height - 4 * px || b.width > o.width + 1 || [...f.querySelectorAll('*')].some(x => x.scrollWidth > x.clientWidth + 2 && x.clientWidth); };
    let k = Math.min(1.7, 30 / min);
    for (; k > 1.04; k -= .06) { list.forEach((x, i) => x.style.setProperty('font-size', (was[i][1] * k).toFixed(2) + 'px', 'important')); if (!over()) return; }
    list.forEach((x, i) => { x.style.fontSize = was[i][0]; });
  });
}
/* ---------- after a part is chosen ---------- */
const off = u => !!u.closest('.tc-off,.tc-hide');
function layout(el) {
  if (!el.tcOwn) return;
  if (!el.tcBase) sizes(el);
  cancelAnimationFrame(el.tcWait); el.tcWait = requestAnimationFrame(() => requestAnimationFrame(() => { labels(el); boxed(el); }));
  if (!el.tcEye) {
    let long = 0; const again = () => { fresh(el); refit(el); }, soon = () => { setTimeout(again, 0); setTimeout(again, 450); };
    ['click', 'input', 'change'].forEach(t => el.addEventListener(t, soon));
    el.tcEye = new MutationObserver(() => { fresh(el); const n = el.textContent.length; if (Math.abs(n - long) > 12) { long = n; refit(el); } }); 
    el.tcEye.observe(el, { childList: true, subtree: true });
  }
  el.querySelectorAll('tc-run,tc-nb').forEach(x => { if (x.tcFs) return; const p = x.parentElement.closest('*'); let q = p; while (q && q !== el && !q.tcFs) q = q.parentElement; if (q && q.tcFs) { x.tcFs = q.tcFs; x.tcLh = q.tcLh; x.tcWas = null; } });
  // "example" notes come from the source line: the book reference in front is left out
  const note = el.querySelector('.tc-scope');
  if (note && !note.tcCut) {
    note.tcCut = true;
    const keep = note.textContent.split(/(?<=[.;)])\s+| · /).map(t => t.trim().replace(/[;:,.]+$/, '').replace(/^\(|(?<=^[^(]*)\)$/g, '')).filter(t => /illustrative|not to scale|calculated|rounded|interpolated|decorative|example (?:statement|value|date)|(?:are|is) an example/i.test(t) && !/FAA-[HS]|\bpp?\. \d/.test(t));
    if (keep.length) note.textContent = keep.join(' · '); else note.remove();
  }
  if (!el.matches('.tc-foi')) return;
  el.tcPairs.forEach(([head, list]) => { if (list.length && list.every(off)) head.classList.add('tc-void'); });
  // a box or column whose blocks are all on other parts goes too
  const boxes = new Set(); el.querySelectorAll('.tc-u').forEach(u => { for (let q = u.parentElement; q && q !== el; q = q.parentElement) boxes.add(q); });
  boxes.forEach(q => { if (!q.querySelector('.tc-pic,.tc-strip') && !el.tcFree.some(f => q.contains(f)) && [...q.querySelectorAll('.tc-u')].every(off)) q.classList.add('tc-void'); });
  el.querySelectorAll('.tc-made,.row').forEach(row => { const k = kids(row).filter(c => !c.matches('.tc-void,.tc-off,.tc-hide,.tc-nopic')); row.classList.toggle('tc-solo', k.length === 1); row.classList.toggle('tc-even', k.length > 1 && !row.querySelector('.tc-pic') && !row.closest('.tc-down') && k.every(c => c.matches('.card,.ix,.dfn') || c.matches('.col') && kids(c).filter(q => !off(q)).length === 1 && kids(c).some(q => q.matches('.card') && !off(q)))); });
  el.querySelectorAll('.lp:not(.tc-label)').forEach(g => g.classList.toggle('tc-one', kids(g).filter(c => !c.matches('.tc-void,.tc-off')).length < 2));
  // two columns of text without a picture: a part shows both only when it can show all of both (the probe lies outside the slide)
  if (!el.tcRule.parts && !el.matches('.tc-down')) {
    const mixed = [...el.querySelectorAll('.row')].some(row => {
      const c = kids(row).filter(x => x.querySelector('.tc-u') || x.matches('.tc-u')); if (row.querySelector('.tc-pic') || c.length !== 2) return false;
      const [a, b] = c.map(x => x.matches('.tc-u') ? [x] : [...x.querySelectorAll('.tc-u')]), on = u => !off(u);
      return a.length + b.length > 2 && a.some(on) && b.some(on) && !(a.every(on) && b.every(on));
    });
    let probe = el.querySelector(':scope>tc-probe'); if (!probe) { probe = document.createElement('tc-probe'); el.append(probe); }
    probe.style.display = mixed ? 'block' : 'none';
  }
  // as many columns of boxes as make the slide lowest
  el.querySelectorAll('.tc-g').forEach(g => cols(el, g));
}
function cols(el, g) {
  const k = kids(g).filter(c => !c.matches('.tc-void,.tc-off,.tc-hide') && !c.style.gridColumn), n = k.length, W = g.clientWidth || 1700; if (!n) return;
  let bestC = 1, low = 1e9; const fs = 40;
  const tall = (c, w) => { const pad = c.matches(BOX) ? 76 : 8, per = Math.max(6, (w - pad) / (fs * .5)); return pad * .8 + [...(c.matches('ul,ol') || !BLOCKS(c).length ? [c] : BLOCKS(c))].reduce((s, b) => s + Math.ceil(len(b) / per) * fs * 1.3 + 10, 0); };
  for (let c = 1; c <= Math.min(n, 4); c++) {
    const w = (W - 34 * (c - 1)) / c; if (c > 1 && w < (k.every(x => len(x) < 45) ? 330 : 500)) break;
    let h = 0; for (let i = 0; i < n; i += c) h += Math.max(...k.slice(i, i + c).map(x => tall(x, w))) + 34;
    if (n % c && c > 1) h *= 1.12; // no hole at the end when it can be helped
    if (h < low - 20) { low = h; bestC = c; }
  }
  g.style.setProperty('--tc-cols', el.tcRule.cols || bestC);
}
const BLOCKS = x => [...x.querySelectorAll('h3,h4,p,li,div,span')].filter(q => ownText(q) && !q.parentElement.closest('p,li,h3') && !q.closest('.tc-off'));

if (/learning-process/.test(location.pathname)) document.documentElement.classList.add('tc-paper'); // the lesson on cream paper
window.__teachFamily = {
  size: 'scale', units: '.tc-u', hide: '.figc,.spine,.s>.tab,.tb>div:not(:last-child),.ro>div:not(:last-child)', bottom: 990, right: 1840,
  skip: el => el.matches('.tc-cover'),
  prepare(el, r) {
    prepare(el, r);
    el.querySelectorAll('.grid2,.grid3,.grid4,.dmg,.defs,.rk,[style*="grid-template-columns"]').forEach(g => { if (!g.closest('.tc-pic,.tc-strip') && !g.matches('.lp') && kids(g).length > 1 && kids(g).every(c => c.matches('.tc-u') || c.querySelector('.tc-u'))) g.classList.add('tc-g'); });
  },
  layout
};
})();

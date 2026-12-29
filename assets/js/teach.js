/* Teach / Study: one lesson, two ways to show it.
   Study is the slide exactly as it is written. Teach shows the title, the picture and the key points in large type,
   for a TV across the room. Nothing is rewritten: Teach only hides parts of the slide, enlarges the rest, and may
   split a slide into parts. So there is one copy of every fact.

   Load it after the slide engine and lesson-tools.js, with teach.css. On a lesson that is not in LESSONS it does nothing.
   Keys: T switches Teach / Study. E, in Teach, shows the full slide until the next move.

   Each slide in LESSONS has a rule, by the slide number shown on the page (check it when slides are added or removed):
     hide   elements to leave out (selectors)
     cut    pieces of the slide's own text to leave out. If a piece is no longer on the slide, nothing is cut
            and the console says so: the audience then sees the whole sentence, never a wrong one.
     parts  the slide in steps, a list of selectors: each part shows its own elements and hides the other parts'.
            { by: 'li', n: 2 } makes parts of two; n may be a list, such as [3, 2, 2].
     pic    width of the picture in percent    max    largest text size, in stage pixels
     show   for a slide with small pictures to choose from: which one goes with each part
     svg    size of the labels in a drawing     cls    an extra class on the slide, for teach.css
     alone  false: no extra part for the picture; true: always one (see "the picture on its own" below)
   A limit, a warning or a condition stays on the same part as the number it belongs to.

   Every other lesson works without a table. Its family file (teach-flight.js, teach-foi.js ..., loaded before this one)
   sets window.__teachFamily, which says what a block of text is, and the slide is divided by measuring: as many blocks
   as fit in large type go on each part, beside the picture. No text is left out except source references.
     units  selector of the blocks, in reading order     heads   selector of units that never end a part
     size   'var' (the css uses --tc-fs) or 'scale' (every text on the slide is enlarged here)
     hide, pics, bottom, right, skip(el), prepare(el), layout(el)   all optional, see plan() and mark()
   A page may correct single slides: <script type="application/json" id="teach-rules">{"7":{"hide":".x"}}</script>,
   with the rules above, and also  auto:false (one part, whole slide),  keep:n (first n blocks stay together),
   target (text size to divide by),  picOff:[2] (parts without the picture). */
(() => {
'use strict';

const CLASS = ['.desc', '.sec:not(.wx) li:not(.desc)', '.sec.wx']; // what it is, how to get in, the weather minimums
const LESSONS = {
'maneuvers/steep-turns': {
  cites: true,
  slides: {
    1: { svg: 36, cls: 'tc-st1' }, 2: { svg: 32, cls: 'tc-road' },
    3: { cut: ['single to multiple ', ', in either or both directions,'], pic: 54 },
    4: { hide: '.w40', max: 56 },
    6: { hide: '.call', pic: 48, cls: 'tc-st6', cut: [' so the vertical component again equals weight'] },
    7: { hide: '.call.faa', pic: 58, cls: 'tc-st7' },
    8: { parts: ['table.t', '.lead,.call.poh'], hide: '.call.faa', cls: 'tc-wide' },
    9: { hide: 'ul.b>li:nth-child(-n+2)', pic: 55 },
    10: { hide: '.draw-box', pic: 48 },
    11: { hide: '.card', pic: 46 },
    12: { hide: '.call.faa', pic: 34, cut: ['; the pilot feels pressed toward the inside of the turn', '; the pilot feels pressed toward the outside'] },
    14: { pic: 44 }, 15: { pic: 50, svg: 32, cls: 'tc-st15' },
    16: { hide: '.call', pic: 44 },
    17: { hide: '.call', pic: 62 },
    18: { hide: '.call', pic: 48 },
    19: { hide: '.call.faa', max: 48 },
    21: { parts: ['.stats', 'table.t'], cls: 'tc-big' },
    22: { parts: { by: '.el', n: [3, 2] } },
    23: { parts: { by: '.el,.call', n: [3, 4] } },
    24: { parts: { by: '.er', n: 2 } },
    25: { parts: { by: '.er', n: 2 } },
    26: { parts: { by: '.el', n: [3, 2] } }
  }
},
'maneuvers/holding': {
  cites: true,
  slides: {
    1: { svg: 34 }, 2: { svg: 32, cls: 'tc-road' },
    3: { hide: '.card', pic: 58 },
    4: { hide: '.call,.card .dim', parts: { by: '.card', n: 2 } },
    // the drawing is a right-hand hold: "left turns" is never shown under it alone
    6: { hide: '.card:nth-child(3)', cls: 'tc-tall', max: 40 },
    7: { parts: ['.lead,ol.b', '.call'], pic: 52 },
    8: { parts: ['.stats,ul.b>li:nth-child(3)', 'ul.b>li:nth-child(-n+2),.call.pf'], hide: '.call.faa', cls: 'tc-big' },
    9: { parts: { by: '.card', n: 1 }, pic: 40 },
    10: { hide: 'ul.b>li:nth-child(-n+2)', cut: [' (1.5 + 0.95)'], pic: 52, cls: 'tc-ho10' },
    11: { hide: 'ul.b>li:nth-child(n+3)', pic: 46 },
    12: { hide: '.why,.call:last-child', pic: 48 },
    13: { hide: '.call', pic: 54 }, 14: { hide: '.call', pic: 52 },
    15: { hide: '.call', pic: 50, cut: [' (AIM FIG 5-3-4; Paragon: 225°, a 45° intercept)'] },
    16: { hide: '.call,ul.b>li:nth-child(4)', pic: 54, cut: [' (next slide)'] },
    17: { parts: ['ul.b', '.call'], pic: 54, cut: [' (Paragon 11)'] }, // the call says "below 14,000" for the 1-minute leg
    18: { parts: ['.card:nth-child(-n+2)', '.card:nth-child(n+3)', '.call'] },
    19: { parts: ['.el:nth-child(-n+3)', '.el:nth-child(n+4)', '.call.faa:first-child,.call.tip'], hide: '.call.faa:nth-child(2)' },
    20: { parts: ['.card:nth-child(1)', '.card:nth-child(2),.call.warn', '.card:nth-child(3),.call.poh'], hide: '.call.faa', cls: 'tc-stack' },
    22: { hide: '.draw-box', pic: 42 },
    23: { parts: ['.proc', '.call:nth-child(-n+3)'], hide: '.call:nth-child(4)' },
    24: { hide: 'ul.b>li:nth-child(1)', pic: 34 },
    25: { pic: 56, cls: 'tc-ho25' },
    26: { hide: '.call', pic: 38, cut: [' The perfect outbound correction results in a perfect intercept of the inbound course at the completion of a standard-rate turn toward the holding radial.'] },
    27: { hide: '.call.pf,.call.faa', parts: ['.proc', '.stats,.call.tip'] },
    29: { parts: ['.stats', 'table.t'], cls: 'tc-big' },
    30: { parts: ['.el:first-child', '.el:nth-child(2)', '.call.faa,.card', '.stats,.call.poh'] },
    31: { parts: { by: '.el,.call', n: 2 } },
    32: { parts: { by: '.el', n: [2, 2, 3] } },
    33: { parts: { by: '.er', n: 2 } }
  }
},
'lessons/national-airspace-system': {
  cites: true,
  slides: {
    1: { hide: '.rmk' },
    2: { parts: { by: '.el,.rmk', n: 5 } },
    3: { pic: 62 },
    4: { parts: CLASS, pic: 52 }, 5: { parts: CLASS, pic: 52 }, 6: { parts: CLASS, pic: 52 },
    7: { parts: CLASS, pic: 52 }, 8: { parts: CLASS, pic: 52 }, 9: { parts: CLASS, pic: 52 },
    10: { parts: { by: 'tr.row', n: 2 } },
    11: { hide: '.pic,.rmk' },
    12: { parts: ['.col:first-child', '.col:last-child'], cls: 'tc-radio' },
    // the night exception for Class G is shown with the finder and again with the Class G rows
    13: { parts: ['.wg>*', 'tr.row:nth-child(-n+6)', 'tr.row:nth-child(n+7),.wg>div:last-child'], cls: 'tc-find' },
    14: { pic: 52, parts: ['.pts li:nth-child(1)', '.pts li:nth-child(2)', '.pts li:nth-child(3)'], hide: '.pts li:nth-child(4)' },
    15: { parts: { by: '.box', n: [1, 2, 1] } },
    // the exception for the minimum safe airspeed stays beside the finder
    16: { parts: ['.pts li', '.pic,.pts li:last-child'], cls: 'tc-dial' },
    17: { parts: { by: 'tr.row,.rmk', n: 4 }, cls: 'tc-sua' },
    23: { parts: { by: '.box', n: 1 } },
    24: { parts: { by: '.box', n: 4 } },
    25: { parts: ['.pts', '.wg'], pic: 50 }, 26: { pic: 50 },
    28: { pic: 50, cls: 'tc-trsa' }, 29: { parts: { by: '.pts li', n: [3, 2] }, pic: 50 }, 30: { parts: { by: '.pts li', n: [2, 1] }, pic: 46 },
    33: { parts: { by: 'tr.row,.rmk', n: 4 }, cls: 'tc-code' },
    34: { parts: { by: '.pts li', n: 3 }, pic: 56 },
    35: { parts: { by: '.pts li', n: [2, 1, 1, 1] }, show: [0, 2, 3, 4], pic: 48 },
    36: { parts: { by: '.pts li', n: [3, 2] }, pic: 48 },
    37: { parts: { by: '.pts li', n: [2, 2, 1] }, pic: 40 },
    // the picture is the TRSA legend: it is not shown beside military routes and part 93
    38: { parts: ['.pts li:nth-child(-n+2),.pic', '.pts li:nth-child(n+3)'], pic: 46 },
    39: { parts: { by: '.pts li', n: [1, 1, 3] }, show: [0, 1, 2], pic: 44 },
    40: { cls: 'tc-scale' }, 41: { parts: { by: '.pts li', n: [2, 1, 2] }, pic: 52 },
    42: { parts: { by: 'tr.row', n: [2, 3] } }, 43: { parts: { by: 'tr.row', n: [2, 3] } }
  }
}
};

/* a source reference in brackets or after a dot: hidden in Teach with the source line, unless it also carries a fact */
const CITE = /\s*\((?:(?:AFH|AIM|IFH|IPPH|PHAK|AIH|RMH|POH|Paragon|step|FAA-|IFH)[\s-]|91\.)(?:[^()]|\([^()]*\))*\)|\s·\s(?:91\.\d+(?:\([a-z0-9]+\))*|AIM \d[\d-]*(?:, \d-[\d-]+)*(?: ?[a-z]\d?(?:\.\d)?|\([a-z\d]\))*(?![a-z\d(,]))(?![\d.])/g;
/* what the source line says about the numbers or the drawing, not about a book: it stays on the slide in Teach */
const SCOPE = /illustrative|not to scale|\bexample\b|calculated|rounded|interpolated|decorative/i;
/* a value stays on one line: "95–100 KIAS", "≈ 2.5 NM", "¾-scale", "14 CFR part 93", "Class D" */
const VALUE = /e\.g\. [\w-]*\d|14 CFR (?:part )?\d+(?:\.\d+)?|part \d+\b|FL ?\d+|Class [A-G]\b|ACS-\w+|\d[a-z][–-]\d[a-z]\b|(?:[≈±≤≥<>] ?)*[\d½¼¾](?:[\d,.]*[\d½¼¾])?[°’'%]?(?: ?[–-] ?\d(?:[\d,.]*\d)?[°’'%]?)?(?:-scale|\/s)?(?: ?(?:KIAS|KTAS|kts?|knots|NM|SM|ft|feet|RPM|GPH|gal|lb|G|MSL|AGL|minutes?|min|seconds?|hours?|days?|miles?)(?![A-Za-z]))?(?: (?:MSL|AGL)(?![A-Za-z]))?/g;
/* a note about the drawing is not needed on a part without the drawing */
const DRAWN = /\bdrawing|side view|profile|decorative/i;
const MIN = 34, MAX = 52; // text size, in pixels of the 1920 x 1080 stage

const ID = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).slice(-2).join('/');
const FAM = window.__teachFamily || {};
const LESSON = LESSONS[ID] || (FAM.units ? { cites: FAM.cites !== false, auto: true, slides: (() => { const s = document.getElementById('teach-rules'); return s ? JSON.parse(s.textContent) : {}; })() } : null);
if (!LESSON) return;
const TARGET = 40, SMALL = 26, SCALE = !!LESSON.auto && FAM.size === 'scale', FLOOR = LESSON.auto && FAM.bottom || 984, RIGHT = LESSON.auto && FAM.right || 1850;
/* the lowest line for text: above the row of buttons where it lies on the slide (an iPad on its side in Safari) */
function floor() {
  const n = document.getElementById('nav'), st = document.getElementById('stage'); if (!LESSON.auto || !n || !st) return FLOOR;
  const a = n.getBoundingClientRect(), s = st.getBoundingClientRect(), y = (a.top - s.top) / (s.width / 1920) - 6;
  return a.width > a.height && y > 760 && y < FLOOR ? y : FLOOR;
}
let BOTTOM = FLOOR;

const KEY = 'slp:mode', SIDEWAYS = matchMedia('(max-height:500px) and (orientation:landscape) and (pointer:coarse)'), body = document.body, $ = s => document.querySelector(s);
const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
let L, stage, nav, bar, said, mode = 'study', full = false, part = 0, parts = [], el = null, at = -1, printing = false, busy = false;
try { if (localStorage.getItem(KEY) === 'teach') mode = 'teach'; } catch (e) { /* storage blocked: Study */ }

const on = () => body.classList.contains('teach');
const reading = () => body.classList.contains('lt-read') || body.classList.contains('ho-on'); // the reading view and the handout need the whole slide
const blocked = () => body.classList.contains('lt-open') || !!$('#ov.open,#ov.on,#lb.on');
const all = (root, sel) => sel ? [...root.querySelectorAll(sel)].filter(x => !x.closest('aside.notes')) : [];
const rule = () => LESSON.slides[at + 1] || {};

/* ---------- mark one slide ---------- */
/* the running text of the slide, so a piece may cross <b> and <i>; non-breaking spaces and hyphens count as plain ones */
function pieces() {
  const nodes = []; let text = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,aside,.src,.srcl,.pg,h1,h2,[data-out],[data-ro],[data-res]') ? 2 : 1 });
  for (let n; (n = w.nextNode());) { nodes.push([text.length, n]); text += n.data; }
  return { nodes, text: text.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-') };
}
function cutText(r) {
  const { nodes, text } = pieces(), spans = [];
  (r.cut || []).forEach(s => { const i = text.indexOf(s); if (i < 0) console.warn(`teach.js: slide ${at + 1} no longer has "${s}"`); else spans.push([i, i + s.length]); });
  if (LESSON.cites) for (const m of text.matchAll(CITE)) if (!/[:°]|[a-z]{4,}/.test(m[0].replace(/Paragon|steps?|Fig\w*/g, ''))) spans.push([m.index, m.index + m[0].length]);
  spans.sort((a, b) => b[0] - a[0]).forEach(([a, b]) => {
    for (let k = nodes.length - 1; k >= 0; k--) {
      const [at0, n] = nodes[k], from = Math.max(a - at0, 0), to = Math.min(b - at0, n.length);
      if (from >= to) continue;
      const range = document.createRange(), s = document.createElement('span'); s.className = 'tc-cut';
      range.setStart(n, from); range.setEnd(n, to); range.surroundContents(s);
    }
  });
}
/* keep each value on one line; a value may run into bold, as in "≈ <b>2.5 NM" */
function values() {
  const soft = /^(B|STRONG|I|EM)$/, runs = new Map();
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg,aside,button,.src,.srcl,.pg,.v,.count,.tc-cut,h1,h2,[data-out],[data-ro],[data-res]') ? 2 : 1 });
  for (let n; (n = w.nextNode());) { let q = n.parentElement; while (soft.test(q.tagName)) q = q.parentElement; if (!runs.has(q)) runs.set(q, []); runs.get(q).push(n); }
  runs.forEach((nodes, q) => {
    if (/flex|grid/.test(getComputedStyle(q).display)) return; // there a wrapped value would become a box of its own
    const text = nodes.map(n => n.data).join('').replace(/\u00a0/g, ' ').replace(/\u2011/g, '-');
    [...text.matchAll(VALUE)].filter(m => /[ –/-]/.test(m[0])).reverse().forEach(m => {
      const spot = k => { let i = 0; while (i < nodes.length - 1 && k > nodes[i].length) k -= nodes[i++].length; return [nodes[i], k]; };
      let [a, i] = spot(m.index), [b, j] = spot(m.index + m[0].length);
      if (i === a.length && a !== b) { a = nodes[nodes.indexOf(a) + 1]; i = 0; }
      const range = document.createRange(), s = document.createElement('tc-nb'); // its own name, so that no rule for a span reaches it
      range.setStart(a, i); range.setEnd(b, j);
      if (a === b) { range.surroundContents(s); return; }
      if (range.cloneContents().querySelector(':not(b,strong,i,em,tc-nb)')) return;
      s.append(range.extractContents()); range.insertNode(s);
      [s.previousSibling, s.nextSibling].forEach(x => { if (x && soft.test(x.nodeName) && !x.textContent) x.remove(); });
    });
  });
}
function mark() {
  const r = rule();
  whole(false);
  if (L.engine === 'flight' && el.dataset.tc && figures().some(x => x.tagName === 'IMG' && !x.tcStudy && x.naturalWidth)) studyWidths(true);
  if (!el.dataset.tc) {
    el.dataset.tc = '1';
    studyWidths();
    cutText(r);
    all(el, r.hide).forEach(x => x.classList.add('tc-hide'));
    if (LESSON.auto) { if (r.hide !== '' ) all(el, FAM.hide).forEach(x => x.classList.add('tc-hide')); if (FAM.prepare) FAM.prepare(el, r); all(el, FAM.pics).forEach(x => x.classList.add('tc-pic')); }
    el.querySelectorAll('.er i').forEach(x => { if (/^(AIM|IFH|AFH)/.test(x.textContent)) x.classList.add('tc-hide'); }); // a reference in italics
    if (L.engine === 'flight') el.querySelectorAll('h2').forEach(h => { // keep "1-minute" on one line
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), t = []; while (w.nextNode()) t.push(w.currentNode);
      t.forEach(n => { if (/\w-\w/.test(n.data)) n.replaceWith(...n.data.split(/(\S*\w-\w\S*)/).map((x, i) => { if (!(i % 2)) return x; const s = document.createElement('span'); s.className = 'tc-nb'; s.textContent = x; return s; })); });
    });
    values();
    if (r.cls) el.classList.add(r.cls);
    const scope = [...el.querySelectorAll('.src,.srcl')].flatMap(x => x.textContent.replace(/^\s*SOURCE\s*/, '').split(' · ')).filter(x => SCOPE.test(x))
      .map(x => { const m = /\(([^()]*)\)\s*$/.exec(x); return (m && SCOPE.test(m[1]) ? m[1] : x).trim(); });
    if (scope.length) { const p = document.createElement('p'); p.className = 'tc-scope'; p.textContent = scope.join(' · '); el.append(p); }
    el.querySelectorAll('.row>*,.two>*,.pane>*').forEach(x => { if (x.matches('figure,.draw-box,.pic,.ai') || x.querySelector('figure,.draw-box,.ai,.prof') && !x.querySelector('ul,ol,table,.card,.proc,.call,.chips' + (LESSON.auto ? ',.el,.stats' : ''))) x.classList.add('tc-pic'); });
    if (r.pic) el.style.setProperty('--tc-pic', r.pic + '%');
    if (r.svg) el.style.setProperty('--tc-lbl', r.svg + 'px');
  }
  const p = r.parts;
  if (LESSON.auto && !p) parts = r.auto === false || FAM.skip && FAM.skip(el) ? [] : plan(r);
  else if (!p) parts = [];
  else if (Array.isArray(p)) parts = p.map(s => all(el, s));
  else {
    const list = all(el, p.by), n = [].concat(p.n); parts = [];
    for (let i = 0, k = 0; i < list.length; k++) { const c = n[Math.min(k, n.length - 1)]; parts.push(list.slice(i, i + c)); i += c; }
  }
  if (r.alone !== false && !el.matches('.tcp-on')) extra(r); // teach-panel.js scales its pictures itself
}
/* ---------- the picture on its own ----------
   Beside large type a wide picture can be much narrower than in Study. When no part shows it at three quarters of that width
   or more, the slide gets one part more, the last, with the title and the picture alone. The other parts stay as they are. */
const PICT = 'img,svg', LEASTW = 240, remade = {}, fulls = {}; // slide -> true / false, once it is known
function drawn(x) { // the width a photo or drawing really has, without the empty edges of its box, in stage pixels
  if (!x.clientWidth || !x.clientHeight) return 0;
  const c = getComputedStyle(x), w = x.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), h = x.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
  const v = x.tagName === 'IMG' ? c.objectFit === 'contain' && x.naturalWidth && { width: x.naturalWidth, height: x.naturalHeight } : !/none|slice/.test(x.getAttribute('preserveAspectRatio') || '') && x.viewBox.baseVal;
  return v && v.width ? Math.min(w, h * v.width / v.height) : w;
}
const figures = () => all(el, PICT).filter(x => !x.parentElement.closest('svg'));
function studyWidths(again) { // before anything on the slide is moved; again: only for photos that had not come in yet
  const t = on(); if (t) body.classList.remove('teach');
  figures().forEach(x => { if (!again || !x.tcStudy) x.tcStudy = drawn(x); });
  if (t) body.classList.add('teach');
  if (again) { delete fulls[at]; return; }
  figures().filter(x => x.tagName === 'IMG' && !x.naturalWidth).forEach(x => { // measured as nothing: once more when it is there
    x.tcStudy = 0;
    x.addEventListener('load', () => {
      if (!on() || reading() || !el || !el.contains(x)) return;
      if (L.engine === 'flight') { delete plans[at]; mark(); setPart(part); return; }
      if (/\/(weather|human-factors)\//.test(location.pathname) || rule().alone === false || el.matches('.tcp-on')) return; // no slide there gets the extra part
      if (part || full || remade[at] || figures().some(y => y.tagName === 'IMG' && !y.complete)) return; // the family file has moved things already: build the slide once more, now with its photos
      remade[at] = true; delete plans[at]; delete fulls[at]; rebuild();
    }, { once: true });
  });
}
let small = []; // the pictures shown on the extra part
function extra(r) {
  const list = figures().filter(x => x.tcStudy >= LEASTW && !x.closest('.tc-hide'));
  if (!list.length || fulls[at] === false && !r.alone) return;
  const sets = parts.length ? parts : [[]], most = new Map(list.map(x => [x, 0])), short = () => list.filter(x => most.get(x) < x.tcStudy * .75);
  const labels = figures().map(x => [x, { ...x.tcfDone }]); // teach-flight.js remembers where it put the labels: not those of this trial
  for (let i = 0; i < sets.length && short().length; i++) {
    sets.forEach(s => s.forEach(x => x.classList.toggle('tc-off', !sets[i].includes(x))));
    el.querySelectorAll('.tc-pic').forEach(x => x.classList.toggle('tc-nopic', (r.picOff || []).includes(i + 1)));
    tidy(); scope(); fit(); list.forEach(x => most.set(x, Math.max(most.get(x), drawn(x))));
  }
  sets.flat().forEach(x => x.classList.remove('tc-off')); el.querySelectorAll('.tc-nopic').forEach(x => x.classList.remove('tc-nopic'));
  labels.forEach(([x, d]) => { if (x.tcfDone) { x.tcfDone = d; x.tcfNow = ''; } });
  small = r.alone ? list : short().filter(x => most.get(x)); fulls[at] = !!small.length;
  if (small.length) { parts = parts.length ? parts.slice() : [[]]; parts.push(PICTURE); }
}
const PICTURE = []; // stands for the extra part in the list of parts
let shut = [], way = [];
function whole(yes) {
  shut.forEach(x => x.classList.remove('tc-off')); way.forEach(([x, c]) => x.classList.remove(c)); shut = []; way = [];
  if (!yes) return;
  const mark1 = (x, c) => { if (!x.classList.contains(c)) { x.classList.add(c); way.push([x, c]); } };
  mark1(el, 'tc-full');
  const rest = figures().filter(x => x.tcStudy >= LEASTW && !small.includes(x) && !x.closest('.tc-hide')); // a photo and a drawing in one column: only the one that was too narrow
  const hold = [...new Set(small.map(x => { const p = x.closest('.tc-pic'); return p && (!rest.some(y => p.contains(y)) || x.tagName === 'IMG' && rest.every(y => y.tagName === 'IMG' || !p.contains(y))) ? p : x.closest('figure,.fig,.draw-box') || x; }))];
  hold.forEach(p => {
    mark1(p, 'tc-pic');
    const two = [...p.children].filter(x => x.offsetHeight && x.querySelector('img'));
    if (two.length > 1) { mark1(p, 'tc-abreast'); two.forEach(x => { const im = x.querySelector('img'); x.style.setProperty('--tc-share', ((+im.getAttribute('width') || im.naturalWidth || 3) / (+im.getAttribute('height') || im.naturalHeight || 2)).toFixed(3)); }); }
    if (p.matches('.tc-figcol')) { // the controls stay with it, a longer text beside them does not
      const by = [...p.children].filter(x => !x.matches('.tc-inpic,.tc-hide')), out = by.filter(x => x.textContent.trim().length > 130 && !x.querySelector('button,input,select'));
      out.forEach(x => { x.classList.add('tc-off'); shut.push(x); }); if (out.length === by.length) mark1(p, 'tc-lone');
    }
    for (let q = p; q !== el; q = q.parentElement) {
      q.classList.remove('tc-off'); if (q !== p) mark1(q, 'tc-way');
      [...q.parentElement.children].forEach(x => { if (!hold.some(y => x.contains(y)) && !x.matches('h1,h2,aside,style,script,.src,.srcl,.kick,.pg,.tb,.ro,.tc-scope,.tc-off,.tc-hide')) { x.classList.add('tc-off'); shut.push(x); } });
    }
  });
}
/* the note "not to scale": under the drawing, else on a line of its own; only on the parts it is about */
function scope() {
  const note = el.querySelector('.tc-scope'); if (!note) return;
  const t = note.textContent, seen = () => [...el.children].filter(x => x !== note && x.offsetHeight).map(x => x.innerText).join(' ');
  note.hidden = DRAWN.test(t) ? ![...el.querySelectorAll('svg')].some(x => x.clientWidth > 200) : /^(example.*)?calculated/.test(t) && !/example|calculated/i.test(seen());
  if (el.matches('.tc-full') && !small.some(x => x.tagName !== 'IMG')) note.hidden = true; // a photo on its own: the note is about the text or another drawing
  const pic = !note.hidden && [...el.querySelectorAll('.tc-pic')].find(x => x.offsetWidth > 500);
  el.classList.toggle('tc-under', !!pic); el.classList.toggle('tc-noted', !note.hidden && !pic);
  note.style.left = pic ? placeOf(pic)[1] + 'px' : ''; note.style.width = pic ? pic.offsetWidth + 'px' : '';
  el.style.setProperty('--tc-note', note.offsetHeight + 14 + 'px');
}
/* a box or column with nothing left in it goes too; grids get as many columns as they have boxes */
function tidy() {
  el.querySelectorAll('.tc-void').forEach(x => x.classList.remove('tc-void'));
  el.querySelectorAll('.tc-hide,.tc-off,.tc-nopic').forEach(x => {
    for (let q = x.parentElement; q && q !== el; q = q.parentElement) {
      if (![...q.children].every(c => c.matches('.tc-hide,.tc-off,.tc-void,.tc-nopic,thead,h5') || LESSON.auto && c.matches('tr') && c.querySelector('th') && !c.querySelector('td'))) break;
      q.classList.add('tc-void');
    }
  });
  el.querySelectorAll('.grid,.errs,.grid2,.tc-cards').forEach(g => { const n = [...g.children].filter(c => c.offsetHeight).length; g.style.setProperty('--tc-cols', Math.max(1, Math.min(2, n))); });
  if (LESSON.auto && FAM.layout) FAM.layout(el);
  number();
}
/* numbered steps keep their numbers: the browser does not count a hidden step, so the next one shown counts it as well */
const unnumber = () => el.querySelectorAll('[data-tcn]').forEach(x => { x.style.removeProperty('counter-increment'); delete x.dataset.tcn; });
function number() {
  unnumber();
  new Set([...el.querySelectorAll('.tc-off,.tc-hide')].map(x => x.parentElement)).forEach(p => {
    if (getComputedStyle(p).getPropertyValue('--tc-n')) return; // the family file does it
    const gone = {};
    [...p.children].forEach(x => {
      const own = getComputedStyle(x).counterIncrement, step = [x, ...x.children].flatMap(c => [getComputedStyle(c).counterIncrement, getComputedStyle(c, '::before').counterIncrement]).find(s => s && s !== 'none'); // in a table the first cell counts
      const m = /^([\w-]+) (-?\d+)$/.exec(step || ''); if (!m) return;
      if (x.matches('.tc-off,.tc-hide')) gone[m[1]] = (gone[m[1]] || 0) + +m[2];
      else if (gone[m[1]]) { x.style.setProperty('counter-increment', `${m[1]} ${gone[m[1]] + (own !== 'none' ? +m[2] : 0)}`, 'important'); x.dataset.tcn = ''; gone[m[1]] = 0; }
    });
  });
}
/* ---------- divide a slide by measuring ---------- */
const plans = {}; // slide -> { cut: number of blocks on each part, fs: one text size for all its parts }
function blocks() {
  const list = all(el, rule().units || FAM.units).filter(x => !x.closest('.tc-hide,.tc-pic'));
  return list.filter(x => (x.offsetHeight || x.closest('.tc-off,.tc-void')) && !list.some(y => y !== x && y.contains(x)));
}
function plan(r) {
  const u = blocks(), done = plans[at];
  const split = cut => { const out = []; let i = 0; cut.forEach(n => { out.push(u.slice(i, i + n)); i += n; }); return out; };
  if (done && done.n === u.length) return done.cut.length > 1 ? split(done.cut) : [];
  const show = set => { u.forEach(x => x.classList.toggle('tc-off', !set.includes(x))); tidy(); scope(); };
  const target = r.target || TARGET, fits = set => { show(set); size(target); pictures(); return overflow() <= 0; };
  let cut = [];
  if (u.length < 2 || fits(u)) cut = [u.length];
  else {
    for (let i = 0; i < u.length;) {
      let n = i ? 1 : Math.min(u.length, r.keep || 1);
      while (i + n < u.length && fits(u.slice(i, i + n + 1))) n++;
      while (n > 1 && i + n < u.length && FAM.heads && u[i + n - 1].matches(FAM.heads)) n--; // a heading goes with what follows
      cut.push(n); i += n;
    }
    for (let k = cut.length - 1; k > 0 && cut[k] === 1 && cut[k - 1] > 2; k--) if (fits(split([...cut.slice(0, k - 1), cut[k - 1] - 1, 2])[k])) { cut[k - 1]--; cut[k]++; } // no lonely last block
  }
  let fs = r.max || MAX;
  split(cut).forEach(set => { show(set); fs = Math.min(fs, best(fs)); });
  u.forEach(x => x.classList.remove('tc-off')); tidy();
  plans[at] = { n: u.length, cut, fs };
  return cut.length > 1 ? split(cut) : [];
}
/* the text size, in stage pixels. 'scale' lessons: every text on the slide grows with the ordinary text, small print to SMALL */
function size(v) {
  el.style.setProperty('--tc-fs', v + 'px');
  if (!SCALE) return;
  const own = [...el.querySelectorAll('*')].filter(x => x instanceof HTMLElement && !x.closest('h1,h2,svg,aside,.src,.srcl,.tc-scope,.tc-fixed') && [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
  own.forEach(x => { if (x.tcFs) return; const c = getComputedStyle(x), f = parseFloat(c.fontSize); x.tcFs = f; x.tcWas = x.getAttribute('style'); x.tcLh = parseFloat(c.lineHeight) / f || 1.3; });
  if (!el.tcBase) { const w = []; own.forEach(x => { if (!x.closest('.tc-pic')) w.push([x.tcFs, x.textContent.length]); }); w.sort((a, b) => a[0] - b[0]); let sum = w.reduce((s, x) => s + x[1], 0) / 2; el.tcBase = (w.find(x => (sum -= x[1]) <= 0) || [28])[0]; }
  const k = v / el.tcBase;
  own.forEach(x => {
    const f = x.tcFs, big = f > el.tcBase * 1.25, to = Math.max(SMALL, big ? Math.max(f, Math.min(f * k, f * (1 + (k - 1) * .5))) : f * k);
    x.style.setProperty('font-size', to.toFixed(1) + 'px', 'important'); x.style.setProperty('line-height', Math.max(1.05, Math.min(x.tcLh, 1.32)).toFixed(2), 'important');
  });
}
function unsize(root) { if (SCALE && root) root.querySelectorAll('*').forEach(x => { if (!x.tcFs) return; ['font-size', 'line-height'].forEach(p => x.style.removeProperty(p)); const w = x.tcWas; if (w) { const t = document.createElement('i'); t.setAttribute('style', w); ['font-size', 'line-height'].forEach(p => { const v = t.style.getPropertyValue(p); if (v) x.style.setProperty(p, v, t.style.getPropertyPriority(p)); }); } delete x.tcFs; }); if (root) delete root.tcBase; }
function best(top) { // the largest size that fits, by halving
  let lo = MIN, hi = top; const ok = v => { size(v); pictures(); return overflow() <= 0; };
  if (ok(hi)) return hi;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ok(m)) lo = m; else hi = m; }
  return lo;
}

/* show one part: its elements stay, the other parts' go, and so does a box or column left empty */
function setPart(i, moving) {
  part = Math.max(0, Math.min(parts.length - 1, i));
  if (moving) el.classList.add('tc-still'); // a later part is there at once: the entrance effects belong to the first
  whole(false);
  const here = new Set(parts[part]); parts.forEach(list => list.forEach(x => x.classList.toggle('tc-off', !here.has(x))));
  el.querySelectorAll('.tc-pic').forEach(x => x.classList.toggle('tc-nopic', (rule().picOff || []).includes(part + 1)));
  if (parts[part] === PICTURE) whole(true);
  const pick = rule().show && el.querySelectorAll('.thumbs button')[rule().show[part]]; if (pick && !pick.matches('.on')) pick.click();
  // a hidden build step must not cost a click, and a later part arrives complete
  el.querySelectorAll('.step').forEach(x => { if (x.closest('.tc-hide,.tc-off') || part > 0) x.classList.add('vis'); });
  tidy();
  scope();
  fit(); paint(); place();
}

/* ---------- size: the largest type that fits, never under MIN ---------- */
const placeOf = x => { let t = 0, l = 0; for (let q = x; q && q !== el; q = q.offsetParent) { t += q.offsetTop; l += q.offsetLeft; } return [t, l]; };
function overflow() { // stage pixels past the free area; layout only, so running animations do not matter
  let over = 0; const note = el.querySelector('.tc-scope'), room = note ? note.offsetHeight + 14 : 0;
  el.querySelectorAll('*').forEach(x => {
    if (!(x instanceof HTMLElement) || !x.offsetHeight || /^(B|I|SPAN|SMALL|TC-NB)$/.test(x.tagName) || x.closest('.src,.srcl,.pg,aside,.tc-pic,.ticker,.hud,.tc-scope') && !x.matches('.tc-pic')) return;
    const [t, l] = placeOf(x);
    over = Math.max(over, t + x.offsetHeight - BOTTOM + (room && (el.classList.contains('tc-noted') || el.classList.contains('tc-under') && x.matches('.tc-pic')) ? room : 0), l + x.offsetWidth - RIGHT, x.matches('td,th,.stat,.card,.call,.er') ? x.scrollWidth - x.clientWidth - 1 : 0);
  });
  return over;
}
function pictures() { // enlarge each photo to its column, in its own proportions
  el.querySelectorAll('.tc-pic img').forEach(im => {
    const pic = im.closest('.tc-pic'), side = pic.matches('.tc-abreast'), figs = side ? 1 : pic.querySelectorAll('figure').length || 1;
    const nw = +im.getAttribute('width') || im.naturalWidth, nh = +im.getAttribute('height') || im.naturalHeight;
    if (!pic.clientHeight) return;
    if (!nw) { im.addEventListener('load', () => { if (on()) pictures(); }, { once: true }); return; }
    const extra = 40 + ['.tabs', '.thumbs'].reduce((s, q) => s + (pic.querySelector(q) ? pic.querySelector(q).offsetHeight + 18 : 0), 0);
    const s = Math.min(((side ? im.closest('.tc-abreast>*').clientWidth : pic.clientWidth) - 30) / nw, ((pic.clientHeight - 24 * (figs - 1)) / figs - extra) / nh);
    im.style.setProperty('--tw', Math.round(nw * s) + 'px'); im.style.setProperty('--th', Math.round(nh * s) + 'px');
  });
}
function fit() {
  if (!on() || !el) return;
  if (LESSON.auto) { const p = plans[at]; size(p ? p.fs : best(rule().max || MAX)); pictures(); return; }
  let fs = rule().max || MAX; const set = () => el.style.setProperty('--tc-fs', fs + 'px');
  set(); pictures();
  while (overflow() > 0 && fs > MIN) { fs--; set(); }
  pictures();
}

/* ---------- the switch, the parts and the "More" button ---------- */
const btn = (label, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls || ''; b.innerHTML = label; b.addEventListener('click', e => { e.stopPropagation(); fn(); if (e.detail) b.blur(); }); return b; };
function build() {
  const sw = make('<div class="tc-switch" role="group" aria-label="Teach or Study view"></div>');
  sw.append(btn('Teach', () => choose('teach')), btn('Study', () => choose('study')));
  sw.firstChild.title = 'Large type for a TV (T)'; sw.lastChild.title = 'The full slide (T)';
  nav.prepend(sw);
  bar = make('<div id="tc-bar"><span class="tc-count"></span></div>');
  bar.append(btn('More on this slide <kbd>E</kbd>', more, 'tc-more'));
  ['click', 'touchstart', 'touchend', 'pointerdown'].forEach(t => bar.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  body.append(bar);
  said = make('<p class="tc-said" role="status"></p>'); body.append(said);
  if (window.__lessonTools) { // the same two commands in the help card, with their keys
    window.__lessonTools.addAction('Teach or Study view (T)', flip);
    window.__lessonTools.addAction('Teach view: more on this slide (E)', more);
  }
  body.classList.add('tc-on'); BOTTOM = floor();
  addEventListener('resize', () => requestAnimationFrame(() => { const was = BOTTOM; BOTTOM = floor(); if (Math.abs(BOTTOM - was) > 4 && LESSON.auto) { for (const k in plans) delete plans[k]; for (const k in fulls) delete fulls[k]; if (on() && el) { mark(); setPart(Math.min(part, Math.max(0, parts.length - 1))); fit(); } } place(); })); new ResizeObserver(place).observe(nav);
  if (document.fonts) document.fonts.ready.then(() => { BOTTOM = floor(); if (LESSON.auto && on() && el) { delete plans[at]; mark(); setPart(part); } fit(); place(); });
}
/* is there more on the slide than Teach shows? A section slide shows everything already */
const left = () => !!el && (parts.length > 1 || [...el.querySelectorAll('.tc-hide,.tc-cut,.codes,.src,.srcl,figcaption,.cap,.proc .co')].some(x => x.textContent.trim() && !x.closest('aside')));
function paint() {
  const t = on(), [a, b] = nav.querySelectorAll('.tc-switch button');
  a.setAttribute('aria-pressed', t); b.setAttribute('aria-pressed', !t);
  const back = full && mode === 'teach' && !printing && !reading(); // the full slide, for a moment: the button leads back
  bar.hidden = !t && !back; bar.classList.toggle('tc-back', back);
  bar.querySelector('.tc-more').hidden = !back && !left();
  label();
  bar.querySelector('.tc-count').innerHTML = t && parts.length > 1 ? `<span>Part </span><b>${part + 1}</b> of ${parts.length}` : '';
}
function label() { // one short word where the button stands beside the slide
  const b = bar.querySelector('.tc-more'), back = bar.matches('.tc-back'), name = back ? 'Back to large type' : 'More on this slide';
  b.firstChild.data = (!bar.matches('.tc-beside') ? name : back ? 'Large type' : 'More') + ' '; b.setAttribute('aria-label', name);
}
/* the source line ends where the buttons begin; the bar starts at the slide's own left margin */
function place() {
  const s = stage.getBoundingClientRect(), n = nav.getBoundingClientRect(), k = s.width / 1920, hit = n.top < s.bottom - 2 && n.left < s.right;
  stage.style.setProperty('--tc-room', (hit ? Math.ceil((s.right - n.left) / k) + 16 : 110) + 'px');
  // phone sideways: in the free space left of the slide, else over the buttons if there is room, so it never lies on the text
  const lead = SIDEWAYS.matches && s.left >= 40, over = SIDEWAYS.matches && !lead && n.top >= 60 && n.left >= s.right - 1;
  bar.classList.toggle('tc-beside', lead || over); bar.classList.toggle('tc-over', over); label();
  if (lead || over) {
    bar.style.setProperty('--tc-left', (lead ? 2 : n.left) + 'px'); bar.style.setProperty('--tc-wide', (lead ? Math.min(66, Math.floor(s.left) - 4) : 48) + 'px');
    bar.style.setProperty('--tc-bottom', (lead ? 8 : Math.ceil(innerHeight - n.top + 2)) + 'px'); return;
  }
  // on a level with the buttons; on an upright phone above them
  const side = body.classList.contains('nav-side') || n.height > n.width, above = innerWidth < 700;
  bar.style.setProperty('--tc-bottom', (side ? 6 : Math.round(above ? innerHeight - n.top + 8 : innerHeight - (n.top + n.bottom) / 2 - 22)) + 'px');
  bar.style.setProperty('--tc-left', Math.max(8, Math.round(s.left + (L.engine === 'flight' ? 110 : 250) * k)) + 'px');
}
const tell = t => { said.textContent = t; };

/* ---------- which view ---------- */
function sync() { // the slide changed, or the view did
  const want = mode === 'teach' && !full && !printing && !reading();
  body.classList.toggle('teach', want);
  if (!want) { if (el) { unsize(el); unnumber(); } paint(); return; }
  if (!el) return;
  mark(); setPart(part, part > 0);
}
/* an engine that sizes its slides in code has to build the slide again for the other view */
function rebuild() {
  if (L.engine === 'flight') { sync(); return; }
  const p = part; body.classList.toggle('teach', mode === 'teach' && !full && !reading());
  busy = true; L.replay(); busy = false; el = L.el(L.cur()); part = p; sync();
}
function choose(m) {
  if (reading()) return;
  const same = m === mode && !full; full = false; mode = m;
  try { localStorage.setItem(KEY, m); } catch (e) { /* not remembered */ }
  if (!same) { rebuild(); tell(m === 'teach' ? 'Teach view: large type.' : 'Study view: the full slide.'); }
}
const flip = () => choose(on() ? 'study' : 'teach');
function more() {
  if (mode !== 'teach' || reading() || (!full && !left())) return;
  full = !full; rebuild(); tell(full ? 'The full slide. Press E, or go on, to return to large type.' : 'Teach view: large type.');
}
function moved(i) {
  if (busy) return;
  const back = i === at - 1 && stepping === -1; stepping = 0;
  at = i; el = L.el(i); full = false; part = 0; parts = [];
  if (back) part = 99; // going back opens the last part, as the slides themselves do
  body.classList.toggle('teach', mode === 'teach' && !printing && !reading());
  sync();
}

/* ---------- Next and Previous go through the parts first ---------- */
let stepping = 0;
function step(d) { // true: dealt with here
  stepping = d;
  if (mode !== 'teach' || reading() || !el) return false;
  if (full) { full = false; rebuild(); }
  if (parts.length < 2) return false;
  if (d > 0 && L.engine === 'flight' && [...el.querySelectorAll('.step:not(.vis)')].some(x => x.offsetHeight)) return false; // the slide still builds up
  if (d > 0 ? part >= parts.length - 1 : part <= 0) return false;
  setPart(part + d, true); tell(`Part ${part + 1} of ${parts.length}`);
  return true;
}
const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };
const NEXT = ['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'], PREV = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'];
function keys(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || blocked()) return;
  const t = e.target.closest ? e.target : body, k = e.key;
  if (t.closest('input:not([type=checkbox]):not([type=button]),select,textarea,[contenteditable]')) return;
  if (k === 't' || k === 'T') { if (!e.repeat) { eat(e); flip(); } }
  else if (k === 'e' || k === 'E') { if (!e.repeat && mode === 'teach') { eat(e); more(); } }
  else if ((k === ' ' || k === 'Enter') && t.closest('button,a,summary,[role=button],[role=tab]')) return;
  else if (NEXT.includes(k)) { if (step(1)) eat(e); }
  else if (PREV.includes(k)) { if (step(-1)) eat(e); }
}
function clicks(e) {
  const b = e.target.closest && e.target.closest('#next,#prev,#bNext,#bPrev');
  if (b) { if (step(/next/i.test(b.id) ? 1 : -1)) { eat(e); if (e.detail) b.blur(); } return; }
  // the maneuver lessons also turn the slide with a click on it
  if (L.engine !== 'flight' || blocked() || body.classList.contains('nav-more') || zoomed()) return;
  if (!e.target.closest || !e.target.closest('#vp') || e.target.closest('a,button,input,select,textarea,label,summary,details')) return;
  if (window.__isPicture && window.__isPicture(e.target)) return; // pictures.js opens it large
  if (step(e.clientX > innerWidth * .3 ? 1 : -1)) eat(e);
}
const zoomed = () => !!window.visualViewport && visualViewport.scale > 1.05;
let from = null;
function touch(e) {
  if (e.type === 'touchstart') { const t = e.touches[0]; from = e.touches.length === 1 && !zoomed() && !blocked() && e.target.closest && e.target.closest('#vp') && !e.target.closest('input,select') ? [t.clientX, t.clientY] : null; return; }
  const a = from; from = null; if (!a || e.touches.length || zoomed()) return;
  const c = e.changedTouches[0], x = c.clientX - a[0], y = c.clientY - a[1], far = L.engine === 'flight' ? 50 : 60;
  if (Math.abs(x) > far && Math.abs(x) > 1.5 * Math.abs(y) && step(x < 0 ? 1 : -1)) { e.stopImmediatePropagation(); e.stopPropagation(); }
}

/* ---------- start ---------- */
function start() {
  if (L || !window.__lesson) return;
  stage = $('#stage'); nav = $('#nav'); if (!stage || !nav) return;
  L = window.__lesson;
  build();
  addEventListener('keydown', keys, true); addEventListener('click', clicks, true);
  addEventListener('touchstart', touch, { capture: true, passive: true }); addEventListener('touchend', touch, { capture: true, passive: true });
  ['next', 'prev'].forEach(n => { const go = L[n]; L[n] = () => { if (!step(n === 'next' ? 1 : -1)) go(); }; });
  document.addEventListener('lesson:slide', e => moved(e.detail.i));
  stage.addEventListener('load', e => { if (on() && e.target.matches && e.target.matches('.tc-pic img')) pictures(); }, true); // another picture was chosen
  let was = reading(), kept = []; // the reading view has its own layout
  new MutationObserver(() => { const r = reading(); if (r !== was) { was = r; if (mode === 'teach') { if (r) { kept = [at, part]; sync(); } else { if (kept[0] === at) part = kept[1]; rebuild(); } } } }).observe(body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('beforeprint', () => { printing = true; sync(); }); addEventListener('afterprint', () => { printing = false; sync(); });
  at = L.cur(); el = L.el(at);
  if (mode === 'teach') rebuild(); else sync();
  place();
}
window.__lessonTeach = { mode: () => mode, set: choose, more, part: () => [part + 1, Math.max(1, parts.length)] };
document.addEventListener('lesson:ready', start);
start();
})();

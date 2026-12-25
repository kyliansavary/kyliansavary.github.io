/* Teach view, flight lessons (maneuvers and Airworthiness): what a block of text is. Used by teach.js; styles in teach.css and teach-flight.css.
   prepare  runs once per slide: finds the blocks (.tcu), gives small text a readable size whatever class the lesson used (.tcf-b, .tcf-i, .tcf-l),
            and puts a picture that stands above its text beside it (.tcf-side) or keeps a wide one on top (.tcf-top)
   layout   runs whenever parts of the slide are shown or hidden: columns of card grids, and the labels of the drawings
   Labels in a drawing grow as far as they can without touching each other, leaving their box or leaving the slide.
   Everything is done with classes that only have a style under body.teach, so the Study view, the notes and print do not change. */
(() => {
'use strict';
const BLOCK = '.lead,.chk>.nt,ul.b>li,ol.b>li,ul.mini>li,ol.mini>li,.proc>div,.card,.call,.el,.elx,.er,.stats,.q,table tr:has(td),' +
  '.poh-list>div,.ck-list>div,.ckl>div,.chk>div,.poh-list>.h,.ck-list>.h,.ckl>.h,.chk>.h,:is(.poh-list,.ck-list,.ckl,.chk)>:last-child,.reg p';
const PIC = 'figure,.draw-box,.ai';
const LABEL = '.lbl,.lb,th,.el .c,.elx .c,.stat .k,.stat .s2,.hd,.vr,.rh,.v small,.sg,h5';   // small print by design: never under 28
const LIST = '.poh-list,.ck-list,.ckl,.chk';
const HEAD = 'h3,h4,.h,.hd,.tt';
// a line in heading style that is a step of its own: the rest of the line above, or the last line
const step = x => !x.nextElementSibling || x.matches('.h') && (/^\(/.test(x.textContent.trim()) || x.style.textAlign === 'right');
const SKIP = 'h1,h2,svg,aside,.src,.srcl,.kick,.codes,figcaption,.num,.tc-hide,style,script,button,select,input,sub,sup,.v';
const OPEN = 330, WIDE = 640;                                          // a longer card or callout may be divided into its paragraphs
const all = (r, s) => [...r.querySelectorAll(s)];
const own = x => [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim());
const len = x => x.textContent.replace(/\s+/g, ' ').trim().length;
const ratio = p => { // width : height of a picture, 0 when it is not known
  const s = p.querySelector('svg[viewBox]'), i = p.querySelector('img');
  if (s) { const v = s.getAttribute('viewBox').split(/[\s,]+/).map(Number); return v[2] / v[3]; }
  return i && +i.getAttribute('height') ? i.getAttribute('width') / i.getAttribute('height') : 0;
};

/* the magenta line under a step: the reference goes, a callout or a condition in it stays */
function callouts(el) {
  all(el, '.proc .co').forEach(co => {
    const w = document.createTreeWalker(co, NodeFilter.SHOW_TEXT), t = []; while (w.nextNode()) t.push(w.currentNode);
    t.forEach(n => {
      const bits = n.data.split(/(\s·\s)/).map(s => {
        const ref = /^\s*(?:(?:Paragon|PARAGON|ACS|AFH|AIM|IFH|IPPH|PHAK|POH|CFR|SEC\.?|§+|AC|FAA-[\w-]+|AMEL|CFI|CFII|AI|PA|CA|IR|steps?|STEPS?|Fig\w*\.?|FIG\w*\.?|pp?\.|(?:tasks?|TASKS?|Tasks?)(?: [A-Z](?![A-Za-z]))?|ORDER|order|NOTES?|Notes?|TBL|TABLES?|Tables?|and|[A-Z]{0,3}[KRS]\d+[A-Za-z]?(?:[-–][KRS]?\d+[A-Za-z]?)?|[\d.,()a-z–-]*\d[\d.,()a-z–-]*|[/&,;+]|\([a-z\d]\))(?=[\s:,;/]|$)[\s:,;/]*)+/;
        const m = ref.exec(s); return !m ? [s.trim() === '·' ? 'dot' : 'say', s] : m[0].length >= s.trimEnd().length ? ['ref', s] : ['mix', s, m[0].length];
      });
      if (!bits.some(b => b[0] !== 'dot' && b[0] !== 'ref')) { n.replaceWith(Object.assign(document.createElement('span'), { className: 'tcf-ref', textContent: n.data })); return; }
      const f = document.createDocumentFragment(), hid = s => f.append(Object.assign(document.createElement('span'), { className: 'tcf-ref', textContent: s })); let said = false;
      bits.forEach((b, i) => {
        if (b[0] === 'ref') hid(b[1]);
        else if (b[0] === 'dot') { said && bits.slice(i).some(c => /say|mix/.test(c[0])) ? f.append(b[1]) : hid(b[1]); }
        else { if (b[0] === 'mix') { hid(b[1].slice(0, b[2])); f.append(b[1].slice(b[2])); } else f.append(b[1]); said = true; }
      });
      n.replaceWith(f);
    });
    if ([...co.childNodes].some(n => (n.nodeType === 3 || !n.matches('.tcf-ref')) && n.textContent.trim().length > 2)) co.classList.add('tcf-co');
  });
}

/* the blocks, in reading order */
function units(el) {
  const list = all(el, BLOCK).filter(x => !x.closest('aside,svg,.tc-hide') && !(x.matches(HEAD) && x.closest(LIST) && !step(x)));
  const open = new Set(); // teach.js takes the outermost block: a long box gives way to its rows, a short one keeps them
  list.forEach(x => {
    const half = x.parentElement.closest('.row,.grid,.errs') || el.matches('.tcf-side'), inner = x.querySelectorAll(BLOCK).length;
    if (inner && (inner > (half ? 6 : 8) || inner > 1 && len(x) > (half ? OPEN : WIDE) * 1.25)) { open.add(x); return; }
    if (x.matches('.card,.call,.el,.er,.q') && !inner) {
      const kids = [...x.children].filter(k => k.matches('p,div,ul,ol') && !k.matches('.c'));
      if (kids.length > 1 && len(x) > (half ? OPEN : WIDE) * 1.4) { kids.forEach(k => k.classList.add('tcu')); return; }
    }
    x.classList.add('tcu');
  });
  // text in any other wrapping
  all(el, '*').forEach(x => {
    if (x.closest(SKIP + ',' + PIC + ',.tcu,.tc-cut,.t,table,thead') || !own(x) || x.querySelector('.tcu')) return;
    let q = x; while (q.parentElement !== el && /^(B|I|EM|STRONG|SPAN|A|SMALL)$/.test(q.tagName)) q = q.parentElement;
    if (q.closest(SKIP) || q.querySelector('.tcu') || q.matches(HEAD) && q.closest(LIST) || q.parentElement !== el && q.parentElement.querySelector('.tcu') && q.matches('h3,h4,h5,.lbl,.hd,.rh')) return; // a heading stays with every part of its box
    q.classList.add('tcu');
  });
}

/* every text that would be small gets a readable size; the family of the type size stays */
function sizes(el) {
  el.style.setProperty('--tc-fs', '44px');
  all(el, 'table').forEach(t => { const rows = all(t, 'tr'), n = Math.max(...rows.map(r => r.children.length)), most = Math.max(...rows.map(len)); if (n > 4 && most > 110 || most > 300) t.classList.add('tcf-dense'); });
  all(el, 'td.n').forEach(d => { if (len(d) > 18) d.classList.add('tcf-wrap'); });
  all(el, '*').forEach(x => {
    if (!(x instanceof HTMLElement) || !own(x) || x.closest(SKIP) || x.closest('.ai')) return;
    const f = parseFloat(getComputedStyle(x).fontSize);
    if (x.closest(LABEL)) { if (f < 28) x.classList.add('tcf-l'); return; }
    if (x.closest('.tcf-dense')) return;
    if (x.closest(LIST)) { if (f < 38) x.classList.add('tcf-b'); return; }
    if (f >= 38) return;
    const p = x.parentElement, inline = /^(B|I|EM|STRONG|SPAN|A|SMALL|TC-NB)$/.test(x.tagName) && getComputedStyle(x).display === 'inline' && own(p);
    x.classList.add(inline ? 'tcf-i' : 'tcf-b');
  });
}

/* a picture directly on the slide, above its text */
function stacked(el, r) {
  const kids = [...el.children].filter(x => !x.matches('h1,h2,aside,style,script,svg,.src,.srcl,.kick,.codes,.sub,.num,.tc-hide,.tc-scope'));
  const pics = kids.filter(x => x.matches(PIC));
  if (pics.length === 1 && kids.length > 1 && !el.matches('.title,.section')) {
    const a = ratio(pics[0]); pics[0].classList.add('tc-pic');
    el.classList.add(a && a > 2.4 ? 'tcf-top' : 'tcf-side');
  }
  // a picture that shares its column with text takes the room the text leaves
  const text = k => !k.matches(PIC) && !k.matches('p,.cap') && len(k);
  all(el, '.row>*').forEach(c => { if (c.matches(PIC) || !c.querySelector(PIC)) return; const k = [...c.children].find(text); if (k) k.classList.add('chips'); }); // teach.js: not a column of pictures only
  all(el, '.col>figure,.col>.draw-box').forEach(p => { const c = p.parentElement; if ([...c.children].some(text)) { p.classList.add('tc-pic', 'tcf-in'); c.classList.add('tcf-tall'); } });
  all(el, '.row>.col').forEach(c => { if ([...c.children].filter(k => k.matches('figure,.draw-box')).length > 1) all(c, 'figure').forEach(f => f.classList.add('tc-pic', 'tcf-in')); });
  if (r.pic) return;
  all(el, '.row').forEach(w => { // two or three pictures side by side
    const kids = [...w.children].filter(k => !k.matches('.tc-hide')), n = kids.filter(k => k.matches(PIC) || k.querySelector(PIC) && ![...k.children].some(text)).length;
    if (n > 1) w.style.setProperty('--tc-pic', (n === kids.length ? 96 - n : 62) / n + '%');
  });
  if ([...el.querySelectorAll('.row>.col table,.row>table')].some(t => Math.max(...all(t, 'tr').map(x => x.children.length)) > 3)) { el.style.setProperty('--tc-pic', '38%'); return; }
  const p = el.querySelector(':is(.row,.two)>:is(figure,.draw-box),:is(.row,.two) .draw-box,.row figure') || pics[0], a = p ? ratio(p) : el.querySelector('.row .ai') ? 1 : 0;
  const v = p && p.querySelector('svg[viewBox]'), wide = v && a > 1.3 && v.getAttribute('viewBox').split(/[\s,]+/)[2] > 1000; // small labels need the width
  if (a) el.style.setProperty('--tc-pic', (wide ? 60 : a > 1.9 ? 56 : a > 1.15 ? 52 : a > .8 ? 45 : 38) + '%');
}

/* ---------- labels of the drawings ---------- */
const stageBox = el => { const s = el.getBoundingClientRect(); // the slide itself: it may still be moving in 
  return { l: s.left, t: s.top, k: s.width / 1920 }; };
const NUDGE = (() => { const o = []; [0, 7, -7, 14, -14, 22, -22, 32, -32, 44, -44].forEach(y => [0, 16, -16, 34, -34, 60, -60].forEach(x => o.push([x, y, Math.abs(x) * .7 + Math.abs(y)]))); return o.sort((a, b) => a[2] - b[2]); })();
/* the lessons' own styles look at the style attribute of a label, so sizes and places go into small rules of their own */
let sheet = null; const made = new Set();
function rule(kind, v) {
  const n = kind + v.replace(/[^\d.-]+/g, '_').replace(/\./g, 'd');
  if (!made.has(n)) { made.add(n); if (!sheet) { sheet = document.head.appendChild(document.createElement('style')); sheet.media = 'screen'; } sheet.sheet.insertRule(`html body.teach #stage svg .${n}{${kind === 'tcz' ? 'font-size' : 'transform'}:${v}!important}`, sheet.sheet.cssRules.length); }
  return n;
}
const wear = (x, kind, v) => { const old = x.getAttribute('class') || '', now = old.split(/\s+/).filter(c => c && !c.startsWith(kind)); if (v) now.push(rule(kind, v)); if (now.join(' ') !== old) x.setAttribute('class', now.join(' ')); };
function studySize(t) {
  const s = t.style.fontSize || (t.closest('[style*="font-size"]') && t.ownerSVGElement.contains(t.closest('[style*="font-size"]')) ? t.closest('[style*="font-size"]').style.fontSize : ''); if (s && /px$/.test(s)) return parseFloat(s);
  const q = t.closest('.lbl,.lbl-lg'); if (q) return q.matches('.lbl-lg') ? 30 : t.closest('.sn') ? 26 : 22;
  return parseFloat(getComputedStyle(t).fontSize) || 22;
}
/* where the drawing really is on the screen. Older Safari leaves the scaling of the stage out of getScreenCTM(),
   so the matrix of the whole drawing comes from its box and those of its parts are put right with it */
function matrices(svg) {
  const raw = svg.getScreenCTM(), b = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, keep = svg.getAttribute('preserveAspectRatio');
  if (!raw || !v || !v.width || keep && !/^xMidYMid( meet)?$/.test(keep) || Math.abs(raw.b) > .001) return x => x.getScreenCTM();
  const z = Math.min(b.width / v.width, b.height / v.height), e = b.left + (b.width - v.width * z) / 2 - v.x * z, f = b.top + (b.height - v.height * z) / 2 - v.y * z;
  if (Math.abs(raw.a / z - 1) < .02 && Math.abs(raw.e - e) < 3 && Math.abs(raw.f - f) < 3) return x => x.getScreenCTM();
  const fix = new DOMMatrix([z, 0, 0, z, e, f]).multiply(DOMMatrix.fromMatrix(raw).inverse());
  return x => { const m = x.getScreenCTM(); return m && fix.multiply(DOMMatrix.fromMatrix(m)); };
}
function labels(el, svg, r) {
  const st = stageBox(el), ctm = matrices(svg), m0 = ctm(svg); if (!m0 || svg.clientWidth < 80) return;
  const zoom = Math.hypot(m0.a, m0.b) / st.k, key = [zoom * 24, ((m0.e - st.l) / st.k) / 12, ((m0.f - st.t) / st.k) / 12].map(Math.round).join(), done = svg.tcfDone || (svg.tcfDone = {});
  if (svg.tcfNow === key) return;
  const list = svg.tcfTexts || (svg.tcfTexts = all(svg, 'text').filter(t => t.textContent.trim() && !t.closest('defs,symbol,marker,[aria-hidden=true]')));
  if (!list.length) { svg.tcfNow = key; return; }
  if (!done[key]) {
    el.classList.add('tcf-m');
    list.forEach(t => { t.tcf0 = t.tcf0 || studySize(t); wear(t, 'tcz', t.tcf0 + 'px'); wear(t, 'tcn', ''); });
    const inv = 1 / st.k, px = (m, x, y) => [((m.a * x + m.c * y + m.e) - st.l) * inv, ((m.b * x + m.d * y + m.f) - st.t) * inv];
    const frame = (m, b, trim) => { const y0 = b.y + (trim ? b.height * .2 : 0), y1 = b.y + b.height * (trim ? .97 : 1), c = [[b.x, y0], [b.x + b.width, y0], [b.x, y1], [b.x + b.width, y1]].map(p => px(m, ...p)); return [Math.min(...c.map(p => p[0])), Math.min(...c.map(p => p[1])), Math.max(...c.map(p => p[0])), Math.max(...c.map(p => p[1]))]; };
    const pic = svg.closest('.tc-pic'), hold = pic && pic.getBoundingClientRect(), room = [34, 84, 1886, 992];
    if (hold && hold.width > 200) { const l = (hold.left - st.l) * inv, rr = (hold.right - st.l) * inv; if (l > 200) room[0] = l - 26; if (rr < 1700) room[2] = rr + 26; }
    const boxes = all(svg, 'rect').filter(x => !x.closest('defs,symbol,marker,clipPath,mask')).map(x => { const m = ctm(x); return m && frame(m, x.getBBox()); }).filter(b => b && b[2] - b[0] > 30 && b[3] - b[1] > 18 && b[2] - b[0] < 1000);
    const posts = all(svg, 'line').filter(x => x.getAttribute('x1') === x.getAttribute('x2') && !x.closest('defs,symbol,marker')).map(x => { const m = ctm(x); return m && frame(m, x.getBBox()); }).filter(b => b && b[3] - b[1] > 60);
    const item = list.map(t => {
      const m = ctm(t), b = t.getBBox(), moves = !!t.closest('g:has(>animateMotion),g:has(>animateTransform)') || !!t.querySelector('animateTransform,animateMotion');
      if (!m || !b.width) return null;
      const f = frame(m, b, true), bar = t.getAttribute('x') !== null || !t.querySelector('tspan[x]') ? [parseFloat(t.getAttribute('x')) || 0, parseFloat(t.getAttribute('y')) || 0] : [b.x, b.y];
      const z = Math.hypot(m.a, m.b) * inv, lg = !!t.closest('.lbl-lg'), lines = all(t, 'tspan[dy]').map(x => x.getAttribute('dy')).filter(v => /^\s*[\d.]+(px)?\s*$/.test(v) && +parseFloat(v) > t.tcf0 * .6).map(parseFloat);
      let top = Math.min(Math.max(t.tcf0, (r.svg || (lg ? 38 : 31)) / z), t.tcf0 * 1.9); if (lines.length) top = Math.min(top, Math.max(t.tcf0, Math.min(...lines) / 1.02));
      const home = boxes.filter(q => f[0] > q[0] - 2 && f[2] < q[2] + 2 && f[1] > q[1] - 4 && f[3] < q[3] + 4).sort((a, c) => (a[2] - a[0]) * (a[3] - a[1]) - (c[2] - c[0]) * (c[3] - c[1]))[0];
      return { t, f, at: px(m, ...bar), k: 1, d: [0, 0], top: top / t.tcf0, z, home, moves, free: !t.hasAttribute('transform') && Math.abs(m.b) < .01 && m.a > 0 && !moves, tspans: all(t, 'tspan').filter(x => x.style.fontSize || x.getAttribute('font-size')).map(x => [x, x.tcf0 = x.tcf0 || parseFloat(getComputedStyle(x).fontSize)]) };
    }).filter(Boolean);
    const at = (i, k, d) => [0, 1, 2, 3].map(j => i.at[j % 2] + (i.f[j] - i.at[j % 2]) * k + d[j % 2]);
    const hit = (a, b) => { const x = Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + 5, y = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return x > 0 && y > 1 ? x * y : 0; };
    const was = new Map(item.map(i => [i, new Set(item.filter(o => o !== i && hit(i.f, o.f) > (i.f[2] - i.f[0]) * (i.f[3] - i.f[1]) * .45))])); // drawn on purpose in the same place, one after the other
    const cost = (i, k, d) => {
      const b = at(i, k, d); let c = 0; const out = (q, g) => { c += Math.max(0, q[0] - b[0] - g) + Math.max(0, q[1] - b[1] - g) + Math.max(0, b[2] - q[2] - g) + Math.max(0, b[3] - q[3] - g); };
      out(room, 0); c *= 40; if (i.home) out([Math.min(i.home[0] + 7, i.f[0]), i.home[1], Math.max(i.home[2] - 7, i.f[2]), i.home[3]], 0);
      for (const q of posts) if (b[0] < q[0] && b[2] > q[0] && b[3] > q[1] && b[1] < q[3] && !(i.f[0] < q[0] && i.f[2] > q[0])) c += 300;
      for (const q of boxes) if (q !== i.home && !hit(i.f, q)) c += hit(b, q) * .5;
      if (!i.moves) for (const o of item) if (o !== i && !o.moves && !was.get(i).has(o)) c += hit(b, at(o, o.k, o.d));
      return c;
    };
    [...item].sort((a, b) => b.f[3] - b.f[1] - a.f[3] + a.f[1]).forEach(i => {
      let bestC = Infinity, pick = null; const steps = [1, .94, .88, .82, .76, .7, .64, .58, .52].map(q => Math.max(1, i.top * q)).filter((v, n, a) => !n || v !== a[n - 1]);
      for (const k of steps) { for (const n of i.free ? NUDGE : [[0, 0]]) { const c = cost(i, k, n); if (c <= 0) { pick = [k, n]; bestC = 0; break; } if (c < bestC - 1) { bestC = c; pick = [k, n]; } } if (!bestC) break; }
      if (pick) { if (bestC > 0) { const c0 = cost(i, 1, [0, 0]); if (c0 <= bestC) pick = [1, [0, 0]]; } i.k = pick[0]; i.d = pick[1]; }
    });
    // the lines of one label, and the labels of one box, keep one size
    const mate = (a, b) => a.t.tcf0 === b.t.tcf0 && (a.home ? a.home === b.home : !b.home && Math.min(a.f[2], b.f[2]) > Math.max(a.f[0], b.f[0]) && Math.abs(a.f[1] - b.f[1]) < (a.f[3] - a.f[1]) * 2.4);
    for (let n = 0; n < 3; n++) item.forEach(a => item.forEach(b => { if (a !== b && mate(a, b) && b.k < a.k) a.k = b.k; }));
    item.forEach(i => { if (!i.free) return; let c0 = Infinity; for (const n of NUDGE) { const c = cost(i, i.k, n); if (c < c0 - 1) { c0 = c; i.d = n; } if (c <= 0) break; } });
    done[key] = item.map(i => [i.t, (i.t.tcf0 * i.k).toFixed(1) + 'px', i.d[0] || i.d[1] ? `translate(${(i.d[0] / i.z).toFixed(1)}px,${(i.d[1] / i.z).toFixed(1)}px)` : '', i.tspans.map(([x, f]) => [x, (f * i.k).toFixed(1) + 'px'])]);
    el.classList.remove('tcf-m');
  }
  done[key].forEach(([t, f, d, sp]) => { wear(t, 'tcz', f); wear(t, 'tcn', d); sp.forEach(([x, v]) => wear(x, 'tcz', v)); });
  svg.tcfNow = key;
}

/* a table that is wider than its column: smaller type, then narrower cells */
function tables(el) {
  all(el, 'table').forEach(t => { if (!t.offsetWidth) return; t.classList.remove('tcf-tiny'); for (const c of ['tcf-dense', 'tcf-tiny']) if (t.offsetWidth > t.parentElement.clientWidth + 2 || t.scrollWidth > t.clientWidth + 2) t.classList.add(c); });
}
/* one part may have room for larger type than the fullest part of the slide: up to a quarter more */
const placeOf = (x, el) => { let t = 0, l = 0; for (let q = x; q && q !== el; q = q.offsetParent) { t += q.offsetTop; l += q.offsetLeft; } return [t, l]; };
function over(el) {
  const note = el.querySelector('.tc-scope'), room = note && !note.hidden ? note.offsetHeight + 14 : 0;
  if (all(el, 'figure.tc-pic img,.tc-pic figure img').some(x => x.offsetHeight > x.closest('figure').offsetHeight + 4 && x.closest('figure').offsetHeight)) return true; // a photo taller than its place
  return all(el, '*').some(x => {
    if (!(x instanceof HTMLElement) || !x.offsetHeight || /^(B|I|SPAN|SMALL|TC-NB)$/.test(x.tagName) || x.closest('.src,.srcl,aside,.tc-scope') || x.closest('.tc-pic') && !x.matches('.tc-pic')) return false;
    const [t, l] = placeOf(x, el), low = room && (el.matches('.tc-noted') || el.matches('.tc-under') && x.matches('.tc-pic')) ? room : 0;
    return t + x.offsetHeight + low > 984 || l + x.offsetWidth > 1850 || x.matches('td,th,.stat,.card,.call,.er') && x.scrollWidth > x.clientWidth + 1;
  });
}
let waiting = null;
function enlarge(el) {
  if (!document.body.classList.contains('teach') || !el.offsetHeight) return;
  tables(el); if (over(el)) all(el, '.tcf-dense').forEach(t => t.classList.add('tcf-tiny'));
  if (!el.querySelector('.tc-off')) return;
  const base = parseFloat(el.style.getPropertyValue('--tc-fs')); if (!base || base > 46 || el.tcfUp === base) return;
  const set = v => el.style.setProperty('--tc-fs', v + 'px'); if (over(el)) return;
  let lo = base, hi = Math.min(48, Math.round(base * 1.25));
  while (hi > lo) { const m = Math.ceil((lo + hi) / 2); set(m); if (over(el)) hi = m - 1; else lo = m; }
  set(lo); el.tcfUp = lo; tables(el);
}
const drawings = el => { if (!document.body.classList.contains('teach') || !el.offsetHeight) return; const v = parseFloat(el.style.getPropertyValue('--tc-lbl')); all(el, 'svg').forEach(s => { if (!s.closest('.ai,aside,svg svg') && s.querySelector('text')) labels(el, s, v ? { svg: v } : {}); }); };
const later = el => { el.tcfUp = 0; if (!waiting) { waiting = el; queueMicrotask(() => { const x = waiting; waiting = null; enlarge(x); drawings(x); }); } };

window.__teachFamily = {
  size: 'var',
  units: '.tcu',
  heads: '.lead',
  hide: '.er .pg',
  skip: el => el.matches('.title,.section:not(.tcf-listed)'),
  prepare(el, r) { el.classList.add('tcf'); if (el.matches('.section') && el.querySelectorAll('.el').length > 2) el.classList.add('tcf-listed'); // a section slide with a list on it is taught like a list
    callouts(el); stacked(el, r); if (!r.units) units(el); sizes(el); },
  layout(el) {
    // a box whose blocks are all on other parts goes, with its heading
    new Set(all(el, '.tcu.tc-off').flatMap(x => { const o = []; for (let q = x.parentElement; q && q !== el; q = q.parentElement) o.push(q); return o; })).forEach(q => {
      if (!q.matches('.tc-void') && ![...q.querySelectorAll('.tcu')].some(u => !u.closest('.tc-off,.tc-hide')) && !q.querySelector(PIC)) q.classList.add('tc-void');
    });
    // a heading inside a checklist goes with the lines under it
    all(el, LIST).forEach(l => {
      let run = [], rows = false, any = false; const end = () => { run.forEach(h => h.classList.toggle('tcf-no', !any)); run = []; rows = any = false; };
      [...l.children].forEach(c => { if (c.matches('.tcu')) { rows = true; if (!c.matches('.tc-off,.tc-hide')) any = true; } else if (c.matches(HEAD)) { if (rows) end(); run.push(c); } });
      end();
    });
    all(el, '.reg .rc').forEach(c => c.style.setProperty('--tcf-n', Math.min(c.offsetWidth < 1050 ? 1 : 2, [...c.children].filter(x => x.offsetHeight).length)));
    tables(el);
    el.classList.toggle('tcf-below', [...el.children].some(x => x.matches('.row~*') && x.offsetHeight && !x.matches('.tc-scope,.src,.srcl')) || all(el, '.row .tc-pic').some(p => p.offsetHeight && [...p.parentElement.children].some(x => x !== p && x.offsetHeight && x.offsetTop > p.offsetTop + p.offsetHeight - 80)));
    all(el, '.row .ai').forEach(a => { // an instrument leaves room for the text under it
      const k = [...a.parentElement.children].some(x => x !== a && x.offsetHeight && !x.matches('p,.cap,.ai')); a.style.setProperty('--tcf-ai', k || el.matches('.tcf-below') ? '360px' : '530px');
    });
    const r = {}; // the slide's own rule reaches the labels through --tc-lbl
    all(el, '.grid,.errs').forEach(g => {
      const kids = [...g.children].filter(c => c.offsetHeight); if (!kids.length) return;
      const w = g.offsetWidth, long = Math.max(...kids.map(len)); let n = Math.min(2, kids.length);
      if (w < 1050 && long > 46) n = 1; else if (w > 1500 && kids.length === 3 && (long < 125 || kids.every(k => k.querySelector('svg')))) n = 3; else if (w > 1500 && kids.length === 4 && long < 60) n = 4;
      g.style.setProperty('--tc-cols', n);
    });
    { // numbers alone on their part fill it: four of them in two rows, larger
      const st = [...el.children].filter(x => x.offsetHeight && !x.matches('h1,h2,aside,style,script,svg,.src,.srcl,.kick,.codes,.num,.tc-scope')), lone = st.length === 1 && st[0].matches('.stats');
      all(el, '.stats').forEach(x => { x.classList.toggle('tcf-lone', lone); x.classList.toggle('tcf-four', lone && [...x.children].filter(c => c.offsetHeight).length === 4); });
    }
    if (el.matches('.tcf-side')) el.style.setProperty('--tcf-w', Math.round(17.26 * Math.min(66, parseFloat(el.style.getPropertyValue('--tc-pic')) || 50)) + 'px');
    const h = el.matches('.tcf-side') && el.querySelector('h2'); if (h) el.style.setProperty('--tcf-y', h.offsetTop + h.offsetHeight + 26 + 'px');
    const v = el.style.getPropertyValue('--tc-lbl'); if (v) r.svg = parseFloat(v);
    all(el, 'svg').forEach(s => { if (!s.closest('.ai,aside,svg svg') && s.querySelector('text')) labels(el, s, r); });
    later(el);
  }
};
})();

/* Reading view for phones: the whole lesson as one scrolling column (title, drawing, text, source, explanation).
   Load it after lesson-tools.js, on every lesson:
     <link rel="stylesheet" href="../../assets/css/read.css?v=1"><script src="../../assets/js/read.js?v=1"></script>

   There is still one copy of each lesson: the column is made from the slide itself when the reader gets near it.
   Slides stay in the page, hidden. Offered on screens up to 700 px wide held upright;
   opens by itself there on a touch screen until the reader picks Slides (localStorage 'slp:read' = '0').
   Uses window.__lesson {total, cur, go, title, notes, el}. While reading, __lesson.cur() is the slide being read
   and __lesson.go(i) scrolls to slide i, so the saved place and "Report a mistake" keep working. */
(() => {
'use strict';
if (window.__read) return;
const KEY = 'slp:read', PHONE = matchMedia('(max-width:700px) and (orientation:portrait)'), TOUCH = matchMedia('(pointer:coarse)').matches;
const REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const body = document.body, stage = document.getElementById('stage'), vp = document.getElementById('vp') || stage;
let L, eng, rv, list, view, offer, item = null, arts = [], built = [], at = -1, reading = false, turned = false, mine = false;

const store = {
  get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private window: not remembered */ } }
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (cls, text, fn, label) => { const b = mk('button', cls, text); b.type = 'button'; b.onclick = fn; if (label) b.setAttribute('aria-label', label); return b; };
const tidy = s => (s || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();

/* ====================================================================
   1. From a slide to a column
   The slide is read as it is laid out: its text goes into plain blocks, its drawings are copied whole.
   ==================================================================== */
const SKIP = 'script,style,template,link,aside.notes,.notes,div.pg,.pg:has(b),.lt-float';
const CONTROL = 'button,input,select,textarea,[contenteditable=true],[role=slider],[role=switch]';
const MEDIA = 'svg,img,canvas,video,iframe';
const css = (e, p) => getComputedStyle(e, p);
const px = v => parseFloat(v) || 0;

/* colours: keep the lesson's accent on a word only when it can be read on our background */
const rgb = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const v = m[1].split(/[\s,/]+/).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] == null ? 1 : v[3] }; };
const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
const CARD = lum({ r: 21, g: 33, b: 56 });
const readable = c => { const v = rgb(c); return !!v && v.a > .8 && (lum(v) + .05) / (CARD + .05) >= 4.6; };
const vivid = c => { const v = rgb(c); return !!v && v.a > .8 && Math.max(v.r, v.g, v.b) - Math.min(v.r, v.g, v.b) > 60; };
/* what is painted behind an element in the slide: a colour, or null for the dark stage */
function backdrop(e, root) {
  for (; e && e !== root.parentNode; e = e.parentElement) {
    const s = css(e), c = rgb(s.backgroundColor);
    if (c && c.a > .6) return c;
    const g = rgb(s.backgroundImage); if (g && g.a > .6 && /gradient/.test(s.backgroundImage)) return g;
  }
  return null;
}

function column(root) {
  const scale = root.getBoundingClientRect().width / root.offsetWidth || 1;
  const out = document.createDocumentFragment(), sources = [], live = new Set();
  let titled = null;
  const moved = new Set(root.getAnimations ? root.getAnimations({ subtree: true }).filter(a => a.effect.getComputedTiming().endTime !== Infinity && !a.effect.pseudoElement).map(a => a.effect.target) : []);
  const size = e => { const r = e.getBoundingClientRect(); return { w: r.width / scale, h: r.height / scale }; };
  const gone = e => css(e).display === 'none';
  const words = e => tidy(e.textContent);
  /* numbers that count up on the slide are shown at their final value, never part way */
  const counted = e => e.dataset && e.dataset.to && !isNaN(parseFloat(e.dataset.to)) && !e.children.length ? parseFloat(e.dataset.to).toFixed((e.dataset.to.split('.')[1] || '').length) : null;

  /* ---------- text ---------- */
  const inlineTag = /^(B|STRONG|I|EM|SUB|SUP|CODE|KBD|S|U|MARK|Q|CITE|ABBR)$/;
  function isInline(n) {
    if (n.nodeType === 3) return true;
    if (n.nodeType !== 1) return false;
    if (n.matches(SKIP) || n.matches('table,ul,ol,figure,' + CONTROL + ',' + MEDIA)) return n.nodeName.toLowerCase() === 'svg' && size(n).w < 70 && css(n).display.startsWith('inline');
    if (n.nodeName === 'BR') return true;
    return css(n).display.startsWith('inline') && !n.querySelector('table,ul,ol,' + CONTROL + ',img,canvas,video') && !composite(n);
  }
  /* words that only exist in the style sheet, such as a badge drawn with ::before */
  const made = (e, p) => { const m = /^"([^"]*[A-Za-z0-9][^"]*)"/.exec(css(e, p).content); return m ? m[1] : ''; };
  function inline(n, to) {
    if (n.nodeType === 3) { to.append(n.data.replace(/\u00ad/g, '')); return; }
    if (n.nodeType !== 1 || n.matches(SKIP)) return;
    if (n.nodeName === 'BR') { to.append(mk('br')); return; }
    if (n.nodeName.toLowerCase() === 'svg') { const c = picture(n); c.setAttribute('class', 'rv-ico'); to.append(c); return; }
    const s = css(n); if (s.display === 'none') return;
    const t = inlineTag.test(n.nodeName) ? mk(n.nodeName) : n.nodeName === 'A' && n.getAttribute('href') && !n.getAttribute('href').startsWith('#') ? Object.assign(mk('a'), { href: n.href, rel: 'noopener' }) : mk('span');
    if (n.lang) t.lang = n.lang;
    const own = s.color, up = n.parentElement && css(n.parentElement).color;
    if (own !== up && readable(own) && t.nodeName !== 'A') t.style.color = own;
    if (+s.fontWeight >= 600 && t.nodeName === 'SPAN' && +css(n.parentElement).fontWeight < 600) t.style.fontWeight = 600;
    /* space made by the layout on the slide has to become a real space here, or words run together */
    const gap = px(s.marginLeft) + px(s.paddingLeft) + px(s.marginRight) + px(s.paddingRight) > 3 || s.display !== 'inline';
    const b = made(n, '::before'), a = made(n, '::after');
    if (gap) to.append(' ');
    if (b) t.append(b + ' ');
    if (counted(n) != null) t.append(counted(n)); else n.childNodes.forEach(c => inline(c, t));
    if (a) t.append(' ' + a);
    to.append(t); if (gap) to.append(' ');
  }
  function flush(run, el, to, tag) {
    if (!run.length) return;
    const t = mk(tag || 'p', 'rv-p'); run.splice(0).forEach(n => inline(n, t)); if (counted(el) != null) t.textContent = counted(el);
    if (!tidy(t.textContent) && !t.querySelector('svg')) return;
    const s = css(el), fs = px(s.fontSize), text = tidy(t.textContent);
    if (s.whiteSpace.startsWith('pre')) { t.classList.add('rv-pre'); if (/\S {2,}\S.*\n/.test(t.textContent)) { t.classList.add('rv-cols'); t.tabIndex = 0; } } // columns lined up with spaces scroll sideways instead of wrapping
    if (fs >= 54 && text.length <= 18) t.classList.add('rv-big');
    else if (fs >= 40 && text.length <= 60) t.classList.add('rv-h');
    else if (s.textTransform === 'uppercase' || (px(s.letterSpacing) > 1 && text.length < 60)) t.classList.add('rv-lab');
    else if (fs >= 30 && +s.fontWeight >= 700 && text.length <= 90) t.classList.add('rv-h');
    if (vivid(s.color) && readable(s.color)) t.style.color = s.color;
    to.append(t);
  }
  /* children of el, in order: runs of inline content become paragraphs */
  function walk(el, to, tag) {
    const run = [], s = css(el), kids = [...el.children].filter(c => !c.matches(SKIP) && !gone(c));
    const b = made(el, '::before'), a = made(el, '::after');
    if (b) to.append(mk('p', 'rv-p rv-lab', b));
    const flexed = /flex|grid/.test(s.display), across = /grid/.test(s.display) || (/flex/.test(s.display) && s.flexDirection.startsWith('row'));
    if (kids.length > 1 && kids.every(c => css(c, '::before').content.includes('counter('))) { // steps numbered by the style sheet
      const ol = mk('ol', 'rv-ol'); ol.start = from(el); kids.forEach(c => { const li = mk('li'); walk(c, li); ol.append(li); }); to.append(ol); return;
    }
    if (across && kids.length > 1 && !hasText(el)) {
      const plain = kids.every(c => !c.querySelector('table,ul,ol,p,h2,h3,h4,' + MEDIA + ',' + CONTROL) && !c.matches('ul,ol,table,' + MEDIA + ',' + CONTROL));
      const len = kids.map(c => words(c).length);
      const key = kids[0], small = key.nodeName.toLowerCase() === 'svg' || key.querySelector('svg,img') ? size(key).w <= 170 && len[0] <= 12 && !words(key).includes(' ') : len[0] > 0 && len[0] <= 12;
      if (kids.length === 2 && small && len[1] > 0 && !key.matches(CONTROL) && !key.querySelector(CONTROL)) {
        const r = mk('div', 'rv-pair'), k = mk('div', 'rv-key'), v = mk('div', 'rv-val');
        if (plain || !key.matches('svg,:has(svg,img)')) { const o = mk('b'); inline(key, o); k.append(o); } else block(key, k);
        block(kids[1], v); r.append(k, v); to.append(r); return;
      }
      if (plain && len.every(n => n <= 34)) { const p = mk('p', 'rv-chips'); kids.forEach(c => { if (!words(c)) return; const o = mk('span'); inline(c, o); p.append(o, ' '); }); to.append(p); return; }
    }
    el.childNodes.forEach(n => {
      if (n.nodeType === 8 || (n.nodeType === 1 && n.matches(SKIP))) return;
      if (n.nodeType === 1 && gone(n)) return;
      if (!(flexed && n.nodeType === 1) && isInline(n)) { run.push(n); return; }
      flush(run, el, to, tag); if (n.nodeType === 1) block(n, to);
    });
    flush(run, el, to, tag);
    if (a) to.append(mk('p', 'rv-p', a));
  }
  /* a list that goes on from an earlier slide keeps its numbers: "counter-reset:p 3" starts at 4 */
  const from = el => +(/^[\w-]+ (\d+)/.exec(css(el).counterReset) || [0, (el.start || 1) - 1])[1] + 1;
  const hasText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());

  function block(el, to) {
    const tag = el.nodeName.toLowerCase();
    if (el.matches('.drum')) { to.append(mk('p', 'rv-p rv-big', [...el.querySelectorAll('[data-d]')].map(d => d.dataset.d).join(''))); return; } // rolling number wheels: the number they stop at
    if (el.matches('.flap') && el.querySelector('[data-c]')) { to.append(mk('p', 'rv-p rv-h', [...el.children].map(l => tidy([...l.querySelectorAll('[data-c]')].map(b => b.dataset.c).join(''))).join(' '))); return; } // split-flap letters: the words they spell
    if (el.matches('.src,.srcl')) { if (/^Press →/.test(words(el))) return; const p = mk('p'); [...el.childNodes].forEach(n => inline(n, p)); if (tidy(p.textContent)) sources.push(p); return; }
    if (el.matches('.kick,.hd') && !el.querySelector('img,canvas,' + CONTROL)) { // the small line over the title
      const p = mk('p', 'rv-p rv-lab rv-kick'); el.childNodes.forEach((n, k) => { if (k && n.nodeType !== 8 && p.lastElementChild && words(n) && (n.nodeType === 1 || (n.previousElementSibling || el).matches('.tag')) && !/[·:|]\s*$/.test(p.textContent)) p.append(' · '); inline(n, p); });
      if (tidy(p.textContent)) to.append(p); return;
    }
    if (tag === 'svg') { const z = size(el); if (z.w * z.h > 2600 || el.querySelector('text')) figure(el, to); return; }
    if (tag === 'img') { figure(el, to); return; }
    if (tag === 'canvas') { canvas(el, to); return; }
    if (tag === 'video' || tag === 'iframe') { live.add(el); return; }
    if (tag === 'table') { table(el, to); return; }
    if (el.matches('.ai')) { attitude(el, to); return; }
    if (el.matches(CONTROL)) { control(el, to); return; }
    if (composite(el)) { figure(el, to); return; }
    if (tag === 'ul' || tag === 'ol') {
      const u = mk(tag, tag === 'ol' ? 'rv-ol' : 'rv-ul'); if (tag === 'ol') u.start = from(el);
      [...el.children].forEach(c => { if (gone(c)) return; const li = mk('li'); walk(c, li); if (li.hasChildNodes()) u.append(li); });
      if (u.children.length) to.append(u); return;
    }
    if (/^h[1-6]$/.test(tag) && !el.querySelector(MEDIA)) {
      if (!titled && tag <= 'h2') { titled = mk('span'); inline(el, titled); return; }
      const h = mk('h3', 'rv-h'); inline(el, h); if (tidy(h.textContent)) to.append(h); return;
    }
    if (tag === 'figure') {
      const cap = el.querySelector('figcaption'), n = to.childNodes.length;
      [...el.children].forEach(c => c !== cap && block(c, to));
      if (cap) { const f = to.childNodes[n], c = mk('p', 'rv-cap'); inline(cap, c); (f && f.matches('.rv-fig') ? f : to).append(c); }
      return;
    }
    const s = css(el), url = /url\("?([^")]+)/.exec(s.backgroundImage);
    if (url && !url[1].startsWith('data:') && size(el).w > 120 && !el.querySelector(MEDIA)) { const im = new Image(); im.src = url[1]; im.alt = el.getAttribute('aria-label') || ''; frame(im, to, { light: false }); }
    if (!words(el) && !el.querySelector(MEDIA + ',' + CONTROL)) return;
    /* panels and callouts keep their coloured edge */
    const edge = ['Left', 'Top'].find(k => px(s['border' + k + 'Width']) >= 3 && s['border' + k + 'Style'] !== 'none' && vivid(s['border' + k + 'Color']));
    const bg = rgb(s.backgroundColor), filled = (bg && bg.a > .03) || /gradient/.test(s.backgroundImage) || px(s.borderTopWidth) + px(s.borderBottomWidth) >= 2;
    const deep = to.closest ? to.closest('.rv-box .rv-box,.rv-val .rv-box') : null, z = size(el);
    if ((edge || filled) && px(s.paddingLeft) >= 10 && z.w < 1880 && !deep && words(el)) {
      const d = mk('div', 'rv-box' + (edge ? ' rv-edge' : '')); if (edge) d.style.setProperty('--c', s['border' + edge + 'Color']);
      walk(el, d); if (d.hasChildNodes()) to.append(d); return;
    }
    walk(el, to);
  }

  /* ---------- tables: two columns stay a table; wide ones with sentences become labelled rows; numbers scroll sideways ---------- */
  function table(t, to) {
    const rows = [...t.rows].filter(r => !gone(r)); if (!rows.length) return;
    const cols = Math.max(...rows.map(r => r.cells.length)), spans = [...t.querySelectorAll('[colspan],[rowspan]')].some(c => c.colSpan > 1 || c.rowSpan > 1);
    const headed = rows.length > 1 && [...rows[0].cells].every(c => c.nodeName === 'TH');
    const longest = Math.max(...rows.slice(headed ? 1 : 0).flatMap(r => [...r.cells].map(c => words(c).length)));
    if (cols >= 3 && !spans && longest > 26) {
      const heads = headed ? [...rows[0].cells].map(words) : [], box = mk('ul', 'rv-rows');
      if (t.caption) to.append(mk('p', 'rv-p rv-lab', words(t.caption)));
      rows.slice(headed ? 1 : 0).forEach(r => {
        const d = mk('li');
        [...r.cells].forEach((c, k) => {
          const v = mk('div', k ? 'rv-cell' : 'rv-cell rv-first'); if (heads[k]) v.append(mk('span', 'rv-th', heads[k]));
          const x = mk('div'); walk(c, x); if (!tidy(x.textContent) && !x.querySelector(MEDIA)) return; v.append(x); d.append(v);
        });
        if (d.hasChildNodes()) box.append(d);
      });
      to.append(box); return;
    }
    const n = mk('table', 'rv-table' + (cols > 2 ? ' rv-wide' : ''));
    if (t.caption) n.append(mk('caption', '', words(t.caption)));
    rows.forEach((r, i) => { const tr = mk('tr'); [...r.cells].forEach(c => { const d = mk(c.nodeName === 'TH' || (headed && !i) ? 'th' : 'td'); if (c.nodeName === 'TH') d.scope = i ? 'row' : 'col'; if (c.colSpan > 1) d.colSpan = c.colSpan; if (c.rowSpan > 1) d.rowSpan = c.rowSpan; walk(c, d); tr.append(d); }); n.append(tr); });
    if (cols > 2) { const w = mk('div', 'rv-scroll'); w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Table, scrolls sideways'); w.append(n); to.append(w); } else to.append(n);
  }

  /* ---------- live controls: their words are kept, the working copy is on the slide ---------- */
  function control(el, to) {
    if (!el.matches('[data-goto],.leg,.tbo,.thumbs button')) live.add(el);
    if (el.matches('[data-sw]')) { if (!el.matches('.on')) { const im = new Image(+el.dataset.w, +el.dataset.h); im.src = el.dataset.sw; im.alt = el.dataset.alt || el.getAttribute('aria-label') || ''; frame(im, to, { light: true }); } return; }
    if (el.nodeName !== 'BUTTON' || !words(el)) return;
    const last = to.lastElementChild, o = mk('span'); el.childNodes.forEach(n => inline(n, o));
    if (words(el).length > 70 || el.matches('.tbo')) { const d = mk('div', 'rv-box'); walk(el, d); to.append(d); return; }
    const row = last && last.matches('.rv-ctls') ? last : to.appendChild(mk('p', 'rv-chips rv-ctls')); row.append(o, ' ');
  }

  /* ---------- drawings ---------- */
  const seen = new Map();
  /* labels laid over a picture, or an instrument built from placed boxes: kept as one drawing */
  function composite(el) {
    if (el === root || el.nodeName.toLowerCase() === 'svg' || el.matches('svg *,.src')) return false;
    if (seen.has(el)) return seen.get(el);
    let yes = false;
    if (css(el).position !== 'static') {
      const placed = [...el.querySelectorAll('*')].filter(d => d instanceof HTMLElement && d.offsetParent === el && css(d).position === 'absolute' && !d.matches(SKIP + ',.src'));
      if (placed.length) {
        const z = size(el), area = z.w * z.h, pics = [...el.querySelectorAll(MEDIA)].some(p => { const q = size(p); return q.w * q.h > .4 * area; });
        const worded = placed.filter(d => words(d)), long = worded.some(d => words(d).length > 160);
        yes = z.w > 60 && !long && ((pics && worded.length > 0) || worded.length >= 4 || (placed.length >= 6 && !el.querySelector('p,ul,table'))) && !el.querySelector('input,select,ul,table');
      }
    }
    seen.set(el, yes); return yes;
  }
  /* the drawing copied inside empty copies of its parents, so the lesson's own style rules still reach it */
  function shells(el, inner) {
    let node = inner;
    for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) {
      const c = p.cloneNode(false); c.removeAttribute('id'); c.removeAttribute('aria-label'); c.removeAttribute('role'); c.removeAttribute('tabindex');
      ['on', 'tin', 'tout', 'enter', 'leave', 'measure'].forEach(k => c.classList.remove(k)); if (p === root) c.classList.add('on');
      c.classList.add('rv-sh'); c.style.setProperty('display', 'contents', 'important'); c.append(node); node = c;
    }
    return node;
  }
  function picture(el) {
    const c = el.cloneNode(true), all = [c, ...c.querySelectorAll('*')], orig = [el, ...el.querySelectorAll('*')], id = 'slp' + (picture.n = (picture.n || 0) + 1) + '-', ids = {};
    /* animated values are copied where the animation ends */
    orig.forEach((o, k) => {
      const n = all[k]; if (!n.style) return;
      if (o.nodeName === 'CANVAS') { try { const im = mk('img'); im.src = o.toDataURL(); im.alt = ''; im.style.cssText = `position:${css(o).position};left:${css(o).left};top:${css(o).top};width:${o.offsetWidth}px;height:${o.offsetHeight}px`; n.replaceWith(im); } catch (e) { /* left out */ } return; }
      if (n.matches('.draw')) { n.style.strokeDashoffset = 0; if (!o.hasAttribute('stroke-dasharray')) n.style.strokeDasharray = 'none'; else n.style.strokeDasharray = ''; n.style.transition = 'none'; }
      if (moved.has(o)) { const v = css(o); n.style.opacity = v.opacity; n.style.transform = v.transform; n.style.strokeDasharray = v.strokeDasharray; n.style.strokeDashoffset = v.strokeDashoffset; }
      if (n.matches('.b,.step,.f,.cue')) n.classList.add('vis', 'on');
      if (n.dataset && n.dataset.to && n.matches('.count')) n.textContent = parseFloat(n.dataset.to).toFixed((n.dataset.to.split('.')[1] || '').length);
      if (n.id) ids[n.id] = 1;
    });
    /* airplanes that fly along a path: put at the end of it, or part way round a loop */
    c.querySelectorAll('.fly').forEach(u => {
      let p = null; try { p = el.querySelector(u.dataset.path); } catch (e) { /* no path */ } if (!p || !p.getTotalLength) return;
      const len = p.getTotalLength(), d = u.dataset.loop !== undefined ? len * .35 : len, a = p.getPointAtLength(Math.max(0, d - 1)), q = p.getPointAtLength(d);
      const turn = Math.atan2(q.y - a.y, q.x - a.x) * 180 / Math.PI + (u.dataset.side !== undefined ? 0 : px(u.dataset.rot == null ? 90 : u.dataset.rot));
      u.style.opacity = 1; u.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${turn}) scale(${px(u.dataset.scale) || 1})`);
    });
    /* ids are renamed so nothing in the page has the same id twice; things drawn elsewhere on the slide are brought along */
    const refs = /url\(["']?#([^"')]+)["']?\)/g, extra = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const need = k => { if (ids[k] || !(k = k)) return; const o = root.querySelector('#' + CSS.escape(k)); if (o && !el.contains(o)) { ids[k] = 1; extra.append(o.cloneNode(true)); } };
    const scan = n => { for (const at of n.attributes || []) { if (/^(xlink:)?href$/.test(at.name) && at.value[0] === '#') need(at.value.slice(1)); for (const m of at.value.matchAll(refs)) need(m[1]); } };
    [c, ...c.querySelectorAll('*')].forEach(scan); [...extra.querySelectorAll('*')].forEach(scan);
    if (extra.childNodes.length) { const s = c.nodeName.toLowerCase() === 'svg' ? c : c.querySelector('svg'); if (s) s.prepend(extra); }
    [c, ...c.querySelectorAll('*')].forEach(n => [...n.attributes].forEach(at => {
      let v = at.value;
      if (at.name === 'id') v = id + v;
      else if (/^(xlink:)?href$/.test(at.name) && v[0] === '#') v = ids[v.slice(1)] ? '#' + id + v.slice(1) : v;
      else if (/^aria-(labelledby|describedby|controls)$/.test(at.name)) v = v.split(' ').map(k => ids[k] ? id + k : k).join(' ');
      else if (v.includes('url(')) v = v.replace(refs, (m, k) => ids[k] ? `url(#${id + k})` : m);
      if (v !== at.value) n.setAttribute(at.name, v);
      if (/^on/.test(at.name) || at.name === 'tabindex') n.removeAttribute(at.name);
    }));
    c.querySelectorAll('animate,animateTransform,animateMotion').forEach(a => { if (a.getAttribute('repeatCount') === 'indefinite') a.remove(); });
    return c;
  }
  /* cut away empty margins so the drawing and its labels come out larger */
  function crop(svg) {
    const vb = svg.viewBox && svg.viewBox.baseVal, z = size(svg);
    if (!vb || !vb.width) return { x: 0, y: 0, w: z.w || 300, h: z.h || 200, own: false };
    const full = { x: vb.x, y: vb.y, w: vb.width, h: vb.height, own: true };
    if (svg.getAttribute('preserveAspectRatio') === 'none') return Object.assign(full, { fixed: z.w / z.h });
    try {
      const m = svg.getScreenCTM().inverse(), pt = (x, y) => new DOMPoint(x, y).matrixTransform(m), bb = svg.getBBox();
      let e = 14; svg.querySelectorAll('path,line,polyline,circle,ellipse').forEach(t => { const s = css(t), w = px(s.strokeWidth); if (w > 16 && s.stroke !== 'none') e = Math.max(e, w / 2 + 8); }); // the box of a drawing leaves out its line widths
      let a = Math.max(vb.x, bb.x - e), b = Math.max(vb.y, bb.y - e), c = Math.min(vb.x + vb.width, bb.x + bb.width + e), d = Math.min(vb.y + vb.height, bb.y + bb.height + e);
      if (css(svg).overflow === 'visible') svg.querySelectorAll('text').forEach(l => {
        const box = l.previousElementSibling, t = box && box.nodeName === 'rect' && size(box).w < size(l).w * 2 ? box : l; // a label's own box comes along
        const r = t.getBoundingClientRect(); if (!r.width) return; const p = pt(r.left, r.top), q = pt(r.right, r.bottom);
        a = Math.min(a, p.x - 6); b = Math.min(b, p.y - 6); c = Math.max(c, q.x + 6); d = Math.max(d, q.y + 6);
      });
      if (c - a > 40 && d - b > 20 && c - a < vb.width * 1.6) return { x: a, y: b, w: c - a, h: d - b, own: true };
    } catch (e) { /* use the whole drawing */ }
    return full;
  }
  function figure(el, to) {
    const back = backdrop(el, root), light = !!back && lum(back) > .35, tag = el.nodeName.toLowerCase();
    if (tag === 'img') {
      const im = new Image(+el.getAttribute('width') || el.naturalWidth || undefined, +el.getAttribute('height') || el.naturalHeight || undefined);
      im.src = el.currentSrc || el.src; im.alt = el.alt; frame(im, to, { light, tone: back }); return;
    }
    if (tag === 'svg') {
      const box = crop(el), c = picture(el); let small = 1e9;
      el.querySelectorAll('text').forEach(t => { if (tidy(t.textContent)) small = Math.min(small, px(css(t).fontSize)); });
      c.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`); ['width', 'height'].forEach(k => c.removeAttribute(k));
      const ratio = box.fixed || box.w / box.h;
      c.style.cssText += `;display:block!important;position:static!important;width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;min-height:0!important;margin:0!important;transform:none!important;aspect-ratio:${ratio}`;
      if (el.style.opacity === '0') c.style.opacity = 1;
      const z = size(el); frame(shells(el, c), to, { light, tone: back, w: box.w, h: box.w / ratio, small, tiny: z.w < 200 && z.h < 200 ? z : null }); return;
    }
    /* a composite: same size as on the slide, scaled as one picture */
    const w = el.offsetWidth, h = el.offsetHeight, c = picture(el); let small = 1e9;
    el.querySelectorAll('*').forEach(t => { if ([...t.childNodes].some(n => n.nodeType === 3 && n.data.trim())) small = Math.min(small, px(css(t).fontSize)); });
    c.style.cssText += `;position:relative!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;margin:0!important;width:${w}px!important;height:${h}px!important;max-width:none!important;max-height:none!important;transform:none!important`;
    const s = mk('div', 'rv-scale'); s.style.cssText = `width:${w}px;height:${h}px;font-size:${css(el.parentElement).fontSize}`; s.append(shells(el, c));
    const hold = mk('div', 'rv-hold'); hold.style.aspectRatio = `${w}/${h}`; hold.dataset.w = w; hold.append(s); fitted.observe(hold);
    frame(hold, to, { light, tone: back, w, h, small });
  }
  function canvas(el, to) {
    let im = null;
    try { // a flat canvas can be copied, without its empty margins; a 3D scene comes out empty and stays on the slide
      const n = 96, p = document.createElement('canvas'); p.width = p.height = n; const g = p.getContext('2d', { willReadFrequently: true }); g.drawImage(el, 0, 0, n, n);
      const d = g.getImageData(0, 0, n, n).data; let a = n, b = n, c = -1, e = -1, hits = 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; if (Math.abs(d[k] - d[0]) + Math.abs(d[k + 1] - d[1]) + Math.abs(d[k + 2] - d[2]) + Math.abs(d[k + 3] - d[3]) > 70) { hits++; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } }
      if (hits > 40) {
        const kx = el.width / n, ky = el.height / n, x = Math.max(0, a - 2) * kx, y = Math.max(0, b - 2) * ky, w = Math.min(el.width, (c + 3) * kx) - x, h = Math.min(el.height, (e + 3) * ky) - y;
        const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(el, x, y, w, h, 0, 0, w, h);
        im = new Image(Math.round(w), Math.round(h)); im.src = q.toDataURL(); im.alt = el.getAttribute('aria-label') || 'Picture of the live drawing on this slide';
      }
    } catch (e) { im = null; }
    live.add(el); if (im && size(el).w > 80) frame(im, to, { light: false });
  }
  /* the attitude indicator of the flight lessons: shown at its steepest attitude, with every caption */
  function attitude(el, to) {
    const svg = el.querySelector('svg'); if (!svg) return;
    const q = (el.dataset.seq || `${el.dataset.pitch || 0},${el.dataset.bank || 0}`).split(';').map(v => v.split(',').map(Number)); let j = 0;
    q.forEach((v, k) => { if (Math.abs(v[0]) + Math.abs(v[1]) > Math.abs(q[j][0]) + Math.abs(q[j][1])) j = k; });
    if (el._ai) el._ai.set(...q[j]);
    const c = picture(svg); c.style.cssText = 'display:block;width:100%;height:auto;aspect-ratio:1';
    const caps = (el.dataset.caps || '').split('|').map(tidy), now = tidy(el.dataset.cap) || caps[j] || '', steps = caps.filter(Boolean);
    const f = frame(shells(svg, c), to, { w: 400, h: 400, small: 18, tiny: { w: 260 } });
    if (now) f.append(mk('p', 'rv-cap', now)); // the words for the attitude in the drawing, then every step on its own line
    if (steps.length > 1) { const u = mk('ol', 'rv-ol rv-steps'); steps.forEach(t => u.append(mk('li', '', t))); f.append(mk('p', 'rv-cap', 'In order:'), u); }
    if ((el.dataset.seq || '').includes(';')) live.add(el);
  }
  function frame(node, to, o) {
    const f = mk('div', 'rv-fig' + (o.light ? ' rv-light' : '')), p = mk('div', 'rv-pic'); p.append(node);
    if (o.light && o.tone) p.style.backgroundColor = `rgb(${o.tone.r},${o.tone.g},${o.tone.b})`;
    f._o = o; f.append(p);
    if (o.tiny) { f.classList.add('rv-tiny'); p.style.maxWidth = Math.min(280, Math.max(56, Math.round(o.tiny.w * .8))) + 'px'; }
    else f.append(btn('rv-zoom', o.small * 350 / o.w < 11 ? 'Enlarge to read the labels' : 'Enlarge', () => zoom(f)));
    to.append(f); return f;
  }

  /* tabbed panels: the slide shows one at a time, the column shows them all, one after the other */
  const shut = [...root.querySelectorAll('*')].filter(e => e instanceof HTMLElement && gone(e) && !e.matches(SKIP + ',.src') && !e.closest('svg,aside,.notes') && (words(e).length > 20 || e.dataset.only != null && words(e) || e.querySelector('img,svg')) &&
    [...e.parentElement.children].some(b => b !== e && b.nodeName === e.nodeName && !gone(b) && e.classList[0] === b.classList[0] && (e.classList.length || e.hidden || e.style.display === 'none')));
  const was = shut.map(e => [e, e.getAttribute('style')]);
  shut.forEach(e => { const b = [...e.parentElement.children].find(x => x !== e && x.nodeName === e.nodeName && !shut.includes(x) && !gone(x)); e.style.setProperty('display', b ? css(b).display : 'block', 'important'); });
  try { walk(root, out); } finally { was.forEach(([e, v]) => v == null ? e.removeAttribute('style') : e.setAttribute('style', v)); }
  /* the main drawing comes first, straight under the title */
  const top = [...out.children], big = f => { const o = f._o; return !o.tiny; };
  const first = top.find(n => n.matches('.rv-fig') && big(n)); if (first) out.prepend(first);
  const lab = top.find(n => n === top[0] && n.matches('.rv-kick')); if (lab && first) out.prepend(lab);
  return { out, sources, live: live.size > 0, title: titled };
}
const fitted = new ResizeObserver(es => es.forEach(e => { const s = e.target.firstChild; if (s && e.contentRect.width) s.style.transform = `scale(${e.contentRect.width / e.target.dataset.w})`; }));

/* ====================================================================
   2. The picture on its own: pinch, drag, double tap, or the buttons
   ==================================================================== */
function zoom(fig) {
  const o = fig._o, src = fig.querySelector('.rv-pic').firstElementChild, copy = src.cloneNode(true), img = copy.nodeName === 'IMG';
  const w = o.w || img && (copy.naturalWidth || copy.width) || src.naturalWidth || 1200, h = o.h || (src.naturalHeight || copy.height) * w / (src.naturalWidth || copy.width) || 800;
  if (!view) {
    view = mk('dialog', 'rv-dlg rv-view'); view.setAttribute('aria-label', 'Picture');
    view.innerHTML = '<div class="rv-pan" tabindex="0" role="region" aria-label="Picture, drag to move"><div class="rv-inner"></div></div><div class="rv-vbar"></div>';
    dialog(view);
    view.querySelector('.rv-vbar').append(btn('rv-b', '−', () => view._by(1 / 1.4), 'Smaller'), btn('rv-b', 'Fit', () => view._fit()), btn('rv-b', '+', () => view._by(1.4), 'Larger'), btn('rv-b rv-close', 'Close', () => view.close()));
    const pan = view.firstChild; let two = null, last = 0;
    const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    pan.addEventListener('touchstart', e => { if (e.touches.length === 2) two = { d: gap(e.touches), z: view._z }; }, { passive: true });
    pan.addEventListener('touchmove', e => { if (two && e.touches.length === 2) { e.preventDefault(); view._to(two.z * gap(e.touches) / two.d, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); } }, { passive: false });
    pan.addEventListener('touchend', e => { if (e.touches.length < 2) two = null; });
    pan.addEventListener('click', e => { const n = Date.now(); if (n - last < 320) { view._to(view._z > view._f * 1.3 ? view._f : view._f * 2.5, e.clientX, e.clientY); last = 0; } else last = n; });
  }
  const pan = view.firstChild, inner = pan.firstChild; inner.replaceChildren(copy);
  inner.className = 'rv-inner' + (fig.classList.contains('rv-light') ? ' rv-light' : ''); inner.style.backgroundColor = fig.querySelector('.rv-pic').style.backgroundColor;
  view._to = (z, cx = innerWidth / 2, cy = innerHeight / 2) => {
    z = Math.max(view._f, Math.min(view._f * 8, z)); const k = z / view._z, r = pan.getBoundingClientRect();
    const x = (pan.scrollLeft + cx - r.left) * k - (cx - r.left), y = (pan.scrollTop + cy - r.top) * k - (cy - r.top);
    view._z = z; inner.style.width = w * z + 'px'; inner.style.height = h * z + 'px';
    const s = inner.querySelector('.rv-scale'); if (s) s.style.transform = `scale(${z})`;
    pan.scrollLeft = x; pan.scrollTop = y;
  };
  view._by = k => view._to(view._z * k);
  view._fit = () => { view._z = view._f; view._to(view._f); };
  open(view);
  view._f = Math.min(pan.clientWidth / w, pan.clientHeight / h); view._z = view._f;
  /* open at a size where the smallest label can be read, and let the reader move from there */
  const want = o.small && o.small < 1e8 ? 15 / o.small : view._f; view._to(Math.max(view._f, Math.min(view._f * 4, want)));
  pan.scrollLeft = (w * view._z - pan.clientWidth) / 2; pan.scrollTop = (h * view._z - pan.clientHeight) / 2; view.querySelector('.rv-close').focus({ preventScroll: true });
}
function dialog(d) {
  d.setAttribute('aria-modal', 'true'); body.append(d);
  const done = () => { if (!document.querySelector('dialog[open]')) body.classList.remove('lt-open'); }, close = d.close.bind(d);
  d.close = () => { close(); done(); }; // at once: the close event comes a frame later, and a key pressed before it would be lost
  d.addEventListener('close', done);
  d.addEventListener('keydown', e => { if (d.open) e.stopPropagation(); });
  ['click', 'touchstart', 'touchend', 'pointerdown'].forEach(t => d.addEventListener(t, e => e.stopPropagation(), { passive: true }));
}
function open(d) { body.classList.add('lt-open'); d.showModal(); }

/* ====================================================================
   3. The slides behind the column
   Some engines keep every slide in the page, others draw one at a time: those are visited, hidden, one by one.
   ==================================================================== */
function engine() {
  const D = window.DECK;
  if (window.__lesson) {
    const o = window.__lesson, raw = { cur: o.cur, go: o.go };
    return { o, raw, total: o.total, title: i => tidy(o.title(i)), notes: i => o.notes(i), el: i => o.el(i), go: i => raw.go(i, 1, true) };
  }
  if (!D || !D.S || !D.go) return null; // Weather and Human Factors before they have window.__lesson: read only
  const S = D.S, esc = s => { const e = mk('p', '', s); return e.outerHTML; };
  const cur = () => { const m = /^#s?(\d+)$/.exec(location.hash); return m ? m[1] - 1 : 0; };
  return { o: null, raw: { cur, go: D.go }, total: S.length, title: i => tidy(S[i].title), notes: i => String(S[i].notes || S[i].nt || '').split(/\n+/).filter(t => t.trim()).map(esc).join(''), el: i => cur() === i ? [...stage.querySelectorAll('section.s:not(.leaving)')].pop() : null, go: D.go };
}
let visiting = false, visited = false, cut = false, going = false, line = Promise.resolve();
document.addEventListener('lesson:slide', e => { // visits are private; a slide change from outside becomes a scroll
  if (mine) return; // the reader's own place, also while a slide is being visited
  if (visiting) e.stopImmediatePropagation();
  else if (reading) { if (e.detail.i !== at) goto(e.detail.i); }
}, true);

const rest = root => root.getAnimations && root.getAnimations({ subtree: true }).forEach(a => { try { if (a.effect.getComputedTiming().endTime !== Infinity) a.finish(); } catch (e) { /* endless: left alone */ } });
async function visit(i) {
  visiting = true; still(false);
  try {
    eng.go(i); const el = eng.el(i); if (!el) return null;
    const heads = [...el.querySelectorAll('h1,h2')].flatMap(h => { const w = document.createTreeWalker(h, 4), a = []; let n; while ((n = w.nextNode())) a.push([n, n.data]); return a; });
    /* letters that spin into place and counters need a moment: wait until the words stop changing */
    let last = Date.now(); const start = last, mo = new MutationObserver(() => { last = Date.now(); });
    mo.observe(el, { childList: true, characterData: true, subtree: true });
    do { await wait(60); rest(el); } while (!cut && Date.now() - last < 260 && Date.now() - start < 2200);
    mo.disconnect(); heads.forEach(([n, t]) => { if (n.data !== t && n.data.length === t.length) n.data = t; }); // a heading caught half decoded
    return cut ? undefined : el.isConnected ? el : null; // undefined: the reader left part way, build it another time
  } finally { visiting = false; visited = true; cut = false; if (reading) { still(true); address(); } }
}
const slide = i => (line = line.then(() => make(i), () => make(i))); // one at a time
async function make(i) {
  let el = eng.el(i);
  const whole = el && el.isConnected && [...stage.children].filter(c => c.nodeName === 'SECTION').length === eng.total; // all slides are in the page
  if (whole && !el.querySelector('.ai:empty')) {
    const had = el.classList.contains('on'); if (!had) el.classList.add('on'); rest(el);
    (el._fp || []).forEach(f => f.set && f.set(1)); (el._pfd || []).forEach(p => p.set && p.set(1));
    try { return column(el); } finally { if (!had) el.classList.remove('on'); }
  }
  el = await visit(i); return el ? column(el) : el;
}

/* ====================================================================
   4. The column
   ==================================================================== */
function shell() {
  rv = mk('main', 'rv'); rv.id = 'slp-read'; rv.tabIndex = -1; rv.setAttribute('aria-label', 'Lesson, reading view');
  const bar = mk('div', 'rv-bar'), lib = document.getElementById('lib-back');
  const back = mk('a', 'rv-b rv-back', '←'); back.href = lib ? lib.href : '../../'; back.setAttribute('aria-label', 'All lessons');
  const where = btn('rv-b rv-where', '', jump); where.setAttribute('aria-haspopup', 'dialog');
  bar.append(back, where);
  if (window.__lessonTools) bar.append(btn('rv-b', '?', () => window.__lessonTools.open('help'), 'Help'));
  bar.append(btn('rv-b rv-slides', 'Slides', () => { store.set('0'); leave(); }, 'Show the slides'));
  bar.append(Object.assign(mk('i', 'rv-prog'), { ariaHidden: 'true' }));
  rv.append(bar);
  for (let i = 0; i < eng.total; i++) {
    const a = mk('article', 'rv-s'), h = mk(i ? 'h2' : 'h1', 'rv-t', eng.title(i) || `Slide ${i + 1}`); a.dataset.i = i; h.id = 'slp-t' + i; h.tabIndex = -1; a.setAttribute('aria-labelledby', h.id);
    a.append(mk('p', 'rv-n', `Slide ${i + 1} of ${eng.total}`), h, mk('div', 'rv-c rv-wait')); rv.append(a); arts.push(a);
    if (!i && window.__lessonTools) h.after(btn('rv-b rv-hand', 'One-page handout', () => window.__handout && window.__handout.open()));
  }
  const foot = mk('div', 'rv-foot'); foot.append(mk('p', 'rv-p', 'End of lesson'));
  if (window.__lessonTools && window.__lesson) foot.append(btn('rv-b', 'Next lesson and standards', () => window.__lessonTools.open('end')));
  if (window.__lessonTools) foot.append(btn('rv-b', 'One-page handout', () => window.__handout && window.__handout.open()));
  foot.append(btn('rv-b', 'Back to the first slide', () => goto(0))); rv.append(foot);
  body.append(rv);
  let tick = 0; rv.addEventListener('scroll', () => { if (!tick) tick = RAF(() => { tick = 0; watch(); }); }, { passive: true });
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(t => rv.addEventListener(t, () => { pin = -1; }, { passive: true }));
  rv.addEventListener('load', () => { if (pin >= 0 && pin === at) land(at); }, true); // a picture came in above it
  rv.addEventListener('click', e => { const p = e.target.closest('.rv-pic'); if (p && !p.parentNode.matches('.rv-tiny') && !e.target.closest('a')) zoom(p.parentNode); });
}
function fill(i, r) {
  const a = arts[i], c = a.querySelector('.rv-c'), above = a.offsetTop + a.offsetHeight <= rv.scrollTop, before = a.offsetHeight;
  c.classList.remove('rv-wait');
  if (r) {
    if (r.title && tidy(r.title.textContent)) a.querySelector('.rv-t').replaceChildren(...r.title.childNodes);
    c.append(r.out);
    if (r.live) { const d = mk('div', 'rv-live'); d.append(mk('p', 'rv-p', 'This slide moves or has controls. Above is one moment of it.'), btn('rv-b', 'Open this slide', () => { at = i; leave(); }, `Open slide ${i + 1}`)); c.append(d); }
    if (r.sources.length) { const s = mk('div', 'rv-src'); s.append(...r.sources); c.append(s); }
  } else c.append(btn('rv-b', 'Open this slide', () => { at = i; leave(); }, `Open slide ${i + 1}`));
  const n = eng.notes(i), box = mk('section', 'rv-notes'); box.innerHTML = n;
  box.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); box.querySelectorAll('[style]').forEach(e => e.removeAttribute('style')); box.querySelectorAll('script,style').forEach(e => e.remove());
  if (tidy(box.textContent)) { box.prepend(mk('h3', 'rv-nh', 'Explanation')); c.append(box); }
  if (pin === at) land(at); // the slide just jumped to stays under the bar while the ones above it fill in
  else if (above && !CSS.supports('overflow-anchor', 'auto')) rv.scrollTop += a.offsetHeight - before; // Safari does not hold the reader's place itself
}
let busy = false, pin = -1; // pin: the slide jumped to, until the reader moves the page
async function work() { // builds the slide being read, then the ones around it
  if (busy) return; busy = true;
  try {
    for (;;) {
      if (!reading) break;
      const next = [at, at + 1, at + 2, at - 1, at + 3].find(i => i >= 0 && i < eng.total && !built[i]);
      if (next === undefined) break;
      built[next] = 1; let r = null;
      try { r = await slide(next); } catch (e) { console.error('reading view, slide', next + 1, e); }
      if (r === undefined) built[next] = 0; else fill(next, r);
      await wait(0);
    }
  } finally { busy = false; }
}
let quiet, told = -1;
function watch() {
  if (!reading) return;
  const y = rv.scrollTop + rv.clientHeight * .35; let lo = 0, hi = arts.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (arts[m].offsetTop <= y) lo = m; else hi = m - 1; }
  if (rv.scrollTop + rv.clientHeight >= rv.scrollHeight - 4 && built[eng.total - 1]) lo = eng.total - 1;
  if (lo !== at) { at = lo; mark(); }
}
function mark() {
  rv.querySelector('.rv-where').innerHTML = `<span>Slide <b>${at + 1}</b> of ${eng.total}</span><i aria-hidden="true">▾</i>`;
  rv.querySelector('.rv-where').setAttribute('aria-label', `Slide ${at + 1} of ${eng.total}. Choose a slide`);
  rv.querySelector('.rv-prog').style.transform = `scaleX(${(at + 1) / eng.total})`;
  work(); clearTimeout(quiet);
  quiet = setTimeout(() => { if (!reading || told === at) return; place(); // save the place once the reader has stopped here
    if (!busy) address(); }, 500);
}
const place = () => { told = at; mine = true; document.dispatchEvent(new CustomEvent('lesson:slide', { detail: { i: at } })); mine = false; };
const address = () => { try { history.replaceState(null, '', (/^#s\d/.test(location.hash) ? '#s' : '#') + (at + 1)); } catch (e) { /* too many in a short time */ } };
const land = i => rv.scrollTo({ top: i ? arts[i].offsetTop - rv.querySelector('.rv-bar').offsetHeight - 6 : 0, behavior: 'instant' });
function goto(i, focus) {
  i = Math.max(0, Math.min(eng.total - 1, i | 0));
  land(i); at = pin = i; mark();
  if (focus) arts[i].querySelector('.rv-t').focus({ preventScroll: true });
}
function jump() {
  if (!list) {
    list = mk('dialog', 'rv-dlg rv-list'); list.setAttribute('aria-label', 'Choose a slide');
    const head = mk('div', 'rv-lh'); head.append(mk('h2', 'rv-h', 'Slides'), btn('rv-b', 'Close', () => list.close())); const ol = mk('ol');
    for (let i = 0; i < eng.total; i++) { const li = mk('li'), b = btn('', '', () => { list.close(); goto(i, true); }); b.append(mk('i', '', i + 1), mk('span', '', eng.title(i) || `Slide ${i + 1}`)); li.append(b); ol.append(li); }
    list.append(head, ol); dialog(list);
  }
  open(list);
  list.querySelectorAll('li button').forEach((b, i) => { if (i === at) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); } else b.removeAttribute('aria-current'); });
}

/* ====================================================================
   5. In and out
   ==================================================================== */
/* the hidden slides stand still while reading: their animation loops wait here, except during a visit */
const RAF = window.requestAnimationFrame.bind(window), CAF = window.cancelAnimationFrame.bind(window), held = new Map(), freed = new Map(); let ticket = 0;
function still(on) {
  if (on) {
    window.requestAnimationFrame = f => { held.set(--ticket, f); return ticket; };
    window.cancelAnimationFrame = n => { if (n >= 0) CAF(n); else if (!held.delete(n)) CAF(freed.get(n)); };
  } else {
    window.requestAnimationFrame = RAF; const w = [...held]; held.clear(); freed.clear();
    w.forEach(([n, f]) => freed.set(n, RAF(f)));
  }
}
/* the moving backdrop behind the slides is hidden while reading, so nothing slows it down: without this its frames pile up
   in the graphics chip while slides are visited, and the page freezes when the slides come back */
const GL = [window.WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean).map(C => [C.prototype, {}]);
function backdrops(on) {
  GL.forEach(([p, was]) => ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'].forEach(k => {
    if (on && p[k]) { const f = was[k] = p[k]; p[k] = function (...a) { if (this.canvas.parentNode !== stage) f.apply(this, a); }; }
    else if (!on && was[k]) { p[k] = was[k]; delete was[k]; }
  }));
}
const pill = document.getElementById('sndpill'); let AC = null, muted = false;
function hush(on) { // no lesson music or slide sounds while reading; they come back with the slides
  if (!pill) return;
  if (on) { if (/sound on/i.test(pill.textContent)) { pill.click(); muted = true; } AC = [window.AudioContext, window.webkitAudioContext]; window.AudioContext = window.webkitAudioContext = undefined; }
  else if (AC) { [window.AudioContext, window.webkitAudioContext] = AC; AC = null; if (muted) { pill.click(); muted = false; } }
}
function enter() {
  if (reading || !eng) return;
  if (!rv) shell();
  const i = going ? at : eng.raw.cur(); // going: turned back before the slides had caught up
  reading = true; turned = false; hush(true); backdrops(true); if (!visiting) still(true);
  body.classList.add('lt-read'); vp.inert = true; vp.setAttribute('aria-hidden', 'true');
  if (eng.o) { eng.o.cur = () => at; eng.o.go = n => goto(n); }
  told = i; offered(); goto(i); rv.focus({ preventScroll: true });
}
function leave() {
  if (!reading) return Promise.resolve();
  if (told !== at) place(); // left before the half second was up
  reading = false; clearTimeout(quiet); body.classList.remove('lt-read'); vp.inert = false; vp.removeAttribute('aria-hidden');
  if (eng.o) { eng.o.cur = eng.raw.cur; eng.o.go = eng.raw.go; }
  document.querySelectorAll('dialog.rv-dlg[open]').forEach(d => d.close());
  if (visiting) cut = true; // do not make the reader wait for a slide being built behind the page
  hush(false); backdrops(false); still(false); const i = at; let n = 0;
  offered(); going = true;
  return new Promise(done => { // done: the slide on the stage is the one that was being read
    (function back() { if (visiting && n++ < 150) { setTimeout(back, 20); return; } if (!reading) { if (visited || eng.raw.cur() !== i) eng.raw.go(i); visited = false; } going = false; done(); })();
  });
}
function offered() { offer.hidden = reading || !PHONE.matches; if (item) item.style.display = offer.hidden ? 'none' : ''; }
function turn() { // sideways shows the slides, upright goes back to reading
  if (reading && !PHONE.matches) { leave(); turned = true; } else if (!reading && turned && PHONE.matches) enter();
  offered();
}
addEventListener('keydown', e => { // the column scrolls as a page; the engine must not hear these keys
  if (!reading || body.classList.contains('lt-open') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goto(at + (e.key === 'ArrowRight' ? 1 : -1), true); }
  e.stopImmediatePropagation();
}, true);

function start() {
  if (eng && (eng.o || !window.__lesson)) return;
  if (eng) { eng = engine(); return; }
  eng = engine(); if (!eng) return;
  offer = btn('rv-offer', 'Read on phone', () => { store.set('1'); enter(); }); offer.hidden = true;
  ['click', 'touchstart', 'touchend', 'pointerdown'].forEach(t => offer.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  body.append(offer);
  if (window.__lessonTools) { item = window.__lessonTools.addAction('Read on phone', () => { store.set('1'); enter(); }); }
  PHONE.addEventListener('change', turn); turn();
  if (PHONE.matches && TOUCH && window.top === window && store.get() !== '0') enter();
}
/* any picture of a slide, large (pictures.js) */
function picture(img) {
  const fig = mk('div'), p = mk('div', 'rv-pic'), c = img.cloneNode(true); c.removeAttribute('style'); c.removeAttribute('class'); c.removeAttribute('loading'); p.append(c); fig.append(p);
  for (let n = img; n && n !== body; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; if (!/^(transparent|rgba\(.*, 0\))$/.test(b)) { p.style.backgroundColor = b; break; } }
  fig._o = { w: img.naturalWidth, h: img.naturalHeight }; zoom(fig); view.setAttribute('aria-label', img.alt || 'Picture');
}
window.__read = { picture, open: enter, close: leave, get on() { return reading; }, build: async i => { if (!built[i]) { built[i] = 1; let r; do r = await slide(i); while (r === undefined); fill(i, r); } return arts[i]; } };
document.addEventListener('lesson:ready', () => start());
start(); if (!eng) addEventListener('load', () => start());
})();

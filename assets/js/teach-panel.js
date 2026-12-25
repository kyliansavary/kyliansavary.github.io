/* Teach view, 'panel' family: the five avionics-style lessons (CFII A, B and C, High Altitude oxygen and pressurization).
   Used by teach.js; the look is in teach-panel.css.

   These slides mix text, sliders, buttons, read-outs and instruments, each with fixed sizes in code. When a slide opens in
   Teach, its blocks are sorted once into three places (the slide is built again when the view changes, so Study never sees this):
     .tcp-text   the explanations, large, one unit per bullet, card or table row
     .tcp-sim    the controls with their read-outs, one unit: they always stay together, beside the instrument
     .tcp-pic    the drawings and instruments. Each keeps the size its code was written for and is scaled as a whole.
   Rules of a page (teach-rules, by slide number), besides those in teach.js:
     as     {"selector": "pic|ctl|out|text|unit|skip"}: what a block is, when the sorting below guesses wrong
     raw    true: leave the slide's own arrangement, only enlarge the type
     below  selector of the read-outs that go under the picture instead of under the controls
     full   true: keep the whole frame of a drawing, also where it looks empty
     pw     width of the picture column in percent       top    true/false: the picture above the text or beside it
     wide   selector of the read-outs that take the full width under both columns     last, first  true: that card takes a full row
     flip   true: the controls over the full width, then the read-outs of wide with the picture beside them
     two    true: the sliders in two columns     row  true: the read-outs of below stand beside the picture
     cols   columns of cards     ph  least height of a picture above the text     simFirst  true: the simulator is the first part     tfs  title size     order  selectors, first units first */
(() => {
'use strict';
const PIC = '.fig,.chartbox,.paper,svg,canvas,img', CTL = '.ctl,.tabs,.hotlist,button,input,label,select', LEAF = '.card,.warnbox,.exm,.quote,table,figure.wx,.kv,p,h3,h4', BOX = 'div,section,ul,ol';
const make = c => { const d = document.createElement('div'); d.className = c; return d; };
const kids = x => [...x.children].filter(c => !/^(STYLE|SCRIPT)$/.test(c.tagName));
const px = v => parseFloat(v) || 0;

/* the engine measures its canvases while it builds a slide: let it do so in the slide's own layout */
(window.__S || []).forEach(s => { if (s.init) { const f = s.init; s.init = function () { const t = document.body.classList.contains('teach'); document.body.classList.remove('teach'); try { return f.apply(this, arguments); } finally { document.body.classList.toggle('teach', t); } }; } });

function kind(x, as) { // what a block is; 'mix' has to be opened
  const forced = as.find(([s]) => x.matches(s)); if (forced) return forced[1];
  if (x.matches(PIC)) return x.closest('svg') !== x && x.closest('svg') || x.matches('svg[width="0"]') ? 'skip' : 'pic';
  if (x.matches('figure') && x.querySelector('img') && !x.querySelector('[id]')) return 'pic';
  if (x.matches(CTL) || [...x.children].some(c => c.matches('input'))) return 'ctl';
  const inside = x.querySelector('[id]:not(svg [id])') || x.id;
  if (x.matches(LEAF)) return x.querySelector('button,input') ? 'ctl' : inside ? 'out' : 'text';
  if (x.id && !x.querySelector(PIC)) return x.querySelector('button,input') ? 'ctl' : 'out';
  if (!x.matches(BOX)) return x.textContent.trim() ? (inside ? 'out' : 'text') : 'skip';
  if (x.matches('ul,ol')) return inside ? 'out' : 'text';
  const c = kids(x); if (!c.length || [...x.childNodes].some(n => n.nodeType === 3 && n.data.trim())) return x.textContent.trim() || x.id ? (inside ? 'out' : 'text') : 'skip';
  if (c.every(y => y.matches('span,b,i,em,strong,small,sup,sub,br'))) return inside ? 'out' : 'text';
  const k = [...new Set(c.map(y => kind(y, as)))].filter(t => t !== 'skip');
  if (!k.length) return 'skip';
  if (k.length === 1) return k[0];
  if (k.includes('pic') && !k.includes('ctl') && !k.includes('mix') && !x.matches('.row,.lrn-body') && !x.querySelector('.card,li,p,.fig,table')) return 'pic'; // an instrument with its label
  if (k.every(t => t === 'ctl' || t === 'out')) return x.matches('.row') ? 'mix' : 'sim';
  return 'mix';
}
/* the place of a drawing inside its frame, in stage pixels, without the effects that move it in */
function rect(x) {
  if (x instanceof HTMLElement) return [x.offsetLeft, x.offsetTop, x.offsetWidth, x.offsetHeight];
  const c = getComputedStyle(x), abs = c.position === 'absolute'; return [abs ? px(c.left) : 0, abs ? px(c.top) : 0, px(c.width), px(c.height)];
}
function freeze(x, full) { // -> { x, w, h, l, t }: the size it was written for, cropped to what is drawn
  let [, , w, h] = rect(x), l = 0, t = 0; const c = kids(x);
  if (full) { /* as it is */ } else if (x.matches('.fig') && c.length) {
    const vis = c.filter(y => getComputedStyle(y).display !== 'none'), b = vis[0] && vis[0].viewBox && vis[0].viewBox.baseVal;
    if (vis.length === 1 && b && b.width) { const s = Math.min(w / b.width, h / b.height); w = b.width * s; h = b.height * s; }
    else { const r = vis.map(rect).filter(q => q[2] && q[3]); if (r.length) { l = Math.min(...r.map(q => q[0])); t = Math.min(...r.map(q => q[1])); w = Math.max(...r.map(q => q[0] + q[2])) - l; h = Math.max(...r.map(q => q[1] + q[3])) - t; } }
  } else if (x.matches('svg') && x.viewBox.baseVal && x.viewBox.baseVal.width) { const b = x.viewBox.baseVal, s = Math.min(w / b.width, h / b.height); w = b.width * s; h = b.height * s; }
  return { x, w, h, l, t, one: !(l || t) };
}
function prepare(el, r) {
  if (el.matches('.div') || r.skip || !el.querySelector('h2')) return;
  el.classList.add('tcp-on'); el.tcpMax = Math.min(46, r.max || 46);
  const h2 = el.querySelector('h2.t'); if (h2.parentElement !== el) el.insertBefore(h2, h2.parentElement);
  const n = h2.textContent.trim().length; h2.style.setProperty('--tcp-h', (r.tfs || (n > 52 ? 56 : n > 44 ? 62 : 70)) + 'px');
  if (r.raw) { el.classList.add('tcp-raw'); return; }
  const as = Object.entries(r.as || {}), text = [], pics = [], sim = [], outs = [];
  const body = document.body; body.classList.remove('teach'); el.classList.add('tcp-m'); // the slide's own layout, for measuring
  (function walk(p) {
    kids(p).forEach(x => {
      if (x === h2 || x.matches('.kick,.src,.pg,.tc-scope,.tc-hide')) return;
      const k = kind(x, as);
      if (k === 'skip') return;
      if ((r.below || r.wide || r.two) && k !== 'pic' && k !== 'text' && !x.id && x.matches('.col,div:not([class])') && kids(x).length > 1 && ![...x.children].some(c => c.matches('input,.read'))) { walk(x); return; }
      if (k === 'unit' && !as.some(([q]) => x.matches(q))) { walk(x); return; }
      if (k === 'pic' && !x.matches(PIC) && !x.matches('figure') && kids(x).length > 1 && kids(x).every(c => kind(c, as) === 'pic')) { walk(x); return; }
      if (k === 'mix') { if (x.matches('.fig')) pics.push(x); else walk(x); return; }
      if (k === 'pic') { if (x.matches('figure')) x = x.querySelector('img'); if (x.matches('.fig,.chartbox')) kids(x).forEach(c => { const t = kind(c, as); if (c.matches('.card,.grid3,.grid2,.ctl') && t !== 'pic') (t === 'text' ? text : t === 'ctl' ? sim : outs).push(c); }); pics.push(x); }
      else if (k === 'text' || k === 'unit') { if (k === 'text' && x.matches('div') && !x.matches(LEAF) && kids(x).some(c => c.matches(LEAF + ',ul,ol,div'))) walk(x); else { if (k === 'unit') x.classList.add('tcp-whole'); text.push(x); } }
      else (k === 'out' ? outs : sim).push(x);
    });
  })(el);
  const held = new Set([...text, ...sim, ...outs]);
  held.forEach(x => { if (pics.some(p => p.contains(x))) x.remove(); });
  const f = pics.map(x => freeze(x, r.full));
  el.classList.remove('tcp-m'); body.classList.add('teach');

  const main = make('tcp' + ['last', 'first', 'two', 'row', 'flip'].filter(k => r[k]).map(k => ' tcp-' + k + 1).join('')), col = make('tcp-text'), side = make('tcp-side'), pic = make('tcp-pic');
  el.append(main); main.append(col);
  const unit = x => x.classList.add('tcp-u');
  let g = null, led = null; // led: a heading outside a card, kept with the text after it
  text.forEach(x => {
    if (x.matches('h3,h4,.lbl,.tag,.el')) { led = make('tcp-led'); led.append(x); return; }
    if (led) { const w = led; led = null; g = null; if (x.matches('p,.quote')) { w.append(x); unit(w); col.append(w); return; } w.classList.add('tcp-head'); unit(w); col.append(w); }
    const card = x.matches('.card,.warnbox,.exm') && !x.querySelector('canvas');
    if (x.matches('ul,ol')) { kids(x).forEach(unit); g = null; col.append(x); }
    else if (!x.matches('.tcp-whole') && x.matches('table') || x.matches('.card') && !x.matches('.tcp-whole') && x.querySelector('ul,table')) {
      x.classList.add('tcp-box'); g = null; col.append(x);
      x.querySelectorAll('li,tr').forEach(y => { if (y.matches('li') || y.querySelector('td')) unit(y); }); [...x.children].forEach(y => { if (y.matches('p')) unit(y); });
    } else if (card || x.matches('.card')) { if (!g) { g = make('tcp-g'); col.append(g); } unit(x); g.append(x); }
    else { unit(x); g = null; col.append(x); }
  });
  if (led) { unit(led); col.append(led); }
  if (r.cols) { col.style.setProperty('--cols', r.cols); col.classList.add('tcp-cols'); if (r.cols > 2) col.classList.add('tcp-many'); }
  if (sim.length || outs.length) {
    const s = make('tcp-sim'); unit(s); if (r.simFirst) col.prepend(s); else col.append(s); s.append(...sim);
    if (outs.length) { const o = make('tcp-out'), low = make('tcp-out'), across = make('tcp-out tcp-wide'); outs.forEach(x => (r.below && x.matches(r.below) ? low : r.wide && x.matches(r.wide) ? across : o).append(x)); if (o.children.length) s.append(o); if (low.children.length) side.append(low); if (across.children.length) { main.append(across); main.classList.add('tcp-has-wide'); } }
  }
  el.querySelectorAll('.tcp-sim :is(.grid2,.grid3,.grid4,div[style*="grid-template-columns"])').forEach(x => { if (x.querySelector('input')) { if (!r.two) x.classList.add('tcp-stack'); } else if (f.length && !x.matches('.grid2')) kids(x).forEach(c => { if (x.querySelector('.read') && !c.querySelector('.read') && c.textContent.trim().length > 45) { c.classList.add('tcp-row'); x.classList.add('tcp-pairs'); }; }); }); // a sentence gets the whole width
  el.querySelectorAll('.tcp-sim .grid4').forEach(x => { if (x.querySelector('.read')) x.classList.add('tcp-pairs'); });
  if (r.order) [].concat(r.order).reverse().forEach(q => [...el.querySelectorAll(q)].reverse().forEach(x => (x.parentElement === col ? col : x.parentElement).prepend(x)));
  if (f.length) {
    side.prepend(pic); main.append(side);
    f.forEach(o => {
      const a = make('tcf'), b = make('tcf-in'); a.append(b); b.append(o.x); pic.append(a); a.f = o;
      b.style.cssText = `width:${o.w}px;height:${o.h}px`;
      o.x.style.setProperty('width', (o.one ? o.w : o.x.matches('.fig') ? o.w + o.l : o.w) + 'px', 'important'); o.x.style.setProperty('height', (o.one ? o.h : o.h + o.t) + 'px', 'important');
      if (!o.one) { o.x.style.left = -o.l + 'px'; o.x.style.top = -o.t + 'px'; }
    });
    f.forEach(o => { if (o.h < 60 && o.x.querySelector('img')) o.h = o.w * .5; }); // still loading
    const W = Math.max(...f.map(o => o.w)), H = f.reduce((s, o) => s + o.h, 0) + 20 * (f.length - 1), top = r.top != null ? r.top : W / H > 2.3;
    const above = top && !!col.children.length; main.classList.toggle('tcp-top', above);
    pic.classList.toggle('hud', above || !!main.querySelector('.tcp-wide')); // teach.js measures nothing inside .hud; above the text the picture gives way, and the scope note goes under everything
    main.classList.toggle('tcp-only', !col.children.length);
    if (main.querySelector('.tcp-wide')) main.append(main.querySelector('.tcp-wide'));
    main.style.setProperty('--pw', (r.pw || Math.round(Math.max(32, Math.min(56, W * 800 / H / 17.4)))) + '%');
    main.style.setProperty('--ph', Math.round(r.ph || Math.min(300, 1740 * H / W)) + 'px');
    f.forEach(o => o.x.querySelectorAll('img').forEach(im => { if (o.x.querySelector('.hot') || im.complete && o.h > 60 || im.style.height === '100%') return; // a photo that gives its frame its height
      const again = () => { const k = o.x, b = k.parentElement; k.style.removeProperty('height'); b.style.height = 'auto'; o.h = k.offsetHeight || o.h; b.style.height = o.h + 'px'; fitPics(el); };
      if (im.complete && im.naturalWidth) requestAnimationFrame(again); else im.addEventListener('load', again, { once: true }); }));
    const again = new ResizeObserver(() => fitPics(el)); again.observe(pic);
  } else { main.classList.add('tcp-plain'); if (side.children.length) { main.append(side); } }
  // a read-out that is written again by the lesson's code keeps its part, and stays on the slide when its text grows
  let t = 0; new MutationObserver(m => {
    m.forEach(({ target: p }) => { if (p.tcpOff) [...p.children].forEach((c, i) => { c.classList.add('tcp-u'); c.classList.toggle('tc-off', !!p.tcpOff[i]); }); });
    if (!t) t = requestAnimationFrame(() => { t = 0; el.tcpLive = true; calm(el); });
  }).observe(main, { childList: true, subtree: true, characterData: true });
}
const on = x => !x.closest('.tc-off,.tc-hide,.tc-void');
function fitPics(el) {
  el.querySelectorAll('.tcp-pic').forEach(p => {
    const f = [...p.children].filter(x => x.f && !x.matches('.tc-off,.tc-hide')), W = p.clientWidth, H = p.clientHeight, gap = 20 * (f.length - 1); if (!W || !f.length) return;
    const sum = q => f.reduce((a, x) => a + x.f[q], 0), most = q => Math.max(...f.map(x => x.f[q]));
    const under = Math.min((H - gap) / sum('h'), W / most('w')), beside = Math.min((W - gap) / sum('w'), H / most('h')); // several drawings: the way that shows them larger
    const four = f.length > 2 ? Math.min((W - 20) / 2 / most('w'), (H - 20 * (Math.ceil(f.length / 2) - 1)) / Math.ceil(f.length / 2) / most('h')) : 0;
    p.classList.toggle('tcp-across', beside > under && beside >= four); p.classList.toggle('tcp-four', four > Math.max(under, beside));
    const s = Math.max(.2, Math.min(1.7, Math.max(under, beside, four)));
    f.forEach(x => { x.style.width = x.f.w * s + 'px'; x.style.height = x.f.h * s + 'px'; x.firstChild.style.transform = `scale(${s.toFixed(4)})`; });
  });
}
/* the simulator on a part of its own takes the size that suits it, so it does not make the explanations smaller;
   it is measured again when one of its messages changes */
function calm(el) {
  const s = el.querySelector('.tcp-sim'), m = el.querySelector('.tcp'); if (!s) return;
  m.style.removeProperty('--tc-fs'); s.style.removeProperty('--tc-fs'); s.classList.remove('tcp-tight'); if (!document.body.classList.contains('teach') || !on(s)) return;
  const ps = [...m.querySelectorAll('.tcp-pic')]; ps.forEach(p => { p.style.overflow = 'hidden'; }); // a drawing not yet fitted again must not count
  const alone = [...m.querySelectorAll('.tcp-u')].filter(x => on(x) && !s.contains(x)).length === 0, parts = [...m.children].filter(x => x.offsetParent),
    high = () => parts.some(x => { const c = [...x.children].filter(y => y.offsetHeight), top = x.offsetParent === m ? 0 : m.offsetTop; // from the layout boxes: the pieces may still be sliding in
      return x.offsetTop + x.offsetHeight > top + m.clientHeight + 2 || c.length && c[c.length - 1].offsetTop + c[c.length - 1].offsetHeight - c[0].offsetTop > x.clientHeight + 2; }),
    wide = () => s.scrollWidth > s.clientWidth + 2;
  const fs = alone ? el.tcpMax : px(el.style.getPropertyValue('--tc-fs')) || 40;
  const t = alone ? m : s; m.style.removeProperty('--tc-fs'); if (alone) t.style.setProperty('--tc-fs', fs + 'px'); else if (!el.tcpLive) { ps.forEach(p => { p.style.overflow = ''; }); return; }
  const step = (v, min, bad) => { for (; bad() && v > min; v -= 2) { if (v <= 36) s.classList.add('tcp-tight'); t.style.setProperty('--tc-fs', v - 2 + 'px'); } return v; };
  const v = step(fs, 24, high); if (v > 32 && wide()) { step(v, 32, wide); if (wide()) t.style.setProperty('--tc-fs', v + 'px'); }
  ps.forEach(p => { p.style.overflow = ''; });
}
function layout(el) {
  const m = el.querySelector('.tcp'); if (!m) return;
  el.querySelectorAll('.tcp-box').forEach(b => { const u = [...b.querySelectorAll('.tcp-u')]; if (u.length && u.every(x => x.matches('.tc-off,.tc-hide'))) b.classList.add('tc-void'); });
  const s = m.querySelector('.tcp-sim'), o = m.querySelectorAll('.tcp-side>.tcp-out,.tcp>.tcp-out'); if (s) o.forEach(x => x.classList.toggle('tcp-gone', s.matches('.tc-off')));
  m.querySelectorAll('.tcp-g').forEach(g => { const n = [...g.children].filter(on).length; g.dataset.n = n; });
  m.querySelectorAll('[id]').forEach(b => { const c = [...b.children]; if (c.some(x => x.matches('.tcp-u'))) b.tcpOff = c.map(x => x.matches('.tc-off')); });
  m.classList.toggle('tcp-nopic', !!m.querySelector('.tcp-pic') && [...m.querySelectorAll('.tcp-pic')].every(p => p.matches('.tc-nopic')));
  el.tcpLive = false; calm(el); fitPics(el); // on a shared part only a changed message may shrink it
  cancelAnimationFrame(el.tcpT); el.tcpT = requestAnimationFrame(() => { calm(el); fitPics(el); }); // and once more when teach.js has finished with this part
}
window.__teachFamily = { size: 'var', units: '.tcp-u', heads: '.tcp-head', pics: '.tcp-pic:not(.hud)', prepare, layout, skip: el => !el.matches('.tcp-on') };
})();

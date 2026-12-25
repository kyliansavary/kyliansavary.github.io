/* Lesson tools: the parts every lesson shares, whatever its slide engine.
   Loaded after the engine. Uses window.__lesson {total, cur(), go(i), title(i)} and the events
   lesson:ready, lesson:slide {detail:{i}} and lesson:end. Without window.__lesson it does nothing.
   Gives: help card (?), end of lesson panel, black screen (B or .), saved place, turn hint, report a mistake.

   window.__lessonTools
     open('help' | 'end' | 'black')    close()
     addHandout(fn)                    the one-page handout: on the first slide, in the help card and at the end of the lesson
     addAction(label, fn)              a button in the help card; the card closes, then fn() runs
     addToggle(label, fn, on=false)    an on/off switch in the help card; fn(on) runs when it changes.
                                       Returns the button; button.set(on) updates it without calling fn. */
(() => {
'use strict';

/* Where "Report a mistake" goes. While type is '' the item is hidden everywhere.
   'email'   to: an address. It would be public: anyone can read this file.
   'form'    to: a form address. lesson, slide, title and link are added to it; or place them yourself with
             {lesson} {slide} {title} {link}, which is what a Google Form pre-filled link needs.
   'github'  to: '' (opens a new issue on REPO; the reader needs a GitHub account). */
const REPORT = { type: 'form', to: 'https://docs.google.com/forms/d/e/1FAIpQLSePBGg2Kvpdl799CyhDaZ-gbdoefvW8XCUZ7pxoOokKwdNjwg/viewform?usp=pp_url&entry.280932519={lesson}&entry.1938937369={slide}%20-%20{title}' };
const REPO = 'kyliansavary/kyliansavary.github.io';

const SRC = document.currentScript.src, ROOT = new URL('../../', SRC).href;
const LEVELS = { PA: ['Private', 'private'], IR: ['Instrument', 'instrument'], CA: ['Commercial', 'commercial'], AI: ['CFI', 'cfi'], CFII: ['CFII', 'cfii'] };
const ID = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).slice(-2).join('/');
const POS = 'slp:pos:' + ID, TURN = 'slp:turn-hint';
const body = document.body, extras = [];
let L, help, end, black, float, offer, handout, handPill;

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private window or full: nothing is saved */ } }
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const row = id => (window.LESSON_MAP || {})[id];
const name = () => row(ID) ? row(ID)[0] : document.title;
const slideLink = () => location.href.split('#')[0] + '#' + (L.cur() + 1);
const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const button = (label, fn, cls = 'lt-btn') => { const b = make(`<button type="button" class="${cls}"></button>`); b.textContent = label; b.onclick = fn; return b; };

/* ---------- dialogs ---------- */
function dialog(cls, label) {
  const d = make(`<dialog class="lt-dialog ${cls}" aria-modal="true" aria-label="${label}"></dialog>`);
  // nothing done inside a panel may reach the slide engine
  d.addEventListener('keydown', e => { if (d.open) e.stopPropagation(); }); // just closed: focus can still be here for a frame, and the key belongs to the lesson
  ['click', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'wheel'].forEach(t => d.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  d.addEventListener('cancel', e => { e.preventDefault(); close(); }); // Esc, and Back on Android
  d.addEventListener('close', shut);
  body.append(d);
  return d;
}
function show(d) {
  close(); body.classList.add('lt-open'); d.showModal(); d.scrollTop = 0;
  (d.querySelector('h2') || d).focus({ preventScroll: true });
}
function close() { document.querySelectorAll('dialog.lt-dialog[open]').forEach(d => { d.close(); if (d.contains(document.activeElement)) document.activeElement.blur(); }); shut(); }
// another script's panel (reading view, handout) may still be open underneath
function shut() { if (!document.querySelector('dialog[open]')) body.classList.remove('lt-open'); }
const closer = d => { d.onclick = e => { if (e.target === d) close(); }; return button('Close', close, 'lt-btn lt-x'); };

/* ---------- report a mistake ---------- */
function reportURL() {
  const slide = L.cur() + 1, title = L.title(L.cur()) || '', q = { lesson: name(), slide, title, link: slideLink() };
  const subject = `Mistake: ${q.lesson}, slide ${slide}`;
  const text = `Lesson: ${q.lesson}\nSlide: ${slide}, ${title}\nLink: ${q.link}\n\nWhat is wrong:\n\nCorrect source, if you have it:\n`;
  if (REPORT.type === 'email') return `mailto:${REPORT.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  if (REPORT.type === 'github') return `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  if (REPORT.type === 'form') {
    if (REPORT.to.includes('{')) return REPORT.to.replace(/\{(lesson|slide|title|link)\}/g, (m, k) => encodeURIComponent(q[k]));
    const u = new URL(REPORT.to); for (const k in q) u.searchParams.set(k, q[k]); return u.href;
  }
  return '';
}
const reportItem = () => {
  const u = reportURL(); if (!u) return '';
  const a = make('<a class="lt-btn" rel="noopener">Report a mistake</a>');
  a.href = u; if (REPORT.type !== 'email') a.target = '_blank';
  return a;
};

/* ---------- help card ---------- */
async function copyLink() {
  const url = slideLink(), out = help.querySelector('.lt-said'), n = L.cur() + 1;
  try { await navigator.clipboard.writeText(url); out.textContent = `Link to slide ${n} copied.`; }
  catch (err) { // no clipboard access: show the link, selected, ready to copy by hand
    out.innerHTML = `<label>Link to slide ${n}<input readonly value="${esc(url)}"></label>`; out.querySelector('input').select();
  }
}
function openHelp() {
  help = help || dialog('lt-help', 'Help for this lesson');
  const has = s => !!document.querySelector(s);
  const keys = [['→ ↓ Space', 'Next'], ['← ↑ Backspace', 'Previous'], ['Home End', 'First or last slide'], ['N', 'Speaker notes'], ['O', 'All slides'],
    ['F', 'Full screen'], (L.replay || has('#br,#bReplay')) && ['R', 'Replay the animation'], (L.sound || has('#sndpill')) && ['M', 'Sound on or off'],
    ['B .', 'Black screen; any key returns'], ['Esc', 'Close a panel'], ['?', 'This card']].filter(Boolean);
  help.innerHTML = `<h2 tabindex="-1">Help</h2>
    <div class="lt-cols"><div><h3>Keys</h3><dl>${keys.map(([k, v]) => `<div><dt>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join(' ')}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <p>Presenter remotes work too. On a phone or tablet, swipe left for the next slide and right to go back.</p></div>
    <div><h3>This lesson</h3><div class="lt-acts"></div><p class="lt-said" role="status"></p></div></div>`;
  help.querySelector('.lt-acts').append(button('Copy link to this slide', copyLink), ...extras, button('Black screen', openBlack), button('End of lesson', openEnd), reportItem());
  help.prepend(closer(help));
  show(help);
}

/* ---------- end of lesson ---------- */
function openEnd() {
  end = end || dialog('lt-end', 'End of lesson');
  const r = row(ID), back = document.getElementById('lib-back');
  const link = (id, cls) => row(id) ? `<a class="${cls}" href="${ROOT}${id}/">` : '';
  const std = c => { const [p, a, t] = c.split('.'), v = LEVELS[p]; return `<a href="${ROOT}standards/${v[1]}/#task-${a}-${t}">${v[0]} ${a}.${t}</a>`; };
  end.innerHTML = `<h2 tabindex="-1">End of lesson</h2><p class="lt-name">${esc(name())}</p>` + (r ? `
    ${link(r[2], 'lt-next')}<small>Next lesson</small><b>${esc(row(r[2])[0])}</b></a>
    <h3>Related lessons</h3><ul class="lt-rel">${r[3].map(id => `<li>${link(id, 'lt-btn')}${esc(row(id)[0])}</a></li>`).join('')}</ul>
    <h3>FAA standards for this lesson</h3><p class="lt-std">${r[1].split(' ').map(std).join('')}</p>` : '') + '<div class="lt-foot"></div>';
  const all = make('<a class="lt-btn">All lessons</a>'); all.href = back ? back.href : ROOT;
  end.querySelector('.lt-foot').append(button('Start again', () => { close(); save(0); L.go(0); }), ...(handout ? [button('Print one-page handout', () => { close(); handout(); })] : []), all, reportItem());
  end.prepend(closer(end));
  show(end);
}

/* ---------- black screen ---------- */
function openBlack() {
  black = black || Object.assign(dialog('lt-black', 'Black screen. Press any key or tap to return.'), { tabIndex: -1, onclick: close });
  show(black);
}

/* ---------- keys: heard before the engine ---------- */
addEventListener('keydown', e => {
  if (!L) return;
  const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (black && black.open) { eat(); if (!e.repeat && !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) close(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (end && end.open && ['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { eat(); close(); return; }
  if (e.target.closest && e.target.closest('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable]')) return;
  if (e.key === '?') { eat(); help && help.open ? close() : openHelp(); }
  else if ((e.key === 'b' || e.key === 'B' || e.key === '.') && !body.classList.contains('lt-open')) { eat(); openBlack(); }
}, true);
addEventListener('keyup', e => { if (black && black.open && e.key.toLowerCase() === 'm') close(); }); // the ground lessons' sound script stops M on its way down

/* ---------- saved place ---------- */
const read = () => { try { return JSON.parse(store.get(POS)) || null; } catch (e) { return null; } };
function save(i) {
  const old = read(), v = { i, n: L.total, t: Date.now() };
  if (i === L.total - 1 || (old && old.done)) v.done = true;
  store.set(POS, JSON.stringify(v));
}
function onSlide(i) {
  dismissOffer(); if (handPill) handPill.hidden = i !== 0;
  const old = read();
  if (i > 1 || !old || old.i <= 1) save(i); // a look at the first two slides does not lose a later place
}
function dismissOffer() { if (offer) { offer.remove(); offer = null; } }
function offerPlace() {
  const p = read();
  if (L.cur() !== 0 || !p || !(p.i > 1) || p.i >= L.total - 1) return;
  offer = make('<div class="lt-pill lt-continue"></div>');
  offer.append(button(`Continue at slide ${p.i + 1}`, () => { dismissOffer(); L.go(p.i); }, 'lt-go'), dismissButton(dismissOffer));
  float.append(offer);
  const gone = e => { if (offer && (offer.contains(e.target) || ['Tab', 'Shift', 'b', 'B', '.', '?'].includes(e.key))) return; dismissOffer(); removeEventListener('keydown', gone, true); removeEventListener('pointerdown', gone, true); };
  addEventListener('keydown', gone, true); addEventListener('pointerdown', gone, true);
}
const dismissButton = fn => { const b = button('×', fn, 'lt-dismiss'); b.setAttribute('aria-label', 'Dismiss'); return b; };

/* ---------- start ---------- */
function start() {
  if (L || !window.__lesson) return;
  L = window.__lesson;
  float = make('<div class="lt-float"></div>'); body.append(float);
  ['click', 'touchstart', 'touchend', 'pointerdown'].forEach(t => float.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  const back = document.getElementById('lib-back');
  if (back && L.engine !== 'flight') { // the ground lessons print sources bottom left: sit beside "All lessons" instead
    float.classList.add('lt-top'); float.style.setProperty('--lt-left', Math.ceil(back.getBoundingClientRect().right + 10) + 'px');
  }
  if (store.get(TURN) !== '1') { // css shows it only on an upright phone, and never in the reading view
    const t = make('<div class="lt-pill lt-turn"><span>Turn your phone sideways for a bigger slide</span></div>');
    t.append(dismissButton(() => { t.remove(); store.set(TURN, '1'); })); float.append(t);
  }
  const nav = document.getElementById('nav');
  if (nav) {
    const b = button('?', openHelp, 'nv lt-q'); b.title = 'Help and keys (?)'; b.setAttribute('aria-label', 'Help and keys'); nav.prepend(b);
  }
  document.addEventListener('lesson:slide', e => onSlide(e.detail.i));
  document.addEventListener('lesson:end', () => { save(L.total - 1); if (!body.classList.contains('lt-open')) openEnd(); });
  offerPlace();
}

window.__lessonTools = {
  open(what) { if (L) ({ help: openHelp, end: openEnd, black: openBlack }[what] || openHelp)(); },
  close,
  addAction(label, fn) { const b = button(label, () => { close(); fn(); }); extras.push(b); return b; },
  addHandout(fn) {
    handout = fn; this.addAction('Print one-page handout', fn);
    handPill = make('<div class="lt-pill lt-hand"></div>'); handPill.append(button('One-page handout', () => fn(), 'lt-go')); handPill.hidden = L.cur() !== 0;
    float.append(handPill);
  },
  addToggle(label, fn, on = false) {
    const b = button(label, () => { b.set(!on); fn(on); }, 'lt-btn lt-switch');
    b.setAttribute('role', 'switch');
    b.set = v => { on = !!v; b.setAttribute('aria-checked', on); };
    b.set(on); extras.push(b); return b;
  }
};

const map = document.createElement('script'); map.src = new URL('lesson-map.js', SRC).href + new URL(SRC).search; document.head.append(map);
document.addEventListener('lesson:ready', start);
start();
})();

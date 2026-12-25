/* Ground kit: what every ground-lesson engine shares. Load it before the engine (it adds ground-kit.css itself).
   Every ground lesson uses it. In Weather and Human Factors it changes the buttons only (owner's decision).

   GroundKit.deck({engine, total, cur, go, title, notes, el, replay [, step, busy, esc, notesId, noSwipe]}) wires keys,
   buttons, swipes and #20 / #s20 links, and publishes window.__lesson. It returns {start, moved, next, prev, overview}:
     start()   opens the slide in the address, then fires lesson:ready
     moved()   the engine calls it after every slide change; fires lesson:slide
   step(d) is for slides that build up in steps: it returns true when it dealt with the press itself.
   busy() is true while a transition runs: a held-down key then waits, a fresh press does not. */
(() => {
'use strict';
const SRC = document.currentScript.src, $ = id => document.getElementById(id), body = document.body;
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = SRC.replace(/js\/ground-kit\.js/, 'css/ground-kit.css'); document.head.append(css);
const fire = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail }));
const open = () => body.classList.contains('lt-open');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const typing = 'input:not([type=checkbox]):not([type=button]),select,textarea,[contenteditable]';
const pressable = 'button,a,input,summary,[role=button],[role=tab]';

/* ---------- sound: off until the reader turns it on, then remembered for every lesson ----------
   The lesson's own sound script starts on the first key or tap. It cannot start while the browser's
   audio is hidden from it, so audio stays hidden until sound is wanted. */
const pill = $('sndpill'), nav = $('nav');
let sound = null;
if (pill && nav) {
  const KEY = 'slp:sound', audio = window.AudioContext || window.webkitAudioContext;
  let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked: stays off */ }
  const hide = h => { window.AudioContext = window.webkitAudioContext = h ? undefined : audio; };
  hide(!on); pill.hidden = true;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'nv'; b.id = 'bs'; b.title = 'Sound on or off (M)';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="on" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/><path class="off" d="M17 9.5l5 5M22 9.5l-5 5"/></svg><span>Sound <i aria-hidden="true"></i></span>';
  const show = () => { b.setAttribute('aria-pressed', on); b.querySelector('i').textContent = on ? 'on' : 'off'; };
  const set = v => { on = v; hide(!on); try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* not remembered */ } show(); };
  b.onclick = () => { set(!on); pill.click(); };
  // M also reaches the lesson's sound script, which does the switching; this only keeps the button in step
  addEventListener('keydown', e => {
    if (e.key !== 'm' && e.key !== 'M') return;
    if (open() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) e.stopImmediatePropagation();
    else if (!e.target.matches || !e.target.matches('input,textarea')) set(!on);
  }, true);
  show(); nav.prepend(b); sound = () => on;
}

/* ---------- small helpers for the engines ---------- */
const paras = text => String(text || '').split(/\n+/).filter(x => x.trim()).map(p => `<p>${esc(p)}</p>`).join('');
const plain = html => { const t = document.createElement('template'); t.innerHTML = String(html || '').replace(/<br\s*\/?>/gi, ' '); return t.content.textContent.replace(/\s+/g, ' ').trim(); };
/* stops a slide transition part way and leaves its slides at rest; animations inside the slide carry on */
const settle = els => els.forEach(el => el && el.getAnimations && el.getAnimations().forEach(a => {
  if (!(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition)) a.cancel();
}));

function deck(o) {
  const ov = $('ov'), notes = $(o.notesId || 'notes'), last = () => o.total() - 1;
  const next = () => { if (o.step && o.step(1)) return; if (o.cur() < last()) o.go(o.cur() + 1); else fire('lesson:end'); };
  const prev = () => { if (o.step && o.step(-1)) return; if (o.cur() > 0) o.go(o.cur() - 1); };
  let shutOv = $('ovClose');
  if (!shutOv) {
    shutOv = document.createElement('button'); shutOv.type = 'button'; shutOv.className = 'nv'; shutOv.id = 'ovClose';
    shutOv.setAttribute('aria-label', 'Close'); shutOv.textContent = '×'; shutOv.onclick = () => overview(false);
  }
  if (ov.querySelector('h2')) ov.querySelector('h2').after(shutOv); else ov.prepend(shutOv);
  let live = false, back = null;
  function overview(on) {
    if (on === ov.classList.contains('on')) return;
    if (on) back = document.activeElement;
    const inside = ov.contains(document.activeElement);
    ov.classList.toggle('on', on);
    if (on) { const b = ov.querySelector('button.cur'); if (b) b.focus(); }
    else if (inside && back && back !== body) back.focus();
  }
  const full = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* not supported */ } };
  const hint = () => { const t = $('toast') || $('help'); if (t) t.style.opacity = 0; }; // the opening key hint
  const act = { next, prev, notes: () => { hint(); notes.classList.toggle('on'); }, overview: () => overview(!ov.classList.contains('on')), full, replay: o.replay };

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || open()) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, t = e.target.matches ? e.target : body;
    if (t.closest(typing)) { if (k === 'Escape') t.blur(); return; }
    if ((k === ' ' || k === 'Enter') && t.closest(pressable)) return;
    if (k === 'Escape') { if (o.esc && o.esc()) return; overview(false); notes.classList.remove('on'); return; }
    if (k === 'o' || k === 'g') { act.overview(); return; }
    if (ov.classList.contains('on')) return; // the slide list scrolls and tabs as a normal page
    const forward = ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k);
    if (forward || ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) {
      e.preventDefault();
      if (!(e.repeat && o.busy && o.busy())) (forward ? next : prev)();
    }
    else if (k === 'Home') o.go(0); else if (k === 'End') o.go(last());
    else if (k === 'n') act.notes(); else if (k === 'f') full(); else if (k === 'r') o.replay();
  });

  Object.entries({ prev: 'prev', bPrev: 'prev', next: 'next', bNext: 'next', bn: 'notes', bNotes: 'notes', bo: 'overview', bOv: 'overview', bf: 'full', bReplay: 'replay' })
    .forEach(([id, what]) => { const b = $(id); if (b) b.addEventListener('click', () => act[what]()); });
  // after a mouse click Space should turn the slide again, not press the same button
  if (nav) nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail) b.blur(); }, true);

  /* swipe: one finger, page not zoomed, mostly sideways */
  const vp = $('vp'), zoomed = () => !!window.visualViewport && visualViewport.scale > 1.05;
  const noSwipe = o.noSwipe || 'input,select,textarea,.drag,[data-yoke]';
  let from = null;
  vp.addEventListener('touchstart', e => { from = e.touches.length > 1 || zoomed() || open() || e.target.closest(noSwipe) ? null : e.touches[0]; }, { passive: true });
  vp.addEventListener('touchcancel', () => { from = null; });
  vp.addEventListener('touchend', e => {
    const a = from; from = null; if (!a || zoomed()) return;
    const x = e.changedTouches[0].clientX - a.clientX, y = e.changedTouches[0].clientY - a.clientY;
    if (Math.abs(x) > 60 && Math.abs(x) > 1.5 * Math.abs(y)) (x < 0 ? next : prev)();
  });

  const linked = () => { const m = /^#s?(\d+)$/.exec(location.hash); return m && +m[1] >= 1 && +m[1] <= o.total() ? +m[1] - 1 : -1; };
  addEventListener('hashchange', () => { const i = linked(); if (i >= 0 && i !== o.cur()) o.go(i); });
  const moved = () => { if (live) { hint(); fire('lesson:slide', { i: o.cur() }); } };

  function start() {
    o.go(Math.max(0, linked()));
    const toast = $('toast') || $('help');
    if (toast) {
      toast.textContent = matchMedia('(pointer:coarse)').matches ? 'Swipe left or right to change slides · ? for help'
        : `→ next · ← back · N notes · O all slides · R replay · F full screen${sound ? ' · M sound' : ''} · ? help`;
      setTimeout(hint, 5200);
    }
    window.__lesson = { engine: o.engine, total: o.total(), cur: o.cur, go: o.go, next, prev, title: i => plain(o.title(i)), notes: i => o.notes(i) || '', el: i => o.el(i) || null, replay: o.replay, sound };
    live = true; fire('lesson:ready'); fire('lesson:slide', { i: o.cur() });
  }
  /* the source line on a slide ends where the button strip begins (--nav-room, used in ground-kit.css) */
  const stage = $('stage'), room = () => {
    const s = stage.getBoundingClientRect(), n = nav.getBoundingClientRect(), hit = n.top < s.bottom && n.left < s.right;
    stage.classList.toggle('nav-over', hit);
    if (hit) stage.style.setProperty('--nav-room', Math.ceil((s.right - n.left) / s.width * 1920) + 20 + 'px');
  };
  addEventListener('resize', room); new ResizeObserver(room).observe(nav);
  return { start, moved, next, prev, overview };
}

window.GroundKit = { deck, paras, settle };
})();

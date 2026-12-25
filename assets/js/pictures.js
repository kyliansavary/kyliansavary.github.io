/* Pictures on the slides, in every lesson.
   1. A tap or click on a photo or chart opens it large (the viewer of the reading view, read.js) and never turns the slide.
      Pictures that already open by themselves (Weather, Human Factors, Airspace, Visual Scanning) keep their own way.
   2. Shortly after the lesson opens, the pictures and fonts of the slides still to come are fetched and held, so a lesson that
      is open keeps working when the wifi drops. <lesson>/img/files.json lists them; node tools/include.js writes it. */
(() => {
'use strict';
const SMALLEST = 90; // on the screen, in px: anything smaller is an icon
const own = 'a,button,input,select,label,[role=button],[data-src],dialog,#slp-read';
const pic = t => t && t.nodeName === 'IMG' && !t.closest(own) && t.closest('#stage,#vp') && t.naturalWidth && window.__read && window.__read.picture
  && Math.min(t.getBoundingClientRect().width, t.getBoundingClientRect().height) >= SMALLEST;
const busy = () => document.body.classList.contains('lt-open') || (window.visualViewport && visualViewport.scale > 1.05);

window.__isPicture = t => !!pic(t); // teach.js asks, because it hears the click first

/* heard before the slide engine, which would turn the slide */
addEventListener('click', e => {
  if (e.button || busy() || !pic(e.target)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  window.__read.picture(e.target);
}, true);
addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && pic(e.target)) e.target.style.cursor = 'zoom-in'; }, { passive: true });

/* ---------- held for when the wifi drops ---------- */
const held = []; // the page must keep hold of them: a picture nobody holds is asked for again, and offline that fails
const wait = ms => new Promise(r => setTimeout(r, ms));
async function fetchAll() {
  if (navigator.connection && navigator.connection.saveData) return;
  await wait(2500);
  document.fonts.forEach(f => { if (f.status === 'unloaded') f.load().catch(() => {}); });
  if (!document.querySelector('script[src*="js/pictures.js"][data-more]')) return; // every picture is in the page already
  let names; try { names = await (await fetch('img/files.json')).json(); } catch (e) { return; }
  const one = async () => {
    for (let n; (n = names.shift());) {
      const m = new Image(); m.src = 'img/' + n;
      await new Promise(r => { m.onload = () => { held.push(m); r(); }; m.onerror = r; });
    }
  };
  await Promise.all([one(), one(), one()]);
  document.documentElement.dataset.pictures = 'held';
}
if (document.readyState === 'complete') fetchAll(); else addEventListener('load', fetchAll);
})();

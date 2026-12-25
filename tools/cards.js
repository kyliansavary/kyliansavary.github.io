#!/usr/bin/env node
/* Draws the picture people see when a lesson link is shared (assets/share/<slug>.jpg, 1200 x 630).
   Each card has the lesson name, the airplane and the lesson's own drawing, taken from its slides.

   node tools/cards.js                      every lesson, and the cards of the other pages
   node tools/cards.js --only=steep-turns   only pages whose address contains this word
   node tools/cards.js --part=1/3           one third of them (run the three parts at the same time)

   Then run  node tools/seo.js  so the pages point at the new pictures. Needs Playwright with Chromium. */
'use strict';
const fs = require('fs'), path = require('path');
const { ROOT, serve, browser, lessons, PAGES } = require('./site.js');
const opt = n => { const a = process.argv.find(x => x.startsWith('--' + n + '=')); return a && a.split('=')[1]; };

/* Ground lessons: which slide to picture and which part of it, [slide, left, top, width, height] on the 1920 x 1080 stage */
const CROP = {
  'cfi-i-a-human-behavior': [1, 1080, 700, 790, 280], 'cfi-i-b-learning-process': [1, 1010, 200, 850, 700],
  'cfi-i-c-course-development': [1, 1110, 130, 810, 800], 'cfi-i-d-assessment': [1, 1060, 160, 800, 780],
  'cfi-i-e-professional-environment': [1, 1240, 50, 660, 790], 'cfi-i-f-risk-management': [1, 1000, 170, 920, 750],
  'human-factors': [25, 820, 230, 1030, 520], 'visual-scanning': [4, 1024, 346, 724, 578],
  'runway-incursion': [11, 860, 160, 950, 780], 'national-airspace-system': [8, 0, 320, 1150, 600],
  'principles-of-flight': [1, 930, 420, 740, 520], 'flight-controls-systems': [1, 960, 170, 670, 650],
  'performance-limitations': [1, 1060, 220, 720, 620], 'cross-country-flight-planning': [1, 940, 260, 720, 680],
  'cfi-ii-j-14cfr-publications': [1, 1000, 220, 840, 620], 'cfi-ii-k-endorsements': [1, 960, 200, 860, 700],
  'night-operations': [1, 960, 400, 640, 480], 'high-altitude-oxygen': [1, 1180, 440, 700, 520],
  'high-altitude-pressurization': [1, 1040, 110, 840, 850], 'cfi-iii-a-pilot-qualifications': [1, 910, 280, 720, 650],
  'weather': [32, 1080, 170, 740, 700], 'cfii-a-flight-instruments': [1, 1100, 20, 800, 900],
  'cfii-b-ifr-cross-country': [1, 1060, 340, 640, 640], 'cfii-c-regulations-publications': [1, 1290, 60, 540, 500]
};
/* Drawings that mean little without their words; in the others the small labels are left out */
const WORDS = /systems-equipment|preflight-assess|maneuver-lesson|taxiing|ifr-logbook|loss-of-comm|before-takeoff|checking-inst|communications-light|timed-turns|airworthiness|power-o[nf]+-stalls|unusual-att|oei-airspeeds|flight-deck-check/;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function drawing(p, url, x) {
  const crop = CROP[x.s];
  await p.goto('about:blank');
  await p.goto(url + x.path + '/' + (crop && crop[0] > 1 ? '#s' + crop[0] : ''), { waitUntil: 'load' });
  await p.waitForTimeout(4600); // the slide's own animation
  if (crop) return { kind: 'crop', png: await p.screenshot({ clip: { x: crop[1], y: crop[2], width: crop[3], height: crop[4] } }) };
  const found = await p.evaluate(words => {
    const v = [...document.querySelectorAll('section svg.dw')].find(e => { const r = e.getBoundingClientRect(); return r.width > 300 && r.left >= 0 && r.left < 1920 && getComputedStyle(e).visibility !== 'hidden'; });
    if (!v) return false;
    const s = document.createElement('style');
    s.textContent = '*{background:transparent!important}*{visibility:hidden!important}.CARD,.CARD *,symbol,symbol *{visibility:visible!important}.CARD .path{stroke-width:9px!important}' + (words ? '' : '.CARD text{display:none!important}');
    document.head.append(s); v.classList.add('CARD');
    const parts = e => e.querySelectorAll('use').forEach(u => { const t = document.querySelector(u.getAttribute('href')); if (t && !t.classList.contains('CARD')) { t.classList.add('CARD'); parts(t); } }); // the airplanes are kept in another drawing
    parts(v);
    return true;
  }, WORDS.test(x.s));
  if (!found) throw new Error('no drawing on slide 1 of ' + x.path + ': give it a row in CROP');
  return { kind: 'cut', png: await p.screenshot({ omitBackground: true }) };
}

const html = (x, art, url) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${url}fonts/fonts.css"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(900px 620px at 82% 45%,#17345c,transparent 72%),#0a1424;color:#f3f7fc;font-family:Barlow,sans-serif}
.g{position:absolute;inset:0;background:linear-gradient(#ffffff09 1px,transparent 1px) 0 0/60px 60px,linear-gradient(90deg,#ffffff09 1px,transparent 1px) 0 0/60px 60px}
.bar{position:absolute;left:0;top:0;bottom:0;width:14px;background:${x.color}}
.tx{position:absolute;left:62px;top:52px;width:${art ? 560 : 1000}px;height:440px;display:flex;flex-direction:column;justify-content:center}
.tag{font:700 27px/1 "Barlow Condensed",sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${x.color};margin-bottom:20px}
.nb{white-space:nowrap}h1{font:700 100px/.97 "Barlow Condensed",sans-serif;text-wrap:balance}
.sub{margin-top:22px;font:600 31px/1.25 Barlow,sans-serif;color:#b9c9dc}
.ft{position:absolute;left:62px;bottom:46px;display:flex;align-items:center;gap:16px;font:700 34px/1 "Barlow Condensed",sans-serif;letter-spacing:.01em}.ft svg{width:50px;height:50px}
.art{position:absolute;right:44px;top:52px;width:514px;height:526px;display:grid;place-items:center}
.art img{max-width:514px;max-height:526px;display:block}.crop img{width:514px;height:auto;max-height:526px;object-fit:cover;border-radius:20px;box-shadow:0 0 0 2px #ffffff30,0 18px 60px #0008}
</style><div class="g"></div><div class="bar"></div><div class="tx"><div class="tag">${esc(x.tag)}</div><h1>${esc(x.name).replace(/\S+-\S+/g, '<span class="nb">$&</span>')}</h1>${x.sub ? `<div class="sub">${esc(x.sub)}</div>` : ''}</div>
<div class="ft"><svg viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1d58b8"/><path d="M16 4l2 9 11 6v3l-11-3-.6 5L21 27v2l-5-1.5-5 1.500v-2l3.600-3L14 19 3 22v-3l11-6z" fill="#fff"/></svg>Savary Lesson Plans</div>
${art ? `<div class="art ${art.kind}"><img id="im"></div>` : ''}`;

(async () => {
  const [part, of] = (opt('part') || '1/1').split('/').map(Number), only = opt('only');
  const list = [...lessons(), ...PAGES.filter(p => p.card)].filter(x => !only || x.path.includes(only) || (x.card || '').includes(only)).filter((_, i) => i % of === part - 1);
  const srv = await serve(), b = await browser(), out = path.join(ROOT, 'assets/share'); fs.mkdirSync(out, { recursive: true });
  let bad = 0;
  await Promise.all([0, 1].map(async w => {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), c = await b.newPage({ viewport: { width: 1200, height: 630 } });
    for (let i = w; i < list.length; i += 2) {
      const x = list[i];
      try {
        const art = x.s ? await drawing(p, srv.url, x) : x.art ? await homeArt(p, srv.url) : null;
        await c.goto(srv.url + 'robots.txt').catch(() => {});
        await c.setContent(html(x, art, srv.url), { waitUntil: 'load' });
        await c.evaluate(async src => {
          await document.fonts.ready;
          const im = document.getElementById('im');
          if (im) {
            const raw = new Image(); raw.src = 'data:image/png;base64,' + src.b; await raw.decode();
            if (src.kind === 'cut') { // trim the empty space around the drawing
              const k = document.createElement('canvas'); k.width = raw.width; k.height = raw.height; const g = k.getContext('2d'); g.drawImage(raw, 0, 0);
              const d = g.getImageData(0, 0, k.width, k.height).data; let l = 1e4, t = 1e4, r = 0, m = 0;
              for (let y = 0; y < k.height; y += 2) for (let x = 0; x < k.width; x += 2) if (d[(y * k.width + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); m = Math.max(m, y); }
              const W = r - l + 8, H = m - t + 8, z = Math.min(514 / W, 526 / H), o = document.createElement('canvas'); o.width = W; o.height = H; o.getContext('2d').drawImage(raw, l - 4, t - 4, W, H, 0, 0, W, H);
              im.src = o.toDataURL(); im.style.width = W * z + 'px';
            } else im.src = raw.src;
            await im.decode();
          }
          const box = document.querySelector('.tx'), h = document.querySelector('h1'); let s = 100;
          while (s > 46 && ([...box.children].reduce((a, e) => a + e.offsetHeight, 0) + 42 > box.clientHeight || h.scrollWidth > box.clientWidth)) h.style.fontSize = (s -= 2) + 'px';
        }, art && { b: art.png.toString('base64'), kind: art.kind });
        await c.screenshot({ path: path.join(out, x.card + '.jpg'), type: 'jpeg', quality: 86 });
      } catch (e) { bad++; console.error(x.path || 'home', e.message.split('\n')[0]); }
    }
  }));
  await b.close(); srv.close(); console.log(`${list.length - bad} cards drawn${bad ? ', ' + bad + ' failed' : ''}`); process.exit(bad ? 1 : 0);
})();
/* the chart drawing at the top of the home page */
async function homeArt(p, url) {
  await p.emulateMedia({ colorScheme: 'dark' }); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '*{background:transparent!important;visibility:hidden!important}.hero>svg,.hero>svg *{visibility:visible!important;animation-play-state:paused!important}' });
  return { kind: 'cut', png: await p.screenshot({ omitBackground: true }) };
}

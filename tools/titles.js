#!/usr/bin/env node
/* Rebuilds the home page search index from the lessons themselves.

   node tools/titles.js           open every lesson, write the real slide titles into index.html
   node tools/titles.js --check   change nothing; exit 1 if index.html does not match the lessons

   For each lesson in the data block of index.html it writes
     n  the number of slides the page counter shows
     k  exactly n titles; k[i] is slide i+1
     w  words of the on-screen heading that the title does not have, one entry per slide,
        joined by "|" (many ground lessons use a short title in the slide list and a full
        sentence on the slide; both can be searched)
     r  regulation numbers printed on the slides, "91.211:12,14;61.57:3" (left out when there are none)
     a  "me" when the lesson is flown in the Seminole
   and it adds one entry (g = "me") for every maneuvers/<slug>-pa44 folder.
   It also keeps the slide total on the home page true, and checks the counts printed in the
   header and that each flight maneuver is in exactly one flight-order group.

   Needs Node and Playwright with Chromium. Takes about a minute. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { ({ chromium } = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'))); }

const ROOT = path.join(__dirname, '..'), HOME = path.join(ROOT, 'index.html');
const CHECK = process.argv.includes('--check'), PAGES = 3;
const BLOCK = /(<script type="application\/json" id="data">)([\s\S]*?)(<\/script>)/;
const TOTAL = /(<b id="nslides">)([\d,]*)(<\/b>)/;

/* the lesson's own folder, as linked from the home page */
const folder = x => (x.d || (x.g === 'man' || x.g === 'me' ? 'maneuvers' : 'lessons')) + '/' + x.s;

/* ---- runs inside each lesson ---- */
async function readDeck() {
  const tidy = s => (s || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /* text of an element with a space wherever a line or block ends */
  const text = el => {
    if (!el) return '';
    const c = el.cloneNode(true);
    c.querySelectorAll('br').forEach(b => b.replaceWith(' '));
    c.querySelectorAll('style,script,aside.notes,.notes').forEach(b => b.remove());
    c.querySelectorAll('div,p,li,td,th,text,tspan,h1,h2,h3,h4').forEach(b => b.append(' '));
    return tidy(c.textContent);
  };
  let L = null, ov = [], sections = [];
  for (let t = 0; t < 100; t++) {
    L = window.__lesson; ov = [...document.querySelectorAll('#ovg > button')];
    if ((L && L.total) || ov.length) break;
    await wait(100);
  }
  const n = L && L.total || ov.length;
  if (!n) throw new Error('no slides found');
  sections = [...document.querySelectorAll('#stage section')];
  const flat = sections.length === n;            /* every slide is on the page at once */
  const titles = [], extra = [], regs = {};
  const words = s => s.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g) || [];
  const SMALL = new Set('a an and are as at be before but by can do does for from has have how if in into is it its more no not of on one or so than that the their them then they this to use was what when where which who why will with without you your'.split(' '));
  for (let i = 0; i < n; i++) {
    let el = flat ? sections[i] : null;
    if (!el) {                                   /* slides are built one at a time */
      if (L) L.go(i); else if (i) location.hash = '#s' + (i + 1);
      for (let t = 0; t < 60; t++) {
        await wait(t ? 15 : 0);
        el = (L && L.el(i)) || [...document.querySelectorAll('#stage section')].pop();
        if (el && el.isConnected && (L ? L.cur() === i : location.hash === '#s' + (i + 1)) && el !== readDeck.last) break;
      }
      readDeck.last = el;
    }
    /* the name the lesson gives the slide, then its heading, then its first label */
    let t = L ? tidy(L.title(i)) : '';
    if (!t && flat) t = tidy(el.dataset.title) || text(el.querySelector('h1,h2,h3'));
    if (!t && ov[i]) t = tidy((ov[i].querySelector('.h') || ov[i]).textContent);
    if (!t) t = text(el && (el.querySelector('h1,h2,h3') || el.querySelector('.kick,.lbl,p')));
    t = t.replace(/([a-z])- (?!and |or |to )(?=[A-Za-z])/g, '$1-');   /* Cross-<br>Controlled */
    titles.push(t || 'Slide ' + (i + 1));
    const has = new Set(words(t).concat([...SMALL]));
    extra.push(words(text(el && el.querySelector('h1,h2,h3'))).filter(w => !has.has(w) && has.add(w)).join(' '));

    /* 14 CFR sections printed on the slide */
    const s = text(el), cfr = /CFR|§|\bparts?\s\d/i.test(s);
    const re = /(?:^|[^\d.\-–/$])(\d{2,3})\.(\d{1,4})(?![\d.]|\s?(?:%|°|percent|in\b|inHg|NM|SM|nm|ft|kt|KIAS|MHz|gal|lb|hours?|hrs?|miles?|seconds?|minutes?|V|G\b))/g;
    let m;
    while ((m = re.exec(s))) {
      re.lastIndex--;
      const part = +m[1], sec = m[2];
      if (sec[0] === '0' || ![21, 23, 27, 39, 43, 45, 47, 61, 67, 68, 71, 73, 91, 95, 97, 117, 119, 135, 141, 142, 830].includes(part)) continue;
      if (part >= 110 && /MHz|VOR|ILS|LOC/.test(s.slice(m.index, m.index + 24))) continue;   /* a radio frequency */
      if (!cfr && !([61, 91, 141].includes(part) && sec.length > 1)) continue;
      if (part === 61 && +sec > 429) continue;                          /* the part ends at 61.429 */
      /* 27.4 or 47.5 may be inches or knots: these parts must be named just before the number */
      if ([21, 23, 27, 39, 43, 45, 47, 71, 73, 95, 97].includes(part) && !/CFR|§|\bparts?\s\d|\b\d{2}\.\d+\([a-z]/i.test(s.slice(Math.max(0, m.index - 40), m.index + 2))) continue;
      const k = m[1] + '.' + sec; (regs[k] = regs[k] || new Set()).add(i + 1);
    }
  }
  const meta = document.getElementById('deck-meta');
  let air = '', codes = null, name = '';
  try { const j = JSON.parse(meta.textContent); air = j.aircraft || ''; codes = j.codes || null; name = j.title || ''; } catch (e) {}
  return {
    n, k: titles, w: extra.some(x => x) ? extra.join('|') : '', me: /PA-44/.test(air), codes, name,
    r: Object.keys(regs).sort((a, b) => parseFloat(a) - parseFloat(b) || (a < b ? -1 : 1)).map(k => k + ':' + [...regs[k]].join()).join(';')
  };
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(path.resolve(ROOT))) { r.writeHead(403); return r.end(); }
  if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : b); });
});

(async () => {
  const html = fs.readFileSync(HOME, 'utf8');
  const D = JSON.parse(html.match(BLOCK)[2]), t0 = Date.now();
  const list = D.filter(x => x.g !== 'me').map(x => ({ ...x }));
  const pairs = fs.readdirSync(path.join(ROOT, 'maneuvers')).filter(f => f.endsWith('-pa44')).sort();
  for (const s of pairs) {
    const base = list.find(x => x.s === s.replace(/-pa44$/, ''));
    if (!base) throw new Error(s + ' has no Pilot 100i lesson on the home page');
    list.push({ s, g: 'me', c: '', m: base.m, t: base.t, d: 'maneuvers' });
  }

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/', errors = [], queue = list.slice();
  const browser = await chromium.launch();
  await Promise.all(Array.from({ length: PAGES }, async () => {
    for (let x; (x = queue.shift());) {
      for (let go = 1; go <= 2; go++) {
        const p = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 640, height: 360 } });
        try {
          await p.route('**/*', r => r.request().url().startsWith(url) && r.request().resourceType() !== 'image' ? r.continue() : r.abort());
          await p.addInitScript(() => {          /* slow the animations: only the text is read */
            window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 250);
            window.cancelAnimationFrame = clearTimeout;
            const hide = document.createElement('style'); hide.textContent = 'html{visibility:hidden!important}';
            const add = () => document.documentElement ? document.documentElement.append(hide) : setTimeout(add, 5); add();
          });
          await p.goto(url + folder(x) + '/index.html', { waitUntil: 'domcontentloaded', timeout: 45000 });
          const d = await p.evaluate(readDeck);
          x.n = d.n; x.k = d.k;
          if (d.w) x.w = d.w; else delete x.w;
          if (d.r) x.r = d.r; else delete x.r;
          if (d.me) x.a = 'me'; else delete x.a;
          if (x.g === 'me' && d.codes) x.m = d.codes;
          break;
        } catch (e) { if (go === 2) errors.push(folder(x) + ': ' + e.message.split('\n')[0]); }
        finally { await p.close(); }
      }
    }
  }));
  await browser.close(); server.close();
  if (errors.length) { console.error('Could not read:\n  ' + errors.join('\n  ')); process.exit(1); }

  const bad = [], total = list.reduce((s, x) => s + x.n, 0).toLocaleString('en-US');
  const old = new Map(D.map(x => [folder(x), x]));
  for (const x of list) {
    const o = old.get(folder(x)); old.delete(folder(x));
    if (!o) { bad.push(folder(x) + ': not in the search index'); continue; }
    if (o.n !== x.n) bad.push(`${folder(x)}: index says ${o.n} slides, lesson has ${x.n}`);
    const i = x.k.findIndex((t, j) => t !== (o.k || [])[j]);
    if (i >= 0) bad.push(`${folder(x)} slide ${i + 1}: index "${(o.k || [])[i]}", lesson "${x.k[i]}"`);
    else if ((o.k || []).length !== x.n) bad.push(`${folder(x)}: ${o.k.length} titles for ${x.n} slides`);
    if ((o.r || '') !== (x.r || '') || (o.w || '') !== (x.w || '') || (o.a || '') !== (x.a || '')) bad.push(folder(x) + ': heading words, regulation numbers or airplane differ');
  }
  for (const f of old.keys()) bad.push(f + ': in the index but the folder is gone');
  const shown = (html.match(TOTAL) || [])[2];
  if (shown !== total) bad.push(`the home page says ${shown} slides, the lessons have ${total}`);

  /* things a script cannot put right by itself */
  const wrong = [], count = f => list.filter(f).length;
  for (const [id, num] of [['ncfi', count(x => ['foi', 'cfi', 'pre'].includes(x.g))], ['ncfii', count(x => x.g === 'cfii')], ['nman', count(x => x.g === 'man')], ['nme', count(x => x.g === 'me')]]) {
    const m = html.match(new RegExp(`id="${id}">([\\d,]+)<`));
    if (!m || +m[1] !== num) wrong.push(`header count #${id} says ${m && m[1]}, there are ${num}`);
  }
  const src = (html.match(/assets\/js\/([0-9a-f]{20}\.js)/) || [])[1];
  const g = src && fs.readFileSync(path.join(ROOT, 'assets/js', src), 'utf8').match(/const GROUPS=(\[[\s\S]*?\n\]);/);
  if (!g) wrong.push('GROUPS not found in the home script');
  else {
    const all = new Function('return ' + g[1])().flatMap(x => x[1].split(' '));
    for (const x of list) if (x.g === 'man' && all.filter(s => s === x.s).length !== 1) wrong.push(x.s + ' must be in exactly one maneuver group');
    for (const s of all) if (!list.some(x => x.g === 'man' && x.s === s)) wrong.push(s + ' is grouped but is not a flight maneuver lesson');
  }

  if (!CHECK) {
    const json = '[' + list.map(x => JSON.stringify(x).replace(/<\//g, '<\\/')).join(',\n') + ']';
    /* read again: someone may have edited the page while the lessons were being opened */
    const now = fs.readFileSync(HOME, 'utf8').replace(BLOCK, (m, a, b, c) => a + json + c).replace(TOTAL, (m, a, b, c) => a + total + c);
    fs.writeFileSync(HOME, now);
    console.log(`Wrote ${list.length} lessons, ${total} slide titles; index.html is ${Math.round(Buffer.byteLength(now) / 1024)} KB, ${Math.round((Date.now() - t0) / 1000)} s. ${bad.length} difference(s) fixed.`);
  } else {
    if (bad.length) console.error(bad.length + ' mismatch(es); run: node tools/titles.js\n  ' + bad.join('\n  '));
    else console.log(`OK: ${list.length} lessons, ${total} slide titles match.`);
  }
  if (wrong.length) console.error('Fix by hand:\n  ' + wrong.join('\n  '));
  process.exit(wrong.length || (CHECK && bad.length) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

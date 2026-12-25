#!/usr/bin/env node
/* Run before every publish:   node tools/check.js

   Opens every lesson listed on the home page, and its Seminole twin, and walks through every slide.

   Errors (exit 1): a script error, a lesson that will not open, a missing file, a broken link inside
                    the site, a slide count or title that does not match the home page.
   Warnings only:   dated items past or close to their date (tools/dated-items.json), main text under
                    20 px on the 1920 stage, more than 150 words on a slide, no source line on a slide.

   node tools/check.js --all             list every warning, not only the totals
   node tools/check.js --only=holding    only lessons whose address contains this word
   node tools/check.js --today=2027-01-20   check the dates as if it were that day
   node tools/check.js --dump=FILE       also save the text and notes of every slide, to search for dates

   Needs Node and Playwright with Chromium. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { ({ chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright'))); }

const ROOT = path.resolve(__dirname, '..'), PAGES = 3, DUE = 14, SMALL = 20, WORDS = 150;
const opt = n => { const a = process.argv.find(x => x === '--' + n || x.startsWith('--' + n + '=')); return a && (a.split('=')[1] || true); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };

/* the file GitHub Pages would serve for an address, or null */
function served(url) {
  let f = path.join(ROOT, decodeURIComponent(url));
  if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return null;
  const is = p => fs.existsSync(p) && fs.statSync(p).isFile();
  if (is(f)) return f;
  if (is(path.join(f, 'index.html'))) return path.join(f, 'index.html');
  return is(f + '.html') ? f + '.html' : null;
}
const server = http.createServer((q, r) => {
  const f = served(new URL(q.url, 'http://x').pathname);
  if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

/* ---- runs inside a lesson ---- */
async function readLesson({ SMALL, dump }) {
  const wait = ms => new Promise(r => setTimeout(r, ms)), hrefs = new Set(), pics = new Set();
  const links = () => document.querySelectorAll('a[href]').forEach(a => hrefs.add(a.href));
  let L, ov;
  for (let t = 0; t < 100; t++) {
    L = window.__lesson; ov = document.querySelectorAll('#ovg > button');
    if ((L && L.total) || ov.length) break;
    await wait(100);
  }
  const n = (L && L.total) || ov.length, all = [...document.querySelectorAll('#stage section')], flat = all.length === n, slides = [];
  if (!n) throw new Error('no slides found');
  const stage = document.getElementById('stage'), unit = 1920 / ((stage && stage.offsetWidth) || 1920);
  let last = null;
  for (let i = 0; i < n; i++) {
    let el = flat ? all[i] : null;
    if (!el) for (let go = 0; go < 4 && !el; go++) {
      if (L) L.go(i); else location.hash = '#s' + (i + 1);
      for (let t = 0; t < 40; t++) {
        await wait(t ? 15 : 0);
        const e = (L && L.el(i)) || [...document.querySelectorAll('#stage section')].pop();
        if (e && e.isConnected && e !== last && (!L || L.cur() === i)) { el = e; break; }
      }
    }
    if (!el) throw new Error('slide ' + (i + 1) + ' did not open');
    if (flat && L && !el.getBoundingClientRect().width) { L.go(i); await wait(0); } // closed slides have no size to measure
    last = el; links();
    el.querySelectorAll('[data-sw]').forEach(b => pics.add(new URL(b.dataset.sw, document.baseURI).href)); // the other figures: the reading view loads them from here
    const src = [...el.querySelectorAll('.src')].map(e => e.textContent).join(' ').trim();
    let small = 0;
    for (const e of el.querySelectorAll('p,li,td,dd,h3')) {
      if (e.closest('.src,.notes,.pg,.kick,button') || e.textContent.trim().length < 25) continue;
      const px = parseFloat(getComputedStyle(e).fontSize) * unit;
      if (px < SMALL - .1) small = small ? Math.min(small, px) : px;
    }
    // a table or heading whose side runs off the slide, measured against the slide itself
    const box = el.getBoundingClientRect(), off = [...el.querySelectorAll('table,h1,h2')].filter(e => {
      const q = e.getBoundingClientRect(), k = box.width / 1920; return box.width && q.width && (q.left < box.left - 4 * k || q.right > box.right + 4 * k);
    }).map(e => e.tagName.toLowerCase()).join(', ');
    const c = el.cloneNode(true);
    c.querySelectorAll('.src,.notes,.pg,style,script').forEach(e => e.remove());
    c.querySelectorAll('br,p,li,td,th,div,text,tspan,h1,h2,h3').forEach(e => e.after(' '));
    const text = c.textContent.replace(/\s+/g, ' ').trim();
    const s = { small: Math.round(small), words: (text.match(/[\p{L}\p{N}][^\s]*/gu) || []).length, src: !!src, off };
    if (dump) Object.assign(s, { text, source: src, notes: L ? String(L.notes(i) || '').replace(/<[^>]+>/g, ' ') : (document.getElementById('notes') || {}).textContent || '' });
    slides.push(s);
  }
  return { n, slides, hrefs: [...hrefs], pics: [...pics] };
}

/* ---- dated items ---- */
function dated() {
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'dated-items.json'), 'utf8')), past = [], soon = [], old = [];
  const now = new Date((opt('today') || new Date().toISOString().slice(0, 10)) + 'T00:00:00Z');
  for (const x of D.items) {
    if (!x.expires) continue;
    const days = Math.round((new Date(x.expires + 'T00:00:00Z') - now) / 864e5);
    const line = `${x.expires}  ${x.lesson} slide ${[].concat(x.slide).join(', ')}: ${x.what}`;
    if (days <= 0) (x.example ? old : past).push(line); else if (days <= DUE) soon.push(line);
  }
  return { past, soon, old, total: D.items.length };
}

(async () => {
  const t0 = Date.now(), errors = [], home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const D = JSON.parse(home.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);
  const deck = x => (x.d || (['man', 'me'].includes(x.g) ? 'maneuvers' : 'lessons')) + '/' + x.s;
  const want = new Map(D.map(x => [deck(x), x.n]));
  for (const s of fs.readdirSync(path.join(ROOT, 'maneuvers'))) if (s.endsWith('-pa44') && !want.has('maneuvers/' + s)) want.set('maneuvers/' + s, null);
  let list = [...want.keys()];
  if (opt('only')) list = list.filter(d => d.includes(opt('only')));
  if (!list.length) { console.error('No lesson matches. Write it as --only=steep-turns'); process.exit(1); }

  list.sort((a, b) => (want.get(b) || 0) - (want.get(a) || 0));      /* longest first, so no long one is left for the end */

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch();
  const got = new Map(), links = new Map(), queue = list.concat(opt('only') ? [] : ['', 'maneuvers/', 'resources/', 'maneuvers/verification']);
  await Promise.all(Array.from({ length: PAGES }, async () => {
    for (let d; (d = queue.shift()) !== undefined;) {
      let bad;
      for (let go = 1; go <= 2; go++) {                      /* a second try, in case the computer was busy */
        const p = await browser.newPage({ viewport: { width: 912, height: 513 }, reducedMotion: 'reduce' }), name = d || 'home page';
        bad = new Set();
        p.on('pageerror', e => bad.add(`${name}: script error: ${e.message.split('\n')[0]}`));
        p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bad.add(`${name}: ${m.text().slice(0, 200)}`); });
        p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) bad.add(`${name}: missing file ${r.url().slice(base.length)}`); });
        /* few frames of the moving pictures: they are not being looked at, and drawing them is slow */
        await p.addInitScript(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 250); window.cancelAnimationFrame = clearTimeout; });
        try {
          await p.route(u => !u.href.startsWith(base) && /^http/.test(u.protocol), r => r.abort());
          await p.goto(base + d + (want.has(d) ? '/' : ''), { waitUntil: 'load', timeout: 60000 });
          let hrefs;
          if (want.has(d)) { const r = await p.evaluate(readLesson, { SMALL, dump: !!opt('dump') }); got.set(d, r); hrefs = r.hrefs; }
          else hrefs = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.href));
          for (const h of hrefs) if (h.startsWith(base)) { if (!links.has(h)) links.set(h, name); }
        } catch (e) { bad.add(`${name}: ${e.message.split('\n')[0]}`); }
        await p.close();
        if (!bad.size) break;
      }
      errors.push(...bad);
    }
  }));
  await browser.close(); server.close();

  const small = [], long = [], nosrc = []; let total = 0;
  for (const d of list) {
    const r = got.get(d); if (!r) continue;
    total += r.n;
    if (want.get(d) !== null && want.get(d) !== r.n) errors.push(`${d}: the home page says ${want.get(d)} slides, the lesson has ${r.n}`);
    r.slides.forEach((s, i) => {
      if (s.small) small.push(`${d} slide ${i + 1}: ${s.small} px`);
      if (s.words > WORDS) long.push(`${d} slide ${i + 1}: ${s.words} words`);
      if (s.off) errors.push(`${d} slide ${i + 1}: ${s.off} runs off the side of the slide`);
      if (!s.src) nosrc.push(`${d} slide ${i + 1}`);
    });
  }
  for (const [h, from] of links) {
    const u = new URL(h), f = served(u.pathname), to = u.pathname.replace(/^\/|\/(index\.html)?$/g, ''), m = /^#s?(\d+)$/.exec(u.hash);
    if (!f) errors.push(`${from}: broken link ${u.pathname}`);
    else if (m && got.has(to) && (+m[1] < 1 || +m[1] > got.get(to).n)) errors.push(`${from}: link to slide ${m[1]} of ${to}, which has ${got.get(to).n}`);
  }
  for (const [d, r] of got) for (const h of r.pics) {
    const f = h.startsWith(base) && served(new URL(h).pathname);
    if (!f || !/^image\//.test(TYPES[path.extname(f)])) errors.push(`${d}: the reading view asks for a picture that is not there: ${h.replace(base, '')}`);
  }
  if (opt('dump')) fs.writeFileSync(opt('dump'), JSON.stringify(Object.fromEntries([...got].map(([d, r]) => [d, r.slides])), null, 1));

  let titles = 'not run';
  if (!opt('only') && fs.existsSync(path.join(__dirname, 'titles.js'))) {
    const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'titles.js'), '--check'], { encoding: 'utf8' });
    titles = r.status ? 'do not match' : 'match';
    if (r.status) errors.push('titles: ' + (r.stderr || r.stdout).trim());
  }
  const dates = dated(), say = (name, a, why = '') => { console.log(`  ${String(a.length).padStart(5)}  ${name}${why}`); if (opt('all')) a.forEach(x => console.log('           ' + x)); };
  console.log(`${got.size} of ${list.length} lessons opened, ${total.toLocaleString('en-US')} slides, home page titles: ${titles}, ${Math.round((Date.now() - t0) / 1000)} s\n`);
  console.log('Warnings');
  say(`of ${dates.total} dated items are past their date`, dates.past); if (!opt('all')) dates.past.forEach(x => console.log('           ' + x));
  say(`dated items expire within ${DUE} days`, dates.soon); if (!opt('all')) dates.soon.forEach(x => console.log('           ' + x));
  say('dated items are past but kept as teaching examples', dates.old);
  say(`slides have main text under ${SMALL} px`, small); say(`slides have more than ${WORDS} words`, long); say('slides print no source line', nosrc, ' (titles and dividers included)');
  if (!opt('all')) console.log('         Add --all to list them.');
  console.log(errors.length ? `\nERRORS: ${errors.length}\n  ` + errors.join('\n  ') : '\nNo errors.');
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

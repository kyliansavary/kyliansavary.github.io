#!/usr/bin/env node
/* Checks the Teach view of the lessons on an iPad-sized touch screen:   node tools/teach-check.js [--only=word,word] [--size=1180x820] [--quiet]
   Walks every slide and every part with Next, as a teacher does, and reports for each slide:
     LOST      text of the slide that no part shows (source references, labels above the title and text left out by a rule are not counted)
     OUT       text outside the slide or cut off by its box          OVER   two texts on top of each other
     SMALL     text under 14 px on the screen (drawing labels: under 9)   MANY   more than 7 parts
     STUCK     Next did not lead through the parts to the next slide      JS     a script error
   Exit code 1 when anything but SMALL and MANY is found. --slides=3,7 looks at single slides. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright'))); }
const ROOT = path.resolve(__dirname, '..'), opt = n => { const a = process.argv.find(x => x === '--' + n || x.startsWith('--' + n + '=')); return a && (a.split('=')[1] || true); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!f.startsWith(ROOT)) { r.writeHead(404); return r.end(); } fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });

/* runs in the page: every visible run of text with its place */
function look(study) {
  const L = window.__lesson, el = L.el(L.cur()), stage = document.getElementById('stage').getBoundingClientRect(), out = { text: [], bad: [] };
  if (!el) return out;
  const seen = x => { for (let q = x; q && q !== document.body; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden' || (!study && +c.opacity < .05 && !q.matches('.b,.step') && !q.getAnimations().length)) return false; if (q === el) break; } return true; };
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [];
  for (let n; (n = w.nextNode());) {
    const p = n.parentElement, t = n.data.replace(/\s+/g, ' ').trim(); if (!t || p.closest('aside,script,style,.src,.srcl,.pg,.tc-scope,defs,title,desc,[aria-hidden=true]:not(svg),.kick,.codes,.hd,figcaption,.co,.pic .cap,.tc-ref')) continue;
    if (!seen(p)) { if (p.closest('.tc-hide,.tc-cut')) out.text.push(t); continue; }
    const r = document.createRange(); r.selectNodeContents(n); const boxes = [...r.getClientRects()].filter(b => b.width > 1 && b.height > 1); if (!boxes.length) continue;
    out.text.push(t); if (study) continue;
    const svg = p.closest('svg'), fs = svg ? parseFloat(getComputedStyle(p).fontSize) * (p.getScreenCTM ? Math.hypot(p.getScreenCTM().a, p.getScreenCTM().b) : 1) : parseFloat(getComputedStyle(p).fontSize) * stage.width / 1920;
    if (fs < (svg ? 9 : 14) - .05) out.bad.push(['SMALL', `${fs.toFixed(1)}px "${t.slice(0, 40)}"`]);
    const moving = p.closest('svg') && [p, ...(() => { const a = []; for (let q = p; q && q !== el; q = q.parentElement) a.push(q); return a; })()].some(q => q.getAnimations().some(a => a.playState === 'running'));
    for (const b of boxes) {
      if (!moving && (b.left < stage.left - 2 || b.right > stage.right + 2 || b.top < stage.top - 2 || b.bottom > stage.bottom + 2)) { out.bad.push(['OUT', `off the slide: "${t.slice(0, 50)}"`]); break; }
      let cut = false; if (!svg) for (let q = p; q && q !== el; q = q.parentElement) { const c = getComputedStyle(q); if (/hidden|clip|auto|scroll/.test(c.overflowY + c.overflowX)) { const k = q.getBoundingClientRect(); if (b.bottom > k.bottom + 3 || b.right > k.right + 3 || b.top < k.top - 3) { cut = true; break; } } }
      if (cut) { out.bad.push(['OUT', `cut off by its box: "${t.slice(0, 50)}"`]); break; }
    }
    if (!moving) list.push([p, t, boxes, !!svg]);
  }
  const bar = ['#tc-bar', '#nav', '#lib-back', '.lt-back'].flatMap(q => [...document.querySelectorAll(q)]).filter(x => !el.contains(x)).map(x => x.getBoundingClientRect()).filter(b => b.width);
  for (const [p, t, boxes] of list) if (boxes.some(b => bar.some(k => Math.min(b.right, k.right) - Math.max(b.left, k.left) > 3 && Math.min(b.bottom, k.bottom) - Math.max(b.top, k.top) > 4))) out.bad.push(['OVER', `under the buttons: "${t.slice(0, 50)}"`]);
  const near = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.height, b.height), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 4 && y > Math.max(4, h * .3); };
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (list[i][0] !== list[j][0] && list[i][2].some(a => list[j][2].some(b => near(a, b)))) out.bad.push(['OVER', `"${list[i][1].slice(0, 32)}" / "${list[j][1].slice(0, 32)}"`]);
  return out;
}
const pick = opt('only') ? opt('only').split(',') : null, size = (opt('size') || '1180x820').split('x').map(Number), single = opt('slides') ? opt('slides').split(',').map(Number) : null;
const lessons = ['lessons', 'maneuvers'].flatMap(f => fs.readdirSync(path.join(ROOT, f)).filter(s => s[0] !== '_' && fs.existsSync(path.join(ROOT, f, s, 'index.html'))).map(s => f + '/' + s)).filter(id => !pick || pick.some(w => (id + '/').includes(w)));
const total = {}, lines = []; let parts = 0, count = 0;
async function lesson(ctx, id) {
  const p = await ctx.newPage(), rep = {}, say = (s, k, t) => { total[k] = (total[k] || 0) + 1; ((rep[s] = rep[s] || new Set())).add(k + ' ' + t); };
  let s = 0; p.on('pageerror', e => say(s, 'JS', e.message)); p.on('console', m => { if (/teach\.js/.test(m.text())) say(s, 'JS', m.text()); });
  try {
    await p.goto(`http://localhost:${server.address().port}/${id}/`); await p.waitForFunction(() => window.__lesson, null, { timeout: 30000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    if (!await p.evaluate(() => !!window.__lessonTeach)) { say(0, 'STUCK', 'no Teach view'); throw 0; }
    const n = await p.evaluate(() => __lesson.total);
    for (s = 1; s <= n; s++) {
      if (single && !single.includes(s)) continue;
      count++;
      await p.evaluate(async i => { __lessonTeach.set('study'); __lesson.go(i); await new Promise(r => setTimeout(r, 60)); }, s - 1);
      const all = await p.evaluate(look, true); const seen = [];
      await p.evaluate(async () => { __lessonTeach.set('teach'); await new Promise(r => setTimeout(r, 120)); });
      const [, k] = await p.evaluate(() => __lessonTeach.part()); parts += k; if (k > 7) say(s, 'MANY', k + ' parts');
      for (let i = 1; i <= k; i++) {
        if (i > 1) { let at; for (let go = 0; go < 25; go++) { await p.evaluate(() => __lesson.next()); at = await p.evaluate(() => [__lessonTeach.part()[0], __lesson.cur()]); if (at[0] === i || at[1] !== s - 1) break; } if (at[0] !== i || at[1] !== s - 1) { say(s, 'STUCK', `part ${i} of ${k} not reached`); break; } await p.waitForTimeout(40); }
        const v = await p.evaluate(look, false); seen.push(v.text.join(' ')); v.bad.forEach(([c, t]) => say(s, c, (k > 1 ? `part ${i}: ` : '') + t));
      }
      const got = seen.join(' | ').replace(/[\s\u00a0]+/g, '').replace(/\u2011/g, '-'); // Teach may wrap pieces of a sentence: compare word by word
      const lost = all.text.filter(t => !got.includes(t.replace(/[\s\u00a0]+/g, '').replace(/\u2011/g, '-')) && t.split(/[\s\u00a0]+/).some(w => w.length > 1 && !got.includes(w.replace(/\u2011/g, '-'))));
      if (lost.length) say(s, 'LOST', lost.slice(0, 6).map(x => `"${x.length > 50 ? '...' + x.slice(-47) : x}"`).join(' ') + (lost.length > 6 ? ` and ${lost.length - 6} more` : ''));
    }
  } catch (e) { if (e) say(s, 'JS', String(e.message || e).split('\n')[0]); }
  await p.close();
  const bad = Object.entries(rep); lines.push(`${id}: ${bad.length ? '' : 'ok'}` + bad.map(([k, set]) => `\n  ${k}: ` + [...set].filter(x => !opt('quiet') || !/^(SMALL|MANY)/.test(x)).sort((x, y) => /^SMALL/.test(x) - /^SMALL/.test(y)).slice(0, 8).join('\n     ')).join(''));
  console.log(lines[lines.length - 1]);
}
server.listen(0, async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const todo = [...lessons]; await Promise.all([...Array(+opt('pages') || 3)].map(async () => { while (todo.length) await lesson(ctx, todo.shift()); }));
  await b.close(); server.close();
  console.log(`\n${lessons.length} lessons, ${count} slides, ${parts} screens in Teach. ` + (Object.entries(total).map(([k, v]) => `${k} ${v}`).join(', ') || 'Nothing found.'));
  process.exit(Object.keys(total).some(k => !/SMALL|MANY/.test(k)) || !count ? 1 : 0);
});

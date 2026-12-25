#!/usr/bin/env node
/* Run after a change to either search, or to a lesson or slide title:   node tools/search-check.js

   Types what a student would type into the home page and maneuver page searches and checks what comes back.
   Exit 1 if a lesson that must be found is missing or in the wrong place.

   A home page line:   [what is typed, lessons that must be found, options]
     first: true       the lessons lead the results, in this order
     slides: {lesson: [numbers]}   these slides must be among that lesson's matches

   Needs Node and Playwright with Chromium. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { ({ chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright'))); }

const HOME = [
  ['W&B', 'performance-limitations', { first: true }],
  ['w/b', 'performance-limitations', { first: true }],
  ['weight and balance', 'performance-limitations', { first: true }],
  ['stall recovery', 'power-off-stalls power-on-stalls accelerated-stalls secondary-stall', { slides: { 'power-off-stalls': [14] } }],
  ['stall', 'power-off-stalls power-off-stalls-pa44 power-on-stalls', { first: true }],
  ['engine failure', 'engine-failure-takeoff-before-vmc engine-failure-after-liftoff engine-failure-after-liftoff-pa44 emergency-approach-landing', { first: true }],
  ['engine out', 'emergency-approach-landing engine-failure-after-liftoff oei-performance'],
  ['left turning tendencies', 'principles-of-flight', { first: true, slides: { 'principles-of-flight': [30, 31] } }],
  ['light gun', 'communications-light-signals taxiing runway-incursion loss-of-communications'],
  ['light gun signals', 'communications-light-signals taxiing runway-incursion loss-of-communications'],
  ['emergency procedures', 'emergency-approach-landing emergency-descent emergency-equipment-survival-gear systems-equipment-malfunctions spins'],
  ['91.211', 'high-altitude-oxygen', { first: true }],
  ['61.57(c)', 'cfi-iii-a-pilot-qualifications', { first: true }],
  ['ILS/LOC', 'precision-approach', { first: true }],
  ['hypoxia', 'human-factors', { first: true }],
  ['hypoxa', 'human-factors', { first: true }],
  ['crosswnd landing', 'normal-approach-landing', { first: true }],
  ['basic med', 'cfi-iii-a-pilot-qualifications', { first: true }],
  ['go around', 'go-around go-around-pa44', { first: true }],
  ['VASI', 'runway-incursion night-operations'],
  ['PAPI', 'runway-incursion night-operations traffic-patterns communications-light-signals'],
  ['IMSAFE', 'human-factors preflight-assessment'],
  ['steep turns', 'steep-turns steep-turns-pa44', { first: true }],
  ['lost comms', 'loss-of-communications', { first: true }],
  ['zzzz', '']
];
/* the same searches with the Seminole chosen: its lesson leads, the other one follows */
const SEMINOLE = [
  ['steep turns', 'steep-turns-pa44 steep-turns', { first: true }],
  ['go around', 'go-around-pa44 go-around', { first: true }],
  ['stall', 'power-off-stalls-pa44 power-off-stalls', { first: true }],
  ['engine failure', 'engine-failure-takeoff-before-vmc engine-failure-after-liftoff-pa44 engine-failure-after-liftoff', { first: true }]
];
/* maneuver page: [typed, lessons that must show, the only ones?]; no lessons: the message and the link */
const HUB = [
  ['go around', 'go-around', 1], ['go-around', 'go-around', 1], ['goaround', 'go-around', 1], ['stalls power off', 'power-off-stalls', 1],
  ['steep trns', 'steep-turns', 0], ['crosswnd landing', 'normal-approach-landing', 1], ['PA.IV.N', 'go-around', 1], ['s turns', 's-turns', 0],
  ['short field landing', 'short-field-landing', 1], ['wind', 'normal-takeoff-climb normal-approach-landing', 1],
  ['stall recovery', ''], ['hypoxa', ''], ['W&B', '']
];

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const split = s => s.split(' ').filter(Boolean);

(async () => {
  const t0 = Date.now(), errors = []; let n = 0;
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch();
  const open = async (url, name) => {
    const p = await browser.newPage();
    p.on('pageerror', e => errors.push(`${name}: script error: ${e.message.split('\n')[0]}`));
    await p.route(u => !u.href.startsWith(base) && /^http/.test(u.protocol), r => r.abort());
    await p.goto(base + url);
    return p;
  };
  const results = p => p.evaluate(() => [...document.querySelectorAll('#list .res')].map(e => {
    const more = e.querySelector('.all'); if (more) more.click();
    return { s: e.querySelector('h3 a').getAttribute('href').split('/')[1], tag: (e.querySelector('h3 .me') || {}).textContent || '', slides: [...e.querySelectorAll('ul b')].map(b => +b.textContent.replace(/\D/g, '')) };
  }));
  const run = async (p, list, name) => {
    for (const [q, want, o = {}] of list) {
      n++;
      await p.fill('#q', q);
      const got = await results(p), top = got.slice(0, 5).map(g => g.s).join(', ') || 'nothing';
      if (!want && got.length) errors.push(`${name}: “${q}” should find nothing, found ${top}`);
      split(want).forEach((w, i) => {
        const at = got.findIndex(g => g.s === w);
        if (at < 0) errors.push(`${name}: “${q}” does not find ${w}. First: ${top}`);
        else if (o.first && at !== i) errors.push(`${name}: “${q}” has ${w} in place ${at + 1}, not ${i + 1}. First: ${top}`);
        for (const s of (o.slides || {})[w] || []) if (at >= 0 && !got[at].slides.includes(s)) errors.push(`${name}: “${q}” does not find slide ${s} of ${w}`);
      });
    }
  };

  const home = await open('', 'home page');
  await run(home, HOME, 'home page');
  await home.fill('#q', ''); await home.click('.acsw [data-ac=me]');
  await run(home, SEMINOLE, 'home page, Seminole');
  await home.fill('#q', 'steep turns');
  const tags = (await results(home)).slice(0, 2).map(g => g.tag).join(', ');
  if (tags !== 'Seminole, Pilot 100i') errors.push('home page, Seminole: the two versions are labeled “' + tags + '”');
  await home.fill('#q', ''); await home.click('.acsw [data-ac=se]');
  await run(home, [['steep turns', 'steep-turns steep-turns-pa44', { first: true }]], 'home page, back to the Pilot 100i');

  const hub = await open('maneuvers/', 'maneuver page');
  for (const [q, want, only] of HUB) {
    n++;
    await hub.fill('#q', q);
    await hub.waitForTimeout(350);                      /* the message waits for a pause in typing */
    const g = await hub.evaluate(() => ({ list: [...new Set([...document.querySelectorAll('.it:not(.hide)')].map(a => a.getAttribute('href').replace(/\/$/, '').split('/').pop().replace(/-pa44$/, '')))], text: document.getElementById('qs').textContent, link: (document.querySelector('#qs a') || {}).href }));
    const w = split(want), miss = w.filter(s => !g.list.includes(s));
    if (miss.length) errors.push(`maneuver page: “${q}” does not find ${miss.join(', ')}. Found: ${g.list.slice(0, 5).join(', ') || 'nothing'}`);
    if ((only || !w.length) && g.list.length > w.length) errors.push(`maneuver page: “${q}” also finds ${g.list.filter(s => !w.includes(s)).slice(0, 5).join(', ')}`);
    if (!w.length && (!/^No maneuver lesson matches/.test(g.text) || g.link !== base + '?q=' + encodeURIComponent(q))) errors.push(`maneuver page: “${q}” has no message with a link to the home page search`);
  }
  await hub.click('#qs a'); await hub.waitForSelector('#list .res');   /* the last one: W&B, carried to the home page */
  if ((await results(hub))[0].s !== 'performance-limitations') errors.push('maneuver page: the link does not carry the search to the home page');

  await browser.close(); server.close();
  errors.forEach(e => console.log('ERROR ' + e));
  console.log(`${n} searches, ${errors.length} errors, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exit(errors.length ? 1 : 0);
})();

/* Shared by tools/cards.js and tools/seo.js: the list of pages, a small local server and the browser. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), SITE = 'https://kyliansavary.github.io/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml', '.ico': 'image/x-icon' };

function serve() {
  const s = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); else if (!fs.existsSync(f)) f += '.html';
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() })));
}
function browser() {
  let pw; try { pw = require('playwright'); } catch (e) { pw = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }
  return pw.chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
}

const GROUP = { foi: ['CFI · Fundamentals', '#5fd3ff'], cfi: ['CFI ground lesson', '#5fd3ff'], pre: ['Preflight lesson', '#5fd3ff'], gen: ['Ground lesson', '#5fd3ff'], cfii: ['Instrument · CFII', '#ffc04a'], man: ['Flight maneuver', '#ff7fe0'], me: ['Flight maneuver', '#ff7fe0'] };
/* every lesson in the data block of the home page */
function lessons() {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/id="data">([\s\S]*?)<\/script>/)[1]);
  return data.map(x => {
    const p = (x.d || (x.g === 'man' || x.g === 'me' ? 'maneuvers' : 'lessons')) + '/' + x.s;
    const src = fs.readFileSync(path.join(ROOT, p, 'index.html'), 'utf8'), air = (src.match(/"aircraft":"([^"·]+?) *· *([^"]+)"/) || []);
    return { s: x.s, path: p, g: x.g, codes: x.m || [], c: x.c, slides: x.k, card: x.s, tag: GROUP[x.g][0], color: GROUP[x.g][1], name: x.t.replace(/ \(Simulated\)/, '').replace(' / ', ' and '), sub: air[1] ? `${air[1]} · ${air[2]}` : '', air: air[1] || '' };
  });
}
/* the pages that are not lessons; `path` is the address after the site name */
const PAGES = [
  { path: '', file: 'index.html', card: 'home', art: 1, tag: 'Free slide lessons', color: '#5fd3ff', name: 'Flight lessons to study and teach', sub: 'CFI · CFII · Maneuvers' },
  { path: 'maneuvers/', file: 'maneuvers/index.html', card: 'maneuvers', art: 1, tag: 'Lessons', color: '#ff7fe0', name: 'Flight maneuvers', sub: 'Piper Pilot 100i and Seminole', crumb: ['Maneuvers'] },
  { path: 'maneuvers/verification', file: 'maneuvers/verification.html', image: 'maneuvers', crumb: ['Maneuvers', 'maneuvers/', 'How the lessons were checked'] },
  { path: 'standards/', file: 'standards/index.html', card: 'standards', art: 1, tag: 'ACS and PTS', color: '#6fe39b', name: 'FAA testing standards', sub: 'Every Task, with matching lessons', crumb: ['FAA standards'] },
  ...[['private', 'Private Pilot'], ['instrument', 'Instrument Rating'], ['commercial', 'Commercial Pilot'], ['cfi', 'Flight Instructor'], ['cfii', 'Instrument Instructor']].map(([s, n]) =>
    ({ path: `standards/${s}/`, file: `standards/${s}/index.html`, card: 'standards-' + s, art: 1, tag: 'FAA standards', color: '#6fe39b', name: n, sub: 'Every Task, with matching lessons', crumb: ['FAA standards', 'standards/', n] })),
  { path: 'resources/', file: 'resources/index.html', card: 'resources', art: 1, tag: 'Study links', color: '#5fd3ff', name: 'Resources', sub: 'Links for students and instructors', crumb: ['Resources'] }
];
module.exports = { ROOT, SITE, serve, browser, lessons, PAGES };

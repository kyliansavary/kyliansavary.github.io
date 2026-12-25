#!/usr/bin/env node
/* Puts the shared script and style lines at the end of every lesson page. Safe to run again:
   it replaces the lines already there, so raising a number in FILES and re-running gives every page the new version.
     node tools/include.js            every lesson
     node tools/include.js --check    change nothing, list pages that are not up to date */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const check = process.argv.includes('--check');
/* In load order. To add a shared script to every lesson, put its two lines here. */
/* Teach / Study: three lessons have a table in teach.js, the others the file of their family (see teach.js) */
const TABLE = ['maneuvers/steep-turns', 'maneuvers/holding', 'lessons/national-airspace-system'];
const FAMILY = {
  foi: /^lessons\/(cfi-i-|cfi-ii-|night-operations)/, deck: /^lessons\/(cfi-iii-a|cross-country|flight-controls|performance|principles)/,
  panel: /^lessons\/(cfii-|high-altitude)/, air: /^lessons\/(weather|human-factors|runway|visual)/, flight: /^maneuvers\/|^lessons\/airworthiness/
};
const family = id => TABLE.includes(id) ? '' : Object.keys(FAMILY).find(f => FAMILY[f].test(id)), only = f => id => family(id) === f;
const FILES = [['css/lesson-tools.css', 2], ['js/lesson-tools.js', 3], ['css/teach.css', 3],
  ...Object.keys(FAMILY).flatMap(f => [[`css/teach-${f}.css`, 1, only(f)], [`js/teach-${f}.js`, 1, only(f)]]), ['js/teach.js', 4],
  ['css/read.css', 2], ['js/read.js', 4], ['js/handout.js', 2], ['js/pictures.js', 1]]; // handout.js loads handout.css itself
/* Engines that draw one slide at a time do not have their later pictures in the page: pictures.js fetches those listed in img/files.json */
const ONE = /^lessons\/(cfi-i-|cfi-ii-|cfii-|night-|high-|weather|human-|national-|visual-|runway-)/, UNUSED = ['lessons/weather/img/s019.avif'];
const pics = id => { const d = path.join(ROOT, id, 'img'); return ONE.test(id) && fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).map(f => f.split(path.sep).join('/')).filter(f => /\.(avif|webp|png|jpe?g|svg|gif)$/.test(f) && !UNUSED.includes(id + '/img/' + f)).sort() : []; };
const lines = id => FILES.filter(f => !f[2] || f[2](id)).map(([f, v]) => f.endsWith('.css') ? `<link rel="stylesheet" href="../../assets/${f}?v=${v}">\n` : `<script src="../../assets/${f}?v=${v}"${f === 'js/pictures.js' && pics(id).length ? ' data-more' : ''}></script>\n`).join('');
const names = FILES.map(([f]) => 'assets/' + f.replace(/\./g, '\\.')).join('|');
const OLD = new RegExp(`<link rel="stylesheet" href="[^"]*(?:${names})[^"]*">\\n?|<script src="[^"]*(?:${names})[^"]*"(?: data-more)?></script>\\n?`, 'g');
let seen = 0, changed = [];
for (const folder of ['lessons', 'maneuvers']) for (const slug of fs.readdirSync(path.join(ROOT, folder)).sort()) {
  const id = folder + '/' + slug, file = path.join(ROOT, id, 'index.html');
  if (slug[0] === '_' || !fs.existsSync(file)) continue;
  seen++;
  const was = fs.readFileSync(file, 'utf8'), rules = (/<script type="application\/json" id="teach-rules">[\s\S]*?<\/script>/.exec(was) || [''])[0],
    old = rules ? was.replace(rules, '').replace(/\n\n+(<\/body>|<link|<script)/, '\n$1') : was, t = old.replace(OLD, ''), first = old.search(OLD);
  const at = first < 0 ? t.lastIndexOf('</body>') : first; // lines already there keep their place
  // the page's own Teach rules go first: teach.js reads them as it starts
  const LINES = (rules ? rules + '\n' : '') + lines(id), now = at < 0 ? t.replace(/\n*$/, '\n') + LINES : t.slice(0, at) + (t[at - 1] === '\n' ? '' : '\n') + LINES + t.slice(at);
  const list = pics(id), lf = path.join(ROOT, id, 'img/files.json'), lt = JSON.stringify(list) + '\n';
  const stale = list.length && (!fs.existsSync(lf) || fs.readFileSync(lf, 'utf8') !== lt); if (stale && !check) fs.writeFileSync(lf, lt);
  if (now === was && !stale) continue;
  changed.push(id);
  if (!check) fs.writeFileSync(file, now);
}
console.log(`${seen} lesson pages, ${changed.length} ${check ? 'out of date' : 'changed'}` + (changed.length ? ':\n  ' + changed.join('\n  ') : ''));
if (check && changed.length) process.exit(1);

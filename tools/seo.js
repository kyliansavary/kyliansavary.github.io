#!/usr/bin/env node
/* Search engines and link previews. The words are in tools/seo.json:
     t  page title (the site name is added), d  description, q  topics taught, date  last change of the content (written by this tool)

     node tools/seo.js           writes, on every page, the title, description, address, preview picture and
                                 the data search engines read; the plain links for readers without JavaScript;
                                 sitemap.xml and robots.txt
     node tools/seo.js --check   changes nothing; exit 1 if a page is missing something or is out of date

   Run it after titles.js and include.js, and after cards.js when a title or a first slide changed.
   Never edit between the seo comments in a page by hand. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { ROOT, SITE, serve, browser, lessons, PAGES } = require('./site.js');
const CHECK = process.argv.includes('--check'), NAME = 'Savary Lesson Plans', FILE = path.join(__dirname, 'seo.json');
const words = JSON.parse(fs.readFileSync(FILE, 'utf8')), today = new Date().toISOString().slice(0, 10);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const hash = b => crypto.createHash('sha1').update(b).digest('hex');
const HEAD = /<!-- seo -->[\s\S]*?<!-- \/seo -->\n?/, PLAIN = /<!-- seo:links -->[\s\S]*?<!-- \/seo:links -->\n?/;
const errors = [], stale = [];
const write = (f, now, was) => { if (now === was) return; stale.push(f); if (!CHECK) fs.writeFileSync(path.join(ROOT, f), now); };

/* the lesson itself, without shared lines and version numbers, to know when its content really changed */
function content(src) {
  let t = src.replace(/\?v=\d+/g, '').replace(/<(?:script|link)[^>]*assets\/(?:js|css)\/(?:lesson-tools|teach(?:-\w+)?|read|handout|ground-kit)\.[^>]*>(?:<\/script>)?/g, '').replace(/<script type="application\/json" id="teach-rules">[\s\S]*?<\/script>\n?/, '').replace(/<html[^>]*>/, '');
  for (const m of src.matchAll(/assets\/js\/([0-9a-f]{20}|cfi-[\w-]+)\.js/g)) t += fs.readFileSync(path.join(ROOT, m[0]));
  return hash(t.replace(/\s+/g, '')).slice(0, 12);
}

const all = lessons(), by = Object.fromEntries(all.map(x => [x.path, x])), map = (() => { const w = {}; new Function('window', read('assets/js/lesson-map.js'))(w); return w.LESSON_MAP; })();
const pages = [...PAGES, ...all.map(x => ({ ...x, lesson: 1, file: x.path + '/index.html', path: x.path + '/' }))];
const seen = { t: {}, d: {} };

function ld(p, w, url, img) {
  const org = { '@type': 'Organization', '@id': SITE + '#org', name: NAME, url: SITE, logo: SITE + 'assets/share/icon-512.png' }, g = [];
  if (!p.path) g.push({ '@type': 'WebSite', '@id': SITE + '#site', name: NAME, url: SITE, inLanguage: 'en-US', description: w.d, publisher: { '@id': SITE + '#org' } }, org);
  if (p.lesson) g.push({
    '@type': 'LearningResource', name: w.t, alternateName: p.name === w.t ? undefined : p.name, description: w.d, url, image: img, inLanguage: 'en-US', isAccessibleForFree: true,
    learningResourceType: 'Lesson plan', teaches: w.q, audience: { '@type': 'EducationalAudience', educationalRole: ['student', 'teacher'] },
    educationalAlignment: (map[p.path.slice(0, -1)] || ['', ''])[1].split(' ').filter(Boolean).map(c => ({ '@type': 'AlignmentObject', alignmentType: 'teaches', educationalFramework: /^CFII/.test(c) ? 'FAA Practical Test Standards' : 'FAA Airman Certification Standards', targetName: c })),
    dateModified: w.date, isPartOf: { '@id': SITE + '#site' }, publisher: org
  });
  const c = p.lesson ? [p.g === 'cfii' ? 'CFII lessons' : p.path.startsWith('lessons/') ? 'CFI ground lessons' : 'Maneuvers', p.g === 'cfii' ? '#cfii' : p.path.startsWith('lessons/') ? '#' + p.g : 'maneuvers/', w.t] : p.crumb;
  if (c) {
    const items = [['Home', SITE]]; for (let i = 0; i < c.length; i += 2) items.push([c[i], c[i + 1] !== undefined ? SITE + c[i + 1] : url]);
    /* a section of the home page is not a page of its own */
    g.push({ '@type': 'BreadcrumbList', itemListElement: items.filter(x => !x[1].includes('#')).map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}

function head(p, w) {
  const url = SITE + p.path, pic = 'assets/share/' + (p.card || p.image) + '.jpg';
  if (!fs.existsSync(path.join(ROOT, pic))) { errors.push(`${p.file}: no preview picture, run node tools/cards.js --only=${p.card}`); return ''; }
  const img = SITE + pic + '?v=' + hash(fs.readFileSync(path.join(ROOT, pic))).slice(0, 8), title = `${w.t} | ${NAME}`;
  return `<!-- seo -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(w.d)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:type" content="${p.lesson ? 'article' : 'website'}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(w.t)}">
<meta property="og:description" content="${esc(w.d)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(p.lesson ? `Title card of the lesson ${p.name}${p.air ? ', ' + p.air : ''}` : NAME + ': ' + w.t)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/share/icon-192.png">
<link rel="apple-touch-icon" href="/assets/share/apple-touch-icon.png">
<script type="application/ld+json">${ld(p, w, url, img)}</script>
<!-- /seo -->
`;
}

/* for readers and search engines that do not run JavaScript */
function plain(p, w) {
  const link = id => `<li><a href="/${id}/">${esc(words[id].t)}</a></li>`, row = map[p.path.slice(0, -1)] || [], twin = by[p.s + '-pa44'] || (p.g === 'me' && by['maneuvers/' + p.s.replace(/-pa44$/, '')]) || by['maneuvers/' + p.s + '-pa44'];
  const near = [...new Set([row[2], ...(row[3] || []), twin && twin.path])].filter(id => by[id] && words[id] && id !== p.path.slice(0, -1));
  return `<!-- seo:links -->
<noscript><div style="position:fixed;inset:0;z-index:99999;overflow:auto;padding:24px;background:#fff;color:#141a24;font:17px/1.6 system-ui,sans-serif"><p><a href="/">${NAME}</a></p><p><strong>${esc(p.name)}</strong></p><p>${esc(w.d)}</p><p>This lesson is a slide deck and needs JavaScript. Its slides:</p><ol>${p.slides.map(t => `<li>${esc(t)}</li>`).join('')}</ol><p>Related lessons:</p><ul>${near.map(link).join('')}</ul></div></noscript>
<!-- /seo:links -->
`;
}

(async () => {
  /* the home page builds its lesson cards with JavaScript: keep a copy of them in the page */
  let home = read('index.html');
  const strip = home.replace(/(<div class="grid" data-g="\w+">)[\s\S]*?(<\/div><\/section>)/g, '$1$2').replace(/(<div id="mangroups">)[\s\S]*?(<\/div><\/section>)/, '$1$2');
  const srv = await serve(), b = await browser(), pg = await b.newPage(); await pg.goto(srv.url, { waitUntil: 'load' });
  const cards = await pg.evaluate(() => ({ g: Object.fromEntries([...document.querySelectorAll('.grid[data-g]')].map(e => [e.dataset.g, e.innerHTML])), m: document.getElementById('mangroups').innerHTML }));
  await b.close(); srv.close();
  let full = strip.replace(/(<div class="grid" data-g="(\w+)">)(<\/div>)/g, (_, a, g, z) => a + cards.g[g] + z).replace('<div id="mangroups">', a => a + cards.m);
  if (!cards.m || !full.includes('steep-turns/')) errors.push('index.html: the lesson cards were not copied');
  write('index.html', full.replace(/href="((?:lessons|maneuvers)\/[\w-]+\/)index\.html"/g, 'href="$1"'), home);

  for (const p of pages) {
    const key = p.lesson ? p.path.slice(0, -1) : p.path, w = words[key];
    if (!w) { errors.push(`${p.file}: no entry "${key}" in tools/seo.json`); continue; }
    if (w.t.length > 46) errors.push(`${key}: title is ${w.t.length} letters, 46 at most`);
    if (w.d.length < 100 || w.d.length > 158) errors.push(`${key}: description is ${w.d.length} letters, 100 to 158`);
    for (const f of ['t', 'd']) { if (seen[f][w[f]] !== undefined) errors.push(`${key}: same ${f} as ${seen[f][w[f]]}`); seen[f][w[f]] = key; }
    const was = !CHECK || p.file !== 'index.html' ? read(p.file) : full.replace(/href="((?:lessons|maneuvers)\/[\w-]+\/)index\.html"/g, 'href="$1"');
    let t = was.replace(HEAD, '').replace(PLAIN, '');
    /* first time only: later, the first <title> left in the page belongs to a drawing */
    if (!HEAD.test(was)) t = t.replace(/<title>[^<]*<\/title>\n?/, '').replace(/<meta (?:name="description"|property="og:[^"]*")[^>]*>\n?/g, '').replace(/<link rel="icon"[^>]*>\n?/g, '');
    t = t.replace(/<html(?![^>]*lang)[^>]*>/, '<html lang="en">');
    const h = content(p.path ? t : JSON.stringify(all.map(x => [x.path, x.name]))); if (w.h !== h) { w.h = h; w.date = today; }
    const at = t.match(/<meta charset=[^>]*>\n?/); if (!at || at.index > 200) { errors.push(`${p.file}: no <meta charset> at the top`); continue; }
    t = t.slice(0, at.index) + at[0].trimEnd() + '\n' + head(p, w) + t.slice(at.index + at[0].length);
    if (p.lesson) { const e = t.search(/<body[^>]*>/), k = e + t.slice(e).indexOf('>') + 1; t = t.slice(0, k) + '\n' + plain(p, w) + t.slice(k).replace(/^\n/, ''); }
    write(p.file, t, was);
  }
  const extra = Object.keys(words).filter(k => !pages.some(p => (p.lesson ? p.path.slice(0, -1) : p.path) === k)); if (extra.length) errors.push('tools/seo.json has pages that do not exist: ' + extra.join(', '));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${SITE + p.path}</loc><lastmod>${(words[p.lesson ? p.path.slice(0, -1) : p.path] || {}).date}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  const old = f => fs.existsSync(path.join(ROOT, f)) ? read(f) : '';
  write('sitemap.xml', xml, old('sitemap.xml'));
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`, old('robots.txt'));
  write('tools/seo.json', '{\n' + Object.entries(words).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n', old('tools/seo.json'));
  console.log(`${pages.length} pages, ${stale.length} files ${CHECK ? 'out of date' : 'written'}, ${errors.length} errors`);
  if (CHECK && stale.length) console.log('  ' + stale.slice(0, 12).join('\n  '));
  errors.forEach(e => console.error('ERROR ' + e)); process.exit(errors.length || (CHECK && stale.length) ? 1 : 0);
})();

# Savary Lesson Plans

The website's source. The `main` branch is always the latest version.

- `index.html`: home page, with each lesson's slide count and search titles in the `data` block
- `lessons/`: ground lessons (slides are in `assets/js/`)
- `maneuvers/`: flight maneuver lessons, plus 15 instrument lessons the home page lists under CFII (slides are in each `index.html`)

The site is plain HTML with no build step. GitHub Pages publishes it at https://kyliansavary.github.io.

## Before each publish

Run `node tools/check.js` (needs Node and Playwright with Chromium; about a minute (or in halves: `--only=lessons/` and `--only=maneuvers/`), less on an idle computer). It opens all 127 lessons, 21 of them the Seminole versions, and walks every slide.

- Errors stop the publish (exit 1): script errors, missing files, broken links, slide counts or titles that do not match the home page. `node tools/titles.js` puts counts and titles right.
- Warnings do not: dated items past or near their date, main text under 20 px, slides over 150 words, slides with no source line. Add `--all` to list them.

Run `node tools/search-check.js` too after changing titles or search (a few seconds).
Run `node tools/seo.js` last: it writes the search titles, descriptions, link previews and `sitemap.xml` from `tools/seo.json`. `node tools/cards.js --only=<slug>` redraws a preview card.

`tools/dated-items.json` lists every dated chart, AIM, handbook and regulation date the lessons show, with lesson, slide and the day it expires. Update it when you change one, and go through it each chart cycle (every 28 days).

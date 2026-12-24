# Working on this site

- This repository (`kyliansavary.github.io`) is the only source for the website. Start every session from the latest `main`; never rebuild from a live site, a zip, or the retired repositories `savary-lesson-plans` and `tranquil-melomakarona-91f8dd`.
- GitHub Pages publishes `main` at https://kyliansavary.github.io. The two Netlify sites are old; ignore them. Keep the `.nojekyll` file: without it, folders starting with `_` are not served.
- Slide numbers from the owner mean the numbers shown in the deck's page counter.
- After removing slides, also update: the deck's roadmap slide, "next slide" and "slide N" references, jump buttons, speaker notes, and the lesson's `n` and `k` in the `data` block of `index.html`.
- Three CFII decks in `lessons/` remove slides in code: `cfii-b` has a `CUT` list of slide ids; `cfii-a` and `cfii-c` splice by original slide number just before `DECK.start()`. The page counter shows numbers after those cuts.
- Open the changed decks in a browser and check for errors before pushing.
- New or rewritten slides: push them to a branch and show the owner first. `main` publishes straight to the live site.
- The Seminole lessons are in `maneuvers/<slug>-pa44/`. Only `assets/js/se-me-toggle.js` links to them, so a link crawl misses them; include them in checks.
- Owner rules: do not remove or change slides or pictures in the Weather and Human Factors lessons (Weather may get added slides and fact fixes). Do not cite anything cancelled. Use FAA sources, the POH and Paragon only. If something is unclear, ask; do not guess.
- After pushing, compare the live site with `main`, then tell the owner what changed, the slide counts before and after, and the lesson link.

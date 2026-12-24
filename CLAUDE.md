# Working on this site

- This repository (`kyliansavary.github.io`) is the only source for the website. Start every session from the latest `main`; never rebuild from a live site, a zip, or the retired repositories `savary-lesson-plans` and `tranquil-melomakarona-91f8dd`.
- GitHub Pages publishes `main` at https://kyliansavary.github.io. The two Netlify sites are old; ignore them. Keep the `.nojekyll` file: without it, folders starting with `_` are not served.
- Slide numbers from the owner mean the numbers shown in the deck's page counter.
- After removing slides, also update: the deck's roadmap slide, "next slide" and "slide N" references, jump buttons, speaker notes, and the lesson's `n` and `k` in the `data` block of `index.html`.
- Three CFII decks in `lessons/` remove slides in code: `cfii-b` has a `CUT` list of slide ids; `cfii-a` and `cfii-c` splice by original slide number just before `DECK.start()`. The page counter shows numbers after those cuts.
- Open the changed decks in a browser and check for errors before pushing.
- New or rewritten slides: push them to a branch and show the owner first. `main` publishes straight to the live site.
- The Seminole lessons are in `maneuvers/<slug>-pa44/`. Only `assets/js/se-me-toggle.js` links to them, so a link crawl misses them; include them in checks.
- Home page sections (owner's choice, Dec 24, 2026): instrument knowledge and procedure lessons (clearances, departures, holding, approaches, lost comms and similar) are in CFII as one plain list, with no area headings or task codes on the cards (the owner asked for them to be removed); lessons flown as maneuvers (turns, climbs, descents, unusual attitudes, single-engine) stay in Flight maneuvers. The 15 moved lessons keep their `maneuvers/` addresses: in the `data` block they have `g` = `cfii`, `c` = the CFII task and `d` = `maneuvers`. When section sizes or slide titles change, update the counts in the header and section intros and the lesson's `k` titles.
- Owner rules: do not remove or change slides or pictures in the Weather and Human Factors lessons (Weather may get added slides and fact fixes). Do not cite anything cancelled. Use FAA sources, the POH and Paragon only. If something is unclear, ask; do not guess.
- After pushing, compare the live site with `main`, then tell the owner what changed, the slide counts before and after, and the lesson link.

## How the owner likes to work

Act as a senior website designer and editor.

1. Fetch `main` before every edit, and tell the owner the lesson's current slide count. If theirs differs, stop and sort that out first.
2. If a slide number or request is unclear, ask before editing.
3. Look for what a removal leaves behind (roadmaps, references, notes, counts) and fix it in the same edit.
4. Test in a browser, publish, then compare the live files with `main`. Say something is live only after that check.
5. Send a short receipt in plain words: what changed, slides before and after, and the link. Admit mistakes and anything not checked.
6. The owner asked, as a standing instruction (Dec 24, 2026), to "swarm everything, every time" for the best result. For each request, run agents in parallel: for example one per lesson, plus separate reviewers for facts and sources, leftovers from removed slides, and how the slides look. One session merges and publishes. A one-line fix has nothing to split, so just make it and check it.
7. The owner asked (Dec 24, 2026): "just tell me what the edits are and what you did each time. always verify the information is current and valid". After every edit, list each change in plain words (lesson, slide, before, after, source). Check on the day of the edit that every FAA document, AIM paragraph, regulation and chart date used is the current edition on faa.gov or ecfr.gov.

## The owner's reference documents

On Dec 24, 2026 the owner uploaded these and asked that they always be cross-checked for lesson plans and for any information given to them:

- Piper Pilot PA-28-181 POH, VB-2960, issued Nov 16, 2020, with Rev. 1 (Feb 17, 2021). This is the Pilot 100i.
- Garmin GNX 375 Pilot's Guide (GPS 175/GNC 355/GNX 375), 190-02488-01 Rev. B.
- Garmin GNC 255A/255B Pilot's Guide, 190-01182-01 Rev. E.
- Garmin G3X Touch Pilot's Guide for Certified Aircraft, 190-02472-00 Rev. B.
- Garmin G5 Pilot's Guide for Certified Aircraft, with the GFC 500, 190-01112-12 Rev. G.

Also use, as the owner asked (Dec 24, 2026): the current Aeronautical Information Manual, Basic, effective December 24, 2026, at https://www.faa.gov/air_traffic/publications/atpubs/aim_html/. The Pilot/Controller Glossary (Basic) and JO 7110.65CC have the same effective date. Check for a newer edition or change before relying on them. Printed page numbers moved in this edition; paragraph numbers mostly did not, so cite the paragraph first.

Rules for using them:

- Open the page and quote it; never give an airplane or avionics number from memory. If a document is not in the session, ask the owner to attach it.
- Never add these files, or long passages from them, to this repository. It is public and the documents are copyrighted.
- The Pilot 100i POH does not apply to the Seminole (VB-2636). The Seminole POH and the Paragon manuals were not in this upload; ask for them when a check needs them.

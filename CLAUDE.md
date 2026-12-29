# Working on this site

- Read `HISTORY.md` first: it records everything done so far, what was learned and what is still open. Add to it after every published change (owner's instruction, Dec 25, 2026: "remember everything you did").
- This repository (`kyliansavary.github.io`) is the only source for the website. Start every session from the latest `main`; never rebuild from a live site, a zip, or the retired repositories `savary-lesson-plans` and `tranquil-melomakarona-91f8dd`.
- GitHub Pages publishes `main` at https://kyliansavary.github.io. This is the only website to work on (owner's instruction, Dec 25, 2026): do not spend time on, or bring up, the old Netlify sites or the retired repositories unless the owner asks. Keep the `.nojekyll` file: without it, folders starting with `_` are not served.
- Slide numbers from the owner mean the numbers shown in the deck's page counter.
- After removing slides, also update: the deck's roadmap slide, "next slide" and "slide N" references, jump buttons, speaker notes, and the lesson's `n` and `k` in the `data` block of `index.html`.
- Three CFII decks in `lessons/` remove slides in code: `cfii-b` has a `CUT` list of slide ids; `cfii-a` and `cfii-c` splice by original slide number just before `DECK.start()`. The page counter shows numbers after those cuts.
- Open the changed decks in a browser and check for errors before pushing.
- New or rewritten slides: push them to a branch and show the owner first. `main` publishes straight to the live site.
- The Seminole lessons are in `maneuvers/<slug>-pa44/`. Only `assets/js/se-me-toggle.js` links to them, so a link crawl misses them; include them in checks.
- Home page sections (owner's choice, Dec 24, 2026): instrument knowledge and procedure lessons (clearances, departures, holding, approaches, lost comms and similar) are in CFII as one plain list, with no area headings or task codes on the cards (the owner asked for them to be removed); lessons flown as maneuvers (turns, climbs, descents, unusual attitudes, single-engine) stay in Flight maneuvers. The 15 moved lessons keep their `maneuvers/` addresses: in the `data` block they have `g` = `cfii`, `c` = the CFII task and `d` = `maneuvers`. When slides or titles change, run `node tools/titles.js` (rebuilds the search titles) and `node tools/titles.js --check`. Each maneuver belongs to one flight-order group in the `GROUPS` table of the home script; next and related lessons are in `assets/js/lesson-map.js`.
- Owner rules: do not remove or change slides or pictures in the Weather and Human Factors lessons (Weather may get added slides and fact fixes). Do not cite anything cancelled. Use FAA sources, the POH and Paragon only. If something is unclear, ask; do not guess.
- Shared tools (Dec 24, 2026): `assets/js/lesson-tools.js` (end panel, Continue, help card, Report a mistake through the owner's Google Form), `ground-kit.js` (controls of the ground lessons), `maneuvers/_flight/flight.js` (controls of the flight lessons), and `teach.js`, `read.js`, `handout.js`. `node tools/include.js` puts them in every lesson; raise the version number there when one changes. `node tools/check.js` runs before each publish; `tools/dated-items.json` lists everything that expires.
- Owner decisions (Dec 24, 2026): keep the original POH charts in IFR Cross-Country; that lesson uses a sample airplane, never a real tail number; Weather and Human Factors get the same buttons as other lessons but their slides, notes and pictures do not change; nothing in the lessons asks the student to answer, and there is no "Check yourself" page; keep Paragon's name and procedures.
- Teach / Study (Dec 25, 2026): on every lesson. The owner teaches from an iPad 90 percent of the time, so design and test for it first: 1180x735 (Safari, on its side), 1180x820 and 1024x690, with touch. New or changed slides must work in both views: run `node tools/teach-check.js --only=<lesson>` and look at them. Family rules are in `assets/js/teach-<family>.js` and `assets/css/teach-<family>.css`; corrections for one slide go in the lesson's `teach-rules` line.
- Owner decisions (Dec 25, 2026): the site is for everybody, students and instructors alike; do not show the owner's name or certificates; no student progress marks.
- After pushing, compare the live site with `main`, then tell the owner what changed, the slide counts before and after, and the lesson link.

- Owner's plan (Dec 29, 2026): the owner reviews every slide personally and says what to remove. Before each removal, check whether the slide is the only one in the lesson that covers an ACS or PTS element, and say so. After that comes a final review together: every lesson can be presented (Teach) and studied from (Study), every fact is current and from the FAA, and every ACS topic is covered.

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
- Seminole POH VB-2636, G1000, serial numbers 4496395, 4496397 and up, issued Nov 3, 2016, revised Oct 10, 2024 (Rev. 9). Uploaded Dec 24, 2026. The Pilot 100i POH does not apply to the Seminole. The Paragon manuals were not uploaded; ask for them when a check needs them.

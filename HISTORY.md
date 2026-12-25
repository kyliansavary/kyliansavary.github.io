# What has been done on this site

Read this with `CLAUDE.md` at the start of every session. Add a dated entry after each published change. This file is public: no airplane records, no personal details.

## Where things stand (Dec 25, 2026)

- 127 lessons, 4,417 slides: 22 CFI, 18 CFII, 66 maneuver lessons, and 21 of those again for the Seminole. `node tools/titles.js --check` confirms the numbers.
- Everything listed below is live.

## Dec 24, 2026

- Site moved to GitHub Pages in this repository.
- Slides the owner asked to remove were taken out of the instrument lessons, a slide on choosing an altitude was added, and leftovers (roadmaps, references, notes, counts) were fixed.
- Page counter and source line cleared on every maneuver lesson.
- Seven lessons reviewed and corrected against FAA sources, the POH and the Garmin guides.
- AIM page numbers and wording updated to the edition effective December 24, 2026.
- 15 instrument lessons moved from Flight maneuvers to CFII; CFII is one plain list with no area headings or task codes.
- "All lessons" button fixed on phones.
- Full review of the site written for the owner. Its plan was then carried out, below.

## Dec 24 to 25, 2026: the large update

- Home: search in any order, hyphens ignored, lesson names first, each matching slide linked, closest matches when nothing has every word; five certificate buttons; maneuvers in ten flight-order groups; Pilot 100i / Seminole switch; Continue where you left off.
- Every lesson: same keys (arrows, N, O, F, R, B, ?), no lost clicks, buttons clear of the slide, sound off at the start, end panel with next lesson, saved place, help card with Report a mistake (Google Form, filled with lesson and slide) and a one-page handout. Zooming on a phone no longer changes the slide.
- Phone reading view on all lessons: opens by itself on an upright phone; "Slides" goes back.
- Teach / Study switch (T; E for the full slide) on Steep Turns, Holding and Airspace only, as a trial. Each new lesson needs its own table in `teach.js` and a look at every slide.
- Weather and Human Factors: buttons only. Slides, notes and pictures unchanged.
- Seminole lessons: 59 corrections on 22 slides against POH VB-2636 Rev. 9. The main one: stall speeds in a bank come from Figure 5-5 (3,800 lb, flaps up: 62 KIAS at 30°, 71 at 45°, 87 at 60°), not from the square-root formula, which reads low.
- Three POH notes added: S-Turns 17 and Turns Around a Point 25 (below VMC both throttles retard, POH 3-12), Short-Field Landing 19 (scimitar blades use p. 5-33).
- IFR Cross-Country and Performance and Limitations use a sample airplane. The example call sign is N123G, from AIM 4-2-4.
- Runway Incursion: airport diagram labeled as an example, not for navigation; flap animation and clatter sound removed from the section slides.
- Verification page and maneuvers footer corrected to say what was really checked.
- New tools: `tools/titles.js`, `tools/check.js`, `tools/include.js`, `tools/dated-items.json`.

## Lessons learned

- "live" from one page is not proof. Compare every live file with `main`.
- Run `node tools/check.js --only=lessons/` and `--only=maneuvers/` at the same time, with `titles.js --check`; about a minute. "0 lessons opened" means nothing was tested.
- When a shared style changes, look at lessons of every engine: one rule for source lines once pushed the tables on Cross-Country slides 3 and 4 off the slide.
- Before saying something is gone, search for the content itself, not only for its name.

## Still open

- Not tested on a real phone, iPad, TV, Safari or paper printer.
- Report a mistake: no real report has been sent through the form yet.
- Seminole figures that come only from the Paragon PA-44 supplement are not checked; the manual was not supplied.
- Eight handouts cannot fit the whole procedure on one page; they say so and name the slide.
- Airworthiness Requirements slide 17: the inspection chart has "today" fixed at December 22, 2026; review it by January 1, 2027.
- Small older items: drawing labels run past the right edge on Flight Characteristics Demonstration 11, OEI Instrument Approach 2 and Precision Approach 2; title letters shuffle at the start of eight ground lessons.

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
- Teach / Study switch (T; E for the full slide) on Steep Turns, Holding and Airspace first, as a trial; on every lesson since the entry "Teach view on every lesson".
- Weather and Human Factors: buttons only. Slides, notes and pictures unchanged.
- Seminole lessons: 59 corrections on 22 slides against POH VB-2636 Rev. 9. The main one: stall speeds in a bank come from Figure 5-5 (3,800 lb, flaps up: 62 KIAS at 30°, 71 at 45°, 87 at 60°), not from the square-root formula, which reads low.
- Three POH notes added: S-Turns 17 and Turns Around a Point 25 (below VMC both throttles retard, POH 3-12), Short-Field Landing 19 (scimitar blades use p. 5-33).
- IFR Cross-Country and Performance and Limitations use a sample airplane. The example call sign is N123G, from AIM 4-2-4.
- Runway Incursion: airport diagram labeled as an example, not for navigation; flap animation and clatter sound removed from the section slides.
- Verification page and maneuvers footer corrected to say what was really checked.
- New tools: `tools/titles.js`, `tools/check.js`, `tools/include.js`, `tools/dated-items.json`.

## Dec 25, 2026: repairs from the second full review

The review scored the site 79 of 100. These are its bug fixes; its larger suggestions wait for the owner.

- Airspace 27, 35, 36, 37, 39: 11 figures were missing in the phone reading view. `data-sw` must hold the picture's address, not its number; `tools/check.js` now stops on this.
- Principles of Flight 11 and 27: gauge colors and limit labels now sit at their true place on the bar.
- Drawing labels moved off lines or back inside the slide: Principles 15, Airworthiness 21, Precision Approach 1, 2, 21, 25, 28, 30, 31, Holding 1, 6, 10, 13, 14, 15, 25, OEI Instrument Approach 1, 2, Flight Characteristics Demonstration 11. No wording or numbers changed.
- Airworthiness 17: "TODAY" is now "EXAMPLE DAY", so the chart does not go out of date.
- Teach view on a sideways phone: "More" sits beside the slide. The "?" button fits on phones 320 px wide and up.
- Search: W&B, stall recovery, engine failure, left turning tendencies, light gun signals and emergency procedures find the right lessons; the chosen airplane comes first; the Maneuvers page forgives typing mistakes and says when nothing matches. `node tools/search-check.js` tests this.
- Not a mistake: "RE 12-31-2026" in the sample endorsements is the wording of AC 61-65K. Leave it until the FAA changes the AC.

## Dec 25, 2026: search engines and link previews

Owner's choices: every lesson may be found on Google and Bing; only the site name is shown as the author; one designed card per lesson. The owner was not sure yet about a Share button, Google Search Console and an own web address, so none was added.

- Every page (137) has its own title, description, address tag, preview card, tab icon and the data search engines read. The words are in `tools/seo.json`. No slide, note or picture was changed; Weather and Human Factors only got the hidden tags.
- Preview cards are `assets/share/<slug>.jpg`, drawn by `node tools/cards.js` from each lesson's own drawing. `CROP` in that file says which slide the ground lessons use.
- New: `sitemap.xml`, `robots.txt`, `404.html` with a search box, `favicon.ico` (Google does not read an icon written inside the page).
- Five ground lessons (three CFII, two high-altitude) had their title outside the page head, where search engines may ignore it. Fixed.
- Home: the lesson links are now in the page itself, not only built by JavaScript. Maneuvers page: a list of the 21 Seminole lessons at the bottom, which no page linked to directly.
- Phone reading view: the lesson name is the page's main heading.
- After any change to titles, first slides or lessons: `titles.js`, `include.js`, `cards.js --only=<slug>` if the card changes, then `node tools/seo.js`; `node tools/seo.js --check` before each publish. A new lesson needs its own line in `tools/seo.json`.
- Google shows new titles only after it visits again, days to weeks; the position in the results cannot be promised.

## Dec 25, 2026: Teach view on every lesson

- The owner teaches from an iPad 90 percent of the time and asked for the Teach / Study switch on all lesson plans. It is now on all 127. No slide was added, removed or reworded; Study shows the same slides as before.
- `teach.js` divides a slide into parts by measuring it: large type, at most a few boxes at a time, the picture beside them. Steep Turns, Holding and Airspace keep the tables written by hand.
- Each lesson family has its own rules: `teach-flight` (flight lessons and Airworthiness), `teach-foi` (instructor topics, Night Operations), `teach-deck` (Pilot Qualifications, Cross-Country, Flight Controls, Performance, Principles), `teach-panel` (the three instrument decks, Oxygen, Pressurization) and `teach-air` (Weather, Human Factors, Runway Incursion, Visual Scanning).
- A lesson can correct single slides with one `teach-rules` line in its page (parts, hide, pic, svg and so on, listed at the top of `teach.js`).
- `node tools/teach-check.js --only=<lesson> --size=1180x735` walks a lesson in Teach and lists text that is lost, cut off, overlapping or too small. Lost lines are often captions that take turns in an animation: look before changing anything. 1180x735 is an iPad on its side in Safari, with the toolbar.
- Repairs made on the way: route table of IFR Cross-Country 35 (columns ran together); labels on the drawings of Steep Turns 1 and Chandelles 1; next and related lessons of Engine Failure After Liftoff (Pilot 100i) and Engine Failure Before VMC (Seminole), which pointed to the wrong airplane or order; the slide list said "AERO" for the knowledge slides; a quote box between steps was numbered like a step (Constant Rate Climbs and Descents 15, 16, 19, Constant Airspeed Climbs 18, Short-Field Landing in the Seminole 19).
- Twelve agents (five families, seven groups of flight lessons) looked at the slides; the checker walked all 127 lessons at 1180x820 and 1180x735, and the ground lessons at 1024x690. What it still lists is moving tapes, compass cards and paper tabs that run off the edge on purpose. Study was compared with the version before: the same.
- `include.js` keeps the `teach-rules` line in front of `teach.js`. Behind it, the corrections are silently ignored.
- Tested in Chromium with touch at iPad sizes, not on a real iPad.

## Dec 25, 2026: Weather 25

- The owner approved repairing the picture on Weather 25 (Gradient wind). The file was a cropped screenshot and no whole copy existed, so the same diagram was drawn again: `img/s019-full.avif`. Directions agree with FAA-H-8083-28B, sections 10.4 and 10.5; the handbook has no gradient wind figure. Text and notes did not change. The old file `img/s019.avif` is no longer used but still there.

## Dec 25, 2026: Steep Turns (Pilot 100i) 21 and 23

- ACS wording corrected: only the Private standard (FAA-S-ACS-6C, PA.V.A.S4) says "as specified by evaluator"; Commercial (ACS-7B) and CFI (ACS-25) say "Perform the Task in the opposite direction." Checked the same day against the PDFs on faa.gov. Slides 24 before and after; the Seminole lesson was already correct.

## Dec 25, 2026: first round of the design review

- `assets/js/pictures.js` (every lesson): a tap on a photo or chart opens it large and never turns the slide; the later pictures and fonts are fetched and held after the lesson opens, so an open lesson works without wifi. `<lesson>/img/files.json` lists the pictures and is written by `node tools/include.js`: run it after adding or removing a picture.
- "One-page handout" button on the first slide, at the end of the lesson and in the phone reading view. Searching handout, print or PDF says where it is.
- Home page: on phones each subject is one row that opens with a tap (about 19 screens before, 1.4 now); "Checked against FAA sources, December 2026" under the title; TPA and PPL are understood by the search.
- Certificate pages: lessons first, the FAA document at the bottom.
- Owner's choice: descriptions on the site say what the lessons are and which sources they use, and nothing else.
- No slide was added, removed or reworded: 4,417 before and after.

## Dec 26, 2026: Human Factors 1

- The name line on the title slide was removed, as the owner asked. Nothing else on the slide changed; 62 slides before and after.

## Dec 26, 2026: second round of the design review

- Owner's choice: CFI candidates come first on the home page. The opening line and the certificate buttons start with CFI and CFII.
- 13 new slides, 4,417 to 4,430. Objective, standard and risk slide(s) near the start and a "Key points" slide at the end: Flight Instruments 53 to 55, IFR Cross-Country 50 to 53, Regulations and Publications 32 to 34, Departure, En Route and Arrival 24 to 26, Instrument Flight Deck Check 19 to 21. Steep Turns (Pilot 100i) 24 to 26: common errors 7 to 13 (AFH p. 10-3) and "Key points". Quotes checked against FAA-S-8081-9E and FAA-S-ACS-8C.
- "Key points" on Steep Turns 26 is the pattern for the other flight lessons: copy that section, take both sentences from the slide named, add "key points" to the last roadmap leg. Only add it elsewhere after the owner approves it.
- Larger Study text, same words: Flight Instruments, Regulations and Publications, Endorsements, Oxygen, Pressurization. Labels inside drawings were not enlarged.
- Teach: a picture that no part shows at 75 percent or more of its Study width gets a last part of its own (`teach.js`; `"alone": false` or `true` in teach-rules). 47 slides gained a part.
- Still open: small pictures in Teach on Flight Instruments 16, 28, 36, 43; IFR Cross-Country 4, 26, 36, 46; Oxygen 22; Pressurization 6. The controls share the space, so each needs its own arrangement. Lesson times: waiting for the owner's own numbers.

## Dec 29, 2026: after the second round

- The second round went live (143 files compared). Four reviewers checked it: no wrong fact, quotation or page number on the 13 new slides. Small faults repaired:
  - Teach: a photo that came in late did not get its extra large part (`teach.js` measures again when it arrives).
  - Regulations and Publications: the handout printed an empty Objective.
  - IFR Cross-Country 53: "five factors" was labelled 91.177, which sets only minimum altitudes; the line now names the five factors. Slides 2 and 3: larger labels, wider number boxes, and plain cards on phones.
  - Overlapping labels: Flight Instruments 8, Oxygen 30, Pressurization 8, Endorsements 18.
  - Departure, En Route and Arrival 3 (spacing in Teach, notes) and 26 (notes); Instrument Flight Deck Check 2 (route labels) and 21 (notes).
- No slide added or removed: 4,430.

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
- Teach view: "More on this slide" still touches text on a 667x375 phone (Airspace) and on about a dozen slides at 1280x720.
- More drawing labels may touch lines; an automatic scan listed candidates in the six lessons repaired on Dec 25, not looked at one by one.
- Small older item: title letters shuffle at the start of eight ground lessons.
- Teach view, slides that stay small because the controls must stay with their read-outs: Flight Instruments 10, 30; IFR Cross-Country 15, 23, 29, 32, 36, 37; Regulations and Publications 10, 11, 22; Oxygen 6, 18, 20, 25, 29; Pressurization 5, 13, 14, 25, 28, 30.
- Spelling inside quotations, to compare with the original: Go-Around (Seminole) 22 "you my need", Emergency Equipment 33 "conduced", Maneuvering With One Engine Inoperative 26 "trapazoid".

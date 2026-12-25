# Turn 008 — The court front end

Phase 9 of `docs/PLAN.md`. Requirements: DS-1, DS-2, DS-3, DS-4, FR-5.1 to FR-5.4, NFR-5.

Read `AGENTS.md`, `SPEC.md` (v0.4, mainly §2 and §7), `docs/decisions/0012-court-front-end.md`, then `src/app/`, `src/components/` and `src/lib/view/`. Start with a short plan and end with the report described in `AGENTS.md`.

## Goal

A first-time visitor enters a dark medieval court, hears each participant introduce themselves in a role-playing-game dialogue box, then picks version 1 or 2 and starts the case. Every page shares that look. The back end is finished: do not touch it.

## Art direction

- **Original art only.** No likeness of any actor, and no logo, house emblem, throne, costume, creature or prop from the TV series. Use abstract heraldry and geometry.
- **Mood:** night in a stone hall. Near-black warm brown stone, candle gold, parchment text, and one deep wax red. Depth comes from layered gradients, an arched window, columns and a soft candle glow. It should feel like the title screen of a good game, not a web form with a dark background.
- **Fonts** through `next/font/google`: `Grenze Gotisch` for headings and names, `Alegreya` for all reading text. Body text at least 17 px, comfortable line height.
- **Figures are the court's own officers**, not portraits of the people in the case. The 4 advocates are the Shield, the Book, the Sun and the Spear; each argues one part. Their look must not resemble the person whose part they argue: no fur cloak, no silver hair, no dragon, no wolf, no lion, no helmet.
- **Drawing:** one reusable SVG component draws a robed, hooded, faceless figure from the waist up, with the face in shadow. Each participant changes the robe colour, the silhouette (hood shape, shoulders, collar) and the emblem on the chest, so all 8 are easy to tell apart. Give them real shading: folds, rim light from the candle side, a shadowed hood. Emblems:
  - Herald: a horn. The Shield (`jon-snow`): a plain round shield. The Book (`tyrion-lannister`): an open book. The Sun (`daenerys-targaryen`): a simple sun disc. The Spear (`grey-worm`): one upright spear.
  - Judge A: a plumb line. Judge B: a balance. Judge C: a ring of seven dots.
  - The 3 judges share a formal look (tall collar, same cut), so they read as one bench. None of them looks better or worse than another.
- **Motion:** candle flicker, figure fades and rises when it speaks. Only opacity and transform. With `prefers-reduced-motion`, no motion and no typewriter effect.
- One dark theme. Remove the light and dark variables. Text contrast at least 4.5:1 (muted text too).

## Do

1. **`src/lib/view/intro.ts`:** the introduction as typed data: an ordered list of `{ speaker, name, role, lines }`. Use the text under "Script" word for word.
2. **Home page:** one client component with 3 steps, `title`, `intro` and `choice`, in full-height scenes.
   - **Title:** heading "The Final Judgment", under it "The Tribunal of Case TRB-JS-001", then "Four advocates argue. Three judges rule alone. The final judgment is yours." Primary button "Enter the court". Links "Skip to the case" and "Past runs".
   - **Introduction:** the speaker's figure stands large in the hall. Across the bottom is a framed dialogue box with a name plate, the role, and the line, revealed letter by letter. Buttons: "Back", "Continue" and "Skip to the case". Pressing Continue, or clicking the box, while a line is still appearing shows the whole line; the next press moves on. Enter and Space work through the focused Continue button; do not add a global key handler that breaks other controls. Show the progress as "3 of 9". Under the box show a small row of the 8 figures with the current one lit.
   - Screen readers get each full line at once in a polite live region, not letter by letter.
   - **Choice:** the hall dims and the introduction stops. Heading "Choose how the court is formed". Two large cards that are real radio buttons, side by side (stacked on phones), version 1 selected. Card titles are the exact existing lines `VERSION_1_LINE` and `VERSION_2_LINE`. Version 1 shows 7 identical seals; version 2 shows 7 seals of different colours. Then a closed `<details>` "Read or edit the charge sheet" with the existing text area, then the button "Start the tribunal". Link: "Hear the introduction again".
   - Keep all existing behaviour of `home-form.tsx`: the problems list as an alert (open the charge sheet when it is rejected), the user's text kept, disabled while submitting, server errors.
   - Move focus to the new step's heading (or the Continue button in the introduction) when the step changes.
3. **Run page:** the same content, order and words as now, restyled as a court record.
   - Each judge's column has the judge's figure and its verdict as a stamped panel. Both verdict values get the same size, colour and weight (FR-5.4). Columns stay A, B, C.
   - Each advocate card has a small figure; the participant's name from the case stays the heading. Defence and prosecution look equally strong.
   - Waiting, running, not run and failed keep their words. While an agent runs, its figure is lit; while it waits, dimmed. A failed agent keeps its red-bordered box and never looks like a verdict.
4. **Past runs, unknown run, load error, header:** the same look. The header's "The Tribunal" links home.
5. **Tests:** `intro.ts` has 9 entries in the order below, covers all 7 agent keys once, and contains neither verdict value; no file in `src/lib/prompts` or `src/lib/runs` imports it. Put any step or typewriter logic that can be pure in `src/lib/view/` with tests. Keep all existing tests.
6. Set `agentRules: false` in `next.config.ts` if this Next.js version supports it, so `next dev` stops editing `AGENTS.md`.

## Script

1. The Herald, "Voice of the court": "Welcome, traveller. Tonight this court hears the case of Jon Snow." / "After the fall of King's Landing, he killed Daenerys Targaryen on purpose. No one here disputes that." / "The question is whether he was justified, judged by what he knew at that moment."
2. The Shield, "Defence, argues as Jon Snow": "I am the Shield. I argue the part of Jon Snow, the accused." / "He loved her, and he had sworn loyalty to her. I will tell this court why he acted."
3. The Book, "Defence, argues as Tyrion Lannister": "I am the Book. I argue the part of Tyrion Lannister, who warned Jon that she was a danger to others." / "I will ask the court to weigh what might have come next."
4. The Sun, "Prosecution, argues as Daenerys Targaryen": "I am the Sun. I argue the part of Daenerys Targaryen, who freed enslaved people and fought the Army of the Dead." / "She was given no trial and no warning. Tonight she is heard."
5. The Spear, "Prosecution, argues as Grey Worm": "I am the Spear. I argue the part of Grey Worm, who served her." / "She was not attacking Jon when he struck. I ask this court for justice."
6. Judge A, "Duty and Right": "I am Judge A. I ask whether an act follows a rule that everyone could live by."
7. Judge B, "Harm and Liberty": "I am Judge B. I ask what harm was prevented, what harm was caused, and to whom."
8. Judge C, "Power and Responsibility": "I am Judge C. I ask how power was used, and who must answer for it."
9. Herald, "Voice of the court": "Each judge rules alone and never sees the others' rulings. Their verdicts are never combined." / "One choice is yours before we begin. How shall this court be formed?"

## Do not

- No change to `src/lib/runs`, `src/lib/prompts`, `src/lib/llm`, `src/lib/schemas`, `src/db`, `src/app/api` or `assets/`.
- No new package, no image or audio file, no JavaScript source file, no login, no saved preferences.
- No count or summary of verdicts anywhere.
- Do not start a real run: it costs money. Do not edit protected files.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed, and no page scrolls sideways at 375 px.

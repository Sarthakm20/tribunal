# Turn 010 — Read-only charge sheet, seats with signs, throne room

Phase 10 of `docs/PLAN.md`. Requirements: FR-1.1, DS-1, DS-2, DS-3, FR-5.4, NFR-5.

Read `AGENTS.md`, `SPEC.md` (v0.5, §4 and §7), decisions 0012 and 0013, then `src/components/`, `src/app/page.tsx`, `src/app/globals.css` and `src/lib/view/intro*.ts`. Start with a short plan and end with the report described in `AGENTS.md`.

## Art rule

All art is original SVG and CSS in the existing palette. Do not model anything on the TV series: no throne made of swords or blades, no dragon, wolf, lion or other house animal, no costume, hair, face or setting from it. No person in the drawings is a portrait of anyone in the case.

## Do

1. **Read-only charge sheet.** Replace the text area with the charge sheet as readable text inside the same closed `<details>`, now titled "Read the charge sheet". Show it as a document: headings, paragraphs and bullet lists made from the Markdown by a small pure function in `src/lib/view/` with tests (headings, bullets and paragraphs only; every line of the source must appear; never use raw HTML). It cannot be edited. Start sends the original text exactly as loaded, character for character. Keep the problems list, the version choice and all other behaviour. Remove code that only served editing.

2. **Seats with signs.** On the run page, "The four arguments" keeps its headings, order and words, and each advocate card gets a carved seat: the figure large (about 9 rem tall on desktop) in an arched alcove, with a hanging sign above it reading "For Jon Snow", "For Tyrion Lannister", "For Daenerys Targaryen" or "For Grey Worm". The name comes from the roster, not from typed text. The defence and prosecution sides are equally strong and mirror each other. The participant's name stays the card's heading. In the introduction, show the same sign above the figure while an advocate speaks; keep the name plate and script as they are.

3. **More human figures.** Keep the 8 officers, their colours, emblems and faceless shadowed hoods. Add sleeves and simple hands: the Shield rests both hands on a round shield's rim, the Book holds an open book, the Sun holds a small sun disc on a staff, the Spear holds an upright spear, the Herald holds a horn, and the 3 judges fold their hands in the same pose. Add cloth weight: overlapping folds, a belt or clasp, a soft hood edge. The figure must still read clearly at 2.6 rem in the small row; leave details out there if needed. Judges keep the same cut and pose so none looks better than another.

4. **Throne room.** Behind the title and choice steps, replace the plain hall with a grand throne room: a wide stepped dais; an empty throne of plain carved stone with a high rounded back, a carved ring of seven dots and a dark red cushion; tall arched windows on both sides; rows of columns in perspective; two long banners in dark red and gold with only the app's own seal (a diamond inside a circle); candle stands and soft light on the floor. The title text must stay easy to read over it (contrast at least 4.5:1), and the throne must be visible, not hidden behind the text or the button. The choice step dims it.

5. **Opening scene.** During the Herald's first speech (1 of 9), show a wide scene in place of the lone figure: the throne room, the empty throne at the back, three hooded judges on a raised bench, and in front a kneeling or standing accused person seen from behind, head bowed, wrists in chains, in a plain grey tunic with short plain hair. One shaft of light falls on the accused. Over the scene, the words "Was it justified?" in the heading font. Give the scene a short text alternative. From speech 2 on, the introduction works as now.

6. **Fit.** The title and introduction still fit one screen without scrolling at 1280x720, 1024x768 and 375x812, and the dialogue box keeps its height and button position for all 9 speeches. No page scrolls sideways at 375 px. Motion stays opacity and transform only, and off with `prefers-reduced-motion`.

## Do not

- No change to `src/lib/runs`, `src/lib/prompts`, `src/lib/llm`, `src/lib/schemas`, `src/lib/charge-sheet`, `src/db`, `src/app/api` or `assets/`.
- No new package, image file or JavaScript source file. No real run. No protected file. Keep all tests that still apply.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed.

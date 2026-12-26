# Turn 013 — Realistic comic-book drawing

Phase 11. Requirements: DS-1, DS-2, NFR-5. Presentation only.

Read `AGENTS.md`, `docs/decisions/0014-comic-book-court.md`, `docs/turns/012.md`, then everything in `src/components/people/`, `figure.tsx`, `entrance-cover.tsx`, `throne-room.tsx`, `opening-scene.tsx`, `court-home.tsx`, `src/app/globals.css`. Start with a short plan and end with the report described in `AGENTS.md`.

The owner finds the figures better but still too much like flat cartoon mascots. They want the drawing quality of a modern American action comic: realistic adults, angular faces, heavy blacks, dramatic poses.

## Hard limits

- **No agent run.** Never send a POST to any `/api` route and never press "Start". The API key is disabled.
- **Original people only.** Keep the 8 people of turn 012: same names, sex, age, skin, hair, clothes, colours and props. Never move any of them toward a character or actor from a TV series, film or existing comic. Do not reproduce the layout of any existing cover or poster.
- No back-end file, no new package, no protected file. Keep all tests, the `Figure` props and the three states.

## Look at your work

As in turn 012: render to HTML, `node tools/shot.mjs`, open the PNG with Read, improve. At least 6 rounds for the people (480 px and 64 px) and 3 for the entrance. Start with one person (the Spear), get that face right, then carry the method to the others. Delete temporary files at the end. Do not run `next dev`.

## 1. What makes the present figures look like mascots, and the fix

- **Proportions:** heads are too big and round-shouldered bodies too small. Use real adult proportions: shoulders about 2.6 head-widths for men and 2.2 for women, a neck with visible neck muscles and collarbones where clothes allow, arms with an elbow and a forearm instead of tubes.
- **View:** everyone faces front. Draw heads in three-quarter view, chin slightly down, eyes looking out from under the brows. Defence turns to its right, prosecution to its left. Far eye narrower, nose breaking toward the far cheek. The judges look down from the bench, all three at the same angle.
- **Faces:** built from planes. Angular jaw and cheekbones; brow ridge casting a solid black shadow over the upper eye; eyes small (about a fifth of the face width each), with a heavy upper lid; nose as a side plane with nostril shadow, no outline down both sides; mouth as a thin broken line with a shadow under the lower lip; creases for age.
- **Ink:** spot blacks under the jaw, in the hair, in clothing folds and on the shadow side, about a fifth of each figure. Feathered hatching (groups of 4 to 8 tapering strokes) where light turns to shadow. Contours vary from hairline to heavy, as filled shapes. No even outline around everything.
- **Colour:** base, two shadow steps and one highlight, muted and natural; warm light from the left, cold rim on the right.
- **Hair:** masses made of many tapering locks with black gaps and thin highlights, no helmet shapes.
- **Clothes:** folds that follow the pose, seams, stitching, worn leather, metal with hard reflections.
- **Hands:** separate fingers with knuckles, really gripping the prop.

## 2. The entrance

An original group composition with depth: the four advocates overlap in a tight wedge, waist up, at different heights and turned as above, two leading and two half a step behind; the judges loom large and cold behind them, drawn in blue-black with only the lit half of each face showing; the court window and snow behind. Strong diagonal light. The courtroom behind is simpler and darker than the people so they stand out. All seven faces stay completely visible at 1280x720, 1440x900, 1024x768 and 375x812, no text covers a face, and nothing scrolls.

## 3. The room and the rest

Give the courtroom the same treatment: deeper blacks, hatching in the vaults, worn stone, less flat blue. The accused in the opening scene stays anonymous and seen from behind, with realistic proportions. Judges A, B, C keep equal size and finish, in that order. Simplify for `detail={false}`.

Keep the page fast: the title page's HTML stays under 600 kB uncompressed.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed, and you have looked at every screen listed above.

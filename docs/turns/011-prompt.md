# Turn 011 — Fit the opening scene

Phase 10. Requirements: DS-1, DS-2, NFR-5.

Read `AGENTS.md`, `docs/turns/010.md`, then `src/components/opening-scene.tsx`, `throne-room.tsx`, `court-home.tsx`, `seat.tsx` and `src/app/globals.css`. Start with a short plan and end with the report described in `AGENTS.md`.

## Fix exactly these

1. **Opening scene on wide windows.** At 1280x720 the scene's box is about 1018 x 318 px (ratio 3.2), and `slice` crops the 800 x 450 drawing top and bottom, so the throne and the accused disappear. Make a wide composition for wide boxes and keep the present one for narrow boxes (phone box: about 338 x 285). In the wide one, use a viewBox of about 1440 x 450 that shows everything at full height without cropping: the room fills the width, the empty throne stands complete and visible above and behind the bench, the 3 judges sit at the bench, the accused is complete in front and larger than now (about a third of the scene's height), and nobody covers another. The words "Was it justified?" must not cover the throne: in the wide version put them at the left third, on two lines if needed; on the phone keep them on top but move the throne down so it stays visible. Share the drawing parts between the two; do not duplicate them. At any size in between, the accused, the 3 judges and the throne must be completely visible. Only one of the two may be exposed to screen readers.
2. **Title screen figures.** Remove the row of 8 tiny figures from the title screen (the introduction keeps its own row).
3. **Small text.** Balance the title sentence so no single word stands alone (`text-wrap: balance`). Every seat sign fits its name on one line at all widths, so neighbouring seats start at the same height.

## Do not

No other change. All art stays original. No back-end file, no new package, no real run, no protected file. Keep all tests.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed.

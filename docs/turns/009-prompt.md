# Turn 009 — Polish of the court front end

Phase 9. Requirements: DS-1, DS-2, FR-5.1, FR-5.4, NFR-5.

Read `AGENTS.md`, `docs/turns/008.md` (the problems found in the browser), then `src/components/` , `src/app/globals.css` and `src/lib/view/intro-flow.ts`. Start with a short plan and end with the report described in `AGENTS.md`.

## Fix exactly these

1. **The introduction fits in one screen** without vertical scrolling, for every speaker including the Herald's 3 lines, at 1024x768, 1280x720 and 375x812 (header included). Use the dynamic viewport height: the figure takes the space that is left and may shrink; the dialogue box sits at the bottom, compact, with the progress on the same row as the buttons. The figure's hood and emblem stay visible above the box. The box keeps one height for all speakers at a given width, so buttons do not jump. On windows shorter than 600 px, scrolling is fine. The title and choice screens must not be 1 px taller than the window.
2. **Figure rim light:** the clip at x=112 leaves cut horizontal strokes at the neck. Draw the light only along the outer left edge of the hood and shoulders, as open paths, with no line across the neck. Also centre the horn emblem and make it read clearly as a horn.
3. **Readable capitals:** keep `Grenze Gotisch` only for the page titles, section headings, name plates and buttons. Set in bold `Alegreya`: the version card titles, the judge and advocate names on the run page, the "Question" label, the case id links in past runs, and the verdict. Both verdict values keep the same style.
4. **Aligned verdicts:** from the 3-column width up, the 3 verdict panels start at the same height whatever the length of the name or model id (for example with subgrid). Same for the state boxes.
5. **Dialogue box click:** a click on the box completes the line, and when the line is complete it moves on, exactly like Continue. Clicks on the buttons inside must not count twice. Selecting text must not move on. Update the tests.
6. **Phone:** the 7 seals fit on one row and the 8 small figures fit on one row at 375 px. The `<details>` arrows sit inside their boxes on every page.

## Do not

No other change. No back-end file, no new package, no real run, no protected file. Keep all tests.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed.

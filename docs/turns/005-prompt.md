# Turn 005 — Interface

Phase 6 of `docs/PLAN.md`. Requirements: FR-1.1, FR-1.2 (display), FR-2.5 (display), FR-4.8, FR-5.1 to FR-5.4, DS-1 to DS-4, NFR-5.

Read `AGENTS.md`, `SPEC.md` (§5.3, §5.4 and all of §7), and the routes and services from turn 004. Start with a short plan and end with the report described in `AGENTS.md`.

## Goal

The pages of SPEC §7. A stranger should know what to do next without instructions, and should never mistake a failure for a ruling.

## Do

1. **Home `/`**: heading, the two-sentence explanation already there, the line "Version 1: one LLM plays all 7 participants", the charge sheet editor (a labelled textarea preloaded with the exact TRB-JS-001 text), one primary button **Start the tribunal**, a link **Past runs**. Remove "coming soon".
   - While submitting: the button is disabled and says "Starting…".
   - Invalid sheet: every problem listed above the button, announced to screen readers, text kept, button usable again.
   - Server or database problem: its plain message in the same place. No run page is opened.
2. **Run page `/runs/[id]`**, in the order of SPEC §7.2:
   - Header: case ID, the Question, version line with the model name, run status ("Running", "Complete — 3 separate rulings", "Run failed" with which agent failed and why).
   - Three rulings side by side from 768 px, stacked below that, always A, B, C. Each column has the judge's name and "based on", then its state or its ruling: verdict, main principle, reasons with facts, strongest objection and answer, doubt.
   - Both verdict values use identical styling: no green, red, ticks or crosses.
   - The FR-5.3 sentence, word for word, right under the rulings.
   - Four arguments under the headings Defence and Prosecution: position visible, the rest on expand.
   - The charge sheet as submitted, collapsed.
   - "For reviewers", collapsed: per agent, status, model requested, model reported, attempts, busy waits, timings, the exact messages sent and the raw output. Load it with `?detail=1` only when opened.
   - Every row of SPEC §7.4, with that wording. A failed agent is a bordered box headed "Failed" with the reason, and must look clearly different from a ruling.
   - "Run again" on a finished run creates a new run with the same charge sheet.
3. **Driving the run** (client side): start all `pending` advocates in parallel; when all 4 are `ok`, start all `pending` judges in parallel; poll `GET /api/runs/[id]` every 2 seconds while running and stop when finished. Reopening the page resumes pending agents. React strict mode and double renders must not start duplicate requests from one page (the server also guards this). If polling fails, say "Connection lost. Trying again." and keep trying; do not mark agents failed because of it.
4. **Past runs `/runs`**: newest first: date, case ID, version, status, and for complete runs the three verdicts labelled Judge A, Judge B, Judge C. No counts of verdicts. Empty state per §7.4.
5. Unknown run id: "No run with this id" and a link home.
6. Put the display decisions (which state an agent shows, its text) in pure functions with tests: every row of §7.4, "not run" naming the failed advocate, a failed agent never yielding a verdict, columns always A, B, C whatever order the data arrives in.
7. Model output is rendered as plain text, never as HTML.
8. Accessibility: semantic headings, visible keyboard focus, status changes in a polite live region, readable contrast in light and dark. Page works at 375 px with no sideways scrolling, including the reviewer section.

## Design direction

A quiet, readable court record: generous spacing, one accent colour for actions, clear type hierarchy, system fonts. The verdict is the largest text in each column. No decoration, images, emoji or animation beyond a simple "in progress" cue.

## Do not

- No version chooser, settings, delete, or retry of a single agent. No new dependencies. Do not edit protected files.
- No text anywhere that counts, combines or compares the verdicts.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed with no environment variables set, and the tests in step 6 exist.

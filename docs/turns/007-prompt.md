# Turn 007 — Version 2: seven participants, seven LLMs

Phase 8 of `docs/PLAN.md`. Requirements: FR-2.7, FR-2.8, FR-2.9, DS-1, DS-2, DS-3.

Read `AGENTS.md`, `SPEC.md` (v0.3), `docs/decisions/0008-*.md` and `0011-seven-models.md`, then `src/lib/models.ts`, `src/lib/runs/`, `src/lib/view/`, `src/components/` and `src/app/`. Start with a short plan and end with the report described in `AGENTS.md`.

## Goal

The user can run the case in either version. The only behaviour that differs is which model each participant uses. Prompts, order, isolation, formats, failure rules and pages stay the same.

## Do

1. **Models:** in `src/lib/models.ts`, add the 7 ids of decision 0011 and make `modelFor("seven-models", key)` return them. Remove the "not available yet" error. Version 2 does not read `TRIBUNAL_MODEL`. Version 1 does not change.
2. **Creating a run (FR-2.9):** `POST /api/runs` takes `{"chargeSheet": "...", "version": "one-model" | "seven-models"}`. A missing or unknown version is a 400 with a plain message and creates no run. `createRun` takes the version as an input.
3. **Home page:** a labelled group of two radio buttons above the start button, with these exact labels, version 1 selected:
   - "Version 1: one LLM plays all 7 participants"
   - "Version 2: 7 LLMs, one for each participant"
   Remove the separate version line this replaces. Keep the choice when the charge sheet is rejected. Disable it while submitting.
4. **Run page:** the version line uses the same words as the home page. Version 1 names its model in the header, as now. Version 2 shows "Model: <id>" with each judge and each advocate in every state (waiting, running, failed, not run, done), using the requested model. "Run again" keeps the version.
5. **Past runs** already names the version. Keep it.
6. **Tests:** version 2 gives 7 different ids and equals the decision's list; version 1 still gives one id for all 7; a version 2 run stores 7 different requested models and each call uses its own participant's model, including on the format retry and after a busy wait; missing and unknown versions are rejected without creating a run; the display functions for both versions. Update existing tests that create runs.

## Do not

- No model picker, no per-agent settings, no fallback model, no comparison between versions, no new dependencies.
- No database change: the schema already holds everything.
- Do not edit protected files.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed.

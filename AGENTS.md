# AGENTS.md — context for the coding agent

You are the coding agent (the **builder**) building **the Tribunal**. Read this file and `SPEC.md` before you change anything. `SPEC.md` is the contract; this file tells you how to work in this repository. If the two ever disagree, `SPEC.md` wins — say so in your report.

This file is written for the builder session that receives a turn prompt. The operator, who prepares turns, commits, and verifies, follows `docs/PROCESS.md`.

Last updated: 2026-12-27 (before turn 012: comic-book court, decision 0014).

## What the project is, in four lines

A web app. A user submits a charge sheet (a Markdown document in a fixed format). 4 advocate agents argue the case separately, then 3 judge agents each rule **alone** on the charge sheet plus the 4 arguments. The app shows the 3 verdicts **side by side and never combines them**. If any agent fails, the app shows a failure, never a verdict.

There are **two versions** in one app. In version 1 (`one-model`) the same LLM plays all 7 participants. In version 2 (`seven-models`) each participant is a different LLM. Only the mapping from (version, agent) to a model differs. Both are built (decision 0011). The two never share a run, and nothing compares their verdicts.

## Rules you must never break

1. **Never merge verdicts.** No majority, count, tally, average, "overall", "consensus", or summary across judges — not in the UI, not in API responses, not in the database, not in variable names. Judges always appear in the order A, B, C. (SPEC FR-5.x)
2. **Never show a judge another judge's ruling.** The judge prompt builder takes the charge sheet, that judge's profile, the 4 advocate outputs, and the format — nothing else. Every agent call is a separate request with a fresh message list. (FR-2.x)
3. **Never invent a verdict.** No default value, fallback, placeholder, or guessed verdict anywhere. When an agent fails, its status is `failed` and the UI says so in plain words. (FR-4.x)
4. **Never edit `assets/`.** It holds the course's case text, copied word for word. Load it; do not paraphrase or "improve" it. Extra prompt instructions go in `src/lib/prompts/` where they are visible and tested.
5. **Never put secrets in code, logs, tests, or commits.** Keys come from environment variables only (`OPENROUTER_API_KEY`, `DATABASE_URL`). Do not create or edit `.env` files with real values.
6. **Build only what the turn asks for.** Do not add features, settings, controls, pages, or dependencies the turn prompt and SPEC do not call for. If you think something is missing, write it under "Questions" in your report instead of building it.

## Stack (decided — do not change without being asked)

- Next.js (App Router) with TypeScript in strict mode, deployed on Vercel
- OpenRouter Chat Completions API over `fetch` (no LLM SDK), base URL `https://openrouter.ai/api/v1`
- Postgres on Neon, Drizzle ORM, `postgres` driver (postgres-js); PGlite for database tests
- Zod for every schema (charge sheet sections, advocate output, judge output, API bodies)
- Vitest for tests; Tailwind CSS for styling
- npm as the package manager; Node 20+

## Repository layout

```
AGENTS.md            this file (the context file)
SPEC.md              the specification — requirement IDs FR-, DS-, NFR-
assets/              case text, read-only (charge sheet, 4 advocates, 3 judges, 2 output formats)
docs/decisions/      decision records (why things are the way they are)
docs/turns/          one record per agent turn: prompt, plan, changes, verification
docs/PROCESS.md      how turns are run and committed
src/                 application code (created from turn 1)
  app/               Next.js pages and API routes
  lib/assets/        loading and parsing files from assets/
  lib/charge-sheet/  charge sheet parser and validation (SPEC §4)
  lib/schemas/       Zod schemas for agent outputs (SPEC §5.2)
  lib/prompts/       prompt builders, one per role
  lib/llm/           OpenRouter client behind an interface (so tests use a fake)
  lib/runs/          run orchestration and status derivation
  db/                Drizzle schema and queries
tests/ or *.test.ts  Vitest tests, next to the code they test
```

Create folders as turns need them; do not create empty ones in advance.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Vitest, run once (not watch mode) |

Before you finish a turn, run `npm run typecheck`, `npm run lint`, and `npm test`, and report the result honestly. If something fails and you cannot fix it within the turn, say so — do not delete or skip the test.

## Conventions

- Small modules with one job each. Pure functions for parsing, validation, prompt building, and status derivation, so they can be tested without a network or database.
- The LLM client is an interface (`LlmClient`) with a real OpenRouter implementation and a fake for tests. Tests never call the network.
- Errors carry plain-language messages a user can read (they are shown in the UI per SPEC §7.4).
- Agent keys are exactly: `jon-snow`, `tyrion-lannister`, `daenerys-targaryen`, `grey-worm`, `judge-a`, `judge-b`, `judge-c`.
- Verdict values are exactly `"JUSTIFIED"` and `"NOT JUSTIFIED"`.
- The interface is TypeScript (`.tsx`) with original art: no likeness, logo, emblem or prop from the TV series (decision 0012). The style is inked comic-book art (decision 0014).
- UI text is plain and short. No emoji. Both verdict values get the same visual weight.

## How each turn works

The operator gives you one turn prompt at a time (saved in `docs/turns/NNN-prompt.md`). For each turn:

1. Read `AGENTS.md`, `SPEC.md`, and the files the prompt names.
2. **Start your answer with a short plan**: the files you will create or change, and the requirement IDs you are implementing.
3. Make the changes.
4. Run typecheck, lint, and tests.
5. **End with a report** in this shape:

```
## Report
Implemented: <requirement IDs>
Files changed: <list>
Checks: typecheck <pass/fail>, lint <pass/fail>, tests <N passed / M failed>
Not done / deviations: <anything you skipped or did differently, and why>
Questions: <anything the spec left unclear>
```

Do not run `git commit`, `git push`, or change git config — the operator commits before and after every turn. Do not edit `SPEC.md`, `AGENTS.md`, `docs/`, or `assets/` unless the turn prompt says to.

## Change log

| Date | Change |
|---|---|
| 2026-12-21 | First version: project summary, the 6 rules, stack, layout, commands, conventions, turn protocol. |
| 2026-12-21 | Builder changed from OpenCode to Claude Code (decision 0007). Wording made tool-neutral; added who this file is for. `CLAUDE.md` imports this file, so it stays the single context file. Rules unchanged. |
| 2026-12-27 | Comic-book court (0014): original people with faces, no hoods. The 6 rules are unchanged. |
| 2026-12-26 | The charge sheet is read-only on the page (0013). The 6 rules are unchanged. |
| 2026-12-26 | Court front end (0012): original art only, TypeScript only. The 6 rules are unchanged. |
| 2026-12-24 | Version 2 may now be built (0011). Rules unchanged. |
| 2026-12-24 | Added the two versions (0008) and changed the database driver (0009). Rules unchanged. |

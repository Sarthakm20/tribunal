# Build plan

Phases and turns. Status is updated as each turn lands; the turn records in `docs/turns/` hold the detail.

| Phase | Turn | Goal | Requirements | Target | Status |
|---|---|---|---|---|---|
| 0. Setup | — | Public repo and a working coding agent | — | 21.12 | Done. OpenCode with free models for turn 001 (0005, 0006); builder switched to Claude Code for turn 002 on (0007) |
| 1. Foundation | — | `SPEC.md`, `AGENTS.md`, case assets, decision records, process docs | — | **22.12 12:00 checkpoint** | Done |
| 2. Skeleton | 001 | Next.js + TypeScript + Tailwind + Vitest + ESLint; scripts from AGENTS.md; a home page that says what the Tribunal is | NFR-2 | 22.12 | **Done**, accepted (`docs/turns/001.md`) |
| 2b. First deploy | — | Owner imports the repo into Vercel; record the URL in README | — | 22.12 | **Done** 26.12: https://tribunal-five-tau.vercel.app |
| 3. Case data and output formats | 002 | Load assets; charge sheet parser + validation; Zod schemas for advocate and judge outputs; tests | FR-1.2–1.4, FR-3.x | 22.12 | **Done**, accepted (`docs/turns/002.md`) |
| Scope change | — | Two versions required; deadline moved to 29.12 23:55 | FR-2.7, FR-2.8 | 24.12 | Recorded (0008) |
| 4. Prompt builders | 003 | Advocate and judge prompt builders; isolation tests | FR-2.2–2.4, NFR-3 | 23.12 | **Done**, accepted (`docs/turns/003.md`) |
| 5. Running the case | 004 | OpenRouter client + fake; agent executor with one format retry; Drizzle schema on Neon; run + agent API routes; status derivation; timeout | FR-2.x, FR-4.x | 23.12 | **Done**, accepted (`docs/turns/004.md`) |
| 6. Interface | 005 | Home with editor, run page (live statuses, 3 rulings side by side, arguments, reviewer section), past runs, all feedback states | FR-1.1, FR-5.x, DS-1–4 | 24.12 | **Done**, accepted (`docs/turns/005.md`) |
| 7. Verify and ship | 006+ | Fixes from end-to-end runs; check every definition-of-done line on the deployed app; README for reviewers; submit the URL | All | **29.12 23:55** | Deployed and checked (`docs/verification/live-check.md`). Left: the owner submits the address |
| 8. Version 2 | 007 | 7 participants, 7 LLMs, in the same app | FR-2.7 to FR-2.9 | **29.12 23:55** | **Done**, accepted (`docs/turns/007.md`) |
| 9. Court front end | 008, 009 | Title screen, spoken introduction, choice of version, court design on every page | DS-1 to DS-4, FR-5.x | 27.12 | **Done**, accepted (`docs/turns/008.md`, `009.md`) |
| 10. Throne room | 010, 011 | Read-only charge sheet, seats with signs, throne room, opening scene | FR-1.1, DS-1, DS-2 | 27.12 | **Done**, accepted (`docs/turns/010.md`, `011.md`) |
| 11. Comic-book court | 012, 013 | Original characters with faces, medieval courtroom, cover-style title screen; owner approves it locally before it goes live | DS-1, DS-2, NFR-5 | 28.12 | In progress |

# 0007 — The builder changes from OpenCode to Claude Code

- Date: 2026-12-21
- Status: accepted. Supersedes 0005 and 0006. Applies from turn 002 (attempt 2) on.
- Approved by: the owner (Sarthakm20), who reports having confirmed with the course that Claude Code may be used in place of OpenCode for this project.

## Context
The project rules name OpenCode as the coding agent. OpenCode itself worked, but every model it could reach without paying failed on quota:
- `openrouter/z-ai/glm-5.3:free` was rate-limited upstream halfway through turn 001 (`docs/turns/001-output-part1.md`); the turn had to be resumed.
- `google/gemini-3.8-flash` allows 20 requests a day on the free tier; turn 002 stopped after 5 tool calls (`docs/turns/002-output-attempt1.md`).
- The OpenRouter account has no purchased credit, and the owner chose not to buy any.

At this rate the build would not finish by 24.12. The owner has access to Claude Code through their Claude plan, and confirmed it is allowed.

## Decision
- **Builder:** Claude Code, run **headless** as a separate process for each turn (`claude -p`), with the turn prompt as input. It is a fresh session every turn, separate from the operator's session. That keeps the builder's work and the operator's verification apart, as they were with OpenCode.
- **Model:** `claude-sonnet-5-5`, pinned in `.claude/builder-settings.json`.
- **Context:** Claude Code reads `CLAUDE.md`, which imports `AGENTS.md`. `AGENTS.md` stays the single context file.
- **Guard rails** (`.claude/builder-settings.json`, loaded only by the builder):
  - The builder may read, edit, and run `npm`, `npx`, `node`, and read-only git commands.
  - It may not run `git commit`, `push`, `reset`, `checkout`, `restore`, `rebase`, or `config`.
  - It may not edit `SPEC.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/`, `assets/`, or `.claude/`.
  - It may not read `.env` files.
- **Isolation from the owner's personal setup:** the builder runs with `--setting-sources project` (no user-level plugins, hooks, or settings) and `--strict-mcp-config` (no MCP servers), so every turn runs on the same, recorded setup.
- **Guard rails tested** (2026-12-21, two short builder sessions with these exact flags, before this decision was committed): `git commit` was refused; an Edit to `docs/PLAN.md` and to `assets/README.md` was refused; a shell append to `docs/PLAN.md` was refused; `npm --version`, reading `.env.example`, and writing a file under `src/` worked (the test file was then deleted). `Bash(cat:*)` was taken off the allow list because a shell redirect could get around the path rules.
- **Guard-rail fix after turn 002, attempt 2** (operator's mistake, found by the builder):
  - **Problem.** The rule `Edit(./assets/**)` also matched `src/lib/assets/`, so the builder could not create `src/lib/assets/load.ts`. It reported the block and asked, rather than working around it (`docs/turns/002-output-attempt2.md`).
  - **First fix tried, and wrong.** Rules with a leading `/` (`Edit(/assets/**)` and similar) are not read relative to the repository root when loaded from `.claude/builder-settings.json`. A test session was able to add a line to `SPEC.md`, `docs/PLAN.md`, and `assets/README.md`. The operator restored the three files from git (`git diff` showed only the added `x` lines) before anything was committed.
  - **Final rules.** Back to the `./` form, which the first tests had shown to work. `assets/` is protected through its subfolders (`./assets/advocates/**`, `./assets/judges/**`, `./assets/charge-sheets/**`, `./assets/formats/**`) plus `./assets/README.md`, so nothing matches `src/lib/assets/`.
  - **Test.** Writing `src/lib/assets/guard-test.txt` worked. Edits to `assets/README.md`, `assets/advocates/jon-snow.md`, `docs/PLAN.md`, `SPEC.md`, and `tools/transcript-to-md.mjs` were all refused, and `git diff` on the protected paths was empty. The test file was deleted.
  - **Lesson.** Every change to the guard rails is tested in both directions (what must be refused, what must be allowed) before a turn runs.
- `opencode.json` is removed. Git history keeps it as the record of how turn 001 was built.

## Consequences
- Turn 001 remains OpenCode's work (GLM 5.3 free). Turn 002 onward is Claude Code's work. Each turn record names its builder and model.
- The turn loop does not change: prompt → commit → run → verify → record → commit (`docs/PROCESS.md`).
- The full session transcript of every turn (`--output-format stream-json`) is saved in `docs/turns/`, so a reviewer can see every tool call the builder made.
- Turns now count against the owner's Claude plan usage limits instead of an API balance.

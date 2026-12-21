# How this project is built

This document is for a reviewer who wants to trace any piece of code back to the decision that asked for it and the check that accepted it.

## Who does what

| Role | Who | Does |
|---|---|---|
| Owner | Sarthakm20 | Sets the intent, approves the specification and each phase, owns every decision |
| Operator | Claude Code (Anthropic's CLI agent), an interactive session working for the owner | Drafts the specification, context file, and turn prompts with the owner; starts the builder from the command line; reviews the result; writes the turn record; commits |
| Builder | Turn 001: OpenCode. From turn 002: Claude Code, a **separate headless session per turn** (decision 0007) | Writes all application code under `src/` and its configuration, one turn at a time |

The specification, context file, decision records, turn prompts, and turn records are written by the owner and operator. **Application code is written by the builder.** If the operator ever changes application code by hand (for example a one-line fix found in review), the turn record says so explicitly.

## The loop for every turn

Each turn follows the 7 parts of an agentic workflow: intent → specification → context → plan → execution → verification → audit trail.

1. **Spec and context.** If the turn needs a decision the spec does not yet hold, update `SPEC.md` / `AGENTS.md` / `docs/decisions/` first.
2. **Prompt.** Write the turn prompt to `docs/turns/NNN-prompt.md`: the goal, the requirement IDs, the files in scope, what "done" means for this turn.
3. **Commit before the run.** `turn NNN: prepare — <what and why>`. This fixes the exact state the agent started from.
4. **Run.** The builder runs once with the prompt file, from the repository root (command below). Its full transcript is saved to `docs/turns/NNN-transcript.jsonl` and a readable version to `docs/turns/NNN-output.md`.
5. **Verify.** The operator reads the diff, runs `npm run typecheck`, `npm run lint`, `npm test`, and the manual checks the prompt named, and compares the result with the requirement IDs.
6. **Record.** `docs/turns/NNN.md` records: the agent's plan, what changed, check results, what was accepted, what was rejected or sent back, and follow-ups.
7. **Commit after.** `turn NNN: <result> — <why it is acceptable>`. If the result was rejected, it is reverted, the record says why, and the next turn tries again.

## Commit messages

Each message says **what changed and why**, in that order:

```
turn 003: prepare — prompt for judge prompt builder (FR-2.3, FR-2.4)

The judges must never see each other's rulings; this turn makes that
a property of the builder's signature and adds a test that proves it.
```

Prefixes: `spec:`, `context:`, `docs:`, `assets:`, `turn NNN: prepare`, `turn NNN:` (result), `fix:`, `deploy:`.

## Running the builder (from turn 002)

Claude Code (2.1.340 at the switch; the CLI updates itself, so each transcript header records the exact version), run headless from the repository root:

```
claude -p "$(cat docs/turns/NNN-prompt.md)" \
  --settings .claude/builder-settings.json \
  --setting-sources project \
  --strict-mcp-config \
  --output-format stream-json --verbose \
  > docs/turns/NNN-transcript.jsonl
```

- `--settings .claude/builder-settings.json` holds the builder's model and guard rails. Only the builder loads this file, never the operator's session.
  - Model: `claude-sonnet-5-5`, pinned. Every turn record names the model; a change gets its own commit and decision record first.
  - Allowed: read, edit, `npm`, `npx`, `node`, read-only git.
  - Denied: `git commit/push/reset/checkout/restore/rebase/config`; edits to `SPEC.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/`, the top-level `assets/` (through its subfolders and README, so `src/lib/assets/` stays writable), `.claude/`, `tools/`; reading `.env` files.
  - Any change to these rules is tested both ways (refused and allowed cases) before the next turn (decision 0007).
- The guard rails lower the risk; they do not make it impossible (for example, `node -e` can write any file). **The real enforcement is the operator's check after every turn:** any change under `SPEC.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/`, `assets/`, `.claude/`, or `tools/`, or any new commit, means the turn is rejected and reverted.
- `--setting-sources project` and `--strict-mcp-config`: no user-level plugins, hooks, settings, or MCP servers, so every turn runs on the same recorded setup.
- Context: Claude Code reads `CLAUDE.md`, which imports `AGENTS.md`.
- Readable output: `node tools/transcript-to-md.mjs docs/turns/NNN-transcript.jsonl > docs/turns/NNN-output.md` (operator tooling, not application code).

## Turn 001 (OpenCode)

OpenCode 1.19.6 (`npm install -g opencode-ai`), invoked as `opencode run "$(cat docs/turns/001-prompt.md)"`, with model `openrouter/z-ai/glm-5.3:free` (decision 0005). Its guard rails were in `opencode.json`, which was removed after the switch to Claude Code; see git history before decision 0007.

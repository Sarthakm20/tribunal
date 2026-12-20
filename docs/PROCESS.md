# How this project is built

This document is for a reviewer who wants to trace any piece of code back to the decision that asked for it and the check that accepted it.

## Who does what

| Role | Who | Does |
|---|---|---|
| Owner | Sarthakm20 | Sets the intent, approves the specification and each phase, owns every decision |
| Operator | Claude Code (Anthropic's CLI agent), working for the owner | Drafts the specification, context file, and turn prompts with the owner; runs OpenCode from the command line; reviews the result; writes the turn record; commits |
| Builder | OpenCode | Writes all application code under `src/` and its configuration, one turn at a time |

The specification, context file, decision records, turn prompts, and turn records are written by the owner and operator. **Application code is written by OpenCode.** If the operator ever changes application code by hand (for example a one-line fix found in review), the turn record says so explicitly.

## The loop for every turn

Each turn follows the 7 parts of an agentic workflow: intent → specification → context → plan → execution → verification → audit trail.

1. **Spec and context.** If the turn needs a decision the spec does not yet hold, update `SPEC.md` / `AGENTS.md` / `docs/decisions/` first.
2. **Prompt.** Write the turn prompt to `docs/turns/NNN-prompt.md`: the goal, the requirement IDs, the files in scope, what "done" means for this turn.
3. **Commit before the run.** `turn NNN: prepare — <what and why>`. This fixes the exact state the agent started from.
4. **Run.** `opencode run` with the prompt file, from the repository root. The full output is saved to `docs/turns/NNN-output.md`.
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

## Running OpenCode

- Version: 1.19.6, installed with `npm install -g opencode-ai`.
- Invocation: `opencode run "$(cat docs/turns/NNN-prompt.md)"` from the repository root, so OpenCode reads `AGENTS.md`.
- Model used by OpenCode: `google/gemini-3.8-flash` from turn 002 (decision 0006); turn 001 used `openrouter/z-ai/glm-5.3:free` (decision 0005). Pinned in `opencode.json`. A fixed version rather than a `~latest` alias, so it is clear which model built each turn. Every turn record names the model that ran it; if the model changes, the change gets its own commit and decision record first.
- Guard rails in `opencode.json`: the agent may not run `git commit`, `git push`, `git config`, `git reset`, or `git checkout`. Commits belong to the operator, so the before/after commits around each turn stay trustworthy.

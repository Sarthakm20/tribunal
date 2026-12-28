# The Tribunal

A decision is put before a panel of agents. Four advocates argue it — two defend, two prosecute. Three judges then rule **alone**, each by a different standard, and the app shows the three verdicts **side by side, never combined**. The final judgment stays with the reader.

The first case is **TRB-JS-001**: was Jon Snow justified in killing Daenerys Targaryen? (HBO's *Game of Thrones*, up to Season 8, Episode 6.)

Built for the Agentic Software Engineering course at Plaksha University by directing a coding agent: OpenCode for the first turn, then Claude Code (see [decision 0007](docs/decisions/0007-builder-claude-code.md)).

- **Deployed app (always the latest version on `main`):** https://tribunal-five-tau.vercel.app
- **Past runs, newest first (the latest run is at the top):** https://tribunal-five-tau.vercel.app/runs
- **Status:** Both versions are built: one LLM for all 7 participants, or 7 LLMs, one for each. Both were run on the deployed app ([results and screenshots](docs/verification/live-check.md))

## The two versions

The home page offers both. Each run uses one of them, and nothing compares or combines their verdicts.

- **Version 1:** one LLM plays all 7 participants.
- **Version 2:** 7 LLMs, one for each participant ([decision 0011](docs/decisions/0011-seven-models.md)).

To check a run, open it and expand **For reviewers**: it shows the exact messages each agent received, its raw answer, and the model requested and reported.

## Where to look

| If you want to know… | Read |
|---|---|
| What the app must do, and how each requirement is checked | [`SPEC.md`](SPEC.md) |
| What the coding agent is told about this project | [`AGENTS.md`](AGENTS.md) (the context file) |
| Why the main choices were made | [`docs/decisions/`](docs/decisions/) |
| How each agent turn is run, checked, and committed | [`docs/PROCESS.md`](docs/PROCESS.md) |
| Every agent turn: prompt, output, verification | [`docs/turns/`](docs/turns/) |
| What was checked on the deployed app, and what was not | [`docs/verification/live-check.md`](docs/verification/live-check.md) |
| The phases and their status | [`docs/PLAN.md`](docs/PLAN.md) |
| The case text the agents receive | [`assets/`](assets/) |

The git history is part of the record: every agent run has a commit before it (the prompt) and a commit after it (the verified result).

# 0005 — OpenCode builds with a free model: GLM 5.3 via OpenRouter

- Date: 2026-12-21
- Status: superseded by 0006 from turn 002 on (it replaced the first choice, Claude Sonnet 5.5, before any turn ran)

## Context
OpenCode needs a model to write the code. The first choice, `anthropic/claude-sonnet-5.5` via OpenRouter, was refused on a test call: the OpenRouter account has no purchased credit (a key's spending limit caps spending but adds no balance). The owner chose not to pay for this project.

## Decision
OpenCode uses `openrouter/z-ai/glm-5.3:free`, pinned in `opencode.json`. It answered a test prompt with a $0 balance. Of the free models tested, it was the only one that answered (`opencode/deepseek-v4.1-flash-free` returned nothing).

## Consequences
- **Daily request cap.** Free models on OpenRouter have a daily request limit for accounts without purchased credit. One agent turn makes many requests, so turns may be limited to roughly one or two a day. Turns are kept small so each fits.
- **Quality risk.** A smaller free model may produce more rejected turns. Each turn is still verified the same way; rejected results are reverted and recorded.
- **Exit plan.** If the cap or quality starts blocking the 24.12 deadline, switch to a paid model on OpenRouter (about $5 of credit) or to GitHub Copilot through the GitHub Student Developer Pack. The switch gets its own commit and an update to this record.
- The model used by the **deployed app** (`TRIBUNAL_MODEL`, SPEC Q1) is a separate decision, taken in Phase 5.

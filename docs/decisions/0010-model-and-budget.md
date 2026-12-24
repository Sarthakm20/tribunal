# 0010 — Version 1 uses Claude Haiku 5.5; budget for both versions

- Date: 2026-12-24
- Status: accepted
- Answers: SPEC Q1

## Context
The app's OpenRouter key has a hard limit of $5 in total. It must cover testing, version 2 and the course's own runs. Free models are limited per day, so a reviewer could meet a failed run.

## Decision
- `TRIBUNAL_MODEL=anthropic/claude-haiku-5.5` for version 1 ($0.10 / $0.50 per million tokens in / out on 2026-12-24).
- Tests and forced failures use the stand-in LLM in `tools/e2e/`, which costs nothing. Real runs are made only to check something the stand-in cannot show.
- Version 2 will use models in the same price range.

## Evidence
One real run on the course's charge sheet, app against Neon: complete in 43 seconds, all 7 agents gave valid output, cost $0.0147. Two advocates needed the one retry because their closing was a few words over 120 (fixed in turn 006). The judges' reasons refer to the agreed facts, label guesses, and follow their own profiles.

## Consequences
- $5 is roughly 300 runs at this price.
- The app is public, so anyone with the address can spend from the key. The key's $5 limit is the ceiling: when it is reached, agents fail with the plain reason and no verdict is shown.
- The model is an environment variable. Each run stores the model it asked for and the model that answered.

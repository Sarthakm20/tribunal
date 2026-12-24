# 0011 — The 7 models of version 2, and how the user picks a version

- Date: 2026-12-24
- Status: accepted

## Decision
Version 2 gives each participant its own LLM, each from a different company:

| Participant | Model (OpenRouter id) |
|---|---|
| Jon Snow | `anthropic/claude-haiku-5.5` |
| Tyrion Lannister | `openai/gpt-6-luna` |
| Daenerys Targaryen | `google/gemini-3.1-flash-lite` |
| Grey Worm | `mistralai/mistral-5-flash` |
| Judge A | `deepseek/deepseek-v4.1-flash` |
| Judge B | `nvidia/nemotron-3-super-120b-a12b` |
| Judge C | `cohere/command-a-plus` |

- The list is **in code** (`src/lib/models.ts`), not in environment variables: it is not a secret, and a reviewer can read it and see its history. A test checks that the 7 ids are different.
- The home page offers the two versions as a plain choice, with version 1 selected. This is the only choice; the user never picks models.
- "Run again" keeps the version of the run it repeats.

## Why these
Different companies make the 7 LLMs clearly different, not variants of one. All are low-cost, because one $5 key pays for everything (0010).

Each was tried once with the real prompt of its role on 2026-12-24 and returned a valid answer in the required format. The 7 calls together cost about $0.013. One try each is a small sample.

Tried and not chosen:
- `z-ai/glm-5.3-flash` and `minimax/minimax-m3.1-flash` as Judge C: used the whole 8,000-token answer limit on reasoning and were cut off.
- `meta/muse-ember-1.1` (Judges B and C) and `qwen/qwen3.8-flash` (Judge B): valid, but close to the same limit.
- `meta-llama/llama-4-maverick` as Judge C: valid, but a much shorter answer (404 tokens).

## Consequences
- In version 2, differences between judges can come from the model as well as the profile. That is the point of having both versions, and the app does not explain or score the difference.
- If one company is down, that participant fails and the run is shown as failed. There is no replacement model (0008).

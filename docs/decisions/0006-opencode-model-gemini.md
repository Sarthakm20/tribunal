# 0006 — OpenCode switches to Gemini 3.8 Flash (Google AI Studio free tier)

- Date: 2026-12-21
- Status: superseded by 0007 (the builder changed to Claude Code). It was meant to supersede 0005 from turn 002 on; turn 001 was built with GLM 5.3 free.

## Context
Turn 001 ran on `openrouter/z-ai/glm-5.3:free` and was interrupted by an upstream rate limit (`docs/turns/001.md`). Decision 0005's exit plan named a direct provider key as the way out. The owner added a Google AI Studio key to OpenCode.

## Options tested (2026-12-21, tiny prompt each)

| Model | Result |
|---|---|
| `google/gemini-4-carbon` | Refused: free-tier quota is 0 |
| `google/gemini-3.1-pro-preview` | Refused: free-tier quota is 0 |
| `google/gemini-3.8-flash` | Answered; also read `package.json` with OpenCode's file tool and reported the `test` script correctly, changing nothing |
| `google/gemini-3.6-flash` | Connected; not tested further |

## Decision
OpenCode uses `google/gemini-3.8-flash`, pinned in `opencode.json`. It is the newest Flash model the free tier allows, and it handles tool calls.

## Consequences
- Google's free tier has per-minute and per-day limits too, but they are far higher than those on OpenRouter's free models. Turns stay small anyway.
- The model behind each turn is named in its turn record: turn 001 = GLM 5.3 free, turn 002 onward = Gemini 3.8 Flash.
- Google's free tier may use prompts to improve its products. Nothing in this repository is secret; keys never enter prompts (AGENTS.md rule 5).
- The deployed app's model (`TRIBUNAL_MODEL`, SPEC Q1) remains a separate decision. The course names OpenRouter for the app.

## Update — 2026-12-21, same day
Turn 002's first attempt stopped after 5 tool calls: **the free tier allows only 20 requests per day for `gemini-3.8-flash`** (error in `docs/turns/002-output-attempt1.md`). A coding turn needs far more than that, so this model cannot carry the build on the free tier. The next model choice is a new decision.

# 0008 — Two versions: one LLM for all 7 participants, then 7 LLMs

- Date: 2026-12-24
- Status: accepted

## Context
The course clarified a requirement the asset pack had not stated. The Tribunal is built in 2 versions:
- **Version 1:** the same LLM plays all 7 participants.
- **Version 2:** each participant is played by a different LLM, so 7 LLMs.

Everything else stays the same. Both versions live in the same repository and the same deployed application. The deadline moved to 29 December 2026, 23:55.

## Decision
- A run records its **version**: `one-model` or `seven-models`.
- The model is recorded **per agent**, both the one requested and the one the provider says it used. A reviewer can check from a stored run that version 1 really used one LLM.
- The prompts, order, isolation, schemas, failure rules and pages do not depend on the version. The only thing that differs is a function that maps (version, agent) to a model.
- **Version 1 is built and verified first.** Version 2 is a later turn. Until then the app offers version 1 only and says which version it is; it shows no control for something that does not work.
- No model router (such as `openrouter/free`) and no fallback model: either could silently change which LLM played a participant.

## Consequences
- This replaces the line in decision 0001 that rejected different models per judge. It is now a required second version, kept separate so the two can be compared.
- The course has published an updated asset pack. `assets/` still holds version 1.0. The update must be compared with it before submission.

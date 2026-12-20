# 0002 — Each agent is its own request; the server enforces the order

- Date: 2026-12-21
- Status: accepted

## Context
A run makes 7 LLM calls in two stages. One request doing all 7 could pass the host's function time limit. The course also requires that each agent runs separately and that no judge sees another judge's ruling.

## Decision
- Each agent call is a separate HTTP request (`POST /api/runs/{id}/agents/{key}`) and a separate LLM request with a fresh message list.
- The run page triggers the calls; the **server** enforces the rules: judges are refused (409) until all 4 advocates are `ok`; calls are idempotent; prompts are built from stored data only.
- The judge prompt builder's signature has no input for other judges' outputs, so isolation is structural, and a test proves it.
- Every prompt sent is stored with its result so a reviewer can check isolation on any past run.

## Alternatives considered
- One long request for the whole run: simpler, but risks timeouts and makes partial failure harder to show.
- A background job queue: robust, but more infrastructure than v1 needs.

## Consequences
If the user closes the tab, the run pauses; reopening resumes it. Agents stuck in `running` time out after 5 minutes and show as failed (FR-4.6).

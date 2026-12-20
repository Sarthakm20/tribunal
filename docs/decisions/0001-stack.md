# 0001 — Stack: Next.js on Vercel, OpenRouter, Neon Postgres

- Date: 2026-12-21
- Status: accepted

## Context
The Tribunal needs an interface, a back end that calls an LLM 7 times per run, a database for runs, and a public deployment, within one week, built by a coding agent. The course names OpenRouter as the LLM provider.

## Decision
- **Next.js (App Router) + TypeScript strict**: front end and API routes in one repository and one deploy. Coding agents produce reliable Next.js code, and type errors catch mistakes early.
- **Vercel** as host: deploys straight from the public GitHub repository on every push.
- **OpenRouter** over plain `fetch`: required by the course; one API key, any model; no SDK keeps the client small and easy to fake in tests.
- **Neon Postgres + Drizzle**: free tier, works from serverless functions, typed queries.
- **Zod** for every schema, **Vitest** for tests, **Tailwind** for styling.

## Alternatives considered
- Python (FastAPI) on Render + a separate front end: two deploys and two languages for one small app.
- SQLite file storage: does not persist on serverless hosts.
- One model per judge: would mix the effect of the profile with the effect of the model. Rejected for v1 (see SPEC §6).

## Consequences
Serverless functions have time limits, which shapes how a run executes (see 0002).

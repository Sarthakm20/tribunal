# 0009 — Standard Postgres driver, and how provider limits are handled

- Date: 2026-12-24
- Status: accepted. Changes the driver named in 0001.

## Database driver
**Decision.** Use the `postgres` package (postgres-js) with Drizzle instead of `@neondatabase/serverless`.

**Why.** Neon speaks the standard Postgres protocol, so the standard driver works in production. It also works against a local Postgres, so the code tested locally is the code that is deployed. The Neon driver only talks to Neon. Database tests use PGlite, a real Postgres running in the test process, so they need no network.

## Provider limits
**Problem.** Free models answer "too many requests" (HTTP 429) often. That says nothing about the case; the model never saw the prompt.

**Decision.** A 429 or 503 is waited out and sent again at most 2 times, inside the agent's time limit. Every other error fails at once. If the provider is still busy, the agent is `failed` with that reason. The same model is asked again, never another one (0008). The number of waits is stored.

**Why this is not hiding a failure.** No answer existed to be discarded. The one retry for a badly formatted answer (FR-4.2) stays separate and is still limited to one.

## Testing without spending requests
`OPENROUTER_BASE_URL` can point the client at a local stand-in server for end-to-end tests of failures. It is unset in production, where the client uses OpenRouter.

# Turn 006 — Keep advocate closings under the limit

Requirement: NFR-3, FR-3.x (advocate output). Read `AGENTS.md` and `src/lib/prompts/instructions.ts`. Start with a short plan and end with the report described in `AGENTS.md`.

## Problem

In the first real run, 2 of 4 advocates broke the format on the first try because their closing had 124 and 131 words. The limit is 120. Models count words badly, so aiming at the limit overshoots it.

## Do

1. In `ADVOCATE_JSON_SHAPE`, make the closing instruction ask for about 90 words and say that more than 120 is rejected. Say it in both places where the limit appears now.
2. Add or adjust a test that the advocate prompt contains both the target and the limit.

## Do not

- Do not change the schema: 120 words stays the limit, and a longer closing is still rejected. Never cut a closing in code.
- Do not change anything else. No new dependencies. Do not edit protected files.

## Done when

`npm run typecheck`, `npm run lint` and `npm test` succeed.

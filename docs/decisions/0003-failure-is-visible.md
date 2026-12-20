# 0003 — A failure is shown as a failure, never as a verdict

- Date: 2026-12-21
- Status: accepted

## Context
The user believes what the screen shows. A blank or default value that looks like a ruling would enter the record as a real result. The course's definition of done (item 5) makes this a hard requirement.

## Decision
- Agents return JSON checked against a strict Zod schema. A verdict is exactly `JUSTIFIED` or `NOT JUSTIFIED`.
- A format error gets **one** retry with the exact problem stated. Any other error fails at once.
- A failed agent is stored as `failed` with a plain-language error and the raw output. There is no default, fallback, or inferred verdict anywhere in the code.
- If an advocate fails, no judge runs; the judges show "not run" and name the advocate.
- Run status is derived from agent statuses, so it cannot claim "complete" while an agent failed.

## Alternatives considered
- Repairing malformed output (regex extraction, guessing a verdict from prose): rejected — a repaired verdict is a guess presented as a ruling.
- Unlimited retries: hides an unreliable model and costs money; one retry is enough to absorb a formatting slip.

## Consequences
Some runs will fail visibly. That is the intended behaviour; the reviewer section on the run page shows why.

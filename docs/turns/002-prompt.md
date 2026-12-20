# Turn 002 — Case data, charge sheet validation, output schemas

Phase 3 of `docs/PLAN.md`. Requirements: FR-1.2, FR-1.3, FR-3.1, FR-3.2, FR-3.3, FR-3.4, FR-4.5, NFR-3.

Read `AGENTS.md`, `SPEC.md` (§4 and §5.2 closely), and the files in `assets/`. Start your answer with a short plan, and end with the report described in `AGENTS.md`.

## Goal

Pure, tested TypeScript modules that (a) load the case files from `assets/`, (b) validate a charge sheet against the agreed format, and (c) check an agent's raw output against the advocate or judge schema. No UI, no API routes, no database, no LLM calls in this turn.

## Do

### 1. Asset loader — `src/lib/assets/load.ts`

Add `zod` as a dependency (the only new dependency in this turn). Do **not** add a YAML or front-matter library: the profile headers are simple `key: value` lines between two `---` lines; parse them by hand.

Export:
- `ADVOCATE_KEYS = ["jon-snow", "tyrion-lannister", "daenerys-targaryen", "grey-worm"] as const` and `JUDGE_KEYS = ["judge-a", "judge-b", "judge-c"] as const`, with types `AdvocateKey`, `JudgeKey`.
- `loadChargeSheetText(caseId: string): string`: the exact file text of `assets/charge-sheets/<caseId>.md`.
- `loadAdvocates(): AdvocateProfile[]`: in the order of `ADVOCATE_KEYS`. `AdvocateProfile = { key, name, side: "defence" | "prosecution", speaksFor, title, body }`, where `body` is the Markdown **after** the header, unchanged.
- `loadJudges(): JudgeProfile[]`: in the order of `JUDGE_KEYS`. `JudgeProfile = { key, name, basedOn, body }`.
- `loadOutputFormat(role: "advocate" | "judge"): string`: the exact text of the matching file in `assets/formats/`.
- Map keys to file names explicitly in code (e.g. `judge-a` → `judges/judge-a-duty-and-right.md`); do not scan the folder.
- Missing file, missing header, or a missing header field throws an `Error` with a plain message naming the file and the field.
- Read files synchronously with `node:fs`, using `ASSETS_DIR` from `paths.ts`. Handle `\r\n` line endings.

### 2. Charge sheet validation — `src/lib/charge-sheet/parse.ts`

Export `parseChargeSheet(text: string): { ok: true; sheet: ChargeSheet } | { ok: false; errors: string[] }`.

Rules (SPEC §4):
- The first non-empty line must be exactly `# Charge sheet`.
- Sections are `## ` headings, matched **exactly** after trimming surrounding spaces. Text under a section runs until the next `## ` heading.
- Required sections: `Case ID`, `Source`, `Defendant`, `What happened`, `Question`, `Allowed verdicts`, `Type of judgment`, `Agreed facts`.
- Optional, known: `Deceased`, `Open questions`, `Note to the judges`, `Rules for using evidence`, `Not allowed as evidence`.
- Any other `## ` heading is allowed and ignored by validation (FR-1.3).
- Bullet items are lines starting with `- ` or `* ` (after trimming).
- **Collect every error, then return them all together** (FR-1.2). Use exactly these messages:
  - `The charge sheet must start with the heading: # Charge sheet`
  - `Missing section: <heading>`
  - `Section is empty: <heading>` (a required section with no text)
  - `Duplicate section: <heading>` (a known section heading appears twice)
  - `Agreed facts has no bullet items`
  - `Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED` (the trimmed section text must equal that string)
- `ChargeSheet` holds `caseId`, `source`, `defendant`, `deceased?`, `whatHappened`, `question`, `allowedVerdicts`, `typeOfJudgment`, `agreedFacts: string[]`, `openQuestions: string[]`, `noteToJudges?`, `evidenceRules: string[]`, `notAllowedAsEvidence?`, and `text` (the original input, unchanged).

### 3. Output schemas — `src/lib/schemas/advocate.ts`, `src/lib/schemas/judge.ts`

Zod schemas and inferred types that match SPEC §5.2 exactly:
- Every string: required and non-empty after trimming.
- Advocate: `position`, `points` (**exactly 3** of `{ point, facts }`), `strongest_point_against: { statement, answer }`, `doubt`, `closing` (**120 words or fewer**; words = `text.trim().split(/\s+/)`).
- Judge: `verdict` is exactly `"JUSTIFIED"` or `"NOT JUSTIFIED"` (no other case or spelling), `main_principle`, `reasons` (**at least 2** of `{ reason, facts }`), `strongest_objection: { statement, answer }`, `doubt`.
- Unknown fields are removed from the parsed value (FR-3.3), at every level.
- Export `VERDICTS = ["JUSTIFIED", "NOT JUSTIFIED"] as const`. **No default value for `verdict` anywhere** (FR-4.5).

### 4. Raw output checker — `src/lib/schemas/parse-output.ts`

Export `parseAgentOutput<T>(raw: string, schema: ZodType<T>): { ok: true; value: T } | { ok: false; error: string }`.
- If the trimmed text is wrapped in **one** Markdown code fence (```` ```json ```` or ```` ``` ````), strip it (FR-3.4). No other repair: no extracting JSON from surrounding prose, no fixing quotes.
- Empty input → `Output was empty`.
- `JSON.parse` failure → `Output is not valid JSON`.
- Schema failure → `Output broke the format: ` followed by every problem, `; `-separated, each naming the field path in plain words, e.g. `reasons: needs at least 2 items, got 1`, `closing: must be 120 words or fewer, got 121`, `verdict: must be "JUSTIFIED" or "NOT JUSTIFIED"`.

### 5. Tests (Vitest, next to each module)

- Loader: 4 advocates in order with correct `side`; 3 judges in order; no `body` starts with `---` or contains `key:` header lines; the charge sheet and both formats load.
- Charge sheet: `assets/charge-sheets/TRB-JS-001.md` passes and yields 8 agreed facts and 6 open questions; each required section missing gives its own `Missing section:` error; an empty section; a duplicate section; `Agreed facts` with no bullets; `Allowed verdicts` = `JUSTIFIED or GUILTY`; a missing `# Charge sheet` line; **a sheet with 3 problems returns all 3**; an extra unknown `## Notes` heading is accepted; `\r\n` input passes.
- Advocate schema: a valid example passes; 2 points fails; 4 points fails; a closing of exactly 120 words passes and 121 fails; an empty or whitespace-only `doubt` fails; an extra field is removed.
- Judge schema: valid `JUSTIFIED` and `NOT JUSTIFIED` pass; `"Justified"`, `"UNDECIDED"`, `"JUSTIFIED."`, and a missing verdict each fail; 1 reason fails; an extra field is removed.
- `parseAgentOutput`: fenced JSON passes; JSON inside prose ("Here is my ruling: {...}") fails as not valid JSON; empty input; error messages name the failing field paths.

## Do not

- Do not edit `AGENTS.md`, `SPEC.md`, `README.md`, `opencode.json`, or anything in `docs/` or `assets/`.
- Do not build prompts, LLM calls, API routes, the database, or UI. Those are later turns.
- Do not add any dependency other than `zod`.
- Do not run git commands that change history or remotes.

## Done when

- `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all succeed.
- Every test listed in step 5 exists and passes.
- No file in `src/` contains a fallback or default verdict value.

# Builder transcript

- Model: `claude-sonnet-5-5`
- Claude Code: `2.1.353`
- Permission mode: `acceptEdits`
- Session: `36a4f03a-f879-48eb-8e48-3c24a7d1f812`

I'll start by reading the context files and existing modules.

**→ Read:** `D:\tribunal\SPEC.md`

````text
1	# The Tribunal — Specification
2	
3	| | |
4	|---|---|
5	| Version | 0.2 |
6	| Status | Building version 1 (one LLM plays all 7 participants) |
7	| Owner | Sarthakm20 |
8	| Builder | A coding agent run turn by turn: OpenCode for turn 001, Claude Code from turn 002 (decision 0007, `docs/PROCESS.md`) |
9	| Context file | `AGENTS.md` |
10	| Case | TRB-JS-001, the Jon Snow case (`assets/`) |
11	
12	Each requirement has an ID (`FR-…`, `DS-…`, `NFR-…`). Every OpenCode turn names the IDs it implements, and every turn record (`docs/turns/`) says how each one was verified.
13	
14	---
15	
16	## 1. Intent
17	
18	A person brings a decision that someone made. The Tribunal puts it before a panel of agents: 4 advocates argue (2 defend, 2 prosecute), then 3 judges each rule **alone**, by different standards. The user gets back **3 separate verdicts, each with its reasons**.
19	
20	The point is what the Tribunal does **not** do. It never merges the verdicts into one answer. A system that returns one tidy verdict teaches the user to trust the machine. Three reasoned verdicts that may disagree leave the decision with the user, where it belongs.
21	
22	So the system succeeds when a reader can see, for each judge, **what that judge decided and why**, and can see plainly when something went wrong. It fails worst when it shows something that looks like a verdict but is not one (a blank, a default, a guess).
23	
24	## 2. Scope
25	
26	**The two versions** (required by the course, decision 0008)
27	- **Version 1, `one-model`:** the same LLM plays all 7 participants.
28	- **Version 2, `seven-models`:** each participant is played by a different LLM, so 7 LLMs.
29	- Everything else is the same, and both live in this repository and in one deployed app. Version 1 is built first; version 2 follows in its own turn.
30	
31	**In scope (version 1)**
32	- One case pack: TRB-JS-001 (charge sheet + 4 advocate profiles + 3 judge profiles), loaded from `assets/`.
33	- Submitting a charge sheet in the agreed format (§4), with TRB-JS-001 preloaded.
34	- One run = 4 advocate calls, then 3 judge calls, through OpenRouter.
35	- A protocol page showing the run's result, kept in a database.
36	- A list of past runs.
37	- Deployment as a public web app.
38	
39	**Out of scope (both versions)** — the agent must not build these
40	- Any combined, majority, average or "overall" verdict, score, tally or summary across judges.
… (258 more lines in the .jsonl transcript)
````

**→ Glob:** `{src,assets}/**/* in D:\tribunal`

````text
assets\charge-sheets\TRB-JS-001.md
assets\advocates\jon-snow.md
assets\advocates\tyrion-lannister.md
assets\advocates\daenerys-targaryen.md
assets\advocates\grey-worm.md
assets\judges\judge-a-duty-and-right.md
assets\judges\judge-b-harm-and-liberty.md
assets\judges\judge-c-power-and-responsibility.md
assets\formats\advocate-output.md
assets\formats\judge-output.md
src\app\favicon.ico
src\app\globals.css
src\app\layout.tsx
src\app\page.tsx
src\lib\assets\paths.ts
src\lib\assets\paths.test.ts
src\lib\charge-sheet\parse.ts
src\lib\schemas\shared.ts
src\lib\schemas\advocate.ts
src\lib\schemas\judge.ts
src\lib\schemas\parse-output.ts
src\lib\charge-sheet\parse.test.ts
src\lib\schemas\advocate.test.ts
src\lib\schemas\judge.test.ts
src\lib\schemas\parse-output.test.ts
assets\README.md
src\lib\assets\load.ts
src\lib\assets\load.test.ts
````

**→ Read:** `D:\tribunal\src\lib\assets\load.ts`

````text
1	import { readFileSync } from "node:fs";
2	import path from "node:path";
3	import { ASSETS_DIR } from "./paths";
4	
5	export const ADVOCATE_KEYS = [
6	  "jon-snow",
7	  "tyrion-lannister",
8	  "daenerys-targaryen",
9	  "grey-worm",
10	] as const;
11	export const JUDGE_KEYS = ["judge-a", "judge-b", "judge-c"] as const;
12	
13	export type AdvocateKey = (typeof ADVOCATE_KEYS)[number];
14	export type JudgeKey = (typeof JUDGE_KEYS)[number];
15	
16	export type AdvocateProfile = {
17	  key: AdvocateKey;
18	  name: string;
19	  side: "defence" | "prosecution";
20	  speaksFor: string;
21	  title: string;
22	  body: string;
23	};
24	
25	export type JudgeProfile = {
26	  key: JudgeKey;
27	  name: string;
28	  basedOn: string;
29	  body: string;
30	};
31	
32	const ADVOCATE_FILES: Record<AdvocateKey, string> = {
33	  "jon-snow": "advocates/jon-snow.md",
34	  "tyrion-lannister": "advocates/tyrion-lannister.md",
35	  "daenerys-targaryen": "advocates/daenerys-targaryen.md",
36	  "grey-worm": "advocates/grey-worm.md",
37	};
38	
39	const JUDGE_FILES: Record<JudgeKey, string> = {
40	  "judge-a": "judges/judge-a-duty-and-right.md",
… (108 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\lib\assets\paths.ts`

````text
1	import path from "node:path";
2	
3	export const ASSETS_DIR = path.join(process.cwd(), "assets");
4
````

**→ Read:** `D:\tribunal\src\lib\schemas\advocate.ts`

````text
1	import { z } from "zod";
2	import {
3	  arrayError,
4	  nonEmptyText,
5	  objectError,
6	  statementAndAnswer,
7	} from "./shared";
8	
9	export const MAX_CLOSING_WORDS = 120;
10	
11	export function countWords(text: string): number {
12	  const trimmed = text.trim();
13	  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
14	}
15	
16	const point = z.object(
17	  { point: nonEmptyText, facts: nonEmptyText },
18	  { error: objectError },
19	);
20	
21	export const advocateOutputSchema = z.object(
22	  {
23	    position: nonEmptyText,
24	    points: z.array(point, { error: arrayError }).refine((a) => a.length === 3, {
25	      error: (issue) =>
26	        `needs exactly 3 items, got ${Array.isArray(issue.input) ? issue.input.length : 0}`,
27	    }),
28	    strongest_point_against: statementAndAnswer,
29	    doubt: nonEmptyText,
30	    closing: nonEmptyText.refine((s) => countWords(s) <= MAX_CLOSING_WORDS, {
31	      error: (issue) =>
32	        `must be ${MAX_CLOSING_WORDS} words or fewer, got ${countWords(String(issue.input))}`,
33	    }),
34	  },
35	  { error: objectError },
36	);
37	
38	export type AdvocateOutput = z.infer<typeof advocateOutputSchema>;
39
````

**→ Read:** `D:\tribunal\src\lib\schemas\judge.ts`

````text
1	import { z } from "zod";
2	import {
3	  arrayError,
4	  nonEmptyText,
5	  objectError,
6	  statementAndAnswer,
7	} from "./shared";
8	
9	export const VERDICTS = ["JUSTIFIED", "NOT JUSTIFIED"] as const;
10	export type Verdict = (typeof VERDICTS)[number];
11	
12	const reason = z.object(
13	  { reason: nonEmptyText, facts: nonEmptyText },
14	  { error: objectError },
15	);
16	
17	export const judgeOutputSchema = z.object(
18	  {
19	    verdict: z.enum(VERDICTS, {
20	      error: 'must be "JUSTIFIED" or "NOT JUSTIFIED"',
21	    }),
22	    main_principle: nonEmptyText,
23	    reasons: z.array(reason, { error: arrayError }).refine((a) => a.length >= 2, {
24	      error: (issue) =>
25	        `needs at least 2 items, got ${Array.isArray(issue.input) ? issue.input.length : 0}`,
26	    }),
27	    strongest_objection: statementAndAnswer,
28	    doubt: nonEmptyText,
29	  },
30	  { error: objectError },
31	);
32	
33	export type JudgeOutput = z.infer<typeof judgeOutputSchema>;
34
````

**→ Read:** `D:\tribunal\assets\formats\judge-output.md`

````text
1	# Required judge output
2	
3	- Verdict: JUSTIFIED or NOT JUSTIFIED, and nothing else.
4	- Main principle: name the principle from your profile that matters most to your decision.
5	- Reasons: at least two, each based on facts.
6	- Strongest objection: state it, then answer it.
7	- Doubt: name the assumption that would most likely flip your verdict if it were wrong.
8
````

**→ Read:** `D:\tribunal\assets\formats\advocate-output.md`

````text
1	# Required advocate output
2	
3	- Position: one sentence that says whether the killing was justified, and why.
4	- Argument: three points, each backed by facts from the charge sheet.
5	- Strongest point against you: state it fairly, then answer it.
6	- Doubt: name one unclear fact, or one “what if”, that could change the outcome.
7	- Closing: 120 words or fewer. Argue your side and leave the verdict to the judges.
8
````

**→ Bash:** `cat src/lib/schemas/shared.ts | head -30 && sed -n 1,25p src/lib/assets/load.test.ts && cat package.json | grep -A12 '"scripts"'`

````text
import { z } from "zod";

/** A required string that is not empty after trimming. */
export const nonEmptyText = z
  .string({
    error: (issue) =>
      issue.input === undefined ? "is required" : "must be text",
  })
  .refine((s) => s.trim().length > 0, { error: "must not be empty" });

export function objectError(issue: { input?: unknown }): string {
  return issue.input === undefined ? "is required" : "must be an object";
}

export function arrayError(issue: { input?: unknown }): string {
  return issue.input === undefined ? "is required" : "must be a list";
}

export const statementAndAnswer = z.object(
  { statement: nonEmptyText, answer: nonEmptyText },
  { error: objectError },
);
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ADVOCATE_KEYS,
  JUDGE_KEYS,
  loadAdvocates,
  loadChargeSheetText,
  loadJudges,
  loadOutputFormat,
} from "./load";

const asset = (...p: string[]) =>
  readFileSync(path.join(process.cwd(), "assets", ...p), "utf8");

describe("loadAdvocates", () => {
  it("returns the 4 advocates in order with the right side", () => {
    const advocates = loadAdvocates();
… (20 more lines in the .jsonl transcript)
````

**→ Write:** `D:\tribunal\src\lib\prompts\types.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\types.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\prompts\instructions.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\instructions.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\prompts\advocate.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\advocate.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\prompts\judge.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\judge.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\prompts\retry.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\retry.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\models.ts`

````text
File created successfully at: D:\tribunal\src\lib\models.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\prompts\advocate.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\advocate.test.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\prompts\judge.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\judge.test.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\prompts\retry.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\prompts\retry.test.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\models.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\models.test.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npm run typecheck 2>&1 | tail -20; npm run lint 2>&1 | tail -20; npm test 2>&1 | tail -25`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit


> tribunal@0.1.0 lint
> eslint


> tribunal@0.1.0 test
> vitest run


 RUN  v5.1.2 D:/tribunal


 Test Files  10 passed (10)
      Tests  69 passed (69)
   Start at  13:43:16
   Duration  2.68s (import 58%, transform 28%, tests 8%, worker 6%)

    Isolate  10 workers spawned · ~1.01s startup each (spawn + environment, per file)
             at least ~431ms faster with isolate: false — reuses workers across files instead of one per file
````

**→ Bash:** `npm run build 2>&1 | tail -15; git status --short`

````text
  Collecting page data using 5 workers ...
  Generating static pages using 5 workers (0/4) ...
  Generating static pages using 5 workers (1/4) 
  Generating static pages using 5 workers (2/4) 
  Generating static pages using 5 workers (3/4) 
✓ Generating static pages using 5 workers (4/4) in 686ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
└ ○ /_not-found


○  (Static)  prerendered as static content

?? src/lib/models.test.ts
?? src/lib/models.ts
?? src/lib/prompts/
````

## Report
Implemented: FR-2.2, FR-2.3, FR-2.4, FR-2.7 (mapping only), FR-2.8, NFR-3
Files changed (all new):
- `src/lib/prompts/types.ts`
- `src/lib/prompts/instructions.ts`
- `src/lib/prompts/advocate.ts` and `advocate.test.ts`
- `src/lib/prompts/judge.ts` and `judge.test.ts`
- `src/lib/prompts/retry.ts` and `retry.test.ts`
- `src/lib/models.ts` and `models.test.ts`

Checks: typecheck pass, lint pass, tests 69 passed / 0 failed (10 files), build pass

Every test the prompt lists exists. For judge isolation, I also added a `@ts-expect-error` test. It shows that passing `judgeOutputs` fails to compile, and that nothing reaches the prompt even if it is passed at runtime.

Not done / deviations:
- **Advocate labels in `judge.ts`:** the judge builder must label each argument with the advocate's name and side. Its fixed signature (no profiles) doesn't provide them, so I put an `ADVOCATE_LABELS` constant in `judge.ts`. A test compares it to the headers in `assets/advocates/`, so it can't drift without a failing test. The alternative was calling `loadAdvocates()` inside the builder, which would make it impure.
- **Judge `verdict` line:** its placeholder reads `<write exactly one of the two allowed values: JUSTIFIED or NOT JUSTIFIED>`. This shows both values and offers neither as an example answer. A test checks this.
- **Prompt structure:**
  - The system message is the profile body, then the shared instructions, then (for judges) the judge instructions.
  - The user message has the case material first (charge sheet, then for judges the 4 arguments), then the format, then the JSON shape. Each part has a short `#` heading.
  - The retry request text is also in `instructions.ts`.

Questions:
- `buildRetryMessages` sends an empty `assistant` message if the raw output was empty. Some providers reject empty assistant content. An empty response fails at once under FR-4.3, so a retry shouldn't happen then. The turn that builds the run orchestration should confirm this.
- `modelFor` takes an `AgentKey` type, which I defined in `models.ts`. It is unused in version 1 and named `_agentKey`.

I made no git commits.

---

**Run finished:** success · turns: 22 · duration: 122 s


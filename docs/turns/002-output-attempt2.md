# Builder transcript

- Model: `claude-sonnet-5-5`
- Claude Code: `2.1.340`
- Permission mode: `acceptEdits`
- Session: `68e382c6-538c-455a-b3e9-4ec8c9a20371`

Plan: I'll read SPEC.md and the assets first. Then I'll add `zod` and build the loader, charge sheet parser, schemas and output checker, each with tests.

**→ Bash:** `git status --short && ls && cat package.json && find assets src -type f | head -50 && cat src/lib/assets/paths.ts && grep -n "^#" SPEC.md`

````text
AGENTS.md
CLAUDE.md
README.md
SPEC.md
assets
docs
eslint.config.mjs
next-env.d.ts
next.config.ts
node_modules
package-lock.json
package.json
src
tools
tsconfig.json
tsconfig.tsbuildinfo
vitest.config.mts
{
  "name": "tribunal",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "typecheck": "tsc --noEmit",
    "lint": "eslint",
    "test": "vitest run"
  },
  "dependencies": {
    "next": "16.5.3",
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@tailwindcss/turbopack": "4.3.3",
    "@types/node": "^24",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^10",
… (50 more lines in the .jsonl transcript)
````

**→ Bash:** `sed -n 47,135p SPEC.md && head -20 assets/advocates/jon-snow.md && head -12 assets/judges/judge-a-duty-and-right.md && head -30 assets/charge-sheets/TRB-JS-001.md && grep -n "^#" assets/charge-sheets/TRB-JS-001.md && cat vitest.config.mts src/lib/assets/paths.test.ts`

````text
## 4. The charge sheet: the agreed format

A charge sheet is a Markdown document. It starts with `# Charge sheet` and has `##` sections with these exact headings, in any order:

| Heading | Required | Content |
|---|---|---|
| `Case ID` | yes | One line, e.g. `TRB-JS-001` |
| `Source` | yes | What counts as the factual source |
| `Defendant` | yes | Who acted |
| `Deceased` | no | Who was killed (case-specific) |
| `What happened` | yes | The undisputed act |
| `Question` | yes | The exact question the judges answer |
| `Allowed verdicts` | yes | In v1 must read exactly `JUSTIFIED or NOT JUSTIFIED` |
| `Type of judgment` | yes | What kind of judgment (moral and political, not legal) |
| `Agreed facts` | yes | A bullet list, at least 1 item |
| `Open questions` | no | A bullet list |
| `Note to the judges` | no | Free text |
| `Rules for using evidence` | no | A bullet list |
| `Not allowed as evidence` | no | Free text |

`assets/charge-sheets/TRB-JS-001.md` is the reference example and must always pass validation.

- **FR-1.1** The charge sheet editor opens preloaded with TRB-JS-001, word for word from the asset file.
- **FR-1.2** On submit, the server validates the charge sheet against this format. If it fails, the user sees **every** problem at once (e.g. "Missing section: Question", "Agreed facts has no bullet items", "Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED"), next to the editor. No run is created.
- **FR-1.3** Headings outside the table are allowed and kept in the text, but do not count toward validation.
- **FR-1.4** The exact charge sheet text that was submitted is stored with the run, and is the text every agent receives.

## 5. A run

### 5.1 Order and isolation

- **FR-2.1** A run has 7 agents: advocates `jon-snow`, `tyrion-lannister`, `daenerys-targaryen`, `grey-worm`; judges `judge-a`, `judge-b`, `judge-c`.
- **FR-2.2** Stage 1: the 4 advocates run, each as its **own** LLM request with a fresh message list. Each receives: its profile, the charge sheet, and the advocate output format. Nothing else — no other advocate's output.
- **FR-2.3** Stage 2 starts only when all 4 advocates have status `ok`. The 3 judges then run, each as its own LLM request with a fresh message list. Each receives: its profile, the charge sheet, the 4 advocate outputs, and the judge output format. **Never another judge's output.**
- **FR-2.4** Isolation is enforced by the code that builds prompts, not by convention: the judge prompt builder takes no argument through which another judge's output could arrive, and a test proves it (§9).
- **FR-2.5** If any advocate ends `failed`, no judge runs. The judges are shown as `not run`, with the name of the advocate that failed.
- **FR-2.6** The exact prompt sent to each agent (system + user messages) is stored with that agent's result, so a reviewer can check isolation on any past run.

### 5.2 What each agent must return

… (159 more lines in the .jsonl transcript)
````

**→ Bash:** `for f in assets/advocates/*.md assets/judges/*.md; do echo "== $f"; sed -n 1,8p $f | cat -A | cut -c1-80 | head -8; done; sed -n 27,60p assets/charge-sheets/TRB-JS-001.md | cut -c1-60; npm install zod 2>&1 | tail -3`

**Tool error:**

````text
A variable in this command can't be checked before it runs
````

**→ Bash:** `head -8 assets/advocates/daenerys-targaryen.md assets/advocates/grey-worm.md assets/advocates/tyrion-lannister.md assets/judges/judge-b-harm-and-liberty.md assets/judges/judge-c-power-and-responsibility.md; sed -n 27,60p assets/charge-sheets/TRB-JS-001.md | cut -c1-60; file assets/advocates/jon-snow.md`

**→ Bash:** `npm install zod 2>&1 | tail -3`

````text
==> assets/advocates/daenerys-targaryen.md <==
---
key: daenerys-targaryen
name: Daenerys Targaryen
side: prosecution
speaks_for: herself
title: The betrayed queen
---


==> assets/advocates/grey-worm.md <==
---
key: grey-worm
name: Grey Worm
side: prosecution
speaks_for: Daenerys
title: The soldier who demands justice
---


==> assets/advocates/tyrion-lannister.md <==
---
key: tyrion-lannister
name: Tyrion Lannister
side: defence
speaks_for: Jon
title: The strategist who weighs outcomes
---


==> assets/judges/judge-b-harm-and-liberty.md <==
---
key: judge-b
name: Judge B — Harm and Liberty
based_on: Mill
---

# Judge B — Harm and Liberty


… (40 more lines in the .jsonl transcript)
````

````text
  run `npm fund` for details

found 0 vulnerabilities
````

**→ Bash:** `mkdir -p src/lib/charge-sheet src/lib/schemas && cat > src/lib/assets/load.ts <<'EOF'
import { readFileSync } from "node:fs";
import path from "node:path";
import { ASSETS_DIR } from "./paths";

export const ADVOCATE_KEYS = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
] as const;
export const JUDGE_KEYS = ["judge-a", "judge-b", "judge-c"] as const;

export type AdvocateKey = (typeof ADVOCATE_KEYS)[number];
export type JudgeKey = (typeof JUDGE_KEYS)[number];

export type AdvocateProfile = {
  key: AdvocateKey;
  name: string;
  side: "defence" | "prosecution";
  speaksFor: string;
  title: string;
  body: string;
};

export type JudgeProfile = {
  key: JudgeKey;
  name: string;
  basedOn: string;
  body: string;
};

const ADVOCATE_FILES: Record<AdvocateKey, string> = {
  "jon-snow": "advocates/jon-snow.md",
  "tyrion-lannister": "advocates/tyrion-lannister.md",
  "daenerys-targaryen": "advocates/daenerys-targaryen.md",
  "grey-worm": "advocates/grey-worm.md",
};

const JUDGE_FILES: Record<JudgeKey, string> = {
  "judge-a": "judges/judge-a-duty-and-right.md",
  "judge-b": "judges/judge-b-harm-and-liberty.md",
  "judge-c": "judges/judge-c-power-and-responsibility.md",
};

const FORMAT_FILES = {
  advocate: "formats/advocate-output.md",
  judge: "formats/judge-output.md",
} as const;

function readAsset(relativePath: string): string {
  try {
    return readFileSync(path.join(ASSETS_DIR, relativePath), "utf8");
  } catch {
    throw new Error('Could not read the file assets/${relativePath}');
  }
}

/** Splits a profile file into its 'key: value' header and the unchanged body. */
function splitProfile(
  relativePath: string,
  text: string,
): { header: Map<string, string>; body: string } {
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) {
    throw new Error(
      'assets/${relativePath} has no header between two --- lines',
    );
  }
  const header = new Map<string, string>();
  for (const line of match[1].split(/\r?\n/)) {
    if (line.trim() === "") continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    header.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return { header, body: text.slice(match[0].length) };
}

function field(
  relativePath: string,
  header: Map<string, string>,
  name: string,
): string {
  const value = header.get(name);
  if (value === undefined || value === "") {
    throw new Error(
      'assets/${relativePath} is missing the header field: ${name}',
    );
  }
  return value;
}

export function loadChargeSheetText(caseId: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(caseId)) {
    throw new Error('Invalid case ID: ${caseId}');
  }
  return readAsset('charge-sheets/${caseId}.md');
}

export function loadAdvocates(): AdvocateProfile[] {
  return ADVOCATE_KEYS.map((key) => {
    const file = ADVOCATE_FILES[key];
    const { header, body } = splitProfile(file, readAsset(file));
    const headerKey = field(file, header, "key");
    if (headerKey !== key) {
      throw new Error(
        'assets/${file} has header key "${headerKey}", expected "${key}"',
      );
    }
    const side = field(file, header, "side");
    if (side !== "defence" && side !== "prosecution") {
      throw new Error(
        'assets/${file} has header field side "${side}", expected "defence" or "prosecution"',
      );
    }
    return {
      key,
      name: field(file, header, "name"),
      side,
      speaksFor: field(file, header, "speaks_for"),
      title: field(file, header, "title"),
      body,
    };
  });
}

export function loadJudges(): JudgeProfile[] {
  return JUDGE_KEYS.map((key) => {
    const file = JUDGE_FILES[key];
    const { header, body } = splitProfile(file, readAsset(file));
    const headerKey = field(file, header, "key");
    if (headerKey !== key) {
      throw new Error(
        'assets/${file} has header key "${headerKey}", expected "${key}"',
      );
    }
    return {
      key,
      name: field(file, header, "name"),
      basedOn: field(file, header, "based_on"),
      body,
    };
  });
}

export function loadOutputFormat(role: "advocate" | "judge"): string {
  return readAsset(FORMAT_FILES[role]);
}
EOF
cat > src/lib/charge-sheet/parse.ts <<'EOF'
export type ChargeSheet = {
  caseId: string;
  source: string;
  defendant: string;
  deceased?: string;
  whatHappened: string;
  question: string;
  allowedVerdicts: string;
  typeOfJudgment: string;
  agreedFacts: string[];
  openQuestions: string[];
  noteToJudges?: string;
  evidenceRules: string[];
  notAllowedAsEvidence?: string;
  /** The original input, unchanged. */
  text: string;
};

const REQUIRED = [
  "Case ID",
  "Source",
  "Defendant",
  "What happened",
  "Question",
  "Allowed verdicts",
  "Type of judgment",
  "Agreed facts",
] as const;

const OPTIONAL = [
  "Deceased",
  "Open questions",
  "Note to the judges",
  "Rules for using evidence",
  "Not allowed as evidence",
] as const;

const KNOWN: readonly string[] = [...REQUIRED, ...OPTIONAL];

const ALLOWED_VERDICTS_TEXT = "JUSTIFIED or NOT JUSTIFIED";

function bullets(text: string): string[] {
  const items: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const item = line.slice(2).trim();
      if (item !== "") items.push(item);
    }
  }
  return items;
}

export function parseChargeSheet(
  text: string,
): { ok: true; sheet: ChargeSheet } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const lines = text.split(/\r?\n/);

  const firstLine = lines.find((l) => l.trim() !== "");
  if (firstLine === undefined || firstLine.trimEnd() !== "# Charge sheet") {
    errors.push("The charge sheet must start with the heading: # Charge sheet");
  }

  // Collect sections: heading -> list of bodies (one per occurrence).
  const sections = new Map<string, string[]>();
  let current: { heading: string; lines: string[] } | null = null;
  const flush = () => {
    if (!current) return;
    const list = sections.get(current.heading) ?? [];
    list.push(current.lines.join("\n").trim());
    sections.set(current.heading, list);
  };
  for (const line of lines) {
    if (line.startsWith("## ")) {
      flush();
      current = { heading: line.slice(3).trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  flush();

  for (const heading of KNOWN) {
    const found = sections.get(heading);
    if (found && found.length > 1) {
      errors.push('Duplicate section: ${heading}');
    }
  }

  for (const heading of REQUIRED) {
    const found = sections.get(heading);
    if (!found) {
      errors.push('Missing section: ${heading}');
    } else if (found[0] === "") {
      errors.push('Section is empty: ${heading}');
    }
  }

  const get = (heading: string): string => sections.get(heading)?.[0] ?? "";

  if (get("Agreed facts") !== "" && bullets(get("Agreed facts")).length === 0) {
    errors.push("Agreed facts has no bullet items");
  }
  if (
    get("Allowed verdicts") !== "" &&
    get("Allowed verdicts") !== ALLOWED_VERDICTS_TEXT
  ) {
    errors.push(
      "Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED",
    );
  }

  if (errors.length > 0) return { ok: false, errors };

  const optionalText = (heading: string): string | undefined =>
    get(heading) === "" ? undefined : get(heading);

  return {
    ok: true,
    sheet: {
      caseId: get("Case ID"),
      source: get("Source"),
      defendant: get("Defendant"),
      deceased: optionalText("Deceased"),
      whatHappened: get("What happened"),
      question: get("Question"),
      allowedVerdicts: get("Allowed verdicts"),
      typeOfJudgment: get("Type of judgment"),
      agreedFacts: bullets(get("Agreed facts")),
      openQuestions: bullets(get("Open questions")),
      noteToJudges: optionalText("Note to the judges"),
      evidenceRules: bullets(get("Rules for using evidence")),
      notAllowedAsEvidence: optionalText("Not allowed as evidence"),
      text,
    },
  };
}
EOF
cat > src/lib/schemas/shared.ts <<'EOF'
import { z } from "zod";

/** A required string that is not empty after trimming. */
export const nonEmptyText = z
  .string({
    error: (issue) => (issue.input === undefined ? "is required" : "must be text"),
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
EOF
cat > src/lib/schemas/advocate.ts <<'EOF'
import { z } from "zod";
import { arrayError, nonEmptyText, objectError, statementAndAnswer } from "./shared";

export const MAX_CLOSING_WORDS = 120;

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

const lengthOf = (input: unknown): number =>
  Array.isArray(input) ? input.length : 0;

export const advocateOutputSchema = z.object(
  {
    position: nonEmptyText,
    points: z
      .array(z.object({ point: nonEmptyText, facts: nonEmptyText }, { error: objectError }), {
        error: arrayError,
      })
      .refine((a) => a.length === 3, {
        error: (issue) => 'needs exactly 3 items, got ${lengthOf(issue.input)}',
      }),
    strongest_point_against: statementAndAnswer,
    doubt: nonEmptyText,
    closing: nonEmptyText.refine((s) => countWords(s) <= MAX_CLOSING_WORDS, {
      error: (issue) =>
        'must be ${MAX_CLOSING_WORDS} words or fewer, got ${countWords(String(issue.input))}',
    }),
  },
  { error: objectError },
);

export type AdvocateOutput = z.infer<typeof advocateOutputSchema>;
EOF
cat > src/lib/schemas/judge.ts <<'EOF'
import { z } from "zod";
import { arrayError, nonEmptyText, objectError, statementAndAnswer } from "./shared";

export const VERDICTS = ["JUSTIFIED", "NOT JUSTIFIED"] as const;
export type Verdict = (typeof VERDICTS)[number];

export const judgeOutputSchema = z.object(
  {
    verdict: z.enum(VERDICTS, {
      error: 'must be "JUSTIFIED" or "NOT JUSTIFIED"',
    }),
    main_principle: nonEmptyText,
    reasons: z
      .array(z.object({ reason: nonEmptyText, facts: nonEmptyText }, { error: objectError }), {
        error: arrayError,
      })
      .refine((a) => a.length >= 2, {
        error: (issue) =>
          'needs at least 2 items, got ${Array.isArray(issue.input) ? issue.input.length : 0}',
      }),
    strongest_objection: statementAndAnswer,
    doubt: nonEmptyText,
  },
  { error: objectError },
);

export type JudgeOutput = z.infer<typeof judgeOutputSchema>;
EOF
cat > src/lib/schemas/parse-output.ts <<'EOF'
import type { ZodType } from "zod";

function stripOneFence(text: string): string {
  const match = /^'''(?:json)?\s*([\s\S]*?)\s*'''$/.exec(text);
  return match ? match[1] : text;
}

function pathToWords(path: ReadonlyArray<PropertyKey>): string {
  let out = "";
  for (const part of path) {
    if (typeof part === "number") out += '[${part + 1}]';
    else out += out === "" ? String(part) : '.${String(part)}';
  }
  return out === "" ? "output" : out;
}

export function parseAgentOutput<T>(
  raw: string,
  schema: ZodType<T>,
): { ok: true; value: T } | { ok: false; error: string } {
  const text = stripOneFence(raw.trim()).trim();
  if (text === "") return { ok: false, error: "Output was empty" };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "Output is not valid JSON" };
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => '${pathToWords(issue.path)}: ${issue.message}',
    );
    return { ok: false, error: 'Output broke the format: ${problems.join("; ")}' };
  }
  return { ok: true, value: result.data };
}
EOF`

**Tool error:**

````text
Contains brace with quote character (expansion obfuscation)
````

**→ Write:** `D:\tribunal\src\lib\assets\load.ts`

**Tool error:**

````text
<tool_use_error>File is in a directory that is denied by your permission settings.</tool_use_error>
````

**→ Write:** `D:\tribunal\src\lib\charge-sheet\parse.ts`

````text
File created successfully at: D:\tribunal\src\lib\charge-sheet\parse.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\schemas\shared.ts`

````text
File created successfully at: D:\tribunal\src\lib\schemas\shared.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\schemas\advocate.ts`

````text
File created successfully at: D:\tribunal\src\lib\schemas\advocate.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\schemas\judge.ts`

````text
File created successfully at: D:\tribunal\src\lib\schemas\judge.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\schemas\parse-output.ts`

````text
File created successfully at: D:\tribunal\src\lib\schemas\parse-output.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\charge-sheet\parse.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\charge-sheet\parse.test.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\schemas\advocate.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\schemas\advocate.test.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\schemas\judge.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\schemas\judge.test.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\schemas\parse-output.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\schemas\parse-output.test.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npx vitest run 2>&1 | tail -40; npm run typecheck 2>&1 | tail -15`

````text
 RUN  v5.1.2 D:/tribunal


 Test Files  5 passed (5)
      Tests  38 passed (38)
   Start at  14:31:14
   Duration  1.51s (import 63%, transform 29%, tests 4%, worker 3%)


> tribunal@0.1.0 typecheck
> tsc --noEmit
````

**→ Bash:** `npm run lint 2>&1 | tail -15; git status --short`

````text
> tribunal@0.1.0 lint
> eslint

 M package-lock.json
 M package.json
?? src/lib/charge-sheet/
?? src/lib/schemas/
````

## Plan

I'd planned to add `zod`, then write the asset loader, the charge sheet parser, the two schemas and the raw output checker, each with tests. Everything is done except the asset loader, which was blocked.

## Blocker

The Write tool refused to create `src/lib/assets/load.ts`: "File is in a directory that is denied by your permission settings". A permission rule seems to cover the `assets` directory name, which also matches `src/lib/assets/`. I did not work around it, for example by writing the file through the shell. I don't know whether the rule is deliberate. The loader and its test are therefore missing, and the loader's "Done when" checks are unmet.

The loader is fully written and was in my last attempt. It follows the spec: explicit key-to-file maps, a hand-parsed header, `\r\n` handling, errors that name the file and field, and a check that the header `key` matches. I can write it and `load.test.ts` as soon as you allow writes to `src/lib/assets/`, or if you tell me to create them another way.

## Report

Implemented: FR-1.2, FR-1.3, FR-3.1, FR-3.2, FR-3.3, FR-3.4, FR-4.5, NFR-3. All of these except the loader part of NFR-3.

Files changed:
- `package.json` and `package-lock.json` (added `zod`)
- `src/lib/charge-sheet/parse.ts` and `parse.test.ts`
- `src/lib/schemas/shared.ts`, `advocate.ts`, `judge.ts`, `parse-output.ts`
- `src/lib/schemas/advocate.test.ts`, `judge.test.ts`, `parse-output.test.ts`

Checks: typecheck pass, lint pass, tests 38 passed / 0 failed. `npm run build` was not run. The loader tests do not exist.

Not done / deviations:
- `src/lib/assets/load.ts` and its test are missing (see above).
- I added one small helper file that the turn didn't list, `src/lib/schemas/shared.ts`. It holds the non-empty-string rule and the shared error wording.
- In `parseAgentOutput` messages, list positions count from 1, so `points[2]` is the second point.
- No file in `src/` contains a default or fallback verdict. The verdict is a plain `z.enum` with no default.

Questions: Is the denied `assets` directory rule intentional? If not, please allow writes to `src/lib/assets/` so I can finish the loader.

---

**Run finished:** success · turns: 19 · duration: 154 s

**Permission denials:**
- Bash: `for f in assets/advocates/*.md assets/judges/*.md; do echo "== $f"; sed -n 1,8p $f | cat -A | cut -c1-80 | head -8; done; sed -n 27,60p assets/charge-sheets/TRB-JS-001.md | cut -c1-60; npm install zod 2>&1 | tail -3`
- Bash: `mkdir -p src/lib/charge-sheet src/lib/schemas && cat > src/lib/assets/load.ts <<'EOF'
import { readFileSync } from "node:fs";
import path from "node:path";
import { ASSETS_DIR } from "./paths";

export const ADVOCATE_KEYS = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
] as const;
export const JUDGE_KEYS = ["judge-a", "judge-b", "judge-c"] as const;

export type AdvocateKey = (typeof ADVOCATE_KEYS)[number];
export type JudgeKey = (typeof JUDGE_KEYS)[number];

export type AdvocateProfile = {
  key: AdvocateKey;
  name: string;
  side: "defence" | "prosecution";
  speaksFor: string;
  title: string;
  body: string;
};

export type JudgeProfile = {
  key: JudgeKey;
  name: string;
  basedOn: string;
  body: string;
};

const ADVOCATE_FILES: Record<AdvocateKey, string> = {
  "jon-snow": "advocates/jon-snow.md",
  "tyrion-lannister": "advocates/tyrion-lannister.md",
  "daenerys-targaryen": "advocates/daenerys-targaryen.md",
  "grey-worm": "advocates/grey-worm.md",
};

const JUDGE_FILES: Record<JudgeKey, string> = {
  "judge-a": "judges/judge-a-duty-and-right.md",
  "judge-b": "judges/judge-b-harm-and-liberty.md",
  "judge-c": "judges/judge-c-power-and-responsibility.md",
};

const FORMAT_FILES = {
  advocate: "formats/advocate-output.md",
  judge: "formats/judge-output.md",
} as const;

function readAsset(relativePath: string): string {
  try {
    return readFileSync(path.join(ASSETS_DIR, relativePath), "utf8");
  } catch {
    throw new Error(`Could not read the file assets/${relativePath}`);
  }
}

/** Splits a profile file into its `key: value` header and the unchanged body. */
function splitProfile(
  relativePath: string,
  text: string,
): { header: Map<string, string>; body: string } {
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) {
    throw new Error(
      `assets/${relativePath} has no header between two --- lines`,
    );
  }
  const header = new Map<string, string>();
  for (const line of match[1].split(/\r?\n/)) {
    if (line.trim() === "") continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    header.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return { header, body: text.slice(match[0].length) };
}

function field(
  relativePath: string,
  header: Map<string, string>,
  name: string,
): string {
  const value = header.get(name);
  if (value === undefined || value === "") {
    throw new Error(
      `assets/${relativePath} is missing the header field: ${name}`,
    );
  }
  return value;
}

export function loadChargeSheetText(caseId: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(caseId)) {
    throw new Error(`Invalid case ID: ${caseId}`);
  }
  return readAsset(`charge-sheets/${caseId}.md`);
}

export function loadAdvocates(): AdvocateProfile[] {
  return ADVOCATE_KEYS.map((key) => {
    const file = ADVOCATE_FILES[key];
    const { header, body } = splitProfile(file, readAsset(file));
    const headerKey = field(file, header, "key");
    if (headerKey !== key) {
      throw new Error(
        `assets/${file} has header key "${headerKey}", expected "${key}"`,
      );
    }
    const side = field(file, header, "side");
    if (side !== "defence" && side !== "prosecution") {
      throw new Error(
        `assets/${file} has header field side "${side}", expected "defence" or "prosecution"`,
      );
    }
    return {
      key,
      name: field(file, header, "name"),
      side,
      speaksFor: field(file, header, "speaks_for"),
      title: field(file, header, "title"),
      body,
    };
  });
}

export function loadJudges(): JudgeProfile[] {
  return JUDGE_KEYS.map((key) => {
    const file = JUDGE_FILES[key];
    const { header, body } = splitProfile(file, readAsset(file));
    const headerKey = field(file, header, "key");
    if (headerKey !== key) {
      throw new Error(
        `assets/${file} has header key "${headerKey}", expected "${key}"`,
      );
    }
    return {
      key,
      name: field(file, header, "name"),
      basedOn: field(file, header, "based_on"),
      body,
    };
  });
}

export function loadOutputFormat(role: "advocate" | "judge"): string {
  return readAsset(FORMAT_FILES[role]);
}
EOF
cat > src/lib/charge-sheet/parse.ts <<'EOF'
export type ChargeSheet = {
  caseId: string;
  source: string;
  defendant: string;
  deceased?: string;
  whatHappened: string;
  question: string;
  allowedVerdicts: string;
  typeOfJudgment: string;
  agreedFacts: string[];
  openQuestions: string[];
  noteToJudges?: string;
  evidenceRules: string[];
  notAllowedAsEvidence?: string;
  /** The original input, unchanged. */
  text: string;
};

const REQUIRED = [
  "Case ID",
  "Source",
  "Defendant",
  "What happened",
  "Question",
  "Allowed verdicts",
  "Type of judgment",
  "Agreed facts",
] as const;

const OPTIONAL = [
  "Deceased",
  "Open questions",
  "Note to the judges",
  "Rules for using evidence",
  "Not allowed as evidence",
] as const;

const KNOWN: readonly string[] = [...REQUIRED, ...OPTIONAL];

const ALLOWED_VERDICTS_TEXT = "JUSTIFIED or NOT JUSTIFIED";

function bullets(text: string): string[] {
  const items: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const item = line.slice(2).trim();
      if (item !== "") items.push(item);
    }
  }
  return items;
}

export function parseChargeSheet(
  text: string,
): { ok: true; sheet: ChargeSheet } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const lines = text.split(/\r?\n/);

  const firstLine = lines.find((l) => l.trim() !== "");
  if (firstLine === undefined || firstLine.trimEnd() !== "# Charge sheet") {
    errors.push("The charge sheet must start with the heading: # Charge sheet");
  }

  // Collect sections: heading -> list of bodies (one per occurrence).
  const sections = new Map<string, string[]>();
  let current: { heading: string; lines: string[] } | null = null;
  const flush = () => {
    if (!current) return;
    const list = sections.get(current.heading) ?? [];
    list.push(current.lines.join("\n").trim());
    sections.set(current.heading, list);
  };
  for (const line of lines) {
    if (line.startsWith("## ")) {
      flush();
      current = { heading: line.slice(3).trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  flush();

  for (const heading of KNOWN) {
    const found = sections.get(heading);
    if (found && found.length > 1) {
      errors.push(`Duplicate section: ${heading}`);
    }
  }

  for (const heading of REQUIRED) {
    const found = sections.get(heading);
    if (!found) {
      errors.push(`Missing section: ${heading}`);
    } else if (found[0] === "") {
      errors.push(`Section is empty: ${heading}`);
    }
  }

  const get = (heading: string): string => sections.get(heading)?.[0] ?? "";

  if (get("Agreed facts") !== "" && bullets(get("Agreed facts")).length === 0) {
    errors.push("Agreed facts has no bullet items");
  }
  if (
    get("Allowed verdicts") !== "" &&
    get("Allowed verdicts") !== ALLOWED_VERDICTS_TEXT
  ) {
    errors.push(
      "Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED",
    );
  }

  if (errors.length > 0) return { ok: false, errors };

  const optionalText = (heading: string): string | undefined =>
    get(heading) === "" ? undefined : get(heading);

  return {
    ok: true,
    sheet: {
      caseId: get("Case ID"),
      source: get("Source"),
      defendant: get("Defendant"),
      deceased: optionalText("Deceased"),
      whatHappened: get("What happened"),
      question: get("Question"),
      allowedVerdicts: get("Allowed verdicts"),
      typeOfJudgment: get("Type of judgment"),
      agreedFacts: bullets(get("Agreed facts")),
      openQuestions: bullets(get("Open questions")),
      noteToJudges: optionalText("Note to the judges"),
      evidenceRules: bullets(get("Rules for using evidence")),
      notAllowedAsEvidence: optionalText("Not allowed as evidence"),
      text,
    },
  };
}
EOF
cat > src/lib/schemas/shared.ts <<'EOF'
import { z } from "zod";

/** A required string that is not empty after trimming. */
export const nonEmptyText = z
  .string({
    error: (issue) => (issue.input === undefined ? "is required" : "must be text"),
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
EOF
cat > src/lib/schemas/advocate.ts <<'EOF'
import { z } from "zod";
import { arrayError, nonEmptyText, objectError, statementAndAnswer } from "./shared";

export const MAX_CLOSING_WORDS = 120;

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

const lengthOf = (input: unknown): number =>
  Array.isArray(input) ? input.length : 0;

export const advocateOutputSchema = z.object(
  {
    position: nonEmptyText,
    points: z
      .array(z.object({ point: nonEmptyText, facts: nonEmptyText }, { error: objectError }), {
        error: arrayError,
      })
      .refine((a) => a.length === 3, {
        error: (issue) => `needs exactly 3 items, got ${lengthOf(issue.input)}`,
      }),
    strongest_point_against: statementAndAnswer,
    doubt: nonEmptyText,
    closing: nonEmptyText.refine((s) => countWords(s) <= MAX_CLOSING_WORDS, {
      error: (issue) =>
        `must be ${MAX_CLOSING_WORDS} words or fewer, got ${countWords(String(issue.input))}`,
    }),
  },
  { error: objectError },
);

export type AdvocateOutput = z.infer<typeof advocateOutputSchema>;
EOF
cat > src/lib/schemas/judge.ts <<'EOF'
import { z } from "zod";
import { arrayError, nonEmptyText, objectError, statementAndAnswer } from "./shared";

export const VERDICTS = ["JUSTIFIED", "NOT JUSTIFIED"] as const;
export type Verdict = (typeof VERDICTS)[number];

export const judgeOutputSchema = z.object(
  {
    verdict: z.enum(VERDICTS, {
      error: 'must be "JUSTIFIED" or "NOT JUSTIFIED"',
    }),
    main_principle: nonEmptyText,
    reasons: z
      .array(z.object({ reason: nonEmptyText, facts: nonEmptyText }, { error: objectError }), {
        error: arrayError,
      })
      .refine((a) => a.length >= 2, {
        error: (issue) =>
          `needs at least 2 items, got ${Array.isArray(issue.input) ? issue.input.length : 0}`,
      }),
    strongest_objection: statementAndAnswer,
    doubt: nonEmptyText,
  },
  { error: objectError },
);

export type JudgeOutput = z.infer<typeof judgeOutputSchema>;
EOF
cat > src/lib/schemas/parse-output.ts <<'EOF'
import type { ZodType } from "zod";

function stripOneFence(text: string): string {
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/.exec(text);
  return match ? match[1] : text;
}

function pathToWords(path: ReadonlyArray<PropertyKey>): string {
  let out = "";
  for (const part of path) {
    if (typeof part === "number") out += `[${part + 1}]`;
    else out += out === "" ? String(part) : `.${String(part)}`;
  }
  return out === "" ? "output" : out;
}

export function parseAgentOutput<T>(
  raw: string,
  schema: ZodType<T>,
): { ok: true; value: T } | { ok: false; error: string } {
  const text = stripOneFence(raw.trim()).trim();
  if (text === "") return { ok: false, error: "Output was empty" };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "Output is not valid JSON" };
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `${pathToWords(issue.path)}: ${issue.message}`,
    );
    return { ok: false, error: `Output broke the format: ${problems.join("; ")}` };
  }
  return { ok: true, value: result.data };
}
EOF`
- Write: `D:\tribunal\src\lib\assets\load.ts`


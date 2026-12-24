# Builder transcript

- Model: `claude-sonnet-5-5`
- Claude Code: `2.1.353`
- Permission mode: `acceptEdits`
- Session: `f83aaf59-b716-4049-a5b3-4e236c28f6d1`

I'll start by reading the spec, the decisions and the existing modules.

**→ Bash:** `git ls-files | grep -v '^assets/' | head -100 && cat package.json next.config.ts .env.example && ls docs/decisions`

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

````text
.claude/builder-settings.json
.env.example
.gitignore
AGENTS.md
CLAUDE.md
README.md
SPEC.md
docs/PLAN.md
docs/PROCESS.md
docs/decisions/0001-stack.md
docs/decisions/0002-one-request-per-agent.md
docs/decisions/0003-failure-is-visible.md
docs/decisions/0004-charge-sheet-format.md
docs/decisions/0005-opencode-model.md
docs/decisions/0006-opencode-model-gemini.md
docs/decisions/0007-builder-claude-code.md
docs/decisions/0008-two-versions.md
docs/decisions/0009-database-driver-and-provider-limits.md
docs/turns/001-output-part1.md
docs/turns/001-output-part2.md
docs/turns/001-prompt.md
docs/turns/001.md
docs/turns/002-output-attempt1.md
docs/turns/002-output-attempt2-resume.md
docs/turns/002-output-attempt2.md
docs/turns/002-prompt.md
docs/turns/002-transcript-attempt2-resume.jsonl
docs/turns/002-transcript-attempt2.jsonl
docs/turns/002.md
docs/turns/003-output.md
docs/turns/003-prompt.md
docs/turns/003-transcript.jsonl
docs/turns/003.md
docs/turns/004-prompt.md
docs/turns/TEMPLATE.md
eslint.config.mjs
next.config.ts
package-lock.json
package.json
src/app/favicon.ico
… (91 more lines in the .jsonl transcript)
````

**→ Bash:** `cat docs/decisions/0002*.md docs/decisions/0003*.md docs/decisions/0008*.md docs/decisions/0009*.md; for f in src/lib/models.ts src/lib/assets/load.ts src/lib/assets/paths.ts src/lib/charge-sheet/parse.ts src/lib/prompts/types.ts src/lib/prompts/advocate.ts src/lib/prompts/judge.ts src/lib/prompts/retry.ts src/lib/schemas/parse-output.ts src/lib/schemas/shared.ts src/lib/schemas/judge.ts src/lib/schemas/advocate.ts; do echo "=== $f"; cat $f; done; cat tsconfig.json vitest.config.mts eslint.config.mjs .gitignore`

**Tool error:**

````text
A variable in this command can't be checked before it runs
````

**→ Bash:** `cat docs/decisions/0002*.md docs/decisions/0003*.md docs/decisions/0008*.md docs/decisions/0009*.md`

````text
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
… (42 more lines in the .jsonl transcript)
````

**→ Bash:** `cat src/lib/models.ts src/lib/assets/load.ts src/lib/assets/paths.ts src/lib/prompts/types.ts src/lib/prompts/advocate.ts src/lib/prompts/judge.ts src/lib/prompts/retry.ts`

````text
import type { AdvocateKey, JudgeKey } from "./assets/load";

export const VERSIONS = ["one-model", "seven-models"] as const;
export type Version = (typeof VERSIONS)[number];

export type AgentKey = AdvocateKey | JudgeKey;

/**
 * The one place that maps (version, agent) to a model (FR-2.8).
 * Returns null when no model is configured. There is no fallback model.
 */
export function modelFor(
  version: Version,
  // Unused in version 1: every agent gets the same model.
  _agentKey: AgentKey,
  env: { TRIBUNAL_MODEL?: string | undefined },
): string | null {
  if (version === "seven-models") {
    throw new Error("Version 2 is not available yet");
  }
  const model = env.TRIBUNAL_MODEL?.trim();
  return model ? model : null;
}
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
… (261 more lines in the .jsonl transcript)
````

**→ Bash:** `cat src/lib/schemas/parse-output.ts src/lib/schemas/shared.ts src/lib/schemas/judge.ts src/lib/schemas/advocate.ts; grep -n "export" src/lib/charge-sheet/parse.ts; cat tsconfig.json vitest.config.mts eslint.config.mjs .gitignore`

````text
import type { ZodType } from "zod";

function stripOneFence(text: string): string {
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/.exec(text);
  return match ? match[1] : text;
}

/** Field path in plain words. List positions count from 1: points[2] is the second point. */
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
    return {
      ok: false,
      error: `Output broke the format: ${problems.join("; ")}`,
    };
… (193 more lines in the .jsonl transcript)
````

**→ Bash:** `sed -n 1,200p src/lib/charge-sheet/parse.ts; cat src/lib/prompts/instructions.ts | head -60; ls node_modules | head -3; git log -3 --stat | head -40`

````text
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
… (185 more lines in the .jsonl transcript)
````

**→ Bash:** `npm install drizzle-orm postgres server-only 2>&1 | tail -3 && npm install -D drizzle-kit @electric-sql/pglite 2>&1 | tail -3; grep -E "drizzle|postgres|pglite|server-only" package.json`

````text
  run `npm fund` for details

found 0 vulnerabilities
npm warn install-scripts   esbuild@0.25.12 (postinstall: node install.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
    "drizzle-orm": "^0.45.4",
    "postgres": "^4.3.0",
    "server-only": "^0.0.1",
    "@electric-sql/pglite": "^0.6.4",
    "drizzle-kit": "^0.31.11",
````

**→ Bash:** `mkdir -p src/db src/lib/llm src/lib/runs scripts && cat > next.config.ts <<'EOF'
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The case text in assets/ is read from disk at run time, so it must ship
  // with every server route on Vercel.
  outputFileTracingIncludes: {
    "/**/*": ["./assets/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
EOF
cat > src/lib/errors.ts <<'EOF'
/** An error whose message is plain enough to show to a user as it is. */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}
EOF
cat > src/db/schema.ts <<'EOF'
import { sql } from "drizzle-orm";
import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { ChatMessage } from "@/lib/prompts/types";

/** SPEC §6.2. Run status is not stored: it is derived from the agent rows (FR-4.7). */
export const runs = pgTable("runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql'now()'),
  caseId: text("case_id").notNull(),
  chargeSheet: text("charge_sheet").notNull(),
  version: text("version", { enum: ["one-model", "seven-models"] }).notNull(),
});

export const agentResults = pgTable(
  "agent_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    runId: uuid("run_id")
      .notNull()
      .references(() => runs.id, { onDelete: "cascade" }),
    agentKey: text("agent_key").notNull(),
    role: text("role", { enum: ["advocate", "judge"] }).notNull(),
    status: text("status", { enum: ["pending", "running", "ok", "failed"] })
      .notNull()
      .default("pending"),
    /** Null when no model was configured when the run was created. */
    modelRequested: text("model_requested"),
    /** As the provider reported it; null until it reports one. */
    modelUsed: text("model_used"),
    attempts: integer("attempts").notNull().default(0),
    busyWaits: integer("busy_waits").notNull().default(0),
    prompt: jsonb("prompt").$type<ChatMessage[]>(),
    rawOutput: text("raw_output"),
    output: jsonb("output").$type<unknown>(),
    error: text("error"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [unique("agent_results_run_id_agent_key_unique").on(t.runId, t.agentKey)],
);

export type RunRow = typeof runs.$inferSelect;
export type AgentRow = typeof agentResults.$inferSelect;
EOF
cat > drizzle.config.ts <<'EOF'
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
EOF
cat > scripts/migrate.mjs <<'EOF'
// Applies the SQL files in drizzle/ to the database named by DATABASE_URL.
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Nothing was changed.");
  process.exit(1);
}

const client = postgres(url, { max: 1, prepare: false });
try {
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  console.log("Migrations applied.");
} catch (error) {
  console.error(
    "Migration failed:",
    error instanceof Error ? error.message : "unknown error",
  );
  process.exitCode = 1;
} finally {
  await client.end();
}
EOF
npm pkg set scripts.db:generate="drizzle-kit generate" scripts.db:migrate="node scripts/migrate.mjs" && npx drizzle-kit generate 2>&1 | tail -8; ls drizzle; cat drizzle/*.sql`

**Tool error:**

````text
A quote after an opening brace in this command can't be checked before it runs
````

**→ Write:** `D:\tribunal\next.config.ts`

````text
The file D:\tribunal\next.config.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\errors.ts`

````text
File created successfully at: D:\tribunal\src\lib\errors.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\db\schema.ts`

````text
File created successfully at: D:\tribunal\src\db\schema.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\drizzle.config.ts`

````text
File created successfully at: D:\tribunal\drizzle.config.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\scripts\migrate.mjs`

````text
File created successfully at: D:\tribunal\scripts\migrate.mjs (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npm pkg set "scripts.db:generate=drizzle-kit generate" "scripts.db:migrate=node scripts/migrate.mjs" && npx drizzle-kit generate 2>&1 | tail -8; ls drizzle; cat drizzle/*.sql`

````text
No config path provided, using default 'drizzle.config.ts'
Reading config file 'D:\tribunal\drizzle.config.ts'
2 tables
agent_results 15 columns 0 indexes 1 fks
runs 5 columns 0 indexes 0 fks

[✓] Your SQL migration file ➜ drizzle\0000_talented_cobalt_man.sql 🚀
0000_talented_cobalt_man.sql
meta
CREATE TABLE "agent_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"run_id" uuid NOT NULL,
	"agent_key" text NOT NULL,
	"role" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"model_requested" text,
	"model_used" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"busy_waits" integer DEFAULT 0 NOT NULL,
	"prompt" jsonb,
	"raw_output" text,
	"output" jsonb,
	"error" text,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	CONSTRAINT "agent_results_run_id_agent_key_unique" UNIQUE("run_id","agent_key")
);
--> statement-breakpoint
CREATE TABLE "runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"case_id" text NOT NULL,
	"charge_sheet" text NOT NULL,
	"version" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agent_results" ADD CONSTRAINT "agent_results_run_id_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."runs"("id") ON DELETE cascade ON UPDATE no action;
````

**→ Write:** `D:\tribunal\src\db\client.ts`

````text
File created successfully at: D:\tribunal\src\db\client.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\db\queries.ts`

````text
File created successfully at: D:\tribunal\src\db\queries.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\llm\types.ts`

````text
File created successfully at: D:\tribunal\src\lib\llm\types.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\llm\openrouter.ts`

````text
File created successfully at: D:\tribunal\src\lib\llm\openrouter.ts (file state is current in your context — no need to Read it back)
````

I've added the schema, migration, DB client, queries and LLM client. I'm now writing the executor, status and service modules.

**→ Write:** `D:\tribunal\src\lib\runs\execute.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\execute.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\runs\status.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\status.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\runs\service.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\service.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\runs\api.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\api.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\runs\deps.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\deps.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `mkdir -p "src/app/api/runs/[id]/agents/[key]" && cat > src/app/api/runs/route.ts <<'EOF'
import { handleCreateRun } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const rawBody = await request.text();
  return jsonResponse(await handleCreateRun(getRunDeps, rawBody));
}
EOF
cat > "src/app/api/runs/[id]/route.ts" <<'EOF'
import { handleGetRun } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const detail = new URL(request.url).searchParams.get("detail") === "1";
  return jsonResponse(await handleGetRun(getRunDeps, id, detail));
}
EOF
cat > "src/app/api/runs/[id]/agents/[key]/route.ts" <<'EOF'
import { handleRunAgent } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";
// One agent's LLM call, its retry and its waits must fit in this (SPEC 6.1).
export const maxDuration = 300;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; key: string }> },
): Promise<Response> {
  const { id, key } = await params;
  return jsonResponse(await handleRunAgent(getRunDeps, id, key));
}
EOF
cat > .env.example <<'EOF'
# Server-only API key for OpenRouter; never commit a real value.
OPENROUTER_API_KEY=
# OpenRouter model id used for all agents in a run.
TRIBUNAL_MODEL=
# Neon Postgres connection string used by the app.
DATABASE_URL=
# Testing only: points the LLM client at a local stand-in server. Leave empty in production.
OPENROUTER_BASE_URL=
EOF
npm run typecheck 2>&1 | tail -30`

**Tool error:**

````text
Parser skipped input between top-level statements
````

**→ Bash:** `mkdir -p "src/app/api/runs/[id]/agents/[key]"`

**Tool error:**

````text
*, ? and square brackets count as wildcards, so what this may change or delete can't be checked. A path without them can be.
````

**→ Write:** `D:\tribunal\src\app\api\runs\route.ts`

````text
File created successfully at: D:\tribunal\src\app\api\runs\route.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\app\api\runs\[id]\route.ts`

````text
File created successfully at: D:\tribunal\src\app\api\runs\[id]\route.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\app\api\runs\[id]\agents\[key]\route.ts`

````text
File created successfully at: D:\tribunal\src\app\api\runs\[id]\agents\[key]\route.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\.env.example`

````text
The file D:\tribunal\.env.example has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npm run typecheck 2>&1 | tail -30`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit

src/lib/runs/service.ts(339,9): error TS2322: Type 'ZodObject<{ verdict: ZodEnum<{ JUSTIFIED: "JUSTIFIED"; "NOT JUSTIFIED": "NOT JUSTIFIED"; }>; main_principle: ZodString; reasons: ZodArray<ZodObject<{ reason: ZodString; facts: ZodString; }, $strip>>; strongest_objection: ZodObject<...>; doubt: ZodString; }, $strip> | ZodObject<...>' is not assignable to type 'ZodType<{ verdict: "JUSTIFIED" | "NOT JUSTIFIED"; main_principle: string; reasons: { reason: string; facts: string; }[]; strongest_objection: { statement: string; answer: string; }; doubt: string; }, unknown, $ZodTypeInternals<...>>'.
  Type 'ZodObject<{ position: ZodString; points: ZodArray<ZodObject<{ point: ZodString; facts: ZodString; }, $strip>>; strongest_point_against: ZodObject<...>; doubt: ZodString; closing: ZodString; }, $strip>' is not assignable to type 'ZodType<{ verdict: "JUSTIFIED" | "NOT JUSTIFIED"; main_principle: string; reasons: { reason: string; facts: string; }[]; strongest_objection: { statement: string; answer: string; }; doubt: string; }, unknown, $ZodTypeInternals<...>>'.
    Types of property '_output' are incompatible.
      Type '{ position: string; points: { point: string; facts: string; }[]; strongest_point_against: { statement: string; answer: string; }; doubt: string; closing: string; }' is missing the following properties from type '{ verdict: "JUSTIFIED" | "NOT JUSTIFIED"; main_principle: string; reasons: { reason: string; facts: string; }[]; strongest_objection: { statement: string; answer: string; }; doubt: string; }': verdict, main_principle, reasons, strongest_objection
````

**→ Bash:** `sed -i 's/const result = await executeAgent(/const result = await executeAgent<unknown>(/' src/lib/runs/service.ts && npm run typecheck 2>&1 | tail -15`

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: sed -i 's/const result = await executeAgent(/const result = await executeAgent<unknown>(/' src/lib/runs/service.ts && npm run typecheck 2>&1
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npm run typecheck 2>&1 | tail -15`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit
````

**→ Write:** `D:\tribunal\src\lib\runs\test-helpers.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\test-helpers.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\runs\execute.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\execute.test.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\runs\status.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\status.test.ts (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\lib\runs\status.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\status.test.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npx vitest run src/lib/runs 2>&1 | tail -40`

````text
 RUN  v5.1.2 D:/tribunal


 Test Files  2 passed (2)
      Tests  24 passed (24)
   Start at  13:50:28
   Duration  3.13s (import 77%, transform 17%, tests 4%, worker 2%)
````

Executor and status tests pass. Next are the service tests on PGlite, the API handler tests, and the OpenRouter client tests.

**→ Write:** `D:\tribunal\src\lib\runs\service.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\service.test.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `grep -n "stores no model" -A 30 src/lib/runs/service.test.ts | head -5`

````text
92:  it("stores no model when none is configured, and the agent then fails with the plain reason", async () => {
93-    const client = fakeClient(() => {
94-      throw new Error("the fake client should not be reached with a model");
95-    });
96-    // The fake client stands in for the real one, which refuses an empty model.
````

**→ Read:** `D:\tribunal\src\lib\runs\service.test.ts`

````text
90	  });
91	
92	  it("stores no model when none is configured, and the agent then fails with the plain reason", async () => {
93	    const client = fakeClient(() => {
94	      throw new Error("the fake client should not be reached with a model");
95	    });
96	    // The fake client stands in for the real one, which refuses an empty model.
97	    const noModelClient = {
98	      calls: client.calls,
99	      async complete(input: { model: string }) {
100	        return input.model === ""
101	          ? ({
102	              kind: "error",
103	              message: "The server has no model configured",
104	            } as const)
105	          : client.complete(input as never);
106	      },
107	    };
108	    const deps = makeDeps(db, noModelClient as never, { env: {} });
109	    const id = await newRun(deps);
110	    const rows = await db.select().from(agentResults);
111	    expect(rows.every((r) => r.modelRequested === null)).toBe(true);
112	
113	    const result = await runAgent(deps, id, "jon-snow");
114	    expect(result.kind === "state" && result.agent.status).toBe("failed");
115	    expect(result.kind === "state" && result.agent.error).toBe(
116	      "The server has no model configured",
117	    );
118	  });
119	});
120	
121	describe("a full run", () => {
````

**→ Bash:** `python3 - <<'EOF'
import re
p='src/lib/runs/service.test.ts'
s=open(p,encoding='utf8').read()
start=s.index('    const client = fakeClient(() => {\n      throw new Error("the fake client should not be reached')
end=s.index('    const deps = makeDeps(db, noModelClient as never, { env: {} });')
s=s[:start]+'''    // The real client refuses an empty model before it makes any request.
    const client = createOpenRouterClient({
      apiKey: "test-key",
      fetchImpl: async () => {
        throw new Error("no request should be made without a model");
      },
    });
'''+s[end:].replace('makeDeps(db, noModelClient as never, { env: {} })','makeDeps(db, client, { env: {} })',1)
s=s.replace('import { loadChargeSheetText } from "../assets/load";','import { loadChargeSheetText } from "../assets/load";\nimport { createOpenRouterClient } from "../llm/openrouter";')
open(p,'w',encoding='utf8').write(s)
EOF`

**Tool error:**

````text
This command requires approval
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.test.ts has been updated successfully.
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { eq } from "drizzle-orm";
2	import { beforeAll, beforeEach, describe, expect, it } from "vitest";
3	import type { Db } from "../../db/queries";
4	import { agentResults, runs } from "../../db/schema";
5	import { loadChargeSheetText } from "../assets/load";
[your edit]
7	import {
8	  AGENT_KEYS,
9	  createRun,
````

**→ Write:** `D:\tribunal\src\lib\llm\openrouter.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\llm\openrouter.test.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npx vitest run src/lib/llm src/lib/runs/service.test.ts 2>&1 | tail -60`

````text
 RUN  v5.1.2 D:/tribunal


 Test Files  2 passed (2)
      Tests  41 passed (41)
   Start at  13:51:45
   Duration  17.13s (tests 82%, import 13%, transform 5%)
````

**→ Write:** `D:\tribunal\src\lib\runs\api.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\runs\api.test.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `npm run typecheck 2>&1 | tail -20; npm run lint 2>&1 | tail -30`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit


> tribunal@0.1.0 lint
> eslint
````

Typecheck and lint pass. I'm running the full test suite and the build with no environment variables.

**→ Bash:** `npm test 2>&1 | tail -15`

**→ Bash:** `env -u DATABASE_URL -u OPENROUTER_API_KEY -u TRIBUNAL_MODEL npm run build 2>&1 | tail -30`

````text
> tribunal@0.1.0 test
> vitest run


 RUN  v5.1.2 D:/tribunal


 Test Files  15 passed (15)
      Tests  145 passed (145)
   Start at  13:52:52
   Duration  12.72s (tests 61%, import 34%, transform 4%, worker 1%)
````

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: env -u DATABASE_URL -u OPENROUTER_API_KEY -u TRIBUNAL_MODEL npm run build 2>&1
````

**→ Bash:** `npm run build 2>&1 | tail -30`

````text
> tribunal@0.1.0 build
> next build

▲ Next.js 16.5.3 (Turbopack)
✓ Running next.config.ts took 187ms

  Creating an optimized production build ...
✓ Compiled successfully in 6.4s
  Running TypeScript ...
  Finished TypeScript in 6.6s ...
  Collecting page data using 7 workers ...
  Generating static pages using 7 workers (0/4) ...
  Generating static pages using 7 workers (1/4) 
  Generating static pages using 7 workers (2/4) 
  Generating static pages using 7 workers (3/4) 
✓ Generating static pages using 7 workers (4/4) in 348ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/runs
├ ƒ /api/runs/[id]
└ ƒ /api/runs/[id]/agents/[key]


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
````

**→ Bash:** `echo "env: [${DATABASE_URL}][${OPENROUTER_API_KEY}][${TRIBUNAL_MODEL}]"; git status --short | head -40`

**Tool error:**

````text
A variable in braces in this command can't be checked before it runs
````

**→ Grep:** `majority|overall|consensus|tally|UNDECIDED|average in D:\tribunal\src`

````text
No matches found
````

**→ Bash:** `git status --short`

````text
 M .env.example
 M next.config.ts
 M package-lock.json
 M package.json
?? drizzle.config.ts
?? drizzle/
?? scripts/
?? src/app/api/
?? src/db/
?? src/lib/errors.ts
?? src/lib/llm/
?? src/lib/runs/
````

**→ Bash:** `printenv DATABASE_URL OPENROUTER_API_KEY TRIBUNAL_MODEL OPENROUTER_BASE_URL | wc -l`

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: printenv DATABASE_URL OPENROUTER_API_KEY TRIBUNAL_MODEL OPENROUTER_BASE_URL
````

## Plan
Files: `next.config.ts`, `src/db/` (schema, client, queries), `drizzle/` with `drizzle.config.ts` and `scripts/migrate.mjs`, `src/lib/llm/`, `src/lib/runs/` (execute, status, service, api, deps), three route files under `src/app/api/runs/`, `.env.example`, and tests. Requirements: FR-1.2, 1.4, 2.1–2.8, 4.1–4.9, NFR-1.

All the checks below passed, and no pages were built.

## Report
**Implemented:** FR-1.2, FR-1.4, FR-2.1–2.8, FR-4.1–4.9, NFR-1 (server side only).

**Files changed:**
- **Config:** `next.config.ts` has `cacheComponents` and `partialPrefetching` removed and `outputFileTracingIncludes` added for `assets/**/*`. `package.json` gains the scripts `db:generate` and `db:migrate` and the allowed dependencies.
- **Database:** `src/db/{schema,client,queries}.ts`, `drizzle.config.ts`, `drizzle/0000_*.sql`, `scripts/migrate.mjs`.
- **LLM client:** `src/lib/llm/{types,openrouter}.ts`.
- **Run engine:** `src/lib/runs/{execute,status,service,api,deps}.ts` and `src/lib/errors.ts`.
- **Routes:** `src/app/api/runs/route.ts`, `src/app/api/runs/[id]/route.ts`, `src/app/api/runs/[id]/agents/[key]/route.ts`.
- **Tests:** `execute.test.ts`, `status.test.ts`, `service.test.ts`, `api.test.ts`, `openrouter.test.ts`, plus `test-helpers.ts` (shared fixtures).
- **Env:** `.env.example` has `OPENROUTER_BASE_URL=` marked as testing only.

**Checks:** typecheck pass, lint pass, tests 145 passed / 0 failed (15 files), `npm run build` pass. I did not set any environment variables when running the build, but I did not confirm the shell had none set. A grep of non-test `src/` for majority, overall, consensus, tally, average and UNDECIDED returns nothing.

**Not done / deviations:**
- **Request body:** the body format is `{"chargeSheet": "..."}`, an assumption since the spec gave no field name. I read "body at most 50,000 characters" as the raw request body, so JSON escaping makes the usable sheet slightly shorter.
- **LLM client interface:** `model` is a plain string, and an empty string means "no model configured". When no model is configured at run creation, `model_requested` is stored as null.
- **Reported model:** `LlmResult.ok.model` is null when the provider reports no model. `model_used` then stays null instead of copying the requested one.
- **Stored prompt:** the stored `prompt` is the messages of the last request sent. After a retry it holds the original messages plus the rejected answer plus the correction. It is saved when each attempt starts, so a reviewer sees it even if the run dies.
- **Migrations:** `db:migrate` needs `DATABASE_URL` already in the environment, because it does not read `.env` files. I did not run it against a real database. The migration is applied to PGlite in every database test.
- **Dependencies:** `server-only` is imported only by `src/db/client.ts` and `src/lib/runs/deps.ts`, because it throws under Vitest. The route logic sits in `src/lib/runs/api.ts` so tests can reach it.
- **Not verified:** nothing was run against a real Neon database or OpenRouter. Only PGlite and fakes were used.

**Questions:**
1. Should the 50,000-character limit apply to the charge sheet text rather than the raw JSON body?
2. A stuck `running` row is shown as failed after 5 minutes but stays `running` in storage. A later request for it returns that stored state and makes no new call. Is that what you want, or should a stale row be marked `failed` in storage?

---

**Run finished:** success · turns: 57 · duration: 528 s

**Permission denials:**
- Bash: `cat docs/decisions/0002*.md docs/decisions/0003*.md docs/decisions/0008*.md docs/decisions/0009*.md; for f in src/lib/models.ts src/lib/assets/load.ts src/lib/assets/paths.ts src/lib/charge-sheet/parse.ts src/lib/prompts/types.ts src/lib/prompts/advocate.ts src/lib/prompts/judge.ts src/lib/prompts/retry.ts src/lib/schemas/parse-output.ts src/lib/schemas/shared.ts src/lib/schemas/judge.ts src/lib/schemas/advocate.ts; do echo "=== $f"; cat $f; done; cat tsconfig.json vitest.config.mts eslint.config.mjs .gitignore`
- Bash: `mkdir -p src/db src/lib/llm src/lib/runs scripts && cat > next.config.ts <<'EOF'
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The case text in assets/ is read from disk at run time, so it must ship
  // with every server route on Vercel.
  outputFileTracingIncludes: {
    "/**/*": ["./assets/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
EOF
cat > src/lib/errors.ts <<'EOF'
/** An error whose message is plain enough to show to a user as it is. */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}
EOF
cat > src/db/schema.ts <<'EOF'
import { sql } from "drizzle-orm";
import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { ChatMessage } from "@/lib/prompts/types";

/** SPEC §6.2. Run status is not stored: it is derived from the agent rows (FR-4.7). */
export const runs = pgTable("runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql`now()`),
  caseId: text("case_id").notNull(),
  chargeSheet: text("charge_sheet").notNull(),
  version: text("version", { enum: ["one-model", "seven-models"] }).notNull(),
});

export const agentResults = pgTable(
  "agent_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    runId: uuid("run_id")
      .notNull()
      .references(() => runs.id, { onDelete: "cascade" }),
    agentKey: text("agent_key").notNull(),
    role: text("role", { enum: ["advocate", "judge"] }).notNull(),
    status: text("status", { enum: ["pending", "running", "ok", "failed"] })
      .notNull()
      .default("pending"),
    /** Null when no model was configured when the run was created. */
    modelRequested: text("model_requested"),
    /** As the provider reported it; null until it reports one. */
    modelUsed: text("model_used"),
    attempts: integer("attempts").notNull().default(0),
    busyWaits: integer("busy_waits").notNull().default(0),
    prompt: jsonb("prompt").$type<ChatMessage[]>(),
    rawOutput: text("raw_output"),
    output: jsonb("output").$type<unknown>(),
    error: text("error"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [unique("agent_results_run_id_agent_key_unique").on(t.runId, t.agentKey)],
);

export type RunRow = typeof runs.$inferSelect;
export type AgentRow = typeof agentResults.$inferSelect;
EOF
cat > drizzle.config.ts <<'EOF'
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
EOF
cat > scripts/migrate.mjs <<'EOF'
// Applies the SQL files in drizzle/ to the database named by DATABASE_URL.
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Nothing was changed.");
  process.exit(1);
}

const client = postgres(url, { max: 1, prepare: false });
try {
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  console.log("Migrations applied.");
} catch (error) {
  console.error(
    "Migration failed:",
    error instanceof Error ? error.message : "unknown error",
  );
  process.exitCode = 1;
} finally {
  await client.end();
}
EOF
npm pkg set scripts.db:generate="drizzle-kit generate" scripts.db:migrate="node scripts/migrate.mjs" && npx drizzle-kit generate 2>&1 | tail -8; ls drizzle; cat drizzle/*.sql`
- Bash: `mkdir -p "src/app/api/runs/[id]/agents/[key]" && cat > src/app/api/runs/route.ts <<'EOF'
import { handleCreateRun } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const rawBody = await request.text();
  return jsonResponse(await handleCreateRun(getRunDeps, rawBody));
}
EOF
cat > "src/app/api/runs/[id]/route.ts" <<'EOF'
import { handleGetRun } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const detail = new URL(request.url).searchParams.get("detail") === "1";
  return jsonResponse(await handleGetRun(getRunDeps, id, detail));
}
EOF
cat > "src/app/api/runs/[id]/agents/[key]/route.ts" <<'EOF'
import { handleRunAgent } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";
// One agent's LLM call, its retry and its waits must fit in this (SPEC 6.1).
export const maxDuration = 300;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; key: string }> },
): Promise<Response> {
  const { id, key } = await params;
  return jsonResponse(await handleRunAgent(getRunDeps, id, key));
}
EOF
cat > .env.example <<'EOF'
# Server-only API key for OpenRouter; never commit a real value.
OPENROUTER_API_KEY=
# OpenRouter model id used for all agents in a run.
TRIBUNAL_MODEL=
# Neon Postgres connection string used by the app.
DATABASE_URL=
# Testing only: points the LLM client at a local stand-in server. Leave empty in production.
OPENROUTER_BASE_URL=
EOF
npm run typecheck 2>&1 | tail -30`
- Bash: `mkdir -p "src/app/api/runs/[id]/agents/[key]"`
- Bash: `sed -i 's/const result = await executeAgent(/const result = await executeAgent<unknown>(/' src/lib/runs/service.ts && npm run typecheck 2>&1 | tail -15`
- Bash: `python3 - <<'EOF'
import re
p='src/lib/runs/service.test.ts'
s=open(p,encoding='utf8').read()
start=s.index('    const client = fakeClient(() => {\n      throw new Error("the fake client should not be reached')
end=s.index('    const deps = makeDeps(db, noModelClient as never, { env: {} });')
s=s[:start]+'''    // The real client refuses an empty model before it makes any request.
    const client = createOpenRouterClient({
      apiKey: "test-key",
      fetchImpl: async () => {
        throw new Error("no request should be made without a model");
      },
    });
'''+s[end:].replace('makeDeps(db, noModelClient as never, { env: {} })','makeDeps(db, client, { env: {} })',1)
s=s.replace('import { loadChargeSheetText } from "../assets/load";','import { loadChargeSheetText } from "../assets/load";\nimport { createOpenRouterClient } from "../llm/openrouter";')
open(p,'w',encoding='utf8').write(s)
EOF`
- Bash: `env -u DATABASE_URL -u OPENROUTER_API_KEY -u TRIBUNAL_MODEL npm run build 2>&1 | tail -30`
- Bash: `echo "env: [${DATABASE_URL}][${OPENROUTER_API_KEY}][${TRIBUNAL_MODEL}]"; git status --short | head -40`
- Bash: `printenv DATABASE_URL OPENROUTER_API_KEY TRIBUNAL_MODEL OPENROUTER_BASE_URL | wc -l`


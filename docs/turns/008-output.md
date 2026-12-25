# Builder transcript

- Model: `claude-sonnet-5-5`
- Claude Code: `2.1.353`
- Permission mode: `acceptEdits`
- Session: `94fe27b4-1d7d-4fce-81e2-dc049d2bcfaa`

I'll start by reading the context files and the existing front end.

**→ Read:** `D:\tribunal\SPEC.md`

````text
1	# The Tribunal — Specification
2	
3	| | |
4	|---|---|
5	| Version | 0.3 |
6	| Status | Version 1 built; building version 2 (7 participants, 7 LLMs) |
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
29	- Everything else is the same, and both live in this repository and in one deployed app. Version 1 was built first; version 2 was added in turn 007 (decision 0011).
30	
31	**In scope (both versions)**
32	- One case pack: TRB-JS-001 (charge sheet + 4 advocate profiles + 3 judge profiles), loaded from `assets/`.
33	- Submitting a charge sheet in the agreed format (§4), with TRB-JS-001 preloaded.
34	- One run = 4 advocate calls, then 3 judge calls, through OpenRouter.
35	- A protocol page showing the run's result, kept in a database.
36	- A list of past runs.
37	- Deployment as a public web app.
38	
39	**Out of scope (both versions)** — the agent must not build these
40	- Any combined, majority, average or "overall" verdict, score, tally or summary across judges.
… (265 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\docs\decisions\0012-court-front-end.md`

````text
1	# 0012 — A medieval court front end with a spoken introduction
2	
3	- Date: 2026-12-26
4	- Status: accepted
5	
6	## Decision
7	The owner asked for a front end in the spirit of the case: a title screen about the final judgment, an introduction where the participants speak in a role-playing-game dialogue box, then a pause where the user picks version 1 or version 2.
8	
9	- **The home page has 3 steps:** title screen, introduction, choice of version. The introduction can be skipped at any moment.
10	- **The art is original.** Dark stone, candlelight and wax seals; each participant is a robed, faceless figure with its own emblem, drawn as SVG in code. The app uses no actor's likeness, footage, music, logo, house emblem or prop from the TV series: that material belongs to its owners and this app is public. The figures are the court's own officers (the Herald, the Shield, the Book, the Sun, the Spear and the 3 judges), not portraits. Each advocate says whose part it argues. Names and facts come from the course's case file.
11	- **TypeScript only.** React components in `.tsx`, no new package. Fonts come from `next/font`.
12	- **"Login" means the entrance, not accounts.** Accounts stay out of scope (SPEC §2).
13	- **The introduction is presentation only.** Its text is never sent to an agent. It states facts from the charge sheet and each participant's role, and takes no side.
14	
15	## Consequences
16	- A first-time visitor learns the case before choosing. A reviewer can reach the choice in one click.
17	- The back end, prompts, API and database do not change.
18	- One dark theme replaces the light and dark pair.
19
````

**→ Glob:** `src/{app,components,lib/view}/**/* in D:\tribunal`

````text
src\app\favicon.ico
src\app\api\runs\route.ts
src\app\api\runs\[id]\route.ts
src\app\api\runs\[id]\agents\[key]\route.ts
src\lib\view\roster.ts
src\lib\view\test-data.ts
src\lib\view\agent-state.test.ts
src\lib\view\agent-state.ts
src\components\use-run-driver.ts
src\components\agent-status.tsx
src\components\reviewers.tsx
src\app\runs\page.tsx
src\app\runs\[id]\page.tsx
src\app\layout.tsx
src\app\globals.css
src\lib\view\text.ts
src\lib\view\run-state.ts
src\app\page.tsx
src\components\run-page.tsx
src\components\rulings.tsx
src\components\arguments.tsx
src\components\home-form.tsx
src\lib\view\run-state.test.ts
````

**→ Bash:** `cat package.json next.config.ts && ls`

````text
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
    "test": "vitest run",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "node scripts/migrate.mjs"
  },
  "dependencies": {
    "drizzle-orm": "^0.45.4",
    "next": "16.5.3",
    "postgres": "^4.3.0",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "server-only": "^0.0.1",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@electric-sql/pglite": "^0.6.4",
    "@tailwindcss/turbopack": "4.3.3",
    "@types/node": "^24",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "drizzle-kit": "^0.31.11",
    "eslint": "^10",
    "eslint-config-next": "16.5.3",
    "tailwindcss": "4.3.3",
    "typescript": "^5",
    "vitest": "^5"
  }
}
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
… (36 more lines in the .jsonl transcript)
````

**→ Bash:** `cd /d/tribunal/src && for f in app/layout.tsx app/globals.css app/page.tsx app/runs/page.tsx "app/runs/[id]/page.tsx" components/home-form.tsx lib/view/roster.ts lib/view/text.ts lib/view/agent-state.ts; do echo "=== $f"; cat "$f"; done`

**Tool error:**

````text
A variable in this command can't be checked before it runs
````

**→ Read:** `D:\tribunal\src\app\layout.tsx`

````text
1	import type { Metadata } from "next";
2	import Link from "next/link";
3	import type { ReactNode } from "react";
4	import "./globals.css";
5	
6	export const metadata: Metadata = {
7	  title: "The Tribunal",
8	  description:
9	    "Four advocates argue a decision, then three judges each rule alone. Their verdicts are shown side by side and never combined.",
10	};
11	
12	export default function RootLayout({ children }: { children: ReactNode }) {
13	  return (
14	    <html lang="en" className="h-full antialiased">
15	      <body className="flex min-h-full flex-col">
16	        <a href="#main" className="skip-link">
17	          Skip to the content
18	        </a>
19	        <header className="border-border border-b">
20	          <nav
21	            aria-label="Main"
22	            className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6"
23	          >
24	            <Link href="/" className="font-semibold no-underline">
25	              The Tribunal
26	            </Link>
27	            <Link href="/runs">Past runs</Link>
28	          </nav>
29	        </header>
30	        <main
31	          id="main"
32	          className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6"
33	        >
34	          {children}
35	        </main>
36	      </body>
37	    </html>
38	  );
39	}
40
````

**→ Read:** `D:\tribunal\src\app\globals.css`

````text
1	@import "tailwindcss";
2	
3	:root {
4	  --background: #ffffff;
5	  --foreground: #171717;
6	  --muted: #525252;
7	  --border: #c9c9c9;
8	  --surface: #f6f6f6;
9	  --accent: #1d4ed8;
10	  --accent-foreground: #ffffff;
11	  --danger: #b91c1c;
12	}
13	
14	@media (prefers-color-scheme: dark) {
15	  :root {
16	    --background: #0a0a0a;
17	    --foreground: #ededed;
18	    --muted: #a3a3a3;
19	    --border: #404040;
20	    --surface: #141414;
21	    --accent: #7db0ff;
22	    --accent-foreground: #0a0a0a;
23	    --danger: #ff8a8a;
24	  }
25	}
26	
27	@theme inline {
28	  --color-background: var(--background);
29	  --color-foreground: var(--foreground);
30	  --color-muted: var(--muted);
31	  --color-border: var(--border);
32	  --color-surface: var(--surface);
33	  --color-accent: var(--accent);
34	  --color-danger: var(--danger);
35	}
36	
37	html {
38	  font-family:
39	    ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica,
40	    Arial, sans-serif;
… (67 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\app\page.tsx`

````text
1	import Link from "next/link";
2	import { HomeForm } from "@/components/home-form";
3	import { loadChargeSheetText } from "@/lib/assets/load";
4	
5	export default function Home() {
6	  const chargeSheet = loadChargeSheetText("TRB-JS-001");
7	  return (
8	    <>
9	      <h1 className="text-4xl font-semibold tracking-tight">The Tribunal</h1>
10	      <p className="mt-6 text-lg leading-8">
11	        A decision is put before a panel of agents. Four advocates argue it,
12	        then three judges each rule alone. Their verdicts are shown side by
13	        side and never combined — the final judgment is yours.
14	      </p>
15	      <HomeForm initialText={chargeSheet} />
16	      <p className="mt-8">
17	        <Link href="/runs">Past runs</Link>
18	      </p>
19	    </>
20	  );
21	}
22
````

**→ Read:** `D:\tribunal\src\app\runs\page.tsx`

````text
1	import Link from "next/link";
2	import { JUDGE_SHORT_NAMES } from "@/lib/view/roster";
3	import { loadRunList } from "@/lib/runs/page-data";
4	import {
5	  formatUtc,
6	  runListStatus,
7	  versionName,
8	} from "@/lib/view/run-state";
9	import { NO_RUNS_YET } from "@/lib/view/text";
10	
11	export const dynamic = "force-dynamic";
12	export const metadata = { title: "Past runs — The Tribunal" };
13	
14	export default async function PastRuns() {
15	  const data = await loadRunList();
16	  return (
17	    <>
18	      <h1 className="text-3xl font-semibold tracking-tight">Past runs</h1>
19	      {data.kind === "error" ? (
20	        <p role="alert" className="border-danger mt-6 rounded-md border-2 p-4">
21	          {data.message}
22	        </p>
23	      ) : data.runs.length === 0 ? (
24	        <p className="mt-6">
25	          {NO_RUNS_YET} <Link href="/">Start one.</Link>
26	        </p>
27	      ) : (
28	        <ul className="mt-6 space-y-4">
29	          {data.runs.map((run) => (
30	            <li key={run.id} className="border-border rounded-md border p-4">
31	              <p className="text-lg font-semibold">
32	                <Link href={`/runs/${run.id}`}>
33	                  Case {run.caseId}
34	                  <span className="sr-only">
35	                    , started {formatUtc(run.createdAt)}
36	                  </span>
37	                </Link>
38	              </p>
39	              <p className="text-muted mt-1 text-sm">
40	                <time dateTime={run.createdAt}>{formatUtc(run.createdAt)}</time>
… (25 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\app\runs\[id]\page.tsx`

````text
1	import Link from "next/link";
2	import { RunPage } from "@/components/run-page";
3	import { loadRoster } from "@/lib/assets/roster";
4	import { loadRunForPage } from "@/lib/runs/page-data";
5	import { NO_RUN } from "@/lib/view/text";
6	
7	export const dynamic = "force-dynamic";
8	export const metadata = { title: "Run — The Tribunal" };
9	
10	export default async function RunRoute({
11	  params,
12	}: {
13	  params: Promise<{ id: string }>;
14	}) {
15	  const { id } = await params;
16	  const data = await loadRunForPage(id);
17	
18	  if (data.kind === "missing") {
19	    return (
20	      <>
21	        <h1 className="text-3xl font-semibold tracking-tight">{NO_RUN}</h1>
22	        <p className="mt-6">
23	          <Link href="/">Go to the home page</Link>
24	        </p>
25	      </>
26	    );
27	  }
28	  if (data.kind === "error") {
29	    return (
30	      <>
31	        <h1 className="text-3xl font-semibold tracking-tight">
32	          This run could not be loaded
33	        </h1>
34	        <p role="alert" className="border-danger mt-6 rounded-md border-2 p-4">
35	          {data.message}
36	        </p>
37	        <p className="mt-6">
38	          <Link href="/">Go to the home page</Link>
39	        </p>
40	      </>
… (5 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\home-form.tsx`

````text
1	"use client";
2	
3	import { useRouter } from "next/navigation";
4	import { useState } from "react";
5	import type { Version } from "@/lib/models";
6	import { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";
7	
8	const SERVER_UNREACHABLE =
9	  "The server could not be reached. Check your connection and try again.";
10	
11	export function HomeForm({ initialText }: { initialText: string }) {
12	  const router = useRouter();
13	  const [text, setText] = useState(initialText);
14	  const [version, setVersion] = useState<Version>("one-model");
15	  const [submitting, setSubmitting] = useState(false);
16	  const [problems, setProblems] = useState<string[]>([]);
17	
18	  async function submit(event: React.FormEvent) {
19	    event.preventDefault();
20	    if (submitting) return;
21	    setSubmitting(true);
22	    setProblems([]);
23	    try {
24	      const res = await fetch("/api/runs", {
25	        method: "POST",
26	        headers: { "Content-Type": "application/json" },
27	        body: JSON.stringify({ chargeSheet: text, version }),
28	      });
29	      const body = (await res.json().catch(() => null)) as {
30	        id?: string;
31	        errors?: string[];
32	        error?: string;
33	      } | null;
34	      if (res.ok && body?.id) {
35	        router.push(`/runs/${body.id}`);
36	        return; // stay disabled until the run page opens
37	      }
38	      if (body?.errors && body.errors.length > 0) {
39	        setProblems(body.errors);
40	      } else {
… (82 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\lib\view\roster.ts`

````text
1	import type { AdvocateKey, JudgeKey } from "../assets/keys";
2	
3	/**
4	 * Names shown on the pages. The server fills this from assets/ (see
5	 * lib/assets/roster.ts) and hands it to the browser as plain data.
6	 */
7	export type Roster = {
8	  advocates: Record<
9	    AdvocateKey,
10	    {
11	      name: string;
12	      side: "defence" | "prosecution";
13	      speaksFor: string;
14	      title: string;
15	    }
16	  >;
17	  judges: Record<JudgeKey, { name: string; basedOn: string }>;
18	};
19	
20	export const JUDGE_SHORT_NAMES: Record<JudgeKey, string> = {
21	  "judge-a": "Judge A",
22	  "judge-b": "Judge B",
23	  "judge-c": "Judge C",
24	};
25	
26	/** A short name for messages: "Jon Snow" or "Judge B". */
27	export function shortName(roster: Roster, key: string): string {
28	  if (key in roster.advocates) {
29	    return roster.advocates[key as AdvocateKey].name;
30	  }
31	  if (key in JUDGE_SHORT_NAMES) return JUDGE_SHORT_NAMES[key as JudgeKey];
32	  return key;
33	}
34
````

**→ Read:** `D:\tribunal\src\lib\view\agent-state.ts`

````text
1	import { JUDGE_KEYS, type JudgeKey } from "../assets/keys";
2	import type { AgentView } from "../runs/service";
3	import { advocateOutputSchema, type AdvocateOutput } from "../schemas/advocate";
4	import { judgeOutputSchema, type JudgeOutput } from "../schemas/judge";
5	
6	/**
7	 * What one agent shows on the page (SPEC 7.4). A verdict exists only in the
8	 * "judge_ok" state, which needs a stored status of "ok" and an output that
9	 * passes the judge schema. Nothing else can produce one (FR-4.5).
10	 */
11	export type AgentState =
12	  | { kind: "waiting"; text: string }
13	  | {
14	      kind: "running";
15	      text: string;
16	      elapsedSeconds: number | null;
17	      notes: string[];
18	    }
19	  | { kind: "not_run"; text: string }
20	  | { kind: "failed"; reason: string }
21	  | { kind: "advocate_ok"; output: AdvocateOutput }
22	  | { kind: "judge_ok"; output: JudgeOutput };
23	
24	export const RETRY_NOTE = "Retrying: the first answer broke the format";
25	export const BUSY_NOTE = "The model is busy. Waiting to ask again.";
26	const UNKNOWN_FAILURE = "The agent failed for an unknown reason";
27	const UNREADABLE_RESULT = "The saved result could not be read";
28	
29	/** `now` is null before the browser clock is read; elapsed time is then left out. */
30	export function describeAgent(
31	  agent: AgentView,
32	  now: number | null,
33	): AgentState {
34	  const isJudge = agent.role === "judge";
35	
36	  switch (agent.status) {
37	    case "pending":
38	      return {
39	        kind: "waiting",
40	        text: isJudge ? "Waiting for the advocates" : "Waiting",
… (60 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\run-page.tsx`

````text
1	"use client";
2	
3	import { useRouter } from "next/navigation";
4	import { useEffect, useMemo, useState } from "react";
5	import { Arguments } from "@/components/arguments";
6	import { Reviewers } from "@/components/reviewers";
7	import { Rulings } from "@/components/rulings";
8	import { useNow, useRunDriver } from "@/components/use-run-driver";
9	import type { RunView } from "@/lib/runs/service";
10	import type { Roster } from "@/lib/view/roster";
11	import {
12	  formatUtc,
13	  questionOf,
14	  runHeading,
15	  runModel,
16	  versionLine,
17	} from "@/lib/view/run-state";
18	import { CONNECTION_LOST } from "@/lib/view/text";
19	
20	export function RunPage({
21	  initialRun,
22	  roster,
23	}: {
24	  initialRun: RunView;
25	  roster: Roster;
26	}) {
27	  const router = useRouter();
28	  const { run, settled, connectionLost, problem } = useRunDriver(initialRun);
29	  const now = useNow(!settled);
30	
31	  const question = useMemo(() => questionOf(run.chargeSheet), [run.chargeSheet]);
32	  const heading = runHeading(run, roster);
33	
34	  // ---- "For reviewers": loaded with ?detail=1 only when opened ----
35	  const [reviewOpen, setReviewOpen] = useState(false);
36	  const [rawOpen, setRawOpen] = useState<Record<string, boolean>>({});
37	  const [scrollTo, setScrollTo] = useState<string | null>(null);
38	  const [detail, setDetail] = useState<RunView | null>(null);
39	  const [detailError, setDetailError] = useState<string | null>(null);
40	  const signature = run.agents
… (175 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\rulings.tsx`

````text
1	import { PlainState } from "@/components/agent-status";
2	import type { AgentView, RunView } from "@/lib/runs/service";
3	import { agentModelLine } from "@/lib/view/run-state";
4	import type { JudgeOutput } from "@/lib/schemas/judge";
5	import { describeAgent, judgesInOrder } from "@/lib/view/agent-state";
6	import type { Roster } from "@/lib/view/roster";
7	import { RULINGS_NOTE } from "@/lib/view/text";
8	import type { JudgeKey } from "@/lib/assets/keys";
9	
10	/** FR-5.1 to FR-5.4: three columns, always A, B, C, every verdict styled the same. */
11	export function Rulings({
12	  agents,
13	  version,
14	  roster,
15	  now,
16	  onShowRaw,
17	}: {
18	  agents: readonly AgentView[];
19	  version: RunView["version"];
20	  roster: Roster;
21	  now: number | null;
22	  onShowRaw: (key: string) => void;
23	}) {
24	  return (
25	    <section aria-labelledby="rulings-heading" className="mt-10">
26	      <h2 id="rulings-heading" className="text-2xl font-semibold">
27	        The three rulings
28	      </h2>
29	      <div className="mt-4 grid gap-4 md:grid-cols-3">
30	        {judgesInOrder(agents).map((agent) => {
31	          const profile = roster.judges[agent.key as JudgeKey];
32	          const state = describeAgent(agent, now);
33	          const modelLine = agentModelLine(version, agent);
34	          return (
35	            <article
36	              key={agent.key}
37	              className="border-border bg-surface min-w-0 rounded-md border p-4"
38	            >
39	              <h3 className="text-lg font-semibold">{profile.name}</h3>
40	              <p className="text-muted text-sm">Based on {profile.basedOn}</p>
… (62 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\arguments.tsx`

````text
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
3	import type { AgentView, RunView } from "@/lib/runs/service";
4	import type { AdvocateOutput } from "@/lib/schemas/advocate";
5	import { describeAgent } from "@/lib/view/agent-state";
6	import type { Roster } from "@/lib/view/roster";
7	import { agentModelLine } from "@/lib/view/run-state";
8	
9	const SIDES = [
10	  { side: "defence", heading: "Defence" },
11	  { side: "prosecution", heading: "Prosecution" },
12	] as const;
13	
14	export function Arguments({
15	  agents,
16	  version,
17	  roster,
18	  now,
19	  onShowRaw,
20	}: {
21	  agents: readonly AgentView[];
22	  version: RunView["version"];
23	  roster: Roster;
24	  now: number | null;
25	  onShowRaw: (key: string) => void;
26	}) {
27	  return (
28	    <section aria-labelledby="arguments-heading" className="mt-12">
29	      <h2 id="arguments-heading" className="text-2xl font-semibold">
30	        The four arguments
31	      </h2>
32	      {SIDES.map(({ side, heading }) => (
33	        <div key={side} className="mt-6">
34	          <h3 className="text-xl font-semibold">{heading}</h3>
35	          <div className="mt-3 grid gap-4 md:grid-cols-2">
36	            {ADVOCATE_KEYS.filter((k) => roster.advocates[k].side === side).map(
37	              (key) => {
38	                const agent = agents.find((a) => a.key === key);
39	                if (!agent) return null;
40	                return (
… (108 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\agent-status.tsx`

````text
1	import type { AgentState } from "@/lib/view/agent-state";
2	
3	/** A failed agent: a bordered box headed "Failed". Never shaped like a ruling. */
4	export function FailedBox({
5	  reason,
6	  onShowRaw,
7	  level = "h4",
8	}: {
9	  reason: string;
10	  onShowRaw?: () => void;
11	  level?: "h4" | "h5";
12	}) {
13	  const Heading = level;
14	  return (
15	    <div className="border-danger rounded-md border-2 p-4">
16	      <Heading className="text-danger text-lg font-bold">Failed</Heading>
17	      <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{reason}</p>
18	      {onShowRaw ? (
19	        <p className="mt-3">
20	          <button type="button" onClick={onShowRaw} className="link-button">
21	            See the raw output
22	          </button>
23	        </p>
24	      ) : null}
25	    </div>
26	  );
27	}
28	
29	/** The states that are not an output: waiting, running, not run, failed. */
30	export function PlainState({
31	  state,
32	  onShowRaw,
33	  level,
34	}: {
35	  state: Extract<
36	    AgentState,
37	    { kind: "waiting" | "running" | "not_run" | "failed" }
38	  >;
39	  onShowRaw?: () => void;
40	  level?: "h4" | "h5";
… (35 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\reviewers.tsx`

````text
1	import type { AgentView, RunView } from "@/lib/runs/service";
2	import { durationSeconds, formatUtc } from "@/lib/view/run-state";
3	import { shortName, type Roster } from "@/lib/view/roster";
4	
5	const STATUS_WORDS: Record<AgentView["status"], string> = {
6	  pending: "Waiting",
7	  running: "Running",
8	  ok: "Done",
9	  failed: "Failed",
10	  not_run: "Not run",
11	};
12	
13	/** DS-2 item 6: everything a reviewer needs to check isolation and format. */
14	export function Reviewers({
15	  run,
16	  detail,
17	  detailError,
18	  roster,
19	  open,
20	  onToggle,
21	  rawOpen,
22	  onRawToggle,
23	}: {
24	  run: RunView;
25	  /** The same run loaded with ?detail=1, once the section has been opened. */
26	  detail: RunView | null;
27	  detailError: string | null;
28	  roster: Roster;
29	  open: boolean;
30	  onToggle: (open: boolean) => void;
31	  rawOpen: Record<string, boolean>;
32	  onRawToggle: (key: string, open: boolean) => void;
33	}) {
34	  return (
35	    <details
36	      id="reviewers"
37	      className="border-border mt-6 rounded-md border"
38	      open={open}
39	      onToggle={(e) => onToggle(e.currentTarget.open)}
40	    >
… (119 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\lib\view\text.ts`

````text
1	/** Fixed wording from SPEC 5.4 and 7.4. */
2	
3	/** FR-5.3, word for word. */
4	export const RULINGS_NOTE =
5	  "These are three separate rulings. They are not combined. The final judgment is yours.";
6	
7	export const CONNECTION_LOST = "Connection lost. Trying again.";
8	
9	export const NO_RUN = "No run with this id";
10	
11	export const NO_RUNS_YET = "No runs yet.";
12	
13	export const VERSION_1_LINE = "Version 1: one LLM plays all 7 participants";
14	
15	export const VERSION_2_LINE = "Version 2: 7 LLMs, one for each participant";
16
````

**→ Read:** `D:\tribunal\src\lib\assets\keys.ts`

````text
1	// The agent keys, kept apart from load.ts so browser code can use them
2	// (load.ts reads files and cannot be bundled for the browser).
3	
4	export const ADVOCATE_KEYS = [
5	  "jon-snow",
6	  "tyrion-lannister",
7	  "daenerys-targaryen",
8	  "grey-worm",
9	] as const;
10	export const JUDGE_KEYS = ["judge-a", "judge-b", "judge-c"] as const;
11	
12	export type AdvocateKey = (typeof ADVOCATE_KEYS)[number];
13	export type JudgeKey = (typeof JUDGE_KEYS)[number];
14
````

**→ Bash:** `grep -rn "agentRules" node_modules/next/dist/server/config-shared.d.ts | head; cat src/lib/view/agent-state.test.ts | head -30; cat vitest.config.mts eslint.config.mjs; git status --short | head; grep -n "Grenze_Gotisch\|Alegreya" -r node_modules/next/dist/compiled/@next/font/dist/google/font-data.json | head -3`

````text
1907:    agentRules?: boolean;
2184:    agentRules: NextConfigComplete['agentRules'];
import { describe, expect, it } from "vitest";
import {
  BUSY_NOTE,
  RETRY_NOTE,
  describeAgent,
  elapsedSeconds,
  judgesInOrder,
} from "./agent-state";
import { ADVOCATE_OUTPUT, agent, agents, judgeOutput } from "./test-data";

const NOW = Date.parse("2026-12-24T12:00:30.000Z");
const STARTED = "2026-12-24T12:00:00.000Z";

describe("describeAgent: every row of SPEC 7.4", () => {
  it("shows Waiting for an advocate that has not started", () => {
    expect(describeAgent(agent("jon-snow"), NOW)).toEqual({
      kind: "waiting",
      text: "Waiting",
    });
  });

  it("shows Waiting for the advocates for a pending judge", () => {
    expect(describeAgent(agent("judge-a"), NOW)).toEqual({
      kind: "waiting",
      text: "Waiting for the advocates",
    });
  });

  it("shows Arguing… with elapsed seconds for a running advocate", () => {
    const state = describeAgent(
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
… (26 more lines in the .jsonl transcript)
````

**→ Bash:** `grep -n "Grenze" node_modules/next/dist/compiled/@next/font/dist/google/font-data.json | head; sed -n 318,338p node_modules/next/dist/compiled/@next/font/dist/google/font-data.json; grep -n -B3 -A12 "Grenze Gotisch" node_modules/next/dist/compiled/@next/font/dist/google/font-data.json | head -30; sed -n 1900,1908p node_modules/next/dist/server/config-shared.d.ts`

````text
6490:    "Grenze": {
6514:    "Grenze Gotisch": {
    "Alegreya": {
        "weights": ["400", "500", "600", "700", "800", "900", "variable"],
        "styles": ["normal", "italic"],
        "axes": [
            {
                "tag": "wght",
                "min": 400,
                "max": 900,
                "defaultValue": 400
            }
        ],
        "subsets": [
            "cyrillic",
            "cyrillic-ext",
            "greek",
            "greek-ext",
            "latin",
            "latin-ext",
            "vietnamese"
        ]
    },
6511-        ],
6512-        "subsets": ["latin", "latin-ext", "vietnamese"]
6513-    },
6514:    "Grenze Gotisch": {
6515-        "weights": [
6516-            "100",
6517-            "200",
6518-            "300",
6519-            "400",
6520-            "500",
6521-            "600",
6522-            "700",
6523-            "800",
6524-            "900",
6525-            "variable"
6526-        ],
     * When `next dev` runs, Next.js creates or updates the managed agent-rules
… (8 more lines in the .jsonl transcript)
````

I've read the spec, the decision record and the existing front end. Next I'm checking where `agentRules` sits in the config, then I'll write the new files.

**→ Bash:** `awk 'NR<=1907 && /^(export )?(interface|type) /{l=NR": "$0} END{print l}' node_modules/next/dist/server/config-shared.d.ts; sed -n 1,12p src/lib/view/test-data.ts; cat src/lib/view/run-state.ts | grep -n "export" `

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: awk 'NR<=1907 && /^(export )?(interface|type) /{l=NR": "$0} END{print l}' node_modules/next/dist/server/config-shared.d.ts; sed -n 1,12p src/lib/view/test-data.ts; cat src/lib/view/run-state.ts
````

**→ Grep:** `^(export )?(interface|type) |^    agentRules|^  agentRules in D:\tribunal\node_modules\next\dist\server\config-shared.d.ts`

````text
18:export interface ResolvedCacheLifeProfiles {
26:export type PrefetchInliningConfig = false | {
35:export interface ImgOptSafeModeConfig {
38:export type NextConfigComplete = Required<Omit<NextConfig, 'configFile' | 'generateBuildId' | 'cacheLife' | 'expireTime' | 'output' | 'modularizeImports' | 'allowedDevOrigins' | 'adapterPath'>> & Pick<NextConfig, 'generateBuildId' | 'cacheLife' | 'expireTime' | 'output' | 'modularizeImports' | 'allowedDevOrigins' | 'adapterPath'> & {
58:export type I18NDomains = readonly DomainLocale[];
59:export interface I18NConfig {
65:export interface DomainLocale {
71:export interface TypeScriptConfig {
77:export interface EmotionConfig {
90:export interface StyledComponentsConfig {
106:export type JSONValue = string | number | boolean | JSONValue[] | {
109:export type TurbopackLoaderOptions = Record<string, JSONValue>;
110:export type TurbopackLoaderItem = string | {
114:export type TurbopackLoaderBuiltinCondition = 'browser' | 'foreign' | 'development' | 'production' | 'node' | 'edge-light';
115:export type TurbopackRuleCondition = {
145:export type TurbopackModuleType = 'asset' | 'ecmascript' | 'typescript' | 'css' | 'css-module' | 'json' | 'wasm' | 'raw' | 'node' | 'bytes' | 'text';
146:export type TurbopackRuleConfigItem = {
168:export type TurbopackRuleConfigCollection = TurbopackRuleConfigItem | (TurbopackLoaderItem | TurbopackRuleConfigItem)[];
169:export interface TurbopackOptions {
222:export interface WebpackConfigContext {
245:export interface NextJsWebpackConfig {
258:export interface ReactCompilerOptions {
291:export interface IncomingRequestLoggingConfig {
298:export interface LoggingConfig {
337:export type LightningCssFeature = (typeof LIGHTNINGCSS_FEATURE_NAMES)[number];
338:export interface LightningCssFeatures {
346:export type CssChunkingConfig = boolean | 'strict' | 'loose' | 'graph' | {
365:export interface DeprecatedConfig {
374:export interface ExperimentalConfig {
1523:export type ExportPathMap = {
1536:export type ValidationLevel = 'warning' | 'manual-warning' | 'experimental-error' | 'experimental-manual-error';
1537:export interface NextConfig {
1907:    agentRules?: boolean;
2176:export interface NextConfigRuntime {
2184:    agentRules: NextConfigComplete['agentRules'];
````

**→ Grep:** `^export  in D:\tribunal\src\lib\view\run-state.ts`

````text
10:export function isSettled(agents: readonly AgentView[]): boolean {
21:export function agentsToStart(
45:export type RunHeading = {
52:export function runHeading(run: RunView, roster: Roster): RunHeading {
69:export function runListStatus(status: RunView["status"]): string {
75:export function versionLine(version: Version, model: string | null): string {
81:export function agentModelLine(
90:export function runModel(agents: readonly AgentView[]): string | null {
94:export function versionName(version: Version): string {
99:export function questionOf(chargeSheet: string): string | null {
105:export function formatUtc(iso: string): string {
111:export function durationSeconds(
````

**→ Grep:** `JUSTIFIED in D:\tribunal\src`

````text
Found 8 files
src\lib\view\run-state.test.ts
src\lib\runs\service.test.ts
src\lib\view\agent-state.test.ts
src\lib\prompts\retry.test.ts
src\lib\prompts\judge.test.ts
src\lib\schemas\parse-output.test.ts
src\lib\schemas\judge.test.ts
src\lib\charge-sheet\parse.test.ts
````

**→ Grep:** `readdirSync|majority|overall in D:\tribunal\src`

````text
src\lib\view\run-state.test.ts:64:    expect(texts).not.toMatch(/majority|overall|consensus|tally|average|\d of 3/i);
````

Everything I need is clear now. I'll write the pure view logic first (intro data, flow reducer, tests), then the art components, then the pages.

**→ Write:** `D:\tribunal\src\lib\view\intro.ts`

````text
File created successfully at: D:\tribunal\src\lib\view\intro.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\view\intro-flow.ts`

````text
File created successfully at: D:\tribunal\src\lib\view\intro-flow.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\view\intro.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\view\intro.test.ts (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\lib\view\intro.test.ts (edit)`

````text
The file D:\tribunal\src\lib\view\intro.test.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the figure component, the SVG art for the 8 officers and the seals.

**→ Write:** `D:\tribunal\src\components\figure.tsx`

````text
File created successfully at: D:\tribunal\src\components\figure.tsx (file state is current in your context — no need to Read it back)
````

Now the hall backdrop and the global stylesheet.

**→ Write:** `D:\tribunal\src\components\hall.tsx`

````text
File created successfully at: D:\tribunal\src\components\hall.tsx (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\app\globals.css`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the layout (fonts, header), `next.config.ts` and the home page components.

**→ Write:** `D:\tribunal\src\app\layout.tsx`

````text
The file D:\tribunal\src\app\layout.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\next.config.ts (edit)`

````text
The file D:\tribunal\next.config.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import type { NextConfig } from "next";
2	
3	const nextConfig: NextConfig = {
[your edit]
6	  // The case text in assets/ is read from disk at run time, so it must ship
7	  // with every server route on Vercel.
8	  outputFileTracingIncludes: {
````

**→ Write:** `D:\tribunal\src\app\page.tsx`

````text
The file D:\tribunal\src\app\page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\home-form.tsx`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\court-home.tsx`

````text
File created successfully at: D:\tribunal\src\components\court-home.tsx (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the run page and its components, restyled as a court record with the same words.

**→ Bash:** `cd /d/tribunal/src/components && python - <<'EOF'
import re
p='run-page.tsx'
s=open(p,encoding='utf8').read()
s=s.replace('''    <div>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          Case {run.caseId}
        </h1>''','''    <div className="court-page">
      <header className="record-card p-5 sm:p-6">
        <h1 className="text-accent text-4xl font-bold sm:text-5xl">
          Case {run.caseId}
        </h1>''')
s=s.replace('<h2 className="mt-4 text-sm font-semibold tracking-wide uppercase">','<h2 className="text-muted mt-4 text-base font-semibold tracking-widest uppercase">')
s=s.replace('<p className="text-muted mt-4 text-sm">','<p className="text-muted mt-4">')
s=s.replace('<p className="text-muted text-sm">\n          Started','<p className="text-muted">\n          Started')
s=s.replace('<p className="text-xl font-semibold">{heading.label}</p>','<p className="font-display text-2xl font-bold">{heading.label}</p>')
s=s.replace('<details className="border-border mt-12 rounded-md border">','<details className="record-card mt-12">')
s=s.replace('<pre className="bg-surface border-border mx-4 mb-4 overflow-auto rounded border p-3 text-sm whitespace-pre-wrap wrap-anywhere">','<pre className="border-border mx-4 mb-4 overflow-auto rounded border bg-black/40 p-3 text-[0.95rem] whitespace-pre-wrap wrap-anywhere">')
open(p,'w',encoding='utf8').write(s)

p='reviewers.tsx'
s=open(p,encoding='utf8').read()
s=s.replace('className="border-border mt-6 rounded-md border"','className="record-card mt-6"')
s=s.replace('<article className="border-border min-w-0 rounded-md border p-3">','<article className="border-border min-w-0 rounded-md border bg-black/20 p-3">')
s=s.replace('gap-y-1 text-sm">','gap-y-1">')
s=s.replace('text-muted text-xs tracking-wide uppercase','text-muted tracking-wide uppercase')
s=s.replace('bg-surface border-border mt-1 max-h-96 overflow-auto rounded border p-2 text-xs','border-border mt-1 max-h-96 overflow-auto rounded border bg-black/40 p-2 text-[0.9rem]')
s=s.replace('bg-surface border-border mt-2 max-h-96 overflow-auto rounded border p-2 text-xs','border-border mt-2 max-h-96 overflow-auto rounded border bg-black/40 p-2 text-[0.9rem]')
s=s.replace('text-muted mt-2 text-sm','text-muted mt-2')
s=s.replace('cursor-pointer text-sm font-medium','cursor-pointer font-medium')
open(p,'w',encoding='utf8').write(s)
EOF
grep -n "text-sm\|text-xs" run-page.tsx reviewers.tsx`

**Tool error:**

````text
This Bash command contains multiple operations. The following parts require approval: python -, grep -n "text-sm\|text-xs" run-page.tsx reviewers.tsx
````

**→ Edit:** `D:\tribunal\src\components\run-page.tsx (edit)`

````text
The file D:\tribunal\src\components\run-page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\run-page.tsx (edit)`

````text
The file D:\tribunal\src\components\run-page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\run-page.tsx (edit)`

````text
The file D:\tribunal\src\components\run-page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\reviewers.tsx (edit)`

````text
The file D:\tribunal\src\components\reviewers.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\reviewers.tsx (edit)`

````text
The file D:\tribunal\src\components\reviewers.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\reviewers.tsx (edit)`

````text
The file D:\tribunal\src\components\reviewers.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\reviewers.tsx (edit)`

````text
The file D:\tribunal\src\components\reviewers.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\figure.tsx (edit)`

````text
The file D:\tribunal\src\components\figure.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\figure.tsx (edit)`

````text
The file D:\tribunal\src\components\figure.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\agent-status.tsx`

````text
The file D:\tribunal\src\components\agent-status.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the rulings and arguments.

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the past runs page and the unknown-run and load-error states.

**→ Write:** `D:\tribunal\src\app\runs\page.tsx`

````text
The file D:\tribunal\src\app\runs\page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\runs\[id]\page.tsx (edit)`

````text
The file D:\tribunal\src\app\runs\[id]\page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\runs\[id]\page.tsx (edit)`

````text
The file D:\tribunal\src\app\runs\[id]\page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the checks.

**→ Bash:** `npm run typecheck 2>&1 | tail -20 && npm run lint 2>&1 | tail -30 && npm test 2>&1 | tail -15`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit


> tribunal@0.1.0 lint
> eslint

> tribunal@0.1.0 test
> vitest run


 RUN  v5.1.2 D:/tribunal


 Test Files  18 passed (18)
      Tests  210 passed (210)
   Start at  02:56:17
   Duration  14.58s (import 49%, tests 46%, transform 4%, worker 1%)

    Isolate  18 workers spawned · ~1.06s startup each (spawn + environment, per file)
             at least ~1.66s faster with isolate: false — reuses workers across files instead of one per file
````

**→ Bash:** `npm run build 2>&1 | tail -30; git status --short`

````text
▲ Next.js 16.5.3 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 150ms

  Creating an optimized production build ...
✓ Compiled successfully in 2.7s
  Running TypeScript ...
  Finished TypeScript in 5.1s ...
  Collecting page data using 7 workers ...
  Generating static pages using 7 workers (0/4) ...
  Generating static pages using 7 workers (1/4) 
  Generating static pages using 7 workers (2/4) 
  Generating static pages using 7 workers (3/4) 
✓ Generating static pages using 7 workers (4/4) in 288ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/runs
├ ƒ /api/runs/[id]
├ ƒ /api/runs/[id]/agents/[key]
├ ƒ /runs
└ ƒ /runs/[id]


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

 M next.config.ts
 M src/app/globals.css
 M src/app/layout.tsx
 M src/app/page.tsx
 M src/app/runs/[id]/page.tsx
 M src/app/runs/page.tsx
 M src/components/agent-status.tsx
 M src/components/arguments.tsx
 M src/components/home-form.tsx
 M src/components/reviewers.tsx
 M src/components/rulings.tsx
… (7 more lines in the .jsonl transcript)
````

The court front end is built, and typecheck, lint, tests and `npm run build` all pass. I have not looked at any page in a browser, so the visuals and the 375 px no-sideways-scroll check are unverified.

## Plan
- **New:** `src/lib/view/intro.ts`, `src/lib/view/intro-flow.ts`, `src/lib/view/intro.test.ts`, `src/components/figure.tsx`, `hall.tsx` and `court-home.tsx`.
- **Restyled:** `layout.tsx`, `globals.css`, `home-form.tsx`, the run page components, past runs and the run error pages.
- **Config:** `next.config.ts`.

## What changed
- **Home page:** it now has the three steps (title, introduction, choice).
- **Introduction:** it uses the script word for word, with Back, Continue and Skip, a "3 of 9" counter and the row of 8 figures. A screen reader gets each full line at once. Continue or clicking the box shows the whole line first, and the next Continue press moves on.
- **Choice:** the two cards are real radio buttons. Version 1 shows 7 identical seals and version 2 shows 7 different colours. Everything `home-form.tsx` did before still works.
- **Focus:** it moves to the new step's heading, or to Continue in the introduction.
- **Figures:** one SVG component draws all 8 officers, each with its own robe colour, silhouette and chest emblem. The 3 judges share one formal cut. The seals use the same drawing code.
- **Run page:**
  - The words and order are unchanged.
  - Each judge column and advocate card has a small figure, lit while that agent runs and dimmed while it waits.
  - Both verdict values use the same stamped panel.
  - Failed agents keep the red-bordered box.
- **Theme:** one dark theme, with the light and dark variables removed. The fonts are Grenze Gotisch and Alegreya, and the root size is 17 px.
- **Motion:** candle flicker and the figure rising use opacity and transform only. With `prefers-reduced-motion` there is no motion and no typewriter.
- **`agentRules`:** this Next.js version supports it, so I set `agentRules: false`.

## Report
Implemented: DS-1, DS-2, DS-3, DS-4, FR-5.1 to FR-5.4, NFR-5 (the last by CSS only, not yet checked at 375 px)
Files changed: the files listed under Plan, plus `agent-status.tsx`, `arguments.tsx`, `rulings.tsx`, `reviewers.tsx`, `run-page.tsx`, `src/app/page.tsx`, `src/app/runs/page.tsx` and `src/app/runs/[id]/page.tsx`
Checks: typecheck pass, lint pass, tests 210 passed / 0 failed (18 files, including the new intro and flow tests), build pass
Not done / deviations:
- No browser check (see above), so these are untested:
  - the 375 px layout and sideways scrolling
  - whether the figures look right
  - the typewriter, focus movement and reduced-motion behaviour
  - the 4.5:1 contrast. I only worked out the main text, muted text and gold values by hand.
- I could not run a real run, since that costs money, so the run page restyle is also unviewed.
- Clicking the dialogue box only shows the whole line. It never moves on, so a stray double click cannot skip a line.
- I changed the small `text-sm` and `text-xs` reading text on the run page to the 17 px base. The preformatted blocks (charge sheet, prompts, raw output) are 0.9 to 0.95 rem.

Questions:
- Should clicking the dialogue box also move on once the line is complete? I chose not to, as above.
- The figure shapes were drawn without seeing them. Do you want a tuning pass once you have looked at them in a browser?

---

**Run finished:** success · turns: 69 · duration: 423 s

**Permission denials:**
- Bash: `cd /d/tribunal/src && for f in app/layout.tsx app/globals.css app/page.tsx app/runs/page.tsx "app/runs/[id]/page.tsx" components/home-form.tsx lib/view/roster.ts lib/view/text.ts lib/view/agent-state.ts; do echo "=== $f"; cat "$f"; done`
- Bash: `awk 'NR<=1907 && /^(export )?(interface|type) /{l=NR": "$0} END{print l}' node_modules/next/dist/server/config-shared.d.ts; sed -n 1,12p src/lib/view/test-data.ts; cat src/lib/view/run-state.ts | grep -n "export" `
- Bash: `cd /d/tribunal/src/components && python - <<'EOF'
import re
p='run-page.tsx'
s=open(p,encoding='utf8').read()
s=s.replace('''    <div>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          Case {run.caseId}
        </h1>''','''    <div className="court-page">
      <header className="record-card p-5 sm:p-6">
        <h1 className="text-accent text-4xl font-bold sm:text-5xl">
          Case {run.caseId}
        </h1>''')
s=s.replace('<h2 className="mt-4 text-sm font-semibold tracking-wide uppercase">','<h2 className="text-muted mt-4 text-base font-semibold tracking-widest uppercase">')
s=s.replace('<p className="text-muted mt-4 text-sm">','<p className="text-muted mt-4">')
s=s.replace('<p className="text-muted text-sm">\n          Started','<p className="text-muted">\n          Started')
s=s.replace('<p className="text-xl font-semibold">{heading.label}</p>','<p className="font-display text-2xl font-bold">{heading.label}</p>')
s=s.replace('<details className="border-border mt-12 rounded-md border">','<details className="record-card mt-12">')
s=s.replace('<pre className="bg-surface border-border mx-4 mb-4 overflow-auto rounded border p-3 text-sm whitespace-pre-wrap wrap-anywhere">','<pre className="border-border mx-4 mb-4 overflow-auto rounded border bg-black/40 p-3 text-[0.95rem] whitespace-pre-wrap wrap-anywhere">')
open(p,'w',encoding='utf8').write(s)

p='reviewers.tsx'
s=open(p,encoding='utf8').read()
s=s.replace('className="border-border mt-6 rounded-md border"','className="record-card mt-6"')
s=s.replace('<article className="border-border min-w-0 rounded-md border p-3">','<article className="border-border min-w-0 rounded-md border bg-black/20 p-3">')
s=s.replace('gap-y-1 text-sm">','gap-y-1">')
s=s.replace('text-muted text-xs tracking-wide uppercase','text-muted tracking-wide uppercase')
s=s.replace('bg-surface border-border mt-1 max-h-96 overflow-auto rounded border p-2 text-xs','border-border mt-1 max-h-96 overflow-auto rounded border bg-black/40 p-2 text-[0.9rem]')
s=s.replace('bg-surface border-border mt-2 max-h-96 overflow-auto rounded border p-2 text-xs','border-border mt-2 max-h-96 overflow-auto rounded border bg-black/40 p-2 text-[0.9rem]')
s=s.replace('text-muted mt-2 text-sm','text-muted mt-2')
s=s.replace('cursor-pointer text-sm font-medium','cursor-pointer font-medium')
open(p,'w',encoding='utf8').write(s)
EOF
grep -n "text-sm\|text-xs" run-page.tsx reviewers.tsx`


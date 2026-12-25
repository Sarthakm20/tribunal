# Builder transcript

- Model: `claude-sonnet-5-5`
- Claude Code: `2.1.353`
- Permission mode: `acceptEdits`
- Session: `933c4ed0-876e-4d01-8eec-3408e3c978da`

I'll start by reading the context files.

**→ Bash:** `cat docs/turns/008.md | head -150; ls src/components src/lib/view; wc -l src/components/* src/app/globals.css src/lib/view/*`

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: head -150; ls src/components src/lib/view; wc -l src/components/* src/app/globals.css src/lib/view/*
````

**→ Read:** `D:\tribunal\docs\turns\008.md`

````text
1	# Turn 008 — The court front end
2	
3	- Date: 2026-12-26
4	- Phase: 9
5	- Requirement IDs: DS-1 to DS-4, FR-5.1 to FR-5.4, NFR-5
6	- Builder: Claude Code, `claude-sonnet-5-5` (exact version in the transcript header)
7	- Prompt: [`008-prompt.md`](008-prompt.md) · Output: [`008-output.md`](008-output.md) · Transcript: `008-transcript.jsonl`
8	- Commit before run: `c304bc7`
9	- Commit after verification: the commit that adds this file
10	
11	## What changed
12	Title screen, spoken introduction and choice of version on the home page; the court look on every page. TypeScript only, no new package. All figures are original SVG drawings in `src/components/figure.tsx`. Runs, prompts, schemas, database and API were not touched.
13	
14	## Verification (by the operator)
15	
16	| Check | Result |
17	|---|---|
18	| Protected or back-end files touched by the builder | None |
19	| typecheck, lint, build | Pass |
20	| `npm test` | 210 passed, 0 failed |
21	| Browser, desktop: title, introduction, choice, complete run, failed run, past runs | Work; same words and order as before |
22	| Browser, 375 px: title, introduction, choice, run page with all sections open | No sideways scrolling |
23	| New run through the new page | Not done in this turn |
24	
25	## Problems found, sent to turn 009
26	1. The introduction is taller than the window, on desktop and phone.
27	2. A stray gold line crosses each figure's neck.
28	3. Capitals are hard to read in the heading font ("LLM", the verdicts, "QUESTION").
29	4. The 3 verdict panels are at different heights.
30	5. Clicking the dialogue box does not move on after the line is complete (the prompt asked for it).
31	6. Phone: 7 seals and 8 figures wrap onto a second row; the charge sheet's arrow sits outside its box.
32	
33	## Decision
34	**Accepted**, with the fixes above in turn 009. Not merged to `main` yet.
35
````

**→ Glob:** `src/{components,lib/view}/** in D:\tribunal`

````text
src\lib\view\roster.ts
src\lib\view\test-data.ts
src\lib\view\agent-state.test.ts
src\lib\view\agent-state.ts
src\components\use-run-driver.ts
src\lib\view\text.ts
src\lib\view\run-state.ts
src\lib\view\run-state.test.ts
src\lib\view\intro.ts
src\lib\view\intro-flow.ts
src\lib\view\intro.test.ts
src\components\hall.tsx
src\components\home-form.tsx
src\components\court-home.tsx
src\components\run-page.tsx
src\components\reviewers.tsx
src\components\figure.tsx
src\components\agent-status.tsx
src\components\rulings.tsx
src\components\arguments.tsx
````

**→ Read:** `D:\tribunal\src\app\globals.css`

````text
1	@import "tailwindcss";
2	
3	/* One dark theme: a stone hall at night. Candle gold, parchment, one wax red. */
4	:root {
5	  --background: #0d0a08;
6	  --foreground: #f0e4c8;
7	  --muted: #b9a98a;
8	  --border: #7a6648;
9	  --surface: #1c1612;
10	  --surface-raised: #261e17;
11	  --accent: #e8c77a;
12	  --accent-foreground: #1a1008;
13	  --wax: #9a2f26;
14	  --danger: #ff9d8f;
15	  --danger-fill: #2a1210;
16	}
17	
18	@theme inline {
19	  --color-background: var(--background);
20	  --color-foreground: var(--foreground);
21	  --color-muted: var(--muted);
22	  --color-border: var(--border);
23	  --color-surface: var(--surface);
24	  --color-raised: var(--surface-raised);
25	  --color-accent: var(--accent);
26	  --color-wax: var(--wax);
27	  --color-danger: var(--danger);
28	  --font-display: var(--font-grenze), Georgia, serif;
29	  --font-body: var(--font-alegreya), Georgia, serif;
30	}
31	
32	html {
33	  font-size: 106.25%; /* 17 px: the base size of all reading text */
34	  font-family: var(--font-alegreya), Georgia, "Times New Roman", serif;
35	}
36	
37	body {
38	  background:
39	    radial-gradient(ellipse at 50% -10%, #2b2117 0%, rgba(43, 33, 23, 0) 60%),
40	    linear-gradient(#120d0a, #0a0706);
… (581 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\court-home.tsx`

````text
1	"use client";
2	
3	import Link from "next/link";
4	import {
5	  useEffect,
6	  useReducer,
7	  useRef,
8	  useState,
9	  useSyncExternalStore,
10	} from "react";
11	import { Figure } from "@/components/figure";
12	import { Hall } from "@/components/hall";
13	import { HomeForm } from "@/components/home-form";
14	import type { Version } from "@/lib/models";
15	import { INTRO } from "@/lib/view/intro";
16	import {
17	  INITIAL_FLOW,
18	  entryLength,
19	  entryText,
20	  flowReducer,
21	  progressLabel,
22	  speakersInOrder,
23	  visibleText,
24	} from "@/lib/view/intro-flow";
25	
26	const TYPE_DELAY_MS = 26;
27	
28	const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
29	
30	function subscribeReducedMotion(onChange: () => void) {
31	  const query = window.matchMedia(REDUCED_QUERY);
32	  query.addEventListener("change", onChange);
33	  return () => query.removeEventListener("change", onChange);
34	}
35	
36	function usePrefersReducedMotion(): boolean {
37	  return useSyncExternalStore(
38	    subscribeReducedMotion,
39	    () => window.matchMedia(REDUCED_QUERY).matches,
40	    () => false,
… (259 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\figure.tsx`

````text
1	import { useId } from "react";
2	import type { AgentState } from "@/lib/view/agent-state";
3	import type { Speaker } from "@/lib/view/intro";
4	
5	/**
6	 * The court's officers, drawn in code (decision 0012). One component draws a
7	 * robed, hooded, faceless figure from the waist up. Each officer changes the
8	 * robe colour, the silhouette (hood, shoulders, collar) and the chest emblem.
9	 * Original art: abstract heraldry only, nothing from the TV series.
10	 */
11	
12	export type FigureKey = Speaker;
13	export type FigureState = "normal" | "lit" | "dim";
14	
15	type Shoulders = "broad" | "round" | "narrow" | "sloped" | "formal";
16	type Hood = "pointed" | "round" | "deep" | "slim" | "cap";
17	type Collar = "none" | "stand" | "cowl" | "shawl" | "high";
18	type Emblem =
19	  | "horn"
20	  | "shield"
21	  | "book"
22	  | "sun"
23	  | "spear"
24	  | "plumb"
25	  | "balance"
26	  | "ring";
27	
28	type Look = {
29	  robe: string;
30	  trim: string;
31	  shoulders: Shoulders;
32	  hood: Hood;
33	  collar: Collar;
34	  emblem: Emblem;
35	};
36	
37	const GOLD = "#e8c77a";
38	
39	export const LOOKS: Record<FigureKey, Look> = {
40	  herald: {
… (358 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\lib\view\intro-flow.ts`

````text
1	import { INTRO, type Speaker } from "./intro";
2	
3	/**
4	 * The steps of the home page and the typewriter, as pure functions
5	 * (decision 0012). No timers and no DOM here, so they can be tested.
6	 */
7	
8	export type Step = "title" | "intro" | "choice";
9	
10	export type Flow = {
11	  step: Step;
12	  /** Which entry of the introduction is on screen. */
13	  index: number;
14	  /** How many characters of that entry's text are visible. */
15	  revealed: number;
16	};
17	
18	export type FlowAction =
19	  | { type: "enter"; instant: boolean }
20	  | { type: "continue"; instant: boolean }
21	  | { type: "complete" }
22	  | { type: "back" }
23	  | { type: "skip" }
24	  | { type: "again"; instant: boolean }
25	  | { type: "tick"; amount: number };
26	
27	export const INITIAL_FLOW: Flow = { step: "title", index: 0, revealed: 0 };
28	
29	/** One entry's lines as one text; lines are separated by a newline. */
30	export function entryText(index: number): string {
31	  return INTRO[index]?.lines.join("\n") ?? "";
32	}
33	
34	export function entryLength(index: number): number {
35	  return entryText(index).length;
36	}
37	
38	/** The part of the text that is visible after `revealed` characters. */
39	export function visibleText(text: string, revealed: number): string {
40	  return text.slice(0, Math.max(0, revealed));
… (68 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\hall.tsx`

````text
1	import type { ReactNode } from "react";
2	
3	/**
4	 * The stone hall behind the home page: layered gradients, an arched window,
5	 * two columns and candles. Pure decoration (hidden from screen readers).
6	 * `dim` darkens the hall for the choice step.
7	 */
8	export function Hall({
9	  dim = false,
10	  children,
11	  className,
12	}: {
13	  dim?: boolean;
14	  children?: ReactNode;
15	  className?: string;
16	}) {
17	  return (
18	    <div className={`hall${className ? ` ${className}` : ""}`}>
19	      <div className="hall-art" aria-hidden="true">
20	        <div className="hall-wall" />
21	        <svg
22	          className="hall-window"
23	          viewBox="0 0 200 320"
24	          preserveAspectRatio="xMidYMax meet"
25	          focusable="false"
26	        >
27	          <defs>
28	            <linearGradient id="hall-sky" x1="0" y1="0" x2="0" y2="1">
29	              <stop offset="0" stopColor="#2a3144" />
30	              <stop offset="0.6" stopColor="#171b27" />
31	              <stop offset="1" stopColor="#0c0e14" />
32	            </linearGradient>
33	            <radialGradient id="hall-moon" cx="0.5" cy="0.5" r="0.5">
34	              <stop offset="0" stopColor="#f3e6c4" stopOpacity="0.9" />
35	              <stop offset="1" stopColor="#f3e6c4" stopOpacity="0" />
36	            </radialGradient>
37	            <linearGradient id="hall-frame" x1="0" y1="0" x2="1" y2="0">
38	              <stop offset="0" stopColor="#4a3d2d" />
39	              <stop offset="0.5" stopColor="#2a2118" />
40	              <stop offset="1" stopColor="#15100b" />
… (69 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\home-form.tsx`

````text
1	"use client";
2	
3	import { useRouter } from "next/navigation";
4	import { useState, type Ref } from "react";
5	import { PARTICIPANT_COLOURS, Seal, WAX_RED } from "@/components/figure";
6	import type { Version } from "@/lib/models";
7	import { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";
8	
9	const SERVER_UNREACHABLE =
10	  "The server could not be reached. Check your connection and try again.";
11	
12	const CHOICES: ReadonlyArray<{
13	  value: Version;
14	  line: string;
15	  seals: readonly string[];
16	}> = [
17	  {
18	    value: "one-model",
19	    line: VERSION_1_LINE,
20	    // Version 1: 7 identical seals, one model.
21	    seals: Array.from({ length: 7 }, () => WAX_RED),
22	  },
23	  {
24	    value: "seven-models",
25	    line: VERSION_2_LINE,
26	    // Version 2: 7 seals of different colours, one model each.
27	    seals: PARTICIPANT_COLOURS,
28	  },
29	];
30	
31	/** The choice step: pick a version, optionally edit the charge sheet, start. */
32	export function HomeForm({
33	  text,
34	  onTextChange,
35	  version,
36	  onVersionChange,
37	  onHearAgain,
38	  headingRef,
39	}: {
40	  text: string;
… (152 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\rulings.tsx`

````text
1	import { PlainState } from "@/components/agent-status";
2	import { Figure, figureStateFor } from "@/components/figure";
3	import type { AgentView, RunView } from "@/lib/runs/service";
4	import { agentModelLine } from "@/lib/view/run-state";
5	import type { JudgeOutput } from "@/lib/schemas/judge";
6	import { describeAgent, judgesInOrder } from "@/lib/view/agent-state";
7	import type { Roster } from "@/lib/view/roster";
8	import { RULINGS_NOTE } from "@/lib/view/text";
9	import type { JudgeKey } from "@/lib/assets/keys";
10	
11	/** FR-5.1 to FR-5.4: three columns, always A, B, C, every verdict styled the same. */
12	export function Rulings({
13	  agents,
14	  version,
15	  roster,
16	  now,
17	  onShowRaw,
18	}: {
19	  agents: readonly AgentView[];
20	  version: RunView["version"];
21	  roster: Roster;
22	  now: number | null;
23	  onShowRaw: (key: string) => void;
24	}) {
25	  return (
26	    <section aria-labelledby="rulings-heading" className="mt-10">
27	      <h2 id="rulings-heading" className="text-accent text-4xl font-bold">
28	        The three rulings
29	      </h2>
30	      <div className="mt-4 grid gap-4 md:grid-cols-3">
31	        {judgesInOrder(agents).map((agent) => {
32	          const profile = roster.judges[agent.key as JudgeKey];
33	          const state = describeAgent(agent, now);
34	          const modelLine = agentModelLine(version, agent);
35	          return (
36	            <article key={agent.key} className="record-card min-w-0 p-4">
37	              <div className="flex items-end gap-3">
38	                <Figure
39	                  who={agent.key as JudgeKey}
40	                  state={figureStateFor(state.kind)}
… (69 more lines in the .jsonl transcript)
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

**→ Glob:** `src/{app,components}/**/*.{tsx,test.ts,test.tsx} in D:\tribunal`

````text
src\components\hall.tsx
src\app\layout.tsx
src\app\page.tsx
src\components\home-form.tsx
src\components\court-home.tsx
src\components\run-page.tsx
src\components\reviewers.tsx
src\components\figure.tsx
src\components\agent-status.tsx
src\components\rulings.tsx
src\components\arguments.tsx
src\app\runs\page.tsx
src\app\runs\[id]\page.tsx
````

**→ Read:** `D:\tribunal\src\components\arguments.tsx`

````text
1	import { PlainState } from "@/components/agent-status";
2	import { Figure, figureStateFor } from "@/components/figure";
3	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
4	import type { AgentView, RunView } from "@/lib/runs/service";
5	import type { AdvocateOutput } from "@/lib/schemas/advocate";
6	import { describeAgent } from "@/lib/view/agent-state";
7	import type { Roster } from "@/lib/view/roster";
8	import { agentModelLine } from "@/lib/view/run-state";
9	
10	const SIDES = [
11	  { side: "defence", heading: "Defence" },
12	  { side: "prosecution", heading: "Prosecution" },
13	] as const;
14	
15	export function Arguments({
16	  agents,
17	  version,
18	  roster,
19	  now,
20	  onShowRaw,
21	}: {
22	  agents: readonly AgentView[];
23	  version: RunView["version"];
24	  roster: Roster;
25	  now: number | null;
26	  onShowRaw: (key: string) => void;
27	}) {
28	  return (
29	    <section aria-labelledby="arguments-heading" className="mt-12">
30	      <h2 id="arguments-heading" className="text-accent text-4xl font-bold">
31	        The four arguments
32	      </h2>
33	      {SIDES.map(({ side, heading }) => (
34	        <div key={side} className="mt-6">
35	          <h3 className="border-border border-b pb-1 text-3xl font-bold">
36	            {heading}
37	          </h3>
38	          <div className="mt-3 grid gap-4 md:grid-cols-2">
39	            {ADVOCATE_KEYS.filter((k) => roster.advocates[k].side === side).map(
40	              (key) => {
… (120 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\components\agent-status.tsx`

````text
1	import type { AgentState } from "@/lib/view/agent-state";
2	
3	/** A failed agent: a red-bordered box headed "Failed". Never shaped like a ruling. */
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
15	    <div className="failed-box p-4">
16	      <Heading className="text-danger font-display text-2xl font-bold">
17	        Failed
18	      </Heading>
19	      <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{reason}</p>
20	      {onShowRaw ? (
21	        <p className="mt-3">
22	          <button type="button" onClick={onShowRaw} className="link-button">
23	            See the raw output
24	          </button>
25	        </p>
26	      ) : null}
27	    </div>
28	  );
29	}
30	
31	/** The states that are not an output: waiting, running, not run, failed. */
32	export function PlainState({
33	  state,
34	  onShowRaw,
35	  level,
36	}: {
37	  state: Extract<
38	    AgentState,
39	    { kind: "waiting" | "running" | "not_run" | "failed" }
40	  >;
… (37 more lines in the .jsonl transcript)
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
17	    <div className="court-page">
18	      <h1 className="text-accent text-4xl font-bold sm:text-5xl">Past runs</h1>
19	      {data.kind === "error" ? (
20	        <p role="alert" className="failed-box mt-6 p-4">
21	          {data.message}
22	        </p>
23	      ) : data.runs.length === 0 ? (
24	        <p className="mt-6">
25	          {NO_RUNS_YET} <Link href="/">Start one.</Link>
26	        </p>
27	      ) : (
28	        <ul className="mt-6 space-y-4">
29	          {data.runs.map((run) => (
30	            <li key={run.id} className="record-card p-4">
31	              <p className="font-display text-2xl font-bold">
32	                <Link href={`/runs/${run.id}`}>
33	                  Case {run.caseId}
34	                  <span className="sr-only">
35	                    , started {formatUtc(run.createdAt)}
36	                  </span>
37	                </Link>
38	              </p>
39	              <p className="text-muted mt-1">
40	                <time dateTime={run.createdAt}>{formatUtc(run.createdAt)}</time>
… (25 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\app\layout.tsx`

````text
1	import type { Metadata } from "next";
2	import { Alegreya, Grenze_Gotisch } from "next/font/google";
3	import Link from "next/link";
4	import type { ReactNode } from "react";
5	import "./globals.css";
6	
7	const grenze = Grenze_Gotisch({
8	  subsets: ["latin"],
9	  variable: "--font-grenze",
10	  display: "swap",
11	});
12	
13	const alegreya = Alegreya({
14	  subsets: ["latin"],
15	  variable: "--font-alegreya",
16	  display: "swap",
17	});
18	
19	export const metadata: Metadata = {
20	  title: "The Tribunal",
21	  description:
22	    "Four advocates argue a decision, then three judges each rule alone. Their verdicts are shown side by side and never combined.",
23	};
24	
25	export default function RootLayout({ children }: { children: ReactNode }) {
26	  return (
27	    <html
28	      lang="en"
29	      className={`${grenze.variable} ${alegreya.variable} h-full antialiased`}
30	    >
31	      <body className="flex min-h-full flex-col">
32	        <a href="#main" className="skip-link">
33	          Skip to the content
34	        </a>
35	        <header className="border-border border-b bg-black/40">
36	          <nav
37	            aria-label="Main"
38	            className="mx-auto flex min-h-[3.75rem] w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6"
39	          >
40	            <Link
… (16 more lines in the .jsonl transcript)
````

**→ Grep:** `complete|continue in D:\tribunal\src\lib\view\intro.test.ts`

````text
92:    flow = flowReducer(flow, { type: "continue", instant });
96:    flow = flowReducer(flow, { type: "continue", instant });
110:    expect(flowReducer(flow, { type: "continue", instant }).step).toBe("choice");
142:    const next = flowReducer(flow, { type: "continue", instant: true });
150:    expect(flowReducer(choice, { type: "continue", instant })).toBe(choice);
````

**→ Read:** `D:\tribunal\src\lib\view\intro.ts`

````text
1	import type { AdvocateKey, JudgeKey } from "../assets/keys";
2	
3	/**
4	 * The spoken introduction (decision 0012). Presentation only: this text is
5	 * never sent to an agent, and it holds no verdict.
6	 */
7	
8	export type Speaker = "herald" | AdvocateKey | JudgeKey;
9	
10	export type IntroEntry = {
11	  speaker: Speaker;
12	  name: string;
13	  role: string;
14	  lines: readonly string[];
15	};
16	
17	export const INTRO: readonly IntroEntry[] = [
18	  {
19	    speaker: "herald",
20	    name: "The Herald",
21	    role: "Voice of the court",
22	    lines: [
23	      "Welcome, traveller. Tonight this court hears the case of Jon Snow.",
24	      "After the fall of King's Landing, he killed Daenerys Targaryen on purpose. No one here disputes that.",
25	      "The question is whether he was justified, judged by what he knew at that moment.",
26	    ],
27	  },
28	  {
29	    speaker: "jon-snow",
30	    name: "The Shield",
31	    role: "Defence, argues as Jon Snow",
32	    lines: [
33	      "I am the Shield. I argue the part of Jon Snow, the accused.",
34	      "He loved her, and he had sworn loyalty to her. I will tell this court why he acted.",
35	    ],
36	  },
37	  {
38	    speaker: "tyrion-lannister",
39	    name: "The Book",
40	    role: "Defence, argues as Tyrion Lannister",
… (58 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\src\lib\view\intro.test.ts`

````text
60	        if (statSync(path).isDirectory()) walk(path);
61	        else if (/\.tsx?$/.test(name)) {
62	          const source = readFileSync(path, "utf8");
63	          if (/\/intro(-flow)?["']/.test(source)) {
64	            offenders.push(path);
65	          }
66	        }
67	      }
68	    }
69	    walk(join(root, "prompts"));
70	    walk(join(root, "runs"));
71	    expect(offenders).toEqual([]);
72	  });
73	});
74	
75	describe("the home page steps", () => {
76	  const instant = false;
77	
78	  it("starts on the title and enters the first entry with nothing shown", () => {
79	    expect(INITIAL_FLOW.step).toBe("title");
80	    expect(flowReducer(INITIAL_FLOW, { type: "enter", instant })).toEqual({
81	      step: "intro",
82	      index: 0,
83	      revealed: 0,
84	    });
85	  });
86	
87	  it("shows the whole line on the first Continue and moves on at the second", () => {
88	    let flow = flowReducer(INITIAL_FLOW, { type: "enter", instant });
89	    flow = flowReducer(flow, { type: "tick", amount: 5 });
90	    expect(flow.revealed).toBe(5);
91	
92	    flow = flowReducer(flow, { type: "continue", instant });
93	    expect(flow.index).toBe(0);
94	    expect(flow.revealed).toBe(entryLength(0));
95	
96	    flow = flowReducer(flow, { type: "continue", instant });
97	    expect(flow.index).toBe(1);
98	    expect(flow.revealed).toBe(0);
99	  });
… (79 more lines in the .jsonl transcript)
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
37	      className="record-card mt-6"
38	      open={open}
39	      onToggle={(e) => onToggle(e.currentTarget.open)}
40	    >
… (113 more lines in the .jsonl transcript)
````

**→ Bash:** `ls node_modules | grep -i -E "playwright|puppeteer|jsdom|testing-library"; ls node_modules/.bin | grep -i -E "playwright|puppeteer"; cat package.json | grep -A30 '"scripts"'`

````text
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
````

**→ Bash:** `python - <<'EOF'
import re
p='src/app/globals.css'
s=open(p,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)

rep("""  --danger-fill: #2a1210;
}""","""  --danger-fill: #2a1210;
  /* The site header: 3.75rem plus its 1 px bottom border. */
  --header-h: calc(3.75rem + 1px);
}""")
rep("""  overflow-x: hidden;
}

h1,""","""  overflow-x: hidden;
  min-height: 100dvh;
}

h1,""")
rep(""".font-display {
  font-family: var(--font-grenze), Georgia, serif;
  letter-spacing: 0.01em;
  line-height: 1.15;
}
""",""".font-display {
  font-family: var(--font-grenze), Georgia, serif;
  letter-spacing: 0.01em;
  line-height: 1.15;
}

/* Bold Alegreya for names and labels that must stay easy to read in capitals. */
.reading-caps {
  font-family: var(--font-alegreya), Georgia, serif;
  font-weight: 700;
  letter-spacing: 0;
  line-height: 1.25;
}
""")
rep("""summary {
  list-style-position: outside;
}""","""summary {
  list-style-position: inside; /* the arrow stays inside the box */
}""")
rep("""  margin-top: 0.15rem;
  font-family: var(--font-grenze), Georgia, serif;
  font-size: 2rem;""","""  margin-top: 0.15rem;
  font-family: var(--font-alegreya), Georgia, serif;
  font-size: 2rem;""")
rep("""  min-height: calc(100svh - 3.75rem);
  display: flex;""","""  min-height: calc(100dvh - var(--header-h));
  display: flex;""")
rep("""/* ---------- The hall (home page) ---------- */
""","""/* ---------- The hall (home page) ---------- */

/* Title and introduction: exactly one screen, no scrolling (windows 600 px
   and taller). On shorter windows the hall grows and the page scrolls. */
@media (min-height: 600px) {
  .hall-fit {
    flex: none;
    height: calc(100dvh - var(--header-h));
  }
}
""")
# scene
rep("""  width: 100%;
  padding: 2rem 1rem 1.5rem;
}""","""  width: 100%;
  min-height: 0;
  padding: 1rem 1rem 0.9rem;
}

/* ---------- Introduction layout ---------- */

.intro {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 0;
}

/* The figure takes the space the box and the chips leave, and may shrink. */
.intro-stage {
  position: relative;
  flex: 1 1 0;
  width: 100%;
  min-height: 8rem;
}

.intro-stage-inner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.intro-stage-inner > div {
  height: 100%;
}

.figure-stage {
  height: 100%;
  width: auto;
  max-height: 26rem;
  aspect-ratio: 240 / 280;
}""")
rep("""/* The large figure in the introduction: its height follows the screen. */
.figure-stage {
  height: clamp(200px, 38svh, 400px);
  width: auto;
  aspect-ratio: 240 / 280;
}

""","")
rep("""  padding: 1.75rem 1.25rem 1.1rem;
  background: linear-gradient(rgba(30, 22, 15, 0.96), rgba(14, 10, 7, 0.97));""","""  flex: none;
  margin-top: 1.4rem;
  padding: 1.3rem 1.25rem 0.8rem;
  background: linear-gradient(rgba(30, 22, 15, 0.96), rgba(14, 10, 7, 0.97));""")
rep(""".name-plate {""",""".dialogue-text {
  font-size: 1.05rem;
  line-height: 1.45;
}

.dialogue-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.7rem;
}

.dialogue .primary-button {
  min-height: 2.6rem;
  padding: 0.3rem 1.2rem;
  font-size: 1.2rem;
}

.dialogue .ghost-button {
  min-height: 2.6rem;
  padding: 0.3rem 0.9rem;
}

.dialogue-skip {
  position: absolute;
  top: -0.95rem;
  right: 1.25rem;
  padding: 0.1rem 0.8rem;
  background: #1a130d;
  border: 1px solid var(--border);
  border-radius: 0.2rem;
  font-size: 0.95rem;
  line-height: 1.6;
}

.name-plate {""")
rep(""".seal-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.seal-row svg {
  width: 2.4rem;
  height: 2.4rem;
  filter""",""".seal-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.4rem;
}

.seal-row svg {
  flex: 0 1 2.4rem;
  min-width: 0;
  width: auto;
  height: auto;
  aspect-ratio: 1;
  filter""")
rep(""".speaker-chip {
  width: 2.6rem;
  height: 2.6rem;
  padding""",""".speaker-chips {
  display: flex;
  flex: none;
  flex-wrap: nowrap;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
  max-width: 26rem;
  margin-top: 0.75rem;
}

.speaker-chip {
  flex: 0 1 2.6rem;
  min-width: 0;
  aspect-ratio: 1;
  padding""")
open(p,'w',encoding='utf8').write(s)
EOF`

**Tool error:**

````text
This command requires approval
````

The scripted edit needs approval, so I'll use the Edit tool instead.

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

Next, the home page component and the flow helper.

**→ Edit:** `D:\tribunal\src\lib\view\intro-flow.ts (edit)`

````text
The file D:\tribunal\src\lib\view\intro-flow.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\lib\view\intro-flow.ts (edit)`

````text
The file D:\tribunal\src\lib\view\intro-flow.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\lib\view\intro-flow.ts (edit)`

````text
The file D:\tribunal\src\lib\view\intro-flow.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now I'll rewrite the IntroScene body.

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

The current entry needs an invisible full copy too, otherwise the box would grow while text is typed.

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the figure: open rim paths and the horn.

**→ Edit:** `D:\tribunal\src\components\figure.tsx (edit)`

````text
The file D:\tribunal\src\components\figure.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\figure.tsx (edit)`

````text
The file D:\tribunal\src\components\figure.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\figure.tsx (edit)`

````text
The file D:\tribunal\src\components\figure.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\figure.tsx (edit)`

````text
The file D:\tribunal\src\components\figure.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the fonts, the subgrid and the header.

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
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

**→ Edit:** `D:\tribunal\src\components\run-page.tsx (edit)`

````text
The file D:\tribunal\src\components\run-page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\runs\page.tsx (edit)`

````text
The file D:\tribunal\src\app\runs\page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\layout.tsx (edit)`

````text
The file D:\tribunal\src\app\layout.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the tests.

**→ Grep:** `from "./intro-flow"|^import|^} from|  progressLabel, in D:\tribunal\src\lib\view\intro.test.ts`

````text
1:import { readdirSync, readFileSync, statSync } from "node:fs";
2:import { join } from "node:path";
3:import { describe, expect, it } from "vitest";
4:import { ADVOCATE_KEYS, JUDGE_KEYS } from "../assets/keys";
5:import { INTRO } from "./intro";
6:import {
11:  progressLabel,
15:} from "./intro-flow";
````

**→ Edit:** `D:\tribunal\src\lib\view\intro.test.ts (edit)`

````text
The file D:\tribunal\src\lib\view\intro.test.ts has been updated successfully.
````

**→ Edit:** `D:\tribunal\src\lib\view\intro.test.ts (edit)`

````text
The file D:\tribunal\src\lib\view\intro.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { readdirSync, readFileSync, statSync } from "node:fs";
2	import { join } from "node:path";
3	import { describe, expect, it } from "vitest";
...
153	  });
154	});
155	
[your edit]
182	describe("helpers", () => {
183	  it("writes progress as '3 of 9'", () => {
184	    expect(progressLabel(2)).toBe("3 of 9");
````

**→ Bash:** `npm run typecheck 2>&1 | tail -15 && npm run lint 2>&1 | tail -15 && npm test 2>&1 | tail -8 && npm run build 2>&1 | tail -15`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit


> tribunal@0.1.0 lint
> eslint

 Test Files  18 passed (18)
      Tests  213 passed (213)
   Start at  03:02:56
   Duration  11.50s (tests 58%, import 38%, transform 3%, worker 1%)

    Isolate  18 workers spawned · ~531ms startup each (spawn + environment, per file)
             at least ~834ms faster with isolate: false — reuses workers across files instead of one per file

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
````

## Plan
Front-end changes only: `globals.css`, `court-home.tsx`, `figure.tsx`, `home-form.tsx`, `rulings.tsx`, `arguments.tsx`, `run-page.tsx`, `runs/page.tsx`, `layout.tsx`, `intro-flow.ts` and `intro.test.ts`. Requirements: DS-1, DS-2, FR-5.1, FR-5.4, NFR-5.

## Report
Implemented: DS-1, DS-2, FR-5.1, FR-5.4, NFR-5, covering fixes 1 to 6.

1. **One-screen introduction**
   - On windows 600 px or taller, the title and introduction take exactly the dynamic viewport height minus the header, so they cannot scroll.
   - The header is now a fixed `3.75rem` plus its border. I think the old `min-h` plus the 1 px border is what made the pages 1 px too tall.
   - The figure fills the space left over and shrinks, with a minimum of `8rem`. The box sits below it, and the progress is on the button row. "Skip to the case" is now a small plate on the box's top edge.
   - Every entry's text is laid out in the same grid cell, invisibly. So the box keeps one height for all speakers and does not grow while the text types.
   - The title text and the row of 8 figures now scale with the window.
2. **Rim light and horn**
   - The clip is gone. The light is drawn as open paths along the outer left edge of each hood and shoulder, with nothing across the neck.
   - The horn is redrawn as a filled, curved horn with a bell and two bands, centred on the emblem point.
3. **Readable capitals**
   - A new `.reading-caps` class (bold Alegreya) is on the version card titles, the judge and advocate names, "Question" and the case id links in past runs.
   - `.stamp-text` (the verdict) uses it too, for both values.
4. **Aligned verdicts**
   - From `md` up, each ruling card spans 3 rows of a shared subgrid: name, model line, ruling.
   - The verdict panels and the state boxes start at the same height.
5. **Box click**
   - A click on the box now runs Continue.
   - It is ignored when the click is on a button or link inside the box, or when text is selected. This uses a pure helper, `boxClickContinues`, in `intro-flow.ts`.
   - I removed the unused `complete` action.
   - Added 3 tests.
6. **Phone**
   - The seal row and the speaker chips are now single rows that shrink to fit.
   - `summary` markers are `inside`, so the `<details>` arrows stay in their boxes.

Files changed: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/runs/page.tsx`, `src/components/court-home.tsx`, `src/components/figure.tsx`, `src/components/home-form.tsx`, `src/components/rulings.tsx`, `src/components/arguments.tsx`, `src/components/run-page.tsx`, `src/lib/view/intro-flow.ts`, `src/lib/view/intro.test.ts`

Checks: typecheck pass, lint pass, tests 213 passed / 0 failed (210 plus 3 new), build pass

Not done / deviations:
- **No browser check.** There is no browser tool here, so I haven't looked at 1024x768, 1280x720 or 375x812. The sizes come from arithmetic on the layout, and the operator needs to check each of them.
- **Short windows.** On windows under 600 px tall the page scrolls, as allowed.
- **Skip link.** I moved "Skip to the case" off the button row and onto the top edge of the box, so the progress and the buttons fit on one row at 375 px. The text is unchanged.
- **Advocate cards.** Subgrid is only on the three ruling cards. I left the advocate cards alone because the prompt names the verdict panels and state boxes.
- No back-end, protected or `docs/` files were touched. No new package.

Questions:
- Should the advocate cards on the run page get the same subgrid alignment?

---

**Run finished:** success · turns: 65 · duration: 240 s

**Permission denials:**
- Bash: `cat docs/turns/008.md | head -150; ls src/components src/lib/view; wc -l src/components/* src/app/globals.css src/lib/view/*`
- Bash: `python - <<'EOF'
import re
p='src/app/globals.css'
s=open(p,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)

rep("""  --danger-fill: #2a1210;
}""","""  --danger-fill: #2a1210;
  /* The site header: 3.75rem plus its 1 px bottom border. */
  --header-h: calc(3.75rem + 1px);
}""")
rep("""  overflow-x: hidden;
}

h1,""","""  overflow-x: hidden;
  min-height: 100dvh;
}

h1,""")
rep(""".font-display {
  font-family: var(--font-grenze), Georgia, serif;
  letter-spacing: 0.01em;
  line-height: 1.15;
}
""",""".font-display {
  font-family: var(--font-grenze), Georgia, serif;
  letter-spacing: 0.01em;
  line-height: 1.15;
}

/* Bold Alegreya for names and labels that must stay easy to read in capitals. */
.reading-caps {
  font-family: var(--font-alegreya), Georgia, serif;
  font-weight: 700;
  letter-spacing: 0;
  line-height: 1.25;
}
""")
rep("""summary {
  list-style-position: outside;
}""","""summary {
  list-style-position: inside; /* the arrow stays inside the box */
}""")
rep("""  margin-top: 0.15rem;
  font-family: var(--font-grenze), Georgia, serif;
  font-size: 2rem;""","""  margin-top: 0.15rem;
  font-family: var(--font-alegreya), Georgia, serif;
  font-size: 2rem;""")
rep("""  min-height: calc(100svh - 3.75rem);
  display: flex;""","""  min-height: calc(100dvh - var(--header-h));
  display: flex;""")
rep("""/* ---------- The hall (home page) ---------- */
""","""/* ---------- The hall (home page) ---------- */

/* Title and introduction: exactly one screen, no scrolling (windows 600 px
   and taller). On shorter windows the hall grows and the page scrolls. */
@media (min-height: 600px) {
  .hall-fit {
    flex: none;
    height: calc(100dvh - var(--header-h));
  }
}
""")
# scene
rep("""  width: 100%;
  padding: 2rem 1rem 1.5rem;
}""","""  width: 100%;
  min-height: 0;
  padding: 1rem 1rem 0.9rem;
}

/* ---------- Introduction layout ---------- */

.intro {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 0;
}

/* The figure takes the space the box and the chips leave, and may shrink. */
.intro-stage {
  position: relative;
  flex: 1 1 0;
  width: 100%;
  min-height: 8rem;
}

.intro-stage-inner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.intro-stage-inner > div {
  height: 100%;
}

.figure-stage {
  height: 100%;
  width: auto;
  max-height: 26rem;
  aspect-ratio: 240 / 280;
}""")
rep("""/* The large figure in the introduction: its height follows the screen. */
.figure-stage {
  height: clamp(200px, 38svh, 400px);
  width: auto;
  aspect-ratio: 240 / 280;
}

""","")
rep("""  padding: 1.75rem 1.25rem 1.1rem;
  background: linear-gradient(rgba(30, 22, 15, 0.96), rgba(14, 10, 7, 0.97));""","""  flex: none;
  margin-top: 1.4rem;
  padding: 1.3rem 1.25rem 0.8rem;
  background: linear-gradient(rgba(30, 22, 15, 0.96), rgba(14, 10, 7, 0.97));""")
rep(""".name-plate {""",""".dialogue-text {
  font-size: 1.05rem;
  line-height: 1.45;
}

.dialogue-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.7rem;
}

.dialogue .primary-button {
  min-height: 2.6rem;
  padding: 0.3rem 1.2rem;
  font-size: 1.2rem;
}

.dialogue .ghost-button {
  min-height: 2.6rem;
  padding: 0.3rem 0.9rem;
}

.dialogue-skip {
  position: absolute;
  top: -0.95rem;
  right: 1.25rem;
  padding: 0.1rem 0.8rem;
  background: #1a130d;
  border: 1px solid var(--border);
  border-radius: 0.2rem;
  font-size: 0.95rem;
  line-height: 1.6;
}

.name-plate {""")
rep(""".seal-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.seal-row svg {
  width: 2.4rem;
  height: 2.4rem;
  filter""",""".seal-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.4rem;
}

.seal-row svg {
  flex: 0 1 2.4rem;
  min-width: 0;
  width: auto;
  height: auto;
  aspect-ratio: 1;
  filter""")
rep(""".speaker-chip {
  width: 2.6rem;
  height: 2.6rem;
  padding""",""".speaker-chips {
  display: flex;
  flex: none;
  flex-wrap: nowrap;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
  max-width: 26rem;
  margin-top: 0.75rem;
}

.speaker-chip {
  flex: 0 1 2.6rem;
  min-width: 0;
  aspect-ratio: 1;
  padding""")
open(p,'w',encoding='utf8').write(s)
EOF`


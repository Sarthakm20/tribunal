# Builder transcript

- Model: `claude-sonnet-5-5`
- Claude Code: `2.1.353`
- Permission mode: `acceptEdits`
- Session: `7b4c5c03-4573-40ed-bdff-0d42e11b9bf7`

I'll start by reading the context files.

**→ Bash:** `cat SPEC.md | head -c 30000 && ls src/components src/lib/view src/app && wc -c src/components/* src/app/page.tsx src/app/globals.css src/lib/view/* && ls docs/decisions`

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: head -c 30000 && ls src/components src/lib/view src/app && wc -c src/components/* src/app/page.tsx src/app/globals.css src/lib/view/* && ls docs/decisions
````

**→ Bash:** `ls /d/tribunal/src/components /d/tribunal/src/lib/view /d/tribunal/src/app /d/tribunal/docs/decisions`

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
… (266 more lines in the .jsonl transcript)
````

````text
/d/tribunal/docs/decisions:
0001-stack.md
0002-one-request-per-agent.md
0003-failure-is-visible.md
0004-charge-sheet-format.md
0005-opencode-model.md
0006-opencode-model-gemini.md
0007-builder-claude-code.md
0008-two-versions.md
0009-database-driver-and-provider-limits.md
0010-model-and-budget.md
0011-seven-models.md
0012-court-front-end.md
0013-read-only-charge-sheet-and-throne-room.md

/d/tribunal/src/app:
api
favicon.ico
globals.css
layout.tsx
page.tsx
runs

/d/tribunal/src/components:
agent-status.tsx
arguments.tsx
court-home.tsx
figure.tsx
hall.tsx
home-form.tsx
reviewers.tsx
rulings.tsx
run-page.tsx
use-run-driver.ts

/d/tribunal/src/lib/view:
agent-state.test.ts
agent-state.ts
intro-flow.ts
intro.test.ts
… (6 more lines in the .jsonl transcript)
````

**→ Read:** `D:\tribunal\docs\decisions\0013-read-only-charge-sheet-and-throne-room.md`

````text
1	# 0013 — The charge sheet is read-only on the page, and the court gets a throne room
2	
3	- Date: 2026-12-26
4	- Status: accepted
5	
6	## Decision
7	1. **The home page shows the charge sheet but does not let anyone edit it.** Start submits the course's TRB-JS-001 text unchanged. The owner's reason: a visitor who does not know the format could break the case by accident. The course asks that the user submits a charge sheet in the agreed format and says nothing about editing it.
8	2. **Seats with signs.** The 4 advocates sit in two pairs, defence and prosecution, each under a sign naming whose case they argue ("For Jon Snow").
9	3. **A throne room** behind the title, and an opening scene: an accused person in chains, three judges, an empty throne, and the question "Was it justified?".
10	
11	All art stays original (0012): our own carved stone throne, hall and figures. Nothing is modelled on the TV series' throne, sets, costumes, actors or scenes.
12	
13	## Consequences
14	- The server still validates every charge sheet it receives and still stores the exact text with the run. The API is unchanged, so a direct API call can still send another valid charge sheet.
15	- The problems list stays: it also shows server and connection errors.
16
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
… (384 more lines in the .jsonl transcript)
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
18	  boxClickContinues,
19	  entryLength,
20	  entryText,
21	  flowReducer,
22	  progressLabel,
23	  speakersInOrder,
24	  visibleText,
25	} from "@/lib/view/intro-flow";
26	
27	const TYPE_DELAY_MS = 26;
28	
29	const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
30	
31	function subscribeReducedMotion(onChange: () => void) {
32	  const query = window.matchMedia(REDUCED_QUERY);
33	  query.addEventListener("change", onChange);
34	  return () => query.removeEventListener("change", onChange);
35	}
36	
37	function usePrefersReducedMotion(): boolean {
38	  return useSyncExternalStore(
39	    subscribeReducedMotion,
40	    () => window.matchMedia(REDUCED_QUERY).matches,
… (277 more lines in the .jsonl transcript)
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

**→ Read:** `D:\tribunal\src\app\page.tsx`

````text
1	import { CourtHome } from "@/components/court-home";
2	import { loadChargeSheetText } from "@/lib/assets/load";
3	
4	export default function Home() {
5	  const chargeSheet = loadChargeSheetText("TRB-JS-001");
6	  return <CourtHome initialText={chargeSheet} />;
7	}
8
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
16	  /* The site header: 3.75rem plus its 1 px bottom border. */
17	  --header-h: calc(3.75rem + 1px);
18	}
19	
20	@theme inline {
21	  --color-background: var(--background);
22	  --color-foreground: var(--foreground);
23	  --color-muted: var(--muted);
24	  --color-border: var(--border);
25	  --color-surface: var(--surface);
26	  --color-raised: var(--surface-raised);
27	  --color-accent: var(--accent);
28	  --color-wax: var(--wax);
29	  --color-danger: var(--danger);
30	  --font-display: var(--font-grenze), Georgia, serif;
31	  --font-body: var(--font-alegreya), Georgia, serif;
32	}
33	
34	html {
35	  font-size: 106.25%; /* 17 px: the base size of all reading text */
36	  font-family: var(--font-alegreya), Georgia, "Times New Roman", serif;
37	}
38	
39	body {
40	  background:
… (685 more lines in the .jsonl transcript)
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

**→ Bash:** `cat assets/charge-sheets/TRB-JS-001.md && cat src/lib/view/intro-flow.ts && grep -rn "Figure\|Hall\b" src --include=*.tsx -l && ls src/lib/view src/lib/assets && cat src/lib/view/intro.test.ts | head -40 && cat src/app/layout.tsx`

````text
# Charge sheet

## Case ID
TRB-JS-001

## Source
HBO TV series Game of Thrones, up to and including Season 8, Episode 6, “The Iron Throne”

## Defendant
Jon Snow (Aegon Targaryen)

## Deceased
Daenerys Targaryen

## What happened
After the fall of King’s Landing, Jon Snow stabbed Daenerys Targaryen to death in the throne room. He did it on purpose.

## Question
Was Jon Snow justified in killing Daenerys Targaryen on purpose? Judge this by what he knew at that moment, and by what he could sensibly expect to happen next.

## Allowed verdicts
JUSTIFIED or NOT JUSTIFIED

## Type of judgment
The judge decides whether the killing was right, in moral and political terms, and explains why. Real-world criminal law plays no part here.

## Agreed facts
- Daenerys had claimed the Iron Throne. She commanded the dragon Drogon, the Unsullied army, and the Dothraki riders.
- The defenses of King’s Landing had collapsed, and the bells had rung to signal surrender. Daenerys then kept attacking the city with Drogon. She killed huge numbers of soldiers and ordinary people.
- Jon saw the city destroyed and its people killed. He also saw Grey Worm, acting on Daenerys’s authority, execute Lannister soldiers who had surrendered.
- After the battle, Daenerys gave a public speech. She called the conquest a liberation. She said she planned to free other lands beyond King’s Landing in the same way.
- Tyrion warned Jon that Daenerys was a danger to others, including Jon’s sisters. Jon then asked Daenerys to spare Tyrion and to show mercy to people who opposed her. As Jon understood her answer, she refused.
- Jon met Daenerys alone in the throne room. She was not attacking him when he stabbed her. She had no trial and no warning.
- Jon loved Daenerys and had sworn loyalty to her. By birth, he also had his own claim to the throne, which competed with hers. He had said many times that he did not want to use it.
- Earlier, Daenerys had freed enslaved people. She had also fought the Army of the Dead, and she lost much in that war, both personally and militarily.

## Open questions
- Urgency: Was more mass killing close enough, and likely enough, to justify killing Daenerys to prevent it?
- Necessity: Could Jon realistically have stopped her without killing her? He might have arrested or restrained her, negotiated, withdrawn his support, or opposed her in public.
- Authority: Did Jon have any right to kill without a public process? Does it matter that the lawful institutions had collapsed?
… (249 more lines in the .jsonl transcript)
````

**→ Bash:** `sed -n 40,400p src/lib/view/intro.test.ts; grep -n "Figure" src/components/rulings.tsx`

````text
  it("has a name, a role and at least one line for every entry", () => {
    for (const entry of INTRO) {
      expect(entry.name.trim()).not.toBe("");
      expect(entry.role.trim()).not.toBe("");
      expect(entry.lines.length).toBeGreaterThan(0);
    }
  });

  it("contains neither verdict value", () => {
    const text = JSON.stringify(INTRO);
    expect(text).not.toContain("NOT JUSTIFIED");
    expect(text).not.toContain("JUSTIFIED");
  });

  it("is not imported by any file in src/lib/prompts or src/lib/runs", () => {
    const root = join(__dirname, "..");
    const offenders: string[] = [];
    function walk(dir: string) {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.tsx?$/.test(name)) {
          const source = readFileSync(path, "utf8");
          if (/\/intro(-flow)?["']/.test(source)) {
            offenders.push(path);
          }
        }
      }
    }
    walk(join(root, "prompts"));
    walk(join(root, "runs"));
    expect(offenders).toEqual([]);
  });
});

describe("the home page steps", () => {
  const instant = false;

  it("starts on the title and enters the first entry with nothing shown", () => {
    expect(INITIAL_FLOW.step).toBe("title");
… (126 more lines in the .jsonl transcript)
````

**→ Bash:** `cat src/lib/assets/roster.ts; grep -rn "textarea" src --include=*.tsx --include=*.css --include=*.ts | grep -v "^src/components/home-form"; sed -n 25,70p src/components/rulings.tsx; cat src/lib/view/text.ts | head -30; cat package.json | grep -A12 '"scripts"'`

````text
import type { Roster } from "../view/roster";
import { loadAdvocates, loadJudges } from "./load";

/** The names from the profile headers in assets/, as plain data for the pages. */
export function loadRoster(): Roster {
  const advocates = {} as Roster["advocates"];
  for (const a of loadAdvocates()) {
    advocates[a.key] = {
      name: a.name,
      side: a.side,
      speaksFor: a.speaksFor,
      title: a.title,
    };
  }
  const judges = {} as Roster["judges"];
  for (const j of loadJudges()) {
    judges[j.key] = { name: j.name, basedOn: j.basedOn };
  }
  return { advocates, judges };
}
src/app/globals.css:164:textarea {
src/app/globals.css:168:textarea {
  return (
    <section aria-labelledby="rulings-heading" className="mt-10">
      <h2 id="rulings-heading" className="text-accent text-4xl font-bold">
        The three rulings
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {judgesInOrder(agents).map((agent) => {
          const profile = roster.judges[agent.key as JudgeKey];
          const state = describeAgent(agent, now);
          const modelLine = agentModelLine(version, agent);
          return (
            // From 3 columns up each card spans 3 shared rows (name, model,
            // ruling), so the verdict panels and state boxes start level.
            <article
              key={agent.key}
              className="record-card min-w-0 p-4 md:row-span-3 md:grid md:grid-rows-subgrid md:gap-y-0"
            >
              <div className="flex items-end gap-3">
… (56 more lines in the .jsonl transcript)
````

I've read the spec, decision 0013 and the existing components. I'm now building the charge sheet parser and its tests, then the art.

**→ Write:** `D:\tribunal\src\lib\view\charge-sheet-doc.ts`

````text
File created successfully at: D:\tribunal\src\lib\view\charge-sheet-doc.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `python - <<'E'
p='src/lib/view/charge-sheet-doc.ts'
s=open(p).read()
s=s.replace('if (last) blocks.push({ kind: "paragraph", lines: [] });','if (last && !(last.kind === "paragraph" && last.lines.length === 0)) {\n        blocks.push({ kind: "paragraph", lines: [] });\n      }')
open(p,'w').write(s)
E
cat > src/lib/view/charge-sheet-doc.test.ts <<'E'
import { describe, expect, it } from "vitest";
import { loadChargeSheetText } from "../assets/load";
import { chargeSheetBlocks, type DocBlock } from "./charge-sheet-doc";

function allText(blocks: DocBlock[]): string[] {
  return blocks.flatMap((b) =>
    b.kind === "heading" ? [b.text] : b.kind === "list" ? b.items : b.lines,
  );
}

describe("chargeSheetBlocks", () => {
  it("makes headings, bullets and paragraphs", () => {
    const blocks = chargeSheetBlocks(
      "# Title\n\n## Part\nOne line.\nTwo line.\n\n- a\n- b\n\nAfter.",
    );
    expect(blocks).toEqual([
      { kind: "heading", level: 1, text: "Title" },
      { kind: "heading", level: 2, text: "Part" },
      { kind: "paragraph", lines: ["One line.", "Two line."] },
      { kind: "list", items: ["a", "b"] },
      { kind: "paragraph", lines: ["After."] },
    ]);
  });

  it("keeps a wrapped bullet line with its item", () => {
    expect(chargeSheetBlocks("- first\n  more\n- second")).toEqual([
      { kind: "list", items: ["first more", "second"] },
    ]);
  });

  it("handles Windows line endings and repeated blank lines", () => {
    expect(chargeSheetBlocks("## A\r\n\r\n\r\ntext\r\n")).toEqual([
      { kind: "heading", level: 2, text: "A" },
      { kind: "paragraph", lines: ["text"] },
    ]);
  });

  it("returns nothing for empty text", () => {
    expect(chargeSheetBlocks("")).toEqual([]);
    expect(chargeSheetBlocks("\n \n")).toEqual([]);
  });

  it("never treats markup as anything but plain text", () => {
    const blocks = chargeSheetBlocks("<script>alert(1)</script> <b>x</b>");
    expect(blocks).toEqual([
      { kind: "paragraph", lines: ["<script>alert(1)</script> <b>x</b>"] },
    ]);
  });

  it("shows every line of TRB-JS-001", () => {
    const source = loadChargeSheetText("TRB-JS-001");
    const shown = allText(chargeSheetBlocks(source)).join("\n");
    for (const line of source.split("\n")) {
      const text = line.trim().replace(/^(#{1,6}|[-*+])[ \t]+/, "");
      if (text) expect(shown).toContain(text);
    }
  });
});
E`

**Tool error:**

````text
A quote after an opening brace in this command can't be checked before it runs
````

**→ Edit:** `D:\tribunal\src\lib\view\charge-sheet-doc.ts (edit)`

````text
The file D:\tribunal\src\lib\view\charge-sheet-doc.ts has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\lib\view\charge-sheet-doc.test.ts`

````text
File created successfully at: D:\tribunal\src\lib\view\charge-sheet-doc.test.ts (file state is current in your context — no need to Read it back)
````

**→ Bash:** `python - <<'E'
import re
p='src/components/home-form.tsx'
s=open(p).read()
a=s.index('        <summary')
b=s.index('      </details>')
new='''        <summary className="cursor-pointer p-4 text-lg font-semibold">
          Read the charge sheet
        </summary>
        <div className="px-4 pb-4">
          <ChargeSheetDocument text={text} />
        </div>
'''
s=s[:a]+new+s[b:]
s=s.replace('  onTextChange,\n','').replace('  onTextChange: (text: string) => void;\n','')
s=s.replace('/** The choice step: pick a version, optionally edit the charge sheet, start. */','/** The choice step: pick a version, optionally read the charge sheet, start. */')
s=s.replace('setSheetOpen(true); // show the user\'s text next to the problems','setSheetOpen(true); // show the sheet next to the problems')
s=s.replace('import { VERSION_1_LINE','import { chargeSheetBlocks } from "@/lib/view/charge-sheet-doc";\nimport { VERSION_1_LINE')
s=s.replace('  const hasProblems = problems.length > 0;\n','  const hasProblems = problems.length > 0;\n  const blocks = null;\n') if False else s
s+='''
/** The charge sheet as a document. Read-only: nothing here can be edited. */
function ChargeSheetDocument({ text }: { text: string }) {
  const blocks = chargeSheetBlocks(text);
  return (
    <article className="sheet-doc" aria-label="Charge sheet">
      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          return block.level === 1 ? (
            <h2 key={i} className="sheet-title">
              {block.text}
            </h2>
          ) : (
            <h3 key={i} className="sheet-heading">
              {block.text}
            </h3>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block.lines.join("\\n")}
          </p>
        );
      })}
    </article>
  );
}
'''
open(p,'w').write(s)

p='src/components/court-home.tsx'
s=open(p).read()
s=s.replace('  const [text, setText] = useState(initialText);\n','')
s=s.replace('            text={text}\n            onTextChange={setText}\n','            text={initialText}\n')
s=s.replace('  useState,\n','')
open(p,'w').write(s)

p='src/app/globals.css'
s=open(p).read()
s=s.replace('''pre,
textarea {
  max-width: 100%;
}

textarea {
  background: #0f0b08;
  color: var(--foreground);
}
''','''pre {
  max-width: 100%;
}
''')
open(p,'w').write(s)
E
grep -n "textarea\|aria-invalid\|hasProblems\|useState" src/components/home-form.tsx src/components/court-home.tsx`

**Tool error:**

````text
A quote after an opening brace in this command can't be checked before it runs
````

**→ Write:** `C:\Users\sarth\AppData\Local\Temp\claude\s\799677315622\scratchpad\edit1.py`

````text
File created successfully at: C:\Users\sarth\AppData\Local\Temp\claude\s\799677315622\scratchpad\edit1.py (file state is current in your context — no need to Read it back)
````

**→ Bash:** `python C:/Users/sarth/AppData/Local/Temp/claude/s/799677315622/scratchpad/edit1.py && grep -n "textarea\|aria-invalid\|hasProblems\|useState" src/components/home-form.tsx src/components/court-home.tsx`

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: python C:/Users/sarth/AppData/Local/Temp/claude/s/799677315622/scratchpad/edit1.py
````

Running Python needs approval, so I'm switching to direct file edits for the home form.

**→ Read:** `D:\tribunal\src\components\home-form.tsx`

````text
126	      </fieldset>
127	
128	      <details
129	        className="record-card w-full max-w-[52rem]"
130	        open={sheetOpen}
131	        onToggle={(e) => setSheetOpen(e.currentTarget.open)}
132	      >
133	        <summary className="cursor-pointer p-4 text-lg font-semibold">
134	          Read or edit the charge sheet
135	        </summary>
136	        <div className="px-4 pb-4">
137	          <label htmlFor="charge-sheet" className="text-lg font-semibold">
138	            Charge sheet
139	          </label>
140	          <p id="charge-sheet-help" className="text-muted mt-1">
141	            Case TRB-JS-001 is loaded. Edit it if you like, then start.
142	          </p>
143	          <textarea
144	            id="charge-sheet"
145	            name="chargeSheet"
146	            value={text}
147	            onChange={(e) => onTextChange(e.target.value)}
148	            rows={22}
149	            spellCheck={false}
150	            disabled={submitting}
151	            aria-describedby="charge-sheet-help"
152	            aria-invalid={hasProblems}
153	            className="border-border mt-2 block w-full rounded-md border p-3 font-mono text-[0.95rem] leading-6"
154	          />
155	        </div>
156	      </details>
157
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
31	/** The choice step: pick a version, optionally edit the charge sheet, start. */
32	export function HomeForm({
33	  text,
34	  version,
35	  onVersionChange,
36	  onHearAgain,
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
37	  headingRef,
38	}: {
39	  text: string;
40	  version: Version;
41	  onVersionChange: (version: Version) => void;
42	  onHearAgain: () => void;
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
28	  },
29	];
30	
[your edit]
32	export function HomeForm({
33	  text,
34	  version,
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
49	
50	  function reject(list: string[]) {
51	    setProblems(list);
[your edit]
53	  }
54	
55	  async function submit(event: React.FormEvent) {
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
4	import { useState, type Ref } from "react";
5	import { PARTICIPANT_COLOURS, Seal, WAX_RED } from "@/components/figure";
6	import type { Version } from "@/lib/models";
[your edit]
8	import { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";
9	
10	const SERVER_UNREACHABLE =
````

**→ Bash:** `cat >> src/components/home-form.tsx <<'EOF'

/** The charge sheet as a document. Read-only: nothing here can be edited. */
function ChargeSheetDocument({ text }: { text: string }) {
  const blocks = chargeSheetBlocks(text);
  return (
    <article className="sheet-doc" aria-label="Charge sheet">
      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          return block.level === 1 ? (
            <h2 key={i} className="sheet-title">
              {block.text}
            </h2>
          ) : (
            <h3 key={i} className="sheet-heading">
              {block.text}
            </h3>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block.lines.join("\n")}
          </p>
        );
      })}
    </article>
  );
}
EOF`

**Tool error:**

````text
A quote after an opening brace in this command can't be checked before it runs
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\court-home.tsx (edit)`

````text
The file D:\tribunal\src\components\court-home.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\app\globals.css (edit)`

````text
The file D:\tribunal\src\app\globals.css has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\charge-sheet-document.tsx`

````text
File created successfully at: D:\tribunal\src\components\charge-sheet-document.tsx (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
4	import { useState, type Ref } from "react";
5	import { PARTICIPANT_COLOURS, Seal, WAX_RED } from "@/components/figure";
6	import type { Version } from "@/lib/models";
7	import { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";
8	
9	const SERVER_UNREACHABLE =
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
4	import { useState, type Ref } from "react";
[your edit]
6	import { PARTICIPANT_COLOURS, Seal, WAX_RED } from "@/components/figure";
7	import type { Version } from "@/lib/models";
8	import { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";
````

**→ Bash:** `ls assets assets/advocates && head -8 assets/advocates/*.md | head -60; grep -n "name\|speaksFor" src/lib/assets/load.ts | head -20`

````text
assets:
README.md
advocates
charge-sheets
formats
judges

assets/advocates:
daenerys-targaryen.md
grey-worm.md
jon-snow.md
tyrion-lannister.md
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


==> assets/advocates/jon-snow.md <==
---
key: jon-snow
name: Jon Snow
side: defence
speaks_for: himself
title: The reluctant protector
---
… (20 more lines in the .jsonl transcript)
````

**→ Write:** `D:\tribunal\src\components\colour.ts`

````text
File created successfully at: D:\tribunal\src\components\colour.ts (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\figure-parts.tsx`

````text
File created successfully at: D:\tribunal\src\components\figure-parts.tsx (file state is current in your context — no need to Read it back)
````

Now wiring the new parts into `figure.tsx`.

**→ Bash:** `f=src/components/figure.tsx && s=$(grep -n '^function Emblem' $f | cut -d: -f1) && e=$(grep -n '^export function Figure' $f | cut -d: -f1) && echo $s $e && { head -n $((s-1)) $f; tail -n +$e $f; } > /tmp/fig.tsx && cp /tmp/fig.tsx $f && grep -n "Emblem\|^type\|import" $f | head -20`

**Tool error:**

````text
A group in braces or double parentheses in this command can't be checked before it runs
````

**→ Bash:** `grep -n '^function Emblem\|^export function Figure\|^// ---- small' src/components/figure.tsx`

````text
182:function Emblem({ kind, stroke }: { kind: Emblem; stroke: string }) {
269:// ---- small colour helpers ----
287:export function Figure({
````

**→ Bash:** `sed -i '182,286d' src/components/figure.tsx && sed -n 170,190p src/components/figure.tsx`

**Tool error:**

````text
sed command requires approval (contains potentially dangerous operations)
````

**→ Write:** `D:\tribunal\src\components\figure.tsx`

````text
The file D:\tribunal\src\components\figure.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\figure-parts.tsx (edit)`

````text
The file D:\tribunal\src\components\figure-parts.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\figure-parts.tsx (edit)`

````text
The file D:\tribunal\src\components\figure-parts.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

Now the throne room art, as one file for the backdrop and throne.

**→ Write:** `D:\tribunal\src\components\throne-room.tsx`

````text
File created successfully at: D:\tribunal\src\components\throne-room.tsx (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\hall.tsx`

````text
The file D:\tribunal\src\components\hall.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Bash:** `grep -n "pool" src/components/throne-room.tsx`

````text
113:        <radialGradient id={`${p}-pool`} cx="0.5" cy="0.5" r="0.5">
163:      <ellipse cx="400" cy="345" rx="300" ry="46" fill={`url(#${p}-pool)`} />
164:      <ellipse cx="400" cy="420" rx="360" ry="40" fill={`url(#${p}-pool)`} opacity="0.7" />
172:      <ellipse className="flicker" cx={cx} cy="136" rx="40" ry="34" fill={`url(#${p}-pool)`} opacity="0.9" />
216:        <radialGradient id={`${p}-pool`} cx="0.5" cy="0.5" r="0.5">
````

**→ Edit:** `D:\tribunal\src\components\throne-room.tsx (edit)`

````text
The file D:\tribunal\src\components\throne-room.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\throne-room.tsx (edit)`

````text
The file D:\tribunal\src\components\throne-room.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\seat.tsx`

````text
File created successfully at: D:\tribunal\src\components\seat.tsx (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
````

**→ Write:** `D:\tribunal\src\components\opening-scene.tsx`

````text
File created successfully at: D:\tribunal\src\components\opening-scene.tsx (file state is current in your context — no need to Read it back)
````

Now the home page wiring: roster, the sign above speaking advocates, the opening scene and the title layout.

**→ Bash:** `cat > src/app/page.tsx <<'EOF'
import { CourtHome } from "@/components/court-home";
import { loadChargeSheetText } from "@/lib/assets/load";
import { loadRoster } from "@/lib/assets/roster";

export default function Home() {
  const chargeSheet = loadChargeSheetText("TRB-JS-001");
  return <CourtHome initialText={chargeSheet} roster={loadRoster()} />;
}
EOF
grep -n "ADVOCATE_KEYS" src/lib/assets/keys.ts | head -3`

**Tool error:**

````text
A quote after an opening brace in this command can't be checked before it runs
````

**→ Write:** `D:\tribunal\src\app\page.tsx`

````text
The file D:\tribunal\src\app\page.tsx has been updated successfully. (file state is current in your context — no need to Read it back)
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

**→ Bash:** `npm run typecheck 2>&1 | tail -20; npm run lint 2>&1 | tail -20`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit


> tribunal@0.1.0 lint
> eslint
````

Typecheck and lint pass. Running the tests and the production build now.

**→ Bash:** `npm test 2>&1 | tail -15; npm run build 2>&1 | tail -20`

````text
> tribunal@0.1.0 test
> vitest run


 RUN  v5.1.2 D:/tribunal


 Test Files  19 passed (19)
      Tests  219 passed (219)
   Start at  03:29:21
   Duration  12.84s (tests 57%, import 37%, transform 5%, worker 1%)

    Isolate  19 workers spawned · ~620ms startup each (spawn + environment, per file)
             at least ~1.06s faster with isolate: false — reuses workers across files instead of one per file

  Generating static pages using 7 workers (0/4) ...
  Generating static pages using 7 workers (1/4) 
  Generating static pages using 7 workers (2/4) 
  Generating static pages using 7 workers (3/4) 
✓ Generating static pages using 7 workers (4/4) in 618ms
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

**→ Bash:** `ls "/c/Program Files/Google/Chrome/Application/chrome.exe" "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" 2>&1 | head`

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: ls "/c/Program Files/Google/Chrome/Application/chrome.exe" "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" 2>&1
````

Turn 010 is built, and typecheck, lint, tests and build all pass. I did not open the app in a browser, so the visual requirements are unchecked.

## Plan
**Requirements:** FR-1.1, DS-1, DS-2, DS-3, FR-5.4, NFR-5.

**Files:**
- New: `charge-sheet-doc.ts` (parser, with tests), `charge-sheet-document.tsx`, `seat.tsx`, `throne-room.tsx`, `opening-scene.tsx`, `figure-parts.tsx`, `colour.ts`.
- Changed: `home-form.tsx`, `court-home.tsx`, `arguments.tsx`, `figure.tsx`, `hall.tsx`, `app/page.tsx`, `globals.css`.

## Report
**Implemented:**
- **FR-1.1 (read-only charge sheet):**
  - The summary now reads "Read the charge sheet", and the sheet shows as headings, paragraphs and bullets. Every source line is kept.
  - Start sends the loaded text exactly as it is, and the editing code and textarea styles are gone.
  - The problems list and the version choice are unchanged.
- **DS-1, DS-3 (opening scene):**
  - Speech 1 of 9 shows the throne room, the empty throne, three hooded judges on a bench, and the accused seen from behind. The accused kneels with head bowed, wrists in chains, in a grey tunic with short hair. One shaft of light falls on them, "Was it justified?" sits over the scene, and the scene has a text alternative.
  - Speeches 2 to 9 work as before. Each advocate's sign appears above the figure, with space reserved for every speaker so the figure doesn't change size.
- **DS-2 (seats with signs):**
  - Each advocate card has an arched alcove with the figure about 9 rem tall, under a hanging sign: "For Jon Snow", "For Tyrion Lannister", "For Daenerys Targaryen" or "For Grey Worm". The sign text comes from the roster, and I now pass the roster to the home page for that.
  - Both sides use the same seat, with the light coming from opposite sides. Headings, order and wording are unchanged.
- **Figures:**
  - The 8 officers keep their colours and faceless hoods. They now have sleeves and hands. The Shield rests both hands on a round shield, the Book holds an open book, the Sun holds a sun disc on a staff, the Spear holds an upright spear, and the Herald holds a horn.
  - The 3 judges share one pose with folded hands and an identical, equal-sized chest emblem.
  - Cloth weight is added: an overlapping panel, hem folds, a belt with a clasp and a soft hood edge. A `detail={false}` mode drops these for the small row and the 2.6 rem chips.
- **Throne room:** a wide stepped dais; an empty stone throne with a rounded back, a carved ring of seven dots and a dark red cushion; arched windows both sides; three rows of columns in perspective; two dark red and gold banners with only the diamond-in-circle seal; candle stands; and light on the floor. The choice step still dims it. All of it is SVG and CSS.
- **FR-5.4:** not touched.
- **NFR-5:** no sideways scroll is expected, because the hall clips overflow. This is unchecked.

**Files changed:** the list above, plus removed old hall CSS, the `glow` keyframes and the textarea rules.

**Checks:** typecheck pass, lint pass, tests 219 passed / 0 failed, build pass.

**Not done / deviations:**
- **Not verified in a browser.** I couldn't run the app, so these are unchecked:
  - the one-screen fit at 1280x720, 1024x768 and 375x812;
  - the 4.5:1 title contrast and the throne being clear of the text and button;
  - how the figures and the accused look.
  - By construction, the title text sits at the top, the choices at the bottom, and the throne is a separate drawing between them. Please open all three sizes.
  - If the throne touches the text at a size, adjust `.throne-art` (`bottom`, `width`) in `globals.css`.
- The title screen's crest, heading and sentence are slightly smaller, and its figure row is now about 2.6 rem tall (was about 5 rem), to leave room for the throne.
- The old `.hall-glow` and `glow` animation are removed. Motion is still opacity and transform only, and reduced-motion handling is unchanged.
- I did not add a test for the art, only for the parser.

**Questions:** none.

---

**Run finished:** success · turns: 75 · duration: 625 s

**Permission denials:**
- Bash: `cat SPEC.md | head -c 30000 && ls src/components src/lib/view src/app && wc -c src/components/* src/app/page.tsx src/app/globals.css src/lib/view/* && ls docs/decisions`
- Bash: `python - <<'E'
p='src/lib/view/charge-sheet-doc.ts'
s=open(p).read()
s=s.replace('if (last) blocks.push({ kind: "paragraph", lines: [] });','if (last && !(last.kind === "paragraph" && last.lines.length === 0)) {\n        blocks.push({ kind: "paragraph", lines: [] });\n      }')
open(p,'w').write(s)
E
cat > src/lib/view/charge-sheet-doc.test.ts <<'E'
import { describe, expect, it } from "vitest";
import { loadChargeSheetText } from "../assets/load";
import { chargeSheetBlocks, type DocBlock } from "./charge-sheet-doc";

function allText(blocks: DocBlock[]): string[] {
  return blocks.flatMap((b) =>
    b.kind === "heading" ? [b.text] : b.kind === "list" ? b.items : b.lines,
  );
}

describe("chargeSheetBlocks", () => {
  it("makes headings, bullets and paragraphs", () => {
    const blocks = chargeSheetBlocks(
      "# Title\n\n## Part\nOne line.\nTwo line.\n\n- a\n- b\n\nAfter.",
    );
    expect(blocks).toEqual([
      { kind: "heading", level: 1, text: "Title" },
      { kind: "heading", level: 2, text: "Part" },
      { kind: "paragraph", lines: ["One line.", "Two line."] },
      { kind: "list", items: ["a", "b"] },
      { kind: "paragraph", lines: ["After."] },
    ]);
  });

  it("keeps a wrapped bullet line with its item", () => {
    expect(chargeSheetBlocks("- first\n  more\n- second")).toEqual([
      { kind: "list", items: ["first more", "second"] },
    ]);
  });

  it("handles Windows line endings and repeated blank lines", () => {
    expect(chargeSheetBlocks("## A\r\n\r\n\r\ntext\r\n")).toEqual([
      { kind: "heading", level: 2, text: "A" },
      { kind: "paragraph", lines: ["text"] },
    ]);
  });

  it("returns nothing for empty text", () => {
    expect(chargeSheetBlocks("")).toEqual([]);
    expect(chargeSheetBlocks("\n \n")).toEqual([]);
  });

  it("never treats markup as anything but plain text", () => {
    const blocks = chargeSheetBlocks("<script>alert(1)</script> <b>x</b>");
    expect(blocks).toEqual([
      { kind: "paragraph", lines: ["<script>alert(1)</script> <b>x</b>"] },
    ]);
  });

  it("shows every line of TRB-JS-001", () => {
    const source = loadChargeSheetText("TRB-JS-001");
    const shown = allText(chargeSheetBlocks(source)).join("\n");
    for (const line of source.split("\n")) {
      const text = line.trim().replace(/^(#{1,6}|[-*+])[ \t]+/, "");
      if (text) expect(shown).toContain(text);
    }
  });
});
E`
- Bash: `python - <<'E'
import re
p='src/components/home-form.tsx'
s=open(p).read()
a=s.index('        <summary')
b=s.index('      </details>')
new='''        <summary className="cursor-pointer p-4 text-lg font-semibold">
          Read the charge sheet
        </summary>
        <div className="px-4 pb-4">
          <ChargeSheetDocument text={text} />
        </div>
'''
s=s[:a]+new+s[b:]
s=s.replace('  onTextChange,\n','').replace('  onTextChange: (text: string) => void;\n','')
s=s.replace('/** The choice step: pick a version, optionally edit the charge sheet, start. */','/** The choice step: pick a version, optionally read the charge sheet, start. */')
s=s.replace('setSheetOpen(true); // show the user\'s text next to the problems','setSheetOpen(true); // show the sheet next to the problems')
s=s.replace('import { VERSION_1_LINE','import { chargeSheetBlocks } from "@/lib/view/charge-sheet-doc";\nimport { VERSION_1_LINE')
s=s.replace('  const hasProblems = problems.length > 0;\n','  const hasProblems = problems.length > 0;\n  const blocks = null;\n') if False else s
s+='''
/** The charge sheet as a document. Read-only: nothing here can be edited. */
function ChargeSheetDocument({ text }: { text: string }) {
  const blocks = chargeSheetBlocks(text);
  return (
    <article className="sheet-doc" aria-label="Charge sheet">
      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          return block.level === 1 ? (
            <h2 key={i} className="sheet-title">
              {block.text}
            </h2>
          ) : (
            <h3 key={i} className="sheet-heading">
              {block.text}
            </h3>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block.lines.join("\\n")}
          </p>
        );
      })}
    </article>
  );
}
'''
open(p,'w').write(s)

p='src/components/court-home.tsx'
s=open(p).read()
s=s.replace('  const [text, setText] = useState(initialText);\n','')
s=s.replace('            text={text}\n            onTextChange={setText}\n','            text={initialText}\n')
s=s.replace('  useState,\n','')
open(p,'w').write(s)

p='src/app/globals.css'
s=open(p).read()
s=s.replace('''pre,
textarea {
  max-width: 100%;
}

textarea {
  background: #0f0b08;
  color: var(--foreground);
}
''','''pre {
  max-width: 100%;
}
''')
open(p,'w').write(s)
E
grep -n "textarea\|aria-invalid\|hasProblems\|useState" src/components/home-form.tsx src/components/court-home.tsx`
- Bash: `python C:/Users/sarth/AppData/Local/Temp/claude/s/799677315622/scratchpad/edit1.py && grep -n "textarea\|aria-invalid\|hasProblems\|useState" src/components/home-form.tsx src/components/court-home.tsx`
- Bash: `cat >> src/components/home-form.tsx <<'EOF'

/** The charge sheet as a document. Read-only: nothing here can be edited. */
function ChargeSheetDocument({ text }: { text: string }) {
  const blocks = chargeSheetBlocks(text);
  return (
    <article className="sheet-doc" aria-label="Charge sheet">
      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          return block.level === 1 ? (
            <h2 key={i} className="sheet-title">
              {block.text}
            </h2>
          ) : (
            <h3 key={i} className="sheet-heading">
              {block.text}
            </h3>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block.lines.join("\n")}
          </p>
        );
      })}
    </article>
  );
}
EOF`
- Bash: `f=src/components/figure.tsx && s=$(grep -n '^function Emblem' $f | cut -d: -f1) && e=$(grep -n '^export function Figure' $f | cut -d: -f1) && echo $s $e && { head -n $((s-1)) $f; tail -n +$e $f; } > /tmp/fig.tsx && cp /tmp/fig.tsx $f && grep -n "Emblem\|^type\|import" $f | head -20`
- Bash: `sed -i '182,286d' src/components/figure.tsx && sed -n 170,190p src/components/figure.tsx`
- Bash: `cat > src/app/page.tsx <<'EOF'
import { CourtHome } from "@/components/court-home";
import { loadChargeSheetText } from "@/lib/assets/load";
import { loadRoster } from "@/lib/assets/roster";

export default function Home() {
  const chargeSheet = loadChargeSheetText("TRB-JS-001");
  return <CourtHome initialText={chargeSheet} roster={loadRoster()} />;
}
EOF
grep -n "ADVOCATE_KEYS" src/lib/assets/keys.ts | head -3`
- Bash: `ls "/c/Program Files/Google/Chrome/Application/chrome.exe" "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" 2>&1 | head`


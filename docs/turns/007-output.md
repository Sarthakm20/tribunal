# Builder transcript

- Model: `claude-sonnet-5-5`
- Claude Code: `2.1.353`
- Permission mode: `acceptEdits`
- Session: `49df3376-1948-4d8b-9730-b9ff84f07ea0`

I'll start by reading the context files.

**→ Bash:** `cat docs/decisions/0011-seven-models.md && cat src/lib/models.ts && ls -R src | grep -v node_modules && grep -n "FR-2.7\|FR-2.8\|FR-2.9\|DS-1\|DS-2\|DS-3" SPEC.md`

````text
# 0011 — The 7 models of version 2, and how the user picks a version

- Date: 2026-12-24
- Status: accepted

## Decision
Version 2 gives each participant its own LLM, each from a different company:

| Participant | Model (OpenRouter id) |
|---|---|
| Jon Snow | `anthropic/claude-haiku-5.5` |
| Tyrion Lannister | `openai/gpt-6-luna` |
| Daenerys Targaryen | `google/gemini-3.1-flash-lite` |
| Grey Worm | `mistralai/mistral-5-flash` |
| Judge A | `deepseek/deepseek-v4.1-flash` |
| Judge B | `nvidia/nemotron-3-super-120b-a12b` |
| Judge C | `cohere/command-a-plus` |

- The list is **in code** (`src/lib/models.ts`), not in environment variables: it is not a secret, and a reviewer can read it and see its history. A test checks that the 7 ids are different.
- The home page offers the two versions as a plain choice, with version 1 selected. This is the only choice; the user never picks models.
- "Run again" keeps the version of the run it repeats.

## Why these
Different companies make the 7 LLMs clearly different, not variants of one. All are low-cost, because one $5 key pays for everything (0010).

Each was tried once with the real prompt of its role on 2026-12-24 and returned a valid answer in the required format. The 7 calls together cost about $0.013. One try each is a small sample.

Tried and not chosen:
- `z-ai/glm-5.3-flash` and `minimax/minimax-m3.1-flash` as Judge C: used the whole 8,000-token answer limit on reasoning and were cut off.
- `meta/muse-ember-1.1` (Judges B and C) and `qwen/qwen3.8-flash` (Judge B): valid, but close to the same limit.
- `meta-llama/llama-4-maverick` as Judge C: valid, but a much shorter answer (404 tokens).

## Consequences
- In version 2, differences between judges can come from the model as well as the profile. That is the point of having both versions, and the app does not explain or score the difference.
- If one company is down, that participant fails and the run is shown as failed. There is no replacement model (0008).
import type { AdvocateKey, JudgeKey } from "./assets/load";

export const VERSIONS = ["one-model", "seven-models"] as const;
export type Version = (typeof VERSIONS)[number];

… (150 more lines in the .jsonl transcript)
````

**→ Bash:** `cat src/lib/models.test.ts src/lib/runs/service.ts src/lib/runs/api.ts src/lib/runs/deps.ts src/app/api/runs/route.ts src/components/home-form.tsx; grep -rn "modelFor\|createRun\|version" src --include=*.ts --include=*.tsx -il`

````text
import { describe, expect, it } from "vitest";
import { ADVOCATE_KEYS, JUDGE_KEYS } from "./assets/load";
import { VERSIONS, modelFor } from "./models";

const ALL_KEYS = [...ADVOCATE_KEYS, ...JUDGE_KEYS];

describe("modelFor", () => {
  it("lists both versions", () => {
    expect([...VERSIONS]).toEqual(["one-model", "seven-models"]);
  });

  it("returns the same trimmed model for all 7 keys in version 1", () => {
    expect(ALL_KEYS).toHaveLength(7);
    for (const key of ALL_KEYS) {
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: "  vendor/model-x \n" })).toBe(
        "vendor/model-x",
      );
    }
  });

  it("returns null when the model is missing or blank", () => {
    for (const key of ALL_KEYS) {
      expect(modelFor("one-model", key, {})).toBeNull();
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: "" })).toBeNull();
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: "   " })).toBeNull();
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: undefined })).toBeNull();
    }
  });

  it("throws for version 2, even when a model is set", () => {
    expect(() => modelFor("seven-models", "judge-a", { TRIBUNAL_MODEL: "m" })).toThrow(
      "Version 2 is not available yet",
    );
  });
});
import {
  claimAgent,
  findAgentSummaries,
  findAgents,
  findJudgeOutputs,
… (656 more lines in the .jsonl transcript)
````

**→ Bash:** `cat src/app/page.tsx src/lib/view/text.ts src/lib/view/run-state.ts src/components/run-page.tsx src/components/agent-status.tsx; grep -n -i "version\|model" src/app/runs/page.tsx src/lib/view/test-data.ts src/components/*.tsx src/lib/runs/page-data.ts | grep -v "^src/components/run-page\|agent-status"`

````text
import Link from "next/link";
import { HomeForm } from "@/components/home-form";
import { loadChargeSheetText } from "@/lib/assets/load";
import { VERSION_1_LINE } from "@/lib/view/text";

export default function Home() {
  const chargeSheet = loadChargeSheetText("TRB-JS-001");
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">The Tribunal</h1>
      <p className="mt-6 text-lg leading-8">
        A decision is put before a panel of agents. Four advocates argue it,
        then three judges each rule alone. Their verdicts are shown side by
        side and never combined — the final judgment is yours.
      </p>
      <p className="text-muted mt-4">{VERSION_1_LINE}</p>
      <HomeForm initialText={chargeSheet} />
      <p className="mt-8">
        <Link href="/runs">Past runs</Link>
      </p>
    </>
  );
}
/** Fixed wording from SPEC 5.4 and 7.4. */

/** FR-5.3, word for word. */
export const RULINGS_NOTE =
  "These are three separate rulings. They are not combined. The final judgment is yours.";

export const CONNECTION_LOST = "Connection lost. Trying again.";

export const NO_RUN = "No run with this id";

export const NO_RUNS_YET = "No runs yet.";

export const VERSION_1_LINE = "Version 1: one LLM plays all 7 participants";
import { ADVOCATE_KEYS } from "../assets/keys";
import { parseChargeSheet } from "../charge-sheet/parse";
import type { AgentView, RunView } from "../runs/service";
import { shortName, type Roster } from "./roster";
… (399 more lines in the .jsonl transcript)
````

**→ Bash:** `cat src/components/rulings.tsx src/components/arguments.tsx; grep -n "versionLine\|runModel\|VERSION_1_LINE" -r src; sed -n 1,80p src/lib/runs/test-helpers.ts; grep -n "createRun\|TRIBUNAL_MODEL" -r src | grep test`

````text
import { PlainState } from "@/components/agent-status";
import type { AgentView } from "@/lib/runs/service";
import type { JudgeOutput } from "@/lib/schemas/judge";
import { describeAgent, judgesInOrder } from "@/lib/view/agent-state";
import type { Roster } from "@/lib/view/roster";
import { RULINGS_NOTE } from "@/lib/view/text";
import type { JudgeKey } from "@/lib/assets/keys";

/** FR-5.1 to FR-5.4: three columns, always A, B, C, every verdict styled the same. */
export function Rulings({
  agents,
  roster,
  now,
  onShowRaw,
}: {
  agents: readonly AgentView[];
  roster: Roster;
  now: number | null;
  onShowRaw: (key: string) => void;
}) {
  return (
    <section aria-labelledby="rulings-heading" className="mt-10">
      <h2 id="rulings-heading" className="text-2xl font-semibold">
        The three rulings
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {judgesInOrder(agents).map((agent) => {
          const profile = roster.judges[agent.key as JudgeKey];
          const state = describeAgent(agent, now);
          return (
            <article
              key={agent.key}
              className="border-border bg-surface min-w-0 rounded-md border p-4"
            >
              <h3 className="text-lg font-semibold">{profile.name}</h3>
              <p className="text-muted text-sm">Based on {profile.basedOn}</p>
              <div className="mt-4">
                {state.kind === "judge_ok" ? (
                  <Ruling output={state.output} />
                ) : state.kind === "advocate_ok" ? null : (
… (299 more lines in the .jsonl transcript)
````

**→ Bash:** `sed -n 80,200p src/lib/runs/test-helpers.ts; sed -n 1,110p src/lib/runs/service.test.ts; grep -n "busy\|retry\|format" src/lib/runs/service.test.ts | head -30; grep -n "createRun\|chargeSheet" src/lib/runs/api.test.ts | head -30; sed -n 155,180p src/lib/view/run-state.test.ts; cat src/lib/view/agent-state.ts | head -80; grep -n "version\|createRun" src/db/queries.ts`

````text
  index: number,
) => LlmResult | Promise<LlmResult>;

export function ok(text: string, model: string | null = MODEL): LlmResult {
  return { kind: "ok", text, model };
}

/** A fake client. It records every call; it never touches the network. */
export function fakeClient(respond: Responder): LlmClient & { calls: Call[] } {
  const calls: Call[] = [];
  return {
    calls,
    async complete({ model, messages }) {
      const call: Call = { who: whoIs(messages), model, messages };
      calls.push(call);
      return respond(call, calls.length - 1);
    },
  };
}

/** Answers every agent with a valid output. Judge A says JUSTIFIED, B and C NOT JUSTIFIED. */
export function happyResponder(): Responder {
  return ({ who }) => {
    if ((ADVOCATE_KEYS as readonly string[]).includes(who)) {
      return ok(advocateJson(who));
    }
    return ok(judgeJson(who === "judge-a" ? "JUSTIFIED" : "NOT JUSTIFIED", who));
  };
}

export function makeDeps(
  db: Db,
  client: LlmClient,
  overrides: Partial<RunDeps> = {},
): RunDeps & { slept: number[]; clock: { t: number } } {
  const clock = { t: Date.UTC(2026, 11, 24, 12, 0, 0) };
  const slept: number[] = [];
  return {
    db,
    client,
… (245 more lines in the .jsonl transcript)
````

**→ Bash:** `python - <<'EOF'
import re
def sub(path, old, new, count=1):
    s=open(path,encoding='utf-8').read()
    assert old in s, (path, old)
    s=s.replace(old,new,count)
    open(path,'w',encoding='utf-8').write(s)

# models
sub('src/lib/models.ts','''/**
 * The one place''','''/** Decision 0011: version 2 gives each participant its own LLM. */
export const SEVEN_MODELS: Readonly<Record<AgentKey, string>> = {
  "jon-snow": "anthropic/claude-haiku-5.5",
  "tyrion-lannister": "openai/gpt-6-luna",
  "daenerys-targaryen": "google/gemini-3.1-flash-lite",
  "grey-worm": "mistralai/mistral-5-flash",
  "judge-a": "deepseek/deepseek-v4.1-flash",
  "judge-b": "nvidia/nemotron-3-super-120b-a12b",
  "judge-c": "cohere/command-a-plus",
};

/**
 * The one place''')
sub('src/lib/models.ts','''  // Unused in version 1: every agent gets the same model.
  _agentKey: AgentKey,''','''  agentKey: AgentKey,''')
sub('src/lib/models.ts','''    throw new Error("Version 2 is not available yet");''','''    // Version 2 does not read the environment.
    return SEVEN_MODELS[agentKey];''')

# service
sub('src/lib/runs/service.ts','''import { modelFor, type AgentKey } from "../models";''','''import { modelFor, type AgentKey, type Version } from "../models";''')
sub('src/lib/runs/service.ts','''  text: string,
): Promise<{ ok: true''','''  text: string,
  version: Version,
): Promise<{ ok: true''')
sub('src/lib/runs/service.ts','''    version: "one-model",
    agents''','''    version,
    agents''')
sub('src/lib/runs/service.ts','modelFor("one-model", key, deps.env)','modelFor(version, key, deps.env)')

# api
sub('src/lib/runs/api.ts','''import { UserFacingError } from "../errors";''','''import { UserFacingError } from "../errors";
import { VERSIONS } from "../models";''')
sub('src/lib/runs/api.ts','''const createBody = z.object({ chargeSheet: z.string() });''','''const createBody = z.object({ chargeSheet: z.string() });

const BAD_VERSION =
  'The request must name a version: "one-model" or "seven-models"';''')
sub('src/lib/runs/api.ts','''    const result = await createRun(getDeps(), body.data.chargeSheet);''','''    // FR-2.9: the server never picks a version silently.
    const version = (VERSIONS as readonly unknown[]).find(
      (v) => v === (json as { version?: unknown }).version,
    ) as (typeof VERSIONS)[number] | undefined;
    if (!version) return { status: 400, body: { errors: [BAD_VERSION] } };
    const result = await createRun(getDeps(), body.data.chargeSheet, version);''')
sub('src/lib/runs/api.ts','''{"chargeSheet": "..."}\'''','''{"chargeSheet": "...", "version": "..."}\'''')

# text
sub('src/lib/view/text.ts','''export const VERSION_1_LINE = "Version 1: one LLM plays all 7 participants";''','''export const VERSION_1_LINE = "Version 1: one LLM plays all 7 participants";

export const VERSION_2_LINE = "Version 2: 7 LLMs, one for each participant";''')

# run-state
sub('src/lib/view/run-state.ts','import { VERSION_1_LINE } from "./text";','import { VERSION_1_LINE, VERSION_2_LINE } from "./text";')
sub('src/lib/view/run-state.ts','''  const base =
    version === "one-model"
      ? VERSION_1_LINE
      : "Version 2: each participant is a different LLM";
  if (version === "seven-models") return base;
  return '${base}. Model: ${model ?? "not set"}';
}''','''  if (version === "seven-models") return VERSION_2_LINE;
  return '${VERSION_1_LINE}. Model: ${model ?? "not set"}';
}

/** Version 2 names the requested model with each participant; version 1 does not. */
export function agentModelLine(
  version: Version,
  agent: Pick<AgentView, "modelRequested">,
): string | null {
  if (version !== "seven-models") return null;
  return 'Model: ${agent.modelRequested ?? "not set"}';
}''')

# page
sub('src/app/page.tsx','import { VERSION_1_LINE } from "@/lib/view/text";\n','')
sub('src/app/page.tsx','      <p className="text-muted mt-4">{VERSION_1_LINE}</p>\n','')

# run page
sub('src/components/run-page.tsx','JSON.stringify({ chargeSheet: run.chargeSheet })','JSON.stringify({ chargeSheet: run.chargeSheet, version: run.version })')
sub('src/components/run-page.tsx','''        agents={run.agents}
        roster={roster}
        now={now}
        onShowRaw={showRaw}
      />
      <Arguments
        agents={run.agents}''','''        agents={run.agents}
        version={run.version}
        roster={roster}
        now={now}
        onShowRaw={showRaw}
      />
      <Arguments
        agents={run.agents}
        version={run.version}''')

# rulings
p='src/components/rulings.tsx'
sub(p,'import { RULINGS_NOTE }','import { agentModelLine } from "@/lib/view/run-state";\nimport { RULINGS_NOTE }')
sub(p,'import type { AgentView } from "@/lib/runs/service";','import type { AgentView, RunView } from "@/lib/runs/service";')
sub(p,'''  agents,
  roster,''','''  agents,
  version,
  roster,''')
sub(p,'''  agents: readonly AgentView[];
  roster''','''  agents: readonly AgentView[];
  version: RunView["version"];
  roster''')
sub(p,'''          const state = describeAgent(agent, now);
''','''          const state = describeAgent(agent, now);
          const modelLine = agentModelLine(version, agent);
''')
sub(p,'''based_on''','''based_on''') if False else None
sub(p,'''Based on {profile.basedOn}</p>
''','''Based on {profile.basedOn}</p>
              {modelLine ? (
                <p className="text-muted text-sm wrap-anywhere">{modelLine}</p>
              ) : null}
''')

# arguments
p='src/components/arguments.tsx'
sub(p,'import type { AgentView } from "@/lib/runs/service";','import type { AgentView, RunView } from "@/lib/runs/service";')
sub(p,'import type { Roster } from "@/lib/view/roster";','import type { Roster } from "@/lib/view/roster";\nimport { agentModelLine } from "@/lib/view/run-state";')
sub(p,'''export function Arguments({
  agents,
  roster,''','''export function Arguments({
  agents,
  version,
  roster,''')
sub(p,'''  agents: readonly AgentView[];
  roster: Roster;
  now: number | null;
  onShowRaw: (key: string) => void;
}) {
  return (
    <section''','''  agents: readonly AgentView[];
  version: RunView["version"];
  roster: Roster;
  now: number | null;
  onShowRaw: (key: string) => void;
}) {
  return (
    <section''')
sub(p,'''                    agent={agent}
                    roster''','''                    agent={agent}
                    version={version}
                    roster''')
sub(p,'''  agent,
  roster,
  now,
  onShowRaw,
}: {
  advocateKey: AdvocateKey;
  agent: AgentView;''','''  agent,
  version,
  roster,
  now,
  onShowRaw,
}: {
  advocateKey: AdvocateKey;
  agent: AgentView;
  version: RunView["version"];''')
sub(p,'''  const state = describeAgent(agent, now);
  return (
    <article className="border-border min-w-0''','''  const state = describeAgent(agent, now);
  const modelLine = agentModelLine(version, agent);
  return (
    <article className="border-border min-w-0''')
sub(p,'''Speaks for {profile.speaksFor}.
      </p>
''','''Speaks for {profile.speaksFor}.
      </p>
      {modelLine ? (
        <p className="text-muted text-sm wrap-anywhere">{modelLine}</p>
      ) : null}
''')

# home form
p='src/components/home-form.tsx'
sub(p,'import { useState } from "react";','import { useState } from "react";\nimport type { Version } from "@/lib/models";\nimport { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";')
sub(p,'''  const [submitting''','''  const [version, setVersion] = useState<Version>("one-model");
  const [submitting''')
sub(p,'JSON.stringify({ chargeSheet: text })','JSON.stringify({ chargeSheet: text, version })')
sub(p,'''      <button
        type="submit"''','''      <fieldset className="mt-4" disabled={submitting}>
        <legend className="text-lg font-semibold">Version</legend>
        {(
          [
            ["one-model", VERSION_1_LINE],
            ["seven-models", VERSION_2_LINE],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="mt-2 flex items-center gap-2">
            <input
              type="radio"
              name="version"
              value={value}
              checked={version === value}
              onChange={() => setVersion(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>

      <button
        type="submit"''')
EOF
grep -n "import" src/lib/models.ts | head -3; sed -n 55,80p src/lib/runs/api.test.ts`

**Tool error:**

````text
A quote after an opening brace in this command can't be checked before it runs
````

**→ Write:** `C:\Users\sarth\AppData\Local\Temp\claude\s\589212333532\scratchpad\edit.py`

````text
File created successfully at: C:\Users\sarth\AppData\Local\Temp\claude\s\589212333532\scratchpad\edit.py (file state is current in your context — no need to Read it back)
````

**→ Bash:** `python "C:/Users/sarth/AppData/Local/Temp/claude/s/589212333532/scratchpad/edit.py" && sed -n 20,100p src/lib/runs/api.test.ts`

**Tool error:**

````text
This Bash command contains multiple operations. The following part requires approval: python "C:/Users/sarth/AppData/Local/Temp/claude/s/589212333532/scratchpad/edit.py"
````

**→ Bash:** `python C:/Users/sarth/AppData/Local/Temp/claude/s/589212333532/scratchpad/edit.py`

**Tool error:**

````text
This command requires approval
````

The script needs approval to run, so I'll make the same edits with the Edit tool.

**→ Edit:** `D:\tribunal\src\lib\models.ts (edit)`

````text
The file D:\tribunal\src\lib\models.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import type { AdvocateKey, JudgeKey } from "./assets/load";
2	
3	export const VERSIONS = ["one-model", "seven-models"] as const;
...
5	
6	export type AgentKey = AdvocateKey | JudgeKey;
7	
[your edit]
19	/**
20	 * The one place that maps (version, agent) to a model (FR-2.8).
21	 * Returns null when no model is configured. There is no fallback model.
````

**→ Edit:** `D:\tribunal\src\lib\models.ts (edit)`

````text
The file D:\tribunal\src\lib\models.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import type { AdvocateKey, JudgeKey } from "./assets/load";
2	
3	export const VERSIONS = ["one-model", "seven-models"] as const;
...
22	 */
23	export function modelFor(
24	  version: Version,
[your edit]
26	  env: { TRIBUNAL_MODEL?: string | undefined },
27	): string | null {
28	  if (version === "seven-models") {
````

**→ Edit:** `D:\tribunal\src\lib\models.ts (edit)`

````text
The file D:\tribunal\src\lib\models.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import type { AdvocateKey, JudgeKey } from "./assets/load";
2	
3	export const VERSIONS = ["one-model", "seven-models"] as const;
...
26	  env: { TRIBUNAL_MODEL?: string | undefined },
27	): string | null {
28	  if (version === "seven-models") {
[your edit]
31	  }
32	  const model = env.TRIBUNAL_MODEL?.trim();
33	  return model ? model : null;
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import {
2	  claimAgent,
3	  findAgentSummaries,
...
22	} from "../assets/load";
23	import { parseChargeSheet } from "../charge-sheet/parse";
24	import type { LlmClient } from "../llm/types";
[your edit]
26	import { buildAdvocateMessages } from "../prompts/advocate";
27	import { ADVOCATE_LABELS, buildJudgeMessages } from "../prompts/judge";
28	import type { ChatMessage } from "../prompts/types";
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import {
2	  claimAgent,
3	  findAgentSummaries,
...
162	export async function createRun(
163	  deps: RunDeps,
164	  text: string,
[your edit]
166	): Promise<{ ok: true; id: string } | { ok: false; errors: string[] }> {
167	  const parsed = parseChargeSheet(text);
168	  if (!parsed.ok) return { ok: false, errors: parsed.errors };
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import {
2	  claimAgent,
3	  findAgentSummaries,
...
170	  const id = await insertRun(deps.db, {
171	    caseId: parsed.sheet.caseId,
172	    chargeSheet: text, // FR-1.4: exactly as submitted
[your edit]
174	    agents: AGENT_KEYS.map((key) => ({
175	      agentKey: key,
176	      role: isAdvocate(key) ? "advocate" : "judge",
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import {
2	  claimAgent,
3	  findAgentSummaries,
...
174	    agents: AGENT_KEYS.map((key) => ({
175	      agentKey: key,
176	      role: isAdvocate(key) ? "advocate" : "judge",
177	      modelRequested: modelFor(version, key, deps.env),
178	    })),
179	  });
180	  return { ok: true, id };
````

**→ Edit:** `D:\tribunal\src\lib\runs\api.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\api.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { z } from "zod";
2	import { UserFacingError } from "../errors";
[your edit]
4	import { createRun, getRun, runAgent, type RunDeps } from "./service";
5	
6	/** What a route sends back. Routes add the no-cache header. */
````

**→ Edit:** `D:\tribunal\src\lib\runs\api.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\api.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { z } from "zod";
2	import { UserFacingError } from "../errors";
3	import { VERSIONS } from "../models";
...
10	
11	const createBody = z.object({ chargeSheet: z.string() });
12	
[your edit]
16	const GENERIC_ERROR = "Something went wrong on the server. Please try again.";
17	
18	/** Plain message, no stack trace, no internals. */
````

**→ Edit:** `D:\tribunal\src\lib\runs\api.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\api.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { z } from "zod";
2	import { UserFacingError } from "../errors";
3	import { VERSIONS } from "../models";
...
66	        },
67	      };
68	    }
[your edit]
75	    if (!result.ok) return { status: 400, body: { errors: result.errors } };
76	    return { status: 201, body: { id: result.id } };
77	  });
````

**→ Edit:** `D:\tribunal\src\lib\runs\api.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\api.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { z } from "zod";
2	import { UserFacingError } from "../errors";
3	import { VERSIONS } from "../models";
...
62	      return {
63	        status: 400,
64	        body: {
65	          errors: ['The request must be JSON like {"chargeSheet": "...", "version": "..."}'],
66	        },
67	      };
68	    }
````

**→ Edit:** `D:\tribunal\src\lib\view\text.ts (edit)`

````text
The file D:\tribunal\src\lib\view\text.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	/** Fixed wording from SPEC 5.4 and 7.4. */
2	
3	/** FR-5.3, word for word. */
...
11	export const NO_RUNS_YET = "No runs yet.";
12	
13	export const VERSION_1_LINE = "Version 1: one LLM plays all 7 participants";
````

**→ Edit:** `D:\tribunal\src\lib\view\run-state.ts (edit)`

````text
The file D:\tribunal\src\lib\view\run-state.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { ADVOCATE_KEYS } from "../assets/keys";
2	import { parseChargeSheet } from "../charge-sheet/parse";
3	import type { AgentView, RunView } from "../runs/service";
4	import { shortName, type Roster } from "./roster";
[your edit]
6	
7	type Version = RunView["version"];
8
````

**→ Edit:** `D:\tribunal\src\lib\view\run-state.ts (edit)`

````text
The file D:\tribunal\src\lib\view\run-state.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { ADVOCATE_KEYS } from "../assets/keys";
2	import { parseChargeSheet } from "../charge-sheet/parse";
3	import type { AgentView, RunView } from "../runs/service";
...
73	}
74	
75	export function versionLine(version: Version, model: string | null): string {
[your edit]
78	}
79	
[your edit]
89	/** The model of the run in version 1: the same for all 7 agents. */
90	export function runModel(agents: readonly AgentView[]): string | null {
91	  return agents.find((a) => a.modelRequested)?.modelRequested ?? null;
````

**→ Edit:** `D:\tribunal\src\app\page.tsx (edit)`

````text
The file D:\tribunal\src\app\page.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import Link from "next/link";
2	import { HomeForm } from "@/components/home-form";
3	import { loadChargeSheetText } from "@/lib/assets/load";
4	
5	export default function Home() {
6	  const chargeSheet = loadChargeSheetText("TRB-JS-001");
````

**→ Edit:** `D:\tribunal\src\app\page.tsx (edit)`

````text
The file D:\tribunal\src\app\page.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import Link from "next/link";
2	import { HomeForm } from "@/components/home-form";
3	import { loadChargeSheetText } from "@/lib/assets/load";
...
12	        then three judges each rule alone. Their verdicts are shown side by
13	        side and never combined — the final judgment is yours.
14	      </p>
15	      <HomeForm initialText={chargeSheet} />
16	      <p className="mt-8">
17	        <Link href="/runs">Past runs</Link>
````

**→ Edit:** `D:\tribunal\src\components\run-page.tsx (edit)`

````text
The file D:\tribunal\src\components\run-page.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
91	      const res = await fetch("/api/runs", {
92	        method: "POST",
93	        headers: { "Content-Type": "application/json" },
94	        body: JSON.stringify({
[your edit]
97	        }),
98	      });
99	      const body = (await res.json().catch(() => null)) as {
100	        id?: string;
````

**→ Edit:** `D:\tribunal\src\components\run-page.tsx (edit)`

````text
The file D:\tribunal\src\components\run-page.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
177	
178	      <Rulings
179	        agents={run.agents}
[your edit]
181	        roster={roster}
182	        now={now}
183	        onShowRaw={showRaw}
184	      />
185	      <Arguments
186	        agents={run.agents}
[your edit]
188	        roster={roster}
189	        now={now}
190	        onShowRaw={showRaw}
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
[your edit]
4	import type { JudgeOutput } from "@/lib/schemas/judge";
5	import { describeAgent, judgesInOrder } from "@/lib/view/agent-state";
6	import type { Roster } from "@/lib/view/roster";
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import type { AgentView, RunView } from "@/lib/runs/service";
3	import { agentModelLine } from "@/lib/view/run-state";
...
10	/** FR-5.1 to FR-5.4: three columns, always A, B, C, every verdict styled the same. */
11	export function Rulings({
12	  agents,
[your edit]
14	  roster,
15	  now,
16	  onShowRaw,
17	}: {
18	  agents: readonly AgentView[];
[your edit]
20	  roster: Roster;
21	  now: number | null;
22	  onShowRaw: (key: string) => void;
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import type { AgentView, RunView } from "@/lib/runs/service";
3	import { agentModelLine } from "@/lib/view/run-state";
...
30	        {judgesInOrder(agents).map((agent) => {
31	          const profile = roster.judges[agent.key as JudgeKey];
32	          const state = describeAgent(agent, now);
[your edit]
34	          return (
35	            <article
36	              key={agent.key}
````

**→ Edit:** `D:\tribunal\src\components\rulings.tsx (edit)`

````text
The file D:\tribunal\src\components\rulings.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import type { AgentView, RunView } from "@/lib/runs/service";
3	import { agentModelLine } from "@/lib/view/run-state";
...
38	            >
39	              <h3 className="text-lg font-semibold">{profile.name}</h3>
40	              <p className="text-muted text-sm">Based on {profile.basedOn}</p>
[your edit]
44	              <div className="mt-4">
45	                {state.kind === "judge_ok" ? (
46	                  <Ruling output={state.output} />
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
[your edit]
4	import type { AdvocateOutput } from "@/lib/schemas/advocate";
5	import { describeAgent } from "@/lib/view/agent-state";
6	import type { Roster } from "@/lib/view/roster";
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
3	import type { AgentView, RunView } from "@/lib/runs/service";
4	import type { AdvocateOutput } from "@/lib/schemas/advocate";
5	import { describeAgent } from "@/lib/view/agent-state";
6	import type { Roster } from "@/lib/view/roster";
[your edit]
8	
9	const SIDES = [
10	  { side: "defence", heading: "Defence" },
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
3	import type { AgentView, RunView } from "@/lib/runs/service";
...
13	
14	export function Arguments({
15	  agents,
[your edit]
17	  roster,
18	  now,
19	  onShowRaw,
20	}: {
21	  agents: readonly AgentView[];
[your edit]
23	  roster: Roster;
24	  now: number | null;
25	  onShowRaw: (key: string) => void;
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
3	import type { AgentView, RunView } from "@/lib/runs/service";
...
42	                    key={key}
43	                    advocateKey={key}
44	                    agent={agent}
[your edit]
46	                    roster={roster}
47	                    now={now}
48	                    onShowRaw={onShowRaw}
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
3	import type { AgentView, RunView } from "@/lib/runs/service";
...
60	function Advocate({
61	  advocateKey,
62	  agent,
[your edit]
64	  roster,
65	  now,
66	  onShowRaw,
67	}: {
68	  advocateKey: AdvocateKey;
69	  agent: AgentView;
[your edit]
71	  roster: Roster;
72	  now: number | null;
73	  onShowRaw: (key: string) => void;
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
3	import type { AgentView, RunView } from "@/lib/runs/service";
...
74	}) {
75	  const profile = roster.advocates[advocateKey];
76	  const state = describeAgent(agent, now);
[your edit]
78	  return (
79	    <article className="border-border min-w-0 rounded-md border p-4">
80	      <h4 className="text-lg font-semibold">{profile.name}</h4>
````

**→ Edit:** `D:\tribunal\src\components\arguments.tsx (edit)`

````text
The file D:\tribunal\src\components\arguments.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { PlainState } from "@/components/agent-status";
2	import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
3	import type { AgentView, RunView } from "@/lib/runs/service";
...
81	      <p className="text-muted text-sm">
82	        {profile.title}. Speaks for {profile.speaksFor}.
83	      </p>
[your edit]
87	      <div className="mt-3">
88	        {state.kind === "advocate_ok" ? (
89	          <Argument output={state.output} />
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
4	import { useState } from "react";
[your edit]
7	
8	const SERVER_UNREACHABLE =
9	  "The server could not be reached. Check your connection and try again.";
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
11	export function HomeForm({ initialText }: { initialText: string }) {
12	  const router = useRouter();
13	  const [text, setText] = useState(initialText);
[your edit]
15	  const [submitting, setSubmitting] = useState(false);
16	  const [problems, setProblems] = useState<string[]>([]);
17
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
24	      const res = await fetch("/api/runs", {
25	        method: "POST",
26	        headers: { "Content-Type": "application/json" },
27	        body: JSON.stringify({ chargeSheet: text, version }),
28	      });
29	      const body = (await res.json().catch(() => null)) as {
30	        id?: string;
````

**→ Edit:** `D:\tribunal\src\components\home-form.tsx (edit)`

````text
The file D:\tribunal\src\components\home-form.tsx has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	"use client";
2	
3	import { useRouter } from "next/navigation";
...
88	        ) : null}
89	      </div>
90	
[your edit]
112	      <button
113	        type="submit"
114	        className="primary-button mt-4"
````

Source edits are done. Next are the tests, starting with a look at the existing API test and the service tests that I'll extend.

**→ Bash:** `sed -n 1,80p src/lib/runs/api.test.ts; sed -n 325,400p src/lib/runs/service.test.ts; sed -n 60,110p src/lib/view/test-data.ts`

````text
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { runs } from "../../db/schema";
import type { Db } from "../../db/queries";
import { UserFacingError } from "../errors";
import {
  errorResponse,
  handleCreateRun,
  handleGetRun,
  handleRunAgent,
  MAX_BODY_CHARACTERS,
} from "./api";
import {
  CHARGE_SHEET,
  fakeClient,
  happyResponder,
  makeDeps,
  makeTestDb,
} from "./test-helpers";

let db: Db;
beforeAll(async () => {
  db = await makeTestDb();
});
beforeEach(async () => {
  await db.delete(runs);
});

const deps = () => makeDeps(db, fakeClient(happyResponder()));
const body = (chargeSheet: string) => JSON.stringify({ chargeSheet });

async function created(): Promise<string> {
  const res = await handleCreateRun(deps, body(CHARGE_SHEET));
  return (res.body as { id: string }).id;
}

describe("POST /api/runs", () => {
  it("201 with the run id for a valid sheet", async () => {
    const res = await handleCreateRun(deps, body(CHARGE_SHEET));
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.stringMatching(/^[0-9a-f-]{36}$/) });
… (165 more lines in the .jsonl transcript)
````

**→ Bash:** `sed -i 's/createRun(deps, sheet)/createRun(deps, sheet, "one-model")/; s/createRun(deps, bad)/createRun(deps, bad, "one-model")/; s/^async function newRun(deps: RunDeps): Promise<string> {/async function newRun(\n  deps: RunDeps,\n  version: Version = "one-model",\n): Promise<string> {/; s/createRun(deps, CHARGE_SHEET)/createRun(deps, CHARGE_SHEET, version)/' src/lib/runs/service.test.ts && sed -i 's#^import { createOpenRouterClient } from "../llm/openrouter";#&\nimport { SEVEN_MODELS, type Version } from "../models";#' src/lib/runs/service.test.ts && sed -i "s/^const body = (chargeSheet: string) => JSON.stringify({ chargeSheet });/const body = (chargeSheet: string, version: unknown = \"one-model\") =>\n  JSON.stringify({ chargeSheet, version });/" src/lib/runs/api.test.ts && sed -i "s/'{\"chargeSheet\":5}'\]/'{\"chargeSheet\":5}', '{\"chargeSheet\":\"x\"}']/" src/lib/runs/api.test.ts && git diff --stat`

**Tool error:**

````text
This Bash command contains multiple operations. The following parts require approval: sed -i 's/createRun(deps, sheet)/createRun(deps, sheet, "one-model")/; s/createRun(deps, bad)/createRun(deps, bad, "one-model")/; s/^async function newRun(deps: RunDeps): Promise<string> {/async function newRun(\n  deps: RunDeps,\n  version: Version = "one-model",\n): Promise<string> {/; s/createRun(deps, CHARGE_SHEET)/createRun(deps, CHARGE_SHEET, version)/' src/lib/runs/service.test.ts, sed -i 's#^import { createOpenRouterClient } from "../llm/openrouter";#&\nimport { SEVEN_MODELS, type Version } from "../models";#' src/lib/runs/service.test.ts, sed -i "s/^const body = (chargeSheet: string) => JSON.stringify({ chargeSheet });/const body = (chargeSheet: string, version: unknown = \"one-model\") =>\n  JSON.stringify({ chargeSheet, version });/" src/lib/runs/api.test.ts, sed -i "s/'{\"chargeSheet\":5}'\]/'{\"chargeSheet\":5}', '{\"chargeSheet\":\"x\"}']/" src/lib/runs/api.test.ts
````

Shell edits need approval here, so I'll make these with the Edit tool too.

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
...
38	  await db.delete(runs); // agent rows go with them (cascade)
39	});
40	
[your edit]
46	  if (!created.ok) throw new Error("The test charge sheet was rejected");
47	  return created.id;
48	}
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { eq } from "drizzle-orm";
2	import { beforeAll, beforeEach, describe, expect, it } from "vitest";
3	import type { Db } from "../../db/queries";
...
60	  it("stores the run and 7 pending agents, the sheet exactly as submitted", async () => {
61	    const deps = makeDeps(db, fakeClient(happyResponder()));
62	    const sheet = `${CHARGE_SHEET}\n\n## My extra heading\nKept as written.\n`;
63	    const created = await createRun(deps, sheet, "one-model");
64	    expect(created.ok).toBe(true);
65	    if (!created.ok) return;
66
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { eq } from "drizzle-orm";
2	import { beforeAll, beforeEach, describe, expect, it } from "vitest";
3	import type { Db } from "../../db/queries";
...
84	  it("returns every problem at once and creates nothing for an invalid sheet", async () => {
85	    const deps = makeDeps(db, fakeClient(happyResponder()));
86	    const bad = "# Charge sheet\n\n## Case ID\nX\n";
87	    const created = await createRun(deps, bad, "one-model");
88	    expect(created.ok).toBe(false);
89	    if (created.ok) return;
90	    expect(created.errors).toContain("Missing section: Question");
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { eq } from "drizzle-orm";
2	import { beforeAll, beforeEach, describe, expect, it } from "vitest";
3	import type { Db } from "../../db/queries";
...
81	    expect(new Set(rows.map((r) => r.modelRequested))).toEqual(new Set([MODEL]));
82	  });
83	
[your edit]
101	  it("returns every problem at once and creates nothing for an invalid sheet", async () => {
102	    const deps = makeDeps(db, fakeClient(happyResponder()));
103	    const bad = "# Charge sheet\n\n## Case ID\nX\n";
````

**→ Edit:** `D:\tribunal\src\lib\runs\service.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\service.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { eq } from "drizzle-orm";
2	import { beforeAll, beforeEach, describe, expect, it } from "vitest";
3	import type { Db } from "../../db/queries";
...
397	    ).toEqual(new Set([MODEL]));
398	  });
399	
[your edit]
427	  it("a provider that stays busy fails the agent with that reason", async () => {
428	    const client = fakeClient((call, i) =>
429	      call.who === "jon-snow" ? { kind: "busy" } : happyResponder()(call, i),
````

**→ Edit:** `D:\tribunal\src\lib\runs\api.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\api.test.ts has been updated successfully.
````

**→ Edit:** `D:\tribunal\src\lib\runs\api.test.ts (edit)`

````text
The file D:\tribunal\src\lib\runs\api.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { beforeAll, beforeEach, describe, expect, it } from "vitest";
2	import { runs } from "../../db/schema";
3	import type { Db } from "../../db/queries";
...
50	    expect(await db.select().from(runs)).toHaveLength(0);
51	  });
52	
[your edit]
79	  it("400 for a body that is too long", async () => {
80	    const res = await handleCreateRun(
81	      deps,
````

**→ Edit:** `D:\tribunal\src\lib\models.test.ts (edit)`

````text
The file D:\tribunal\src\lib\models.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { describe, expect, it } from "vitest";
2	import { ADVOCATE_KEYS, JUDGE_KEYS } from "./assets/load";
3	import { VERSIONS, modelFor } from "./models";
...
27	    }
28	  });
29	
[your edit]
42	  });
[your edit]
51	});
````

**→ Edit:** `D:\tribunal\src\lib\view\run-state.test.ts (edit)`

````text
The file D:\tribunal\src\lib\view\run-state.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { describe, expect, it } from "vitest";
2	import { loadChargeSheetText } from "../assets/load";
3	import { RULINGS_NOTE } from "./text";
...
168	    expect(runModel(agents())).toBe("test/model");
169	  });
170	
[your edit]
187	  it("does not invent a model name", () => {
188	    expect(versionLine("one-model", null)).toContain("Model: not set");
189	  });
````

**→ Edit:** `D:\tribunal\src\lib\view\run-state.test.ts (edit)`

````text
The file D:\tribunal\src\lib\view\run-state.test.ts has been updated successfully.

You may not have seen this part of the file. Its first lines and the lines around your edit:
1	import { describe, expect, it } from "vitest";
2	import { loadChargeSheetText } from "../assets/load";
3	import { RULINGS_NOTE } from "./text";
...
8	  questionOf,
9	  runHeading,
10	  runListStatus,
[your edit]
12	  runModel,
13	  versionLine,
14	} from "./run-state";
````

**→ Bash:** `npm run typecheck 2>&1 | tail -15; npm run lint 2>&1 | tail -15; npm test 2>&1 | tail -15`

````text
> tribunal@0.1.0 typecheck
> tsc --noEmit


> tribunal@0.1.0 lint
> eslint

> tribunal@0.1.0 test
> vitest run


 RUN  v5.1.2 D:/tribunal


 Test Files  17 passed (17)
      Tests  192 passed (192)
   Start at  14:33:56
   Duration  15.53s (tests 55%, import 38%, transform 5%, worker 1%)

    Isolate  17 workers spawned · ~711ms startup each (spawn + environment, per file)
             at least ~1.02s faster with isolate: false — reuses workers across files instead of one per file
````

**→ Bash:** `npm run build 2>&1 | tail -20; git status --short`

````text
  Generating static pages using 7 workers (0/4) ...
  Generating static pages using 7 workers (1/4) 
  Generating static pages using 7 workers (2/4) 
  Generating static pages using 7 workers (3/4) 
✓ Generating static pages using 7 workers (4/4) in 532ms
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

 M src/app/page.tsx
 M src/components/arguments.tsx
 M src/components/home-form.tsx
 M src/components/rulings.tsx
 M src/components/run-page.tsx
 M src/lib/models.test.ts
 M src/lib/models.ts
 M src/lib/runs/api.test.ts
 M src/lib/runs/api.ts
 M src/lib/runs/service.test.ts
 M src/lib/runs/service.ts
 M src/lib/view/run-state.test.ts
 M src/lib/view/run-state.ts
 M src/lib/view/text.ts
````

## Plan
I changed the model map, run creation, the API check, the home page, the run page and the tests. Requirements: FR-2.7, FR-2.8, FR-2.9, DS-1, DS-2, DS-3.

## Report
Implemented: FR-2.7, FR-2.8, FR-2.9, DS-1, DS-2, DS-3
Files changed:
- `src/lib/models.ts`: adds `SEVEN_MODELS` (the 7 ids of decision 0011). `modelFor("seven-models", …)` returns them and ignores `TRIBUNAL_MODEL`. Version 1 is unchanged.
- `src/lib/runs/service.ts`: `createRun` takes the version and uses it for the stored version and the 7 requested models.
- `src/lib/runs/api.ts`: `POST /api/runs` returns 400 and creates no run when the version is missing or unknown. The message is `The request must name a version: "one-model" or "seven-models"`.
- `src/lib/view/text.ts`, `src/lib/view/run-state.ts`: version 2 wording and the new `agentModelLine`.
- `src/components/home-form.tsx`: a "Version" radio group with the two exact labels and version 1 selected. It is disabled while submitting, and the choice is kept when the charge sheet is rejected.
- `src/app/page.tsx`: the separate version line is removed.
- `src/components/run-page.tsx`, `rulings.tsx`, `arguments.tsx`: "Run again" sends the run's version. In version 2, each judge and advocate shows "Model: <requested id>" in every state. Version 1 still shows its model in the header.
- Tests: `models.test.ts`, `service.test.ts`, `api.test.ts`, `run-state.test.ts`.

Checks: typecheck pass, lint pass, tests 192 passed / 0 failed, build pass

Tests cover:
- Version 2 gives 7 different ids that equal the decision's list, and it ignores `TRIBUNAL_MODEL`.
- Version 1 still gives one id for all 7.
- A version 2 run stores 7 different requested models.
- Every call in a version 2 run uses its own participant's model, including on the format retry and after a busy wait.
- Missing and unknown versions are rejected without creating a run.
- The display functions for both versions.

Not done / deviations: I haven't opened the app in a browser, so the home and run page changes are checked by typecheck, lint and build only. The existing run-page header already showed "Model: …" for version 1, so that stays as it was. The "Past runs" page needed no change.

Questions: none.

---

**Run finished:** success · turns: 58 · duration: 199 s

**Permission denials:**
- Bash: `python - <<'EOF'
import re
def sub(path, old, new, count=1):
    s=open(path,encoding='utf-8').read()
    assert old in s, (path, old)
    s=s.replace(old,new,count)
    open(path,'w',encoding='utf-8').write(s)

# models
sub('src/lib/models.ts','''/**
 * The one place''','''/** Decision 0011: version 2 gives each participant its own LLM. */
export const SEVEN_MODELS: Readonly<Record<AgentKey, string>> = {
  "jon-snow": "anthropic/claude-haiku-5.5",
  "tyrion-lannister": "openai/gpt-6-luna",
  "daenerys-targaryen": "google/gemini-3.1-flash-lite",
  "grey-worm": "mistralai/mistral-5-flash",
  "judge-a": "deepseek/deepseek-v4.1-flash",
  "judge-b": "nvidia/nemotron-3-super-120b-a12b",
  "judge-c": "cohere/command-a-plus",
};

/**
 * The one place''')
sub('src/lib/models.ts','''  // Unused in version 1: every agent gets the same model.
  _agentKey: AgentKey,''','''  agentKey: AgentKey,''')
sub('src/lib/models.ts','''    throw new Error("Version 2 is not available yet");''','''    // Version 2 does not read the environment.
    return SEVEN_MODELS[agentKey];''')

# service
sub('src/lib/runs/service.ts','''import { modelFor, type AgentKey } from "../models";''','''import { modelFor, type AgentKey, type Version } from "../models";''')
sub('src/lib/runs/service.ts','''  text: string,
): Promise<{ ok: true''','''  text: string,
  version: Version,
): Promise<{ ok: true''')
sub('src/lib/runs/service.ts','''    version: "one-model",
    agents''','''    version,
    agents''')
sub('src/lib/runs/service.ts','modelFor("one-model", key, deps.env)','modelFor(version, key, deps.env)')

# api
sub('src/lib/runs/api.ts','''import { UserFacingError } from "../errors";''','''import { UserFacingError } from "../errors";
import { VERSIONS } from "../models";''')
sub('src/lib/runs/api.ts','''const createBody = z.object({ chargeSheet: z.string() });''','''const createBody = z.object({ chargeSheet: z.string() });

const BAD_VERSION =
  'The request must name a version: "one-model" or "seven-models"';''')
sub('src/lib/runs/api.ts','''    const result = await createRun(getDeps(), body.data.chargeSheet);''','''    // FR-2.9: the server never picks a version silently.
    const version = (VERSIONS as readonly unknown[]).find(
      (v) => v === (json as { version?: unknown }).version,
    ) as (typeof VERSIONS)[number] | undefined;
    if (!version) return { status: 400, body: { errors: [BAD_VERSION] } };
    const result = await createRun(getDeps(), body.data.chargeSheet, version);''')
sub('src/lib/runs/api.ts','''{"chargeSheet": "..."}\'''','''{"chargeSheet": "...", "version": "..."}\'''')

# text
sub('src/lib/view/text.ts','''export const VERSION_1_LINE = "Version 1: one LLM plays all 7 participants";''','''export const VERSION_1_LINE = "Version 1: one LLM plays all 7 participants";

export const VERSION_2_LINE = "Version 2: 7 LLMs, one for each participant";''')

# run-state
sub('src/lib/view/run-state.ts','import { VERSION_1_LINE } from "./text";','import { VERSION_1_LINE, VERSION_2_LINE } from "./text";')
sub('src/lib/view/run-state.ts','''  const base =
    version === "one-model"
      ? VERSION_1_LINE
      : "Version 2: each participant is a different LLM";
  if (version === "seven-models") return base;
  return `${base}. Model: ${model ?? "not set"}`;
}''','''  if (version === "seven-models") return VERSION_2_LINE;
  return `${VERSION_1_LINE}. Model: ${model ?? "not set"}`;
}

/** Version 2 names the requested model with each participant; version 1 does not. */
export function agentModelLine(
  version: Version,
  agent: Pick<AgentView, "modelRequested">,
): string | null {
  if (version !== "seven-models") return null;
  return `Model: ${agent.modelRequested ?? "not set"}`;
}''')

# page
sub('src/app/page.tsx','import { VERSION_1_LINE } from "@/lib/view/text";\n','')
sub('src/app/page.tsx','      <p className="text-muted mt-4">{VERSION_1_LINE}</p>\n','')

# run page
sub('src/components/run-page.tsx','JSON.stringify({ chargeSheet: run.chargeSheet })','JSON.stringify({ chargeSheet: run.chargeSheet, version: run.version })')
sub('src/components/run-page.tsx','''        agents={run.agents}
        roster={roster}
        now={now}
        onShowRaw={showRaw}
      />
      <Arguments
        agents={run.agents}''','''        agents={run.agents}
        version={run.version}
        roster={roster}
        now={now}
        onShowRaw={showRaw}
      />
      <Arguments
        agents={run.agents}
        version={run.version}''')

# rulings
p='src/components/rulings.tsx'
sub(p,'import { RULINGS_NOTE }','import { agentModelLine } from "@/lib/view/run-state";\nimport { RULINGS_NOTE }')
sub(p,'import type { AgentView } from "@/lib/runs/service";','import type { AgentView, RunView } from "@/lib/runs/service";')
sub(p,'''  agents,
  roster,''','''  agents,
  version,
  roster,''')
sub(p,'''  agents: readonly AgentView[];
  roster''','''  agents: readonly AgentView[];
  version: RunView["version"];
  roster''')
sub(p,'''          const state = describeAgent(agent, now);
''','''          const state = describeAgent(agent, now);
          const modelLine = agentModelLine(version, agent);
''')
sub(p,'''based_on''','''based_on''') if False else None
sub(p,'''Based on {profile.basedOn}</p>
''','''Based on {profile.basedOn}</p>
              {modelLine ? (
                <p className="text-muted text-sm wrap-anywhere">{modelLine}</p>
              ) : null}
''')

# arguments
p='src/components/arguments.tsx'
sub(p,'import type { AgentView } from "@/lib/runs/service";','import type { AgentView, RunView } from "@/lib/runs/service";')
sub(p,'import type { Roster } from "@/lib/view/roster";','import type { Roster } from "@/lib/view/roster";\nimport { agentModelLine } from "@/lib/view/run-state";')
sub(p,'''export function Arguments({
  agents,
  roster,''','''export function Arguments({
  agents,
  version,
  roster,''')
sub(p,'''  agents: readonly AgentView[];
  roster: Roster;
  now: number | null;
  onShowRaw: (key: string) => void;
}) {
  return (
    <section''','''  agents: readonly AgentView[];
  version: RunView["version"];
  roster: Roster;
  now: number | null;
  onShowRaw: (key: string) => void;
}) {
  return (
    <section''')
sub(p,'''                    agent={agent}
                    roster''','''                    agent={agent}
                    version={version}
                    roster''')
sub(p,'''  agent,
  roster,
  now,
  onShowRaw,
}: {
  advocateKey: AdvocateKey;
  agent: AgentView;''','''  agent,
  version,
  roster,
  now,
  onShowRaw,
}: {
  advocateKey: AdvocateKey;
  agent: AgentView;
  version: RunView["version"];''')
sub(p,'''  const state = describeAgent(agent, now);
  return (
    <article className="border-border min-w-0''','''  const state = describeAgent(agent, now);
  const modelLine = agentModelLine(version, agent);
  return (
    <article className="border-border min-w-0''')
sub(p,'''Speaks for {profile.speaksFor}.
      </p>
''','''Speaks for {profile.speaksFor}.
      </p>
      {modelLine ? (
        <p className="text-muted text-sm wrap-anywhere">{modelLine}</p>
      ) : null}
''')

# home form
p='src/components/home-form.tsx'
sub(p,'import { useState } from "react";','import { useState } from "react";\nimport type { Version } from "@/lib/models";\nimport { VERSION_1_LINE, VERSION_2_LINE } from "@/lib/view/text";')
sub(p,'''  const [submitting''','''  const [version, setVersion] = useState<Version>("one-model");
  const [submitting''')
sub(p,'JSON.stringify({ chargeSheet: text })','JSON.stringify({ chargeSheet: text, version })')
sub(p,'''      <button
        type="submit"''','''      <fieldset className="mt-4" disabled={submitting}>
        <legend className="text-lg font-semibold">Version</legend>
        {(
          [
            ["one-model", VERSION_1_LINE],
            ["seven-models", VERSION_2_LINE],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="mt-2 flex items-center gap-2">
            <input
              type="radio"
              name="version"
              value={value}
              checked={version === value}
              onChange={() => setVersion(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>

      <button
        type="submit"''')
EOF
grep -n "import" src/lib/models.ts | head -3; sed -n 55,80p src/lib/runs/api.test.ts`
- Bash: `python "C:/Users/sarth/AppData/Local/Temp/claude/s/589212333532/scratchpad/edit.py" && sed -n 20,100p src/lib/runs/api.test.ts`
- Bash: `python C:/Users/sarth/AppData/Local/Temp/claude/s/589212333532/scratchpad/edit.py`
- Bash: `sed -i 's/createRun(deps, sheet)/createRun(deps, sheet, "one-model")/; s/createRun(deps, bad)/createRun(deps, bad, "one-model")/; s/^async function newRun(deps: RunDeps): Promise<string> {/async function newRun(\n  deps: RunDeps,\n  version: Version = "one-model",\n): Promise<string> {/; s/createRun(deps, CHARGE_SHEET)/createRun(deps, CHARGE_SHEET, version)/' src/lib/runs/service.test.ts && sed -i 's#^import { createOpenRouterClient } from "../llm/openrouter";#&\nimport { SEVEN_MODELS, type Version } from "../models";#' src/lib/runs/service.test.ts && sed -i "s/^const body = (chargeSheet: string) => JSON.stringify({ chargeSheet });/const body = (chargeSheet: string, version: unknown = \"one-model\") =>\n  JSON.stringify({ chargeSheet, version });/" src/lib/runs/api.test.ts && sed -i "s/'{\"chargeSheet\":5}'\]/'{\"chargeSheet\":5}', '{\"chargeSheet\":\"x\"}']/" src/lib/runs/api.test.ts && git diff --stat`


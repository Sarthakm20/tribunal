import {
  claimAgent,
  findAgentSummaries,
  findAgents,
  findJudgeOutputs,
  findNewestRuns,
  findRun,
  finishAgent,
  insertRun,
  saveProgress,
  type Db,
} from "../../db/queries";
import type { AgentRow, RunRow } from "../../db/schema";
import {
  ADVOCATE_KEYS,
  JUDGE_KEYS,
  loadAdvocates,
  loadJudges,
  loadOutputFormat,
  type AdvocateKey,
  type JudgeKey,
} from "../assets/load";
import { parseChargeSheet } from "../charge-sheet/parse";
import type { LlmClient } from "../llm/types";
import { modelFor, type AgentKey, type Version } from "../models";
import { buildAdvocateMessages } from "../prompts/advocate";
import { ADVOCATE_LABELS, buildJudgeMessages } from "../prompts/judge";
import type { ChatMessage } from "../prompts/types";
import { advocateOutputSchema, type AdvocateOutput } from "../schemas/advocate";
import { judgeOutputSchema, type JudgeOutput } from "../schemas/judge";
import { executeAgent } from "./execute";
import {
  advocatesAllOk,
  deriveRunStatus,
  displayAgent,
  failedAdvocate,
  type DisplayStatus,
  type RunStatus,
  type StatusInput,
} from "./status";

export type RunDeps = {
  db: Db;
  client: LlmClient;
  env: { TRIBUNAL_MODEL?: string | undefined };
  /** Milliseconds. */
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  /** Shortens the agent time limit in tests. */
  agentLimitMs?: number;
};

export const AGENT_KEYS: readonly AgentKey[] = [
  ...ADVOCATE_KEYS,
  ...JUDGE_KEYS,
];

export function isAgentKey(key: string): key is AgentKey {
  return (AGENT_KEYS as readonly string[]).includes(key);
}

const UNEXPECTED_AGENT_ERROR =
  "The server hit an unexpected error while running this agent";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ---- views for the pages ----

export type AgentView = {
  key: AgentKey;
  role: "advocate" | "judge";
  status: DisplayStatus;
  /** Set when status is "not_run": the advocate that failed. */
  notRunBecauseAdvocate: { key: AdvocateKey; name: string } | null;
  modelRequested: string | null;
  modelUsed: string | null;
  attempts: number;
  busyWaits: number;
  /** Only when status is "ok". */
  output: unknown;
  /** Only when status is "failed". */
  error: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  /** Only with detail. */
  prompt?: ChatMessage[] | null;
  rawOutput?: string | null;
};

export type RunView = {
  id: string;
  createdAt: string;
  caseId: string;
  version: RunRow["version"];
  status: RunStatus;
  chargeSheet: string;
  /** Advocates first, then judges A, B, C. Never sorted by outcome. */
  agents: AgentView[];
};

export type RunListItem = {
  id: string;
  createdAt: string;
  caseId: string;
  version: RunRow["version"];
  status: RunStatus;
  /** Only when the run is complete, in the order A, B, C. */
  verdicts: { judge: JudgeKey; verdict: JudgeOutput["verdict"] }[] | null;
};

function toStatusInput(row: {
  agentKey: string;
  status: AgentRow["status"];
  startedAt: Date | null;
  error: string | null;
}): StatusInput {
  return {
    agentKey: row.agentKey,
    status: row.status,
    startedAt: row.startedAt,
    error: row.error,
  };
}

function toAgentView(
  rows: AgentRow[],
  key: AgentKey,
  now: number,
  detail: boolean,
): AgentView {
  const row = rows.find((r) => r.agentKey === key);
  if (!row) throw new Error(`The run has no row for ${key}`);
  const shown = displayAgent(rows.map(toStatusInput), key, now);
  const view: AgentView = {
    key,
    role: row.role,
    status: shown.status,
    notRunBecauseAdvocate:
      shown.status === "not_run"
        ? {
            key: shown.becauseAdvocate,
            name: ADVOCATE_LABELS[shown.becauseAdvocate].name,
          }
        : null,
    modelRequested: row.modelRequested,
    modelUsed: row.modelUsed,
    attempts: row.attempts,
    busyWaits: row.busyWaits,
    output: shown.status === "ok" ? row.output : null,
    error: shown.status === "failed" ? shown.error : null,
    startedAt: row.startedAt?.toISOString() ?? null,
    finishedAt: row.finishedAt?.toISOString() ?? null,
  };
  if (detail) {
    view.prompt = row.prompt;
    view.rawOutput = row.rawOutput;
  }
  return view;
}

// ---- create ----

export async function createRun(
  deps: RunDeps,
  text: string,
  version: Version,
): Promise<{ ok: true; id: string } | { ok: false; errors: string[] }> {
  const parsed = parseChargeSheet(text);
  if (!parsed.ok) return { ok: false, errors: parsed.errors };

  const id = await insertRun(deps.db, {
    caseId: parsed.sheet.caseId,
    chargeSheet: text, // FR-1.4: exactly as submitted
    version,
    agents: AGENT_KEYS.map((key) => ({
      agentKey: key,
      role: isAdvocate(key) ? "advocate" : "judge",
      modelRequested: modelFor(version, key, deps.env),
    })),
  });
  return { ok: true, id };
}

function isAdvocate(key: AgentKey): key is AdvocateKey {
  return (ADVOCATE_KEYS as readonly string[]).includes(key);
}

/**
 * Carries a run on without the browser (SPEC 6.1): the 4 advocates in
 * parallel, then, if all 4 are ok, the 3 judges in parallel. It goes through
 * runAgent, so an agent the run page already started is not started twice,
 * and a judge is still refused unless all 4 advocates are ok.
 */
export async function continueRun(deps: RunDeps, runId: string): Promise<void> {
  await Promise.all(ADVOCATE_KEYS.map((key) => runAgent(deps, runId, key)));
  const rows = await findAgents(deps.db, runId);
  if (!advocatesAllOk(rows.map(toStatusInput))) return;
  await Promise.all(JUDGE_KEYS.map((key) => runAgent(deps, runId, key)));
}

/** A run counts as going for this long after it was created, at most. */
export const ACTIVE_RUN_WINDOW_MS = 15 * 60 * 1000;

/**
 * The newest run that is still going, if it was started in the last
 * ACTIVE_RUN_WINDOW_MS. Older unfinished runs (left before this change, or
 * cut off by the host) do not block a new run.
 */
export async function findActiveRun(
  deps: Pick<RunDeps, "db" | "now">,
): Promise<{ id: string; createdAt: string } | null> {
  const now = deps.now();
  const recent = (await findNewestRuns(deps.db, 5)).filter(
    (r) => now - r.createdAt.getTime() < ACTIVE_RUN_WINDOW_MS,
  );
  if (recent.length === 0) return null;
  const summaries = await findAgentSummaries(
    deps.db,
    recent.map((r) => r.id),
  );
  for (const run of recent) {
    const mine = summaries.filter((s) => s.runId === run.id).map(toStatusInput);
    if (deriveRunStatus(mine, now) === "running") {
      return { id: run.id, createdAt: run.createdAt.toISOString() };
    }
  }
  return null;
}

// ---- read ----

export async function getRun(
  deps: Pick<RunDeps, "db" | "now">,
  id: string,
  options: { detail?: boolean } = {},
): Promise<RunView | null> {
  if (!UUID.test(id)) return null;
  const run = await findRun(deps.db, id);
  if (!run) return null;
  const rows = await findAgents(deps.db, id);
  return buildRunView(run, rows, deps.now(), options.detail ?? false);
}

function buildRunView(
  run: RunRow,
  rows: AgentRow[],
  now: number,
  detail: boolean,
): RunView {
  return {
    id: run.id,
    createdAt: run.createdAt.toISOString(),
    caseId: run.caseId,
    version: run.version,
    status: deriveRunStatus(rows.map(toStatusInput), now),
    chargeSheet: run.chargeSheet,
    agents: AGENT_KEYS.map((key) => toAgentView(rows, key, now, detail)),
  };
}

export async function listRuns(
  deps: Pick<RunDeps, "db" | "now">,
): Promise<RunListItem[]> {
  const newest = await findNewestRuns(deps.db, 50);
  const ids = newest.map((r) => r.id);
  const summaries = await findAgentSummaries(deps.db, ids);
  const now = deps.now();

  const statusOf = new Map<string, RunStatus>();
  for (const id of ids) {
    const mine = summaries.filter((s) => s.runId === id).map(toStatusInput);
    statusOf.set(id, deriveRunStatus(mine, now));
  }
  const completeIds = ids.filter((id) => statusOf.get(id) === "complete");
  const judgeRows = await findJudgeOutputs(deps.db, completeIds);

  return newest.map((run) => {
    const status = statusOf.get(run.id) ?? "running";
    let verdicts: RunListItem["verdicts"] = null;
    if (status === "complete") {
      verdicts = JUDGE_KEYS.map((judge) => {
        const row = judgeRows.find(
          (r) => r.runId === run.id && r.agentKey === judge,
        );
        const parsed = judgeOutputSchema.safeParse(row?.output);
        if (!parsed.success) {
          // A complete run always has 3 stored, valid rulings.
          throw new Error(`The stored ruling of ${judge} could not be read`);
        }
        return { judge, verdict: parsed.data.verdict };
      });
    }
    return {
      id: run.id,
      createdAt: run.createdAt.toISOString(),
      caseId: run.caseId,
      version: run.version,
      status,
      verdicts,
    };
  });
}

// ---- run one agent ----

export type RunAgentResult =
  | { kind: "state"; agent: AgentView }
  | { kind: "not_found" }
  | { kind: "refused"; message: string };

export async function runAgent(
  deps: RunDeps,
  runId: string,
  key: string,
  options: { detail?: boolean } = {},
): Promise<RunAgentResult> {
  const detail = options.detail ?? false;
  if (!isAgentKey(key) || !UUID.test(runId)) return { kind: "not_found" };
  const run = await findRun(deps.db, runId);
  if (!run) return { kind: "not_found" };

  const state = async (): Promise<RunAgentResult> => ({
    kind: "state",
    agent: toAgentView(
      await findAgents(deps.db, runId),
      key,
      deps.now(),
      detail,
    ),
  });

  const rows = await findAgents(deps.db, runId);
  const row = rows.find((r) => r.agentKey === key);
  if (!row) return { kind: "not_found" };

  // Idempotent: anything but pending returns what is stored (section 6.1).
  if (row.status !== "pending") return state();

  // FR-2.3 and FR-2.5: the server refuses a judge until all 4 advocates are ok.
  if (row.role === "judge") {
    const inputs = rows.map(toStatusInput);
    if (!advocatesAllOk(inputs)) {
      const failed = failedAdvocate(inputs, deps.now());
      return {
        kind: "refused",
        message: failed
          ? `Not run: advocate ${ADVOCATE_LABELS[failed].name} failed`
          : "The judges start only after all four advocates have finished",
      };
    }
  }

  // One atomic UPDATE decides who runs this agent.
  const claimed = await claimAgent(
    deps.db,
    runId,
    key,
    new Date(deps.now()),
  );
  if (!claimed) return state();

  try {
    const messages =
      row.role === "advocate"
        ? buildAdvocatePrompt(run, key as AdvocateKey)
        : buildJudgePrompt(run, key as JudgeKey, rows);

    const result = await executeAgent<unknown>(
      {
        client: deps.client,
        now: deps.now,
        sleep: deps.sleep,
        limitMs: deps.agentLimitMs,
        onProgress: (p) =>
          saveProgress(deps.db, runId, key, {
            attempts: p.attempts,
            busyWaits: p.busyWaits,
            prompt: p.messages,
          }),
      },
      {
        // The model stored with the row, not the current environment value.
        model: claimed.modelRequested ?? "",
        messages,
        schema: row.role === "advocate" ? advocateOutputSchema : judgeOutputSchema,
      },
    );

    const common = {
      prompt: result.messages,
      rawOutput: result.rawOutput,
      modelUsed: result.modelUsed,
      attempts: result.attempts,
      busyWaits: result.busyWaits,
      finishedAt: new Date(deps.now()),
    };
    await finishAgent(
      deps.db,
      runId,
      key,
      result.status === "ok"
        ? { ...common, status: "ok", output: result.output }
        : { ...common, status: "failed", error: result.error },
    );
  } catch {
    // Never leave a row in "running" because of an unexpected exception.
    try {
      await finishAgent(deps.db, runId, key, {
        status: "failed",
        error: UNEXPECTED_AGENT_ERROR,
        prompt: null,
        rawOutput: null,
        modelUsed: null,
        attempts: claimed.attempts,
        busyWaits: claimed.busyWaits,
        finishedAt: new Date(deps.now()),
      });
    } catch {
      // The database itself is failing. The 5-minute rule (FR-4.6) shows it as failed.
    }
  }
  return state();
}

function buildAdvocatePrompt(run: RunRow, key: AdvocateKey): ChatMessage[] {
  const profile = loadAdvocates().find((p) => p.key === key);
  if (!profile) throw new Error(`No profile for ${key}`);
  return buildAdvocateMessages({
    profile,
    chargeSheetText: run.chargeSheet,
    format: loadOutputFormat("advocate"),
  });
}

function buildJudgePrompt(
  run: RunRow,
  key: JudgeKey,
  rows: AgentRow[],
): ChatMessage[] {
  const profile = loadJudges().find((p) => p.key === key);
  if (!profile) throw new Error(`No profile for ${key}`);
  // Only the four advocate rows are read. Judge rows are never passed on.
  const args = {} as Record<AdvocateKey, AdvocateOutput>;
  for (const advocate of ADVOCATE_KEYS) {
    const stored = rows.find((r) => r.agentKey === advocate);
    const parsed = advocateOutputSchema.safeParse(stored?.output);
    if (!parsed.success) {
      throw new Error(`The stored argument of ${advocate} could not be read`);
    }
    args[advocate] = parsed.data;
  }
  return buildJudgeMessages({
    profile,
    chargeSheetText: run.chargeSheet,
    arguments: args,
    format: loadOutputFormat("judge"),
  });
}

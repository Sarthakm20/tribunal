import { JUDGE_KEYS, type JudgeKey } from "../assets/keys";
import type { AgentView } from "../runs/service";
import { advocateOutputSchema, type AdvocateOutput } from "../schemas/advocate";
import { judgeOutputSchema, type JudgeOutput } from "../schemas/judge";

/**
 * What one agent shows on the page (SPEC 7.4). A verdict exists only in the
 * "judge_ok" state, which needs a stored status of "ok" and an output that
 * passes the judge schema. Nothing else can produce one (FR-4.5).
 */
export type AgentState =
  | { kind: "waiting"; text: string }
  | {
      kind: "running";
      text: string;
      elapsedSeconds: number | null;
      notes: string[];
    }
  | { kind: "not_run"; text: string }
  | { kind: "failed"; reason: string }
  | { kind: "advocate_ok"; output: AdvocateOutput }
  | { kind: "judge_ok"; output: JudgeOutput };

export const RETRY_NOTE = "Retrying: the first answer broke the format";
export const BUSY_NOTE = "The model is busy. Waiting to ask again.";
const UNKNOWN_FAILURE = "The agent failed for an unknown reason";
const UNREADABLE_RESULT = "The saved result could not be read";

/** `now` is null before the browser clock is read; elapsed time is then left out. */
export function describeAgent(
  agent: AgentView,
  now: number | null,
): AgentState {
  const isJudge = agent.role === "judge";

  switch (agent.status) {
    case "pending":
      return {
        kind: "waiting",
        text: isJudge ? "Waiting for the advocates" : "Waiting",
      };
    case "running": {
      const notes: string[] = [];
      if (agent.attempts >= 2) notes.push(RETRY_NOTE);
      if (agent.busyWaits >= 1) notes.push(BUSY_NOTE);
      return {
        kind: "running",
        text: isJudge ? "Deliberating…" : "Arguing…",
        elapsedSeconds: elapsedSeconds(agent.startedAt, now),
        notes,
      };
    }
    case "not_run":
      return {
        kind: "not_run",
        text: agent.notRunBecauseAdvocate
          ? `Not run: advocate ${agent.notRunBecauseAdvocate.name} failed`
          : "Not run: an advocate failed",
      };
    case "failed":
      return { kind: "failed", reason: agent.error ?? UNKNOWN_FAILURE };
    case "ok": {
      if (isJudge) {
        const parsed = judgeOutputSchema.safeParse(agent.output);
        return parsed.success
          ? { kind: "judge_ok", output: parsed.data }
          : { kind: "failed", reason: UNREADABLE_RESULT };
      }
      const parsed = advocateOutputSchema.safeParse(agent.output);
      return parsed.success
        ? { kind: "advocate_ok", output: parsed.data }
        : { kind: "failed", reason: UNREADABLE_RESULT };
    }
  }
}

export function elapsedSeconds(
  startedAt: string | null,
  now: number | null,
): number | null {
  if (startedAt === null || now === null) return null;
  const started = Date.parse(startedAt);
  if (Number.isNaN(started)) return null;
  return Math.max(0, Math.floor((now - started) / 1000));
}

/** The judges in the fixed order A, B, C, whatever order the data arrived in (FR-5.1). */
export function judgesInOrder(agents: readonly AgentView[]): AgentView[] {
  const ordered: AgentView[] = [];
  for (const key of JUDGE_KEYS) {
    const agent = agents.find((a) => a.key === key);
    if (agent) ordered.push(agent);
  }
  return ordered;
}

export function isJudgeKey(key: string): key is JudgeKey {
  return (JUDGE_KEYS as readonly string[]).includes(key);
}

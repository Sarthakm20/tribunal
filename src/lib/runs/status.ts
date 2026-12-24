import { ADVOCATE_KEYS, JUDGE_KEYS, type AdvocateKey } from "../assets/load";

export type StoredStatus = "pending" | "running" | "ok" | "failed";
/** "not_run" is a display state only. It is never stored (FR-4.7). */
export type DisplayStatus = StoredStatus | "not_run";
export type RunStatus = "running" | "complete" | "failed";

/** FR-4.6 */
export const RUNNING_LIMIT_MS = 5 * 60 * 1000;
export const STUCK_MESSAGE = "Timed out: no result after 5 minutes";

export type StatusInput = {
  agentKey: string;
  status: StoredStatus;
  startedAt: Date | null;
  error: string | null;
};

/** What to show for one agent, ignoring the not-run rule. FR-4.6. */
export function effectiveStatus(
  agent: Pick<StatusInput, "status" | "startedAt" | "error">,
  now: number,
): { status: StoredStatus; error: string | null } {
  if (
    agent.status === "running" &&
    agent.startedAt !== null &&
    now - agent.startedAt.getTime() > RUNNING_LIMIT_MS
  ) {
    return { status: "failed", error: STUCK_MESSAGE };
  }
  return { status: agent.status, error: agent.error };
}

/** FR-4.7: derived, never stored. */
export function deriveRunStatus(
  agents: readonly StatusInput[],
  now: number,
): RunStatus {
  const shown = agents.map((a) => effectiveStatus(a, now).status);
  if (shown.includes("failed")) return "failed";
  if (agents.length === 7 && shown.every((s) => s === "ok")) return "complete";
  return "running";
}

/** The first advocate (in the fixed order) that is shown as failed, or null. */
export function failedAdvocate(
  agents: readonly StatusInput[],
  now: number,
): AdvocateKey | null {
  for (const key of ADVOCATE_KEYS) {
    const agent = agents.find((a) => a.agentKey === key);
    if (agent && effectiveStatus(agent, now).status === "failed") return key;
  }
  return null;
}

/** FR-2.3: judges may start only when all 4 advocates are ok. */
export function advocatesAllOk(agents: readonly StatusInput[]): boolean {
  return ADVOCATE_KEYS.every(
    (key) => agents.find((a) => a.agentKey === key)?.status === "ok",
  );
}

export type AgentDisplay =
  | { status: "pending" | "running" | "ok"; error: null }
  | { status: "failed"; error: string }
  | { status: "not_run"; error: null; becauseAdvocate: AdvocateKey };

/** FR-2.5 and FR-4.6 applied to one agent. */
export function displayAgent(
  agents: readonly StatusInput[],
  agentKey: string,
  now: number,
): AgentDisplay {
  const agent = agents.find((a) => a.agentKey === agentKey);
  if (!agent) throw new Error(`No agent ${agentKey} in this run`);
  const shown = effectiveStatus(agent, now);

  if (shown.status === "pending" && isJudgeKey(agentKey)) {
    const failed = failedAdvocate(agents, now);
    if (failed) {
      return { status: "not_run", error: null, becauseAdvocate: failed };
    }
  }
  if (shown.status === "failed") {
    return {
      status: "failed",
      error: shown.error ?? "The agent failed for an unknown reason",
    };
  }
  return { status: shown.status, error: null };
}

function isJudgeKey(key: string): boolean {
  return (JUDGE_KEYS as readonly string[]).includes(key);
}

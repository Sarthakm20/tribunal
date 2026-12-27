import {
  ADVOCATE_KEYS,
  JUDGE_KEYS,
  type AdvocateKey,
  type JudgeKey,
} from "../assets/keys";
import type { AgentView } from "../runs/service";
import { shortName, type Roster } from "./roster";

/**
 * The run told one page at a time: a page while the advocates prepare, one
 * page for each of the 7 opinions (the 4 advocates, then judges A, B, C), and
 * last the full record with everything on one page. Presentation only: the
 * agents are still started together as before (SPEC 6.1), and this file
 * never reads or combines a verdict.
 */
export type StoryStep =
  | { kind: "preparing" }
  | { kind: "advocate"; key: AdvocateKey }
  | { kind: "judge"; key: JudgeKey }
  | { kind: "record" };

export const STORY: readonly StoryStep[] = [
  { kind: "preparing" },
  ...ADVOCATE_KEYS.map((key) => ({ kind: "advocate" as const, key })),
  ...JUDGE_KEYS.map((key) => ({ kind: "judge" as const, key })),
  { kind: "record" },
];

export const RECORD_INDEX = STORY.length - 1;

/** An agent's page can be shown once it has an answer, a failure, or will not run. */
export function hasSettled(agent: AgentView | undefined): boolean {
  return (
    agent !== undefined &&
    (agent.status === "ok" ||
      agent.status === "failed" ||
      agent.status === "not_run")
  );
}

function agentOf(
  step: StoryStep,
  agents: readonly AgentView[],
): AgentView | undefined {
  return step.kind === "advocate" || step.kind === "judge"
    ? agents.find((a) => a.key === step.key)
    : undefined;
}

/**
 * Next is locked until the page it leads to is ready, so a reader never
 * lands on an empty page. The full record can always be opened from the last
 * judge's page.
 */
export function canGoNext(
  index: number,
  agents: readonly AgentView[],
): boolean {
  if (index >= RECORD_INDEX) return false;
  const next = STORY[index + 1];
  if (next.kind === "record") return true;
  return hasSettled(agentOf(next, agents));
}

/** Whose page the Next button leads to, in plain words. */
export function nextName(index: number, roster: Roster): string | null {
  if (index >= RECORD_INDEX) return null;
  const next = STORY[index + 1];
  if (next.kind === "record") return "the full record";
  if (next.kind === "advocate" || next.kind === "judge")
    return shortName(roster, next.key);
  return null;
}

/** The label of the Next button: where it goes, or what it is waiting for. */
export function nextLabel(
  index: number,
  agents: readonly AgentView[],
  roster: Roster,
): string {
  const name = nextName(index, roster);
  if (name === null) return "";
  const next = STORY[index + 1];
  if (canGoNext(index, agents)) {
    if (next.kind === "record") return "See the full record";
    return index === 0 ? `Hear ${name}` : `Next: ${name}`;
  }
  return next.kind === "judge"
    ? `${name} is still deliberating…`
    : `${name} is still preparing…`;
}

/** "Opinion 2 of 7" on an opinion's page; nothing on the first and last pages. */
export function opinionCount(index: number): string | null {
  const step = STORY[index];
  if (step.kind !== "advocate" && step.kind !== "judge") return null;
  return `Opinion ${index} of ${RECORD_INDEX - 1}`;
}

import { ADVOCATE_KEYS, JUDGE_KEYS } from "../assets/keys";
import type { AgentView, RunView } from "../runs/service";
import type { Roster } from "./roster";

export const ROSTER: Roster = {
  advocates: {
    "jon-snow": {
      name: "Jon Snow",
      side: "defence",
      speaksFor: "himself",
      title: "The reluctant protector",
    },
    "tyrion-lannister": {
      name: "Tyrion Lannister",
      side: "defence",
      speaksFor: "Jon",
      title: "The advisor",
    },
    "daenerys-targaryen": {
      name: "Daenerys Targaryen",
      side: "prosecution",
      speaksFor: "herself",
      title: "The betrayed queen",
    },
    "grey-worm": {
      name: "Grey Worm",
      side: "prosecution",
      speaksFor: "Daenerys",
      title: "The soldier",
    },
  },
  judges: {
    "judge-a": { name: "Judge A — Duty and Right", basedOn: "Kant" },
    "judge-b": { name: "Judge B — Harm and Liberty", basedOn: "Mill" },
    "judge-c": { name: "Judge C — Power and Responsibility", basedOn: "Arendt" },
  },
};

export const ADVOCATE_OUTPUT = {
  position: "It was justified.",
  points: [
    { point: "p1", facts: "f1" },
    { point: "p2", facts: "f2" },
    { point: "p3", facts: "f3" },
  ],
  strongest_point_against: { statement: "s", answer: "a" },
  doubt: "d",
  closing: "c",
};

export function judgeOutput(verdict: string) {
  return {
    verdict,
    main_principle: "mp",
    reasons: [
      { reason: "r1", facts: "f1" },
      { reason: "r2", facts: "f2" },
    ],
    strongest_objection: { statement: "s", answer: "a" },
    doubt: "d",
  };
}

export function agent(
  key: AgentView["key"],
  patch: Partial<AgentView> = {},
): AgentView {
  const isJudge = (JUDGE_KEYS as readonly string[]).includes(key);
  return {
    key,
    role: isJudge ? "judge" : "advocate",
    status: "pending",
    notRunBecauseAdvocate: null,
    modelRequested: "test/model",
    modelUsed: null,
    attempts: 0,
    busyWaits: 0,
    output: null,
    error: null,
    startedAt: null,
    finishedAt: null,
    ...patch,
  };
}

/** A run whose 7 agents are all pending, with changes by key. */
export function agents(
  patches: Partial<Record<AgentView["key"], Partial<AgentView>>> = {},
): AgentView[] {
  return [...ADVOCATE_KEYS, ...JUDGE_KEYS].map((key) =>
    agent(key, patches[key]),
  );
}

export function run(
  agentList: AgentView[],
  status: RunView["status"],
): RunView {
  return {
    id: "00000000-0000-4000-8000-000000000000",
    createdAt: "2026-12-24T14:05:30.000Z",
    caseId: "TRB-JS-001",
    version: "one-model",
    status,
    chargeSheet: "",
    agents: agentList,
  };
}

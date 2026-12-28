import { ADVOCATE_KEYS } from "../assets/keys";
import { parseChargeSheet } from "../charge-sheet/parse";
import type { AgentView, RunListItem, RunView } from "../runs/service";
import { shortName, type Roster } from "./roster";
import { VERSION_1_LINE, VERSION_2_LINE } from "./text";

type Version = RunView["version"];

/** Every agent has reached an end state or is not run. Nothing more will happen. */
export function isSettled(agents: readonly AgentView[]): boolean {
  return agents.every(
    (a) => a.status === "ok" || a.status === "failed" || a.status === "not_run",
  );
}

/**
 * Which agents the page should start now (SPEC 6.1): pending advocates; and,
 * only when all 4 advocates are ok, pending judges. Agents already requested
 * from this page are left out, so a re-render never starts one twice.
 */
export function agentsToStart(
  agents: readonly AgentView[],
  requested: ReadonlySet<string>,
): AgentView["key"][] {
  const advocates = ADVOCATE_KEYS.map((key) =>
    agents.find((a) => a.key === key),
  );
  const toStart: AgentView["key"][] = [];
  for (const a of advocates) {
    if (a && a.status === "pending" && !requested.has(a.key)) {
      toStart.push(a.key);
    }
  }
  const advocatesAllOk = advocates.every((a) => a?.status === "ok");
  if (advocatesAllOk) {
    for (const a of agents) {
      if (a.role === "judge" && a.status === "pending" && !requested.has(a.key)) {
        toStart.push(a.key);
      }
    }
  }
  return toStart;
}

export type RunHeading = {
  /** "Running", "Complete — 3 separate rulings" or "Run failed". */
  label: string;
  /** Only for a failed run: which agents failed and why. */
  failures: { agent: string; reason: string }[];
};

export function runHeading(run: RunView, roster: Roster): RunHeading {
  if (run.status === "complete") {
    return { label: "Complete — 3 separate rulings", failures: [] };
  }
  if (run.status === "running") return { label: "Running", failures: [] };
  return {
    label: "Run failed",
    failures: run.agents
      .filter((a) => a.status === "failed")
      .map((a) => ({
        agent: shortName(roster, a.key),
        reason: a.error ?? "The agent failed for an unknown reason",
      })),
  };
}

/**
 * The past runs page shows runs still going on top (opening one picks it up
 * again), then complete runs, and keeps failed runs in a closed section below.
 * Each part keeps the order it was given (newest first).
 */
export function splitRunList(runs: readonly RunListItem[]): {
  running: RunListItem[];
  complete: RunListItem[];
  failed: RunListItem[];
} {
  return {
    running: runs.filter((r) => r.status === "running"),
    complete: runs.filter((r) => r.status === "complete"),
    failed: runs.filter((r) => r.status === "failed"),
  };
}

/** Short status for the list of past runs. */
export function runListStatus(status: RunView["status"]): string {
  if (status === "complete") return "Complete";
  if (status === "failed") return "Run failed";
  return "Running";
}

export function versionLine(version: Version, model: string | null): string {
  if (version === "seven-models") return VERSION_2_LINE;
  return `${VERSION_1_LINE}. Model: ${model ?? "not set"}`;
}

/** Version 2 names the requested model with each participant; version 1 does not. */
export function agentModelLine(
  version: Version,
  agent: Pick<AgentView, "modelRequested">,
): string | null {
  if (version !== "seven-models") return null;
  return `Model: ${agent.modelRequested ?? "not set"}`;
}

/** The model of the run in version 1: the same for all 7 agents. */
export function runModel(agents: readonly AgentView[]): string | null {
  return agents.find((a) => a.modelRequested)?.modelRequested ?? null;
}

export function versionName(version: Version): string {
  return version === "one-model" ? "Version 1" : "Version 2";
}

/** The Question from the charge sheet as submitted, or null if it cannot be read. */
export function questionOf(chargeSheet: string): string | null {
  const parsed = parseChargeSheet(chargeSheet);
  return parsed.ok ? parsed.sheet.question : null;
}

/** "2026-12-24 14:05 UTC": the same text on the server and in the browser. */
export function formatUtc(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export function durationSeconds(
  startedAt: string | null,
  finishedAt: string | null,
): number | null {
  if (!startedAt || !finishedAt) return null;
  const ms = Date.parse(finishedAt) - Date.parse(startedAt);
  return Number.isNaN(ms) ? null : Math.max(0, Math.round(ms / 100) / 10);
}

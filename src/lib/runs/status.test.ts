import { describe, expect, it } from "vitest";
import {
  deriveRunStatus,
  displayAgent,
  RUNNING_LIMIT_MS,
  STUCK_MESSAGE,
  type StatusInput,
  type StoredStatus,
} from "./status";

const KEYS = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
  "judge-a",
  "judge-b",
  "judge-c",
];
const NOW = Date.UTC(2026, 11, 24, 12, 0, 0);

function agents(
  overrides: Record<string, Partial<StatusInput>> = {},
  base: StoredStatus = "ok",
): StatusInput[] {
  return KEYS.map((agentKey) => ({
    agentKey,
    status: base,
    startedAt: null,
    error: null,
    ...overrides[agentKey],
  }));
}

describe("run status (FR-4.7)", () => {
  it("is complete only when all 7 are ok", () => {
    expect(deriveRunStatus(agents(), NOW)).toBe("complete");
  });
  it("is failed if any agent is failed, even when others are ok", () => {
    expect(
      deriveRunStatus(agents({ "judge-b": { status: "failed", error: "x" } }), NOW),
    ).toBe("failed");
  });
  it("is failed when an advocate failed and the judges are still pending", () => {
    const list = agents(
      { "grey-worm": { status: "failed", error: "x" } },
      "pending",
    );
    expect(deriveRunStatus(list, NOW)).toBe("failed");
  });
  it("is running while anything is pending or running and nothing failed", () => {
    expect(deriveRunStatus(agents({}, "pending"), NOW)).toBe("running");
    expect(
      deriveRunStatus(agents({ "judge-c": { status: "running", startedAt: new Date(NOW) } }), NOW),
    ).toBe("running");
  });
  it("is never complete with fewer than 7 agents", () => {
    expect(deriveRunStatus(agents().slice(0, 6), NOW)).toBe("running");
  });
});

describe("stuck agents (FR-4.6)", () => {
  const startedAgo = (ms: number) => new Date(NOW - ms);

  it("running for 5 minutes or less is still running", () => {
    const list = agents({
      "jon-snow": { status: "running", startedAt: startedAgo(RUNNING_LIMIT_MS) },
    });
    expect(displayAgent(list, "jon-snow", NOW).status).toBe("running");
  });

  it("running for more than 5 minutes is shown as failed with the stated reason", () => {
    const list = agents({
      "jon-snow": {
        status: "running",
        startedAt: startedAgo(RUNNING_LIMIT_MS + 1),
      },
    });
    expect(displayAgent(list, "jon-snow", NOW)).toEqual({
      status: "failed",
      error: STUCK_MESSAGE,
    });
    expect(STUCK_MESSAGE).toBe("Timed out: no result after 5 minutes");
    expect(deriveRunStatus(list, NOW)).toBe("failed");
  });
});

describe("not run (FR-2.5)", () => {
  it("shows pending judges as not run, naming the failed advocate", () => {
    const list = agents(
      { "tyrion-lannister": { status: "failed", error: "x" } },
      "pending",
    );
    const shown = displayAgent(list, "judge-b", NOW);
    expect(shown).toEqual({
      status: "not_run",
      error: null,
      becauseAdvocate: "tyrion-lannister",
    });
  });

  it("does not hide a judge that already finished", () => {
    const list = agents({
      "grey-worm": { status: "failed", error: "x" },
    });
    expect(displayAgent(list, "judge-a", NOW).status).toBe("ok");
  });

  it("pending advocates are never shown as not run", () => {
    const list = agents({ "jon-snow": { status: "failed", error: "x" } }, "pending");
    expect(displayAgent(list, "grey-worm", NOW).status).toBe("pending");
  });

  it("judges are pending, not not-run, while all advocates are fine", () => {
    const list = agents({}, "pending");
    expect(displayAgent(list, "judge-a", NOW).status).toBe("pending");
  });
});

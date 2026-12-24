import { describe, expect, it } from "vitest";
import {
  BUSY_NOTE,
  RETRY_NOTE,
  describeAgent,
  elapsedSeconds,
  judgesInOrder,
} from "./agent-state";
import { ADVOCATE_OUTPUT, agent, agents, judgeOutput } from "./test-data";

const NOW = Date.parse("2026-12-24T12:00:30.000Z");
const STARTED = "2026-12-24T12:00:00.000Z";

describe("describeAgent: every row of SPEC 7.4", () => {
  it("shows Waiting for an advocate that has not started", () => {
    expect(describeAgent(agent("jon-snow"), NOW)).toEqual({
      kind: "waiting",
      text: "Waiting",
    });
  });

  it("shows Waiting for the advocates for a pending judge", () => {
    expect(describeAgent(agent("judge-a"), NOW)).toEqual({
      kind: "waiting",
      text: "Waiting for the advocates",
    });
  });

  it("shows Arguing… with elapsed seconds for a running advocate", () => {
    const state = describeAgent(
      agent("grey-worm", { status: "running", startedAt: STARTED, attempts: 1 }),
      NOW,
    );
    expect(state).toEqual({
      kind: "running",
      text: "Arguing…",
      elapsedSeconds: 30,
      notes: [],
    });
  });

  it("shows Deliberating… with elapsed seconds for a running judge", () => {
    const state = describeAgent(
      agent("judge-c", { status: "running", startedAt: STARTED, attempts: 1 }),
      NOW,
    );
    expect(state).toMatchObject({ text: "Deliberating…", elapsedSeconds: 30 });
  });

  it("says when a retry is happening", () => {
    const state = describeAgent(
      agent("jon-snow", { status: "running", startedAt: STARTED, attempts: 2 }),
      NOW,
    );
    expect(state).toMatchObject({ kind: "running", notes: [RETRY_NOTE] });
    expect(RETRY_NOTE).toBe("Retrying: the first answer broke the format");
  });

  it("says when the provider is busy", () => {
    const state = describeAgent(
      agent("judge-b", {
        status: "running",
        startedAt: STARTED,
        attempts: 1,
        busyWaits: 1,
      }),
      NOW,
    );
    expect(state).toMatchObject({ kind: "running", notes: [BUSY_NOTE] });
    expect(BUSY_NOTE).toBe("The model is busy. Waiting to ask again.");
  });

  it("shows an advocate's output when it is ok", () => {
    const state = describeAgent(
      agent("tyrion-lannister", { status: "ok", output: ADVOCATE_OUTPUT }),
      NOW,
    );
    expect(state.kind).toBe("advocate_ok");
  });

  it("shows a judge's ruling when it is ok", () => {
    const state = describeAgent(
      agent("judge-a", { status: "ok", output: judgeOutput("NOT JUSTIFIED") }),
      NOW,
    );
    expect(state).toMatchObject({
      kind: "judge_ok",
      output: { verdict: "NOT JUSTIFIED" },
    });
  });

  it("shows the plain error for a failed agent", () => {
    const state = describeAgent(
      agent("judge-b", { status: "failed", error: "The model is down" }),
      NOW,
    );
    expect(state).toEqual({ kind: "failed", reason: "The model is down" });
  });

  it("names the failed advocate for a judge that was not run", () => {
    const state = describeAgent(
      agent("judge-a", {
        status: "not_run",
        notRunBecauseAdvocate: { key: "grey-worm", name: "Grey Worm" },
      }),
      NOW,
    );
    expect(state).toEqual({
      kind: "not_run",
      text: "Not run: advocate Grey Worm failed",
    });
  });
});

describe("a failed agent never yields a verdict", () => {
  it("ignores any output on a failed judge", () => {
    const state = describeAgent(
      agent("judge-a", {
        status: "failed",
        error: "Output broke the format",
        output: judgeOutput("JUSTIFIED"),
      }),
      NOW,
    );
    expect(state.kind).toBe("failed");
    expect(JSON.stringify(state)).not.toContain("JUSTIFIED");
  });

  it("ignores any output on a judge that was not run", () => {
    const state = describeAgent(
      agent("judge-a", {
        status: "not_run",
        output: judgeOutput("JUSTIFIED"),
        notRunBecauseAdvocate: { key: "jon-snow", name: "Jon Snow" },
      }),
      NOW,
    );
    expect(state.kind).toBe("not_run");
    expect(JSON.stringify(state)).not.toContain("JUSTIFIED");
  });

  it("ignores any output on a judge that is still waiting or running", () => {
    for (const status of ["pending", "running"] as const) {
      const state = describeAgent(
        agent("judge-a", { status, output: judgeOutput("JUSTIFIED") }),
        NOW,
      );
      expect(JSON.stringify(state)).not.toContain("JUSTIFIED");
    }
  });

  it("shows failed, not a verdict, when an ok judge has an unreadable output", () => {
    for (const output of [
      null,
      {},
      judgeOutput("Justified"),
      judgeOutput("UNDECIDED"),
    ]) {
      const state = describeAgent(agent("judge-a", { status: "ok", output }), NOW);
      expect(state.kind).toBe("failed");
    }
  });

  it("shows failed when an ok advocate has an unreadable output", () => {
    const state = describeAgent(
      agent("jon-snow", { status: "ok", output: { position: "x" } }),
      NOW,
    );
    expect(state.kind).toBe("failed");
  });

  it("gives a reason even when none was stored", () => {
    const state = describeAgent(agent("judge-a", { status: "failed" }), NOW);
    expect(state).toMatchObject({ kind: "failed" });
    if (state.kind === "failed") expect(state.reason).not.toBe("");
  });
});

describe("judgesInOrder", () => {
  it("is always A, B, C, whatever order the data arrives in", () => {
    const all = agents();
    const shuffled = [
      all[6], // judge-c
      all[0],
      all[4], // judge-a
      all[2],
      all[5], // judge-b
      all[1],
      all[3],
    ];
    expect(judgesInOrder(shuffled).map((a) => a.key)).toEqual([
      "judge-a",
      "judge-b",
      "judge-c",
    ]);
  });

  it("is not changed by the verdicts", () => {
    const list = agents({
      "judge-a": { status: "ok", output: judgeOutput("NOT JUSTIFIED") },
      "judge-b": { status: "ok", output: judgeOutput("JUSTIFIED") },
      "judge-c": { status: "ok", output: judgeOutput("NOT JUSTIFIED") },
    });
    expect(judgesInOrder([...list].reverse()).map((a) => a.key)).toEqual([
      "judge-a",
      "judge-b",
      "judge-c",
    ]);
  });
});

describe("elapsedSeconds", () => {
  it("counts whole seconds and never goes below zero", () => {
    expect(elapsedSeconds(STARTED, NOW)).toBe(30);
    expect(elapsedSeconds(STARTED, Date.parse(STARTED) - 5000)).toBe(0);
    expect(elapsedSeconds(null, NOW)).toBeNull();
  });
});

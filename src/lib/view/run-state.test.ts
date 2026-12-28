import { describe, expect, it } from "vitest";
import { loadChargeSheetText } from "../assets/load";
import { RULINGS_NOTE } from "./text";
import {
  agentsToStart,
  formatUtc,
  isSettled,
  questionOf,
  runHeading,
  runListStatus,
  splitRunList,
  agentModelLine,
  runModel,
  versionLine,
} from "./run-state";
import { ADVOCATE_OUTPUT, ROSTER, agents, judgeOutput, run } from "./test-data";

const ADVOCATES_OK = {
  "jon-snow": { status: "ok", output: ADVOCATE_OUTPUT },
  "tyrion-lannister": { status: "ok", output: ADVOCATE_OUTPUT },
  "daenerys-targaryen": { status: "ok", output: ADVOCATE_OUTPUT },
  "grey-worm": { status: "ok", output: ADVOCATE_OUTPUT },
} as const;

describe("runHeading", () => {
  it("says Running", () => {
    expect(runHeading(run(agents(), "running"), ROSTER)).toEqual({
      label: "Running",
      failures: [],
    });
  });

  it("says Complete — 3 separate rulings", () => {
    expect(runHeading(run(agents(), "complete"), ROSTER).label).toBe(
      "Complete — 3 separate rulings",
    );
  });

  it("says Run failed and names which agent failed and why", () => {
    const list = agents({
      "grey-worm": { status: "failed", error: "The model is down" },
      "judge-b": { status: "failed", error: "Output broke the format" },
    });
    expect(runHeading(run(list, "failed"), ROSTER)).toEqual({
      label: "Run failed",
      failures: [
        { agent: "Grey Worm", reason: "The model is down" },
        { agent: "Judge B", reason: "Output broke the format" },
      ],
    });
  });
});

describe("no text that counts or combines", () => {
  it("has none of the forbidden words in the status wording", () => {
    const texts = [
      RULINGS_NOTE,
      runHeading(run(agents(), "running"), ROSTER).label,
      runHeading(run(agents(), "complete"), ROSTER).label,
      runHeading(run(agents(), "failed"), ROSTER).label,
      runListStatus("complete"),
      runListStatus("failed"),
      runListStatus("running"),
    ].join(" ");
    expect(texts).not.toMatch(/majority|overall|consensus|tally|average|\d of 3/i);
  });

  it("uses the line from FR-5.3 word for word", () => {
    expect(RULINGS_NOTE).toBe(
      "These are three separate rulings. They are not combined. The final judgment is yours.",
    );
  });
});

describe("agentsToStart", () => {
  const none = new Set<string>();

  it("starts all 4 pending advocates and no judge at first", () => {
    expect(agentsToStart(agents(), none)).toEqual([
      "jon-snow",
      "tyrion-lannister",
      "daenerys-targaryen",
      "grey-worm",
    ]);
  });

  it("does not start an advocate that was already requested", () => {
    expect(agentsToStart(agents(), new Set(["jon-snow", "grey-worm"]))).toEqual([
      "tyrion-lannister",
      "daenerys-targaryen",
    ]);
  });

  it("starts nothing twice: a second call with the first result marked gives nothing", () => {
    const first = agentsToStart(agents(), none);
    expect(agentsToStart(agents(), new Set(first))).toEqual([]);
  });

  it("does not start judges while an advocate is running or pending", () => {
    const list = agents({
      "jon-snow": { status: "ok" },
      "tyrion-lannister": { status: "ok" },
      "daenerys-targaryen": { status: "ok" },
      "grey-worm": { status: "running" },
    });
    expect(agentsToStart(list, none)).toEqual([]);
  });

  it("starts all 3 pending judges when all 4 advocates are ok", () => {
    expect(agentsToStart(agents(ADVOCATES_OK), none)).toEqual([
      "judge-a",
      "judge-b",
      "judge-c",
    ]);
  });

  it("leaves judges that are running or finished alone", () => {
    const list = agents({
      ...ADVOCATES_OK,
      "judge-a": { status: "running" },
      "judge-b": { status: "ok", output: judgeOutput("JUSTIFIED") },
    });
    expect(agentsToStart(list, none)).toEqual(["judge-c"]);
  });

  it("does not start judges when an advocate failed", () => {
    const list = agents({
      ...ADVOCATES_OK,
      "grey-worm": { status: "failed", error: "x" },
    });
    expect(agentsToStart(list, none)).toEqual([]);
  });

  it("resumes: a reopened run starts only what is still pending", () => {
    const list = agents({
      "jon-snow": { status: "ok" },
      "tyrion-lannister": { status: "ok" },
    });
    expect(agentsToStart(list, none)).toEqual([
      "daenerys-targaryen",
      "grey-worm",
    ]);
  });
});

describe("isSettled", () => {
  it("is false while anything is pending or running", () => {
    expect(isSettled(agents())).toBe(false);
    expect(
      isSettled(agents({ "jon-snow": { status: "running" } })),
    ).toBe(false);
  });

  it("is true when all are ok, failed or not run", () => {
    const list = agents({
      ...ADVOCATES_OK,
      "judge-a": { status: "ok" },
      "judge-b": { status: "failed", error: "x" },
      "judge-c": { status: "not_run" },
    });
    expect(isSettled(list)).toBe(true);
  });
});

describe("versionLine and runModel", () => {
  it("names version 1 and the model", () => {
    expect(versionLine("one-model", "vendor/model")).toBe(
      "Version 1: one LLM plays all 7 participants. Model: vendor/model",
    );
    expect(runModel(agents())).toBe("test/model");
  });

  it("uses the same words as the home page for version 2, with no run-wide model", () => {
    expect(versionLine("seven-models", "ignored")).toBe(
      "Version 2: 7 LLMs, one for each participant",
    );
  });

  it("names the requested model with each agent in version 2 only", () => {
    const a = agents({ "judge-a": { modelRequested: "deepseek/x" } });
    const judge = a.find((x) => x.key === "judge-a")!;
    expect(agentModelLine("seven-models", judge)).toBe("Model: deepseek/x");
    expect(agentModelLine("one-model", judge)).toBeNull();
    expect(
      agentModelLine("seven-models", { modelRequested: null }),
    ).toBe("Model: not set");
  });

  it("does not invent a model name", () => {
    expect(versionLine("one-model", null)).toContain("Model: not set");
  });
});

describe("questionOf and formatUtc", () => {
  it("reads the Question from TRB-JS-001", () => {
    const question = questionOf(loadChargeSheetText("TRB-JS-001"));
    expect(question).toBeTruthy();
  });

  it("returns null for text that is not a charge sheet", () => {
    expect(questionOf("hello")).toBeNull();
  });

  it("formats a date the same way everywhere", () => {
    expect(formatUtc("2026-12-24T14:05:30.000Z")).toBe("2026-12-24 14:05 UTC");
  });
});

describe("splitRunList", () => {
  const item = (id: string, status: "complete" | "failed" | "running") => ({
    id,
    createdAt: "2026-12-28T10:00:00.000Z",
    caseId: "TRB-JS-001",
    version: "one-model" as const,
    status,
    verdicts: null,
  });

  it("splits runs into running, complete and failed, keeping their order", () => {
    const { running, complete, failed } = splitRunList([
      item("a", "complete"),
      item("b", "failed"),
      item("c", "running"),
      item("d", "complete"),
      item("e", "failed"),
    ]);
    expect(running.map((r) => r.id)).toEqual(["c"]);
    expect(complete.map((r) => r.id)).toEqual(["a", "d"]);
    expect(failed.map((r) => r.id)).toEqual(["b", "e"]);
  });

  it("returns two empty lists for no runs", () => {
    expect(splitRunList([])).toEqual({ running: [], complete: [], failed: [] });
  });
});

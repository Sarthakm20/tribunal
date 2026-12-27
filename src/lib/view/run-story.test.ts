import { describe, expect, it } from "vitest";
import {
  RECORD_INDEX,
  STORY,
  canGoNext,
  nextLabel,
  opinionCount,
} from "./run-story";
import { ADVOCATE_OUTPUT, ROSTER, agents, judgeOutput } from "./test-data";

describe("STORY", () => {
  it("is the preparing page, the 4 advocates, judges A, B, C, then the record", () => {
    expect(STORY.map((s) => ("key" in s ? s.key : s.kind))).toEqual([
      "preparing",
      "jon-snow",
      "tyrion-lannister",
      "daenerys-targaryen",
      "grey-worm",
      "judge-a",
      "judge-b",
      "judge-c",
      "record",
    ]);
    expect(RECORD_INDEX).toBe(8);
  });
});

describe("canGoNext", () => {
  it("waits on the preparing page until Jon Snow has answered", () => {
    expect(canGoNext(0, agents())).toBe(false);
    expect(canGoNext(0, agents({ "jon-snow": { status: "running" } }))).toBe(
      false,
    );
    expect(
      canGoNext(
        0,
        agents({ "jon-snow": { status: "ok", output: ADVOCATE_OUTPUT } }),
      ),
    ).toBe(true);
  });

  it("opens the next page when that agent failed or will not run", () => {
    expect(
      canGoNext(1, agents({ "tyrion-lannister": { status: "failed" } })),
    ).toBe(true);
    expect(canGoNext(4, agents({ "judge-a": { status: "not_run" } }))).toBe(
      true,
    );
  });

  it("waits on Grey Worm's page until Judge A has ruled", () => {
    expect(canGoNext(4, agents({ "judge-a": { status: "running" } }))).toBe(
      false,
    );
    expect(
      canGoNext(
        4,
        agents({
          "judge-a": { status: "ok", output: judgeOutput("JUSTIFIED") },
        }),
      ),
    ).toBe(true);
  });

  it("always opens the record from Judge C's page, and nothing after it", () => {
    expect(canGoNext(7, agents())).toBe(true);
    expect(canGoNext(RECORD_INDEX, agents())).toBe(false);
  });
});

describe("nextLabel", () => {
  it("names who the reader is waiting for", () => {
    expect(nextLabel(0, agents(), ROSTER)).toBe("Jon Snow is still preparing…");
    expect(nextLabel(4, agents(), ROSTER)).toBe(
      "Judge A is still deliberating…",
    );
  });

  it("names where Next goes once it is open", () => {
    const ready = agents({
      "jon-snow": { status: "ok", output: ADVOCATE_OUTPUT },
      "tyrion-lannister": { status: "ok", output: ADVOCATE_OUTPUT },
    });
    expect(nextLabel(0, ready, ROSTER)).toBe("Hear Jon Snow");
    expect(nextLabel(1, ready, ROSTER)).toBe("Next: Tyrion Lannister");
    expect(nextLabel(7, ready, ROSTER)).toBe("See the full record");
  });
});

describe("opinionCount", () => {
  it("counts the 7 opinion pages only", () => {
    expect(opinionCount(0)).toBeNull();
    expect(opinionCount(1)).toBe("Opinion 1 of 7");
    expect(opinionCount(7)).toBe("Opinion 7 of 7");
    expect(opinionCount(RECORD_INDEX)).toBeNull();
  });
});

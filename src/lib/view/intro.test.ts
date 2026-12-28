import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ADVOCATE_KEYS, JUDGE_KEYS } from "../assets/keys";
import { INTRO } from "./intro";
import {
  INITIAL_FLOW,
  entryLength,
  entryText,
  flowReducer,
  boxClickContinues,
  progressLabel,
  speakersInOrder,
  visibleText,
  type Flow,
} from "./intro-flow";

describe("the introduction script", () => {
  it("has 9 entries in the agreed order", () => {
    expect(INTRO.map((e) => e.speaker)).toEqual([
      "herald",
      "jon-snow",
      "tyrion-lannister",
      "daenerys-targaryen",
      "grey-worm",
      "judge-a",
      "judge-b",
      "judge-c",
      "herald",
    ]);
  });

  it("lets each of the 7 agent keys speak exactly once", () => {
    const keys = [...ADVOCATE_KEYS, ...JUDGE_KEYS];
    for (const key of keys) {
      expect(INTRO.filter((e) => e.speaker === key)).toHaveLength(1);
    }
    expect(INTRO.filter((e) => e.speaker !== "herald")).toHaveLength(7);
  });

  it("has a name, a role and at least one line for every entry", () => {
    for (const entry of INTRO) {
      expect(entry.name.trim()).not.toBe("");
      expect(entry.role.trim()).not.toBe("");
      expect(entry.lines.length).toBeGreaterThan(0);
    }
  });

  it("contains neither verdict value", () => {
    const text = JSON.stringify(INTRO);
    expect(text).not.toContain("NOT JUSTIFIED");
    expect(text).not.toContain("JUSTIFIED");
  });

  it("is not imported by any file in src/lib/prompts or src/lib/runs", () => {
    const root = join(__dirname, "..");
    const offenders: string[] = [];
    function walk(dir: string) {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.tsx?$/.test(name)) {
          const source = readFileSync(path, "utf8");
          if (/\/intro(-flow)?["']/.test(source)) {
            offenders.push(path);
          }
        }
      }
    }
    walk(join(root, "prompts"));
    walk(join(root, "runs"));
    expect(offenders).toEqual([]);
  });
});

describe("the home page steps", () => {
  const instant = false;

  it("starts on the title and enters the first entry with nothing shown", () => {
    expect(INITIAL_FLOW.step).toBe("title");
    expect(flowReducer(INITIAL_FLOW, { type: "enter", instant })).toEqual({
      step: "intro",
      index: 0,
      revealed: 0,
    });
  });

  it("shows the whole line on the first Continue and moves on at the second", () => {
    let flow = flowReducer(INITIAL_FLOW, { type: "enter", instant });
    flow = flowReducer(flow, { type: "tick", amount: 5 });
    expect(flow.revealed).toBe(5);

    flow = flowReducer(flow, { type: "continue", instant });
    expect(flow.index).toBe(0);
    expect(flow.revealed).toBe(entryLength(0));

    flow = flowReducer(flow, { type: "continue", instant });
    expect(flow.index).toBe(1);
    expect(flow.revealed).toBe(0);
  });

  it("never reveals past the end of the text", () => {
    let flow = flowReducer(INITIAL_FLOW, { type: "enter", instant });
    flow = flowReducer(flow, { type: "tick", amount: 100000 });
    expect(flow.revealed).toBe(entryLength(0));
  });

  it("reaches the choice after the last entry", () => {
    const last = INTRO.length - 1;
    const flow: Flow = { step: "intro", index: last, revealed: entryLength(last) };
    expect(flowReducer(flow, { type: "continue", instant }).step).toBe("choice");
  });

  it("goes back to the earlier entry in full, and back to the title from the first", () => {
    const flow: Flow = { step: "intro", index: 3, revealed: 2 };
    expect(flowReducer(flow, { type: "back" })).toEqual({
      step: "intro",
      index: 2,
      revealed: entryLength(2),
    });
    const first: Flow = { step: "intro", index: 0, revealed: 4 };
    expect(flowReducer(first, { type: "back" })).toEqual(INITIAL_FLOW);
  });

  it("skips to the choice from the title and from any entry", () => {
    expect(flowReducer(INITIAL_FLOW, { type: "skip" }).step).toBe("choice");
    const flow: Flow = { step: "intro", index: 4, revealed: 3 };
    expect(flowReducer(flow, { type: "skip" }).step).toBe("choice");
  });

  it("goes back to the title screen from any step (the top bar's name)", () => {
    const intro: Flow = { step: "intro", index: 4, revealed: 3 };
    expect(flowReducer(intro, { type: "home" })).toEqual(INITIAL_FLOW);
    const choice: Flow = { step: "choice", index: 8, revealed: 50 };
    expect(flowReducer(choice, { type: "home" })).toEqual(INITIAL_FLOW);
  });

  it("starts the introduction again from the choice", () => {
    const flow: Flow = { step: "choice", index: 8, revealed: 50 };
    expect(flowReducer(flow, { type: "again", instant })).toEqual({
      step: "intro",
      index: 0,
      revealed: 0,
    });
  });

  it("shows every entry in full at once when motion is reduced", () => {
    const flow = flowReducer(INITIAL_FLOW, { type: "enter", instant: true });
    expect(flow.revealed).toBe(entryLength(0));
    const next = flowReducer(flow, { type: "continue", instant: true });
    expect(next.index).toBe(1);
    expect(next.revealed).toBe(entryLength(1));
  });

  it("ignores typing and Continue outside the introduction", () => {
    const choice: Flow = { step: "choice", index: 8, revealed: 0 };
    expect(flowReducer(choice, { type: "tick", amount: 3 })).toBe(choice);
    expect(flowReducer(choice, { type: "continue", instant })).toBe(choice);
    expect(flowReducer(INITIAL_FLOW, { type: "back" })).toBe(INITIAL_FLOW);
  });
});

describe("a click on the dialogue box", () => {
  const instant = false;

  it("is Continue: completes a half-typed line, then moves on", () => {
    let flow = flowReducer(INITIAL_FLOW, { type: "enter", instant });
    flow = flowReducer(flow, { type: "tick", amount: 4 });
    expect(boxClickContinues(false, "")).toBe(true);

    flow = flowReducer(flow, { type: "continue", instant }); // first click
    expect(flow.index).toBe(0);
    expect(flow.revealed).toBe(entryLength(0));

    flow = flowReducer(flow, { type: "continue", instant }); // second click
    expect(flow.index).toBe(1);
  });

  it("does nothing when it lands on a button or link inside the box", () => {
    expect(boxClickContinues(true, "")).toBe(false);
  });

  it("does nothing while text is selected", () => {
    expect(boxClickContinues(false, "After the fall")).toBe(false);
    expect(boxClickContinues(false, "   ")).toBe(true);
  });
});

describe("helpers", () => {
  it("writes progress as '3 of 9'", () => {
    expect(progressLabel(2)).toBe("3 of 9");
    expect(progressLabel(0)).toBe("1 of 9");
  });

  it("joins an entry's lines with a newline", () => {
    expect(entryText(1)).toBe(INTRO[1].lines.join("\n"));
  });

  it("slices the visible text and tolerates out-of-range counts", () => {
    expect(visibleText("abcdef", 3)).toBe("abc");
    expect(visibleText("abc", 99)).toBe("abc");
    expect(visibleText("abc", -2)).toBe("");
  });

  it("lists the 8 speakers once each, in order", () => {
    const row = speakersInOrder();
    expect(row).toHaveLength(8);
    expect(row[0]).toBe("herald");
    expect(row[7]).toBe("judge-c");
  });
});

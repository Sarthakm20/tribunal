import { describe, expect, it } from "vitest";
import {
  ADVOCATE_KEYS,
  type AdvocateKey,
  loadAdvocates,
  loadChargeSheetText,
  loadJudges,
  loadOutputFormat,
} from "../assets/load";
import type { AdvocateOutput } from "../schemas/advocate";
import type { JudgeOutput } from "../schemas/judge";
import { ADVOCATE_LABELS, buildJudgeMessages } from "./judge";
import {
  JUDGE_INSTRUCTIONS,
  JUDGE_JSON_SHAPE,
  SHARED_INSTRUCTIONS,
} from "./instructions";

const judges = loadJudges();
const chargeSheetText = loadChargeSheetText("TRB-JS-001");
const format = loadOutputFormat("judge");

function fakeArgument(key: AdvocateKey): AdvocateOutput {
  const m = (field: string) => `MARK-${key}-${field}`;
  return {
    position: m("position"),
    points: [1, 2, 3].map((i) => ({
      point: m(`point${i}`),
      facts: m(`facts${i}`),
    })) as AdvocateOutput["points"],
    strongest_point_against: {
      statement: m("against-statement"),
      answer: m("against-answer"),
    },
    doubt: m("doubt"),
    closing: m("closing"),
  };
}

const args = Object.fromEntries(
  ADVOCATE_KEYS.map((k) => [k, fakeArgument(k)]),
) as Record<AdvocateKey, AdvocateOutput>;

function fakeJudgeOutput(tag: string): JudgeOutput {
  return {
    verdict: "NOT JUSTIFIED",
    main_principle: `JUDGEMARK-${tag}-principle`,
    reasons: [
      { reason: `JUDGEMARK-${tag}-reason1`, facts: `JUDGEMARK-${tag}-facts1` },
      { reason: `JUDGEMARK-${tag}-reason2`, facts: `JUDGEMARK-${tag}-facts2` },
    ],
    strongest_objection: {
      statement: `JUDGEMARK-${tag}-objection`,
      answer: `JUDGEMARK-${tag}-answer`,
    },
    doubt: `JUDGEMARK-${tag}-doubt`,
  };
}

const build = (i: number) =>
  buildJudgeMessages({
    profile: judges[i],
    chargeSheetText,
    arguments: args,
    format,
  });

describe("buildJudgeMessages", () => {
  it("returns exactly one system and one user message", () => {
    for (let i = 0; i < 3; i++) {
      expect(build(i).map((m) => m.role)).toEqual(["system", "user"]);
    }
  });

  it("contains the judge's own profile, instructions, charge sheet, format and JSON shape", () => {
    for (let i = 0; i < 3; i++) {
      const [system, user] = build(i);
      expect(system.content).toContain(judges[i].body);
      expect(system.content).toContain(SHARED_INSTRUCTIONS);
      expect(system.content).toContain(JUDGE_INSTRUCTIONS);
      expect(user.content).toContain(chargeSheetText);
      expect(user.content).toContain(format);
      expect(user.content).toContain(JUDGE_JSON_SHAPE);
    }
  });

  it("shows every field of all 4 arguments, in the fixed order, labelled with name and side", () => {
    const [, user] = build(0);
    let last = -1;
    for (const key of ADVOCATE_KEYS) {
      const label = ADVOCATE_LABELS[key];
      const heading = user.content.indexOf(`## ${label.name} (${label.side})`);
      expect(heading).toBeGreaterThan(last);
      last = heading;
      const fields = [
        "position",
        "point1",
        "facts1",
        "point2",
        "facts2",
        "point3",
        "facts3",
        "against-statement",
        "against-answer",
        "doubt",
        "closing",
      ];
      for (const f of fields) {
        const at = user.content.indexOf(`MARK-${key}-${f}`);
        expect(at, `${key} ${f}`).toBeGreaterThan(last);
        last = at;
      }
    }
  });

  it("labels match the profile headers in assets/", () => {
    for (const a of loadAdvocates()) {
      expect(ADVOCATE_LABELS[a.key]).toEqual({ name: a.name, side: a.side });
    }
  });

  it("contains no other judge's profile body", () => {
    for (let i = 0; i < 3; i++) {
      const all = build(i).map((m) => m.content).join("\n");
      judges.forEach((other, j) => {
        if (j !== i) expect(all).not.toContain(other.body);
      });
    }
  });

  it("never contains marker strings from the other judges' outputs", () => {
    const outputs = { a: fakeJudgeOutput("a"), b: fakeJudgeOutput("b"), c: fakeJudgeOutput("c") };
    for (let i = 0; i < 3; i++) {
      const all = build(i).map((m) => m.content).join("\n");
      expect(all).not.toContain("JUDGEMARK");
      expect(Object.keys(outputs)).toHaveLength(3);
    }
  });

  it("has no input through which a judge output could arrive", () => {
    const withExtra = buildJudgeMessages({
      profile: judges[0],
      chargeSheetText,
      arguments: args,
      format,
      // @ts-expect-error judge outputs are not an accepted input
      judgeOutputs: { "judge-b": fakeJudgeOutput("b") },
    });
    expect(withExtra.map((m) => m.content).join("\n")).not.toContain("JUDGEMARK");
  });

  it("gives identical results for judge B before or after judge A", () => {
    const bFirst = build(1);
    const a = build(0);
    const bAfter = build(1);
    expect(bAfter).toEqual(bFirst);
    expect(build(0)).toEqual(a);
  });

  it("throws a plain error when an argument is missing at runtime", () => {
    const missing = { ...args } as Partial<Record<AdvocateKey, AdvocateOutput>>;
    delete missing["grey-worm"];
    expect(() =>
      buildJudgeMessages({
        profile: judges[0],
        chargeSheetText,
        arguments: missing as Record<AdvocateKey, AdvocateOutput>,
        format,
      }),
    ).toThrow("the argument from Grey Worm is missing");
  });

  it("shows both verdict values in the JSON shape and offers neither as the example answer", () => {
    expect(JUDGE_JSON_SHAPE).toContain("JUSTIFIED or NOT JUSTIFIED");
    expect(JUDGE_JSON_SHAPE).not.toMatch(/"verdict":\s*"(NOT )?JUSTIFIED"/);
  });
});

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ADVOCATE_KEYS,
  JUDGE_KEYS,
  loadAdvocates,
  loadChargeSheetText,
  loadJudges,
  loadOutputFormat,
} from "./load";

const asset = (...p: string[]) =>
  readFileSync(path.join(process.cwd(), "assets", ...p), "utf8");

describe("loadAdvocates", () => {
  it("returns the 4 advocates in order with the right side", () => {
    const advocates = loadAdvocates();
    expect(advocates.map((a) => a.key)).toEqual([...ADVOCATE_KEYS]);
    expect(advocates.map((a) => a.side)).toEqual([
      "defence",
      "defence",
      "prosecution",
      "prosecution",
    ]);
    expect(advocates[0].name).toBe("Jon Snow");
    expect(advocates[0].speaksFor).toBe("himself");
    expect(advocates[0].title).toBe("The reluctant protector");
  });
});

describe("loadJudges", () => {
  it("returns the 3 judges in order", () => {
    const judges = loadJudges();
    expect(judges.map((j) => j.key)).toEqual([...JUDGE_KEYS]);
    expect(judges.map((j) => j.basedOn)).toEqual(["Kant", "Mill", "Arendt"]);
  });
});

describe("profile bodies", () => {
  it("do not start with --- or contain header lines", () => {
    for (const p of [...loadAdvocates(), ...loadJudges()]) {
      expect(p.body.startsWith("---")).toBe(false);
      expect(p.body).not.toMatch(/^key:/m);
      expect(p.body).not.toMatch(/^name:/m);
    }
  });

  it("are the file text after the header, unchanged", () => {
    const body = loadAdvocates()[0].body;
    expect(asset("advocates", "jon-snow.md").endsWith(body)).toBe(true);
    expect(body).toContain("# Jon Snow");
  });
});

describe("other assets", () => {
  it("loads the charge sheet exactly", () => {
    expect(loadChargeSheetText("TRB-JS-001")).toBe(
      asset("charge-sheets", "TRB-JS-001.md"),
    );
  });

  it("rejects a case ID that is not a plain name", () => {
    expect(() => loadChargeSheetText("../SPEC")).toThrow("Invalid case ID");
  });

  it("names the file when it is missing", () => {
    expect(() => loadChargeSheetText("NOPE-000")).toThrow(
      "assets/charge-sheets/NOPE-000.md",
    );
  });

  it("loads both output formats exactly", () => {
    expect(loadOutputFormat("advocate")).toBe(
      asset("formats", "advocate-output.md"),
    );
    expect(loadOutputFormat("judge")).toBe(asset("formats", "judge-output.md"));
  });
});

import { describe, expect, it } from "vitest";
import { advocateOutputSchema } from "./advocate";
import { judgeOutputSchema } from "./judge";
import { parseAgentOutput } from "./parse-output";

const reason = { reason: "A reason", facts: "Some facts" };
const judge = {
  verdict: "NOT JUSTIFIED",
  main_principle: "Principle",
  reasons: [reason, reason],
  strongest_objection: { statement: "Objection", answer: "Answer" },
  doubt: "One doubt",
};
const json = JSON.stringify(judge);

describe("parseAgentOutput", () => {
  it("accepts plain JSON", () => {
    const r = parseAgentOutput(json, judgeOutputSchema);
    expect(r).toEqual({ ok: true, value: judge });
  });

  it("strips one json code fence", () => {
    const r = parseAgentOutput("```json\n" + json + "\n```", judgeOutputSchema);
    expect(r.ok).toBe(true);
  });

  it("strips one plain code fence", () => {
    const r = parseAgentOutput("```\n" + json + "\n```\n", judgeOutputSchema);
    expect(r.ok).toBe(true);
  });

  it("does not pull JSON out of prose", () => {
    const r = parseAgentOutput(`Here is my ruling: ${json}`, judgeOutputSchema);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toMatch(/^Output is not valid JSON/);
      expect(r.error).toContain("no text before it");
    }
  });

  it("says where an extra closing brace ends the object early", () => {
    // The slip Grey Worm's model made twice on Dec 27: an extra } after "doubt".
    const raw = [
      "{",
      '  "verdict": "NOT JUSTIFIED",',
      '  "doubt": "One doubt"',
      "  },",
      '  "closing": "The end."',
      "}",
    ].join("\n");
    const r = parseAgentOutput(raw, judgeOutputSchema);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toContain("Output is not valid JSON at line 4, column 4");
      expect(r.error).toContain('("},")');
      expect(r.error).toContain("extra closing } or ]");
    }
  });

  it("says when the answer stops before the JSON is complete", () => {
    const r = parseAgentOutput('{"verdict": "JUSTI', judgeOutputSchema);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("stops before the JSON is complete");
  });

  it("reports empty input", () => {
    expect(parseAgentOutput("  \n", judgeOutputSchema)).toEqual({
      ok: false,
      error: "Output was empty",
    });
    expect(parseAgentOutput("```json\n```", judgeOutputSchema)).toEqual({
      ok: false,
      error: "Output was empty",
    });
  });

  it("names the failing field paths", () => {
    const bad = { ...judge, verdict: "Justified", reasons: [reason] };
    const r = parseAgentOutput(JSON.stringify(bad), judgeOutputSchema);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toBe(
      'Output broke the format: verdict: must be "JUSTIFIED" or "NOT JUSTIFIED"; reasons: needs at least 2 items, got 1',
    );
  });

  it("names a word-count problem and a missing field", () => {
    const bad = {
      position: "p",
      points: [1, 2, 3].map(() => ({ point: "a", facts: "b" })),
      strongest_point_against: { statement: "s", answer: "a" },
      closing: Array.from({ length: 121 }, () => "w").join(" "),
    };
    const r = parseAgentOutput(JSON.stringify(bad), advocateOutputSchema);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toContain("closing: must be 120 words or fewer, got 121");
    expect(r.error).toContain("doubt: is required");
  });
});

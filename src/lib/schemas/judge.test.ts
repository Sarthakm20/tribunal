import { describe, expect, it } from "vitest";
import { judgeOutputSchema } from "./judge";

const reason = { reason: "A reason", facts: "Some facts" };
const valid = {
  verdict: "JUSTIFIED",
  main_principle: "Principle",
  reasons: [reason, reason],
  strongest_objection: { statement: "Objection", answer: "Answer" },
  doubt: "One doubt",
};

describe("judgeOutputSchema", () => {
  it.each(["JUSTIFIED", "NOT JUSTIFIED"])("accepts verdict %s", (verdict) => {
    expect(judgeOutputSchema.safeParse({ ...valid, verdict }).success).toBe(true);
  });

  it.each(["Justified", "UNDECIDED", "JUSTIFIED."])(
    "rejects verdict %s",
    (verdict) => {
      expect(judgeOutputSchema.safeParse({ ...valid, verdict }).success).toBe(false);
    },
  );

  it("rejects a missing verdict", () => {
    const { verdict, ...rest } = valid;
    void verdict;
    expect(judgeOutputSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects 1 reason", () => {
    expect(
      judgeOutputSchema.safeParse({ ...valid, reasons: [reason] }).success,
    ).toBe(false);
  });

  it("removes extra fields at every level", () => {
    const result = judgeOutputSchema.parse({
      ...valid,
      extra: 1,
      reasons: [{ ...reason, note: "x" }, reason],
    });
    expect(result).toEqual(valid);
  });
});

import { describe, expect, it } from "vitest";
import { advocateOutputSchema } from "./advocate";

const point = { point: "A point", facts: "Some facts" };
const valid = {
  position: "Justified, as a last resort.",
  points: [point, point, point],
  strongest_point_against: { statement: "Against", answer: "Answer" },
  doubt: "One doubt",
  closing: "Short closing.",
};
const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");

describe("advocateOutputSchema", () => {
  it("accepts a valid example", () => {
    expect(advocateOutputSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects 2 points and 4 points", () => {
    expect(
      advocateOutputSchema.safeParse({ ...valid, points: [point, point] })
        .success,
    ).toBe(false);
    expect(
      advocateOutputSchema.safeParse({ ...valid, points: [point, point, point, point] })
        .success,
    ).toBe(false);
  });

  it("accepts a closing of 120 words and rejects 121", () => {
    expect(
      advocateOutputSchema.safeParse({ ...valid, closing: words(120) }).success,
    ).toBe(true);
    expect(
      advocateOutputSchema.safeParse({ ...valid, closing: words(121) }).success,
    ).toBe(false);
  });

  it("rejects an empty or whitespace-only doubt", () => {
    expect(advocateOutputSchema.safeParse({ ...valid, doubt: "" }).success).toBe(false);
    expect(advocateOutputSchema.safeParse({ ...valid, doubt: "  \n " }).success).toBe(false);
  });

  it("removes extra fields at every level", () => {
    const result = advocateOutputSchema.parse({
      ...valid,
      extra: 1,
      points: [{ ...point, note: "x" }, point, point],
      strongest_point_against: { ...valid.strongest_point_against, more: 2 },
    });
    expect(result).toEqual(valid);
  });
});

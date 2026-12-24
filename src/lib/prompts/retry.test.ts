import { describe, expect, it } from "vitest";
import { buildRetryMessages } from "./retry";
import type { ChatMessage } from "./types";

const original: ChatMessage[] = [
  { role: "system", content: "SYSTEM-TEXT" },
  { role: "user", content: "USER-TEXT" },
];
const raw = '{"broken": true} RAW-OUTPUT';
const error = "Output broke the format: `reasons` has 1 item, needs at least 2 $& $1";

describe("buildRetryMessages", () => {
  it("keeps the original messages unchanged, in front", () => {
    const copy = structuredClone(original);
    const result = buildRetryMessages(original, raw, error);
    expect(result.slice(0, 2)).toEqual(copy);
    expect(original).toEqual(copy);
  });

  it("adds the rejected answer as assistant, then the exact error as user", () => {
    const result = buildRetryMessages(original, raw, error);
    expect(result).toHaveLength(4);
    expect(result[2]).toEqual({ role: "assistant", content: raw });
    expect(result[3].role).toBe("user");
    expect(result[3].content).toContain(error);
    expect(result[3].content).toContain("JSON object only");
  });

  it("does not suggest a verdict", () => {
    const result = buildRetryMessages(original, raw, "verdict must be one of the allowed values");
    expect(result[3].content).not.toMatch(/\bJUSTIFIED\b/);
  });

  it("does not change the input array", () => {
    buildRetryMessages(original, raw, error);
    expect(original).toHaveLength(2);
  });
});

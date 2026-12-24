import { describe, expect, it } from "vitest";
import { ADVOCATE_KEYS, JUDGE_KEYS } from "./assets/load";
import { VERSIONS, modelFor } from "./models";

const ALL_KEYS = [...ADVOCATE_KEYS, ...JUDGE_KEYS];

describe("modelFor", () => {
  it("lists both versions", () => {
    expect([...VERSIONS]).toEqual(["one-model", "seven-models"]);
  });

  it("returns the same trimmed model for all 7 keys in version 1", () => {
    expect(ALL_KEYS).toHaveLength(7);
    for (const key of ALL_KEYS) {
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: "  vendor/model-x \n" })).toBe(
        "vendor/model-x",
      );
    }
  });

  it("returns null when the model is missing or blank", () => {
    for (const key of ALL_KEYS) {
      expect(modelFor("one-model", key, {})).toBeNull();
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: "" })).toBeNull();
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: "   " })).toBeNull();
      expect(modelFor("one-model", key, { TRIBUNAL_MODEL: undefined })).toBeNull();
    }
  });

  it("throws for version 2, even when a model is set", () => {
    expect(() => modelFor("seven-models", "judge-a", { TRIBUNAL_MODEL: "m" })).toThrow(
      "Version 2 is not available yet",
    );
  });
});

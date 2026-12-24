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

  it("gives 7 different ids in version 2, equal to decision 0011", () => {
    const ids = ALL_KEYS.map((key) => modelFor("seven-models", key, {}));
    expect(new Set(ids).size).toBe(7);
    expect(ids).toEqual([
      "anthropic/claude-haiku-5.5",
      "openai/gpt-6-luna",
      "google/gemini-3.1-flash-lite",
      "mistralai/mistral-5-flash",
      "deepseek/deepseek-v4.1-flash",
      "nvidia/nemotron-3-super-120b-a12b",
      "cohere/command-a-plus",
    ]);
  });

  it("version 2 ignores TRIBUNAL_MODEL", () => {
    for (const key of ALL_KEYS) {
      expect(modelFor("seven-models", key, { TRIBUNAL_MODEL: "x/y" })).toBe(
        modelFor("seven-models", key, {}),
      );
    }
  });
});

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { INTRO } from "../view/intro";
import { introClip } from "./cast";

describe("introClip", () => {
  it("names the recorded intro clips by position and speaker", () => {
    expect(introClip(0, "herald")).toBe("/audio/intro/00-herald.mp3");
  });

  it("has a recorded clip for every intro line", () => {
    INTRO.forEach((entry, i) => {
      expect(existsSync(join(process.cwd(), "public", introClip(i, entry.speaker)))).toBe(true);
    });
  });
});

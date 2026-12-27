import { describe, expect, it } from "vitest";
import { ADVOCATE_OUTPUT, judgeOutput } from "../view/test-data";
import { judgeOutputSchema } from "../schemas/judge";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CAST, introClip } from "./cast";
import { advocateScript, judgeScript, splitSentences } from "./script";
import { INTRO } from "../view/intro";

describe("advocateScript", () => {
  it("reads every part in the page's order", () => {
    const text = advocateScript(ADVOCATE_OUTPUT);
    expect(text.split("\n")).toEqual([
      "My position.",
      "It was justified.",
      "Point one.",
      "p1.",
      "The facts.",
      "f1.",
      "Point two.",
      "p2.",
      "The facts.",
      "f2.",
      "Point three.",
      "p3.",
      "The facts.",
      "f3.",
      "The strongest point against me.",
      "s.",
      "My answer.",
      "a.",
      "My doubt.",
      "d.",
      "In closing.",
      "c.",
    ]);
  });
});

describe("judgeScript", () => {
  it("reads the stored verdict as it is", () => {
    expect(judgeScript(judgeOutputSchema.parse(judgeOutput("JUSTIFIED"))).split("\n")[0]).toBe("My verdict: Justified.");
    expect(judgeScript(judgeOutputSchema.parse(judgeOutput("NOT JUSTIFIED"))).split("\n")[0]).toBe(
      "My verdict: Not justified.",
    );
  });
});

describe("splitSentences", () => {
  it("splits at full stops and keeps the words", () => {
    expect(splitSentences("One two. Three four? Five!\nSix")).toEqual([
      "One two.",
      "Three four?",
      "Five!",
      "Six",
    ]);
  });

  it("cuts a very long sentence at a comma or a space", () => {
    const long = `${"word ".repeat(40)}and then, ${"more ".repeat(40)}end.`;
    const parts = splitSentences(long, 120);
    expect(parts.every((p) => p.length <= 120)).toBe(true);
    expect(parts.join(" ").replace(/\s+/g, " ")).toBe(long.trim().replace(/\s+/g, " "));
  });
});

describe("CAST", () => {
  it("has a voice for everyone who speaks in the introduction", () => {
    for (const entry of INTRO) expect(CAST[entry.speaker]).toBeDefined();
  });

  it("keeps the samples' speaking speed", () => {
    const herald = CAST.herald;
    expect(herald.genSpeed * herald.rate).toBeCloseTo(0.85, 2);
  });

  it("names the recorded intro clips by position and speaker", () => {
    expect(introClip(0, "herald")).toBe("/audio/intro/00-herald.mp3");
  });

  it("has a recorded clip for every intro line and a file for every voice", () => {
    INTRO.forEach((entry, i) => {
      expect(existsSync(join(process.cwd(), "public", introClip(i, entry.speaker)))).toBe(true);
    });
    for (const v of Object.values(CAST)) {
      expect(existsSync(join(process.cwd(), "public", v.file))).toBe(true);
    }
  });

  it("files each blend under its own British voice name", () => {
    const aliases = Object.values(CAST).map((v) => v.alias);
    expect(new Set(aliases).size).toBe(aliases.length);
    expect(aliases.every((a) => a.startsWith("b"))).toBe(true);
  });
});

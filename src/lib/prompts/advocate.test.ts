import { describe, expect, it } from "vitest";
import { loadAdvocates, loadChargeSheetText, loadOutputFormat } from "../assets/load";
import { buildAdvocateMessages } from "./advocate";
import { ADVOCATE_JSON_SHAPE, SHARED_INSTRUCTIONS } from "./instructions";

const advocates = loadAdvocates();
const chargeSheetText = loadChargeSheetText("TRB-JS-001");
const format = loadOutputFormat("advocate");

describe("buildAdvocateMessages", () => {
  it("returns exactly one system and one user message", () => {
    for (const profile of advocates) {
      const messages = buildAdvocateMessages({ profile, chargeSheetText, format });
      expect(messages.map((m) => m.role)).toEqual(["system", "user"]);
    }
  });

  it("puts the full profile body and the shared instructions in the system message", () => {
    for (const profile of advocates) {
      const [system] = buildAdvocateMessages({ profile, chargeSheetText, format });
      expect(system.content).toContain(profile.body);
      expect(system.content).toContain(SHARED_INSTRUCTIONS);
    }
  });

  it("puts the full charge sheet, the format and the JSON shape in the user message", () => {
    for (const profile of advocates) {
      const [, user] = buildAdvocateMessages({ profile, chargeSheetText, format });
      expect(user.content).toContain(chargeSheetText);
      expect(user.content).toContain(format);
      expect(user.content).toContain(ADVOCATE_JSON_SHAPE);
      expect(user.content.indexOf(chargeSheetText)).toBeLessThan(
        user.content.indexOf(format),
      );
      expect(user.content.indexOf(format)).toBeLessThan(
        user.content.indexOf(ADVOCATE_JSON_SHAPE),
      );
    }
  });

  it("asks for a closing of about 90 words and says more than 120 is rejected", () => {
    const [, user] = buildAdvocateMessages({ profile: advocates[0], chargeSheetText, format });
    expect(user.content).toContain("About 90 words. More than 120 words is rejected.");
    expect(user.content).toContain("about 90 words; a closing of more than 120 words is rejected");
  });

  it("contains no other advocate's profile body", () => {
    for (const profile of advocates) {
      const messages = buildAdvocateMessages({ profile, chargeSheetText, format });
      const all = messages.map((m) => m.content).join("\n");
      for (const other of advocates.filter((a) => a.key !== profile.key)) {
        expect(all).not.toContain(other.body);
      }
    }
  });

  it("gives the same result when built twice, in any order", () => {
    const first = buildAdvocateMessages({ profile: advocates[0], chargeSheetText, format });
    buildAdvocateMessages({ profile: advocates[1], chargeSheetText, format });
    const again = buildAdvocateMessages({ profile: advocates[0], chargeSheetText, format });
    expect(again).toEqual(first);
  });
});

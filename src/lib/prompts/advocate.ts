import type { AdvocateProfile } from "../assets/load";
import { ADVOCATE_JSON_SHAPE, SHARED_INSTRUCTIONS } from "./instructions";
import type { ChatMessage } from "./types";

export function buildAdvocateMessages(input: {
  profile: AdvocateProfile;
  chargeSheetText: string;
  format: string;
}): ChatMessage[] {
  const { profile, chargeSheetText, format } = input;
  return [
    {
      role: "system",
      content: `${profile.body}\n\n${SHARED_INSTRUCTIONS}`,
    },
    {
      role: "user",
      content: [
        "# Charge sheet (case material)",
        chargeSheetText,
        "# Output format",
        format,
        "# JSON shape",
        ADVOCATE_JSON_SHAPE,
      ].join("\n\n"),
    },
  ];
}

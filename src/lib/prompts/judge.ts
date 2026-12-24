import {
  ADVOCATE_KEYS,
  type AdvocateKey,
  type JudgeProfile,
} from "../assets/load";
import type { AdvocateOutput } from "../schemas/advocate";
import {
  JUDGE_INSTRUCTIONS,
  JUDGE_JSON_SHAPE,
  SHARED_INSTRUCTIONS,
} from "./instructions";
import type { ChatMessage } from "./types";

/** Name and side of each advocate, as in the headers of assets/advocates/. */
export const ADVOCATE_LABELS: Record<
  AdvocateKey,
  { name: string; side: "defence" | "prosecution" }
> = {
  "jon-snow": { name: "Jon Snow", side: "defence" },
  "tyrion-lannister": { name: "Tyrion Lannister", side: "defence" },
  "daenerys-targaryen": { name: "Daenerys Targaryen", side: "prosecution" },
  "grey-worm": { name: "Grey Worm", side: "prosecution" },
};

function renderArgument(key: AdvocateKey, output: AdvocateOutput): string {
  const label = ADVOCATE_LABELS[key];
  const lines = [
    `## ${label.name} (${label.side})`,
    `Position: ${output.position}`,
    ...output.points.flatMap((p, i) => [
      `Point ${i + 1}: ${p.point}`,
      `Facts for point ${i + 1}: ${p.facts}`,
    ]),
    `Strongest point against: ${output.strongest_point_against.statement}`,
    `Answer to it: ${output.strongest_point_against.answer}`,
    `Doubt: ${output.doubt}`,
    `Closing: ${output.closing}`,
  ];
  return lines.join("\n");
}

/**
 * The only inputs are the judge's own profile, the charge sheet, the 4
 * advocate outputs and the format. No other judge's output can be passed in.
 */
export function buildJudgeMessages(input: {
  profile: JudgeProfile;
  chargeSheetText: string;
  arguments: Record<AdvocateKey, AdvocateOutput>;
  format: string;
}): ChatMessage[] {
  const { profile, chargeSheetText, format } = input;
  const rendered = ADVOCATE_KEYS.map((key) => {
    const output = input.arguments[key];
    if (!output) {
      throw new Error(
        `Cannot build the judge prompt: the argument from ${ADVOCATE_LABELS[key].name} is missing`,
      );
    }
    return renderArgument(key, output);
  });
  return [
    {
      role: "system",
      content: `${profile.body}\n\n${SHARED_INSTRUCTIONS}\n${JUDGE_INSTRUCTIONS}`,
    },
    {
      role: "user",
      content: [
        "# Charge sheet (case material)",
        chargeSheetText,
        "# The four arguments (case material)",
        ...rendered,
        "# Output format",
        format,
        "# JSON shape",
        JUDGE_JSON_SHAPE,
      ].join("\n\n"),
    },
  ];
}

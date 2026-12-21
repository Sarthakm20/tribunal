import { z } from "zod";
import {
  arrayError,
  nonEmptyText,
  objectError,
  statementAndAnswer,
} from "./shared";

export const MAX_CLOSING_WORDS = 120;

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

const point = z.object(
  { point: nonEmptyText, facts: nonEmptyText },
  { error: objectError },
);

export const advocateOutputSchema = z.object(
  {
    position: nonEmptyText,
    points: z.array(point, { error: arrayError }).refine((a) => a.length === 3, {
      error: (issue) =>
        `needs exactly 3 items, got ${Array.isArray(issue.input) ? issue.input.length : 0}`,
    }),
    strongest_point_against: statementAndAnswer,
    doubt: nonEmptyText,
    closing: nonEmptyText.refine((s) => countWords(s) <= MAX_CLOSING_WORDS, {
      error: (issue) =>
        `must be ${MAX_CLOSING_WORDS} words or fewer, got ${countWords(String(issue.input))}`,
    }),
  },
  { error: objectError },
);

export type AdvocateOutput = z.infer<typeof advocateOutputSchema>;

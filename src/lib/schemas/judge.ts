import { z } from "zod";
import {
  arrayError,
  nonEmptyText,
  objectError,
  statementAndAnswer,
} from "./shared";

export const VERDICTS = ["JUSTIFIED", "NOT JUSTIFIED"] as const;
export type Verdict = (typeof VERDICTS)[number];

const reason = z.object(
  { reason: nonEmptyText, facts: nonEmptyText },
  { error: objectError },
);

export const judgeOutputSchema = z.object(
  {
    verdict: z.enum(VERDICTS, {
      error: 'must be "JUSTIFIED" or "NOT JUSTIFIED"',
    }),
    main_principle: nonEmptyText,
    reasons: z.array(reason, { error: arrayError }).refine((a) => a.length >= 2, {
      error: (issue) =>
        `needs at least 2 items, got ${Array.isArray(issue.input) ? issue.input.length : 0}`,
    }),
    strongest_objection: statementAndAnswer,
    doubt: nonEmptyText,
  },
  { error: objectError },
);

export type JudgeOutput = z.infer<typeof judgeOutputSchema>;

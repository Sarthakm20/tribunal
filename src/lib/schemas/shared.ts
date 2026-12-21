import { z } from "zod";

/** A required string that is not empty after trimming. */
export const nonEmptyText = z
  .string({
    error: (issue) =>
      issue.input === undefined ? "is required" : "must be text",
  })
  .refine((s) => s.trim().length > 0, { error: "must not be empty" });

export function objectError(issue: { input?: unknown }): string {
  return issue.input === undefined ? "is required" : "must be an object";
}

export function arrayError(issue: { input?: unknown }): string {
  return issue.input === undefined ? "is required" : "must be a list";
}

export const statementAndAnswer = z.object(
  { statement: nonEmptyText, answer: nonEmptyText },
  { error: objectError },
);

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseChargeSheet } from "./parse";

const reference = readFileSync(
  path.join(process.cwd(), "assets", "charge-sheets", "TRB-JS-001.md"),
  "utf8",
);

const REQUIRED = [
  "Case ID",
  "Source",
  "Defendant",
  "What happened",
  "Question",
  "Allowed verdicts",
  "Type of judgment",
  "Agreed facts",
];

/** Removes a whole `## heading` section from the reference sheet. */
function withoutSection(heading: string): string {
  const parts = reference.split(/^(?=## )/m);
  return parts.filter((p) => !p.startsWith(`## ${heading}\n`) && !p.startsWith(`## ${heading}\r\n`)).join("");
}

function errorsOf(text: string): string[] {
  const result = parseChargeSheet(text);
  if (result.ok) throw new Error("expected the charge sheet to fail");
  return result.errors;
}

describe("parseChargeSheet", () => {
  it("accepts TRB-JS-001 with 8 agreed facts and 6 open questions", () => {
    const result = parseChargeSheet(reference);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.sheet.agreedFacts).toHaveLength(8);
    expect(result.sheet.openQuestions).toHaveLength(6);
    expect(result.sheet.caseId).toBe("TRB-JS-001");
    expect(result.sheet.text).toBe(reference);
  });

  it.each(REQUIRED)("reports a missing %s section", (heading) => {
    expect(errorsOf(withoutSection(heading))).toContain(
      `Missing section: ${heading}`,
    );
  });

  it("reports an empty required section", () => {
    const text = reference.replace(/## Source\r?\n[\s\S]*?(?=## )/, "## Source\n\n");
    expect(errorsOf(text)).toEqual(["Section is empty: Source"]);
  });

  it("reports a duplicate known section", () => {
    expect(errorsOf(`${reference}\n## Defendant\nSomeone else\n`)).toEqual([
      "Duplicate section: Defendant",
    ]);
  });

  it("reports Agreed facts with no bullet items", () => {
    const text = reference.replace(
      /## Agreed facts\r?\n[\s\S]*?(?=## )/,
      "## Agreed facts\nJust a sentence.\n\n",
    );
    expect(errorsOf(text)).toEqual(["Agreed facts has no bullet items"]);
  });

  it("rejects Allowed verdicts of JUSTIFIED or GUILTY", () => {
    const text = reference.replace(
      "JUSTIFIED or NOT JUSTIFIED",
      "JUSTIFIED or GUILTY",
    );
    expect(errorsOf(text)).toEqual([
      "Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED",
    ]);
  });

  it("rejects a missing # Charge sheet line", () => {
    const text = reference.replace("# Charge sheet", "# Case");
    expect(errorsOf(text)).toEqual([
      "The charge sheet must start with the heading: # Charge sheet",
    ]);
  });

  it("returns all problems together", () => {
    const text = withoutSection("Question")
      .replace("# Charge sheet", "# Case")
      .replace("JUSTIFIED or NOT JUSTIFIED", "JUSTIFIED or GUILTY");
    const errors = errorsOf(text);
    expect(errors).toHaveLength(3);
    expect(errors).toContain(
      "The charge sheet must start with the heading: # Charge sheet",
    );
    expect(errors).toContain("Missing section: Question");
    expect(errors).toContain(
      "Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED",
    );
  });

  it("accepts an extra unknown heading", () => {
    expect(parseChargeSheet(`${reference}\n## Notes\nAnything.\n`).ok).toBe(
      true,
    );
  });

  it("accepts \\r\\n line endings", () => {
    const result = parseChargeSheet(reference.replace(/\r?\n/g, "\r\n"));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.sheet.agreedFacts).toHaveLength(8);
  });
});

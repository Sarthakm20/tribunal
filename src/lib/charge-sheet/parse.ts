export type ChargeSheet = {
  caseId: string;
  source: string;
  defendant: string;
  deceased?: string;
  whatHappened: string;
  question: string;
  allowedVerdicts: string;
  typeOfJudgment: string;
  agreedFacts: string[];
  openQuestions: string[];
  noteToJudges?: string;
  evidenceRules: string[];
  notAllowedAsEvidence?: string;
  /** The original input, unchanged. */
  text: string;
};

const REQUIRED = [
  "Case ID",
  "Source",
  "Defendant",
  "What happened",
  "Question",
  "Allowed verdicts",
  "Type of judgment",
  "Agreed facts",
] as const;

const OPTIONAL = [
  "Deceased",
  "Open questions",
  "Note to the judges",
  "Rules for using evidence",
  "Not allowed as evidence",
] as const;

const KNOWN: readonly string[] = [...REQUIRED, ...OPTIONAL];

const ALLOWED_VERDICTS_TEXT = "JUSTIFIED or NOT JUSTIFIED";

function bullets(text: string): string[] {
  const items: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const item = line.slice(2).trim();
      if (item !== "") items.push(item);
    }
  }
  return items;
}

export function parseChargeSheet(
  text: string,
): { ok: true; sheet: ChargeSheet } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const lines = text.split(/\r?\n/);

  const firstLine = lines.find((l) => l.trim() !== "");
  if (firstLine === undefined || firstLine.trim() !== "# Charge sheet") {
    errors.push("The charge sheet must start with the heading: # Charge sheet");
  }

  // heading -> one trimmed body per occurrence
  const sections = new Map<string, string[]>();
  let current: { heading: string; lines: string[] } | null = null;
  const flush = () => {
    if (!current) return;
    const list = sections.get(current.heading) ?? [];
    list.push(current.lines.join("\n").trim());
    sections.set(current.heading, list);
  };
  for (const line of lines) {
    if (line.startsWith("## ")) {
      flush();
      current = { heading: line.slice(3).trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  flush();

  for (const heading of REQUIRED) {
    const found = sections.get(heading);
    if (!found) {
      errors.push(`Missing section: ${heading}`);
    } else if (found[0] === "") {
      errors.push(`Section is empty: ${heading}`);
    }
  }

  for (const heading of KNOWN) {
    const found = sections.get(heading);
    if (found && found.length > 1) {
      errors.push(`Duplicate section: ${heading}`);
    }
  }

  const get = (heading: string): string => sections.get(heading)?.[0] ?? "";

  if (get("Agreed facts") !== "" && bullets(get("Agreed facts")).length === 0) {
    errors.push("Agreed facts has no bullet items");
  }
  if (
    get("Allowed verdicts") !== "" &&
    get("Allowed verdicts") !== ALLOWED_VERDICTS_TEXT
  ) {
    errors.push("Allowed verdicts must be exactly: JUSTIFIED or NOT JUSTIFIED");
  }

  if (errors.length > 0) return { ok: false, errors };

  const optionalText = (heading: string): string | undefined =>
    get(heading) === "" ? undefined : get(heading);

  return {
    ok: true,
    sheet: {
      caseId: get("Case ID"),
      source: get("Source"),
      defendant: get("Defendant"),
      deceased: optionalText("Deceased"),
      whatHappened: get("What happened"),
      question: get("Question"),
      allowedVerdicts: get("Allowed verdicts"),
      typeOfJudgment: get("Type of judgment"),
      agreedFacts: bullets(get("Agreed facts")),
      openQuestions: bullets(get("Open questions")),
      noteToJudges: optionalText("Note to the judges"),
      evidenceRules: bullets(get("Rules for using evidence")),
      notAllowedAsEvidence: optionalText("Not allowed as evidence"),
      text,
    },
  };
}

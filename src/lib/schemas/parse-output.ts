import type { ZodType } from "zod";

function stripOneFence(text: string): string {
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/.exec(text);
  return match ? match[1] : text;
}

/** Field path in plain words. List positions count from 1: points[2] is the second point. */
function pathToWords(path: ReadonlyArray<PropertyKey>): string {
  let out = "";
  for (const part of path) {
    if (typeof part === "number") out += `[${part + 1}]`;
    else out += out === "" ? String(part) : `.${String(part)}`;
  }
  return out === "" ? "output" : out;
}

/**
 * Where the JSON broke and what is likely wrong, in plain words, so the one
 * retry (FR-4.2) can tell the model exactly what to fix. The position comes
 * from the parser's own message; line and column count from 1.
 */
export function describeJsonError(text: string, error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  const at = /position (\d+)/.exec(message);
  let where = "";
  if (at) {
    const pos = Math.min(Number(at[1]), text.length);
    const before = text.slice(0, pos);
    const line = before.split("\n").length;
    const column = pos - before.lastIndexOf("\n");
    const lineText = (text.split("\n")[line - 1] ?? "").trim();
    const shown =
      lineText.length > 80 ? `${lineText.slice(0, 77)}...` : lineText;
    where = ` at line ${line}, column ${column}${shown ? ` (${JSON.stringify(shown)})` : ""}`;
  }

  let hint = "";
  if (!text.startsWith("{")) {
    hint =
      " The answer must be the JSON object alone, starting with {, with no text before it.";
  } else if (/after JSON/i.test(message)) {
    hint =
      " The JSON object closes before this point, so what follows is outside it. There is probably an extra closing } or ] just before this point.";
  } else if (/unterminated string|end of JSON input/i.test(message)) {
    hint = " The answer stops before the JSON is complete.";
  } else if (/expected ',' or/i.test(message)) {
    hint = " A comma, a closing bracket or a quote is missing here.";
  } else if (/double-quoted property name/i.test(message)) {
    hint =
      " A property name is not in double quotes, or there is a comma before a closing bracket.";
  }
  return `Output is not valid JSON${where}.${hint}`;
}

export function parseAgentOutput<T>(
  raw: string,
  schema: ZodType<T>,
): { ok: true; value: T } | { ok: false; error: string } {
  const text = stripOneFence(raw.trim()).trim();
  if (text === "") return { ok: false, error: "Output was empty" };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (error) {
    return { ok: false, error: describeJsonError(text, error) };
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `${pathToWords(issue.path)}: ${issue.message}`,
    );
    return {
      ok: false,
      error: `Output broke the format: ${problems.join("; ")}`,
    };
  }
  return { ok: true, value: result.data };
}

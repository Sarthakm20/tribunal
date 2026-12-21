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

export function parseAgentOutput<T>(
  raw: string,
  schema: ZodType<T>,
): { ok: true; value: T } | { ok: false; error: string } {
  const text = stripOneFence(raw.trim()).trim();
  if (text === "") return { ok: false, error: "Output was empty" };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "Output is not valid JSON" };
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

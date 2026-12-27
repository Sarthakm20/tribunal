import type { AdvocateOutput } from "../schemas/advocate";
import type { JudgeOutput } from "../schemas/judge";

/**
 * What a character reads aloud on its opinion page: the same words the page
 * shows, in the same order, with short spoken cues in place of the headings.
 * The verdict is read exactly as stored (never guessed: FR-4.x).
 */

const ORDINALS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

function ordinal(i: number): string {
  return ORDINALS[i] ?? String(i + 1);
}

/** Ends a piece of text with a full stop, so the reader pauses after it. */
function closed(text: string): string {
  const t = text.trim();
  return /[.!?…"”')]$/.test(t) ? t : `${t}.`;
}

function lines(parts: string[]): string {
  return parts.map(closed).join("\n");
}

export function advocateScript(output: AdvocateOutput): string {
  const parts = ["My position", output.position];
  output.points.forEach((p, i) => {
    parts.push(`Point ${ordinal(i)}`, p.point, "The facts", p.facts);
  });
  parts.push(
    "The strongest point against me",
    output.strongest_point_against.statement,
    "My answer",
    output.strongest_point_against.answer,
    "My doubt",
    output.doubt,
    "In closing",
    output.closing,
  );
  return lines(parts);
}

export function judgeScript(output: JudgeOutput): string {
  const verdict = output.verdict === "JUSTIFIED" ? "Justified" : "Not justified";
  const parts = [`My verdict: ${verdict}`, "The main principle", output.main_principle];
  output.reasons.forEach((r, i) => {
    parts.push(`Reason ${ordinal(i)}`, r.reason, "The facts", r.facts);
  });
  parts.push(
    "The strongest objection",
    output.strongest_objection.statement,
    "My answer",
    output.strongest_objection.answer,
    "My doubt",
    output.doubt,
  );
  return lines(parts);
}

/**
 * Splits a script into sentences for the voice to make one at a time, so
 * the first words can play before the whole opinion is made. A sentence
 * longer than `max` characters is cut at a comma or a space.
 */
export function splitSentences(text: string, max = 280): string[] {
  const out: string[] = [];
  for (const line of text.split(/\n+/)) {
    const pieces = line.match(/[^.!?…]+(?:[.!?…]+["”')\]]*|$)/g) ?? [];
    for (const raw of pieces) {
      let s = raw.trim();
      while (s.length > max) {
        const window = s.slice(0, max);
        const cut = Math.max(window.lastIndexOf(", "), window.lastIndexOf("; "));
        const at = cut > max / 3 ? cut + 1 : window.lastIndexOf(" ");
        const end = at > 0 ? at : max;
        out.push(s.slice(0, end).trim());
        s = s.slice(end).trim();
      }
      if (s) out.push(s);
    }
  }
  return out;
}

import type { AdvocateKey, JudgeKey } from "../assets/keys";

/**
 * Names shown on the pages. The server fills this from assets/ (see
 * lib/assets/roster.ts) and hands it to the browser as plain data.
 */
export type Roster = {
  advocates: Record<
    AdvocateKey,
    {
      name: string;
      side: "defence" | "prosecution";
      speaksFor: string;
      title: string;
    }
  >;
  judges: Record<JudgeKey, { name: string; basedOn: string }>;
};

export const JUDGE_SHORT_NAMES: Record<JudgeKey, string> = {
  "judge-a": "Judge A",
  "judge-b": "Judge B",
  "judge-c": "Judge C",
};

/** A short name for messages: "Jon Snow" or "Judge B". */
export function shortName(roster: Roster, key: string): string {
  if (key in roster.advocates) {
    return roster.advocates[key as AdvocateKey].name;
  }
  if (key in JUDGE_SHORT_NAMES) return JUDGE_SHORT_NAMES[key as JudgeKey];
  return key;
}

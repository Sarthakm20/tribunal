// The agent keys, kept apart from load.ts so browser code can use them
// (load.ts reads files and cannot be bundled for the browser).

export const ADVOCATE_KEYS = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
] as const;
export const JUDGE_KEYS = ["judge-a", "judge-b", "judge-c"] as const;

export type AdvocateKey = (typeof ADVOCATE_KEYS)[number];
export type JudgeKey = (typeof JUDGE_KEYS)[number];

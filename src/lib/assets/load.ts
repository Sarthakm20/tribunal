import { readFileSync } from "node:fs";
import path from "node:path";
import { ASSETS_DIR } from "./paths";

export const ADVOCATE_KEYS = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
] as const;
export const JUDGE_KEYS = ["judge-a", "judge-b", "judge-c"] as const;

export type AdvocateKey = (typeof ADVOCATE_KEYS)[number];
export type JudgeKey = (typeof JUDGE_KEYS)[number];

export type AdvocateProfile = {
  key: AdvocateKey;
  name: string;
  side: "defence" | "prosecution";
  speaksFor: string;
  title: string;
  body: string;
};

export type JudgeProfile = {
  key: JudgeKey;
  name: string;
  basedOn: string;
  body: string;
};

const ADVOCATE_FILES: Record<AdvocateKey, string> = {
  "jon-snow": "advocates/jon-snow.md",
  "tyrion-lannister": "advocates/tyrion-lannister.md",
  "daenerys-targaryen": "advocates/daenerys-targaryen.md",
  "grey-worm": "advocates/grey-worm.md",
};

const JUDGE_FILES: Record<JudgeKey, string> = {
  "judge-a": "judges/judge-a-duty-and-right.md",
  "judge-b": "judges/judge-b-harm-and-liberty.md",
  "judge-c": "judges/judge-c-power-and-responsibility.md",
};

const FORMAT_FILES = {
  advocate: "formats/advocate-output.md",
  judge: "formats/judge-output.md",
} as const;

function readAsset(relativePath: string): string {
  try {
    return readFileSync(path.join(ASSETS_DIR, relativePath), "utf8");
  } catch {
    throw new Error(`Could not read the file assets/${relativePath}`);
  }
}

/** Splits a profile file into its `key: value` header and the unchanged body. */
function splitProfile(
  relativePath: string,
  text: string,
): { header: Map<string, string>; body: string } {
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) {
    throw new Error(
      `assets/${relativePath} has no header between two --- lines`,
    );
  }
  const header = new Map<string, string>();
  for (const line of match[1].split(/\r?\n/)) {
    if (line.trim() === "") continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    header.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return { header, body: text.slice(match[0].length) };
}

function field(
  relativePath: string,
  header: Map<string, string>,
  name: string,
): string {
  const value = header.get(name);
  if (value === undefined || value === "") {
    throw new Error(
      `assets/${relativePath} is missing the header field: ${name}`,
    );
  }
  return value;
}

function checkKey(file: string, header: Map<string, string>, key: string) {
  const headerKey = field(file, header, "key");
  if (headerKey !== key) {
    throw new Error(
      `assets/${file} has header key "${headerKey}", expected "${key}"`,
    );
  }
}

export function loadChargeSheetText(caseId: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(caseId)) {
    throw new Error(`Invalid case ID: ${caseId}`);
  }
  return readAsset(`charge-sheets/${caseId}.md`);
}

export function loadAdvocates(): AdvocateProfile[] {
  return ADVOCATE_KEYS.map((key) => {
    const file = ADVOCATE_FILES[key];
    const { header, body } = splitProfile(file, readAsset(file));
    checkKey(file, header, key);
    const side = field(file, header, "side");
    if (side !== "defence" && side !== "prosecution") {
      throw new Error(
        `assets/${file} has header field side "${side}", expected "defence" or "prosecution"`,
      );
    }
    return {
      key,
      name: field(file, header, "name"),
      side,
      speaksFor: field(file, header, "speaks_for"),
      title: field(file, header, "title"),
      body,
    };
  });
}

export function loadJudges(): JudgeProfile[] {
  return JUDGE_KEYS.map((key) => {
    const file = JUDGE_FILES[key];
    const { header, body } = splitProfile(file, readAsset(file));
    checkKey(file, header, key);
    return {
      key,
      name: field(file, header, "name"),
      basedOn: field(file, header, "based_on"),
      body,
    };
  });
}

export function loadOutputFormat(role: "advocate" | "judge"): string {
  return readAsset(FORMAT_FILES[role]);
}

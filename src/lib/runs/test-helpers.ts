// Shared by the tests in this folder. Not used by the app.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../../db/schema";
import type { Db } from "../../db/queries";
import {
  ADVOCATE_KEYS,
  JUDGE_KEYS,
  loadAdvocates,
  loadChargeSheetText,
  loadJudges,
} from "../assets/load";
import type { LlmClient, LlmResult } from "../llm/types";
import type { AgentKey } from "../models";
import type { ChatMessage } from "../prompts/types";
import type { RunDeps } from "./service";

export const CHARGE_SHEET = loadChargeSheetText("TRB-JS-001");
export const MODEL = "test/model-one";

/** A real PGlite database with the real migration applied. */
export async function makeTestDb(): Promise<Db> {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db as unknown as Db;
}

export function advocateJson(tag = "x"): string {
  const point = (n: number) => ({
    point: `Point ${n} ${tag}`,
    facts: `Facts ${n} ${tag}`,
  });
  return JSON.stringify({
    position: `Position ${tag}`,
    points: [point(1), point(2), point(3)],
    strongest_point_against: { statement: `Against ${tag}`, answer: "Answer" },
    doubt: `Doubt ${tag}`,
    closing: `Closing ${tag}`,
  });
}

export function judgeJson(
  verdict: "JUSTIFIED" | "NOT JUSTIFIED",
  tag = "x",
): string {
  return JSON.stringify({
    verdict,
    main_principle: `Principle ${tag}`,
    reasons: [
      { reason: `Reason 1 ${tag}`, facts: "Facts" },
      { reason: `Reason 2 ${tag}`, facts: "Facts" },
    ],
    strongest_objection: { statement: `Objection ${tag}`, answer: "Answer" },
    doubt: `Doubt ${tag}`,
  });
}

/** Works out which of the 7 agents a request is for, from its system message. */
export function whoIs(messages: ChatMessage[]): AgentKey {
  const system = messages[0].content;
  for (const p of loadAdvocates()) {
    if (system.startsWith(p.body)) return p.key;
  }
  for (const p of loadJudges()) {
    if (system.startsWith(p.body)) return p.key;
  }
  throw new Error("Unknown agent in test");
}

export type Call = {
  who: AgentKey;
  model: string;
  messages: ChatMessage[];
};

export type Responder = (
  call: Call,
  index: number,
) => LlmResult | Promise<LlmResult>;

export function ok(text: string, model: string | null = MODEL): LlmResult {
  return { kind: "ok", text, model };
}

/** A fake client. It records every call; it never touches the network. */
export function fakeClient(respond: Responder): LlmClient & { calls: Call[] } {
  const calls: Call[] = [];
  return {
    calls,
    async complete({ model, messages }) {
      const call: Call = { who: whoIs(messages), model, messages };
      calls.push(call);
      return respond(call, calls.length - 1);
    },
  };
}

/** Answers every agent with a valid output. Judge A says JUSTIFIED, B and C NOT JUSTIFIED. */
export function happyResponder(): Responder {
  return ({ who }) => {
    if ((ADVOCATE_KEYS as readonly string[]).includes(who)) {
      return ok(advocateJson(who));
    }
    return ok(judgeJson(who === "judge-a" ? "JUSTIFIED" : "NOT JUSTIFIED", who));
  };
}

export function makeDeps(
  db: Db,
  client: LlmClient,
  overrides: Partial<RunDeps> = {},
): RunDeps & { slept: number[]; clock: { t: number } } {
  const clock = { t: Date.UTC(2026, 11, 24, 12, 0, 0) };
  const slept: number[] = [];
  return {
    db,
    client,
    env: { TRIBUNAL_MODEL: MODEL },
    now: () => clock.t,
    sleep: async (ms) => {
      slept.push(ms);
      clock.t += ms;
    },
    ...overrides,
    slept,
    clock,
  };
}

export { ADVOCATE_KEYS, JUDGE_KEYS };

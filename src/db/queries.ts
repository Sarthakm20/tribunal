import { and, desc, eq, inArray } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type { ChatMessage } from "../lib/prompts/types";
import * as schema from "./schema";
import { agentResults, runs, type AgentRow, type RunRow } from "./schema";

/** Any Drizzle Postgres database: postgres-js in production, PGlite in tests. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export type NewAgent = {
  agentKey: string;
  role: "advocate" | "judge";
  modelRequested: string | null;
};

/** Inserts the run and all its agent rows in one transaction. */
export async function insertRun(
  db: Db,
  input: {
    caseId: string;
    chargeSheet: string;
    version: RunRow["version"];
    agents: NewAgent[];
  },
): Promise<string> {
  return db.transaction(async (tx) => {
    const [run] = await tx
      .insert(runs)
      .values({
        caseId: input.caseId,
        chargeSheet: input.chargeSheet,
        version: input.version,
      })
      .returning({ id: runs.id });
    await tx
      .insert(agentResults)
      .values(input.agents.map((a) => ({ ...a, runId: run.id })));
    return run.id;
  });
}

export async function findRun(db: Db, id: string): Promise<RunRow | null> {
  const [row] = await db.select().from(runs).where(eq(runs.id, id));
  return row ?? null;
}

export async function findAgents(db: Db, runId: string): Promise<AgentRow[]> {
  return db.select().from(agentResults).where(eq(agentResults.runId, runId));
}

/**
 * Moves one agent from pending to running. Returns null when the agent was not
 * pending, so two simultaneous requests cannot both start the same agent.
 */
export async function claimAgent(
  db: Db,
  runId: string,
  agentKey: string,
  startedAt: Date,
): Promise<AgentRow | null> {
  const [row] = await db
    .update(agentResults)
    .set({ status: "running", startedAt, attempts: 0, busyWaits: 0 })
    .where(
      and(
        eq(agentResults.runId, runId),
        eq(agentResults.agentKey, agentKey),
        eq(agentResults.status, "pending"),
      ),
    )
    .returning();
  return row ?? null;
}

/** Progress while the agent is still running. Ignored once it is no longer running. */
export async function saveProgress(
  db: Db,
  runId: string,
  agentKey: string,
  progress: { attempts: number; busyWaits: number; prompt: ChatMessage[] },
): Promise<void> {
  await db
    .update(agentResults)
    .set(progress)
    .where(runningAgent(runId, agentKey));
}

export type Finish = {
  prompt: ChatMessage[] | null;
  rawOutput: string | null;
  modelUsed: string | null;
  attempts: number;
  busyWaits: number;
  finishedAt: Date;
} & (
  | { status: "ok"; output: unknown }
  | { status: "failed"; error: string }
);

/** Saves the end state only if the row is still running. Returns whether it saved. */
export async function finishAgent(
  db: Db,
  runId: string,
  agentKey: string,
  finish: Finish,
): Promise<boolean> {
  const { status, ...rest } = finish;
  const values =
    "output" in rest
      ? { ...rest, status, error: null }
      : { ...rest, status, output: null };
  const saved = await db
    .update(agentResults)
    .set(values)
    .where(runningAgent(runId, agentKey))
    .returning({ id: agentResults.id });
  return saved.length > 0;
}

function runningAgent(runId: string, agentKey: string) {
  return and(
    eq(agentResults.runId, runId),
    eq(agentResults.agentKey, agentKey),
    eq(agentResults.status, "running"),
  );
}

/** The newest runs, newest first. */
export async function findNewestRuns(db: Db, limit: number): Promise<RunRow[]> {
  return db
    .select()
    .from(runs)
    .orderBy(desc(runs.createdAt), desc(runs.id))
    .limit(limit);
}

/** Agent rows without prompts or raw output, for the list of runs. */
export async function findAgentSummaries(db: Db, runIds: string[]) {
  if (runIds.length === 0) return [];
  return db
    .select({
      runId: agentResults.runId,
      agentKey: agentResults.agentKey,
      role: agentResults.role,
      status: agentResults.status,
      startedAt: agentResults.startedAt,
      error: agentResults.error,
    })
    .from(agentResults)
    .where(inArray(agentResults.runId, runIds));
}

export async function findJudgeOutputs(db: Db, runIds: string[]) {
  if (runIds.length === 0) return [];
  return db
    .select({
      runId: agentResults.runId,
      agentKey: agentResults.agentKey,
      output: agentResults.output,
    })
    .from(agentResults)
    .where(
      and(inArray(agentResults.runId, runIds), eq(agentResults.role, "judge")),
    );
}

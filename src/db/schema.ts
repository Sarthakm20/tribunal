import { sql } from "drizzle-orm";
import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { ChatMessage } from "../lib/prompts/types";

/** SPEC §6.2. Run status is not stored: it is derived from the agent rows (FR-4.7). */
export const runs = pgTable("runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql`now()`),
  caseId: text("case_id").notNull(),
  chargeSheet: text("charge_sheet").notNull(),
  version: text("version", { enum: ["one-model", "seven-models"] }).notNull(),
});

export const agentResults = pgTable(
  "agent_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    runId: uuid("run_id")
      .notNull()
      .references(() => runs.id, { onDelete: "cascade" }),
    agentKey: text("agent_key").notNull(),
    role: text("role", { enum: ["advocate", "judge"] }).notNull(),
    status: text("status", { enum: ["pending", "running", "ok", "failed"] })
      .notNull()
      .default("pending"),
    /** Null when no model was configured when the run was created. */
    modelRequested: text("model_requested"),
    /** As the provider reported it; null until it reports one. */
    modelUsed: text("model_used"),
    attempts: integer("attempts").notNull().default(0),
    busyWaits: integer("busy_waits").notNull().default(0),
    prompt: jsonb("prompt").$type<ChatMessage[]>(),
    rawOutput: text("raw_output"),
    output: jsonb("output").$type<unknown>(),
    error: text("error"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [
    unique("agent_results_run_id_agent_key_unique").on(t.runId, t.agentKey),
  ],
);

export type RunRow = typeof runs.$inferSelect;
export type AgentRow = typeof agentResults.$inferSelect;

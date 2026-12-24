import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { UserFacingError } from "../lib/errors";
import * as schema from "./schema";
import type { Db } from "./queries";

let cached: Db | null = null;

/**
 * The connection is made on first use, so importing this file (and building
 * the app) needs no DATABASE_URL.
 */
export function getDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) throw new UserFacingError("The server has no database configured.");
  if (!cached) {
    // prepare: false because Neon's pooler does not support prepared statements.
    cached = drizzle(postgres(url, { prepare: false, max: 3 }), { schema });
  }
  return cached;
}

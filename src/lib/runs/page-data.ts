import "server-only";
import { getDb } from "../../db/client";
import { UserFacingError } from "../errors";
import { getRun, listRuns, type RunListItem, type RunView } from "./service";

const GENERIC_ERROR = "Something went wrong on the server. Please try again.";

function plainMessage(error: unknown): string {
  if (error instanceof UserFacingError) return error.message;
  console.error(
    "Unexpected error loading a page:",
    error instanceof Error ? error.name : typeof error,
  );
  return GENERIC_ERROR;
}

function pageDeps() {
  return { db: getDb(), now: () => Date.now() };
}

export type RunPageData =
  | { kind: "found"; run: RunView }
  | { kind: "missing" }
  | { kind: "error"; message: string };

export async function loadRunForPage(id: string): Promise<RunPageData> {
  try {
    const run = await getRun(pageDeps(), id);
    return run ? { kind: "found", run } : { kind: "missing" };
  } catch (error) {
    return { kind: "error", message: plainMessage(error) };
  }
}

export type RunListData =
  | { kind: "ok"; runs: RunListItem[] }
  | { kind: "error"; message: string };

export async function loadRunList(): Promise<RunListData> {
  try {
    return { kind: "ok", runs: await listRuns(pageDeps()) };
  } catch (error) {
    return { kind: "error", message: plainMessage(error) };
  }
}

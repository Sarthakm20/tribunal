import { after } from "next/server";
import { ADVOCATE_KEYS } from "@/lib/assets/keys";
import { handleRunAgent } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";
import { continueRun } from "@/lib/runs/service";

export const dynamic = "force-dynamic";
// One agent's LLM call, its retry and its waits must fit in this (SPEC 6.1).
export const maxDuration = 300;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; key: string }> },
): Promise<Response> {
  const { id, key } = await params;
  const result = await handleRunAgent(getRunDeps, id, key);
  if (
    result.status === 200 &&
    (ADVOCATE_KEYS as readonly string[]).includes(key)
  ) {
    // A backup for the run's own background work: once the 4th advocate is
    // ok, the judges start here too, whether or not the page is still open.
    after(() => continueRun(getRunDeps(), id));
  }
  return jsonResponse(result);
}

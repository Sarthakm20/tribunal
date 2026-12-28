import { after } from "next/server";
import { handleCreateRun } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";
import { continueRun } from "@/lib/runs/service";

export const dynamic = "force-dynamic";
// The run carries on here after the answer is sent: 4 advocates, then 3 judges.
export const maxDuration = 300;

export async function POST(request: Request): Promise<Response> {
  const rawBody = await request.text();
  const result = await handleCreateRun(getRunDeps, rawBody);
  const id = (result.body as { id?: unknown } | null)?.id;
  if (result.status === 201 && typeof id === "string") {
    // The run finishes on the server even if the page is closed (SPEC 6.1).
    after(() => continueRun(getRunDeps(), id));
  }
  return jsonResponse(result);
}

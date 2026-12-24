import { handleRunAgent } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";
// One agent's LLM call, its retry and its waits must fit in this (SPEC 6.1).
export const maxDuration = 300;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; key: string }> },
): Promise<Response> {
  const { id, key } = await params;
  return jsonResponse(await handleRunAgent(getRunDeps, id, key));
}

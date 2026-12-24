import { handleCreateRun } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const rawBody = await request.text();
  return jsonResponse(await handleCreateRun(getRunDeps, rawBody));
}

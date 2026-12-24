import { handleGetRun } from "@/lib/runs/api";
import { getRunDeps, jsonResponse } from "@/lib/runs/deps";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const detail = new URL(request.url).searchParams.get("detail") === "1";
  return jsonResponse(await handleGetRun(getRunDeps, id, detail));
}

import "server-only";
import { getDb } from "../../db/client";
import { openRouterFromEnv } from "../llm/openrouter";
import type { RunDeps } from "./service";

/** The real dependencies for the API routes. Built per request, so no environment is needed at build time. */
export function getRunDeps(): RunDeps {
  return {
    db: getDb(),
    client: openRouterFromEnv(),
    env: { TRIBUNAL_MODEL: process.env.TRIBUNAL_MODEL },
    now: () => Date.now(),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  };
}

export function jsonResponse(response: {
  status: number;
  body: unknown;
}): Response {
  return Response.json(response.body, {
    status: response.status,
    headers: { "Cache-Control": "no-store" },
  });
}

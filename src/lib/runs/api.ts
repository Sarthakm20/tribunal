import { z } from "zod";
import { UserFacingError } from "../errors";
import { VERSIONS } from "../models";
import {
  createRun,
  findActiveRun,
  getRun,
  runAgent,
  type RunDeps,
} from "./service";

/** What a route sends back. Routes add the no-cache header. */
export type ApiResponse = { status: number; body: unknown };

export const MAX_BODY_CHARACTERS = 50_000;

const createBody = z.object({ chargeSheet: z.string() });

export const RUN_ALREADY_GOING =
  "A run is already going. It usually takes a minute or two; start a new one once it has finished (Past runs shows it under In progress).";

const BAD_VERSION =
  'The request must name a version: "one-model" or "seven-models"';

const GENERIC_ERROR = "Something went wrong on the server. Please try again.";

/** Plain message, no stack trace, no internals. */
export function errorResponse(error: unknown): ApiResponse {
  if (error instanceof UserFacingError) {
    return { status: 500, body: { error: error.message } };
  }
  console.error(
    "Unexpected error in an API route:",
    error instanceof Error ? error.name : typeof error,
  );
  return { status: 500, body: { error: GENERIC_ERROR } };
}

async function guarded(work: () => Promise<ApiResponse>): Promise<ApiResponse> {
  try {
    return await work();
  } catch (error) {
    return errorResponse(error);
  }
}

/** POST /api/runs */
export function handleCreateRun(
  getDeps: () => RunDeps,
  rawBody: string,
): Promise<ApiResponse> {
  return guarded(async () => {
    if (rawBody.length > MAX_BODY_CHARACTERS) {
      return {
        status: 400,
        body: {
          errors: [
            `The request is longer than ${MAX_BODY_CHARACTERS.toLocaleString("en-US")} characters`,
          ],
        },
      };
    }
    let json: unknown;
    try {
      json = JSON.parse(rawBody);
    } catch {
      json = undefined;
    }
    const body = createBody.safeParse(json);
    if (!body.success) {
      return {
        status: 400,
        body: {
          errors: ['The request must be JSON like {"chargeSheet": "...", "version": "..."}'],
        },
      };
    }
    // FR-2.9: the server never picks a version silently.
    const version = VERSIONS.find(
      (v) => v === (json as { version?: unknown }).version,
    );
    if (!version) return { status: 400, body: { errors: [BAD_VERSION] } };
    // One run at a time: a new run waits until the one going has finished.
    const deps = getDeps();
    const active = await findActiveRun(deps);
    if (active) {
      return {
        status: 409,
        body: { errors: [RUN_ALREADY_GOING], activeRunId: active.id },
      };
    }
    const result = await createRun(deps, body.data.chargeSheet, version);
    if (!result.ok) return { status: 400, body: { errors: result.errors } };
    return { status: 201, body: { id: result.id } };
  });
}

/** POST /api/runs/[id]/agents/[key] */
export function handleRunAgent(
  getDeps: () => RunDeps,
  id: string,
  key: string,
): Promise<ApiResponse> {
  return guarded(async () => {
    const result = await runAgent(getDeps(), id, key);
    if (result.kind === "not_found") {
      return { status: 404, body: { error: "No such run or agent" } };
    }
    if (result.kind === "refused") {
      return { status: 409, body: { error: result.message } };
    }
    return { status: 200, body: { agent: result.agent } };
  });
}

/** GET /api/runs/[id] */
export function handleGetRun(
  getDeps: () => Pick<RunDeps, "db" | "now">,
  id: string,
  detail: boolean,
): Promise<ApiResponse> {
  return guarded(async () => {
    const run = await getRun(getDeps(), id, { detail });
    if (!run) return { status: 404, body: { error: "No run with this id" } };
    return { status: 200, body: { run } };
  });
}

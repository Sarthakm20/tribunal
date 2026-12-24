import type { ZodType } from "zod";
import type { LlmClient } from "../llm/types";
import { buildRetryMessages } from "../prompts/retry";
import type { ChatMessage } from "../prompts/types";
import { parseAgentOutput } from "../schemas/parse-output";

/** One limit for everything an agent does, waits and the retry included. */
export const AGENT_LIMIT_MS = 4 * 60 * 1000;
export const MAX_BUSY_WAITS = 2;
const DEFAULT_WAITS_MS = [5_000, 15_000];
const MAX_RETRY_AFTER_MS = 30_000;

export const TIMED_OUT = "Timed out: no answer within 4 minutes";

export type Progress = {
  attempts: number;
  busyWaits: number;
  /** The messages of the request being made now. */
  messages: ChatMessage[];
};

export type ExecuteDeps = {
  client: LlmClient;
  /** Milliseconds. Injected so tests control time. */
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  onProgress: (progress: Progress) => Promise<void>;
  /** Defaults to 4 minutes. Tests shorten it. */
  limitMs?: number;
};

type Common = {
  /** The messages of the last request actually sent. */
  messages: ChatMessage[];
  attempts: number;
  busyWaits: number;
  rawOutput: string | null;
  modelUsed: string | null;
};

export type ExecuteResult<T> =
  | ({ status: "ok"; output: T } & Common)
  | ({ status: "failed"; error: string } & Common);

export async function executeAgent<T>(
  deps: ExecuteDeps,
  input: { model: string; messages: ChatMessage[]; schema: ZodType<T> },
): Promise<ExecuteResult<T>> {
  const deadline = deps.now() + (deps.limitMs ?? AGENT_LIMIT_MS);
  const state: Common = {
    messages: input.messages,
    attempts: 0,
    busyWaits: 0,
    rawOutput: null,
    modelUsed: null,
  };
  const fail = (error: string): ExecuteResult<T> => ({
    status: "failed",
    error,
    ...state,
  });

  for (;;) {
    state.attempts += 1;
    await deps.onProgress({ ...state });

    // One request, repeated only while the provider is busy.
    let text: string;
    for (;;) {
      const remaining = deadline - deps.now();
      if (remaining <= 0) return fail(TIMED_OUT);

      const result = await callWithin(
        deps.client,
        { model: input.model, messages: state.messages },
        remaining,
      );
      if (result === "timeout") return fail(TIMED_OUT);

      if (result.kind === "ok") {
        text = result.text;
        state.modelUsed = result.model;
        break;
      }
      if (result.kind === "error") return fail(result.message);

      // busy (FR-4.9)
      if (state.busyWaits >= MAX_BUSY_WAITS) {
        return fail(
          "The model is busy: the provider refused the request after waiting twice",
        );
      }
      const waitMs =
        result.retryAfterSeconds === undefined
          ? DEFAULT_WAITS_MS[state.busyWaits]
          : Math.min(result.retryAfterSeconds * 1000, MAX_RETRY_AFTER_MS);
      if (waitMs >= deadline - deps.now()) return fail(TIMED_OUT);
      state.busyWaits += 1;
      await deps.onProgress({ ...state });
      await deps.sleep(waitMs);
    }

    state.rawOutput = text;
    const parsed = parseAgentOutput(text, input.schema);
    if (parsed.ok) return { status: "ok", output: parsed.value, ...state };
    if (state.attempts >= 2) return fail(parsed.error);

    // FR-4.2: one retry, telling the model exactly what was wrong.
    state.messages = buildRetryMessages(state.messages, text, parsed.error);
  }
}

async function callWithin(
  client: LlmClient,
  input: { model: string; messages: ChatMessage[] },
  remainingMs: number,
) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve("timeout");
    }, remainingMs);
  });
  const call = client
    .complete({ ...input, signal: controller.signal })
    .catch(
      () =>
        ({
          kind: "error",
          message: "The model request failed unexpectedly",
        }) as const,
    );
  try {
    return await Promise.race([call, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

import { describe, expect, it } from "vitest";
import type { LlmClient, LlmResult } from "../llm/types";
import type { ChatMessage } from "../prompts/types";
import { advocateOutputSchema } from "../schemas/advocate";
import { executeAgent, TIMED_OUT, type Progress } from "./execute";
import { advocateJson, MODEL, ok } from "./test-helpers";

const MESSAGES: ChatMessage[] = [
  { role: "system", content: "system text" },
  { role: "user", content: "user text" },
];

function scripted(results: LlmResult[]) {
  const calls: { model: string; messages: ChatMessage[] }[] = [];
  const client: LlmClient = {
    async complete({ model, messages }) {
      calls.push({ model, messages });
      const next = results[calls.length - 1];
      if (!next) throw new Error("The test script ran out of answers");
      return next;
    },
  };
  return { client, calls };
}

function setup(results: LlmResult[], limitMs?: number) {
  const { client, calls } = scripted(results);
  const clock = { t: 0 };
  const slept: number[] = [];
  const progress: Progress[] = [];
  const deps = {
    client,
    now: () => clock.t,
    sleep: async (ms: number) => {
      slept.push(ms);
      clock.t += ms;
    },
    onProgress: async (p: Progress) => {
      progress.push(p);
    },
    limitMs,
  };
  const run = () =>
    executeAgent(deps, {
      model: MODEL,
      messages: MESSAGES,
      schema: advocateOutputSchema,
    });
  return { run, calls, slept, progress };
}

const GOOD = advocateJson("good");

describe("executeAgent: format retry (FR-4.2)", () => {
  it("bad JSON then good JSON gives ok with 2 attempts", async () => {
    const { run, calls } = setup([ok("not json at all"), ok(GOOD)]);
    const result = await run();
    expect(result.status).toBe("ok");
    expect(result.attempts).toBe(2);
    expect(calls).toHaveLength(2);
    // The retry names the exact problem and keeps the original messages.
    const retry = calls[1].messages;
    expect(retry.slice(0, 2)).toEqual(MESSAGES);
    expect(retry[2]).toEqual({ role: "assistant", content: "not json at all" });
    expect(retry[3].content).toContain("Output is not valid JSON");
    // The first request was not changed by the retry.
    expect(calls[0].messages).toEqual(MESSAGES);
    expect(result.messages).toEqual(retry);
  });

  it("bad twice gives failed with the last error and the last raw output", async () => {
    const { run, calls } = setup([ok("first bad"), ok("{}")]);
    const result = await run();
    expect(result.status).toBe("failed");
    expect(result.attempts).toBe(2);
    expect(calls).toHaveLength(2);
    if (result.status === "failed") {
      expect(result.error).toContain("Output broke the format");
    }
    expect(result.rawOutput).toBe("{}");
  });

  it("never retries a third time", async () => {
    const { run, calls } = setup([ok("a"), ok("b"), ok(GOOD)]);
    const result = await run();
    expect(result.status).toBe("failed");
    expect(calls).toHaveLength(2);
  });
});

describe("executeAgent: other errors fail at once (FR-4.3)", () => {
  it("a provider error fails with attempts 1 and no retry", async () => {
    const { run, calls } = setup([
      { kind: "error", message: "The model returned an empty answer" },
      ok(GOOD),
    ]);
    const result = await run();
    expect(result).toMatchObject({
      status: "failed",
      error: "The model returned an empty answer",
      attempts: 1,
      rawOutput: null,
    });
    expect(calls).toHaveLength(1);
  });

  it("an exception from the client becomes a plain failure", async () => {
    const client: LlmClient = {
      async complete() {
        throw new Error("secret internals");
      },
    };
    const result = await executeAgent(
      {
        client,
        now: () => 0,
        sleep: async () => {},
        onProgress: async () => {},
      },
      { model: MODEL, messages: MESSAGES, schema: advocateOutputSchema },
    );
    expect(result.status).toBe("failed");
    if (result.status === "failed") {
      expect(result.error).not.toContain("secret");
    }
  });
});

describe("executeAgent: busy provider (FR-4.9)", () => {
  const busy: LlmResult = { kind: "busy" };

  it("busy, busy, then an answer gives ok after waits of 5 s and 15 s", async () => {
    const { run, calls, slept } = setup([busy, busy, ok(GOOD)]);
    const result = await run();
    expect(result.status).toBe("ok");
    expect(result.busyWaits).toBe(2);
    expect(result.attempts).toBe(1);
    expect(slept).toEqual([5_000, 15_000]);
    expect(calls).toHaveLength(3);
    expect(new Set(calls.map((c) => c.model))).toEqual(new Set([MODEL]));
  });

  it("busy three times gives failed with that reason and 2 waits", async () => {
    const { run, calls } = setup([busy, busy, busy, ok(GOOD)]);
    const result = await run();
    expect(result.status).toBe("failed");
    expect(result.busyWaits).toBe(2);
    expect(calls).toHaveLength(3);
    if (result.status === "failed") expect(result.error).toContain("busy");
  });

  it("uses retry-after, capped at 30 seconds", async () => {
    const { run, slept } = setup([
      { kind: "busy", retryAfterSeconds: 2 },
      { kind: "busy", retryAfterSeconds: 120 },
      ok(GOOD),
    ]);
    await run();
    expect(slept).toEqual([2_000, 30_000]);
  });

  it("the 2 waits are shared with the format retry", async () => {
    const { run, calls } = setup([busy, ok("bad"), busy, busy, ok(GOOD)]);
    const result = await run();
    expect(result.status).toBe("failed");
    expect(result.busyWaits).toBe(2);
    expect(result.attempts).toBe(2);
    expect(calls).toHaveLength(4);
  });

  it("reports progress so attempts and busy waits are visible while they happen", async () => {
    const { run, progress } = setup([busy, ok("bad"), ok(GOOD)]);
    await run();
    expect(progress.map((p) => [p.attempts, p.busyWaits])).toEqual([
      [1, 0],
      [1, 1],
      [2, 1],
    ]);
    // The prompt of the retry is visible as soon as the retry starts.
    expect(progress[2].messages).toHaveLength(4);
  });
});

describe("executeAgent: one 4-minute limit", () => {
  it("fails when a wait would pass the limit", async () => {
    const { run, slept } = setup(
      [{ kind: "busy" }, { kind: "busy" }, ok(GOOD)],
      10_000,
    );
    const result = await run();
    expect(result.status).toBe("failed");
    if (result.status === "failed") expect(result.error).toBe(TIMED_OUT);
    // The first 5 s wait fits in 10 s; the second 15 s wait does not, so it is not started.
    expect(slept).toEqual([5_000]);
  });

  it("fails when the model does not answer in time", async () => {
    const client: LlmClient = {
      complete: ({ signal }) =>
        new Promise((_resolve, reject) => {
          signal?.addEventListener("abort", () => reject(new Error("aborted")));
        }),
    };
    const result = await executeAgent(
      {
        client,
        now: () => 0,
        sleep: async () => {},
        onProgress: async () => {},
        limitMs: 30,
      },
      { model: MODEL, messages: MESSAGES, schema: advocateOutputSchema },
    );
    expect(result).toMatchObject({ status: "failed", error: TIMED_OUT });
  });

  it("the message says 4 minutes", () => {
    expect(TIMED_OUT).toBe("Timed out: no answer within 4 minutes");
  });
});

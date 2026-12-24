import { describe, expect, it } from "vitest";
import { createOpenRouterClient } from "./openrouter";
import type { LlmResult } from "./types";

const KEY = "sk-or-test-SECRET-KEY-123";
const MESSAGES = [{ role: "user" as const, content: "hello" }];

type Seen = { url: string; init: RequestInit };

function stub(
  respond: () => Response | Promise<Response>,
  options: { apiKey?: string | undefined; baseUrl?: string } = {},
) {
  const seen: Seen[] = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    return respond();
  }) as unknown as typeof fetch;
  const client = createOpenRouterClient({
    apiKey: "apiKey" in options ? options.apiKey : KEY,
    baseUrl: options.baseUrl,
    fetchImpl,
  });
  const call = (model = "vendor/model") =>
    client.complete({ model, messages: MESSAGES });
  return { call, seen };
}

function json(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

function answer(content: unknown, extra: Record<string, unknown> = {}) {
  return {
    model: "vendor/model-2026",
    choices: [
      { message: { role: "assistant", content }, finish_reason: "stop", ...extra },
    ],
  };
}

function expectNoKey(result: LlmResult) {
  expect(JSON.stringify(result)).not.toContain(KEY);
  expect(JSON.stringify(result)).not.toContain("SECRET");
}

describe("request", () => {
  it("posts a non-streaming chat completion with max_tokens 8000 and no routing fields", async () => {
    const { call, seen } = stub(() => json(answer("hi")));
    await call("vendor/model");
    expect(seen).toHaveLength(1);
    expect(seen[0].url).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(seen[0].init.method).toBe("POST");
    const body = JSON.parse(String(seen[0].init.body));
    expect(body).toEqual({
      model: "vendor/model",
      messages: MESSAGES,
      max_tokens: 8000,
      stream: false,
    });
    expect(body).not.toHaveProperty("models");
    expect(body).not.toHaveProperty("route");
    expect(body).not.toHaveProperty("provider");
    const headers = seen[0].init.headers as Record<string, string>;
    expect(headers.Authorization).toBe(`Bearer ${KEY}`);
  });

  it("uses OPENROUTER_BASE_URL-style override when given", async () => {
    const { call, seen } = stub(() => json(answer("hi")), {
      baseUrl: "http://localhost:9999/v1/",
    });
    await call();
    expect(seen[0].url).toBe("http://localhost:9999/v1/chat/completions");
  });
});

describe("answers", () => {
  it("returns the text and the model the provider reported", async () => {
    const { call } = stub(() => json(answer("the text")));
    expect(await call()).toEqual({
      kind: "ok",
      text: "the text",
      model: "vendor/model-2026",
    });
  });

  it("does not claim a reported model when the provider gave none", async () => {
    const { call } = stub(() =>
      json({ choices: [{ message: { content: "x" }, finish_reason: "stop" }] }),
    );
    expect(await call()).toEqual({ kind: "ok", text: "x", model: null });
  });

  it("empty content is an error", async () => {
    for (const content of ["", "   ", null]) {
      const { call } = stub(() => json(answer(content)));
      expect(await call()).toEqual({
        kind: "error",
        message: "The model returned an empty answer",
      });
    }
  });

  it("finish_reason length is an error", async () => {
    const { call } = stub(() =>
      json(answer("half an answ", { finish_reason: "length" })),
    );
    expect(await call()).toEqual({
      kind: "error",
      message: "The model's answer was cut off before it finished",
    });
  });
});

describe("provider problems", () => {
  it("HTTP 429 and 503 are busy, with retry-after when given", async () => {
    for (const status of [429, 503]) {
      const { call } = stub(() => json({}, { status }));
      expect(await call()).toEqual({ kind: "busy" });
    }
    const { call } = stub(() =>
      json({}, { status: 429, headers: { "retry-after": "7" } }),
    );
    expect(await call()).toEqual({ kind: "busy", retryAfterSeconds: 7 });
  });

  it("an error object inside a 200 response is an error", async () => {
    const { call } = stub(() =>
      json({ error: { code: 500, message: "Upstream exploded" } }),
    );
    expect(await call()).toEqual({
      kind: "error",
      message: "OpenRouter reported an error: Upstream exploded",
    });
  });

  it("an error object with code 429 or 503 inside a 200 response is busy", async () => {
    for (const code of [429, 503]) {
      const { call } = stub(() => json({ error: { code, message: "slow down" } }));
      expect(await call()).toEqual({ kind: "busy" });
    }
  });

  it("401 says the key was rejected", async () => {
    const { call } = stub(() =>
      json({ error: { message: `bad key ${KEY}` } }, { status: 401 }),
    );
    const result = await call();
    expect(result).toEqual({
      kind: "error",
      message: "The server's OpenRouter API key was rejected",
    });
  });

  it("402 says there is no credit", async () => {
    const { call } = stub(() => json({}, { status: 402 }));
    expect(await call()).toEqual({
      kind: "error",
      message: "The OpenRouter account has no credit for this model",
    });
  });

  it("another HTTP error names the status", async () => {
    const { call } = stub(() => new Response("oops", { status: 500 }));
    expect(await call()).toEqual({
      kind: "error",
      message: "OpenRouter answered with an error (HTTP 500)",
    });
  });

  it("an unreadable answer is an error", async () => {
    const { call } = stub(() => new Response("<html>", { status: 200 }));
    const result = await call();
    expect(result.kind).toBe("error");
  });

  it("a network failure is an error", async () => {
    const client = createOpenRouterClient({
      apiKey: KEY,
      fetchImpl: (async () => {
        throw new TypeError(`connect failed with ${KEY}`);
      }) as unknown as typeof fetch,
    });
    const result = await client.complete({ model: "m", messages: MESSAGES });
    expect(result).toEqual({ kind: "error", message: "Could not reach OpenRouter" });
    expectNoKey(result);
  });
});

describe("missing settings", () => {
  it("a missing key is an error and no request is made", async () => {
    for (const apiKey of [undefined, "", "  "]) {
      const { call, seen } = stub(() => json(answer("x")), { apiKey });
      expect(await call()).toEqual({
        kind: "error",
        message: "The server has no OpenRouter API key",
      });
      expect(seen).toHaveLength(0);
    }
  });

  it("a missing model is an error and no request is made", async () => {
    for (const model of ["", "  "]) {
      const { call, seen } = stub(() => json(answer("x")));
      expect(await call(model)).toEqual({
        kind: "error",
        message: "The server has no model configured",
      });
      expect(seen).toHaveLength(0);
    }
  });
});

describe("the key never appears in a result (NFR-1)", () => {
  it("not even when the provider echoes it", async () => {
    const cases: Response[] = [
      json({ error: { code: 400, message: `invalid ${KEY} here` } }),
      json({ error: { message: `Bearer ${KEY}` } }, { status: 401 }),
      json({ error: { message: KEY } }, { status: 500 }),
      json({}, { status: 402 }),
    ];
    for (const response of cases) {
      const { call } = stub(() => response.clone());
      expectNoKey(await call());
    }
  });
});

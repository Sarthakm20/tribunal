import type { LlmClient, LlmResult } from "./types";

const DEFAULT_BASE_URL = "https://openrouter.ai/api/v1";
const MAX_TOKENS = 8000;

export type OpenRouterOptions = {
  apiKey?: string | undefined;
  /** Testing only (decision 0009). Unset in production. */
  baseUrl?: string | undefined;
  fetchImpl?: typeof fetch;
};

/** Reads the settings from the environment when the client is created. */
export function openRouterFromEnv(
  env: NodeJS.ProcessEnv = process.env,
): LlmClient {
  return createOpenRouterClient({
    apiKey: env.OPENROUTER_API_KEY,
    baseUrl: env.OPENROUTER_BASE_URL,
  });
}

function isBusyCode(code: unknown): boolean {
  return code === 429 || code === 503 || code === "429" || code === "503";
}

function retryAfterSeconds(headers: Headers): number | undefined {
  const value = headers.get("retry-after");
  if (value === null) return undefined;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

function busy(headers: Headers): LlmResult {
  const seconds = retryAfterSeconds(headers);
  return seconds === undefined
    ? { kind: "busy" }
    : { kind: "busy", retryAfterSeconds: seconds };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function createOpenRouterClient(options: OpenRouterOptions): LlmClient {
  const apiKey = options.apiKey?.trim();
  const baseUrl = (options.baseUrl?.trim() || DEFAULT_BASE_URL).replace(
    /\/+$/,
    "",
  );

  // Provider text is shown to users. It must never carry the key.
  const clean = (text: string): string => {
    let out = apiKey ? text.split(apiKey).join("[removed]") : text;
    out = out.replace(/\s+/g, " ").trim();
    return out.length > 200 ? `${out.slice(0, 200)}...` : out;
  };

  return {
    async complete({ model, messages, signal }): Promise<LlmResult> {
      if (!apiKey) {
        return { kind: "error", message: "The server has no OpenRouter API key" };
      }
      if (!model.trim()) {
        return { kind: "error", message: "The server has no model configured" };
      }

      let response: Response;
      try {
        response = await (options.fetchImpl ?? fetch)(
          `${baseUrl}/chat/completions`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            // No routing or fallback fields: the requested model is the only one asked.
            body: JSON.stringify({
              model,
              messages,
              max_tokens: MAX_TOKENS,
              stream: false,
            }),
            signal,
          },
        );
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return { kind: "error", message: "The request was cancelled" };
        }
        return { kind: "error", message: "Could not reach OpenRouter" };
      }

      if (response.status === 429 || response.status === 503) {
        return busy(response.headers);
      }
      if (response.status === 401) {
        return {
          kind: "error",
          message: "The server's OpenRouter API key was rejected",
        };
      }
      if (response.status === 402) {
        return {
          kind: "error",
          message: "The OpenRouter account has no credit for this model",
        };
      }

      let body: unknown;
      try {
        body = await response.json();
      } catch {
        body = undefined;
      }

      const errorField = isRecord(body) ? body.error : undefined;
      if (isRecord(errorField)) {
        if (isBusyCode(errorField.code)) return busy(response.headers);
        const detail =
          typeof errorField.message === "string"
            ? clean(errorField.message)
            : "";
        return {
          kind: "error",
          message: detail
            ? `OpenRouter reported an error: ${detail}`
            : "OpenRouter reported an error",
        };
      }
      if (!response.ok) {
        return {
          kind: "error",
          message: `OpenRouter answered with an error (HTTP ${response.status})`,
        };
      }

      const choices = isRecord(body) ? body.choices : undefined;
      const first = Array.isArray(choices) ? choices[0] : undefined;
      if (!isRecord(first)) {
        return {
          kind: "error",
          message: "OpenRouter returned an answer that could not be read",
        };
      }
      if (first.finish_reason === "length") {
        return {
          kind: "error",
          message: "The model's answer was cut off before it finished",
        };
      }
      const message = first.message;
      const content = isRecord(message) ? message.content : undefined;
      if (typeof content !== "string" || content.trim() === "") {
        return { kind: "error", message: "The model returned an empty answer" };
      }
      const reported = isRecord(body) ? body.model : undefined;
      return {
        kind: "ok",
        text: content,
        model: typeof reported === "string" && reported !== "" ? reported : null,
      };
    },
  };
}

import type { ChatMessage } from "../prompts/types";

export type LlmResult =
  | {
      kind: "ok";
      text: string;
      /** The model the provider says it used; null if it did not say. */
      model: string | null;
    }
  /** The provider refused because it is busy (HTTP 429 or 503). FR-4.9. */
  | { kind: "busy"; retryAfterSeconds?: number }
  /** A plain-language reason the agent cannot continue. FR-4.3. */
  | { kind: "error"; message: string };

export interface LlmClient {
  complete(input: {
    /** An empty string means no model is configured. */
    model: string;
    messages: ChatMessage[];
    signal?: AbortSignal;
  }): Promise<LlmResult>;
}

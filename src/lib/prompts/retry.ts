import { RETRY_REQUEST } from "./instructions";
import type { ChatMessage } from "./types";

/** The original messages, the agent's own rejected answer, then the exact error. */
export function buildRetryMessages(
  messages: readonly ChatMessage[],
  rawOutput: string,
  error: string,
): ChatMessage[] {
  return [
    ...messages.map((m) => ({ ...m })),
    { role: "assistant", content: rawOutput },
    { role: "user", content: RETRY_REQUEST.replace("{error}", () => error) },
  ];
}

import type { AdvocateKey, JudgeKey } from "./assets/load";

export const VERSIONS = ["one-model", "seven-models"] as const;
export type Version = (typeof VERSIONS)[number];

export type AgentKey = AdvocateKey | JudgeKey;

/** Decision 0011: version 2 gives each participant its own LLM. */
export const SEVEN_MODELS: Readonly<Record<AgentKey, string>> = {
  "jon-snow": "anthropic/claude-haiku-5.5",
  "tyrion-lannister": "openai/gpt-6-luna",
  "daenerys-targaryen": "google/gemini-3.1-flash-lite",
  "grey-worm": "mistralai/mistral-5-flash",
  "judge-a": "deepseek/deepseek-v4.1-flash",
  "judge-b": "nvidia/nemotron-3-super-120b-a12b",
  "judge-c": "cohere/command-a-plus",
};

/**
 * The one place that maps (version, agent) to a model (FR-2.8).
 * Returns null when no model is configured. There is no fallback model.
 */
export function modelFor(
  version: Version,
  agentKey: AgentKey,
  env: { TRIBUNAL_MODEL?: string | undefined },
): string | null {
  if (version === "seven-models") {
    // Version 2 does not read the environment.
    return SEVEN_MODELS[agentKey];
  }
  const model = env.TRIBUNAL_MODEL?.trim();
  return model ? model : null;
}

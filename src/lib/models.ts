import type { AdvocateKey, JudgeKey } from "./assets/load";

export const VERSIONS = ["one-model", "seven-models"] as const;
export type Version = (typeof VERSIONS)[number];

export type AgentKey = AdvocateKey | JudgeKey;

/**
 * The one place that maps (version, agent) to a model (FR-2.8).
 * Returns null when no model is configured. There is no fallback model.
 */
export function modelFor(
  version: Version,
  // Unused in version 1: every agent gets the same model.
  _agentKey: AgentKey,
  env: { TRIBUNAL_MODEL?: string | undefined },
): string | null {
  if (version === "seven-models") {
    throw new Error("Version 2 is not available yet");
  }
  const model = env.TRIBUNAL_MODEL?.trim();
  return model ? model : null;
}

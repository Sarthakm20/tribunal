import type { AgentState } from "@/lib/view/agent-state";

/** A failed agent: a red-bordered box headed "Failed". Never shaped like a ruling. */
export function FailedBox({
  reason,
  onShowRaw,
  level = "h4",
}: {
  reason: string;
  onShowRaw?: () => void;
  level?: "h4" | "h5";
}) {
  const Heading = level;
  return (
    <div className="failed-box p-4">
      <Heading className="text-danger font-display text-2xl font-bold">
        Failed
      </Heading>
      <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{reason}</p>
      {onShowRaw ? (
        <p className="mt-3">
          <button type="button" onClick={onShowRaw} className="link-button">
            See the raw output
          </button>
        </p>
      ) : null}
    </div>
  );
}

/** The states that are not an output: waiting, running, not run, failed. */
export function PlainState({
  state,
  onShowRaw,
  level,
}: {
  state: Extract<
    AgentState,
    { kind: "waiting" | "running" | "not_run" | "failed" }
  >;
  onShowRaw?: () => void;
  level?: "h4" | "h5";
}) {
  if (state.kind === "failed") {
    return (
      <FailedBox reason={state.reason} onShowRaw={onShowRaw} level={level} />
    );
  }
  if (state.kind === "not_run") {
    return (
      <p className="border-border text-muted rounded-md border border-dashed p-4">
        {state.text}
      </p>
    );
  }
  if (state.kind === "running") {
    return (
      <div className="border-accent rounded-md border bg-black/30 p-4">
        <p className="font-medium">
          {state.text}
          {state.elapsedSeconds !== null ? ` ${state.elapsedSeconds} s` : ""}
        </p>
        {state.notes.map((note) => (
          <p key={note} className="text-muted mt-1">
            {note}
          </p>
        ))}
      </div>
    );
  }
  return (
    <p className="border-border text-muted rounded-md border border-dashed p-4">
      {state.text}
    </p>
  );
}

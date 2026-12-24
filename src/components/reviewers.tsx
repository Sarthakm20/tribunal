import type { AgentView, RunView } from "@/lib/runs/service";
import { durationSeconds, formatUtc } from "@/lib/view/run-state";
import { shortName, type Roster } from "@/lib/view/roster";

const STATUS_WORDS: Record<AgentView["status"], string> = {
  pending: "Waiting",
  running: "Running",
  ok: "Done",
  failed: "Failed",
  not_run: "Not run",
};

/** DS-2 item 6: everything a reviewer needs to check isolation and format. */
export function Reviewers({
  run,
  detail,
  detailError,
  roster,
  open,
  onToggle,
  rawOpen,
  onRawToggle,
}: {
  run: RunView;
  /** The same run loaded with ?detail=1, once the section has been opened. */
  detail: RunView | null;
  detailError: string | null;
  roster: Roster;
  open: boolean;
  onToggle: (open: boolean) => void;
  rawOpen: Record<string, boolean>;
  onRawToggle: (key: string, open: boolean) => void;
}) {
  return (
    <details
      id="reviewers"
      className="border-border mt-6 rounded-md border"
      open={open}
      onToggle={(e) => onToggle(e.currentTarget.open)}
    >
      <summary className="cursor-pointer p-4 text-lg font-semibold">
        For reviewers
      </summary>
      <div className="space-y-4 p-4 pt-0">
        {detailError ? <p role="alert">{detailError}</p> : null}
        {!detail && !detailError ? <p>Loading…</p> : null}
        {run.agents.map((agent) => {
          const full = detail?.agents.find((a) => a.key === agent.key);
          return (
            <ReviewerAgent
              key={agent.key}
              agent={agent}
              full={full}
              name={shortName(roster, agent.key)}
              rawOpen={rawOpen[agent.key] ?? false}
              onRawToggle={(o) => onRawToggle(agent.key, o)}
            />
          );
        })}
      </div>
    </details>
  );
}

function ReviewerAgent({
  agent,
  full,
  name,
  rawOpen,
  onRawToggle,
}: {
  agent: AgentView;
  full: AgentView | undefined;
  name: string;
  rawOpen: boolean;
  onRawToggle: (open: boolean) => void;
}) {
  const duration = durationSeconds(agent.startedAt, agent.finishedAt);
  return (
    <article className="border-border min-w-0 rounded-md border p-3">
      <h3 className="font-semibold">
        {name} <span className="text-muted font-normal">({agent.key})</span>
      </h3>
      <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
        <Row term="Status" value={STATUS_WORDS[agent.status]} />
        <Row term="Model requested" value={agent.modelRequested ?? "none"} />
        <Row term="Model reported" value={agent.modelUsed ?? "none"} />
        <Row term="Attempts" value={String(agent.attempts)} />
        <Row term="Busy waits" value={String(agent.busyWaits)} />
        <Row
          term="Started"
          value={agent.startedAt ? formatUtc(agent.startedAt) : "not started"}
        />
        <Row
          term="Finished"
          value={agent.finishedAt ? formatUtc(agent.finishedAt) : "not finished"}
        />
        <Row
          term="Duration"
          value={duration === null ? "none" : `${duration} s`}
        />
      </dl>

      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-medium">
          Messages sent
        </summary>
        {full?.prompt ? (
          full.prompt.map((m, i) => (
            <div key={i} className="mt-2">
              <p className="text-muted text-xs tracking-wide uppercase">
                {m.role}
              </p>
              <pre className="bg-surface border-border mt-1 max-h-96 overflow-auto rounded border p-2 text-xs whitespace-pre-wrap wrap-anywhere">
                {m.content}
              </pre>
            </div>
          ))
        ) : (
          <p className="text-muted mt-2 text-sm">
            {full ? "No messages were sent." : "Loading…"}
          </p>
        )}
      </details>

      <details
        id={`raw-${agent.key}`}
        className="mt-2"
        open={rawOpen}
        onToggle={(e) => onRawToggle(e.currentTarget.open)}
      >
        <summary className="cursor-pointer text-sm font-medium">
          Raw output
        </summary>
        {full ? (
          full.rawOutput ? (
            <pre className="bg-surface border-border mt-2 max-h-96 overflow-auto rounded border p-2 text-xs whitespace-pre-wrap wrap-anywhere">
              {full.rawOutput}
            </pre>
          ) : (
            <p className="text-muted mt-2 text-sm">No output was received.</p>
          )
        ) : (
          <p className="text-muted mt-2 text-sm">Loading…</p>
        )}
      </details>
    </article>
  );
}

function Row({ term, value }: { term: string; value: string }) {
  return (
    <>
      <dt className="text-muted">{term}</dt>
      <dd className="wrap-anywhere">{value}</dd>
    </>
  );
}

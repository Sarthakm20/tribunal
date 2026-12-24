import { PlainState } from "@/components/agent-status";
import type { AgentView, RunView } from "@/lib/runs/service";
import { agentModelLine } from "@/lib/view/run-state";
import type { JudgeOutput } from "@/lib/schemas/judge";
import { describeAgent, judgesInOrder } from "@/lib/view/agent-state";
import type { Roster } from "@/lib/view/roster";
import { RULINGS_NOTE } from "@/lib/view/text";
import type { JudgeKey } from "@/lib/assets/keys";

/** FR-5.1 to FR-5.4: three columns, always A, B, C, every verdict styled the same. */
export function Rulings({
  agents,
  version,
  roster,
  now,
  onShowRaw,
}: {
  agents: readonly AgentView[];
  version: RunView["version"];
  roster: Roster;
  now: number | null;
  onShowRaw: (key: string) => void;
}) {
  return (
    <section aria-labelledby="rulings-heading" className="mt-10">
      <h2 id="rulings-heading" className="text-2xl font-semibold">
        The three rulings
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {judgesInOrder(agents).map((agent) => {
          const profile = roster.judges[agent.key as JudgeKey];
          const state = describeAgent(agent, now);
          const modelLine = agentModelLine(version, agent);
          return (
            <article
              key={agent.key}
              className="border-border bg-surface min-w-0 rounded-md border p-4"
            >
              <h3 className="text-lg font-semibold">{profile.name}</h3>
              <p className="text-muted text-sm">Based on {profile.basedOn}</p>
              {modelLine ? (
                <p className="text-muted text-sm wrap-anywhere">{modelLine}</p>
              ) : null}
              <div className="mt-4">
                {state.kind === "judge_ok" ? (
                  <Ruling output={state.output} />
                ) : state.kind === "advocate_ok" ? null : (
                  <PlainState
                    state={state}
                    onShowRaw={() => onShowRaw(agent.key)}
                  />
                )}
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 font-medium">{RULINGS_NOTE}</p>
    </section>
  );
}

function Ruling({ output }: { output: JudgeOutput }) {
  return (
    <div>
      <p className="text-muted text-xs tracking-wide uppercase">Verdict</p>
      {/* The same classes for both verdict values (FR-5.4). */}
      <p className="text-3xl leading-tight font-bold wrap-anywhere">
        {output.verdict}
      </p>

      <h4 className="mt-5 font-semibold">Main principle</h4>
      <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
        {output.main_principle}
      </p>

      <h4 className="mt-5 font-semibold">Reasons</h4>
      <ol className="mt-1 list-decimal space-y-3 pl-5">
        {output.reasons.map((r, i) => (
          <li key={i} className="wrap-anywhere">
            <span className="whitespace-pre-wrap">{r.reason}</span>
            <span className="text-muted mt-1 block text-sm whitespace-pre-wrap">
              Facts: {r.facts}
            </span>
          </li>
        ))}
      </ol>

      <h4 className="mt-5 font-semibold">Strongest objection and answer</h4>
      <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
        {output.strongest_objection.statement}
      </p>
      <p className="text-muted mt-2 text-sm whitespace-pre-wrap wrap-anywhere">
        Answer: {output.strongest_objection.answer}
      </p>

      <h4 className="mt-5 font-semibold">Doubt</h4>
      <p className="mt-1 whitespace-pre-wrap wrap-anywhere">{output.doubt}</p>
    </div>
  );
}

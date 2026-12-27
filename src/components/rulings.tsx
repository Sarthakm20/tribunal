import { PlainState } from "@/components/agent-status";
import { Figure, figureStateFor } from "@/components/figure";
import { artStyle, hasPortrait } from "@/components/portrait";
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
      <h2 id="rulings-heading" className="text-accent text-4xl font-bold">
        The three rulings
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {judgesInOrder(agents).map((agent) => {
          const profile = roster.judges[agent.key as JudgeKey];
          const state = describeAgent(agent, now);
          const modelLine = agentModelLine(version, agent);
          return (
            // From 3 columns up each card spans 3 shared rows (name, model,
            // ruling), so the verdict panels and state boxes start level.
            <article
              key={agent.key}
              className="record-card min-w-0 p-4 md:row-span-3 md:grid md:grid-rows-subgrid md:gap-y-0"
            >
              {hasPortrait(agent.key as JudgeKey) ? (
                <div className="min-w-0">
                  {/* The judge's own art, in an arch at the head of the card. */}
                  <span
                    className={`judge-portrait figure-${figureStateFor(state.kind)}`}
                    style={artStyle(agent.key as JudgeKey)}
                    aria-hidden="true"
                  />
                  <h3 className="reading-caps mt-3 text-2xl">{profile.name}</h3>
                  <p className="text-muted">Based on {profile.basedOn}</p>
                </div>
              ) : (
                <div className="flex items-end gap-3">
                  <Figure
                    who={agent.key as JudgeKey}
                    state={figureStateFor(state.kind)}
                    className="h-24 w-auto shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="reading-caps text-2xl">{profile.name}</h3>
                    <p className="text-muted">Based on {profile.basedOn}</p>
                  </div>
                </div>
              )}
              <div>
                {modelLine ? (
                  <p className="text-muted mt-2 wrap-anywhere">{modelLine}</p>
                ) : null}
              </div>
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
      <p className="font-display mt-4 text-xl font-semibold">{RULINGS_NOTE}</p>
    </section>
  );
}

export function Ruling({ output }: { output: JudgeOutput }) {
  return (
    <div>
      {/* The same classes for both verdict values (FR-5.4). */}
      <div className="stamp">
        <p className="stamp-label">Verdict</p>
        <p className="stamp-text">{output.verdict}</p>
      </div>

      <h4 className="mt-5 font-semibold">Main principle</h4>
      <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
        {output.main_principle}
      </p>

      <h4 className="mt-5 font-semibold">Reasons</h4>
      <ol className="mt-1 list-decimal space-y-3 pl-5">
        {output.reasons.map((r, i) => (
          <li key={i} className="wrap-anywhere">
            <span className="whitespace-pre-wrap">{r.reason}</span>
            <span className="text-muted mt-1 block whitespace-pre-wrap">
              Facts: {r.facts}
            </span>
          </li>
        ))}
      </ol>

      <h4 className="mt-5 font-semibold">Strongest objection and answer</h4>
      <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
        {output.strongest_objection.statement}
      </p>
      <p className="text-muted mt-2 whitespace-pre-wrap wrap-anywhere">
        Answer: {output.strongest_objection.answer}
      </p>

      <h4 className="mt-5 font-semibold">Doubt</h4>
      <p className="mt-1 whitespace-pre-wrap wrap-anywhere">{output.doubt}</p>
    </div>
  );
}

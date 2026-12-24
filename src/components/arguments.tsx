import { PlainState } from "@/components/agent-status";
import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
import type { AgentView, RunView } from "@/lib/runs/service";
import type { AdvocateOutput } from "@/lib/schemas/advocate";
import { describeAgent } from "@/lib/view/agent-state";
import type { Roster } from "@/lib/view/roster";
import { agentModelLine } from "@/lib/view/run-state";

const SIDES = [
  { side: "defence", heading: "Defence" },
  { side: "prosecution", heading: "Prosecution" },
] as const;

export function Arguments({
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
    <section aria-labelledby="arguments-heading" className="mt-12">
      <h2 id="arguments-heading" className="text-2xl font-semibold">
        The four arguments
      </h2>
      {SIDES.map(({ side, heading }) => (
        <div key={side} className="mt-6">
          <h3 className="text-xl font-semibold">{heading}</h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {ADVOCATE_KEYS.filter((k) => roster.advocates[k].side === side).map(
              (key) => {
                const agent = agents.find((a) => a.key === key);
                if (!agent) return null;
                return (
                  <Advocate
                    key={key}
                    advocateKey={key}
                    agent={agent}
                    version={version}
                    roster={roster}
                    now={now}
                    onShowRaw={onShowRaw}
                  />
                );
              },
            )}
          </div>
        </div>
      ))}
    </section>
  );
}

function Advocate({
  advocateKey,
  agent,
  version,
  roster,
  now,
  onShowRaw,
}: {
  advocateKey: AdvocateKey;
  agent: AgentView;
  version: RunView["version"];
  roster: Roster;
  now: number | null;
  onShowRaw: (key: string) => void;
}) {
  const profile = roster.advocates[advocateKey];
  const state = describeAgent(agent, now);
  const modelLine = agentModelLine(version, agent);
  return (
    <article className="border-border min-w-0 rounded-md border p-4">
      <h4 className="text-lg font-semibold">{profile.name}</h4>
      <p className="text-muted text-sm">
        {profile.title}. Speaks for {profile.speaksFor}.
      </p>
      {modelLine ? (
        <p className="text-muted text-sm wrap-anywhere">{modelLine}</p>
      ) : null}
      <div className="mt-3">
        {state.kind === "advocate_ok" ? (
          <Argument output={state.output} />
        ) : state.kind === "judge_ok" ? null : (
          <PlainState
            state={state}
            level="h5"
            onShowRaw={() => onShowRaw(agent.key)}
          />
        )}
      </div>
    </article>
  );
}

function Argument({ output }: { output: AdvocateOutput }) {
  return (
    <div>
      <p className="whitespace-pre-wrap wrap-anywhere">
        <span className="font-semibold">Position: </span>
        {output.position}
      </p>
      <details className="mt-3">
        <summary className="cursor-pointer font-medium">
          Show the full argument
        </summary>
        <div className="mt-3">
          <h5 className="font-semibold">Points</h5>
          <ol className="mt-1 list-decimal space-y-3 pl-5">
            {output.points.map((p, i) => (
              <li key={i} className="wrap-anywhere">
                <span className="whitespace-pre-wrap">{p.point}</span>
                <span className="text-muted mt-1 block text-sm whitespace-pre-wrap">
                  Facts: {p.facts}
                </span>
              </li>
            ))}
          </ol>

          <h5 className="mt-4 font-semibold">Strongest point against</h5>
          <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
            {output.strongest_point_against.statement}
          </p>
          <p className="text-muted mt-2 text-sm whitespace-pre-wrap wrap-anywhere">
            Answer: {output.strongest_point_against.answer}
          </p>

          <h5 className="mt-4 font-semibold">Doubt</h5>
          <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
            {output.doubt}
          </p>

          <h5 className="mt-4 font-semibold">Closing</h5>
          <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
            {output.closing}
          </p>
        </div>
      </details>
    </div>
  );
}

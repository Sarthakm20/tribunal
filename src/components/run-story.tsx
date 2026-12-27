"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { PlainState } from "@/components/agent-status";
import { Argument } from "@/components/arguments";
import { artStyle } from "@/components/portrait";
import { Ruling } from "@/components/rulings";
import { VoiceButton } from "@/components/voice-button";
import {
  ADVOCATE_KEYS,
  JUDGE_KEYS,
  type AdvocateKey,
  type JudgeKey,
} from "@/lib/assets/keys";
import type { AgentView, RunView } from "@/lib/runs/service";
import { describeAgent, type AgentState } from "@/lib/view/agent-state";
import { JUDGE_SHORT_NAMES, type Roster } from "@/lib/view/roster";
import {
  RECORD_INDEX,
  STORY,
  canGoNext,
  hasSettled,
  nextLabel,
  opinionCount,
} from "@/lib/view/run-story";
import { agentModelLine } from "@/lib/view/run-state";
import { voiceEngine } from "@/lib/voice/engine";
import { advocateScript, judgeScript } from "@/lib/voice/script";

const THRONE = { "--art": 'url("/art/throne-room.webp")' } as CSSProperties;

/**
 * The run, one page at a time: the advocates preparing, then each of the 7
 * opinions on its own page, then the full record. Next stays locked until the
 * page it leads to has its answer (or its failure), so no page is ever empty.
 */
export function RunStory({
  run,
  roster,
  now,
  index,
  settled,
  header,
  notice,
  onGo,
  onShowRaw,
}: {
  run: RunView;
  roster: Roster;
  now: number | null;
  index: number;
  settled: boolean;
  header: ReactNode;
  /** A lost connection or a server problem, shown on every page. */
  notice: string | null;
  onGo: (index: number) => void;
  onShowRaw: (key: string) => void;
}) {
  const step = STORY[index];
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the new page's heading when the page changes.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [index]);

  // The voices: the model loads while the advocates prepare, and the opinion
  // on screen and the next one are voiced as soon as their text is in, in
  // the same voice the character used in the introduction.
  useEffect(() => {
    const engine = voiceEngine();
    engine.prepare();
    return () => engine.pause();
  }, []);
  useEffect(() => {
    voiceEngine().pause();
  }, [index]);
  useEffect(() => {
    const engine = voiceEngine();
    for (const i of [index, index + 1]) {
      const at = STORY[i];
      if (!at || (at.kind !== "advocate" && at.kind !== "judge")) continue;
      const agent = run.agents.find((a) => a.key === at.key);
      if (!agent) continue;
      const state = describeAgent(agent, null);
      if (state.kind === "advocate_ok") {
        engine.request(voiceId(run.id, at.key), at.key, advocateScript(state.output));
      } else if (state.kind === "judge_ok") {
        engine.request(voiceId(run.id, at.key), at.key, judgeScript(state.output));
      }
    }
  }, [index, run.agents, run.id]);

  const open = canGoNext(index, run.agents);
  const label = nextLabel(index, run.agents, roster);
  const count = opinionCount(index);

  return (
    <div className="story">
      <StoryChips agents={run.agents} index={index} />

      <div key={index} className="story-page story-enter">
        {step.kind === "preparing" ? (
          <Preparing
            agents={run.agents}
            roster={roster}
            now={now}
            header={header}
            headingRef={headingRef}
            settled={settled}
            onRecord={() => onGo(RECORD_INDEX)}
          />
        ) : step.kind === "advocate" || step.kind === "judge" ? (
          <Opinion
            voice={voiceId(run.id, step.key)}
            stepKey={step.key}
            agent={run.agents.find((a) => a.key === step.key)}
            version={run.version}
            roster={roster}
            now={now}
            count={count}
            headingRef={headingRef}
            onShowRaw={() => onShowRaw(step.key)}
          />
        ) : null}
      </div>

      <div role="status" aria-live="polite" className="story-notice">
        {notice && step.kind !== "preparing" ? (
          <p className="wrap-anywhere">{notice}</p>
        ) : null}
      </div>

      <nav className="story-nav" aria-label="Pages of this run">
        <button
          type="button"
          className="ghost-button"
          onClick={() => onGo(index - 1)}
          disabled={index === 0}
        >
          Back
        </button>
        <p className="text-muted story-nav-count">{count ?? ""}</p>
        <button
          type="button"
          className="primary-button story-next"
          onClick={() => onGo(index + 1)}
          disabled={!open}
        >
          {open ? null : <span className="waiting-dot" aria-hidden="true" />}
          {label}
        </button>
      </nav>
    </div>
  );
}

/** A row of small portraits: where the reader is, and who is ready. */
function StoryChips({
  agents,
  index,
}: {
  agents: readonly AgentView[];
  index: number;
}) {
  return (
    <ul className="story-chips" aria-hidden="true">
      {STORY.map((step, i) => {
        if (step.kind !== "advocate" && step.kind !== "judge") return null;
        const ready = hasSettled(agents.find((a) => a.key === step.key));
        return (
          <li
            key={step.key}
            className={`story-chip${i === index ? " is-current" : ""}${ready ? " is-ready" : " is-waiting"}`}
            style={artStyle(step.key)}
          />
        );
      })}
    </ul>
  );
}

function statusWord(state: AgentState): string {
  switch (state.kind) {
    case "advocate_ok":
    case "judge_ok":
      return "Ready";
    case "failed":
      return "Failed";
    case "running":
      return state.elapsedSeconds !== null
        ? `${state.text} ${state.elapsedSeconds} s`
        : state.text;
    default:
      return state.text;
  }
}

/** The first page: the court waits while the advocates prepare. */
function Preparing({
  agents,
  roster,
  now,
  header,
  headingRef,
  settled,
  onRecord,
}: {
  agents: readonly AgentView[];
  roster: Roster;
  now: number | null;
  header: ReactNode;
  headingRef: React.Ref<HTMLHeadingElement>;
  settled: boolean;
  onRecord: () => void;
}) {
  return (
    <div>
      <div className="story-banner" style={THRONE}>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="story-banner-title font-display"
        >
          The characters are preparing their cases
        </h2>
        <p className="story-banner-text">
          All four advocates are writing at once. The three judges rule after
          they have read all four arguments.
        </p>
      </div>

      <ul className="prep-grid">
        {ADVOCATE_KEYS.map((key: AdvocateKey) => {
          const agent = agents.find((a) => a.key === key);
          const state = agent ? describeAgent(agent, now) : null;
          const working =
            agent?.status === "running" || agent?.status === "pending";
          return (
            <li key={key} className="prep-card">
              <span
                className={`prep-arch${working ? " is-working" : ""}`}
                style={artStyle(key)}
                aria-hidden="true"
              />
              <p className="reading-caps mt-2 text-lg">
                {roster.advocates[key].name}
              </p>
              <p className="text-muted text-sm">
                {state ? statusWord(state) : ""}
              </p>
            </li>
          );
        })}
      </ul>

      <ul className="prep-judges">
        {JUDGE_KEYS.map((key: JudgeKey) => {
          const agent = agents.find((a) => a.key === key);
          const state = agent ? describeAgent(agent, now) : null;
          return (
            <li key={key} className="prep-judge">
              <span
                className="prep-judge-art"
                style={artStyle(key)}
                aria-hidden="true"
              />
              <span>
                <span className="block font-semibold">
                  {JUDGE_SHORT_NAMES[key]}
                </span>
                <span className="text-muted block text-sm">
                  {state ? statusWord(state) : ""}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-6">{header}</div>

      {settled ? (
        <p className="mt-4">
          <button type="button" className="link-button" onClick={onRecord}>
            Go to the full record
          </button>
        </p>
      ) : null}
    </div>
  );
}

/** One opinion on its own page: the speaker's art, then the whole answer. */
function voiceId(runId: string, key: string): string {
  return `${runId}:${key}`;
}

function Opinion({
  voice,
  stepKey,
  agent,
  version,
  roster,
  now,
  count,
  headingRef,
  onShowRaw,
}: {
  /** The opinion's place in the voice engine. */
  voice: string;
  stepKey: AdvocateKey | JudgeKey;
  agent: AgentView | undefined;
  version: RunView["version"];
  roster: Roster;
  now: number | null;
  count: string | null;
  headingRef: React.Ref<HTMLHeadingElement>;
  onShowRaw: () => void;
}) {
  const isJudge = (JUDGE_KEYS as readonly string[]).includes(stepKey);
  const advocate = isJudge ? null : roster.advocates[stepKey as AdvocateKey];
  const judge = isJudge ? roster.judges[stepKey as JudgeKey] : null;
  const state = agent ? describeAgent(agent, now) : null;
  const modelLine = agent ? agentModelLine(version, agent) : null;

  const kicker = advocate
    ? advocate.side === "defence"
      ? "Defence"
      : "Prosecution"
    : "The bench";
  const name = advocate ? advocate.name : (judge?.name ?? stepKey);
  const sub = advocate
    ? `${advocate.title}. Speaks for ${advocate.speaksFor}.`
    : `Based on ${judge?.basedOn ?? ""}`;

  return (
    <article>
      <div className="stage-portrait story-hero" style={artStyle(stepKey)}>
        <span className="stage-portrait-art" aria-hidden="true" />
        <div className="story-hero-text">
          <p className="story-kicker">
            {kicker}
            {count ? (
              <span className="story-kicker-count"> · {count}</span>
            ) : null}
          </p>
          <h2 ref={headingRef} tabIndex={-1} className="story-name">
            {name}
          </h2>
          <p className="story-sub">{sub}</p>
        </div>
      </div>

      <div className="record-card story-body mt-5 p-5 sm:p-6">
        {modelLine ? (
          <p className="text-muted mb-3 wrap-anywhere">{modelLine}</p>
        ) : null}
        {state?.kind === "advocate_ok" || state?.kind === "judge_ok" ? (
          <VoiceButton id={voice} name={name} />
        ) : null}
        {state === null ? null : state.kind === "advocate_ok" ? (
          <Argument output={state.output} expanded />
        ) : state.kind === "judge_ok" ? (
          <Ruling output={state.output} />
        ) : (
          <PlainState state={state} onShowRaw={onShowRaw} />
        )}
      </div>
    </article>
  );
}

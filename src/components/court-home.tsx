"use client";

import Link from "next/link";
import {
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Figure } from "@/components/figure";
import { Hall } from "@/components/hall";
import { HomeForm } from "@/components/home-form";
import type { Version } from "@/lib/models";
import { INTRO } from "@/lib/view/intro";
import {
  INITIAL_FLOW,
  boxClickContinues,
  entryLength,
  entryText,
  flowReducer,
  progressLabel,
  speakersInOrder,
  visibleText,
} from "@/lib/view/intro-flow";

const TYPE_DELAY_MS = 26;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/** The home page: title, introduction, choice (decision 0012). */
export function CourtHome({ initialText }: { initialText: string }) {
  const [flow, dispatch] = useReducer(flowReducer, INITIAL_FLOW);
  const [text, setText] = useState(initialText);
  const [version, setVersion] = useState<Version>("one-model");
  const reduced = usePrefersReducedMotion();

  const titleRef = useRef<HTMLHeadingElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const choiceRef = useRef<HTMLHeadingElement>(null);

  // Move focus when the step changes (not on the first render).
  const previousStep = useRef(flow.step);
  useEffect(() => {
    if (previousStep.current === flow.step) return;
    previousStep.current = flow.step;
    const target =
      flow.step === "title"
        ? titleRef.current
        : flow.step === "intro"
          ? continueRef.current
          : choiceRef.current;
    target?.focus();
  }, [flow.step]);

  // The typewriter: one character at a time, never with reduced motion.
  useEffect(() => {
    if (flow.step !== "intro" || reduced) return;
    if (flow.revealed >= entryLength(flow.index)) return;
    const timer = setTimeout(
      () => dispatch({ type: "tick", amount: 1 }),
      TYPE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [flow, reduced]);

  return (
    <Hall
      dim={flow.step === "choice"}
      className={flow.step === "choice" ? undefined : "hall-fit"}
    >
      <div className="scene">
        {flow.step === "title" ? (
          <TitleScene
            headingRef={titleRef}
            onEnter={() => dispatch({ type: "enter", instant: reduced })}
            onSkip={() => dispatch({ type: "skip" })}
          />
        ) : flow.step === "intro" ? (
          <IntroScene
            index={flow.index}
            revealed={flow.revealed}
            reduced={reduced}
            continueRef={continueRef}
            onContinue={() => dispatch({ type: "continue", instant: reduced })}
            onBack={() => dispatch({ type: "back" })}
            onSkip={() => dispatch({ type: "skip" })}
          />
        ) : (
          <HomeForm
            text={text}
            onTextChange={setText}
            version={version}
            onVersionChange={setVersion}
            onHearAgain={() => dispatch({ type: "again", instant: reduced })}
            headingRef={choiceRef}
          />
        )}
      </div>
    </Hall>
  );
}

function Crest() {
  // Abstract heraldry: a ring of seven points around a diamond.
  return (
    <svg
      viewBox="0 0 80 80"
      className="h-[clamp(3.5rem,10dvh,5rem)] w-[clamp(3.5rem,10dvh,5rem)]"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="40" cy="40" r="34" fill="none" stroke="#e8c77a" strokeWidth="2" />
      <path d="M40 18 L62 40 L40 62 L18 40 Z" fill="none" stroke="#e8c77a" strokeWidth="2" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
        return (
          <circle
            key={i}
            cx={40 + Math.cos(a) * 34}
            cy={40 + Math.sin(a) * 34}
            r="3.4"
            fill="#e8c77a"
          />
        );
      })}
      <circle cx="40" cy="40" r="4" fill="#9a2f26" stroke="#e8c77a" />
    </svg>
  );
}

function TitleScene({
  headingRef,
  onEnter,
  onSkip,
}: {
  headingRef: React.Ref<HTMLHeadingElement>;
  onEnter: () => void;
  onSkip: () => void;
}) {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-4 text-center">
      <Crest />
      <div>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-accent font-bold"
          style={{
            fontSize: "clamp(2.6rem, min(11vw, 8dvh), 4.5rem)",
            textShadow: "0 0 28px rgba(246, 185, 74, 0.35)",
          }}
        >
          The Final Judgment
        </h1>
        <p className="font-display mt-2 text-2xl sm:text-3xl">
          The Tribunal of Case TRB-JS-001
        </p>
      </div>
      <p className="max-w-xl text-xl">
        Four advocates argue. Three judges rule alone. The final judgment is
        yours.
      </p>
      <button type="button" className="primary-button mt-2" onClick={onEnter}>
        Enter the court
      </button>
      <p className="flex flex-wrap justify-center gap-x-8 gap-y-2">
        <button type="button" className="link-button" onClick={onSkip}>
          Skip to the case
        </button>
        <Link href="/runs">Past runs</Link>
      </p>
      <div
        className="mt-2 flex w-full max-w-3xl items-end justify-center gap-1 sm:gap-3"
        aria-hidden="true"
      >
        {speakersInOrder().map((who) => (
          <Figure
            key={who}
            who={who}
            state="dim"
            className="h-auto max-w-[5.2rem] min-w-0 flex-1"
          />
        ))}
      </div>
    </div>
  );
}

function IntroScene({
  index,
  revealed,
  reduced,
  continueRef,
  onContinue,
  onBack,
  onSkip,
}: {
  index: number;
  revealed: number;
  reduced: boolean;
  continueRef: React.Ref<HTMLButtonElement>;
  onContinue: () => void;
  onBack: () => void;
  onSkip: () => void;
}) {
  const entry = INTRO[index];
  const full = entryText(index);
  const shown = reduced ? full : visibleText(full, revealed);  const spoken = `${entry.name}. ${entry.role}. ${entry.lines.join(" ")}`;

  return (
    <div className="intro">
      <h1 className="sr-only">The introduction</h1>
      {/* Screen readers get each full line at once, not letter by letter. */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {spoken}
      </div>

      <div className="intro-stage">
        <div className="intro-stage-inner">
          <div key={index} className="rise-in">
            <Figure who={entry.speaker} state="lit" className="figure-stage" />
          </div>
        </div>
      </div>

      <div
        className="dialogue"
        // A click on the box is the same as Continue, except on a control
        // inside it, or when the reader is selecting text.
        onClick={(e) => {
          const onControl = (e.target as HTMLElement).closest("button, a") !== null;
          const selected = window.getSelection()?.toString() ?? "";
          if (boxClickContinues(onControl, selected)) onContinue();
        }}
      >
        <p className="name-plate">{entry.name}</p>
        <button type="button" className="link-button dialogue-skip" onClick={onSkip}>
          Skip to the case
        </button>
        {/* Every entry is laid out in the same cell, so the box keeps one
            height for all speakers; only the current one is visible. */}
        <div className="dialogue-text grid" aria-hidden="true">
          {INTRO.map((other, i) => (
            <div key={i} className="invisible col-start-1 row-start-1">
              <p>{other.role}</p>
              <div className="mt-1">
                <Paragraphs text={entryText(i)} />
              </div>
            </div>
          ))}
          <div className="col-start-1 row-start-1">
            <p className="text-muted">{entry.role}</p>
            <div className="mt-1">
              <Paragraphs text={shown} />
            </div>
          </div>
        </div>
        <div className="dialogue-actions">
          <button type="button" className="ghost-button" onClick={onBack}>
            Back
          </button>
          <button
            ref={continueRef}
            type="button"
            className="primary-button"
            onClick={onContinue}
          >
            Continue
          </button>
          <p className="text-muted ml-auto">{progressLabel(index)}</p>
        </div>
      </div>

      <ul className="speaker-chips" aria-hidden="true">
        {speakersInOrder().map((who) => {
          const current = who === entry.speaker;
          return (
            <li
              key={who}
              className={`speaker-chip ${current ? "speaker-chip-on" : "speaker-chip-off"}`}
            >
              <Figure who={who} state={current ? "lit" : "normal"} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <p key={i} className={i > 0 ? "mt-2" : undefined}>
          {line}
        </p>
      ))}
    </>
  );
}

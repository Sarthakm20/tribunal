"use client";

import {
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AmbientSound } from "@/components/ambient-sound";
import { EntranceArt } from "@/components/entrance-cover";
import { Figure } from "@/components/figure";
import { Hall } from "@/components/hall";
import { HomeForm } from "@/components/home-form";
import { OpeningScene } from "@/components/opening-scene";
import { artStyle, hasPortrait } from "@/components/portrait";
import { introClip } from "@/lib/voice/cast";
import { Sign } from "@/components/seat";
import { ADVOCATE_KEYS, type AdvocateKey } from "@/lib/assets/keys";
import type { Version } from "@/lib/models";
import { INTRO } from "@/lib/view/intro";
import { HOME_EVENT, SKIP_EVENT, takeSkipRequest } from "@/lib/view/site-nav";
import type { Roster } from "@/lib/view/roster";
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
export function CourtHome({
  initialText,
  roster,
}: {
  initialText: string;
  roster: Roster;
}) {
  const [flow, dispatch] = useReducer(flowReducer, INITIAL_FLOW);
  const [version, setVersion] = useState<Version>("one-model");
  const reduced = usePrefersReducedMotion();

  const titleRef = useRef<HTMLHeadingElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const choiceRef = useRef<HTMLHeadingElement>(null);

  // The top bar's "The Tribunal" and "Skip to the case" act on this page
  // without reloading it; a skip asked from another page waits in session storage.
  useEffect(() => {
    const home = () => dispatch({ type: "home" });
    const skip = () => dispatch({ type: "skip" });
    window.addEventListener(HOME_EVENT, home);
    window.addEventListener(SKIP_EVENT, skip);
    if (takeSkipRequest()) skip();
    return () => {
      window.removeEventListener(HOME_EVENT, home);
      window.removeEventListener(SKIP_EVENT, skip);
    };
  }, []);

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

  // Each introduction is spoken in its character's recorded voice. There is
  // no button: the first clip starts inside the tap on "Enter the court" (or
  // "Hear the introduction again"), which lets the browser play the rest.
  const voice = useRef<HTMLAudioElement | null>(null);
  function speak(index: number) {
    let audio = voice.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = "auto";
      voice.current = audio;
    }
    const clip = introClip(index, INTRO[index].speaker);
    if (audio.dataset.clip === clip) return;
    audio.dataset.clip = clip;
    audio.src = clip;
    // A browser that still blocks the sound just stays silent; the words are on the screen.
    audio.play().catch(() => {});
  }
  useEffect(() => {
    if (flow.step === "intro") {
      speak(flow.index);
      return;
    }
    const audio = voice.current;
    if (audio) {
      audio.pause();
      delete audio.dataset.clip;
    }
  }, [flow.step, flow.index]);
  useEffect(() => () => voice.current?.pause(), []);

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
      art={
        flow.step === "title" ? (
          <EntranceArt />
        ) : flow.step === "intro" && hasPortrait(INTRO[flow.index].speaker) ? (
          // Behind a speaker: a soft wash of that speaker's own art, not the bench.
          <div
            key={INTRO[flow.index].speaker}
            className="hall-room hall-speaker"
            style={artStyle(INTRO[flow.index].speaker)}
          />
        ) : undefined
      }
    >
      <div className={flow.step === "title" ? "scene scene-cover" : "scene"}>
        {flow.step === "title" ? (
          <TitleScene
            headingRef={titleRef}
            onEnter={() => {
              speak(0);
              dispatch({ type: "enter", instant: reduced });
            }}
          />
        ) : flow.step === "intro" ? (
          <IntroScene
            index={flow.index}
            revealed={flow.revealed}
            reduced={reduced}
            roster={roster}
            continueRef={continueRef}
            onContinue={() => dispatch({ type: "continue", instant: reduced })}
            onBack={() => dispatch({ type: "back" })}
            onSkip={() => dispatch({ type: "skip" })}
          />
        ) : (
          <HomeForm
            text={initialText}
            version={version}
            onVersionChange={setVersion}
            onHearAgain={() => {
              speak(0);
              dispatch({ type: "again", instant: reduced });
            }}
            headingRef={choiceRef}
          />
        )}
      </div>
    </Hall>
  );
}

function TitleScene({
  headingRef,
  onEnter,
}: {
  headingRef: React.Ref<HTMLHeadingElement>;
  onEnter: () => void;
}) {
  // The picture is the cover; this is the caption slab in its lower third.
  return (
    <>
      <AmbientSound />
      <div className="cover-caption">
        <p className="cover-kicker">
          Tribunal <span aria-hidden="true">◆</span> A court of seven
        </p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="cover-title"
          data-text="The Final Judgment"
        >
          The Final Judgment
        </h1>
        <div className="cover-row">
          <p className="cover-sentence">
            Four advocates argue. Three judges rule alone. The final judgment is
            yours.
          </p>
          <button type="button" className="primary-button" onClick={onEnter}>
            Enter the court
          </button>
        </div>
      </div>
    </>
  );
}

function IntroScene({
  index,
  revealed,
  reduced,
  roster,
  continueRef,
  onContinue,
  onBack,
  onSkip,
}: {
  index: number;
  revealed: number;
  reduced: boolean;
  roster: Roster;
  continueRef: React.Ref<HTMLButtonElement>;
  onContinue: () => void;
  onBack: () => void;
  onSkip: () => void;
}) {
  const entry = INTRO[index];
  const full = entryText(index);
  const shown = reduced ? full : visibleText(full, revealed);
  const spoken = `${entry.name}. ${entry.role}. ${entry.lines.join(" ")}`;
  const advocate = (ADVOCATE_KEYS as readonly string[]).includes(entry.speaker)
    ? roster.advocates[entry.speaker as AdvocateKey]
    : null;

  return (
    <div className="intro">
      <h1 className="sr-only">The introduction</h1>
      {/* Screen readers get each full line at once, not letter by letter. */}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {spoken}
      </div>

      <div className="intro-stage">
        <div className="intro-stage-inner">
          {index === 0 ? (
            // The Herald's first speech: the whole court, not one figure.
            <div key={index} className="rise-in opening-wrap">
              <OpeningScene />
            </div>
          ) : hasPortrait(entry.speaker) ? (
            // A speaker with art: the art is the panel, with nobody behind it.
            <div
              key={index}
              className={`rise-in stage-portrait${advocate ? "" : " stage-portrait-center"}`}
              style={artStyle(entry.speaker)}
            >
              <span className="stage-portrait-art" aria-hidden="true" />
              {advocate ? (
                <div className="stage-portrait-sign">
                  <Sign name={advocate.name} />
                </div>
              ) : null}
            </div>
          ) : (
            <div key={index} className="rise-in stage-figure">
              {/* The same space is kept for every speaker, so the figure
                  does not change size when a sign appears. */}
              <div className="sign-slot">
                {advocate ? <Sign name={advocate.name} /> : null}
              </div>
              <Figure
                who={entry.speaker}
                state="lit"
                className="figure-stage"
              />
              {/* a timber ledge under the figure, where the drawing is cut at the waist */}
              <span className="stage-ledge" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>

      <div
        className="dialogue"
        // A click on the box is the same as Continue, except on a control
        // inside it, or when the reader is selecting text.
        onClick={(e) => {
          const onControl =
            (e.target as HTMLElement).closest("button, a") !== null;
          const selected = window.getSelection()?.toString() ?? "";
          if (boxClickContinues(onControl, selected)) onContinue();
        }}
      >
        <p className="name-plate">{entry.name}</p>
        <button
          type="button"
          className="link-button dialogue-skip"
          onClick={onSkip}
        >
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
              <Figure
                who={who}
                state={current ? "lit" : "normal"}
                detail={false}
              />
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

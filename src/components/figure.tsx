import { useId } from "react";
import type { AgentState } from "@/lib/view/agent-state";
import type { Speaker } from "@/lib/view/intro";
import { darken, lighten } from "./colour";
import { PEOPLE, ROBES } from "./people";
import { INK, MIRROR } from "./people/ink";

/**
 * The court's people, drawn in code as an inked comic (decision 0014). Each
 * person is one small component in `people/`. Original art: nothing here is
 * modelled on the TV series.
 */

export type FigureKey = Speaker;
export type FigureState = "normal" | "lit" | "dim";

/** Robe colours of the 7 participants, used for the seals of version 2. */
export const PARTICIPANT_COLOURS: readonly string[] = [
  ROBES["jon-snow"],
  ROBES["tyrion-lannister"],
  ROBES["daenerys-targaryen"],
  ROBES["grey-worm"],
  ROBES["judge-a"],
  ROBES["judge-b"],
  ROBES["judge-c"],
];

export const WAX_RED = "#9a2f26";

// Preview artwork: externally hosted illustrations; see docs/portrait-credits.md.
const PORTRAITS: Partial<Record<FigureKey, string>> = {
  "jon-snow": "https://mir-s3-cdn-cf.behance.net/project_modules/1400/cacc2058492333.5a0884d1daa7e.jpg",
  "tyrion-lannister": "https://mir-s3-cdn-cf.behance.net/project_modules/max_1200/af077f58492333.5a088ced6db39.jpg",
  "daenerys-targaryen": "https://mir-s3-cdn-cf.behance.net/project_modules/fs/50e97458492333.5a28763d57601.jpg",
  "grey-worm": "https://img-9gag-fun.9cache.com/photo/aVM3Y0w_460s.jpg",
};

/**
 * Everyone is drawn facing right and mirrored when they face left: the
 * prosecution turns to its left, the defence to its right, and the three
 * judges all turn the same way.
 */
const FACES_LEFT: ReadonlySet<FigureKey> = new Set<FigureKey>(["daenerys-targaryen", "grey-worm", "judge-a", "judge-b", "judge-c"]);

/** Lit while the agent runs, dimmed while it waits or was not run. */
export function figureStateFor(kind: AgentState["kind"]): FigureState {
  if (kind === "running") return "lit";
  if (kind === "waiting" || kind === "not_run") return "dim";
  return "normal";
}

export function Figure({
  who,
  state = "normal",
  label,
  className,
  detail = true,
}: {
  who: FigureKey;
  state?: FigureState;
  /** Names the figure for screen readers. Without it the drawing is hidden from them. */
  label?: string;
  className?: string;
  /** Leave false for very small drawings: it drops the fine lines. */
  detail?: boolean;
}) {
  const uid = `f${useId().replace(/:/g, "")}`;
  const Person = PEOPLE[who];
  const flip = FACES_LEFT.has(who);\n  const portrait = PORTRAITS[who];
  return (
    <svg
      viewBox="0 0 240 280"
      className={`figure figure-${state}${className ? ` ${className}` : ""}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {portrait ? (\n        <image href={portrait} x="0" y="0" width="240" height="280" preserveAspectRatio="xMidYMid slice" />\n      ) : <>\n      <defs>
        {/* cut flat at the waist; props may rise above the head and out to the sides */}
        <clipPath id={`${uid}-all`}>
          <rect x="-140" y="-140" width="520" height="420" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-all)`}>
        <g transform={flip ? MIRROR : undefined}>
          <Person uid={uid} detail={detail} flip={flip} />
        </g>
      </g>
    </svg>
  );
}

/** A wax seal. Version 1 shows 7 identical ones, version 2 shows 7 colours. */
export function Seal({ colour, className }: { colour: string; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <path
        d="M24 3 Q31 2 35 7 Q42 8 43 15 Q47 21 43 28 Q44 36 37 40 Q32 46 24 45 Q16 46 11 40 Q4 36 5 28 Q1 21 5 15 Q6 8 13 7 Q17 2 24 3 Z"
        fill={colour}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M33 8 Q42 8 43 15 Q47 21 43 28 Q44 36 37 40 Q40 28 33 8 Z" fill={darken(colour, 0.4)} />
      <path d="M12 10 Q17 5 24 6 Q16 9 12 16 Z" fill={lighten(colour, 0.35)} />
      <circle cx="24" cy="24" r="14" fill="none" stroke={INK} strokeWidth="2" opacity="0.8" />
      <path d="M24 15 L33 24 L24 33 L15 24 Z" fill="none" stroke={INK} strokeWidth="2" opacity="0.8" strokeLinejoin="round" />
    </svg>
  );
}

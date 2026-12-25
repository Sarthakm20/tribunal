import { useId } from "react";
import type { AgentState } from "@/lib/view/agent-state";
import type { Speaker } from "@/lib/view/intro";
import { darken, lighten } from "./colour";
import { POSES, Hand, Prop, Sleeve, type Emblem } from "./figure-parts";

/**
 * The court's officers, drawn in code (decisions 0012 and 0013). One component
 * draws a robed, hooded, faceless figure from the waist up, with sleeves and
 * simple hands. Each officer changes the robe colour, the silhouette (hood,
 * shoulders, collar) and the held object. Original art: abstract heraldry
 * only, nothing from the TV series.
 */

export type FigureKey = Speaker;
export type FigureState = "normal" | "lit" | "dim";

type Shoulders = "broad" | "round" | "narrow" | "sloped" | "formal";
type Hood = "pointed" | "round" | "deep" | "slim" | "cap";
type Collar = "none" | "stand" | "cowl" | "shawl" | "high";

type Look = {
  robe: string;
  trim: string;
  shoulders: Shoulders;
  hood: Hood;
  collar: Collar;
  emblem: Emblem;
};

const GOLD = "#e8c77a";

export const LOOKS: Record<FigureKey, Look> = {
  herald: {
    robe: "#7a5a2c",
    trim: "#e8c77a",
    shoulders: "broad",
    hood: "pointed",
    collar: "shawl",
    emblem: "horn",
  },
  "jon-snow": {
    robe: "#2f6a73",
    trim: "#a9d4d6",
    shoulders: "round",
    hood: "round",
    collar: "stand",
    emblem: "shield",
  },
  "tyrion-lannister": {
    robe: "#4a4d9a",
    trim: "#c4c6f0",
    shoulders: "narrow",
    hood: "deep",
    collar: "cowl",
    emblem: "book",
  },
  "daenerys-targaryen": {
    robe: "#b0702c",
    trim: "#f6d9a0",
    shoulders: "sloped",
    hood: "round",
    collar: "cowl",
    emblem: "sun",
  },
  "grey-worm": {
    robe: "#6e6c63",
    trim: "#d9d6c8",
    shoulders: "broad",
    hood: "slim",
    collar: "none",
    emblem: "spear",
  },
  // The three judges share one formal cut: same shoulders, hood, collar and pose.
  "judge-a": {
    robe: "#4b5f82",
    trim: "#e8c77a",
    shoulders: "formal",
    hood: "cap",
    collar: "high",
    emblem: "plumb",
  },
  "judge-b": {
    robe: "#4f6d4a",
    trim: "#e8c77a",
    shoulders: "formal",
    hood: "cap",
    collar: "high",
    emblem: "balance",
  },
  "judge-c": {
    robe: "#6d4c78",
    trim: "#e8c77a",
    shoulders: "formal",
    hood: "cap",
    collar: "high",
    emblem: "ring",
  },
};

/** Robe colours of the 7 participants, used for the seals of version 2. */
export const PARTICIPANT_COLOURS: readonly string[] = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
  "judge-a",
  "judge-b",
  "judge-c",
].map((key) => LOOKS[key as FigureKey].robe);

export const WAX_RED = "#9a2f26";

/** Lit while the agent runs, dimmed while it waits or was not run. */
export function figureStateFor(kind: AgentState["kind"]): FigureState {
  if (kind === "running") return "lit";
  if (kind === "waiting" || kind === "not_run") return "dim";
  return "normal";
}

const SHOULDERS: Record<Shoulders, string> = {
  broad:
    "M18 280 L26 206 Q32 168 78 150 L162 150 Q208 168 214 206 L222 280 Z",
  round:
    "M30 280 L36 212 Q44 172 84 152 L156 152 Q196 172 204 212 L210 280 Z",
  narrow:
    "M46 280 L52 214 Q58 178 90 155 L150 155 Q182 178 188 214 L194 280 Z",
  sloped:
    "M24 280 L40 224 Q52 178 88 157 L152 157 Q188 178 200 224 L216 280 Z",
  formal:
    "M28 280 L32 198 Q36 160 80 150 L160 150 Q204 160 208 198 L212 280 Z",
};

const HOODS: Record<Hood, string> = {
  pointed:
    "M120 12 Q162 60 166 118 Q168 150 150 162 L90 162 Q72 150 74 118 Q78 60 120 12 Z",
  round:
    "M120 24 Q174 26 174 104 Q174 150 154 162 L86 162 Q66 150 66 104 Q66 26 120 24 Z",
  deep: "M120 18 Q186 20 182 112 Q182 152 160 164 L80 164 Q58 152 58 112 Q54 20 120 18 Z",
  slim: "M120 16 Q160 22 160 108 Q160 148 146 162 L94 162 Q80 148 80 108 Q80 22 120 16 Z",
  cap: "M80 54 Q120 28 160 54 Q172 82 170 112 Q170 150 154 162 L86 162 Q70 150 70 112 Q68 82 80 54 Z",
};

/**
 * Open paths along the outer left edge only: from the bottom of the robe up
 * the shoulder to the neck, and from the bottom of the hood up to its top.
 * Nothing is drawn across the neck.
 */
const SHOULDER_RIM: Record<Shoulders, string> = {
  broad: "M18 280 L26 206 Q32 168 78 150",
  round: "M30 280 L36 212 Q44 172 84 152",
  narrow: "M46 280 L52 214 Q58 178 90 155",
  sloped: "M24 280 L40 224 Q52 178 88 157",
  formal: "M28 280 L32 198 Q36 160 80 150",
};

const HOOD_RIM: Record<Hood, string> = {
  pointed: "M90 162 Q72 150 74 118 Q78 60 120 12",
  round: "M86 162 Q66 150 66 104 Q66 26 120 24",
  deep: "M80 164 Q58 152 58 112 Q54 20 120 18",
  slim: "M94 162 Q80 148 80 108 Q80 22 120 16",
  cap: "M86 162 Q70 150 70 112 Q68 82 80 54 Q100 41 120 41",
};

const COLLARS: Record<Collar, string[]> = {
  none: [],
  stand: ["M80 160 L88 138 Q120 152 152 138 L160 160 Q120 176 80 160 Z"],
  cowl: ["M66 160 Q120 196 174 160 Q150 138 120 140 Q90 138 66 160 Z"],
  shawl: ["M82 150 L120 200 L158 150 L142 144 L120 172 L98 144 Z"],
  high: [
    "M62 164 L78 104 L110 160 Z",
    "M178 164 L162 104 L130 160 Z",
  ],
};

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
  /** Leave false for very small drawings: it drops folds, belt and fingers. */
  detail?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const look = LOOKS[who];
  const pose = POSES[look.emblem];
  const id = (name: string) => `${name}-${uid}`;
  const ref = (name: string) => `url(#${id(name)})`;

  const robeLight = lighten(look.robe, 0.22);
  const robeDark = darken(look.robe, 0.5);
  const trimDark = darken(look.trim, 0.35);

  return (
    <svg
      viewBox="0 0 240 280"
      className={`figure figure-${state}${className ? ` ${className}` : ""}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={id("robe")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={robeLight} />
          <stop offset="0.32" stopColor={look.robe} />
          <stop offset="1" stopColor={robeDark} />
        </linearGradient>
        <linearGradient id={id("hood")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={lighten(look.robe, 0.12)} />
          <stop offset="0.4" stopColor={darken(look.robe, 0.15)} />
          <stop offset="1" stopColor={darken(look.robe, 0.62)} />
        </linearGradient>
        <radialGradient id={id("face")} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#050308" />
          <stop offset="0.65" stopColor="#0b0710" />
          <stop offset="1" stopColor={darken(look.robe, 0.7)} />
        </radialGradient>
        <linearGradient id={id("trim")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={look.trim} />
          <stop offset="1" stopColor={trimDark} />
        </linearGradient>
        <linearGradient id={id("fade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.9" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={id("mask")}>
          <rect width="240" height="280" fill={ref("fade")} />
        </mask>
        <clipPath id={id("body")}>
          <path d={SHOULDERS[look.shoulders]} />
        </clipPath>
        <filter id={id("soft")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      <g mask={ref("mask")}>
        {/* shoulders and robe */}
        <path d={SHOULDERS[look.shoulders]} fill={ref("robe")} />
        {/* folds: shadow lines and soft highlights */}
        <g fill="none" strokeLinecap="round">
          <path d="M92 180 Q84 232 74 280" stroke={robeDark} strokeWidth="5" opacity="0.55" />
          <path d="M150 178 Q158 232 168 280" stroke={robeDark} strokeWidth="6" opacity="0.6" />
          <path d="M120 232 Q118 258 116 280" stroke={robeDark} strokeWidth="4" opacity="0.4" />
          <path d="M60 206 Q54 244 46 280" stroke={robeLight} strokeWidth="3" opacity="0.4" />
          <path d="M104 176 Q98 220 92 262" stroke={robeLight} strokeWidth="2.5" opacity="0.28" />
        </g>
        {detail ? (
          <g clipPath={ref("body")}>
            {/* an overlapping panel of cloth across the chest, with a soft edge */}
            <path
              d="M70 176 Q112 232 182 284 L240 284 L240 150 Z"
              fill={robeDark}
              opacity="0.16"
            />
            <path
              d="M70 176 Q112 232 182 284"
              fill="none"
              stroke={robeDark}
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.6"
            />
            <path
              d="M75 174 Q117 228 186 280"
              fill="none"
              stroke={robeLight}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.4"
            />
            {/* heavy hem folds */}
            <path d="M40 262 Q72 252 104 266 M136 268 Q170 254 204 264" fill="none" stroke={robeDark} strokeWidth="4" strokeLinecap="round" opacity="0.4" />
            {/* belt with a clasp */}
            <path d="M0 250 Q120 262 240 250 V264 Q120 276 0 264 Z" fill={darken(look.robe, 0.62)} />
            <path d="M0 252 Q120 264 240 252" fill="none" stroke={look.trim} strokeWidth="1.5" opacity="0.65" />
            <path d="M0 262 Q120 274 240 262" fill="none" stroke={look.trim} strokeWidth="1" opacity="0.4" />
            <path d="M120 250 L129 258 L120 267 L111 258 Z" fill={ref("trim")} stroke={darken(look.trim, 0.55)} strokeWidth="1.5" />
          </g>
        ) : null}
        {/* shadow under the hood */}
        <ellipse cx="120" cy="170" rx="58" ry="16" fill="#000" opacity="0.38" />

        {/* collar */}
        {COLLARS[look.collar].map((d, i) => (
          <path
            key={i}
            d={d}
            fill={ref("trim")}
            stroke={darken(look.trim, 0.55)}
            strokeWidth="1.5"
            opacity="0.92"
          />
        ))}

        {/* hood, with the face left in shadow */}
        <path d={HOODS[look.hood]} fill={ref("hood")} />
        {/* the soft edge of the hood */}
        <ellipse
          cx="120"
          cy="110"
          rx="37"
          ry="48"
          fill="none"
          stroke={lighten(look.robe, 0.1)}
          strokeWidth="7"
          opacity="0.5"
          filter={detail ? `url(#${id("soft")})` : undefined}
        />
        <ellipse cx="120" cy="110" rx="33" ry="44" fill={ref("face")} />
        <path
          d="M90 112 Q92 70 120 66 Q148 70 150 112"
          fill="none"
          stroke="#000"
          strokeWidth="6"
          opacity="0.35"
        />

        {/* rim light from the candle side */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={SHOULDER_RIM[look.shoulders]} stroke={GOLD} strokeWidth="2.5" opacity="0.6" />
          <path d={HOOD_RIM[look.hood]} stroke={GOLD} strokeWidth="2.5" opacity="0.7" />
        </g>

        {/* sleeves, the held object, then the hands on top */}
        <Sleeve d={pose.left} robe={look.robe} />
        <Sleeve d={pose.right} robe={look.robe} />
        <Prop kind={look.emblem} robe={look.robe} trim={look.trim} />
        {pose.hands.map(([x, y], i) => (
          <Hand key={i} x={x} y={y} trim={look.trim} detail={detail} />
        ))}
      </g>
    </svg>
  );
}

/** A wax seal. Version 1 shows 7 identical ones, version 2 shows 7 colours. */
export function Seal({ colour, className }: { colour: string; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gid = `seal-${uid}`;
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={gid} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={lighten(colour, 0.3)} />
          <stop offset="0.55" stopColor={colour} />
          <stop offset="1" stopColor={darken(colour, 0.45)} />
        </radialGradient>
      </defs>
      <path
        d="M24 3 Q31 2 35 7 Q42 8 43 15 Q47 21 43 28 Q44 36 37 40 Q32 46 24 45 Q16 46 11 40 Q4 36 5 28 Q1 21 5 15 Q6 8 13 7 Q17 2 24 3 Z"
        fill={`url(#${gid})`}
      />
      <circle cx="24" cy="24" r="14" fill="none" stroke={darken(colour, 0.5)} strokeWidth="2" />
      <path d="M24 15 L33 24 L24 33 L15 24 Z" fill="none" stroke={darken(colour, 0.5)} strokeWidth="2" />
    </svg>
  );
}

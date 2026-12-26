import type { ReactNode } from "react";
import { darken, lighten, mix } from "../colour";

/**
 * Shared pieces for the court's people (decision 0014): inked faces and
 * hands. Original art. Light comes from the left (candles), a thin cold rim
 * on the right. Shadows and highlights are hard-edged flat shapes.
 */

export const INK = "#120d0c";
export const RIM = "#8fb4e8";
export const GLINT = "#fffaf0";

export type Tone = { skin: string; shade: string; light: string; lip: string };

export function toneOf(skin: string): Tone {
  return {
    skin,
    shade: mix(skin, "#2a1030", 0.36),
    light: mix(skin, "#fff2d0", 0.3),
    lip: mix(skin, "#9a2f3a", 0.4),
  };
}

/** Round computed coordinates, so the server and the browser print the same numbers. */
export const r2 = (n: number) => Math.round(n * 100) / 100;

export type PersonProps = { uid: string; detail: boolean };

export function Clip({ id, d }: { id: string; d: string }) {
  return (
    <clipPath id={id}>
      <path d={d} />
    </clipPath>
  );
}

/** A filled shape, optionally inked, optionally clipped. */
export function Shape({
  d,
  fill,
  clip,
  ink = 0,
}: {
  d: string;
  fill: string;
  clip?: string;
  ink?: number;
}) {
  const p = (
    <path
      d={d}
      fill={fill}
      stroke={ink ? INK : undefined}
      strokeWidth={ink || undefined}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
  return clip ? <g clipPath={`url(#${clip})`}>{p}</g> : p;
}

/** An ink line. */
export function Line({
  d,
  w = 2,
  colour = INK,
  clip,
}: {
  d: string;
  w?: number;
  colour?: string;
  clip?: string;
}) {
  const p = (
    <path
      d={d}
      fill="none"
      stroke={colour}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return clip ? <g clipPath={`url(#${clip})`}>{p}</g> : p;
}

/** The thin cold rim light along a right-hand edge, kept inside `clip`. */
export function Rim({ d, clip, dx = -3.4, w = 2 }: { d: string; clip: string; dx?: number; w?: number }) {
  return (
    <g clipPath={`url(#${clip})`}>
      <path
        d={d}
        transform={`translate(${dx} 0)`}
        fill="none"
        stroke={RIM}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/* ---------- the face ---------- */

type FaceParams = {
  halfW?: number;
  top?: number;
  cheek?: number;
  jw?: number;
  jy?: number;
  cw?: number;
  chin?: number;
};

/** A symmetric head outline about x = 120, and the right-hand edge for the rim light. */
export function faceShape({
  halfW = 39,
  top = 50,
  cheek = 92,
  jw = 30,
  jy = 130,
  cw = 14,
  chin = 150,
}: FaceParams = {}) {
  const R = (x: number) => 120 + x;
  const L = (x: number) => 120 - x;
  const d = [
    `M120 ${top}`,
    `C${R(halfW * 0.7)} ${top} ${R(halfW)} ${top + 22} ${R(halfW)} ${cheek}`,
    `C${R(halfW)} ${cheek + 16} ${R(jw + 3)} ${jy - 8} ${R(jw)} ${jy}`,
    `Q${R(jw - 4)} ${chin - 4} ${R(cw)} ${chin}`,
    `Q120 ${chin + 3} ${L(cw)} ${chin}`,
    `Q${L(jw - 4)} ${chin - 4} ${L(jw)} ${jy}`,
    `C${L(jw + 3)} ${jy - 8} ${L(halfW)} ${cheek + 16} ${L(halfW)} ${cheek}`,
    `C${L(halfW)} ${top + 22} ${L(halfW * 0.7)} ${top} 120 ${top}`,
    "Z",
  ].join(" ");
  const rim = `M${R(halfW * 0.72)} ${top + 3} C${R(halfW * 0.92)} ${top + 12} ${R(halfW)} ${cheek - 12} ${R(halfW)} ${cheek} C${R(halfW)} ${cheek + 16} ${R(jw + 3)} ${jy - 8} ${R(jw)} ${jy}`;
  return { d, rim, halfW, cheek, chin };
}

/**
 * Ears, the head, a hard shadow on the right and two highlights on the left.
 * Draw hair and features after it.
 */
export function FaceBase({
  uid,
  face,
  tone,
  detail,
  earY = 102,
  shadeFill,
  hideShade = false,
}: {
  uid: string;
  face: ReturnType<typeof faceShape>;
  tone: Tone;
  detail: boolean;
  earY?: number;
  shadeFill?: string;
  hideShade?: boolean;
}) {
  const { d, rim, halfW } = face;
  const clip = `${uid}-face`;
  const sh = shadeFill ?? tone.shade;
  const x = (k: number) => 120 + halfW * k;
  return (
    <g>
      <Clip id={clip} d={d} />
      {([-1, 1] as const).map((s) => (
        <g key={s}>
          <path
            d={`M${120 + s * (halfW - 2)} ${earY - 11} Q${120 + s * (halfW + 12)} ${earY - 14} ${120 + s * (halfW + 10)} ${earY + 2} Q${120 + s * (halfW + 8)} ${earY + 16} ${120 + s * (halfW - 3)} ${earY + 14} Z`}
            fill={s === 1 ? tone.shade : tone.skin}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {detail ? (
            <Line
              d={`M${120 + s * (halfW + 1)} ${earY - 5} Q${120 + s * (halfW + 6)} ${earY - 4} ${120 + s * (halfW + 4)} ${earY + 5}`}
              w={1.4}
            />
          ) : null}
        </g>
      ))}
      <path d={d} fill={tone.skin} stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
      <g clipPath={`url(#${clip})`}>
        {hideShade ? null : (
          <path
            d={`M${x(0.5)} 30 Q${x(0.2)} 92 ${x(0.42)} 128 Q${x(0.2)} 150 112 176 L230 176 L230 30 Z`}
            fill={sh}
          />
        )}
        <path d={`M${x(-0.62)} 64 Q${x(-0.3)} 52 ${x(-0.05)} 53 Q${x(-0.45)} 62 ${x(-0.55)} 84 Z`} fill={tone.light} />
        {detail ? (
          <path d={`M${x(-0.8)} 108 Q${x(-0.6)} 101 ${x(-0.4)} 109 Q${x(-0.6)} 117 ${x(-0.8)} 113 Z`} fill={tone.light} />
        ) : null}
      </g>
      <Rim d={rim} clip={clip} />
    </g>
  );
}

/** Neck with a hard shadow under the chin. Draw it before the head. */
export function Neck({
  uid,
  tone,
  x = 104,
  w = 32,
  top = 134,
  bottom = 182,
  shadeFill,
}: {
  uid: string;
  tone: Tone;
  x?: number;
  w?: number;
  top?: number;
  bottom?: number;
  shadeFill?: string;
}) {
  const clip = `${uid}-neck`;
  const d = `M${x} ${top} H${x + w} V${bottom} H${x} Z`;
  return (
    <g>
      <Clip id={clip} d={d} />
      <path d={d} fill={tone.skin} />
      <g clipPath={`url(#${clip})`}>
        <path d={`M${x + w * 0.62} ${top} H${x + w} V${bottom} H${x + w * 0.5} Z`} fill={shadeFill ?? tone.shade} />
        <path d={`M${x} ${top} H${x + w} V${top + 16} Q${x + w / 2} ${top + 36} ${x} ${top + 18} Z`} fill={shadeFill ?? tone.shade} />
      </g>
      <Line d={`M${x} ${top} V${bottom} M${x + w} ${top} V${bottom}`} w={3} />
    </g>
  );
}

/* ---------- eyes, brows, nose, mouth ---------- */

export function Eye({
  id,
  cx,
  cy,
  side,
  w = 13,
  h = 7,
  lift = 1.4,
  iris,
  detail,
  lid = 0,
  lidFill,
  sclera = "#f3ece0",
  look = 0.6,
  bare = false,
}: {
  id: string;
  cx: number;
  cy: number;
  side: "l" | "r";
  w?: number;
  h?: number;
  lift?: number;
  iris: string;
  detail: boolean;
  /** 0 to 0.7: how far the upper lid is drawn down (heavy lids). */
  lid?: number;
  lidFill?: string;
  sclera?: string;
  look?: number;
  /** No upper lid line and no iris detail: used for covered eyes. */
  bare?: boolean;
}) {
  const outer = side === "l" ? -1 : 1;
  const xo = cx + outer * (w / 2);
  const xi = cx - outer * (w / 2);
  const yo = cy - lift;
  const yi = cy + 0.4;
  const topC = cy - h;
  const open = `M${xo} ${yo} Q${cx} ${topC} ${xi} ${yi} Q${cx} ${cy + h * 0.8} ${xo} ${yo} Z`;
  const t = 2.4;
  const lidLine = `M${xo + outer * 1.8} ${yo - 0.2} Q${cx} ${topC} ${xi} ${yi} Q${cx} ${topC - 2 * t} ${xo + outer * 1.8} ${yo - 0.2} Z`;
  const r = h * 0.52;
  const ix = cx + look * (side === "l" ? 1 : -1) * 0.4;
  const iy = cy - h * 0.1;
  const clip = `${id}-c`;
  const cover = lid
    ? `M${xo} ${yo} Q${cx} ${topC} ${xi} ${yi} Q${cx} ${topC + 2 * h * lid * 1.1} ${xo} ${yo} Z`
    : "";
  return (
    <g>
      <Clip id={clip} d={open} />
      <path d={open} fill={sclera} />
      <g clipPath={`url(#${clip})`}>
        <circle cx={ix} cy={iy} r={r} fill={iris} />
        <circle cx={ix} cy={iy} r={r * 0.46} fill={INK} />
        <circle cx={ix - r * 0.38} cy={iy - r * 0.4} r={Math.max(r * 0.26, 0.9)} fill={GLINT} />
        {cover ? <path d={cover} fill={lidFill ?? "#000"} /> : null}
        <path d={`M${xo} ${yo} Q${cx} ${topC + 3} ${xi} ${yi} L${xi} ${yi - 6} L${xo} ${yo - 6} Z`} fill={INK} opacity="0.35" />
      </g>
      {bare ? null : <path d={lidLine} fill={INK} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />}
      {lid && !bare ? (
        <Line d={`M${xo} ${yo} Q${cx} ${topC + 2 * h * lid * 1.1} ${xi} ${yi}`} w={1.5} />
      ) : null}
      {detail ? (
        <Line d={`M${xo} ${yo + 1} Q${cx} ${cy + h * 0.9} ${xi} ${yi + 1}`} w={0.9} colour="#00000066" />
      ) : null}
    </g>
  );
}

/** A brow as a filled shape, thick at the inner end and tapering out. */
export function Brow({
  x1,
  y1,
  x2,
  y2,
  t = 4,
  arch = 2,
  fill,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t?: number;
  arch?: number;
  fill: string;
}) {
  const c1x = x1 + (x2 - x1) * 0.3;
  const c2x = x1 + (x2 - x1) * 0.7;
  const c1y = y1 + (y2 - y1) * 0.3 - arch;
  const c2y = y1 + (y2 - y1) * 0.7 - arch;
  return (
    <path
      d={`M${x1} ${y1} C${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2} C${c2x} ${c2y + t * 0.55} ${c1x} ${c1y + t * 1.25} ${x1} ${y1 + t} Z`}
      fill={fill}
      stroke={INK}
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
  );
}

export function Nose({
  cx,
  top,
  bottom,
  w = 11,
  tone,
  detail,
}: {
  cx: number;
  top: number;
  bottom: number;
  w?: number;
  tone: Tone;
  detail: boolean;
}) {
  const mx = (top + bottom) / 2;
  return (
    <g>
      <path
        d={`M${cx + 1.5} ${top} Q${cx + 4.5} ${mx} ${cx + w * 0.62} ${bottom - 3} Q${cx + w * 0.72} ${bottom + 1.5} ${cx + w * 0.4} ${bottom + 3} L${cx + 1} ${bottom + 1.5} Z`}
        fill={tone.shade}
      />
      <path
        d={`M${cx - 1.6} ${top + 5} Q${cx - 3.4} ${mx} ${cx - 3.8} ${bottom - 4} L${cx - 2.2} ${bottom - 4} Q${cx - 0.6} ${mx} ${cx - 0.4} ${top + 5} Z`}
        fill={tone.light}
      />
      <Line
        d={`M${cx - w * 0.58} ${bottom - 2} Q${cx - w * 0.66} ${bottom + 2.6} ${cx - w * 0.26} ${bottom + 3.2} Q${cx} ${bottom + 1.6} ${cx + w * 0.26} ${bottom + 3.2} Q${cx + w * 0.66} ${bottom + 2.6} ${cx + w * 0.58} ${bottom - 2}`}
        w={2}
      />
      {detail ? (
        <g fill={INK}>
          <ellipse cx={cx - w * 0.26} cy={bottom + 1.4} rx="2.3" ry="1.1" />
          <ellipse cx={cx + w * 0.26} cy={bottom + 1.4} rx="2.3" ry="1.1" />
        </g>
      ) : null}
    </g>
  );
}

/** Upper-lip line, a lower lip with its own shadow beneath. cm > 0 turns the corners down. */
export function Mouth({
  cx,
  y,
  w = 22,
  cm = 0,
  tone,
  detail,
}: {
  cx: number;
  y: number;
  w?: number;
  cm?: number;
  tone: Tone;
  detail: boolean;
}) {
  const xl = cx - w / 2;
  const xr = cx + w / 2;
  const yc = y + cm;
  const upper = darken(tone.lip, 0.12);
  return (
    <g>
      <path
        d={`M${cx - w * 0.26} ${y + 6.8} Q${cx} ${y + 12.5} ${cx + w * 0.26} ${y + 6.8} Q${cx} ${y + 9.6} ${cx - w * 0.26} ${y + 6.8} Z`}
        fill={tone.shade}
      />
      <path
        d={`M${xl + 2.5} ${yc + 0.5} Q${cx} ${y - cm + 12} ${xr - 2.5} ${yc + 0.5} Q${cx} ${y - cm} ${xl + 2.5} ${yc + 0.5} Z`}
        fill={tone.lip}
      />
      <path
        d={`M${xl + 1} ${yc} Q${xl + w * 0.25} ${y - 4.4} ${cx} ${y - 2.4} Q${xr - w * 0.25} ${y - 4.4} ${xr - 1} ${yc} Q${cx} ${y - cm} ${xl + 1} ${yc} Z`}
        fill={upper}
      />
      {detail ? (
        <ellipse cx={cx - w * 0.12} cy={y + 3} rx={w * 0.12} ry="0.9" fill={lighten(tone.lip, 0.45)} />
      ) : null}
      <Line d={`M${xl - 1.5} ${yc} Q${cx} ${y - cm} ${xr + 1.5} ${yc}`} w={2.3} />
      <Line
        d={`M${xl - 1} ${yc} q-2 ${cm > 0 ? 1.8 : -1.8} -3 ${cm > 0 ? 2 : -1.6} M${xr + 1} ${yc} q2 ${cm > 0 ? 1.8 : -1.8} 3 ${cm > 0 ? 2 : -1.6}`}
        w={1.5}
      />
    </g>
  );
}

/* ---------- hands ---------- */

/** A hand about (x, y); a closed grip with fingers across, thumb on top. */
export function Hand({
  x,
  y,
  tone,
  detail,
  rot = 0,
  s = 1,
  tips,
}: {
  x: number;
  y: number;
  tone: Tone;
  detail: boolean;
  rot?: number;
  s?: number;
  /** Fingertip colour for ink-stained fingers. */
  tips?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M-11 -3 Q-12 -13 -4 -14 L7 -14 Q13 -13 12 -4 L12 6 Q9 13 0 13 Q-10 13 -11 5 Z"
        fill={tone.skin}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M6 -12 Q12 -4 11 6 Q8 12 3 12.5 Q9 3 6 -12 Z" fill={tone.shade} />
      <path
        d="M-11 -1 Q-19 -3 -17 5 Q-14 10 -8 8"
        fill={tone.skin}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {detail ? (
        <Line d="M-4 -14 V-5 M1.5 -14.5 V-4 M7 -13 V-4" w={1.5} />
      ) : null}
      {tips ? (
        <g fill={tips}>
          <circle cx="-4" cy="-13" r="2" />
          <circle cx="1.5" cy="-13.5" r="2" />
          <circle cx="7" cy="-12.5" r="2" />
        </g>
      ) : null}
    </g>
  );
}

/** A sleeve as a thick stroke with ink edges, a lit seam and a shaded side. */
export function Sleeve({
  d,
  w = 28,
  colour,
  shade,
  light,
}: {
  d: string;
  w?: number;
  colour: string;
  shade: string;
  light: string;
}) {
  const g = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g {...g}>
      <path d={d} stroke={INK} strokeWidth={w + 6} />
      <path d={d} stroke={colour} strokeWidth={w} />
      <path d={d} stroke={shade} strokeWidth={w * 0.3} transform={`translate(${w * 0.3} 1)`} />
      <path d={d} stroke={light} strokeWidth={w * 0.14} transform={`translate(${-w * 0.28} -1)`} />
    </g>
  );
}

export type { ReactNode };
export { darken, lighten, mix };

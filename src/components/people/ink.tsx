import type { ReactNode } from "react";
import { mix } from "../colour";

/**
 * Inking tools for the court's people (decision 0014, turn 013): tapered
 * strokes, feathered hatching, limbs with elbows and gripping hands. Original
 * art, drawn in code. Every person is drawn facing right in a 240 x 280 box;
 * people who face left are mirrored about x = 120, and the light still comes
 * from the left of the screen (see `Shade`).
 */

export const INK = "#0f0b0b";
export const RIM = "#86a8de";
export const GLINT = "#fff7e6";

export const r2 = (n: number) => Math.round(n * 100) / 100;

export type PersonProps = { uid: string; detail: boolean; flip: boolean };

export type Tone = { skin: string; s1: string; s2: string; hi: string; lip: string; blush: string };

/** Base, two shadow steps and one highlight: muted, natural, a little violet in the dark. */
export function toneOf(skin: string): Tone {
  return {
    skin,
    s1: mix(skin, "#3a2040", 0.34),
    s2: mix(skin, "#1a0e1c", 0.66),
    hi: mix(skin, "#fff0d0", 0.3),
    lip: mix(skin, "#8a2a32", 0.38),
    blush: mix(skin, "#b0403a", 0.2),
  };
}

export type Steps = { base: string; s1: string; s2: string; hi: string };

export function stepsOf(base: string): Steps {
  return {
    base,
    s1: mix(base, "#1c1430", 0.4),
    s2: mix(base, "#07050a", 0.74),
    hi: mix(base, "#fff4dc", 0.24),
  };
}

export function Clip({ id, d }: { id: string; d: string }) {
  return (
    <clipPath id={id}>
      <path d={d} />
    </clipPath>
  );
}

export function Shape({ d, fill, ink = 0, opacity }: { d: string; fill: string; ink?: number; opacity?: number | string }) {
  return (
    <path
      d={d}
      fill={fill}
      fillOpacity={opacity}
      stroke={ink ? INK : undefined}
      strokeWidth={ink || undefined}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

export function Line({ d, w = 2, colour = INK, opacity }: { d: string; w?: number; colour?: string; opacity?: number }) {
  return (
    <path d={d} fill="none" stroke={colour} strokeWidth={w} strokeOpacity={opacity} strokeLinecap="round" strokeLinejoin="round" />
  );
}

/** Mirror about x = 120. Used for the shadow side of a person who faces left. */
export const MIRROR = "translate(240 0) scale(-1 1)";

/**
 * Shapes drawn inside are authored with the light on the left and the shadow
 * on the right of a right-facing person. For a person who faces left they are
 * mirrored, so on the screen the shadow is still on the right.
 */
export function Shade({ flip, children }: { flip: boolean; children: ReactNode }) {
  return <g transform={flip ? MIRROR : undefined}>{children}</g>;
}

type P = readonly [number, number];

/** A lens-shaped stroke: fine at both ends, thick in the middle. A contour that varies. */
export function Taper({ a, b, w = 3, bend = 0, colour = INK, opacity }: { a: P; b: P; w?: number; bend?: number; colour?: string; opacity?: number }) {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  const d = `M${r2(x1)} ${r2(y1)} Q${r2(cx + nx * w)} ${r2(cy + ny * w)} ${r2(x2)} ${r2(y2)} Q${r2(cx - nx * w * 0.3)} ${r2(cy - ny * w * 0.3)} ${r2(x1)} ${r2(y1)} Z`;
  return <path d={d} fill={colour} fillOpacity={opacity} />;
}

/**
 * A group of tapering strokes that feather from light into shadow. The
 * strokes start along the line from (x, y) in steps of (ax, ay) and run in the
 * direction (dx, dy); their lengths rise and fall so the edge is ragged.
 */
export function Hatch({
  x,
  y,
  ax,
  ay,
  dx,
  dy,
  n = 6,
  len = 14,
  w = 1.7,
  colour = INK,
  opacity,
}: {
  x: number;
  y: number;
  ax: number;
  ay: number;
  dx: number;
  dy: number;
  n?: number;
  len?: number;
  w?: number;
  colour?: string;
  opacity?: number;
}) {
  const dl = Math.hypot(dx, dy) || 1;
  const ux = dx / dl;
  const uy = dy / dl;
  const strokes = [];
  for (let i = 0; i < n; i++) {
    const k = 0.62 + 0.38 * Math.sin(i * 2.1 + 0.7);
    const l = len * k;
    const sx = x + ax * i;
    const sy = y + ay * i;
    const ex = sx + ux * l;
    const ey = sy + uy * l;
    const px = -uy * w;
    const py = ux * w;
    strokes.push(
      <path
        key={i}
        d={`M${r2(sx + px)} ${r2(sy + py)} Q${r2((sx + ex) / 2 + px * 0.5 + uy * 0.8)} ${r2((sy + ey) / 2 + py * 0.5 - ux * 0.8)} ${r2(ex)} ${r2(ey)} Q${r2((sx + ex) / 2 - px * 0.3)} ${r2((sy + ey) / 2 - py * 0.3)} ${r2(sx - px)} ${r2(sy - py)} Z`}
      />,
    );
  }
  return (
    <g fill={colour} fillOpacity={opacity}>
      {strokes}
    </g>
  );
}

/* ---------- limbs ---------- */

type Joint = readonly [number, number, number];

function offsets(pts: readonly Joint[]) {
  const left: P[] = [];
  const right: P[] = [];
  const segs = pts.slice(1).map((p, i) => {
    const dx = p[0] - pts[i][0];
    const dy = p[1] - pts[i][1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l] as P;
  });
  pts.forEach(([x, y, w], i) => {
    const a = segs[Math.max(i - 1, 0)];
    const b = segs[Math.min(i, segs.length - 1)];
    let mx = a[0] + b[0];
    let my = a[1] + b[1];
    const ml = Math.hypot(mx, my) || 1;
    mx /= ml;
    my /= ml;
    const dot = Math.max(mx * a[0] + my * a[1], 0.62);
    const h = w / 2 / dot;
    left.push([x + mx * h, y + my * h]);
    right.push([x - mx * h, y - my * h]);
  });
  return { left, right };
}

const pt = (p: P) => `${r2(p[0])} ${r2(p[1])}`;
const mixP = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A polyline with its inner corners eased, so an elbow bends instead of kinking. */
const chain = (c: readonly P[]) => {
  let d = `M${pt(c[0])}`;
  for (let i = 1; i < c.length; i++) {
    if (i === c.length - 1) d += ` L${pt(c[i])}`;
    else d += ` L${pt(mixP(c[i], c[i - 1], 0.22))} Q${pt(c[i])} ${pt(mixP(c[i], c[i + 1], 0.22))}`;
  }
  return d;
};
const chainRev = (c: readonly P[]) => chain(c.slice().reverse()).replace(/^M/, "L");

/**
 * An arm or leg as a bent solid: a shoulder, an elbow and a wrist, each with a
 * width. The shadow side is the one nearer the screen's right and gets the heavy
 * contour and the dark step; the lit side gets a hairline and a highlight.
 */
export function Limb({
  pts,
  steps,
  flip,
  ink = 4.2,
  detail = true,
  folds = true,
}: {
  pts: readonly Joint[];
  steps: Steps;
  flip: boolean;
  ink?: number;
  detail?: boolean;
  folds?: boolean;
}) {
  const { left, right } = offsets(pts);
  const mean = (c: readonly P[]) => c.reduce((s, p) => s + p[0], 0) / c.length;
  const shadowIsLeft = (flip ? -mean(left) : mean(left)) > (flip ? -mean(right) : mean(right));
  const dark = shadowIsLeft ? left : right;
  const lit = shadowIsLeft ? right : left;
  const centre: P[] = pts.map((p) => [p[0], p[1]]);
  const body = `${chain(left)} ${chainRev(right)} Z`;
  const inner = (edge: readonly P[], k: number) => centre.map((c, i) => mixP(c, edge[i], i === 0 ? 1 : k));
  const shadeBand = `${chain(dark)} ${chainRev(inner(dark, 0.62))} Z`;
  const hiBand = `${chain(lit)} ${chainRev(inner(lit, 0.4))} Z`;
  const elbow = pts.length > 2 ? pts[1] : null;
  // the shoulder: a round cap, inked only on the side away from the chest
  const [sx, sy, sw] = pts[0];
  const outer = Math.abs(left[0][0] - 120) > Math.abs(right[0][0] - 120) ? left[0] : right[0];
  const cap = `M${pt(outer)} A${r2(sw / 2)} ${r2(sw / 2)} 0 0 ${outer[0] < 120 ? 1 : 0} ${r2(sx + (sx < 120 ? 4 : -4))} ${r2(sy - sw / 2)}`;
  const outerIsDark = (outer === left[0]) === shadowIsLeft;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <circle cx={r2(sx)} cy={r2(sy)} r={r2(sw / 2)} fill={steps.base} />
      <path d={cap} fill="none" stroke={INK} strokeWidth={outerIsDark ? ink : ink * 0.42} />
      <path d={body} fill={steps.base} />
      <path d={hiBand} fill={steps.hi} opacity="0.55" />
      <path d={shadeBand} fill={steps.s1} />
      {elbow && folds && detail ? (
        <g>
          <Taper a={[elbow[0] + (shadowIsLeft ? -elbow[2] * 0.3 : elbow[2] * 0.3), elbow[1] - 2]} b={[elbow[0] + (shadowIsLeft ? elbow[2] * 0.2 : -elbow[2] * 0.2), elbow[1] + 9]} w={1.8} colour={steps.s2} />
          <Taper a={[elbow[0] + (shadowIsLeft ? -elbow[2] * 0.1 : elbow[2] * 0.1), elbow[1] - 6]} b={[elbow[0] + (shadowIsLeft ? elbow[2] * 0.3 : -elbow[2] * 0.3), elbow[1] + 4]} w={1.4} colour={steps.s2} />
        </g>
      ) : null}
      <path d={chain(lit)} fill="none" stroke={INK} strokeWidth={ink * 0.42} />
      <path d={chain(dark)} fill="none" stroke={INK} strokeWidth={ink} />
      {/* no line across the top: the sleeve runs into the shoulder */}
    </g>
  );
}

/* ---------- hands ---------- */

/**
 * A fist closed around a pole or edge that runs straight up and down through
 * (0, 0). Four separate fingers with knuckles, the thumb across. `rot` turns it
 * about its centre, `s` scales it.
 */
export function GripHand({ x, y, tone, rot = 0, s = 1, detail = true, tips, flip = false }: { x: number; y: number; tone: Tone; rot?: number; s?: number; detail?: boolean; tips?: string; flip?: boolean }) {
  const fingers = [-9.4, -3.4, 2.6, 8.2];
  const finger = (cy: number, i: number) => {
    const sz = i === 3 ? 0.86 : 1;
    const h = 5.4 * sz;
    return (
      <g key={i}>
        <path
          d={`M-9 ${r2(cy - h)} H7 Q${r2(11.4)} ${r2(cy - h)} ${r2(11.4)} ${r2(cy)} Q${r2(11.4)} ${r2(cy + h)} 7 ${r2(cy + h)} H-9 Z`}
          fill={tone.skin}
          stroke={INK}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <Shade flip={flip}>
          <path d={`M1 ${r2(cy + h * 0.1)} H7 Q10.6 ${r2(cy + h * 0.1)} 10.8 ${r2(cy + h * 0.4)} Q10 ${r2(cy + h * 0.95)} 7 ${r2(cy + h * 0.95)} H1 Z`} fill={tone.s1} />
        </Shade>
        {detail ? <circle cx="-5.6" cy={r2(cy - h * 0.2)} r="1.15" fill={tone.hi} /> : null}
        {detail ? <path d={`M2.4 ${r2(cy - h * 0.7)} V${r2(cy + h * 0.5)}`} stroke={tone.s2} strokeWidth="0.9" strokeLinecap="round" /> : null}
        {tips ? <path d={`M7.6 ${r2(cy - h * 0.8)} Q11 ${r2(cy - h * 0.8)} 11.2 ${r2(cy)} Q11 ${r2(cy + h * 0.8)} 7.6 ${r2(cy + h * 0.8)} Z`} fill={tips} /> : null}
      </g>
    );
  };
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${rot}) scale(${s})`}>
      <path d="M-13 -14 Q-6 -17 -2 -13 L-2 14 Q-8 17 -13 13 Z" fill={tone.skin} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-13 -13 Q-9 -15 -6 -13 L-7 13 Q-10 14 -13 12 Z" fill={tone.s1} opacity="0.6" />
      {fingers.map(finger)}
      <path d="M-12 13 Q-6 19 2 12 Q10 4 8 -9 Q5 -3 -4 4 Q-10 8 -12 13 Z" fill={tone.skin} stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M-3 12 Q4 8 8 -9 Q9 2 2 12 Q-1 14 -3 12 Z" fill={tone.s1} />
      {detail ? <path d="M-7 13 Q-2 8 4 -1" stroke={tone.hi} strokeWidth="1.3" fill="none" strokeLinecap="round" /> : null}
    </g>
  );
}

/** An open hand with four separate fingers and a thumb, about (x, y) at the wrist. Fingers point up at rot = 0. */
export function OpenHand({ x, y, tone, rot = 0, s = 1, spread = 1, flip = false }: { x: number; y: number; tone: Tone; rot?: number; s?: number; spread?: number; flip?: boolean }) {
  const fingers: ReadonlyArray<readonly [number, number, number, number]> = [
    [-7.5, -2, -22, 15],
    [-2.6, -4, -7, 19],
    [2.8, -4, 8, 18],
    [7.6, -2, 22, 13],
  ];
  return (
    <g transform={`translate(${r2(x)} ${r2(y)}) rotate(${rot}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <g transform="rotate(-62 -9 6)">
        <rect x="-12.5" y="-3" width="7" height="14" rx="3.4" transform="translate(-4 -4)" fill={tone.skin} stroke={INK} strokeWidth="1.7" />
      </g>
      {fingers.map(([fx, fy, a, l], i) => (
        <g key={i} transform={`translate(${fx} ${fy}) rotate(${a * spread})`}>
          <rect x="-3.2" y={-l} width="6.4" height={l + 3} rx="3.2" fill={tone.skin} stroke={INK} strokeWidth="1.7" />
          <path d={`M0.4 ${-l + 2} Q3 ${-l + 4} 3 ${-l + 7} V1 H0.4 Z`} fill={tone.s1} />
          <path d={`M-1 ${-l * 0.45} H1.2`} stroke={tone.s2} strokeWidth="0.8" />
        </g>
      ))}
      <path d="M-10.5 -4 Q-11 10 -5 14 Q4 17 10 12 Q12 2 10.5 -4 Z" fill={tone.skin} stroke={INK} strokeWidth="1.9" />
      <path d="M2 -3 Q10 0 10 10 Q6 15 0 15 Q5 6 2 -3 Z" fill={tone.s1} />
      <Shade flip={flip}>
        <path d="M3 -3 Q11 0 10 10 Q8 14 4 15 Z" fill={tone.s1} opacity="0.5" />
      </Shade>
    </g>
  );
}

/**
 * A mass of hair made of tapering locks with black gaps and thin highlights.
 * `d` is the outline; `locks` are [x1, y1, x2, y2, bend] flow lines.
 */
export function Hair({
  id,
  d,
  steps,
  flip,
  locks,
  hiD,
  gap = 4.4,
  detail = true,
  tips,
}: {
  id: string;
  d: string;
  steps: Steps;
  flip: boolean;
  locks: ReadonlyArray<readonly [number, number, number, number, number]>;
  hiD?: string;
  gap?: number;
  detail?: boolean;
  /** Stray ends that break the outline: [x1, y1, x2, y2]. */
  tips?: ReadonlyArray<readonly [number, number, number, number]>;
}) {
  return (
    <g>
      <Clip id={id} d={d} />
      <path d={d} fill={steps.base} />
      <g clipPath={`url(#${id})`}>
        <Shade flip={flip}>
          <path d="M122 28 L170 28 L170 190 L134 190 Q142 140 132 100 Q130 56 122 28 Z" fill={steps.s1} />
          <path d="M142 34 L170 34 L170 150 Q150 100 142 34 Z" fill={steps.s2} />
        </Shade>
        {hiD ? <path d={hiD} fill={steps.hi} opacity="0.85" /> : null}
        {locks.slice(0, detail ? locks.length : Math.ceil(locks.length / 2)).map(([x1, y1, x2, y2, b], i) => (
          <g key={i}>
            <Taper a={[x1, y1]} b={[x2, y2]} w={gap} bend={b} colour={steps.s2} />
            <Taper a={[x1 - 4, y1 - 2]} b={[x2 + 1, y2 - 4]} w={gap * 0.62} bend={b} colour={steps.hi} />
          </g>
        ))}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <g clipPath={`url(#${id}r)`}>
        <path d={d} fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      </g>
      <clipPath id={`${id}r`}>
        <rect x={flip ? -140 : 120} y="0" width="260" height="200" />
      </clipPath>
      {tips?.map(([x1, y1, x2, y2], i) => (
        <Taper key={i} a={[x1, y1]} b={[x2, y2]} w={3} bend={-2} colour={steps.s2} />
      ))}
      {locks.length > 4
        ? locks.slice(0, 5).map(([x1, y1], i) => (
            <Taper key={`s${i}`} a={[x1 + 1, y1 - 1]} b={[x1 - 5 - i, y1 - 6 - (i % 2) * 3]} w={1.8} bend={-1} colour={steps.s2} />
          ))
        : null}
    </g>
  );
}

/** Fold creases in cloth: tapering strokes that converge, as at an elbow or a belt. */
export function Folds({ marks, colour = INK, opacity = 0.9 }: { marks: ReadonlyArray<readonly [number, number, number, number, number?]>; colour?: string; opacity?: number }) {
  return (
    <g>
      {marks.map(([x1, y1, x2, y2, w], i) => (
        <Taper key={i} a={[x1, y1]} b={[x2, y2]} w={w ?? 1.8} bend={2} colour={colour} opacity={opacity} />
      ))}
    </g>
  );
}

/** [root x, root y, bend x, bend y, tip x, tip y, width] */
export type Lock = readonly [number, number, number, number, number, number, number];

/**
 * Hair as separate pointed locks laid over each other: each has its own ink
 * edge, a dark underside and, on every other one, a hard highlight.
 */
export function Locks({ locks, steps, detail = true }: { locks: readonly Lock[]; steps: Steps; detail?: boolean }) {
  return (
    <g strokeLinejoin="round">
      {locks.map(([x1, y1, cx, cy, x2, y2, w], i) => {
        const len = Math.hypot(x2 - x1, y2 - y1) || 1;
        const nx = (-(y2 - y1) / len) * (w / 2);
        const ny = ((x2 - x1) / len) * (w / 2);
        const at = (k: number, m: number) =>
          `M${r2(x1 + nx * k)} ${r2(y1 + ny * k)} Q${r2(cx + nx * k)} ${r2(cy + ny * k)} ${r2(x2)} ${r2(y2)} Q${r2(cx + nx * m)} ${r2(cy + ny * m)} ${r2(x1 + nx * m)} ${r2(y1 + ny * m)} Z`;
        // whichever side lies lower on the page is the underside
        const under = ny > 0 ? 1 : -1;
        return (
          <g key={i}>
            <path d={at(1, -1)} fill={i % 3 === 1 ? steps.s1 : steps.base} stroke={INK} strokeWidth="1.5" />
            <path d={at(under, under * 0.25)} fill={steps.s2} />
            {detail && i % 2 === 0 ? <path d={at(-under * 0.7, -under * 0.3)} fill={steps.hi} /> : null}
          </g>
        );
      })}
    </g>
  );
}

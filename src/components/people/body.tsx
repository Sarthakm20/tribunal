import type { ReactNode } from "react";
import { Clip, Hatch, INK, RIM, Shade, type Steps } from "./ink";

/**
 * A torso silhouette with real shoulders: deltoids, a trapezius slope to the
 * neck, and a waist cut. Men are about 2.7 head-widths across the shoulders,
 * women about 2.2. Drawn facing right, the near shoulder (left) a little
 * larger than the far one.
 */
export function bodyPath({
  shL: shoulderL,
  shR: shoulderR,
  shY = 178,
  neckL = 96,
  neckR = 140,
  neckY = 150,
  wl,
  wr,
}: {
  shL: number;
  shR: number;
  shY?: number;
  neckL?: number;
  neckR?: number;
  neckY?: number;
  wl?: number;
  wr?: number;
}) {
  // tucked in a little: the round top of each arm makes the outer shoulder
  const shL = shoulderL + 11;
  const shR = shoulderR - 11;
  // the torso narrows under the shoulders; the arms are drawn over the gap
  const bl = (wl ?? shoulderL + 8) + 26;
  const br = (wr ?? shoulderR + 4) - 28;
  return [
    `M${bl} 300`,
    `L${shL + 16} ${shY + 52}`,
    `Q${shL + 2} ${shY + 10} ${shL + 32} ${shY - 2}`,
    `Q${neckL - 22} ${neckY + 18} ${neckL} ${neckY}`,
    `Q${(neckL + neckR) / 2} ${neckY + 30} ${neckR} ${neckY + 4}`,
    `Q${neckR + 20} ${neckY + 20} ${shR - 22} ${shY - 2}`,
    `Q${shR - 2} ${shY + 10} ${shR - 16} ${shY + 52}`,
    `L${br} 300 Z`,
  ].join(" ");
}

export function Body({
  uid,
  d,
  steps,
  flip,
  detail,
  children,
  shaded,
  rimShift = 2.8,
}: {
  uid: string;
  d: string;
  steps: Steps;
  flip: boolean;
  detail: boolean;
  /** Cloth details in the light, drawn before the shadow. */
  children?: ReactNode;
  /** Details in the shadow, authored for a right-facing person (mirrored by Shade). */
  shaded?: ReactNode;
  rimShift?: number;
}) {
  const clip = `${uid}-body`;
  const region = `${uid}-bodyr`;
  const rx = flip ? -140 : 150;
  return (
    <g>
      <Clip id={clip} d={d} />
      <clipPath id={region}>
        <rect x={rx} y="100" width="230" height="220" />
      </clipPath>
      <path d={d} fill={steps.base} />
      <g clipPath={`url(#${clip})`}>
        <Shade flip={flip}>
          <path d="M14 230 Q26 190 70 176 Q52 214 48 300 L0 300 Z" fill={steps.hi} opacity="0.5" />
        </Shade>
        {children}
        <Shade flip={flip}>
          <path d="M142 150 Q156 200 146 250 L140 300 L300 300 L300 140 Z" fill={steps.s1} />
          <path d="M172 164 Q186 226 172 300 L300 300 L300 160 Z" fill={steps.s2} opacity="0.9" />
          {detail ? (
            <>
              <Hatch x={132} y={196} ax={0.6} ay={5} dx={-1} dy={0.3} n={7} len={16} w={0.8} colour={steps.s2} opacity={0.95} />
              <Hatch x={140} y={262} ax={0.2} ay={4.4} dx={-1} dy={0.1} n={5} len={13} w={0.8} colour={steps.s2} opacity={0.95} />
            </>
          ) : null}
          {shaded}
        </Shade>
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <g clipPath={`url(#${region})`}>
        <path d={d} fill="none" stroke={INK} strokeWidth="5.4" strokeLinejoin="round" />
      </g>
      <g clipPath={`url(#${clip})`}>
        <g clipPath={`url(#${region})`}>
          <path d={d} transform={`translate(${flip ? rimShift : -rimShift} 0)`} fill="none" stroke={RIM} strokeWidth="1.8" strokeLinejoin="round" opacity="0.9" />
        </g>
      </g>
    </g>
  );
}

import type { ReactNode } from "react";
import { Clip, INK, Rim } from "./parts";
import { darken, lighten } from "../colour";

/**
 * A body outline filled with flat colour, one hard shadow on the right, one
 * hard highlight on the left shoulder, the rim light, and room for cloth
 * details that stay inside the outline.
 */
export function Torso({
  uid,
  d,
  base,
  rimD,
  shadeFill,
  lightFill,
  children,
  plain = false,
}: {
  uid: string;
  d: string;
  base: string;
  rimD: string;
  shadeFill?: string;
  lightFill?: string;
  children?: ReactNode;
  plain?: boolean;
}) {
  const clip = `${uid}-torso`;
  return (
    <g>
      <Clip id={clip} d={d} />
      <path d={d} fill={base} stroke={INK} strokeWidth="4.6" strokeLinejoin="round" />
      <g clipPath={`url(#${clip})`}>
        {plain ? null : (
          <>
            <path d="M158 150 Q150 212 170 300 L270 300 L270 150 Z" fill={shadeFill ?? darken(base, 0.34)} />
            <path d="M18 214 Q38 180 82 168 Q60 200 54 300 L10 300 Z" fill={lightFill ?? lighten(base, 0.2)} />
          </>
        )}
        {children}
      </g>
      <Rim d={rimD} clip={clip} />
    </g>
  );
}

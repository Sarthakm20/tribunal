import type { CSSProperties } from "react";
import type { FigureKey } from "./figure";

/**
 * The owner's own character art, one file per participant. The three judge
 * files are cut from the courtroom art. The Herald has no art yet, so it keeps
 * the drawn figure.
 */
export const PORTRAITS: Partial<Record<FigureKey, string>> = {
  "jon-snow": "/art/jon-snow.webp",
  "tyrion-lannister": "/art/tyrion-lannister.webp",
  "daenerys-targaryen": "/art/daenerys-targaryen.webp",
  "grey-worm": "/art/grey-worm.webp",
  "judge-a": "/art/judge-a.webp",
  "judge-b": "/art/judge-b.webp",
  "judge-c": "/art/judge-c.webp",
};

export function hasPortrait(who: FigureKey): boolean {
  return PORTRAITS[who] !== undefined;
}

/** Sets `--art`, so CSS can paint a participant's art as a background. */
export function artStyle(who: FigureKey): CSSProperties | undefined {
  const src = PORTRAITS[who];
  return src ? ({ "--art": `url("${src}")` } as CSSProperties) : undefined;
}

// Used inside the 240 x 280 figure box (cover and speaker chips).
// Slice to the frame from the top, so faces are never cut or stretched.
export function Portrait({ who }: { who: FigureKey }) {
  const src = PORTRAITS[who];
  return src ? (
    <image href={src} width="240" height="280" preserveAspectRatio="xMidYMin slice" />
  ) : null;
}

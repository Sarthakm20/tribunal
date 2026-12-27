import type { FigureKey } from "./figure";

const portraits: Partial<Record<FigureKey, string>> = {
  "jon-snow": "/art/jon-snow.webp",
  "tyrion-lannister": "/art/tyrion-lannister.webp",
  "daenerys-targaryen": "/art/daenerys-targaryen.webp",
  "grey-worm": "/art/grey-worm.webp",
};

// The same local art is used on the cover, stage and speaker chips.
// Slice to the figure frame rather than stretching the faces.
export function Portrait({ who }: { who: FigureKey }) {
  const src = portraits[who];
  return src ? <image href={src} width="240" height="280" preserveAspectRatio="xMidYMid slice" /> : null;
}

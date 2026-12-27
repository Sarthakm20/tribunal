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
  const crop = who === "judge-b" ? "130 165 490 365" : who === "judge-c" ? "590 120 480 390" : who === "judge-a" ? "1060 145 440 385" : null;
  if (crop) return <svg width="240" height="280" viewBox={crop} preserveAspectRatio="xMidYMid slice" overflow="hidden"><image href="/art/courtroom.webp" width="1648" height="928" preserveAspectRatio="none" /></svg>;
  const src = portraits[who];
  return src ? <image href={src} width="240" height="280" preserveAspectRatio="xMidYMid slice" /> : null;
}

import { useId } from "react";
import { Figure, type FigureKey } from "@/components/figure";
import { Dock, GOLD, INK, JudgesBench, RoomBackdrop } from "@/components/throne-room";

/**
 * The entrance (decision 0014): a comic cover of the whole court. The three
 * judges sit large at the back, half in shadow. The four advocates stand in
 * front, bigger and brighter: the defence pair on the left, the prosecution
 * pair on the right, with the empty dock between them. Props cross over their
 * neighbours. Two compositions share the parts: a wide one and a tall one for
 * phones. A container query in globals.css shows one of them, so only one is
 * in the page at a time. Pure decoration.
 */

const JUDGES: readonly FigureKey[] = ["judge-a", "judge-b", "judge-c"];
const DEFENCE: readonly FigureKey[] = ["jon-snow", "tyrion-lannister"];
const PROSECUTION: readonly FigureKey[] = ["daenerys-targaryen", "grey-worm"];

function Person({
  who,
  cx,
  y,
  scale,
  className,
}: {
  who: FigureKey;
  cx: number;
  y: number;
  scale: number;
  className: string;
}) {
  const w = 240 * scale;
  const h = 280 * scale;
  return (
    <svg x={cx - w / 2} y={y} width={w} height={h} viewBox="0 0 240 280" overflow="visible">
      <Figure who={who} className={className} />
    </svg>
  );
}

/** The low wall in front: it hides the waist cut of the figures and carries the title. */
function Barrier({ y, width }: { y: number; width: number }) {
  return (
    <g>
      <path d={`M-20 ${y} H${width + 20} V${y + 260} H-20 Z`} fill="#1f150e" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d={`M-20 ${y + 8} H${width + 20}`} stroke={GOLD} strokeWidth="3" />
      <path d={`M-20 ${y} H${width + 20} V${y + 7} H-20 Z`} fill="#6e4727" />
      <g stroke={INK} strokeWidth="2.4" opacity="0.7">
        {Array.from({ length: Math.ceil(width / 64) + 1 }, (_, i) => (
          <path key={i} d={`M${i * 64} ${y + 10} V${y + 260}`} />
        ))}
      </g>
    </g>
  );
}

export function EntranceArt() {
  const base = `cover${useId().replace(/:/g, "")}`;
  const w = `${base}w`;
  const t = `${base}t`;
  return (
    <>
      {/* Wide: 1200 x 700. */}
      <svg
        className="cover-art cover-wide"
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <g transform="scale(1.5)">
          <RoomBackdrop p={w} horizon={189} />
        </g>
        <rect y="675" width="1200" height="25" fill="#4d586f" />
        <g className="drift-back">
          <JudgesBench cx={600} y={202} spacing={190} chairW={150} chairH={172} half={340}>
            {JUDGES.map((who, i) => (
              <Person key={who} who={who} cx={410 + i * 190} y={14} scale={0.9167} className="cover-judge" />
            ))}
          </JudgesBench>
        </g>
        <g transform="translate(600 336) scale(1.5) translate(-400 -338)">
          <Dock />
        </g>
        <g className="drift-front">
          <Person who={DEFENCE[0]} cx={170} y={156} scale={1.25} className="cover-advocate" />
          <Person who={PROSECUTION[1]} cx={1030} y={156} scale={1.25} className="cover-advocate" />
          <Person who={DEFENCE[1]} cx={400} y={156} scale={1.25} className="cover-advocate" />
          <Person who={PROSECUTION[0]} cx={800} y={156} scale={1.25} className="cover-advocate" />
        </g>
        <Barrier y={498} width={1200} />
      </svg>

      {/* Tall: 375 x 752, for phones. */}
      <svg
        className="cover-art cover-tall"
        viewBox="0 0 375 752"
        preserveAspectRatio="xMidYMin slice"
        focusable="false"
      >
        <g transform="translate(-480 0) scale(1.67)">
          <RoomBackdrop p={t} horizon={139} />
        </g>
        <rect y="720" width="375" height="40" fill="#4d586f" />
        <g className="drift-back">
          <JudgesBench cx={187.5} y={150} spacing={118} chairW={96} chairH={104} half={188}>
            {JUDGES.map((who, i) => (
              <Person key={who} who={who} cx={69 + i * 118.5} y={35} scale={0.56} className="cover-judge" />
            ))}
          </JudgesBench>
        </g>
        <g transform="translate(187.5 252) scale(0.8) translate(-400 -338)">
          <Dock />
        </g>
        <g className="drift-front">
          <Person who={DEFENCE[0]} cx={48} y={182} scale={0.72} className="cover-advocate" />
          <Person who={PROSECUTION[1]} cx={327} y={182} scale={0.72} className="cover-advocate" />
          <Person who={DEFENCE[1]} cx={132} y={182} scale={0.72} className="cover-advocate" />
          <Person who={PROSECUTION[0]} cx={243} y={182} scale={0.72} className="cover-advocate" />
        </g>
        <Barrier y={382} width={375} />
      </svg>
    </>
  );
}

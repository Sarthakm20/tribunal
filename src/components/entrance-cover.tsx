import { useId } from "react";
import { Figure, type FigureKey } from "@/components/figure";
import { GOLD, INK, JudgesBench, RoomBackdrop } from "@/components/throne-room";

/**
 * The entrance (decisions 0014, turn 013): an original group composition with
 * depth. The three judges loom large at the back, drawn blue-black with only
 * the lit half of each face showing. The four advocates overlap in a tight
 * wedge, waist up: the defence pair turned to the right, the prosecution pair
 * to the left, two leading and two half a step behind at a different height.
 * The court window and the snow are behind, under a strong diagonal light.
 * The room is simpler and darker than the people. Two compositions share the
 * parts: a wide one and a tall one for phones. A container query in
 * globals.css shows one of them, so only one is in the page at a time. Pure
 * decoration.
 */

const JUDGES: readonly FigureKey[] = ["judge-a", "judge-b", "judge-c"];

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

/** The advocates' bar: a dark panelled rail the back pair stands behind. It also hides the waist cut. */
function Bar({ y, width, h }: { y: number; width: number; h: number }) {
  return (
    <g>
      <path d={`M-20 ${y} H${width + 20} V${y + h} H-20 Z`} fill="#1a110c" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d={`M-20 ${y} H${width + 20} V${y + 9} H-20 Z`} fill="#6e4727" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M-20 ${y + 3} H${width + 20}`} stroke="#946539" strokeWidth="2" opacity="0.8" />
      <g stroke={INK} strokeWidth="3" opacity="0.8">
        {Array.from({ length: Math.ceil(width / 48) + 1 }, (_, i) => (
          <path key={i} d={`M${i * 48} ${y + 12} V${y + h}`} />
        ))}
      </g>
    </g>
  );
}

/** The low wall in front: it hides the waist cut of the front pair and carries the title. */
function Barrier({ y, width }: { y: number; width: number }) {
  return (
    <g>
      <path d={`M-20 ${y} H${width + 20} V${y + 260} H-20 Z`} fill="#150d09" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d={`M-20 ${y + 8} H${width + 20}`} stroke={GOLD} strokeWidth="3" />
      <path d={`M-20 ${y} H${width + 20} V${y + 7} H-20 Z`} fill="#6e4727" />
    </g>
  );
}

/** The strong diagonal light and the heavy shadow that answers it, as hard shapes. */
function Light({ w, h }: { w: number; h: number }) {
  const k = w / 1200;
  return (
    <g>
      <path d={`M${820 * k} -20 L${1010 * k} -20 L${560 * k} ${h} L${300 * k} ${h} Z`} fill="#cfe0ff" opacity="0.08" />
      <path d={`M${900 * k} -20 L${960 * k} -20 L${470 * k} ${h} L${420 * k} ${h} Z`} fill="#eaf2ff" opacity="0.06" />
      <path d={`M-20 -20 L${300 * k} -20 L-20 ${h * 0.55} Z`} fill="#ffb85a" opacity="0.1" />
      <path d={`M${w + 20} ${h * 0.2} L${w + 20} ${h} L${w * 0.72} ${h} Z`} fill="#04030a" opacity="0.42" />
      <path d={`M-20 ${h * 0.5} L${w * 0.22} ${h} L-20 ${h} Z`} fill="#04030a" opacity="0.36" />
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
      <svg className="cover-art cover-wide" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" focusable="false">
        <g transform="scale(1.5)">
          <RoomBackdrop p={w} horizon={189} />
        </g>
        <rect width="1200" height="700" fill="#06050c" opacity="0.52" />
        <rect y="675" width="1200" height="25" fill="#2a2636" />
        <g className="drift-back">
          <JudgesBench cx={600} y={420} spacing={320} chairW={250} chairH={380} half={560}>
            {JUDGES.map((who, i) => (
              <Person key={who} who={who} cx={280 + i * 320} y={-18} scale={1.5} className="cover-judge" />
            ))}
          </JudgesBench>
          <rect x="-20" y="-20" width="1240" height="450" fill="#0b1230" opacity="0.4" style={{ mixBlendMode: "multiply" }} />
        </g>
        <Bar y={470} width={1200} h={80} />
        <g className="drift-front">
          <Person who="tyrion-lannister" cx={155} y={162} scale={1.55} className="cover-advocate" />
          <Person who="grey-worm" cx={1045} y={162} scale={1.55} className="cover-advocate" />
          <Person who="daenerys-targaryen" cx={765} y={152} scale={1.52} className="cover-advocate" />
          <Person who="jon-snow" cx={435} y={152} scale={1.52} className="cover-advocate" />
        </g>
        <Light w={1200} h={700} />
        <Barrier y={548} width={1200} />
      </svg>

      {/* Tall: 375 x 752, for phones. */}
      <svg className="cover-art cover-tall" viewBox="0 0 375 752" preserveAspectRatio="xMidYMin slice" focusable="false">
        <g transform="translate(-480 0) scale(1.67)">
          <RoomBackdrop p={t} horizon={139} />
        </g>
        <rect width="375" height="752" fill="#06050c" opacity="0.52" />
        <rect y="720" width="375" height="40" fill="#2a2636" />
        <g className="drift-back">
          <JudgesBench cx={187.5} y={218} spacing={118} chairW={118} chairH={178} half={188}>
            {JUDGES.map((who, i) => (
              <Person key={who} who={who} cx={69 + i * 118.5} y={12} scale={0.8} className="cover-judge" />
            ))}
          </JudgesBench>
          <rect x="-10" y="-10" width="395" height="232" fill="#0b1230" opacity="0.4" style={{ mixBlendMode: "multiply" }} />
        </g>
        <Bar y={372} width={375} h={70} />
        <g className="drift-front">
          <Person who="tyrion-lannister" cx={42} y={198} scale={0.86} className="cover-advocate" />
          <Person who="daenerys-targaryen" cx={333} y={198} scale={0.86} className="cover-advocate" />
          <Person who="grey-worm" cx={244} y={244} scale={0.95} className="cover-advocate" />
          <Person who="jon-snow" cx={130} y={244} scale={0.95} className="cover-advocate" />
        </g>
        <Light w={375} h={752} />
        <Barrier y={436} width={375} />
      </svg>
    </>
  );
}

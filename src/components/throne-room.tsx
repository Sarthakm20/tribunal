import type { ReactNode } from "react";
import { Hatch } from "@/components/people/ink";

/**
 * The court of law, drawn in code as inked comic art (decisions 0013, 0014).
 * Original art: pale grey-blue stone with visible blocks and ribbed vaults, a
 * tall traceried window with cold moonlight and falling snow, timber
 * galleries, iron candle rings, dark red banners with the app's own seal (a
 * diamond inside a circle), a raised judges' bench with three high-backed
 * chairs, a railed dock, and a small plain stone throne. Nothing here is
 * modelled on the TV series.
 *
 * `RoomBackdrop` is drawn in an 800 x 450 box. `JudgesBench`, `Dock` and
 * `Throne` are placed by the scene that uses them.
 */

export const INK = "#120d0c";
export const GOLD = "#e8c77a";
const STONE_L = "#a39fa6";
const STONE = "#7c7787";
const STONE_D = "#4f4a5e";
const STONE_DD = "#2a2636";
const MOON = "#bcd4ff";
const RED = "#8a2026";
const RED_D = "#52121a";
const WOOD = "#6e4727";
const WOOD_L = "#946539";
const WOOD_D = "#3e2815";
const FLOOR = "#3b3749";

const SNOW: ReadonlyArray<readonly [number, number, number]> = [
  [352, 90, 1.6], [372, 150, 1.2], [384, 110, 2], [398, 190, 1.4], [412, 96, 1.2], [426, 168, 1.8],
  [440, 120, 1.4], [452, 206, 1.2], [360, 214, 1.6], [388, 128, 1.1], [418, 142, 1.5], [446, 82, 1.3],
  [366, 182, 1.2], [430, 226, 1.6], [404, 220, 1.2], [348, 126, 1.4], [456, 160, 1.2], [394, 76, 1.3],
];

function Pier({ cx }: { cx: number }) {
  return (
    <g>
      <path d={`M${cx - 18} 100 H${cx + 18} V296 H${cx - 18} Z`} fill={STONE_L} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      <path d={`M${cx + 3} 100 H${cx + 18} V296 H${cx + 3} Z`} fill={STONE_DD} />
      <path d={`M${cx + 3} 112 H${cx + 18} M${cx + 3} 170 H${cx + 18}`} stroke={INK} strokeWidth="1.2" opacity="0.7" />
      <path d={`M${cx - 13} 104 H${cx - 8} V292 H${cx - 13} Z`} fill="#d3dcea" />
      <path d={`M${cx - 18} 150 H${cx + 18} M${cx - 18} 200 H${cx + 18} M${cx - 18} 250 H${cx + 18}`} stroke={INK} strokeWidth="1.6" opacity="0.6" />
      <path d={`M${cx - 26} 88 H${cx + 26} L${cx + 20} 104 H${cx - 20} Z`} fill={STONE} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M${cx - 26} 306 H${cx + 26} L${cx + 20} 292 H${cx - 20} Z`} fill={STONE_D} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    </g>
  );
}

function Banner({ cx }: { cx: number }) {
  const l = cx - 21;
  const r = cx + 21;
  return (
    <g>
      <path d={`M${cx - 28} 104 H${cx + 28}`} stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d={`M${cx - 28} 104 H${cx + 28}`} stroke={WOOD_L} strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M${l} 106 H${r} V240 L${cx} 222 L${l} 240 Z`} fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={`M${cx} 106 H${r} V240 L${cx} 222 Z`} fill={RED_D} />
      <path d={`M${l + 4} 112 V230 M${r - 4} 112 V230`} stroke={GOLD} strokeWidth="1.6" />
      <circle cx={cx} cy="162" r="11" fill="none" stroke={GOLD} strokeWidth="2.6" />
      <path d={`M${cx} 151 L${cx + 11} 162 L${cx} 173 L${cx - 11} 162 Z`} fill="none" stroke={GOLD} strokeWidth="2.6" strokeLinejoin="round" />
    </g>
  );
}

function CandleRing({ cx }: { cx: number }) {
  return (
    <g>
      <path d={`M${cx} 0 V64 M${cx - 26} 74 L${cx} 56 L${cx + 26} 74`} stroke={INK} strokeWidth="3" fill="none" strokeLinejoin="round" />
      <ellipse cx={cx} cy="76" rx="34" ry="8" fill="none" stroke={INK} strokeWidth="7" />
      <ellipse cx={cx} cy="76" rx="34" ry="8" fill="none" stroke="#59606e" strokeWidth="3" />
      {[-26, -13, 0, 13, 26].map((dx) => {
        const y = Math.round((76 + 8 * Math.sqrt(1 - (dx / 34) ** 2) * 0.4) * 100) / 100;
        return (
          <g key={dx}>
            <rect x={cx + dx - 2.6} y={y - 15} width="5.2" height="14" fill="#f4e8c8" stroke={INK} strokeWidth="1.6" />
            <path
              className="flame flicker"
              d={`M${cx + dx} ${y - 28} Q${cx + dx + 5.5} ${y - 21} ${cx + dx} ${y - 15} Q${cx + dx - 5.5} ${y - 21} ${cx + dx} ${y - 28} Z`}
              fill="#ffc450"
              stroke={INK}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </g>
  );
}

function Gallery() {
  return (
    <g>
      <path d="M0 104 H96 V176 H0 Z" fill={STONE_DD} />
      <path d="M0 104 H96 V176 H0 Z" fill="none" stroke={INK} strokeWidth="3" />
      <path d="M-10 176 H104 V190 H-10 Z" fill={WOOD} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-10 176 H104 V180 H-10 Z" fill={WOOD_L} />
      {[10, 28, 46, 64, 82].map((x) => (
        <path key={x} d={`M${x - 2.5} 146 H${x + 2.5} V176 H${x - 2.5} Z`} fill={WOOD_L} stroke={INK} strokeWidth="2" />
      ))}
      <path d="M-10 142 H104 V150 H-10 Z" fill={WOOD} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M-10 142 H104 V145 H-10 Z" fill={WOOD_L} />
      <path d="M8 190 L8 226 L40 190 Z M70 190 L70 226 L100 190 Z" fill={WOOD_D} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </g>
  );
}

/** Walls, vaults, window, galleries, banners, candle rings and the floor. No people. */
export function RoomBackdrop({
  p,
  defs = true,
  horizon = 306,
}: {
  p: string;
  defs?: boolean;
  /** Where the wall meets the floor. Lower numbers make a shorter wall. */
  horizon?: number;
}) {
  const floorLines: number[] = [];
  for (let x = -600; x <= 1400; x += 100) floorLines.push(x);
  return (
    <>
      {defs ? (
        <defs>
          <pattern id={`${p}-blocks`} width="60" height="30" patternUnits="userSpaceOnUse">
            <path d="M0 0.8 H60 M0 15.8 H60 M0 29.2 H60 M0.8 0 V15 M30.8 0 V15 M15.8 15 V30 M45.8 15 V30" stroke={INK} strokeWidth="1.6" strokeOpacity="0.4" fill="none" />
          </pattern>
          <clipPath id={`${p}-glass`}>
            <path d="M312 246 V124 Q312 90 400 56 Q488 90 488 124 V246 Z" />
          </clipPath>
        </defs>
      ) : null}

      {/* back wall: stone, lit from the window and the candles */}
      <rect width="800" height="306" fill={STONE} />
      <path d="M0 0 H800 V306 H640 L560 120 H240 L160 306 H0 Z" fill={STONE_L} opacity="0.35" />
      <rect width="800" height="306" fill={`url(#${p}-blocks)`} />
      {/* worn stone: damp darkening at the foot of the wall, cracks, chipped blocks */}
      <path d="M0 236 Q70 220 150 238 Q230 226 300 244 L300 306 H0 Z M500 246 Q580 226 660 240 Q730 228 800 238 V306 H500 Z" fill={STONE_DD} opacity="0.5" />
      <g stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7">
        <path d="M48 118 L58 138 L50 152 L62 170 M58 138 L72 142" />
        <path d="M738 150 L726 170 L736 186 L724 206 M726 170 L712 176" />
        <path d="M196 214 L206 226 L200 240 M580 130 L592 146 L586 160" />
      </g>
      <g fill={STONE_DD} opacity="0.7">
        <path d="M120 176 L136 172 L140 184 L124 188 Z M652 214 L668 210 L672 224 L656 226 Z M230 140 L244 138 L246 148 L232 150 Z" />
      </g>
      <g fill={STONE_L} opacity="0.5">
        <path d="M126 174 L134 173 L131 178 Z M659 212 L666 211 L663 217 Z" />
      </g>
      {/* the vault, in shadow, with its ribs */}
      <path d="M0 0 H800 V100 H0 Z" fill={STONE_D} />
      <path d="M0 0 H800 V100 H700 Q640 56 560 40 H240 Q160 56 100 100 H0 Z" fill={STONE_DD} />
      <rect y="0" width="800" height="100" fill={`url(#${p}-blocks)`} opacity="0.7" />
      {/* the vault is a spot black at its crown, feathered into the stone below with ink hatching */}
      <path d="M0 0 H800 V22 Q400 52 0 22 Z" fill="#0a0810" />
      {[60, 150, 250, 340, 460, 550, 650, 740].map((x, i) => (
        <Hatch key={x} x={x} y={40 + (i % 3) * 6} ax={4} ay={0} dx={0.2} dy={1} n={7} len={26 + (i % 2) * 10} w={1.5} colour={INK} opacity={0.8} />
      ))}
      {[30, 200, 300, 500, 600, 770].map((x) => (
        <Hatch key={x} x={x} y={62} ax={3.6} ay={0.4} dx={-0.4} dy={1} n={6} len={22} w={1.3} colour={INK} opacity={0.7} />
      ))}
      <g fill="none" strokeLinecap="round">
        {[
          "M110 100 Q120 24 400 4",
          "M110 100 Q190 48 280 4",
          "M110 100 Q150 56 150 4",
          "M690 100 Q680 24 400 4",
          "M690 100 Q610 48 520 4",
          "M690 100 Q650 56 650 4",
          "M110 100 Q110 52 20 4",
          "M690 100 Q690 52 780 4",
        ].map((d) => (
          <g key={d}>
            <path d={d} stroke={INK} strokeWidth="10" />
            <path d={d} stroke={STONE_L} strokeWidth="5" />
          </g>
        ))}
      </g>
      <circle cx="400" cy="5" r="9" fill={STONE_L} stroke={INK} strokeWidth="3.4" />
      <path d="M0 100 H800" stroke={INK} strokeWidth="4" />

      {/* the niche over the window, where the small throne stands */}
      <path d="M364 66 V32 Q364 12 400 6 Q436 12 436 32 V66 Z" fill={STONE_DD} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <NicheThrone />

      {/* the tall traceried window, with snow falling outside */}
      <path d="M300 254 V124 Q300 78 400 42 Q500 78 500 124 V254 Z" fill={STONE_L} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M312 246 V124 Q312 90 400 56 Q488 90 488 124 V246 Z" fill="#17234a" />
      <g clipPath={`url(#${p}-glass)`}>
        <path d="M312 56 H488 V118 L312 196 Z" fill="#22336a" />
        <circle cx="452" cy="130" r="14" fill="#f2f6ff" />
        <circle cx="459" cy="125" r="12" fill="#1c2a58" />
        <g className="snow" fill="#f4f8ff">
          {SNOW.map(([x, y, r], i) => (
            <circle key={i} cx={400 + (x - 400) * 1.5} cy={y + 14} r={r} />
          ))}
        </g>
        <g className="snow snow-slow" fill="#cfdcf6">
          {SNOW.map(([x, y, r], i) => (
            <circle key={i} cx={400 + (x - 400) * 1.5 + 9} cy={y - 40} r={r * 0.8} />
          ))}
        </g>
      </g>
      <g fill="none" stroke={INK} strokeLinejoin="round">
        <path d="M400 74 V246" strokeWidth="5" />
        <path d="M312 204 V150 Q312 126 356 108 Q400 126 400 150 V204 M400 204 V150 Q400 126 444 108 Q488 126 488 150 V204" strokeWidth="3.4" />
        <circle cx="400" cy="92" r="17" strokeWidth="3.4" />
        <path d="M400 75 V109 M383 92 H417" strokeWidth="2.2" />
        <path d="M312 204 H488 M312 246 H488" strokeWidth="4" />
      </g>
      <path d="M298 254 H502 V264 H298 Z" fill={STONE_D} stroke={INK} strokeWidth="4" strokeLinejoin="round" />

      <Pier cx={110} />
      <Pier cx={690} />
      <Pier cx={262} />
      <Pier cx={538} />
      <Gallery />
      <g transform="translate(800 0) scale(-1 1)">
        <Gallery />
      </g>
      <Banner cx={186} />
      <Banner cx={614} />
      <CandleRing cx={262} />
      <CandleRing cx={538} />

      {/* floor: flagstones running to the far wall */}
      <path d={`M0 ${horizon} H800 V450 H0 Z`} fill={FLOOR} />
      <path d={`M0 ${horizon} H800`} stroke={INK} strokeWidth="5" />
      <g stroke={INK} strokeOpacity="0.55" strokeWidth="1.8" fill="none">
        {floorLines.map((x) => (
          <path key={x} d={`M400 ${horizon} L${x} 450`} />
        ))}
        {[10, 24, 44, 74, 114].map((k) => (
          <path key={k} d={`M0 ${horizon + k} H800`} />
        ))}
      </g>
      {/* the cold light from the window and the warm light of the candles, as hard shapes */}
      <path d={`M316 ${horizon} H484 L590 450 H210 Z`} fill={MOON} opacity="0.13" />
      <path d={`M258 ${horizon} H300 L270 450 H190 Z M542 ${horizon} H500 L530 450 H610 Z`} fill="#f4b04a" opacity="0.09" />
    </>
  );
}

/** A plain carved stone seat on a low plinth, in a 120 x 150 box. */
export function Throne() {
  return (
    <g strokeLinejoin="round">
      <path d="M8 130 H112 V148 H8 Z" fill={STONE_D} stroke={INK} strokeWidth="4" />
      <path d="M18 116 H102 V130 H18 Z" fill={STONE} stroke={INK} strokeWidth="4" />
      <path d="M32 114 V40 Q32 8 60 8 Q88 8 88 40 V114 Z" fill={STONE_L} stroke={INK} strokeWidth="4.4" />
      <path d="M62 10 Q88 8 88 40 V114 H66 Q74 60 62 10 Z" fill={STONE_D} />
      <path d="M42 108 V42 Q42 20 60 20 Q78 20 78 42 V108 Z" fill={STONE_DD} stroke={INK} strokeWidth="2.4" />
      <circle cx="60" cy="48" r="13" fill="none" stroke={GOLD} strokeWidth="2" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={Math.round((60 + Math.cos(a) * 9) * 100) / 100} cy={Math.round((48 + Math.sin(a) * 9) * 100) / 100} r="1.8" fill={GOLD} />;
      })}
      <path d="M20 72 H40 V116 H20 Z M80 72 H100 V116 H80 Z" fill={STONE} stroke={INK} strokeWidth="4" />
      <path d="M80 72 H100 V116 H90 Z" fill={STONE_D} />
      <path d="M40 100 H80 V114 H40 Z" fill={RED} stroke={INK} strokeWidth="3" />
    </g>
  );
}

/** The throne in its niche, as placed in the 800 x 450 room. */
export function NicheThrone() {
  return (
    <g transform="translate(375 15) scale(0.33)">
      <Throne />
    </g>
  );
}

/**
 * The raised judges' bench: three high-backed chairs behind it, and the
 * bench front. `children` (the judges) are drawn between them, so they sit in
 * the chairs and behind the bench. Coordinates are those of the scene.
 */
export function JudgesBench({
  cx = 400,
  y = 250,
  spacing = 112,
  chairW = 82,
  chairH = 98,
  half = 214,
  children,
}: {
  cx?: number;
  y?: number;
  spacing?: number;
  chairW?: number;
  chairH?: number;
  half?: number;
  children?: ReactNode;
}) {
  const xs = [cx - spacing, cx, cx + spacing];
  return (
    <g strokeLinejoin="round">
      {xs.map((x) => {
        const w = chairW / 2;
        const top = y - chairH;
        const back = `M${x - w} ${y + 6} V${top + 30} Q${x - w} ${top + 10} ${x} ${top} Q${x + w} ${top + 10} ${x + w} ${top + 30} V${y + 6} Z`;
        return (
          <g key={x}>
            <path d={back} fill={WOOD} stroke={INK} strokeWidth="4.4" />
            <path d={`M${x} ${top} Q${x + w} ${top + 10} ${x + w} ${top + 30} V${y + 6} H${x + w * 0.35} Q${x + w * 0.5} ${y - chairH * 0.5} ${x} ${top} Z`} fill={WOOD_D} />
            <path d={`M${x - w * 0.72} ${y} V${top + 34} Q${x - w * 0.72} ${top + 18} ${x} ${top + 12} Q${x + w * 0.72} ${top + 18} ${x + w * 0.72} ${top + 34} V${y} Z`} fill="none" stroke={GOLD} strokeOpacity="0.8" strokeWidth="1.8" />
            <path d={`M${x - w + 5} ${top + 34} V${y}`} stroke={WOOD_L} strokeWidth="4" />
            <path d={`M${x} ${top - 8} L${x + 6} ${top + 2} L${x} ${top + 8} L${x - 6} ${top + 2} Z`} fill={GOLD} stroke={INK} strokeWidth="2" />
          </g>
        );
      })}
      {children}
      <path d={`M${cx - half} ${y} H${cx + half} V${y + 13} H${cx - half} Z`} fill={WOOD_L} stroke={INK} strokeWidth="4.4" />
      <path d={`M${cx - half + 6} ${y + 13} H${cx + half - 6} V${y + 64} H${cx - half + 6} Z`} fill={WOOD} stroke={INK} strokeWidth="4.4" />
      <path d={`M${cx + half * 0.3} ${y + 13} H${cx + half - 6} V${y + 64} H${cx + half * 0.3} Z`} fill={WOOD_D} />
      <g fill="none" stroke={INK} strokeWidth="2.4">
        {Array.from({ length: 7 }, (_, k) => {
          const x0 = cx - half + 30 + k * ((half * 2 - 60) / 7);
          const w = (half * 2 - 60) / 7 - 8;
          return <path key={k} d={`M${x0} ${y + 58} V${y + 32} Q${x0 + w / 2} ${y + 20} ${x0 + w} ${y + 32} V${y + 58}`} />;
        })}
      </g>
      <path d={`M${cx - half - 8} ${y + 64} H${cx + half + 8} V${y + 82} H${cx - half - 8} Z`} fill={STONE_D} stroke={INK} strokeWidth="4.4" />
      <path d={`M${cx - half} ${y + 15} H${cx + half}`} stroke={GOLD} strokeOpacity="0.7" strokeWidth="1.8" />
    </g>
  );
}

/** A railed dock on the floor in front of the bench, open towards the viewer. */
export function Dock({ cx = 400, y = 338 }: { cx?: number; y?: number }) {
  const w = 58;
  const d = 104;
  const post = (x: number, yy: number, h: number, wd = 7) => (
    <path
      key={x}
      d={`M${x - wd / 2} ${yy - h} H${x + wd / 2} V${yy} H${x - wd / 2} Z`} fill={WOOD_L} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
  );
  return (
    <g strokeLinejoin="round">
      <path d={`M${cx - w} ${y} H${cx + w} L${cx + w + 34} ${y + d} H${cx - w - 34} Z`} fill="#5d4a34" stroke={INK} strokeWidth="3.4" />
      <path d={`M${cx - w} ${y} H${cx + w} L${cx + w + 34} ${y + d} H${cx - w - 34} Z`} fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="14 10" opacity="0.55" />
      <path d={`M${cx - w - 12} ${y + 36} H${cx + w + 12} M${cx - w - 22} ${y + 70} H${cx + w + 22}`} stroke={INK} strokeWidth="1.4" opacity="0.5" />
      {[-42, -28, -14, 0, 14, 28, 42].map((dx) => post(cx + dx, y - 1, 24, 4.4))}
      <path d={`M${cx - w - 4} ${y - 34} H${cx + w + 4} V${y - 25} H${cx - w - 4} Z`} fill={WOOD_L} stroke={INK} strokeWidth="3.4" />
      {post(cx - w, y, 40, 9)}
      {post(cx + w, y, 40, 9)}
      <path d={`M${cx - w} ${y - 30} L${cx - w - 34} ${y + d - 30} V${y + d - 22} L${cx - w} ${y - 22} Z`} fill={WOOD} stroke={INK} strokeWidth="3.2" />
      <path d={`M${cx + w} ${y - 30} L${cx + w + 34} ${y + d - 30} V${y + d - 22} L${cx + w} ${y - 22} Z`} fill={WOOD_D} stroke={INK} strokeWidth="3.2" />
      {post(cx - w - 34, y + d, 40, 9)}
      {post(cx + w + 34, y + d, 40, 9)}
    </g>
  );
}

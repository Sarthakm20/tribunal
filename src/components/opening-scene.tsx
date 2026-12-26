import { useId } from "react";
import { Accused } from "@/components/accused";
import { Figure } from "@/components/figure";
import { Dock, JudgesBench, RoomBackdrop } from "@/components/throne-room";

/**
 * The opening scene of the introduction (decisions 0013, 0014): the court of
 * law, three judges at the raised bench, the empty stone throne small above
 * them, and in front, inside the railed dock, an accused person seen from
 * behind, kneeling with head bowed and wrists in chains. One shaft of light
 * falls on the accused. Original art, inked: the accused is no portrait of
 * anyone in the case (see `accused.tsx`).
 *
 * Two compositions share the same parts. The narrow one (800 x 450) is for
 * boxes that are nearly square or tall, such as a phone. The wide one
 * (1440 x 450) is for wide boxes: the court is the same, the room around it
 * is wider, and the accused is larger. A container query in globals.css
 * shows one and hides the other, so only one is exposed to screen readers.
 */

const ALT =
  "The court before the hearing: three judges sit at a raised bench under a small empty stone throne. The accused kneels in the dock before them, seen from behind, head bowed, wrists in chains, in a ray of light.";

const JUDGES = ["judge-a", "judge-b", "judge-c"] as const;

/**
 * The court itself: beam, bench with its judges, dock, the accused and the
 * light on them. Drawn centred on x = 400 in the 800 x 450 box. The wide
 * composition moves it sideways (dx), lifts the bench and judges (lift) and
 * enlarges the accused (accusedScale, about the knees).
 */
function Court({
  dx,
  lift,
  accusedScale,
  dockScale,
}: {
  dx: number;
  lift: number;
  accusedScale: number;
  dockScale: number;
}) {
  return (
    <g transform={`translate(${dx} 0)`}>
      {/* the shaft that reaches the accused, behind everything else */}
      <path d="M372 0 H428 L478 450 H322 Z" fill="#fff0c8" opacity="0.1" />

      <g transform={`translate(0 ${-lift})`}>
        {/* three judges between their chairs and the bench, in the order A, B, C */}
        <JudgesBench>
          {JUDGES.map((who, i) => (
            <svg
              key={who}
              x={400 - 58 + (i - 1) * 112}
              y={151}
              width={116}
              height={135}
              viewBox="0 0 240 280"
              overflow="visible"
            >
              <Figure who={who} detail={false} />
            </svg>
          ))}
        </JudgesBench>
      </g>

      <g transform={`translate(400 ${338 - lift}) scale(${dockScale}) translate(-400 -338)`}>
        <Dock />
      </g>

      <g transform={`translate(400 450) scale(${accusedScale}) translate(-400 -450)`}>
        <Accused />
      </g>

      {/* the light on the accused, as hard-edged shapes */}
      <path d="M360 300 H440 L492 450 H308 Z" fill="#fff2d0" opacity="0.13" />
      <ellipse cx="400" cy="442" rx="104" ry="14" fill="#fff2d0" opacity="0.16" />
    </g>
  );
}

export function OpeningScene() {
  const base = `open${useId().replace(/:/g, "")}`;
  const n = `${base}n`;
  const w = `${base}w`;
  return (
    <div className="opening">
      {/* Narrow boxes: the court fills an 800 x 450 drawing. */}
      <svg
        className="opening-art opening-art-narrow"
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={ALT}
        focusable="false"
      >
        <RoomBackdrop p={n} />
        <Court dx={0} lift={0} accusedScale={1.15} dockScale={1.15} />
      </svg>

      {/* Wide boxes: a 1440 x 450 drawing, the court right of centre so the
          words can stand on the left. The room is the same hall, mirrored at
          both sides to fill the width. */}
      <svg
        className="opening-art opening-art-wide"
        viewBox="0 0 1440 450"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={ALT}
        focusable="false"
        overflow="visible"
      >
        <rect x="-2000" width="5440" height="450" fill="#2f2b3a" />
        <g transform="translate(440 0)">
          <RoomBackdrop p={w} />
        </g>
        <g transform="translate(440 0) scale(-1 1)">
          <RoomBackdrop p={w} defs={false} />
        </g>
        <g transform="translate(2040 0) scale(-1 1)">
          <RoomBackdrop p={w} defs={false} />
        </g>
        <Court dx={440} lift={54} accusedScale={1.4} dockScale={1.35} />
      </svg>
      <p className="opening-title font-display">Was it justified?</p>
    </div>
  );
}

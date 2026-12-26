import { useId } from "react";
import { Figure } from "@/components/figure";
import { Dock, INK, JudgesBench, RoomBackdrop } from "@/components/throne-room";

/**
 * The opening scene of the introduction (decisions 0013, 0014): the court of
 * law, three judges at the raised bench, the empty stone throne small above
 * them, and in front, inside the railed dock, an accused person seen from
 * behind, kneeling with head bowed and wrists in chains. One shaft of light
 * falls on the accused. Original art, inked: the accused is no portrait of
 * anyone in the case.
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

const TUNIC = "#8f929d";
const TUNIC_D = "#5d606c";
const SKIN = "#c8a07c";
const SKIN_D = "#8e6a50";
const IRON = "#c9ccd6";

/** The accused, seen from behind: kneeling, head bowed, wrists chained.
 *  Drawn around x = 400 with the knees at y = 450. */
function Accused() {
  const ink = { stroke: INK, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <g {...ink}>
      {/* folded legs and soles */}
      <path d="M350 450 Q338 424 360 410 H440 Q462 424 450 450 Z" fill="#46454e" strokeWidth="4" />
      <path d="M418 412 H440 Q462 424 450 450 H430 Q440 430 418 412 Z" fill="#2f2e36" stroke="none" />
      <ellipse cx="379" cy="447" rx="13" ry="5" fill="#2a2830" strokeWidth="2.6" />
      <ellipse cx="421" cy="447" rx="13" ry="5" fill="#2a2830" strokeWidth="2.6" />
      {/* plain grey tunic, hard shadow on the right, rim light on the right edge */}
      <path d="M352 420 Q342 392 358 377 Q400 364 442 377 Q458 392 448 420 Z" fill={TUNIC} strokeWidth="4.4" />
      <path d="M412 372 Q440 376 442 377 Q458 392 448 420 H408 Q420 396 412 372 Z" fill={TUNIC_D} stroke="none" />
      <path d="M366 380 Q352 392 358 418" fill="none" stroke="#b9bcc6" strokeWidth="3" />
      <path d="M442 380 Q454 392 446 416" fill="none" stroke="#8fb4e8" strokeWidth="2" />
      <path d="M400 374 V420 M380 384 Q374 402 376 420 M420 384 Q426 402 424 420" fill="none" strokeWidth="1.8" opacity="0.7" />
      <path d="M351 410 Q400 418 449 410" fill="none" stroke="#3a3944" strokeWidth="5" />
      {/* arms down, bound at the wrists behind the back */}
      <path d="M361 386 Q348 406 367 414 M439 386 Q452 406 433 414" fill="none" stroke={INK} strokeWidth="15" />
      <path d="M361 386 Q348 406 367 414 M439 386 Q452 406 433 414" fill="none" stroke={TUNIC} strokeWidth="9.4" />
      <circle cx="376" cy="415" r="6.5" fill={SKIN} strokeWidth="2.6" />
      <circle cx="424" cy="415" r="6.5" fill={SKIN_D} strokeWidth="2.6" />
      <ellipse cx="376" cy="411" rx="8.4" ry="4.2" fill="none" strokeWidth="6" />
      <ellipse cx="424" cy="411" rx="8.4" ry="4.2" fill="none" strokeWidth="6" />
      <ellipse cx="376" cy="411" rx="8.4" ry="4.2" fill="none" stroke={IRON} strokeWidth="2.6" />
      <ellipse cx="424" cy="411" rx="8.4" ry="4.2" fill="none" stroke={IRON} strokeWidth="2.6" />
      <path d="M383 412 Q400 428 417 412" fill="none" strokeWidth="6" />
      <path d="M383 412 Q400 428 417 412" fill="none" stroke={IRON} strokeWidth="2.4" strokeDasharray="4 3" />
      {/* neck and bowed head, short plain hair, ears */}
      <path d="M392 366 H408 V380 H392 Z" fill={SKIN} strokeWidth="3" />
      <path d="M400 366 H408 V380 H400 Z" fill={SKIN_D} stroke="none" />
      <ellipse cx="383" cy="361" rx="3.6" ry="5.6" fill={SKIN} strokeWidth="2.4" />
      <ellipse cx="417" cy="361" rx="3.6" ry="5.6" fill={SKIN_D} strokeWidth="2.4" />
      <path d="M382 358 Q380 336 400 335 Q420 336 418 358 Q418 368 411 370 Q400 362 389 370 Q382 368 382 358 Z" fill="#3a2e28" strokeWidth="4" />
      <path d="M401 336 Q420 336 418 358 Q418 368 411 370 Q404 364 401 360 Z" fill="#241b17" stroke="none" />
      <path d="M390 342 Q394 338 400 338 Q394 344 392 352 Z" fill="#6a5a50" stroke="none" />
      <path d="M416 346 Q419 356 415 366" fill="none" stroke="#8fb4e8" strokeWidth="1.8" />
    </g>
  );
}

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
        <rect x="-2000" width="5440" height="450" fill="#3f4a62" />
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

import { useId } from "react";
import { Figure } from "@/components/figure";
import { RoomBackdrop, Throne } from "@/components/throne-room";

/**
 * The opening scene of the introduction (decision 0013): the throne room, the
 * empty throne at the back, three hooded judges on a raised bench, and in
 * front an accused person seen from behind, kneeling with head bowed and
 * wrists in chains. One shaft of light falls on the accused. Original art:
 * the accused is no portrait of anyone in the case.
 *
 * Two compositions share the same parts. The narrow one (800 x 450) is for
 * boxes that are nearly square or tall, such as a phone. The wide one
 * (1440 x 450) is for wide boxes: the court is the same, the room around it
 * is wider, and the accused is larger. A container query in globals.css
 * shows one and hides the other, so only one is exposed to screen readers.
 */

const ALT =
  "The court before the hearing: three judges sit on a raised bench in front of an empty stone throne. The accused kneels before them, seen from behind, head bowed, wrists in chains, in a ray of light.";

const JUDGES = ["judge-a", "judge-b", "judge-c"] as const;

function Defs({ p, vignetteX }: { p: string; vignetteX: number }) {
  return (
    <defs>
      <linearGradient id={`${p}-beam`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff0c8" stopOpacity="0.1" />
        <stop offset="1" stopColor="#fff0c8" stopOpacity="0.2" />
      </linearGradient>
      <linearGradient id={`${p}-spot`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff2d0" stopOpacity="0.12" />
        <stop offset="1" stopColor="#fff2d0" stopOpacity="0.34" />
      </linearGradient>
      <radialGradient id={`${p}-vignette`} cx={vignetteX} cy="0.62" r="0.7">
        <stop offset="0.45" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.55" />
      </radialGradient>
      <linearGradient id={`${p}-tunic`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a4a39d" />
        <stop offset="1" stopColor="#5f5e59" />
      </linearGradient>
      <linearGradient id={`${p}-bench`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a3523" />
        <stop offset="1" stopColor="#2a1d12" />
      </linearGradient>
    </defs>
  );
}

/** The accused, seen from behind: kneeling, head bowed, wrists chained.
 *  Drawn around x = 400 with the knees at y = 450. */
function Accused({ p }: { p: string }) {
  return (
    <g>
      {/* folded legs and soles */}
      <path d="M350 448 Q340 424 360 412 H440 Q460 424 450 448 Z" fill="#39362f" />
      <ellipse cx="379" cy="447" rx="13" ry="5" fill="#26231e" />
      <ellipse cx="421" cy="447" rx="13" ry="5" fill="#26231e" />
      {/* plain grey tunic */}
      <path
        d="M352 418 Q344 392 358 378 Q400 366 442 378 Q456 392 448 418 Z"
        fill={`url(#${p}-tunic)`}
      />
      <path d="M400 376 V418 M378 384 Q372 402 374 418 M422 384 Q428 402 426 418" stroke="#3a3935" strokeOpacity="0.5" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M351 408 Q400 416 449 408" stroke="#3f3d38" strokeWidth="4" fill="none" />
      {/* arms down, bound at the wrists behind the back */}
      <path d="M360 384 Q348 404 366 412 M440 384 Q452 404 434 412" stroke="#8a8984" strokeWidth="11" strokeLinecap="round" fill="none" />
      <circle cx="376" cy="414" r="6" fill="#c3a283" />
      <circle cx="424" cy="414" r="6" fill="#c3a283" />
      <ellipse cx="376" cy="410" rx="8" ry="4" fill="none" stroke="#b8b8b8" strokeWidth="3" />
      <ellipse cx="424" cy="410" rx="8" ry="4" fill="none" stroke="#b8b8b8" strokeWidth="3" />
      <path d="M383 411 Q400 426 417 411" stroke="#b8b8b8" strokeWidth="3.5" fill="none" strokeDasharray="4 2.5" strokeLinecap="round" />
      {/* neck, head bowed, short plain hair */}
      <path d="M392 366 H408 V380 H392 Z" fill="#b99878" />
      <ellipse cx="400" cy="358" rx="17" ry="18" fill="#c3a283" />
      <path d="M383 358 Q382 338 400 338 Q418 338 417 358 Q416 366 410 368 Q400 360 390 368 Q384 366 383 358 Z" fill="#3b2f26" />
      <ellipse cx="383" cy="362" rx="3" ry="5" fill="#b99878" />
      <ellipse cx="417" cy="362" rx="3" ry="5" fill="#b99878" />
    </g>
  );
}

/**
 * The court itself: beam, throne, judges, bench, the accused and the light on
 * them. Drawn centred on x = 400 in the 800 x 450 box. The wide composition
 * moves it sideways (dx), lifts the throne, judges and bench (lift) and
 * enlarges the accused (accusedScale, about the knees).
 */
function Court({
  p,
  dx,
  lift,
  throneY,
  accusedScale,
}: {
  p: string;
  dx: number;
  lift: number;
  throneY: number;
  accusedScale: number;
}) {
  return (
    <g transform={`translate(${dx} 0)`}>
      {/* the shaft that reaches the accused, behind everything else */}
      <path d="M372 0 H428 L478 450 H322 Z" fill={`url(#${p}-beam)`} />

      <g transform={`translate(0 ${-lift})`}>
        {/* the empty throne at the back */}
        <g transform={`translate(235 ${throneY}) scale(0.55)`}>
          <Throne p={p} />
        </g>

        {/* three judges behind a raised bench, in the order A, B, C */}
        {JUDGES.map((who, i) => (
          <svg
            key={who}
            x={400 - 41 + (i - 1) * 108}
            y={172}
            width={82}
            height={96}
            viewBox="0 0 240 280"
            overflow="visible"
          >
            <Figure who={who} detail={false} />
          </svg>
        ))}
        <path d="M184 238 H616 V250 H184 Z" fill="#6a5034" />
        <path d="M190 250 H610 V300 H190 Z" fill={`url(#${p}-bench)`} />
        <path d="M190 254 H610" stroke="#e8c77a" strokeOpacity="0.55" strokeWidth="2" />
        <g fill="none" stroke="#e8c77a" strokeOpacity="0.25" strokeWidth="1.5">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path key={k} d={`M${230 + k * 68} 290 V268 Q${230 + k * 68 + 20} 258 ${230 + k * 68 + 40} 268 V290`} />
          ))}
        </g>
        <path d="M176 300 H624 V318 H176 Z" fill="#2c2016" stroke="#e8c77a" strokeOpacity="0.2" />
      </g>

      <g transform={`translate(400 450) scale(${accusedScale}) translate(-400 -450)`}>
        <Accused p={p} />
      </g>

      {/* the light on the accused */}
      <path d="M360 300 H440 L492 450 H308 Z" fill={`url(#${p}-spot)`} />
      <ellipse cx="400" cy="440" rx="110" ry="16" fill="#fff2d0" opacity="0.18" />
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
        <Defs p={n} vignetteX={0.5} />
        <RoomBackdrop p={n} />
        <Court p={n} dx={0} lift={0} throneY={84} accusedScale={1} />
        <rect width="800" height="450" fill={`url(#${n}-vignette)`} />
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
        <Defs p={w} vignetteX={0.583} />
        <rect x="-2000" width="5440" height="450" fill="#0b0806" />
        <g transform="translate(440 0)">
          <RoomBackdrop p={w} />
        </g>
        <g transform="translate(440 0) scale(-1 1)">
          <RoomBackdrop p={w} defs={false} />
        </g>
        <g transform="translate(2040 0) scale(-1 1)">
          <RoomBackdrop p={w} defs={false} />
        </g>
        <Court p={w} dx={440} lift={54} throneY={84} accusedScale={1.4} />
        <rect width="1440" height="450" fill={`url(#${w}-vignette)`} />
      </svg>
      <p className="opening-title font-display">Was it justified?</p>
    </div>
  );
}

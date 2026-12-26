import { Hatch, INK, Limb, Taper, stepsOf } from "@/components/people/ink";

/**
 * The accused, seen from behind: kneeling, head bowed, wrists chained behind
 * the back. Anonymous: no face is shown. Real adult proportions (shoulders
 * about 2.6 head-widths), inked with spot blacks. Drawn around x = 400 with
 * the knees at y = 450. Original art.
 */

const SKIN = { skin: "#c49a78", s1: "#8e6a52", s2: "#4a3226", hi: "#e0b896", lip: "#8a5a4a", blush: "#b07a5a" };
const IRON = "#cfd2dc";

export function Accused() {
  const tunic = stepsOf("#8a8d98");
  const trou = stepsOf("#4a4852");
  const hair = stepsOf("#3a2c26");
  const ink = { stroke: INK, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <g {...ink}>
      {/* folded legs, soles up behind, with a spot black under the knees */}
      <path d="M346 450 Q334 428 356 412 H444 Q466 428 454 450 Z" fill={trou.base} strokeWidth="3.6" />
      <path d="M414 414 H444 Q466 428 454 450 H424 Q436 432 414 414 Z" fill={trou.s2} stroke="none" />
      <path d="M348 440 Q346 428 358 418 L366 420 Q356 432 360 448 Z" fill={trou.hi} stroke="none" opacity="0.55" />
      <ellipse cx="377" cy="448" rx="14" ry="5" fill="#1d1b22" strokeWidth="2.4" />
      <ellipse cx="423" cy="448" rx="14" ry="5" fill="#1d1b22" strokeWidth="2.4" />
      <path d="M372 436 Q377 430 384 434 M418 436 Q423 430 430 434" fill="none" strokeWidth="1.6" opacity="0.7" />

      {/* the tunic: sloped shoulders, a trapezius, a hard shadow on the right */}
      <path d="M362 426 L359 398 Q358 384 374 379 L389 373 L392 366 L408 366 L411 373 L426 379 Q442 384 441 398 L438 426 Z" fill={tunic.base} strokeWidth="4" />
      <path d="M408 368 L411 373 L426 379 Q442 384 441 398 L438 426 H402 Q414 400 408 368 Z" fill={tunic.s1} stroke="none" />
      <path d="M424 378 Q440 384 439 398 L437 426 H424 Q432 400 424 378 Z" fill={tunic.s2} stroke="none" opacity="0.85" />
      <path d="M364 392 Q364 384 376 381 L390 376 Q376 390 372 424 L363 424 Z" fill={tunic.hi} stroke="none" opacity="0.6" />
      <path d="M400 376 V426" fill="none" strokeWidth="2" opacity="0.7" />
      <path d="M385 384 Q379 404 381 424 M394 384 Q391 404 392 424" fill="none" strokeWidth="1.6" opacity="0.6" />
      <Hatch x={400} y={392} ax={0.4} ay={5.2} dx={-1} dy={0.1} n={6} len={11} w={1.3} colour={INK} opacity={0.8} />
      <path d="M360 414 Q400 424 440 414" fill="none" stroke="#2a2932" strokeWidth="5" />
      <path d="M440 380 Q444 392 438 424" fill="none" stroke="#86a8de" strokeWidth="1.6" opacity="0.9" strokeLinecap="round" />

      {/* arms bent back, wrists in iron cuffs, the chain between */}
      <Limb pts={[[366, 388, 20], [357, 410, 16], [377, 424, 11]]} steps={tunic} flip={false} ink={3} folds={false} />
      <Limb pts={[[434, 388, 20], [443, 410, 16], [423, 424, 11]]} steps={{ base: tunic.s1, s1: tunic.s2, s2: tunic.s2, hi: tunic.base }} flip={false} ink={3} folds={false} />
      <ellipse cx="377" cy="426" rx="7" ry="3.8" fill="none" strokeWidth="5.4" />
      <ellipse cx="423" cy="426" rx="7" ry="3.8" fill="none" strokeWidth="5.4" />
      <ellipse cx="377" cy="426" rx="7" ry="3.8" fill="none" stroke={IRON} strokeWidth="2.2" />
      <ellipse cx="423" cy="426" rx="7" ry="3.8" fill="none" stroke={IRON} strokeWidth="2.2" />
      <path d="M383 428 Q400 440 417 428" fill="none" strokeWidth="5.4" />
      <path d="M383 428 Q400 440 417 428" fill="none" stroke={IRON} strokeWidth="2" strokeDasharray="4 2.6" />

      {/* neck and a bowed head seen from behind, hair in locks, one ear each side */}
      <path d="M392 358 H408 V374 H392 Z" fill={SKIN.skin} strokeWidth="2.6" />
      <path d="M401 358 H408 V374 H401 Z" fill={SKIN.s1} stroke="none" />
      <path d="M392 364 Q400 372 408 364 V358 H392 Z" fill={SKIN.s2} stroke="none" opacity="0.8" />
      <ellipse cx="385" cy="347" rx="3.6" ry="6" fill={SKIN.skin} strokeWidth="2.2" />
      <ellipse cx="415" cy="347" rx="3.6" ry="6" fill={SKIN.s1} strokeWidth="2.2" />
      <path d="M385 346 Q383 326 400 321 Q417 326 415 346 Q415 358 408 363 Q400 358 392 363 Q385 358 385 346 Z" fill={hair.base} strokeWidth="3.6" />
      <path d="M401 322 Q417 326 415 346 Q415 358 408 363 Q404 358 402 352 Z" fill={hair.s2} stroke="none" />
      <path d="M390 328 Q395 323 401 322 Q394 330 392 342 Z" fill={hair.hi} stroke="none" opacity="0.8" />
      <Taper a={[400, 324]} b={[392, 360]} w={1.8} bend={-3} colour={INK} opacity={0.85} />
      <Taper a={[404, 326]} b={[400, 362]} w={1.6} bend={2} colour={INK} opacity={0.85} />
      <Taper a={[395, 326]} b={[388, 352]} w={1.3} bend={-2} colour={hair.hi} opacity={0.8} />
      <path d="M414 330 Q417 342 413 356" fill="none" stroke="#86a8de" strokeWidth="1.5" opacity="0.9" strokeLinecap="round" />
    </g>
  );
}

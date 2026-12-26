import type { ReactNode } from "react";
import { Clip, GLINT, Hatch, INK, RIM, Shade, Taper, r2, type Tone } from "./ink";
import { darken, lighten } from "../colour";

/**
 * A head turned slightly to the side, built from planes (decision 0014, turn
 * 013). Drawn facing right with both eyes, both cheeks and the whole nose
 * inside the outline; `Figure` mirrors it for people who face left, and
 * `Shade` keeps the light on the left of the screen. The line down the middle
 * of the face runs from (124, 90) at the brow to (123, 156) at the chin.
 * Original art: nobody in particular.
 *
 * Hair, beards and hats go in `above`, in the same right-facing space.
 */

export type HeadSpec = {
  tone: Tone;
  /** 0 narrow to 1 square jaw. */
  jaw?: number;
  /** Added to the chin depth. */
  chin?: number;
  /** 0 young to 1 old: creases. */
  age?: number;
  /** Colour, weight and height of the brows; `angle` lowers the inner ends. */
  brow?: { fill: string; w?: number; lift?: number; angle?: number };
  iris?: string;
  /** 0 to 1: how heavy the upper lids are. */
  lid?: number;
  /** Width of the nose. */
  nose?: number;
  lips?: number;
  lipColour?: string;
  /** Positive turns the corners of the mouth down. */
  frown?: number;
  /** 0 to 1: hollow under the cheekbone. */
  cheek?: number;
  /** The far eye is covered (a patch drawn in `above`). */
  coverFar?: boolean;
  /** Cold blue-black over the shadow half: the judges. */
  night?: number;
  /** Lashes: a longer outer corner. */
  lashes?: boolean;
  size?: number;
};

export function headPath(jaw: number, chin: number) {
  const jx = 95 - 5 * jaw;
  const jy = 131 + 3 * jaw;
  const fx = 145 + 4 * jaw;
  const cw = 7 + 3 * jaw;
  const cb = 156 + chin;
  return `M84 86 C82 98 84 108 87 118 L${r2(jx)} ${r2(jy)} Q${r2(jx + 3)} ${r2(jy + 7)} ${r2(jx + 10)} ${r2(jy + 12)} L${r2(122 - cw)} ${r2(cb - 1)} Q123 ${r2(cb + 2)} ${r2(124 + cw)} ${r2(cb - 1.5)} L${r2(fx - 5)} ${r2(jy + 9)} Q${r2(fx)} ${r2(jy + 3)} ${r2(fx + 1.5)} ${r2(jy - 6)} L153 112 Q156 105 154 97 L154 84 C155 56 143 41 119 41 C96 41 85 58 84 86 Z`;
}

/** One eye: narrow almond, heavy lid line, an iris tucked under the lid. (ox, oy) outer corner, (ix, iy) inner corner. */
function Eye({
  id,
  ox,
  oy,
  ix,
  iy,
  h,
  iris,
  lid,
  look,
  lashes,
  tone,
  detail,
}: {
  id: string;
  ox: number;
  oy: number;
  ix: number;
  iy: number;
  h: number;
  iris: string;
  lid: number;
  look: number;
  lashes: boolean;
  tone: Tone;
  detail: boolean;
}) {
  const w = ix - ox;
  const top = oy - h * 1.5;
  const open = `M${r2(ox)} ${r2(oy)} C${r2(ox + w * 0.2)} ${r2(top)} ${r2(ox + w * 0.65)} ${r2(top - 0.2)} ${r2(ix)} ${r2(iy)} C${r2(ox + w * 0.75)} ${r2(iy + h * 0.75)} ${r2(ox + w * 0.3)} ${r2(oy + h * 0.9)} ${r2(ox)} ${r2(oy)} Z`;
  const cx = ox + w * look;
  const cy = (oy + iy) / 2 - h * 0.42;
  const r = h * 0.86;
  const out = Math.sign(w);
  return (
    <g>
      <Clip id={id} d={open} />
      <path d={open} fill="#e4dacb" />
      <g clipPath={`url(#${id})`}>
        <circle cx={r2(cx)} cy={r2(cy)} r={r2(r)} fill={iris} stroke={INK} strokeWidth="1.1" />
        <circle cx={r2(cx)} cy={r2(cy)} r={r2(r * 0.45)} fill={INK} />
        {/* the lid throws a shadow over the top of the eye */}
        <path d={`M${r2(ox)} ${r2(oy)} C${r2(ox + w * 0.2)} ${r2(top)} ${r2(ox + w * 0.65)} ${r2(top)} ${r2(ix)} ${r2(iy)} L${r2(ix)} ${r2(iy - 1)} C${r2(ox + w * 0.65)} ${r2(top + h * (0.55 + lid * 0.55))} ${r2(ox + w * 0.25)} ${r2(top + h * (0.6 + lid * 0.55))} ${r2(ox)} ${r2(oy)} Z`} fill={INK} opacity="0.6" />
      </g>
      <circle cx={r2(cx - 1.3)} cy={r2(cy - r * 0.1)} r="0.95" fill={GLINT} />
      {/* the upper lid: a wedge, heaviest at the outer third */}
      <path
        d={`M${r2(ox - out * (lashes ? 3 : 1.4))} ${r2(oy - (lashes ? 1.6 : -0.6))} C${r2(ox + w * 0.18)} ${r2(top - 1.6)} ${r2(ox + w * 0.66)} ${r2(top - 1.3)} ${r2(ix + out * 0.8)} ${r2(iy + 0.5)} C${r2(ox + w * 0.64)} ${r2(top + 1.1)} ${r2(ox + w * 0.24)} ${r2(top + 1.7)} ${r2(ox - out * 0.2)} ${r2(oy + 0.6)} Z`}
        fill={INK}
      />
      <path d={`M${r2(ox + w * 0.16)} ${r2(oy + h * 0.5)} Q${r2(ox + w * 0.5)} ${r2(oy + h * 0.85)} ${r2(ox + w * 0.86)} ${r2(iy + h * 0.3)}`} fill="none" stroke={INK} strokeWidth="0.9" strokeLinecap="round" />
      {detail ? (
        <path d={`M${r2(ox + w * 0.02)} ${r2(top + 0.6)} C${r2(ox + w * 0.3)} ${r2(top - 3.6)} ${r2(ox + w * 0.66)} ${r2(top - 3)} ${r2(ix - out)} ${r2(iy - h * 0.9)}`} fill="none" stroke={tone.s2} strokeWidth="1" strokeLinecap="round" />
      ) : null}
    </g>
  );
}

export function Head({
  uid,
  spec,
  flip,
  detail,
  tilt = 0,
  above,
  below,
}: {
  uid: string;
  spec: HeadSpec;
  flip: boolean;
  detail: boolean;
  /** Degrees about the base of the neck; positive leans the head forward. */
  tilt?: number;
  above?: ReactNode;
  below?: ReactNode;
}) {
  const { tone } = spec;
  const jaw = spec.jaw ?? 0.5;
  const chin = spec.chin ?? 0;
  const age = spec.age ?? 0.3;
  const lid = spec.lid ?? 0.4;
  const nw = ((spec.nose ?? 1) - 1) * 8;
  const lips = spec.lips ?? 1;
  const frown = (spec.frown ?? 0.4) * 2.4;
  const cheek = spec.cheek ?? 0.5;
  const brow = spec.brow ?? { fill: "#2a1a14" };
  const bw = brow.w ?? 4;
  const bl = brow.lift ?? 0;
  const ba = (brow.angle ?? 0.6) * 3;
  const iris = spec.iris ?? "#4a3a28";
  const lip = spec.lipColour ?? tone.lip;
  const lashes = spec.lashes ?? false;
  const d = headPath(jaw, chin);
  const clip = `${uid}-head`;
  const dark = darken(tone.s2, 0.25);
  const cb = 156 + chin;
  return (
    <g transform={`translate(117 156) scale(${spec.size ?? 0.97})${tilt ? ` rotate(${tilt})` : ""} translate(-117 -156)`}>
      {below}
      {/* the near ear */}
      <path d="M87 91 Q77 84 75.5 96 Q76 112 88 117 Z" fill={tone.skin} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M85 95 Q79.5 91 79 98 Q80 107 86 111 Q83 103 85 95 Z" fill={tone.s2} />

      <Clip id={clip} d={d} />
      <path d={d} fill={tone.skin} />
      <g clipPath={`url(#${clip})`}>
        {/* light: forehead, cheekbone, chin */}
        <path d="M96 66 Q106 52 126 54 Q134 62 132 74 Q112 70 98 78 Z" fill={tone.hi} opacity="0.55" />
        <path d="M91 104 Q102 103 112 110 Q104 117 95 114 Z" fill={tone.hi} opacity="0.7" />
        <path d={`M117 ${r2(cb - 11)} Q123 ${r2(cb - 14)} 129 ${r2(cb - 11)} Q127 ${r2(cb - 5)} 119 ${r2(cb - 5)} Z`} fill={tone.hi} opacity="0.55" />
        {/* the hollow under the near cheekbone and the underside of the jaw */}
        <path d={`M84 108 L97 118 L108 ${r2(126 + cheek * 4)} L104 141 L96 139 L85 124 Z`} fill={tone.s1} opacity={r2(0.35 + cheek * 0.5)} />
        <path d={`M88 134 L104 145 L116 ${r2(cb - 4)} L134 ${r2(cb - 4)} L150 138 L152 166 L88 166 Z`} fill={tone.s1} opacity="0.75" />
        {/* the temple */}
        <path d="M82 70 L92 72 L95 88 L90 98 L82 98 Z" fill={tone.s1} opacity="0.55" />

        {/* the shadow side of the screen: one hard, angular shape and a darker core */}
        <Shade flip={flip}>
          <path d="M134 36 L141 60 L135 80 L146 92 L143 104 L147 110 L137 124 L141 138 L131 170 L190 170 L190 36 Z" fill={tone.s1} />
          <path d="M147 44 L150 84 L153 104 L146 126 L147 140 L138 170 L190 170 L190 44 Z" fill={tone.s2} opacity="0.85" />
          {spec.night ? <path d="M122 30 L127 62 L121 88 L128 104 L123 122 L127 140 L120 176 L200 176 L200 30 Z" fill="#0b0e20" opacity={spec.night} /> : null}
          {detail ? (
            <>
              <Hatch x={146} y={110} ax={-1.6} ay={3} dx={-1} dy={0.35} n={6} len={15} w={0.75} colour={dark} opacity={0.9} />
              <Hatch x={139} y={48} ax={0.4} ay={4} dx={-1} dy={0.15} n={5} len={12} w={0.7} colour={tone.s2} opacity={0.8} />
            </>
          ) : null}
        </Shade>
        {detail ? <Hatch x={88} y={114} ax={2.4} ay={3} dx={1} dy={0.5} n={6} len={13} w={0.7} colour={tone.s2} opacity={0.85} /> : null}

        {/* sockets: solid shadow between brow and eye, deepest beside the nose */}
        <path d="M93 86 L118 88 L122 98 L115 98 Q106 88 95 95 Z" fill={tone.s1} />
        <path d="M113 87 L122 89 L122 101 L116 97 Z" fill={tone.s2} opacity="0.85" />
        <path d="M153 86 L132 88 L129 99 L134 98 Q141 88 151 95 Z" fill={tone.s1} />
        <path d="M137 87 L130 89 L129 100 L133 97 Z" fill={tone.s2} opacity="0.85" />
      </g>

      {/* nose: a lit ridge, a shadow plane, one wing, the shadow beneath */}
      <path d={`M128 90 L129.5 100 L${r2(134 + nw * 0.4)} 112 Q${r2(137 + nw)} 117 ${r2(134.5 + nw)} 120.5 L127 122 Q131 116 128 108 Q126 99 126 90 Z`} fill={tone.s1} />
      <path d={`M${r2(117 - nw)} 121 Q126 126 ${r2(135 + nw)} 120.5 L131 127 L121 127 Z`} fill={tone.s2} opacity="0.7" />
      <path d="M124 94 Q124.5 106 127 115" fill="none" stroke={tone.hi} strokeWidth="2.6" strokeLinecap="round" />
      <Taper a={[128.5, 92]} b={[r2(134 + nw * 0.6), 114]} w={1.6} bend={1} colour={tone.s2} />
      <path d={`M${r2(118.5 - nw)} 113.5 Q${r2(114.5 - nw)} 118 ${r2(118 - nw)} 121.6 Q121 122.4 123 120.8 Q125.5 124 129 121.4 Q132 122.8 ${r2(135 + nw)} 120.6 Q${r2(137.6 + nw)} 117.5 ${r2(135 + nw)} 113.6`} fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${r2(118.6 - nw)} 121.4 Q120.5 118.8 123 120.8 Q121 122.8 ${r2(118.6 - nw)} 121.4 Z M129 121.4 Q131.6 118.8 ${r2(134.4 + nw)} 120.6 Q132 122.8 129 121.4 Z`} fill={INK} />

      <Eye id={`${uid}-en`} ox={96.5} oy={95.5} ix={115} iy={97.4} h={5.2} iris={iris} lid={lid} look={0.56} lashes={lashes} tone={tone} detail={detail} />
      {spec.coverFar ? null : <Eye id={`${uid}-ef`} ox={148.5} oy={95.3} ix={133.6} iy={97.4} h={5} iris={iris} lid={lid} look={0.46} lashes={lashes} tone={tone} detail={detail} />}

      {/* brows: heavy wedges, thick at the nose */}
      <path d={`M${119} ${r2(86 + ba - bl)} L${117.5} ${r2(85.6 + ba - bl - bw * 1.25)} C110 ${r2(82.5 + ba * 0.4 - bl - bw * 0.6)} 101 ${r2(82 - bl - bw * 0.5)} 91.5 ${r2(86 - bl)} C101 ${r2(83.6 - bl)} 110 ${r2(84.6 + ba * 0.6 - bl)} ${119} ${r2(86 + ba - bl)} Z`} fill={brow.fill} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <path d={`M${130.5} ${r2(86 + ba - bl)} L${132} ${r2(85.6 + ba - bl - bw * 1.25)} C138 ${r2(82.5 + ba * 0.4 - bl - bw * 0.6)} 145 ${r2(82 - bl - bw * 0.5)} 152.5 ${r2(86 - bl)} C145 ${r2(83.6 - bl)} 138 ${r2(84.6 + ba * 0.6 - bl)} ${130.5} ${r2(86 + ba - bl)} Z`} fill={brow.fill} stroke={INK} strokeWidth="1" strokeLinejoin="round" />

      {/* mouth: two lip planes, a broken parting line, the shadow beneath */}
      <path d={`M110 ${r2(134.6 + frown * 0.6)} Q118 ${r2(130.8 - lips * 1.2)} 123 ${r2(131.6 - lips)} L125.5 ${r2(132.4 - lips)} L128.5 ${r2(131.4 - lips)} Q134 ${r2(131 - lips)} 141 ${r2(134 + frown * 0.6)} Q126 134.6 110 ${r2(134.6 + frown * 0.6)} Z`} fill={darken(lip, 0.18)} />
      <path d={`M113 135 Q126 135 138.5 134.6 Q133 ${r2(138.4 + lips * 2)} 125.5 ${r2(138.8 + lips * 2)} Q118 ${r2(138.6 + lips * 2)} 113 135 Z`} fill={lighten(lip, 0.1)} />
      <path d={`M117 ${r2(139 + lips * 2)} Q125.5 ${r2(141 + lips * 2)} 134 ${r2(138.8 + lips * 2)} L130 ${r2(143.4 + lips * 2)} L121 ${r2(143.4 + lips * 2)} Z`} fill={tone.s2} opacity="0.75" />
      <path d={`M108.5 ${r2(134.6 + frown)} Q116 132.8 121 134 Q124 135.4 126 134.2 Q132 132.8 142 ${r2(133.8 + frown)} Q133 135.2 126.4 135.8 Q123 136.6 120 135.6 Q114 134.8 108.5 ${r2(134.6 + frown)} Z`} fill={INK} />

      {detail && age > 0.15 ? (
        <g opacity={r2(0.4 + age * 0.45)}>
          <Taper a={[115.5 - nw, 119]} b={[106.5, 133]} w={1 + age} bend={-1.6} colour={tone.s2} />
          <Taper a={[137 + nw, 118.5]} b={[144, 131]} w={1 + age} bend={1.6} colour={tone.s2} />
          {age > 0.35 ? (
            <>
              <Taper a={[99, 102]} b={[114, 104]} w={0.8 + age} bend={2} colour={tone.s2} />
              <Taper a={[135, 104]} b={[147, 102]} w={0.8 + age} bend={2} colour={tone.s2} />
              <Taper a={[94, 95]} b={[88, 92]} w={0.8} colour={tone.s2} />
              <Taper a={[94, 97.5]} b={[88, 99]} w={0.8} colour={tone.s2} />
              <Taper a={[102, 71]} b={[142, 70]} w={1} bend={-2} colour={tone.s2} />
            </>
          ) : null}
          {age > 0.7 ? (
            <>
              <Taper a={[106, 63]} b={[138, 62]} w={1} bend={-2} colour={tone.s2} />
              <Taper a={[123, 80]} b={[122.4, 88]} w={0.9} colour={tone.s2} />
              <Taper a={[127, 80]} b={[128, 88]} w={0.9} colour={tone.s2} />
              <Taper a={[106, 138]} b={[107, 147]} w={1} colour={tone.s2} />
            </>
          ) : null}
        </g>
      ) : null}

      {/* contour: thin where lit, heavy under the jaw */}
      <path d={d} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Taper a={[90, 126]} b={[116, r2(cb)]} w={3} bend={2} />
      <Taper a={[114, r2(cb)]} b={[134, r2(cb - 1)]} w={2.6} bend={1} />
      <Taper a={[131, r2(cb - 1)]} b={[152, 118]} w={3} bend={1.4} />
      <g clipPath={`url(#${clip})`}>
        <Shade flip={flip}>
          <path d="M151.4 88 L151.6 97 Q153 105 150.4 112 L147 126" fill="none" stroke={RIM} strokeWidth="1.8" strokeLinecap="round" opacity="0.95" />
        </Shade>
      </g>
      {above}
    </g>
  );
}

/** The neck, with the cast shadow under the jaw and the muscle that runs to the collarbone. Draw before the head. */
export function Neck({ uid, tone, flip, detail, wide = 1, adam = false, open = 0 }: { uid: string; tone: Tone; flip: boolean; detail: boolean; wide?: number; adam?: boolean; open?: number }) {
  const l = 117 - 21 * wide;
  const r = 117 + 21 * wide;
  const d = `M${r2(l + 1)} 126 L${r2(r + 3)} 134 L${r2(r + 6)} 188 L${r2(l - 5)} 188 Z`;
  const clip = `${uid}-neck`;
  return (
    <g>
      <Clip id={clip} d={d} />
      <path d={d} fill={tone.skin} />
      <g clipPath={`url(#${clip})`}>
        <Shade flip={flip}>
          <path d={`M${r2(r - 14)} 120 L${r2(r + 12)} 120 L${r2(r + 12)} 190 L${r2(r - 6)} 190 Q${r2(r - 8)} 150 ${r2(r - 14)} 120 Z`} fill={tone.s1} />
          <path d={`M${r2(r - 4)} 130 L${r2(r + 12)} 130 L${r2(r + 12)} 180 Q${r2(r - 2)} 160 ${r2(r - 4)} 130 Z`} fill={tone.s2} opacity="0.7" />
        </Shade>
        {/* the cast shadow of the jaw: a spot black */}
        <path d={`M${r2(l - 6)} 118 L${r2(r + 8)} 118 L${r2(r + 6)} 140 Q${r2(r - 12)} 156 ${r2(117 + 2)} 152 Q${r2(117 - 12)} 150 ${r2(l + 6)} 146 Q${r2(l)} 136 ${r2(l - 6)} 136 Z`} fill={darken(tone.s2, 0.35)} />
        {detail ? (
          <>
            <Hatch x={r2(l + 10)} y={150} ax={3.2} ay={0.4} dx={0.1} dy={1} n={6} len={9} w={1.3} colour={darken(tone.s2, 0.4)} opacity={0.85} />
            <path d={`M${r2(l + 3)} 134 Q${r2(117 - 2)} 158 ${r2(117 + 3)} ${r2(176 + open * 4)}`} fill="none" stroke={tone.s2} strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
            <path d={`M${r2(l + 6)} 136 Q${r2(117 - 1)} 156 ${r2(117 + 6)} 172`} fill="none" stroke={tone.hi} strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
          </>
        ) : null}
        {adam ? <path d={`M${r2(117 + 10)} 150 Q${r2(117 + 14)} 156 ${r2(117 + 10)} 162`} fill="none" stroke={tone.s2} strokeWidth="1.6" strokeLinecap="round" /> : null}
      </g>
      <Taper a={[r2(r + 3), 134]} b={[r2(r + 6), 186]} w={3.4} bend={1.4} />
      <Taper a={[r2(l + 1), 126]} b={[r2(l - 5), 186]} w={1.6} bend={-1} />
    </g>
  );
}

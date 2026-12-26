import { Body, bodyPath } from "./body";
import { Head, Neck } from "./head";
import { Clip, Folds, GripHand, INK, Limb, Line, Locks, Shape, r2, stepsOf, toneOf, type PersonProps } from "./ink";
import { darken, lighten } from "../colour";
import { ROBES } from "./robes";

/**
 * The Shield (defence): a broad woman of about forty-five. Light brown skin,
 * cropped grey-streaked auburn hair, a healed cut through one eyebrow and a
 * square jaw. A teal quilted coat with a leather shoulder guard; a round teal
 * and brass shield. Faces right.
 */
export function Shield({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#c28a62");
  const teal = stepsOf(ROBES["jon-snow"]);
  const leather = stepsOf("#7c4d2c");
  const brass = stepsOf("#cfa54a");
  const hair = stepsOf("#8e3d1f");
  const grey = stepsOf("#bdb6ae");
  const body = bodyPath({ shL: 30, shR: 208, shY: 178, neckL: 92, neckR: 142, neckY: 152, wl: 36, wr: 214 });
  const sc = { x: 70, y: 238, r: 44 };
  const rot = (a: number, r: number) => [r2(sc.x + Math.cos(a) * r), r2(sc.y + Math.sin(a) * r)];
  return (
    <g>
      <Neck uid={uid} tone={tone} flip={flip} detail={detail} wide={1.08} />
      <Body uid={uid} d={body} steps={teal} flip={flip} detail={detail}>
        <g fill="none" stroke={darken(teal.base, 0.55)} strokeWidth="1.8">
          {[-120, -80, -40, 0, 40, 80, 120, 160, 200].map((k) => (
            <path key={k} d={`M${k} 170 L${k + 150} 310 M${k + 240} 170 L${k + 90} 310`} />
          ))}
        </g>
        <g fill="none" stroke={teal.hi} strokeWidth="1" opacity="0.5">
          {[-118, -78, -38, 2, 42, 82, 122, 162, 202].map((k) => (
            <path key={k} d={`M${k} 170 L${k + 150} 310`} />
          ))}
        </g>
        <Folds marks={[[100, 250, 130, 272, 2.2], [140, 246, 170, 270, 2], [150, 214, 176, 242, 1.8]]} colour={teal.s2} opacity={0.75} />
      </Body>

      {/* the quilted standing collar */}
      <Shape d="M84 170 L92 142 Q116 166 146 144 L156 172 Q118 186 84 170 Z" fill={teal.s1} ink={3} />
      <Shape d="M84 170 L92 142 Q102 158 112 172 Q96 176 84 170 Z" fill={teal.base} />
      <Line d="M104 152 L100 176 M120 160 V182 M136 154 L140 178" w={1.6} colour={teal.s2} />

      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={2}
        spec={{ tone, jaw: 0.75, chin: -1, age: 0.5, brow: { fill: darken(hair.base, 0.35), w: 3, lift: 0.6, angle: 0.8 }, iris: "#6b4522", lid: 0.4, nose: 1.05, cheek: 0.7, frown: 0.5, lips: 1.9, lashes: true, size: 1 }}
        above={
          <g>
            {/* cropped hair, swept back from a side parting */}
            <Shape d="M84 92 L78 84 C72 58 84 30 118 26 C148 26 162 46 157 86 L152 80 Q151 66 142 60 Q118 58 104 66 Q92 74 89 88 Z" fill={hair.s2} ink={3} />
            <Locks
              steps={hair}
              detail={detail}
              locks={[
                [138, 62, 160, 60, 156, 92, 13],
                [98, 72, 82, 78, 82, 104, 13],
                [106, 68, 80, 66, 74, 90, 14],
                [114, 65, 84, 48, 70, 72, 15],
                [122, 63, 94, 34, 76, 52, 16],
                [130, 62, 112, 24, 88, 34, 16],
                [138, 62, 134, 24, 108, 20, 15],
                [140, 62, 156, 32, 134, 20, 14],
                [142, 64, 166, 46, 156, 34, 11],
              ]}
            />
            <Locks steps={grey} detail={detail} locks={[[118, 64, 92, 42, 74, 62, 6], [134, 62, 124, 26, 98, 26, 6]]} />
            {/* the healed cut through the near brow */}
            <path d="M103 74 L108 90 L106.4 90.4 Z M107 100 L110 109 L108 108 Z" fill={lighten(tone.skin, 0.55)} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
          </g>
        }
      />

      {/* leather shoulder guard on the near shoulder */}
      <Shape d="M32 218 Q30 182 66 172 L98 180 Q76 202 72 230 Q52 230 32 218 Z" fill={leather.base} ink={3.6} />
      <Shape d="M32 218 Q30 182 66 172 L78 176 Q48 190 42 222 Z" fill={leather.hi} opacity="0.8" />
      <Shape d="M98 180 Q76 202 72 230 L62 229 Q66 200 84 178 Z" fill={leather.s1} />
      <Line d="M44 214 Q46 192 68 180 M56 220 Q58 202 82 188" w={1.4} colour={leather.s2} />
      <g fill={brass.base} stroke={INK} strokeWidth="1.3">
        <circle cx="46" cy="204" r="2.8" />
        <circle cx="62" cy="190" r="2.8" />
        <circle cx="78" cy="198" r="2.8" />
      </g>

      {/* the far arm and its hand on the shield's right rim */}
      <Limb pts={[[192, 198, 30], [204, 246, 26], [130, 242, 18]]} steps={{ base: teal.s1, s1: teal.s2, s2: teal.s2, hi: teal.base }} flip={flip} detail={detail} />
      <Limb pts={[[56, 200, 36], [40, 250, 30]]} steps={teal} flip={flip} detail={detail} folds={false} />

      {/* the round shield */}
      <g>
        <circle cx={sc.x} cy={sc.y} r={sc.r} fill={brass.base} stroke={INK} strokeWidth="4" />
        <Clip id={`${uid}-shd`} d={`M${sc.x - 36} ${sc.y} a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0 Z`} />
        <circle cx={sc.x} cy={sc.y} r="36" fill="#3d8993" stroke={INK} strokeWidth="2.4" />
        <g clipPath={`url(#${uid}-shd)`}>
          <path d={`M${sc.x + 4} ${sc.y - 40} Q${sc.x + 22} ${sc.y} ${sc.x + 2} ${sc.y + 40} L${sc.x + 50} ${sc.y + 40} L${sc.x + 50} ${sc.y - 40} Z`} fill="#1f4f58" />
          <path d={`M${sc.x - 30} ${sc.y - 22} Q${sc.x - 20} ${sc.y - 34} ${sc.x - 4} ${sc.y - 36} Q${sc.x - 22} ${sc.y - 20} ${sc.x - 28} ${sc.y} Z`} fill="#8ac6c9" />
          <path d={`M${sc.x - 40} ${sc.y} H${sc.x + 40} M${sc.x} ${sc.y - 40} V${sc.y + 40}`} stroke={brass.base} strokeWidth="5.4" />
          <path d={`M${sc.x - 40} ${sc.y} H${sc.x + 40} M${sc.x} ${sc.y - 40} V${sc.y + 40}`} stroke={INK} strokeWidth="1.4" />
          <path d={`M${sc.x - 36} ${sc.y + 14} L${sc.x - 10} ${sc.y + 38} M${sc.x - 28} ${sc.y + 8} L${sc.x - 6} ${sc.y + 30}`} stroke={INK} strokeWidth="1.6" opacity="0.4" />
          {detail ? <path d={`M${sc.x - 34} ${sc.y - 12} L${sc.x - 26} ${sc.y - 30} M${sc.x - 30} ${sc.y - 8} L${sc.x - 20} ${sc.y - 28}`} stroke={INK} strokeWidth="1.4" opacity="0.4" /> : null}
        </g>
        <path d={`M${sc.x + 38} ${sc.y - 6} A38 38 0 0 1 ${sc.x + 8} ${sc.y + 38}`} stroke={brass.s1} strokeWidth="5" fill="none" />
        <circle cx={sc.x} cy={sc.y} r="10.5" fill={brass.hi} stroke={INK} strokeWidth="2.6" />
        <path d={`M${sc.x - 6} ${sc.y - 3} Q${sc.x - 3} ${sc.y - 7} ${sc.x + 2} ${sc.y - 6}`} stroke="#fff6d8" strokeWidth="2" fill="none" strokeLinecap="round" />
        {detail
          ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const [cx, cy] = rot((i / 8) * Math.PI * 2, 40);
              return <circle key={i} cx={cx} cy={cy} r="1.4" fill={INK} />;
            })
          : null}
        {/* dents and scrapes on the face of the shield */}
        {detail ? <Line d={`M${sc.x - 20} ${sc.y + 22} l9 -5 M${sc.x + 12} ${sc.y - 24} l7 6`} w={1.4} colour="#d8e6e8" opacity={0.7} /> : null}
      </g>
      <GripHand x={118} y={232} tone={tone} detail={detail} rot={0} s={1} flip={flip} />
    </g>
  );
}

import { Body, bodyPath } from "./body";
import { Head, Neck } from "./head";
import { Clip, Folds, GripHand, Hair, INK, Limb, Line, Locks, OpenHand, Shade, Shape, r2, stepsOf, toneOf, type PersonProps } from "./ink";
import { ROBES } from "./robes";

/**
 * The Sun (prosecution): a woman of about forty. Dark brown skin, black hair
 * in a high wrapped bun with an amber headband, strong cheekbones and gold hoop
 * earrings. A saffron and rust gown with a wide patterned collar, and a staff
 * topped with a sun disc. Drawn facing right and mirrored: she faces left.
 */
export function Sun({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#74482c");
  const saffron = stepsOf(ROBES["daenerys-targaryen"]);
  const rust = stepsOf("#9a3d1c");
  const gold = stepsOf("#e8b84a");
  const amber = stepsOf("#e39a2a");
  const hair = stepsOf("#241a18");
  const body = bodyPath({ shL: 42, shR: 200, shY: 180, neckL: 100, neckR: 136, neckY: 152, wl: 48, wr: 206 });
  const sx = 36;
  return (
    <g>
      {/* the bun behind and above the head */}
      <Hair
        id={`${uid}-bun`}
        d="M84 52 C70 38 74 14 100 10 C126 8 134 28 122 46 C112 56 94 58 84 52 Z"
        steps={hair}
        flip={flip}
        detail={detail}
        hiD="M80 36 Q86 20 104 16 Q90 24 88 40 Z"
        locks={[[118, 24, 82, 40, -5], [120, 34, 84, 48, -5], [112, 18, 80, 30, -4]]}
        gap={3}
      />
      <Line d="M82 38 Q104 30 124 38 M82 46 Q104 40 120 48" w={1.8} colour="#6a564c" />

      <Neck uid={uid} tone={tone} flip={flip} detail={detail} wide={0.96} open={1} />
      <Body uid={uid} d={body} steps={saffron} flip={flip} detail={detail}>
        <Folds marks={[[60, 240, 80, 262, 2.2], [150, 238, 130, 262, 2]]} colour={saffron.s2} opacity={0.7} />
        <path d="M0 262 H240" stroke={INK} strokeWidth="2" />
      </Body>

      {/* the wide patterned collar over the shoulders */}
      <Shape d="M48 196 Q82 170 118 204 Q152 172 196 196 L208 238 Q122 278 40 238 Z" fill={rust.base} ink={3.6} />
      <Shade flip={flip}>
        <Shape d="M156 180 Q178 186 196 196 L208 238 Q170 258 126 262 Q152 222 156 180 Z" fill={rust.s1} />
        <Shape d="M186 196 L208 238 Q190 250 172 254 Q186 226 186 196 Z" fill={rust.s2} opacity="0.9" />
      </Shade>
      <Shape d="M48 196 Q62 182 82 174 Q64 200 54 238 L40 238 Z" fill={rust.hi} opacity="0.8" />
      <Line d="M44 232 Q122 270 204 232" w={7} colour={amber.base} />
      <Line d="M44 232 Q122 270 204 232" w={1.4} />
      {[0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92].map((t) => {
        const x = 44 + 160 * t;
        const y = 232 + 70 * t * (1 - t);
        return <path key={t} d={`M${r2(x)} ${r2(y - 8)} L${r2(x + 5)} ${r2(y - 1.6)} L${r2(x)} ${r2(y + 5)} L${r2(x - 5)} ${r2(y - 1.6)} Z`} fill={gold.base} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />;
      })}
      <Line d="M66 212 Q122 242 180 212" w={1.8} colour={gold.base} />

      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={2}
        spec={{ tone, jaw: 0.35, chin: -1, age: 0.12, brow: { fill: hair.base, w: 3.4, lift: 1.5, angle: 0.5 }, iris: "#4a2814", lid: 0.35, nose: 1.08, cheek: 1, frown: 0, lips: 2, lipColour: "#8e3f3c", lashes: true, size: 0.97 }}
        above={
          <g>
            {/* hair drawn up under the band */}
            <Shape d="M83 84 C76 56 90 28 120 27 C150 28 162 54 155 84 Q150 70 146 66 Q120 56 92 68 Q86 74 83 84 Z" fill={hair.base} ink={3} />
            <Locks
              steps={hair}
              detail={detail}
              locks={[
                [90, 66, 86, 44, 108, 22, 12],
                [102, 62, 100, 40, 114, 20, 13],
                [116, 60, 114, 38, 119, 20, 13],
                [130, 60, 132, 40, 123, 20, 13],
                [144, 64, 150, 44, 130, 22, 12],
              ]}
            />
            {/* the amber band, folded cloth */}
            <Shape d="M82 80 Q88 58 119 54 Q148 56 156 80 L153 68 Q148 46 119 43 Q90 46 83 66 Z" fill={amber.base} ink={2.8} />
            <Shape d="M82 80 Q88 58 119 54 Q148 56 156 80 L155 74 Q146 53 119 50.6 Q90 54 82 74 Z" fill={amber.s1} />
            <Line d="M86 64 Q98 50 119 47 Q140 49 152 66" w={1.4} colour={amber.hi} />
            <Shape d="M113 45 L125 45 L123 56 L115 56 Z" fill={gold.base} ink={2} />
            {/* a gold hoop at each ear */}
            {[80, 156].map((x) => (
              <g key={x} fill="none">
                <ellipse cx={x} cy="127" rx={x < 100 ? 8 : 5.5} ry="10" stroke={INK} strokeWidth="5.4" />
                <ellipse cx={x} cy="127" rx={x < 100 ? 8 : 5.5} ry="10" stroke={gold.base} strokeWidth="2.6" />
              </g>
            ))}
          </g>
        }
      />

      {/* the staff with a sun disc, held in the near hand */}
      <path d={`M${sx} 36 V304`} stroke={INK} strokeWidth="10.4" strokeLinecap="round" />
      <path d={`M${sx} 36 V304`} stroke="#6a4424" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${sx + 1.8} 40 V300`} stroke="#33200f" strokeWidth="1.8" />
      <path d={`M${sx - 1.8} 44 V300`} stroke="#b48650" strokeWidth="1.4" />
      <g>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const p = (r: number, off: number) => `${r2(sx + Math.cos(a + off) * r)} ${r2(32 + Math.sin(a + off) * r)}`;
          return <path key={i} d={`M${p(19, -0.2)} L${p(36, 0)} L${p(19, 0.2)} Z`} fill={gold.base} stroke={INK} strokeWidth="2" strokeLinejoin="round" />;
        })}
        <circle cx={sx} cy="32" r="19" fill={gold.base} stroke={INK} strokeWidth="3.6" />
        <Clip id={`${uid}-sun`} d={`M${sx - 19} 32 a19 19 0 1 0 38 0 a19 19 0 1 0 -38 0 Z`} />
        <g clipPath={`url(#${uid}-sun)`}>
          <Shade flip={flip}>
            <path d={`M${sx + 4} 10 Q${sx + 14} 32 ${sx + 4} 56 L${sx + 40} 56 L${sx + 40} 10 Z`} fill={gold.s1} />
          </Shade>
        </g>
        <path d={`M${sx - 14} 22 Q${sx - 8} 14 ${sx} 13 Q${sx - 10} 20 ${sx - 12} 30 Z`} fill="#fff6d8" />
        <circle cx={sx} cy="32" r="8" fill="none" stroke={INK} strokeWidth="1.8" />
        <circle cx={sx} cy="32" r="3" fill={INK} />
      </g>
      <Limb pts={[[64, 198, 34], [70, 250, 28], [44, 240, 20]]} steps={saffron} flip={flip} detail={detail} />
      <GripHand x={sx + 1} y={236} tone={tone} detail={detail} rot={0} s={1.02} flip={flip} />
      {/* the other hand open at her chest */}
      <Limb pts={[[186, 200, 28], [204, 246, 24], [166, 246, 17]]} steps={{ base: saffron.s1, s1: saffron.s2, s2: saffron.s2, hi: saffron.base }} flip={flip} detail={false} />
      <OpenHand x={160} y={242} tone={{ ...tone, skin: tone.s1, s1: tone.s2 }} rot={-24} s={0.9} flip={flip} />
    </g>
  );
}

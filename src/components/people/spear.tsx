import { Body, bodyPath } from "./body";
import { Head, Neck, headPath } from "./head";
import { Clip, Folds, GripHand, INK, Limb, Line, Locks, Shade, Shape, Taper, stepsOf, toneOf, type PersonProps } from "./ink";
import { darken } from "../colour";

/**
 * The Spear (prosecution): a freckled man of about twenty-five. Red-brown
 * hair tied back, short stubble, a long nose. A grey-green quilted gambeson
 * with a sand scarf and a leather bracer, and a spear. Faces left on the
 * screen (drawn facing right and mirrored by `Figure`).
 */
export function Spear({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#e0ae8c");
  const cloth = stepsOf("#66765f");
  const sand = stepsOf("#cdb98a");
  const leather = stepsOf("#7a4a28");
  const hair = stepsOf("#93401f");
  const body = bodyPath({ shL: 26, shR: 208, shY: 178, neckL: 96, neckR: 138, neckY: 150, wl: 34, wr: 214 });
  const sx = 32;
  return (
    <g>
      {/* the tied-back hair falls down behind the near shoulder */}
      <path d="M84 84 C66 96 58 128 62 168 C66 186 78 190 82 178 C76 150 86 120 98 100 Z" fill={hair.s1} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <Taper a={[84, 98]} b={[66, 170]} w={1.6} bend={-3} colour={INK} opacity={0.9} />
      <Taper a={[90, 102]} b={[74, 168]} w={1.2} bend={-2} colour={hair.hi} opacity={0.8} />
      <Shape d="M78 92 L92 90 L94 102 L80 106 Z" fill="#2a1710" ink={2} />

      <Neck uid={uid} tone={tone} flip={flip} detail={detail} adam />
      <Body uid={uid} d={body} steps={cloth} flip={flip} detail={detail}
        shaded={
          detail ? <Folds marks={[[160, 218, 150, 252, 2.4], [170, 226, 162, 262, 2.2], [182, 216, 176, 246, 2]]} colour={cloth.s2} /> : null
        }
      >
        {/* quilted channels with a lit ridge and stitched rows */}
        <g fill="none" strokeLinecap="round">
          {[44, 66, 88, 110, 132, 154, 176, 198].map((x) => (
            <g key={x}>
              <path d={`M${x} 184 Q${x - 4} 240 ${x - 9} 300`} stroke={cloth.s2} strokeWidth="2.2" />
              <path d={`M${x + 3} 186 Q${x - 1} 240 ${x - 6} 300`} stroke={cloth.hi} strokeWidth="1.2" opacity="0.55" />
            </g>
          ))}
          {detail
            ? [200, 224, 248].map((y) => (
                <path key={y} d={`M30 ${y} Q120 ${y + 10} 214 ${y}`} stroke={darken(cloth.base, 0.5)} strokeWidth="1.1" strokeDasharray="3 3.4" opacity="0.8" />
              ))
            : null}
        </g>
        <Folds marks={[[60, 238, 90, 256, 2.2], [66, 226, 100, 250, 1.8], [120, 244, 100, 262, 2]]} colour={cloth.s2} opacity={0.8} />
        {/* the near arm throws a shadow across the chest */}
        <path d="M70 198 Q96 214 96 244 L90 270 L72 262 Z" fill={cloth.s2} opacity="0.55" />
        {/* the belt, buckle and a hard glint */}
        <path d="M0 258 Q120 268 240 258 V280 Q120 290 0 280 Z" fill={leather.base} stroke={INK} strokeWidth="2.6" />
        <path d="M0 258 Q120 268 240 258 L240 262 Q120 272 0 262 Z" fill={leather.hi} opacity="0.7" />
        <path d="M120 256 L120 282" stroke="none" />
        <rect x="104" y="260" width="26" height="19" rx="2" fill="#c9a24a" stroke={INK} strokeWidth="2.4" />
        <rect x="109" y="264" width="16" height="11" rx="1" fill={darken("#c9a24a", 0.45)} />
        <path d="M107 262 L118 262" stroke="#fff6d8" strokeWidth="1.6" strokeLinecap="round" />
      </Body>

      {/* the sand scarf: a wrap at the neck and one end hanging on the chest */}
      <Shape d="M88 164 Q116 186 148 166 L152 182 Q118 206 84 182 Z" fill={sand.base} ink={3} />
      <Shade flip={flip}>
        <Shape d="M126 178 Q144 172 152 168 L152 182 Q138 196 118 200 Z" fill={sand.s1} />
      </Shade>
      <Shape d="M100 186 L84 256 L112 262 L124 196 Z" fill={sand.base} ink={3} />
      <Shape d="M114 192 L112 262 L98 259 L106 226 Z" fill={sand.s1} />
      <Shape d="M118 196 L112 262 L120 262 L126 196 Z" fill={sand.s2} opacity="0.7" />
      <Folds marks={[[96, 196, 90, 236, 1.8], [104, 204, 96, 246, 1.4]]} colour={sand.s2} />
      <Line d="M86 250 L110 257" w={1.6} />

      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={2}
        spec={{ tone, jaw: 0.6, chin: 1, age: 0.1, brow: { fill: hair.s1, w: 3.6, angle: 0.9 }, iris: "#4f7a58", lid: 0.35, nose: 0.98, cheek: 0.75, frown: 0.35, lips: 0.9, size: 0.98 }}
        above={
          <g>
            {/* stubble along the jaw, and freckles */}
            <Clip id={`${uid}-stub`} d={headPath(0.6, 1)} />
            <g clipPath={`url(#${uid}-stub)`}>
              <path d="M84 116 L98 126 L108 131 Q125 125 142 131 L156 112 L156 166 L84 166 Z M113 134 Q126 146 138 134 Q126 130 113 134 Z" fillRule="evenodd" fill="#4a2c26" opacity="0.24" />
            </g>
            {detail ? (
              <g fill="#a85c3c" opacity="0.75">
                {[[97, 107], [102, 110], [107, 107], [111, 111], [104, 114], [115, 108], [137, 109], [142, 106], [146, 110], [140, 113], [123, 104], [128, 107]].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="1" />
                ))}
              </g>
            ) : null}
            {/* hair pulled back to the tie, with two loose forelocks */}
            <Shape d="M85 96 L79 88 C74 58 88 32 119 31 C147 31 160 50 155 86 L151 76 Q146 62 128 60 Q104 60 94 72 Q88 80 85 96 Z" fill={hair.s2} ink={3} />
            <Locks
              steps={hair}
              detail={detail}
              locks={[
                [148, 72, 160, 48, 132, 30, 13],
                [140, 64, 146, 36, 112, 28, 13],
                [132, 61, 126, 34, 94, 38, 13],
                [122, 61, 106, 40, 82, 56, 13],
                [112, 62, 92, 52, 77, 74, 12],
                [102, 66, 86, 66, 77, 92, 12],
                [96, 72, 86, 80, 84, 104, 9],
                [134, 60, 156, 62, 150, 98, 7],
                [128, 60, 140, 66, 139, 84, 5],
              ]}
            />
          </g>
        }
      />

      {/* the spear: shaft in front of the shoulder, steel head with hard reflections */}
      <path d={`M${sx} -6 V304`} stroke={INK} strokeWidth="10.4" strokeLinecap="round" />
      <path d={`M${sx} -6 V304`} stroke="#6b4a2c" strokeWidth="6" strokeLinecap="round" />
      <path d={`M${sx + 1.8} -4 V302`} stroke="#3a2412" strokeWidth="1.8" />
      <path d={`M${sx - 1.8} 4 V300`} stroke="#b08450" strokeWidth="1.4" />
      <Shape d={`M${sx} -52 L${sx + 12} -8 Q${sx} 6 ${sx - 12} -8 Z`} fill="#c9ced6" ink={3.4} />
      <Shape d={`M${sx} -52 L${sx + 12} -8 Q${sx + 6} 3 ${sx} 5 Z`} fill="#6a7482" />
      <Shape d={`M${sx} -52 L${sx - 12} -8 Q${sx - 6} -2 ${sx - 4} -30 Z`} fill="#f2f5f8" opacity="0.9" />
      <Line d={`M${sx} -44 V0`} w={1.2} colour="#3d444e" />
      <Shape d={`M${sx - 7} 6 H${sx + 7} L${sx + 6} 18 H${sx - 6} Z`} fill="#8a6a3a" ink={2.6} />
      <Line d={`M${sx - 6} 10 H${sx + 6} M${sx - 6} 14 H${sx + 6}`} w={1} colour={INK} />

      {/* near arm: upper arm down to a sharp elbow, forearm up to the gripping hand */}
      <Limb pts={[[54, 192, 36], [58, 246, 30], [38, 216, 22]]} steps={cloth} flip={flip} detail={detail} />
      <Shape d="M58 226 L46 212 L28 222 L37 237 Z" fill={leather.base} ink={2.8} />
      <Shape d="M58 226 L51 218 L36 234 L37 237 Z" fill={leather.s1} />
      <Line d="M52 218 L33 230 M49 222 L36 233" w={1} colour={INK} opacity={0.8} />
      <rect x="40" y="218" width="5" height="7" rx="1" transform="rotate(-32 42 221)" fill="#c9a24a" stroke={INK} strokeWidth="1.2" />
      <GripHand x={sx + 1} y={203} tone={tone} detail={detail} rot={4} s={1.04} flip={flip} />

      {/* far hand at the belt */}
      <Limb pts={[[200, 196, 28], [212, 248, 24], [176, 262, 17]]} steps={{ base: cloth.s1, s1: cloth.s2, s2: cloth.s2, hi: cloth.base }} flip={flip} detail={false} />
      <GripHand x={170} y={262} tone={{ ...tone, skin: tone.s1, s1: tone.s2 }} detail={false} rot={90} s={0.86} flip={flip} />
    </g>
  );
}

import { Body, bodyPath } from "./body";
import { Head, Neck } from "./head";
import { Folds, GripHand, INK, Limb, Line, Locks, Shape, stepsOf, toneOf, type PersonProps } from "./ink";
import { ROBES } from "./robes";

/**
 * The Book (defence): a tall thin man of about sixty-five. Long narrow face,
 * olive skin, round spectacles, bald on top with grey side hair and a pointed
 * grey beard. An indigo scholar's gown, ink-stained fingers, an open book.
 * Faces right.
 */
export function Book({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#b48e5a");
  const indigo = stepsOf(ROBES["tyrion-lannister"]);
  const grey = stepsOf("#b4b4ba");
  const paper = stepsOf("#e6dcc0");
  const cover = stepsOf("#5a3a22");
  const body = bodyPath({ shL: 38, shR: 204, shY: 180, neckL: 100, neckR: 138, neckY: 152, wl: 46, wr: 206 });
  return (
    <g>
      <Neck uid={uid} tone={tone} flip={flip} detail={detail} wide={0.92} adam open={1} />
      <Body uid={uid} d={body} steps={indigo} flip={flip} detail={detail}
        shaded={detail ? <Folds marks={[[150, 220, 156, 270, 2.4], [160, 230, 164, 280, 2]]} colour={indigo.s2} /> : null}
      >
        <path d="M100 160 L120 206 L142 164 L156 176 L126 300 L96 180 Z" fill={indigo.s1} />
        <path d="M120 206 V300" stroke={INK} strokeWidth="1.8" />
        <Folds marks={[[62, 232, 64, 290, 2.4], [74, 240, 80, 296, 2], [110, 236, 104, 296, 2.2]]} colour={indigo.s2} opacity={0.8} />
      </Body>

      {/* shirt collar with the clavicles just showing */}
      <Shape d="M96 162 L122 196 L146 166 L138 158 L122 176 L106 154 Z" fill="#ece3cc" ink={2.6} />
      <Shape d="M122 176 L122 196 L146 166 L138 158 Z" fill="#b9b09a" />

      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={3}
        below={<Locks steps={grey} detail={detail} locks={[[86, 70, 70, 78, 70, 100, 13], [84, 84, 68, 96, 74, 118, 13], [84, 98, 72, 112, 82, 130, 12]]} />}
        spec={{ tone, jaw: 0, chin: 3, age: 0.95, brow: { fill: grey.base, w: 4.6, lift: 2, angle: 0.3 }, iris: "#5a4a2a", lid: 0.5, nose: 1.08, cheek: 0.95, frown: 0.4, lips: 0.5, size: 0.97 }}
        above={
          <g>
            <Locks steps={grey} detail={detail} locks={[[88, 72, 76, 74, 76, 94, 11], [86, 82, 78, 94, 84, 108, 9], [153, 74, 160, 84, 155, 102, 7]]} />
            {/* the beard: long locks drawn to a point, and a moustache over it */}
            <Shape d="M86 112 L93 132 Q98 152 112 168 L127 198 L140 168 Q150 152 152 118 L143 132 Q126 124 108 132 Q96 128 86 112 Z M113 135 Q126 144 138 134.6 Q126 130 113 135 Z" fill={grey.s2} ink={2.6} />
            <Locks
              steps={grey}
              detail={detail}
              locks={[
                [89, 118, 92, 142, 106, 160, 10],
                [149, 120, 151, 146, 140, 164, 9],
                [97, 130, 100, 156, 118, 180, 12],
                [144, 132, 146, 156, 132, 182, 11],
                [106, 140, 110, 166, 126, 198, 13],
                [138, 142, 140, 168, 126, 198, 12],
                [116, 145, 118, 166, 127, 196, 11],
                [128, 146, 130, 168, 127, 200, 11],
                [122, 125, 108, 124, 98, 140, 8],
                [129, 125, 143, 124, 151, 138, 8],
              ]}
            />
            {/* round wire spectacles */}
            {[[105.5, 96, 14.5, 12.5], [141, 96, 11.8, 12]].map(([cx, cy, rx, ry]) => (
              <g key={cx}>
                <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#cfe4f2" fillOpacity="0.14" stroke={INK} strokeWidth="3" />
                <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#c9a65a" strokeWidth="1.1" />
                <path d={`M${cx - rx * 0.7} ${cy + ry * 0.1} L${cx - rx * 0.1} ${cy - ry * 0.75} L${cx + rx * 0.2} ${cy - ry * 0.75} L${cx - rx * 0.5} ${cy + ry * 0.45} Z`} fill="#fff" opacity="0.3" />
              </g>
            ))}
            <Line d="M120 94 Q125 90 129.4 94" w={2.4} />
            <Line d="M91 94 L83 92" w={2.2} />
          </g>
        }
      />

      {/* the open book held in front, and the arms that hold it */}
      <Limb pts={[[54, 196, 30], [44, 248, 26], [68, 256, 20]]} steps={indigo} flip={flip} detail={detail} />
      <Limb pts={[[194, 198, 28], [206, 246, 24], [182, 252, 18]]} steps={{ base: indigo.s1, s1: indigo.s2, s2: indigo.s2, hi: indigo.base }} flip={flip} detail={false} />
      <Shape d="M54 216 Q88 202 122 218 Q156 202 190 216 L190 276 Q156 262 122 278 Q88 262 54 276 Z" fill={cover.base} ink={3.8} />
      <Shape d="M62 216 Q92 206 122 220 L122 270 Q92 260 62 268 Z" fill={paper.base} ink={2.2} />
      <Shape d="M122 220 Q152 206 182 216 L182 268 Q152 260 122 270 Z" fill={paper.s1} ink={2.2} />
      <Shape d="M118 220 L126 220 L126 272 L118 270 Z" fill={paper.s2} opacity="0.7" />
      <g stroke="#6b5a40" strokeWidth="1.4" fill="none" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <path d={`M70 ${226 + i * 8} Q94 ${220 + i * 8} 114 ${230 + i * 8}`} />
            <path d={`M130 ${230 + i * 8} Q150 ${220 + i * 8} 174 ${226 + i * 8}`} />
          </g>
        ))}
      </g>
      <Shape d="M54 276 Q88 262 122 278 L122 282 Q88 266 54 280 Z" fill={cover.s2} />
      <GripHand x={58} y={252} tone={tone} detail={detail} rot={0} s={0.98} tips="#243a8a" flip={flip} />
      <GripHand x={186} y={252} tone={{ ...tone, skin: tone.s1, s1: tone.s2 }} detail={false} rot={0} s={0.9} tips="#243a8a" flip={flip} />
    </g>
  );
}

import { Head, Neck } from "./head";
import { Hair, Line, Locks, Shape, stepsOf, toneOf, type PersonProps } from "./ink";
import { JUDGE_TILT, JudgeBody } from "./judge-body";
import { ROBES } from "./robes";

/**
 * The three judges. They share one robe cut, pose, scale, finish and head
 * angle (JudgeBody, JUDGE_TILT: chins down, looking from the bench). The near
 * half of each face is in a hard blue-black shadow; the lit half shows. No
 * hoods. All three face the same way.
 */

const NIGHT = 0.72;

/** Judge A: a woman of about seventy. Fair lined skin, iron-grey hair in a severe low knot, a high forehead. */
export function JudgeA({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#d6b89e");
  const hair = stepsOf("#8a8e98");
  return (
    <g>
      {/* the low knot at the back of the head */}
      <Hair id={`${uid}-knot`} d="M72 118 C60 108 66 90 82 92 C98 94 100 110 92 122 C86 130 76 128 72 118 Z" steps={hair} flip={flip} detail={detail} locks={[[96, 100, 72, 114, -3], [92, 94, 68, 106, -3]]} gap={2.6} />
      <Line d="M68 106 L84 128" w={2.2} />
      <Neck uid={uid} tone={tone} flip={flip} detail={detail} wide={0.84} />
      <JudgeBody uid={uid} robe={ROBES["judge-a"]} brooch="plumb" tone={tone} detail={detail} flip={flip} women />
      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={JUDGE_TILT}
        spec={{ tone, jaw: 0.25, chin: 0, age: 1, brow: { fill: hair.s1, w: 2.6, lift: 1, angle: 1 }, iris: "#6f8eab", lid: 0.45, nose: 0.94, cheek: 1, frown: 0.9, lips: 0.6, lipColour: "#a8705e", night: NIGHT, size: 0.97 }}
        above={
          <g>
            <Shape d="M84 90 L79 80 C76 52 90 30 119 29 C148 30 160 50 155 86 Q152 66 124 52 Q92 64 84 90 Z" fill={hair.s1} ink={3} />
            <Locks
              steps={hair}
              detail={detail}
              locks={[
                [124, 52, 104, 34, 90, 40, 12],
                [122, 50, 96, 46, 80, 62, 13],
                [120, 54, 92, 60, 78, 82, 13],
                [116, 58, 92, 72, 82, 98, 10],
                [126, 50, 144, 34, 152, 52, 12],
                [128, 53, 152, 54, 157, 74, 12],
                [132, 58, 152, 66, 156, 90, 8],
              ]}
            />
          </g>
        }
      />
    </g>
  );
}

/** Judge B: a heavy man of about fifty-five. Deep brown skin, a full black beard with two grey streaks, calm heavy-lidded eyes. */
export function JudgeB({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#74492f");
  const hair = stepsOf("#17121b");
  const grey = stepsOf("#a9a9b0");
  return (
    <g>
      <Neck uid={uid} tone={tone} flip={flip} detail={detail} wide={1.18} />
      <JudgeBody uid={uid} robe={ROBES["judge-b"]} brooch="balance" tone={tone} detail={detail} flip={flip} />
      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={JUDGE_TILT}
        spec={{ tone, jaw: 1, chin: 1, age: 0.55, brow: { fill: hair.base, w: 5, angle: 0.8 }, iris: "#4a2c16", lid: 0.8, nose: 1.22, cheek: 0.4, frown: 0.3, lips: 1.4, lipColour: "#7a4438", night: NIGHT, size: 1.03 }}
        above={
          <g>
            {/* close-cropped hair with a hard hairline */}
            <Shape d="M86 100 L81 90 C76 56 90 33 119 32 C148 33 161 56 155 98 L152 82 Q150 70 144 64 L134 61 Q118 58 104 62 L96 68 Q90 76 90 86 Z" fill={hair.base} ink={3} />
            <Shape d="M90 60 Q98 42 116 38 Q104 48 100 60 Z" fill={hair.hi} opacity="0.8" />
            {/* the full beard in heavy locks, with two grey streaks */}
            <Shape d="M84 102 L88 134 Q94 158 114 172 Q126 178 138 170 Q152 158 154 104 L148 126 Q140 128 137 124 Q126 126 114 124 Q108 130 98 128 Z M112 135 Q126 145 140 134.6 Q126 129 112 135 Z" fill={hair.base} ink={2.8} />
            <Locks
              steps={hair}
              detail={detail}
              locks={[
                [89, 118, 86, 142, 98, 158, 11],
                [150, 118, 154, 142, 144, 158, 10],
                [98, 134, 96, 156, 110, 172, 12],
                [144, 134, 146, 156, 136, 172, 11],
                [118, 148, 118, 164, 124, 180, 12],
                [122, 126, 108, 126, 100, 140, 8],
                [130, 126, 142, 126, 149, 138, 8],
              ]}
            />
            <Locks steps={grey} detail={detail} locks={[[109, 142, 106, 160, 116, 178, 7], [137, 142, 140, 160, 131, 178, 7]]} />
          </g>
        }
      />
    </g>
  );
}

/** Judge C: a lean person of about thirty-five. Tan skin, straight dark chin-length hair, one eye under a plain cloth patch. */
export function JudgeC({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#c69a74");
  const hair = stepsOf("#2c222a");
  const cloth = stepsOf("#3e3e4a");
  return (
    <g>
      <Neck uid={uid} tone={tone} flip={flip} detail={detail} wide={0.9} />
      <JudgeBody uid={uid} robe={ROBES["judge-c"]} brooch="ring" tone={tone} detail={detail} flip={flip} />
      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={JUDGE_TILT}
        below={<Shape d="M82 60 C66 90 70 130 74 152 L98 158 L96 100 Z M150 60 C166 90 166 128 160 154 L142 156 L146 100 Z" fill={hair.s2} ink={3} />}
        spec={{ tone, jaw: 0.45, chin: 1, age: 0.2, brow: { fill: hair.base, w: 3.4, angle: 1 }, iris: "#b8842e", lid: 0.35, nose: 0.98, cheek: 0.9, frown: 0.5, lips: 1.1, night: NIGHT, size: 0.97 }}
        above={
          <g>
            {/* the plain cloth patch and its strap */}
            <Line d="M84 76 L112 84 L153 72" w={6} />
            <Line d="M84 76 L112 84 L153 72" w={3} colour={cloth.base} />
            <Shape d="M93 84 Q106 79 118 87 Q119 104 107 109 Q94 106 93 84 Z" fill={cloth.base} ink={2.8} />
            <Shape d="M110 83 Q118 86 118 90 Q118 104 107 109 Q113 98 110 83 Z" fill={cloth.s2} />
            <Line d="M97 88 Q105 85 112 88" w={1.2} colour={cloth.hi} />
            {/* straight chin-length hair, parted, hanging either side */}
            <Locks
              steps={hair}
              detail={detail}
              locks={[
                [134, 42, 158, 56, 163, 104, 17],
                [142, 58, 160, 100, 158, 154, 15],
                [150, 84, 160, 122, 150, 156, 11],
                [130, 40, 104, 20, 82, 56, 18],
                [122, 46, 84, 48, 74, 104, 19],
                [106, 52, 76, 84, 74, 152, 18],
                [94, 72, 82, 108, 84, 158, 15],
                [90, 94, 86, 128, 94, 156, 11],
              ]}
            />
            {/* the crown covers the roots, with a parting */}
            <Shape d="M138 60 Q126 50 112 62 Q98 74 92 98 Q88 74 78 92 L74 104 C70 62 86 30 120 28 C150 28 164 52 163 100 Q158 74 150 92 Q150 70 138 60 Z" fill={hair.base} ink={3} />
            <Shape d="M130 32 Q100 36 88 66 Q84 78 84 88 Q80 58 98 42 Q112 32 130 32 Z" fill={hair.hi} opacity="0.55" />
            <Shape d="M140 38 Q156 50 158 82 Q148 58 134 48 Z" fill={hair.s2} />
            <Line d="M136 58 Q134 42 126 32 M118 56 Q110 58 98 80 M146 66 Q152 74 154 88" w={1.6} />
          </g>
        }
      />
    </g>
  );
}

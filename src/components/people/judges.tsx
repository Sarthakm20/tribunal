import { Brow, Eye, FaceBase, INK, Line, Mouth, Neck, Nose, Shape, faceShape, toneOf, type PersonProps } from "./parts";
import { JudgeBody, JudgeShade, LitEye } from "./judge-body";
import { darken, lighten } from "../colour";
import { ROBES } from "./robes";

/**
 * The three judges. They share one robe cut, pose, scale and finish
 * (JudgeBody). The right half of each face is in a hard ink shadow; only the
 * eye catches the light. No hoods.
 */

/** Judge A: a woman of about seventy. Fair lined skin, iron-grey hair in a severe low knot, a high forehead. */
export function JudgeA({ uid, detail }: PersonProps) {
  const tone = toneOf("#dcbfa6");
  const hair = "#858992";
  const face = faceShape({ halfW: 36, cheek: 94, jw: 25, jy: 132, cw: 11, chin: 150 });
  const cap = "M84 96 Q78 56 106 47 Q120 43 134 47 Q162 56 156 96 Q152 76 140 68 Q130 62 120 62 Q110 62 100 68 Q88 76 84 96 Z";
  const knot = "M72 142 Q64 124 80 118 Q98 116 100 134 Q98 152 80 154 Q74 152 72 142 Z";
  return (
    <g>
      <Shape d={knot} fill={hair} ink={3.6} />
      <Line d="M72 132 Q84 126 96 130 M74 142 Q86 136 98 142" w={1.4} />
      <Line d="M70 130 L82 150" w={2.2} />
      <JudgeBody uid={uid} robe={ROBES["judge-a"]} brooch="plumb" tone={tone} detail={detail} />
      <Neck uid={uid} tone={tone} x={105} w={30} top={136} bottom={168} />
      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={104} hideShade />
      <Shape d={cap} fill={hair} ink={4} />
      <Shape d="M100 47 Q84 58 84 96 Q88 70 110 50 Z" fill={lighten(hair, 0.3)} />
      <Line d="M120 62 Q119 54 120 44" w={1.8} />
      {detail ? <Line d="M96 62 Q110 52 124 50 M144 64 Q136 54 128 50" w={1.3} colour="#3a3c44" /> : null}

      <Eye id={`${uid}-el`} cx={103} cy={98} side="l" w={14} h={6.4} lift={0.5} iris="#5f7a95" detail={detail} lid={0.18} lidFill={tone.skin} />
      <Brow x1={113} y1={86} x2={91} y2={85} t={3} arch={2} fill={hair} />
      <Brow x1={127} y1={86} x2={149} y2={85} t={3} arch={2} fill={hair} />
      <Nose cx={121} top={96} bottom={121} w={11} tone={tone} detail={detail} />
      <Mouth cx={121} y={135} w={20} cm={2} tone={{ ...tone, lip: lighten(tone.lip, 0.25) }} detail={false} />
      {detail ? (
        <Line d="M101 120 Q96 130 99 140 M141 120 Q146 130 143 140 M100 70 Q120 66 140 70 M104 76 Q120 72 136 76 M88 102 L84 100 M88 107 L83 108" w={1.2} colour="#7a5a48" />
      ) : null}
      <JudgeShade uid={uid} paths={[face.d, cap]} faceRim={face.rim} eye={<LitEye id={`${uid}-er`} cx={137} cy={98} iris="#5f7a95" detail={detail} h={6.4} lid={0.18} />} />
    </g>
  );
}

/** Judge B: a heavy man of about fifty-five. Deep brown skin, a full black beard with two grey streaks, calm heavy-lidded eyes. */
export function JudgeB({ uid, detail }: PersonProps) {
  const tone = toneOf("#74492f");
  const hair = "#16111a";
  const grey = "#a9a9b0";
  const face = faceShape({ halfW: 43, cheek: 94, jw: 37, jy: 128, cw: 21, chin: 150 });
  const cap = "M78 98 Q72 54 104 42 Q120 38 136 42 Q168 54 162 98 Q158 76 146 69 Q120 58 94 69 Q82 76 78 98 Z";
  const beard = "M77 102 Q72 144 96 162 Q120 182 144 162 Q168 144 163 102 Q158 126 148 131 Q120 121 92 131 Q82 126 77 102 Z";
  return (
    <g>
      <JudgeBody uid={uid} robe={ROBES["judge-b"]} brooch="balance" tone={tone} detail={detail} />
      <Neck uid={uid} tone={tone} x={102} w={36} top={136} bottom={168} />
      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={104} hideShade />
      <Shape d={cap} fill={hair} ink={4} />
      <Shape d="M104 42 Q84 54 80 90 Q86 66 112 46 Z" fill="#4a4456" />

      <Eye id={`${uid}-el`} cx={101} cy={99} side="l" w={15} h={7} lift={0.4} iris="#3a2414" detail={detail} lid={0.5} lidFill={tone.skin} />
      <Brow x1={114} y1={87} x2={88} y2={85} t={5} arch={1} fill={hair} />
      <Brow x1={127} y1={87} x2={153} y2={85} t={5} arch={1} fill={hair} />
      <Nose cx={121} top={96} bottom={119} w={16} tone={tone} detail={detail} />
      <Shape d={beard} fill={hair} ink={3.6} />
      <Shape d="M96 133 Q92 152 104 170 Q100 150 108 134 Z" fill={grey} />
      <Shape d="M144 133 Q148 152 136 170 Q140 150 132 134 Z" fill={darken(grey, 0.2)} />
      <Shape d="M92 108 Q86 122 90 134 Q96 120 98 112 Z" fill="#4a4456" />
      <Mouth cx={121} y={138} w={22} cm={0.6} tone={{ ...tone, lip: "#7a4a3c", shade: "#2a1a16" }} detail={detail} />
      <Shape d="M120 125 Q106 120 96 128 Q108 130 120 132 Q132 130 144 128 Q134 120 120 125 Z" fill={hair} ink={2.4} />
      {detail ? <Line d="M104 150 Q110 164 118 174 M136 150 Q130 164 122 174 M92 140 Q96 152 102 160" w={1.3} colour="#3a3446" /> : null}
      <JudgeShade uid={uid} paths={[face.d, cap, beard]} faceRim={face.rim} eye={<LitEye id={`${uid}-er`} cx={139} cy={99} iris="#3a2414" detail={detail} w={15} lid={0.5} />} />
    </g>
  );
}

/** Judge C: a lean person of about thirty-five. Tan skin, straight dark chin-length hair, one eye under a plain cloth patch. */
export function JudgeC({ uid, detail }: PersonProps) {
  const tone = toneOf("#c99d76");
  const hair = "#2a2026";
  const cloth = "#383842";
  const face = faceShape({ halfW: 35, cheek: 94, jw: 25, jy: 134, cw: 12, chin: 152 });
  const mane =
    "M76 148 Q64 94 80 64 Q96 38 124 38 Q156 40 166 70 Q172 100 164 148 L154 148 Q150 114 148 90 Q142 70 124 64 Q104 66 96 84 Q92 112 88 148 Z";
  return (
    <g>
      <JudgeBody uid={uid} robe={ROBES["judge-c"]} brooch="ring" tone={tone} detail={detail} />
      <Neck uid={uid} tone={tone} x={105} w={30} top={138} bottom={168} />
      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={104} hideShade />
      <Eye id={`${uid}-el`} cx={103} cy={98} side="l" w={14} h={7} iris="#b07a2a" detail={detail} bare />
      <Brow x1={113} y1={85} x2={91} y2={84} t={3.4} arch={1.6} fill={hair} />
      <Brow x1={127} y1={85} x2={149} y2={84} t={3.4} arch={1.6} fill={hair} />
      <Nose cx={121} top={97} bottom={121} w={10} tone={tone} detail={detail} />
      <Mouth cx={121} y={134} w={19} cm={0.6} tone={tone} detail={detail} />
      <Shape d={mane} fill={hair} ink={4} />
      <Shape d="M92 86 Q98 66 126 62 Q150 64 152 88 Q138 72 124 74 Q108 76 92 86 Z" fill={hair} ink={3} />
      <Shape d="M96 44 Q80 58 78 96 Q80 124 84 146 Q82 100 94 70 Q100 54 112 44 Z" fill={lighten(hair, 0.28)} />
      {detail ? <Line d="M102 52 Q110 46 124 46 M94 112 Q92 128 90 144 M156 112 Q158 128 160 144" w={1.4} colour="#4a4048" /> : null}
      {/* the plain cloth patch and its strap */}
      <path d="M92 92 L80 80" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M110 90 L152 80" stroke={INK} strokeWidth="7.4" strokeLinecap="round" />
      <path d="M92 92 L80 80" stroke={cloth} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M110 90 L152 80" stroke={cloth} strokeWidth="4" strokeLinecap="round" />
      <Shape d="M90 98 Q90 86 103 85 Q116 86 116 99 Q114 111 102 112 Q91 111 90 98 Z" fill={cloth} ink={3.2} />
      <Shape d="M103 85 Q116 86 116 99 Q114 111 102 112 Q110 98 103 85 Z" fill={darken(cloth, 0.4)} />
      <Shape d="M93 92 Q96 88 102 87 Q96 92 94 98 Z" fill={lighten(cloth, 0.3)} />
      {detail ? <Line d="M95 100 L110 99 M96 105 L108 104" w={1.2} colour="#1a1a22" /> : null}
      <JudgeShade uid={uid} paths={[face.d, mane]} faceRim={face.rim} eye={<LitEye id={`${uid}-er`} cx={138} cy={98} iris="#c98a2a" detail={detail} />} />
    </g>
  );
}

import { Brow, Clip, Eye, FaceBase, Hand, INK, Line, Mouth, Neck, Nose, Shape, Sleeve, faceShape, r2, toneOf, type PersonProps } from "./parts";
import { Torso } from "./torso";
import { darken, lighten } from "../colour";
import { ROBES } from "./robes";

/**
 * The Shield (defence): a broad woman of about forty-five. Light brown skin,
 * cropped grey-streaked auburn hair, a healed cut through one eyebrow and a
 * square jaw. A teal quilted coat with a leather shoulder guard; a round
 * teal and brass shield.
 */
export function Shield({ uid, detail }: PersonProps) {
  const tone = toneOf("#c78f66");
  const teal = ROBES["jon-snow"];
  const brass = "#cfa54a";
  const leather = "#7c4d2c";
  const hair = "#8e3d1f";
  const grey = "#bdb6ae";
  const face = faceShape({ halfW: 40, cheek: 92, jw: 35, jy: 128, cw: 19, chin: 150 });
  const body = "M8 296 L16 214 Q24 178 70 168 L102 162 L138 162 L170 168 Q216 178 224 214 L232 296 Z";
  const quilt = `${uid}-quilt`;
  const sc = { cx: 82, cy: 236, r: 44 };
  return (
    <g>
      <Torso uid={uid} d={body} base={teal} rimD="M150 168 Q206 176 220 216 L228 290" shadeFill={darken(teal, 0.4)} lightFill={lighten(teal, 0.18)}>
        <Clip id={quilt} d={body} />
        <g stroke={darken(teal, 0.55)} strokeWidth="2" fill="none">
          {[-120, -80, -40, 0, 40, 80, 120, 160, 200].map((k) => (
            <path key={k} d={`M${k} 150 L${k + 160} 310 M${k + 240} 150 L${k + 80} 310`} />
          ))}
        </g>
        <path d="M0 262 H240" stroke={INK} strokeWidth="3" />
      </Torso>
      {/* quilted standing collar and strong neck */}
      <Neck uid={uid} tone={tone} x={99} w={42} top={134} bottom={164} />
      <Shape d="M88 166 L96 142 Q120 160 144 142 L152 166 Q120 182 88 166 Z" fill={darken(teal, 0.25)} ink={3.4} />
      <Line d="M104 150 L100 172 M120 156 V178 M136 150 L140 172" w={1.8} colour="#00000066" />
      {/* leather shoulder guard on the lit side */}
      <Shape d="M14 220 Q16 180 62 168 L92 178 Q72 202 66 228 Q40 224 14 220 Z" fill={leather} ink={4} />
      <Shape d="M14 220 Q16 180 62 168 L72 172 Q40 186 34 222 Z" fill={lighten(leather, 0.28)} />
      <Line d="M28 214 Q32 190 60 176 M44 220 Q48 200 78 184" w={1.6} colour="#2a160a" />
      <g fill={brass} stroke={INK} strokeWidth="1.4">
        <circle cx="38" cy="200" r="3" />
        <circle cx="56" cy="186" r="3" />
        <circle cx="72" cy="196" r="3" />
      </g>

      {/* head: cropped hair, ears showing */}
      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={102} />
      <Shape d="M79 100 Q68 58 98 42 Q120 34 142 42 Q172 58 161 100 Q158 80 150 74 Q140 62 120 62 Q100 62 90 74 Q82 80 79 100 Z" fill={hair} ink={4} />
      <Shape d="M120 36 Q150 38 164 62 Q170 84 161 100 Q158 80 150 74 Q140 62 120 62 Z" fill={darken(hair, 0.35)} />
      <Shape d="M98 42 Q82 52 76 76 Q82 88 80 98 Q90 70 112 46 Z" fill={lighten(hair, 0.22)} />
      <Shape d="M104 38 Q90 50 88 72 Q96 56 118 42 Z" fill={grey} />
      <Shape d="M136 38 Q152 46 158 66 Q148 52 128 42 Z" fill={darken(grey, 0.3)} />
      {detail ? <Line d="M100 58 Q112 52 126 54 M112 66 Q126 60 140 64 M94 70 Q98 62 104 60" w={1.6} /> : null}

      <Eye id={`${uid}-el`} cx={101} cy={97} side="l" w={15} h={7.6} lift={0.6} iris="#5a3a1c" detail={detail} />
      <Eye id={`${uid}-er`} cx={140} cy={97} side="r" w={15} h={7.6} lift={0.6} iris="#5a3a1c" detail={detail} />
      <Brow x1={113} y1={85} x2={89} y2={83} t={4.4} arch={0.6} fill={darken(hair, 0.15)} />
      <Brow x1={128} y1={85} x2={152} y2={83} t={4.4} arch={0.6} fill={darken(hair, 0.3)} />
      {/* the healed cut through the left brow */}
      <path d="M98 74 L106 96" stroke={lighten(tone.skin, 0.5)} strokeWidth="3" strokeLinecap="round" />
      <path d="M96.6 74.6 L104.6 96.6" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      {detail ? <Line d="M95 80 L100 79 M97 87 L102 86" w={1.3} colour="#5a2a1c" /> : null}
      <Nose cx={121} top={98} bottom={117} w={12} tone={tone} detail={detail} />
      <Mouth cx={121} y={131} w={24} cm={1.4} tone={tone} detail={detail} />
      {detail ? <Line d="M99 118 Q96 128 100 136 M142 118 Q146 128 142 136" w={1.4} colour="#00000044" /> : null}

      {/* right arm and hand on the rim, then the shield in front */}
      <Sleeve d="M176 196 Q208 246 136 240" colour={teal} shade={darken(teal, 0.4)} light={lighten(teal, 0.22)} />
      <g>
        <circle cx={sc.cx} cy={sc.cy} r={sc.r} fill={brass} stroke={INK} strokeWidth="4.4" />
        <Clip id={`${uid}-shd`} d={`M${sc.cx - 36} ${sc.cy} a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0 Z`} />
        <circle cx={sc.cx} cy={sc.cy} r="36" fill="#3d8993" stroke={INK} strokeWidth="2.4" />
        <g clipPath={`url(#${uid}-shd)`}>
          <path d={`M${sc.cx + 8} ${sc.cy - 40} Q${sc.cx + 24} ${sc.cy} ${sc.cx + 6} ${sc.cy + 40} L${sc.cx + 50} ${sc.cy + 40} L${sc.cx + 50} ${sc.cy - 40} Z`} fill="#245a63" />
          <path d={`M${sc.cx - 30} ${sc.cy - 22} Q${sc.cx - 20} ${sc.cy - 34} ${sc.cx - 4} ${sc.cy - 36} Q${sc.cx - 22} ${sc.cy - 20} ${sc.cx - 28} ${sc.cy} Z`} fill="#7ec0c4" />
          <path d={`M${sc.cx - 40} ${sc.cy} H${sc.cx + 40} M${sc.cx} ${sc.cy - 40} V${sc.cy + 40}`} stroke={brass} strokeWidth="5" />
          <path d={`M${sc.cx - 40} ${sc.cy} H${sc.cx + 40} M${sc.cx} ${sc.cy - 40} V${sc.cy + 40}`} stroke={INK} strokeWidth="1.4" />
        </g>
        <circle cx={sc.cx} cy={sc.cy} r="10" fill={lighten(brass, 0.15)} stroke={INK} strokeWidth="2.6" />
        <path d={`M${sc.cx - 6} ${sc.cy - 3} Q${sc.cx - 3} ${sc.cy - 7} ${sc.cx + 2} ${sc.cy - 6}`} stroke={lighten(brass, 0.6)} strokeWidth="2" fill="none" strokeLinecap="round" />
        {detail ? (
          <g fill={INK}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (i / 8) * Math.PI * 2;
              return <circle key={i} cx={r2(sc.cx + Math.cos(a) * 40)} cy={r2(sc.cy + Math.sin(a) * 40)} r="1.4" />;
            })}
          </g>
        ) : null}
      </g>
      <Hand x={132} y={236} tone={tone} detail={detail} rot={-30} />
    </g>
  );
}

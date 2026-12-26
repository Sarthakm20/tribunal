import { Brow, Eye, FaceBase, Hand, INK, Line, Mouth, Neck, Nose, Shape, Sleeve, faceShape, r2, toneOf, type PersonProps } from "./parts";
import { Torso } from "./torso";
import { darken, lighten } from "../colour";
import { ROBES } from "./robes";

/**
 * The Sun (prosecution): a woman of about forty. Dark brown skin, black hair
 * in a high wrapped bun with an amber headband, strong cheekbones and gold
 * hoop earrings. A saffron and rust gown with a wide patterned collar, and a
 * staff topped with a sun disc.
 */
export function Sun({ uid, detail }: PersonProps) {
  const tone = toneOf("#6e4429");
  const saffron = ROBES["daenerys-targaryen"];
  const rust = "#9a3d1c";
  const gold = "#e8b84a";
  const amber = "#e39a2a";
  const hair = "#1b1412";
  const face = faceShape({ halfW: 38, cheek: 92, jw: 28, jy: 130, cw: 12, chin: 150 });
  const body = "M26 296 L34 218 Q42 184 84 172 L106 164 L134 164 L156 172 Q198 184 206 218 L214 296 Z";
  const sx = 46;
  const ring = (cx: number) => (
    <g fill="none">
      <circle cx={cx} cy={129} r="9" stroke={INK} strokeWidth="5.4" />
      <circle cx={cx} cy={129} r="9" stroke={gold} strokeWidth="2.6" />
    </g>
  );
  return (
    <g>
      {/* the bun, behind the head */}
      <Shape d="M94 46 Q86 14 120 6 Q154 14 146 46 Q120 54 94 46 Z" fill={hair} ink={4} />
      <Shape d="M120 6 Q154 14 146 46 Q136 30 120 24 Z" fill={lighten(hair, 0.1)} />
      <Shape d="M98 32 Q108 14 126 10 Q110 18 104 34 Z" fill="#4a3a34" />
      {detail ? <Line d="M96 36 Q120 28 146 36 M98 26 Q120 18 142 26" w={1.8} colour="#6a564c" /> : null}

      <Torso uid={uid} d={body} base={saffron} rimD="M150 172 Q198 184 206 220 L212 290" shadeFill={darken(saffron, 0.38)} lightFill={lighten(saffron, 0.22)}>
        <path d="M0 262 H240" stroke={INK} strokeWidth="3" />
      </Torso>
      <Neck uid={uid} tone={tone} x={103} w={34} top={136} bottom={176} />
      {/* wide patterned collar */}
      <Shape d="M44 194 Q84 168 120 202 Q156 168 196 194 L214 236 Q120 276 26 236 Z" fill={rust} ink={4} />
      <Shape d="M156 176 Q178 182 196 194 L214 236 Q170 258 120 262 Q150 220 156 176 Z" fill={darken(rust, 0.32)} />
      <Shape d="M44 194 Q60 180 84 172 Q62 200 50 236 L26 236 Z" fill={lighten(rust, 0.2)} />
      <Line d="M36 230 Q120 268 204 230" w={7} colour={amber} />
      <Line d="M36 230 Q120 268 204 230" w={1.5} />
      {[0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92].map((t) => {
        const x = 36 + 168 * t;
        const y = 230 + 76 * t * (1 - t) * 1;
        return <path key={t} d={`M${x} ${y - 9} L${x + 5} ${y - 2} L${x} ${y + 5} L${x - 5} ${y - 2} Z`} fill={gold} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />;
      })}
      <Line d="M62 210 Q120 240 178 210" w={2} colour={gold} />

      {/* head */}
      {ring(80)}
      {ring(160)}
      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={102} />
      <Shape d="M80 98 Q72 58 98 46 Q120 40 142 46 Q168 58 160 98 Q157 78 148 72 Q120 58 92 72 Q83 78 80 98 Z" fill={hair} ink={4} />
      <Shape d="M98 46 Q82 58 80 88 Q84 70 104 52 Z" fill="#4a3a34" />
      <Shape d="M79 72 Q120 40 161 72 L157 86 Q120 56 83 86 Z" fill={amber} ink={3.4} />
      <Shape d="M79 72 Q96 56 112 50 L112 58 Q96 66 84 84 L83 86 Z" fill={lighten(amber, 0.4)} />
      <Shape d="M120 50 Q144 52 161 72 L157 86 Q146 68 120 58 Z" fill={darken(amber, 0.3)} />
      <Line d="M90 76 Q120 50 150 76" w={1.2} colour={darken(amber, 0.45)} />

      <Eye id={`${uid}-el`} cx={102} cy={97} side="l" w={15.5} h={7.2} lift={1.2} iris="#2c170c" detail={detail} />
      <Eye id={`${uid}-er`} cx={139} cy={97} side="r" w={15.5} h={7.2} lift={1.2} iris="#2c170c" detail={detail} />
      <Brow x1={114} y1={85} x2={90} y2={80} t={4.2} arch={2.4} fill={hair} />
      <Brow x1={127} y1={85} x2={152} y2={80} t={4.2} arch={2.4} fill={hair} />
      {/* strong cheekbones */}
      <path d="M87 106 Q95 101 106 106 Q97 113 88 114 Z" fill={tone.light} />
      <Nose cx={121} top={98} bottom={118} w={13} tone={tone} detail={detail} />
      <Mouth cx={121} y={132} w={23} cm={0.8} tone={{ ...tone, lip: "#8a3a3a" }} detail={detail} />
      {detail ? <Line d="M100 120 Q97 128 100 134" w={1.2} colour="#00000044" /> : null}

      {/* the staff on the lit side, held in her left hand */}
      <path d={`M${sx} 34 V304`} stroke={INK} strokeWidth="10" strokeLinecap="round" />
      <path d={`M${sx} 34 V304`} stroke="#6a4424" strokeWidth="5.4" strokeLinecap="round" />
      <path d={`M${sx - 1.6} 40 V300`} stroke="#a47a4a" strokeWidth="1.6" />
      <g>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const p = (r: number, off: number) => `${r2(sx + Math.cos(a + off) * r)} ${r2(32 + Math.sin(a + off) * r)}`;
          return <path key={i} d={`M${p(19, -0.2)} L${p(34, 0)} L${p(19, 0.2)} Z`} fill={gold} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />;
        })}
        <circle cx={sx} cy="32" r="19" fill={gold} stroke={INK} strokeWidth="4" />
        <path d={`M${sx + 4} 14 A19 19 0 0 1 ${sx + 4} 50 Q${sx + 14} 32 ${sx + 4} 14 Z`} fill={darken(gold, 0.3)} />
        <path d={`M${sx - 14} 22 Q${sx - 8} 14 ${sx} 13 Q${sx - 10} 20 ${sx - 12} 30 Z`} fill={lighten(gold, 0.6)} />
        <circle cx={sx} cy="32" r="8" fill="none" stroke={INK} strokeWidth="2" />
        <circle cx={sx} cy="32" r="3" fill={INK} />
      </g>
      <Sleeve d={`M68 204 Q38 212 ${sx} 240`} colour={saffron} shade={darken(saffron, 0.4)} light={lighten(saffron, 0.24)} />
      <Hand x={sx} y={242} tone={tone} detail={detail} rot={90} />
      {/* the other hand open at her chest */}
      <Sleeve d="M176 204 Q210 244 168 258" colour={saffron} shade={darken(saffron, 0.4)} light={lighten(saffron, 0.24)} />
      <Hand x={166} y={258} tone={tone} detail={detail} rot={-20} />
    </g>
  );
}

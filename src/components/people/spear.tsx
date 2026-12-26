import { Brow, Eye, FaceBase, Hand, INK, Line, Mouth, Neck, Nose, Shape, Sleeve, faceShape, toneOf, type PersonProps } from "./parts";
import { Torso } from "./torso";
import { darken, lighten } from "../colour";

/**
 * The Spear (prosecution): a freckled man of about twenty-five. Red-brown
 * hair tied back, short stubble, a long nose. A grey-green gambeson with a
 * sand scarf, and a spear.
 */
export function Spear({ uid, detail }: PersonProps) {
  const tone = toneOf("#e6b698");
  const green = "#6b7a64";
  const sand = "#cdb98a";
  const hair = "#8c3b1f";
  const face = faceShape({ halfW: 38, cheek: 92, jw: 29, jy: 132, cw: 15, chin: 151 });
  const body = "M20 296 L28 216 Q36 182 80 170 L104 164 L136 164 L160 170 Q204 182 212 216 L220 296 Z";
  const px = 198;
  const stubble = "#8d5a46";
  return (
    <g>
      {/* the tied-back hair falls behind the right shoulder */}
      <Shape d="M148 92 Q186 108 182 154 Q180 174 168 180 Q170 146 146 124 Z" fill={darken(hair, 0.25)} ink={3.4} />
      <Shape d="M166 120 L178 124 L176 134 L164 130 Z" fill="#2a1a14" ink={2} />

      <Torso uid={uid} d={body} base={green} rimD="M150 170 Q204 182 210 218 L216 290" shadeFill={darken(green, 0.4)} lightFill={lighten(green, 0.2)}>
        <g stroke={darken(green, 0.5)} strokeWidth="2.2" fill="none">
          {[44, 64, 84, 104, 136, 156, 176, 196].map((x) => (
            <path key={x} d={`M${x} 190 Q${x - 3} 240 ${x - 6} 300`} />
          ))}
          <path d="M20 258 H220" />
        </g>
        <path d="M0 262 H240" stroke={INK} strokeWidth="3" />
        <path d="M0 262 H240 V276 H0 Z" fill="#5b3a22" />
        <rect x="108" y="260" width="24" height="18" rx="2" fill="#cfa54a" stroke={INK} strokeWidth="2" />
      </Torso>
      <Neck uid={uid} tone={tone} x={104} w={32} top={136} bottom={172} />
      {/* the scarf */}
      <Shape d="M90 162 Q120 182 150 162 L156 178 Q120 200 84 178 Z" fill={sand} ink={3.4} />
      <Shape d="M120 180 Q142 176 156 178 L150 162 Q136 176 120 176 Z" fill={darken(sand, 0.3)} />
      <Shape d="M92 178 L82 240 L106 244 L114 190 Z" fill={sand} ink={3.4} />
      <Shape d="M102 188 L106 244 L82 240 L84 232 Z" fill={darken(sand, 0.28)} />
      <Line d="M88 236 L104 240" w={1.6} />

      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={102} />
      {/* stubble along the jaw and upper lip */}
      <Shape d="M82 108 Q90 146 120 156 Q150 146 158 108 Q150 134 140 136 Q120 130 100 136 Q90 134 82 108 Z" fill={stubble} clip={`${uid}-face`} />
      {detail ? (
        <g fill={INK} opacity="0.55">
          {[[96, 140], [104, 146], [112, 148], [128, 148], [136, 146], [144, 140], [100, 134], [140, 134]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="0.9" />
          ))}
        </g>
      ) : null}
      {/* swept-back hair with a high hairline */}
      <Shape d="M80 98 Q70 52 100 40 Q122 32 144 40 Q172 52 160 98 Q158 74 148 66 Q138 52 120 52 Q102 52 92 66 Q82 76 80 98 Z" fill={hair} ink={4} />
      <Shape d="M120 34 Q150 38 164 62 Q170 84 160 98 Q158 74 148 66 Q138 52 120 52 Z" fill={darken(hair, 0.35)} />
      <Shape d="M100 40 Q80 50 74 76 Q80 90 80 98 Q86 66 112 44 Z" fill={lighten(hair, 0.25)} />
      <Shape d="M96 42 Q112 40 128 44 Q112 46 100 54 Z" fill={lighten(hair, 0.35)} />
      {detail ? <Line d="M96 60 Q112 46 128 48 M104 64 Q120 52 140 56 M92 72 Q96 64 102 60" w={1.6} /> : null}

      <Eye id={`${uid}-el`} cx={102} cy={96} side="l" w={14.5} h={7.2} lift={0.4} iris="#4f7a58" detail={detail} />
      <Eye id={`${uid}-er`} cx={139} cy={96} side="r" w={14.5} h={7.2} lift={0.4} iris="#4f7a58" detail={detail} />
      <Brow x1={114} y1={84} x2={90} y2={80} t={3.8} arch={1.4} fill={hair} />
      <Brow x1={127} y1={84} x2={152} y2={82} t={3.8} arch={1.4} fill={darken(hair, 0.25)} />
      <Nose cx={121} top={94} bottom={124} w={11} tone={tone} detail={detail} />
      {detail ? (
        <g fill="#b9704a">
          {[[92, 110], [97, 114], [103, 111], [88, 116], [140, 111], [146, 114], [151, 110], [143, 118], [109, 108], [132, 108], [96, 119], [148, 120]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.3" />
          ))}
        </g>
      ) : null}
      <Mouth cx={121} y={137} w={19} cm={0.6} tone={tone} detail={detail} />

      {/* left hand at the belt, right hand on the spear */}
      <Sleeve d="M66 198 Q36 240 82 258" colour={green} shade={darken(green, 0.4)} light={lighten(green, 0.22)} />
      <Hand x={84} y={259} tone={tone} detail={detail} rot={-20} />
      <path d={`M${px} -2 V304`} stroke={INK} strokeWidth="10" strokeLinecap="round" />
      <path d={`M${px} -2 V304`} stroke="#6b4a2c" strokeWidth="5.4" strokeLinecap="round" />
      <path d={`M${px - 1.6} 14 V300`} stroke="#a47a4a" strokeWidth="1.6" />
      <Shape d={`M${px} -34 L${px + 13} 2 Q${px} 18 ${px - 13} 2 Z`} fill="#c8ccd2" ink={3.6} />
      <Shape d={`M${px} -34 L${px + 13} 2 Q${px + 6} 12 ${px} 14 Z`} fill="#7c8490" />
      <Line d={`M${px} -26 V8`} w={1.4} colour="#4a5058" />
      <Shape d={`M${px - 6} 14 H${px + 6} L${px + 5} 24 H${px - 5} Z`} fill="#8a6a3a" ink={2.6} />
      <Sleeve d={`M174 198 Q204 206 ${px} 234`} colour={green} shade={darken(green, 0.4)} light={lighten(green, 0.22)} />
      <Hand x={px} y={236} tone={tone} detail={detail} rot={90} />
    </g>
  );
}

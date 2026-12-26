import { Brow, Eye, FaceBase, Hand, INK, Line, Mouth, Neck, Nose, Shape, Sleeve, faceShape, toneOf, type PersonProps } from "./parts";
import { Torso } from "./torso";
import { darken, lighten } from "../colour";
import { ROBES } from "./robes";

/**
 * The Book (defence): a tall thin man of about sixty-five. Long narrow face,
 * olive skin, round spectacles, bald on top with grey side hair and a pointed
 * grey beard. An indigo scholar's gown, ink-stained fingers, an open book.
 */
export function Book({ uid, detail }: PersonProps) {
  const tone = toneOf("#b8935f");
  const indigo = ROBES["tyrion-lannister"];
  const grey = "#b4b4b8";
  const face = faceShape({ halfW: 34, top: 46, cheek: 96, jw: 25, jy: 136, cw: 8, chin: 158 });
  const body = "M38 296 L46 220 Q52 184 88 172 L106 164 L134 164 L152 172 Q188 184 194 220 L202 296 Z";
  return (
    <g>
      <Torso uid={uid} d={body} base={indigo} rimD="M150 172 Q186 184 192 222 L200 290" shadeFill={darken(indigo, 0.4)} lightFill={lighten(indigo, 0.2)}>
        <path d="M106 164 L120 204 L134 164 L148 174 L120 296 L92 174 Z" fill={darken(indigo, 0.35)} />
        <path d="M120 204 V296" stroke={INK} strokeWidth="2" />
        {detail ? <Line d="M62 240 Q56 270 52 296 M178 240 Q184 270 188 296" w={1.8} colour="#00000055" /> : null}
      </Torso>
      <Neck uid={uid} tone={tone} x={104} w={32} top={140} bottom={168} />
      <Shape d="M104 164 L120 194 L136 164 L130 158 L120 170 L110 158 Z" fill="#efe6cf" ink={2.6} />

      {/* grey hair at the sides only: bald on top */}
      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={106} />
      <Shape d="M88 72 Q74 84 74 120 Q80 110 86 116 Q92 94 88 72 Z" fill={grey} ink={3} />
      <Shape d="M152 72 Q166 84 166 120 Q160 110 154 116 Q148 94 152 72 Z" fill={darken(grey, 0.32)} ink={3} />
      {detail ? <Line d="M82 90 Q80 104 82 112 M158 90 Q160 104 158 112" w={1.4} /> : null}

      <Eye id={`${uid}-el`} cx={103} cy={98} side="l" w={14} h={7} lift={0.5} iris="#4a3a22" detail={detail} />
      <Eye id={`${uid}-er`} cx={137} cy={98} side="r" w={14} h={7} lift={0.5} iris="#4a3a22" detail={detail} />
      {/* spectacles */}
      <circle cx="103" cy="98" r="13" fill="#cfe4f2" fillOpacity="0.22" stroke={INK} strokeWidth="2.6" />
      <circle cx="137" cy="98" r="13" fill="#cfe4f2" fillOpacity="0.22" stroke={INK} strokeWidth="2.6" />
      <Line d="M116 95 Q120 91 124 95 M90 96 L84 94 M150 96 L156 94" w={2.2} />
      <path d="M95 90 Q99 86 104 87" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Brow x1={116} y1={80} x2={90} y2={78} t={5.4} arch={2.4} fill={grey} />
      <Brow x1={124} y1={80} x2={150} y2={78} t={5.4} arch={2.4} fill={darken(grey, 0.3)} />
      {detail ? <Line d="M100 62 Q120 58 140 62 M104 68 Q120 65 136 68 M96 74 Q92 70 96 66" w={1.2} colour="#00000055" /> : null}
      <Nose cx={121} top={96} bottom={124} w={11} tone={tone} detail={detail} />

      {/* beard, moustache, the mouth just showing beneath */}
      <Shape
        d="M87 114 Q82 142 98 158 Q108 174 120 194 Q132 174 142 158 Q158 142 153 114 Q148 130 140 134 Q128 128 120 130 Q112 128 100 134 Q92 130 87 114 Z"
        fill={grey}
        ink={3.4}
      />
      <Shape d="M120 130 Q128 128 140 134 Q148 130 153 114 Q158 142 142 158 Q132 174 120 194 Z" fill={darken(grey, 0.34)} />
      <Shape d="M88 118 Q84 138 96 154 Q92 134 98 128 Z" fill={lighten(grey, 0.4)} />
      <Mouth cx={121} y={142} w={14} cm={1.4} tone={{ ...tone, shade: grey }} detail={false} />
      <Shape d="M120 127 Q108 122 98 128 Q92 134 98 138 Q110 134 120 136 Q130 134 142 138 Q148 134 142 128 Q132 122 120 127 Z" fill={grey} ink={2.6} />
      <Shape d="M120 127 Q132 122 142 128 Q148 134 142 138 Q132 134 120 136 Z" fill={darken(grey, 0.32)} />
      {detail ? <Line d="M104 148 Q108 164 116 180 M136 148 Q132 164 124 180 M98 132 Q108 130 116 132" w={1.3} colour="#4a4a52" /> : null}

      {/* arms and the open book, held by the lower corners */}
      <Sleeve d="M58 198 Q38 252 70 264" w={26} colour={indigo} shade={darken(indigo, 0.4)} light={lighten(indigo, 0.22)} />
      <Sleeve d="M182 198 Q202 252 170 264" w={26} colour={indigo} shade={darken(indigo, 0.4)} light={lighten(indigo, 0.22)} />
      <Shape d="M56 214 Q88 200 120 216 Q152 200 184 214 L184 272 Q152 258 120 274 Q88 258 56 272 Z" fill="#5a3a22" ink={4} />
      <Shape d="M62 214 Q90 204 120 218 L120 268 Q90 256 62 266 Z" fill="#eadfc0" ink={2.4} />
      <Shape d="M120 218 Q150 204 178 214 L178 266 Q150 256 120 268 Z" fill="#cfc29e" ink={2.4} />
      <Line d="M72 222 Q94 216 112 226 M72 232 Q94 226 112 236 M72 242 Q94 236 112 246 M128 226 Q146 216 168 222 M128 236 Q146 226 168 232 M128 246 Q146 236 168 242" w={1.6} colour="#6b5a40" />
      <Hand x={68} y={268} tone={tone} detail={detail} rot={10} tips="#243a8a" />
      <Hand x={172} y={268} tone={tone} detail={detail} rot={-10} tips="#243a8a" />
    </g>
  );
}

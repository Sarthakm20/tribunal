import { Eye, INK, Line, Rim, Shape, Sleeve, r2, type Tone } from "./parts";
import { Torso } from "./torso";
import { darken, lighten, mix } from "../colour";

/**
 * What the three judges share: one robe cut, one pose (hands folded), one
 * scale, one finish. Only the robe colour, the brooch and the person differ.
 */

const GOLD = "#e0b858";
const BODY = "M30 296 L36 210 Q42 176 80 168 L106 162 L134 162 L160 168 Q198 176 204 210 L210 296 Z";

export type Brooch = "plumb" | "balance" | "ring";

function BroochGlyph({ kind }: { kind: Brooch }) {
  const g = { fill: "none", stroke: INK, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "plumb") {
    return (
      <g {...g}>
        <path d="M113 205 H127 M120 205 V215" />
        <path d="M120 224 L115 215 H125 Z" fill={INK} />
      </g>
    );
  }
  if (kind === "balance") {
    return (
      <g {...g}>
        <path d="M120 204 V222 M113 222 H127 M110 208 H130" />
        <path d="M110 208 L107 214 H113 Z M130 208 L127 214 H133 Z" />
      </g>
    );
  }
  return (
    <g fill={INK}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={r2(120 + Math.cos(a) * 8)} cy={r2(214 + Math.sin(a) * 8)} r="2" />;
      })}
    </g>
  );
}

export function JudgeBody({
  uid,
  robe,
  brooch,
  tone,
  detail,
}: {
  uid: string;
  robe: string;
  brooch: Brooch;
  tone: Tone;
  detail: boolean;
}) {
  const dark = darken(robe, 0.42);
  return (
    <g>
      <Torso uid={uid} d={BODY} base={robe} rimD="M150 168 Q196 176 202 212 L208 290" shadeFill={darken(robe, 0.5)} lightFill={lighten(robe, 0.2)}>
        {/* the open front, edged in gold */}
        <path d="M104 162 L112 296 L128 296 L136 162 Q120 178 104 162 Z" fill={dark} />
        <path d="M104 162 L112 296 M136 162 L128 296" stroke={GOLD} strokeWidth="5" />
        <path d="M104 162 L112 296 M136 162 L128 296" stroke={INK} strokeWidth="1.5" opacity="0.8" />
        {detail ? <Line d="M58 232 Q54 266 50 296 M182 232 Q186 266 190 296" w={1.8} colour="#00000055" /> : null}
      </Torso>
      {/* the same stand collar on all three */}
      <Shape d="M80 170 L88 140 L112 168 Z" fill={dark} ink={3.4} />
      <Shape d="M160 170 L152 140 L128 168 Z" fill={darken(robe, 0.55)} ink={3.4} />
      <Line d="M84 166 L90 146 M156 166 L150 146" w={2.4} colour={GOLD} />
      {/* the brooch */}
      <circle cx="120" cy="214" r="13" fill={GOLD} stroke={INK} strokeWidth="2.8" />
      <path d="M120 201 A13 13 0 0 1 120 227 Q128 214 120 201 Z" fill={darken(GOLD, 0.3)} />
      <path d="M109 208 Q112 203 118 202" stroke={lighten(GOLD, 0.6)} strokeWidth="2" fill="none" strokeLinecap="round" />
      <BroochGlyph kind={brooch} />
      {/* sleeves and folded hands, drawn last */}
      <Sleeve d="M60 198 Q40 264 108 268" w={34} colour={robe} shade={darken(robe, 0.5)} light={lighten(robe, 0.22)} />
      <Sleeve d="M180 198 Q200 264 132 268" w={34} colour={robe} shade={darken(robe, 0.5)} light={lighten(robe, 0.22)} />
      <path d="M96 262 Q94 248 110 248 L130 248 Q146 248 144 262 Q142 276 120 276 Q98 276 96 262 Z" fill={tone.skin} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M126 250 Q144 250 143 262 Q140 274 124 276 Q134 262 126 250 Z" fill={tone.shade} />
      <Line d="M100 258 Q112 254 124 258 M104 266 Q116 262 130 266" w={1.5} />
      {detail ? <Line d="M108 250 V258 M116 249 V256 M124 249 V256 M132 250 V257" w={1.3} /> : null}
    </g>
  );
}

/**
 * The mystery: the right half of the head is in a hard ink shadow, only the
 * eye catches light. `paths` are the head, hair and beard outlines to cover.
 */
export function JudgeShade({
  uid,
  paths,
  eye,
  faceRim,
}: {
  uid: string;
  paths: string[];
  eye: React.ReactNode;
  faceRim: string;
}) {
  const clip = `${uid}-mystery`;
  const night = mix("#1a1220", "#000000", 0.2);
  return (
    <g>
      <clipPath id={clip}>
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d="M120 20 L121.5 88 L117 104 L121 124 L118 142 L122 190 L260 190 L260 20 Z" fill={night} fillOpacity="0.9" />
      </g>
      <Rim d={faceRim} clip={`${uid}-face`} dx={-3} w={2.2} />
      {eye}
    </g>
  );
}

/** The right eye, drawn over the shadow so it alone catches the light. */
export function LitEye({ id, cx, cy, iris, detail, w = 14, h = 7, lid = 0 }: { id: string; cx: number; cy: number; iris: string; detail: boolean; w?: number; h?: number; lid?: number }) {
  return (
    <g>
      <Eye id={id} cx={cx} cy={cy} side="r" w={w} h={h} lift={0.8} iris={iris} detail={detail} sclera="#fbf3df" lid={lid} lidFill="#1a1220" look={0.2} />
    </g>
  );
}

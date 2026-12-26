import { Body, bodyPath } from "./body";
import { Folds, INK, Limb, Line, Shade, Shape, Taper, r2, stepsOf, type Steps, type Tone } from "./ink";
import { darken, lighten } from "../colour";

/**
 * What the three judges share: one robe cut, one pose (hands folded), one
 * scale, one finish. Only the robe colour, the brooch and the person differ.
 * Drawn facing right and mirrored by `Figure`; the right half of the screen is
 * in cold shadow.
 */

const GOLD = "#e0b858";
export const JUDGE_TILT = 6;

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
  flip,
  women = false,
}: {
  uid: string;
  robe: string;
  brooch: Brooch;
  tone: Tone;
  detail: boolean;
  flip: boolean;
  women?: boolean;
}) {
  const steps: Steps = stepsOf(robe);
  const dark = darken(robe, 0.5);
  const body = bodyPath(women ? { shL: 44, shR: 200, shY: 180, neckL: 100, neckR: 136, neckY: 152, wl: 50, wr: 204 } : { shL: 32, shR: 208, shY: 180, neckL: 96, neckR: 140, neckY: 152, wl: 38, wr: 212 });
  return (
    <g>
      <Body uid={uid} d={body} steps={steps} flip={flip} detail={detail}
        shaded={detail ? <Folds marks={[[154, 214, 160, 270, 2.4], [168, 226, 172, 282, 2.2]]} colour={steps.s2} /> : null}
      >
        {/* the open front, edged in gold */}
        <path d="M100 160 L110 300 L132 300 L140 164 Q120 182 100 160 Z" fill={dark} />
        <path d="M100 160 L110 300 M140 164 L132 300" stroke={GOLD} strokeWidth="4.6" />
        <path d="M100 160 L110 300 M140 164 L132 300" stroke={INK} strokeWidth="1.3" opacity="0.8" />
        {detail ? <Folds marks={[[60, 236, 54, 290, 2.2], [74, 244, 70, 296, 1.8], [188, 236, 192, 290, 2]]} colour={steps.s2} opacity={0.8} /> : null}
      </Body>
      {/* the same stand collar on all three */}
      <Shape d="M82 172 L90 142 L112 168 Z" fill={darken(robe, 0.32)} ink={3} />
      <Shape d="M156 174 L148 142 L126 168 Z" fill={darken(robe, 0.55)} ink={3} />
      <Line d="M86 168 L92 148 M152 168 L146 148" w={2.2} colour={GOLD} />
      {/* the brooch */}
      <circle cx="120" cy="214" r="13" fill={GOLD} stroke={INK} strokeWidth="2.8" />
      <path d="M120 201 A13 13 0 0 1 120 227 Q128 214 120 201 Z" fill={darken(GOLD, 0.34)} />
      <path d="M109 208 Q112 203 118 202" stroke={lighten(GOLD, 0.7)} strokeWidth="2" fill="none" strokeLinecap="round" />
      <BroochGlyph kind={brooch} />
      {/* sleeves and folded hands, drawn last */}
      <Limb pts={[[60, 198, 36], [46, 250, 32], [100, 264, 24]]} steps={steps} flip={flip} detail={detail} />
      <Limb pts={[[184, 198, 34], [196, 250, 30], [142, 264, 22]]} steps={{ base: steps.s1, s1: steps.s2, s2: steps.s2, hi: steps.base }} flip={flip} detail={false} />
      <FoldedHands tone={tone} detail={detail} flip={flip} />
    </g>
  );
}

/** Two hands clasped, each finger separate, the knuckles of the near hand lit. */
function FoldedHands({ tone, detail, flip }: { tone: Tone; detail: boolean; flip: boolean }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M92 266 Q90 246 108 244 L136 246 Q154 248 152 266 Q148 282 122 282 Q96 282 92 266 Z" fill={tone.skin} stroke={INK} strokeWidth="2.6" />
      <Shade flip={flip}>
        <path d="M126 246 Q152 246 151 266 Q148 280 128 282 Q140 264 126 246 Z" fill={tone.s1} />
      </Shade>
      {/* four fingers of the near hand lying across the other */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M${r2(98 + i * 10)} 252 Q${r2(104 + i * 10)} 262 ${r2(100 + i * 11)} 276`} fill="none" stroke={INK} strokeWidth="1.5" />
          <circle cx={r2(100 + i * 10.6)} cy={r2(250 + (i === 1 || i === 2 ? -1 : 0))} r="2.2" fill={tone.hi} stroke={INK} strokeWidth="0.9" />
        </g>
      ))}
      {detail ? <Taper a={[96, 260]} b={[148, 262]} w={1.4} bend={-4} colour={tone.s2} /> : null}
      <path d="M94 268 Q108 276 124 276" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M96 258 Q88 258 88 266 Q90 274 100 272" fill={tone.skin} stroke={INK} strokeWidth="2" />
    </g>
  );
}

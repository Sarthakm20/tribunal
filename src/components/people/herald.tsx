import { Body, bodyPath } from "./body";
import { Head, Neck } from "./head";
import { Clip, Folds, GripHand, INK, Limb, Line, Locks, Shade, Shape, stepsOf, toneOf, type PersonProps } from "./ink";

/**
 * The Herald: a cheerful man of about fifty. Round face, a big ginger
 * moustache, a flat plum cap with a quill, a plum and cream quartered tabard
 * and a brass horn. Faces right.
 */
export function Herald({ uid, detail, flip }: PersonProps) {
  const tone = toneOf("#dca07e");
  const plum = stepsOf("#6b2a58");
  const cream = stepsOf("#eadcb4");
  const ginger = stepsOf("#c4601c");
  const brass = stepsOf("#d9a940");
  const body = bodyPath({ shL: 22, shR: 214, shY: 180, neckL: 94, neckR: 142, neckY: 152, wl: 30, wr: 220 });
  const tab = `${uid}-tab`;
  return (
    <g>
      <Neck uid={uid} tone={tone} flip={flip} detail={detail} wide={1.1} />
      <Body uid={uid} d={body} steps={plum} flip={flip} detail={detail}>
        <Clip id={tab} d={body} />
        <rect x="122" y="150" width="120" height="80" fill={cream.base} />
        <rect x="0" y="230" width="122" height="80" fill={cream.base} />
        <Shade flip={flip}>
          <path d="M142 150 H260 V310 H146 Q154 240 142 150 Z" fill="#000" opacity="0.3" />
        </Shade>
        <Line d="M122 164 V300 M0 230 H240" w={2.6} />
        <path d="M0 228 H240 V234 H0 Z" fill={brass.base} />
        <Line d="M0 228 H240 M0 234 H240" w={1.4} />
        <Folds marks={[[70, 252, 84, 288, 2.2], [150, 254, 146, 290, 2.2], [40, 214, 60, 240, 1.8]]} colour={plum.s2} opacity={0.8} />
      </Body>
      <Shape d="M92 166 L122 196 L148 168 L140 160 L122 176 L106 156 Z" fill={cream.base} ink={2.8} />
      <Shape d="M122 176 L122 196 L148 168 L140 160 Z" fill={cream.s1} />

      <Head
        uid={uid}
        flip={flip}
        detail={detail}
        tilt={1}
        below={<Locks steps={ginger} detail={detail} locks={[[88, 78, 72, 88, 74, 112, 12], [86, 92, 74, 106, 80, 124, 11]]} />}
        spec={{ tone, jaw: 0.9, chin: -1, age: 0.6, brow: { fill: ginger.s1, w: 4.6, lift: 3, angle: 0 }, iris: "#4a7a9a", lid: 0.15, nose: 1.25, cheek: 0.35, frown: -1.1, lips: 1.2, size: 1.02 }}
        above={
          <g>
            <Locks steps={ginger} detail={detail} locks={[[89, 74, 80, 82, 82, 102, 9], [152, 74, 160, 84, 154, 104, 8]]} />
            {/* the moustache: two big ginger curls */}
            <Locks
              steps={ginger}
              detail={detail}
              locks={[
                [123, 125, 106, 136, 88, 124, 13],
                [128, 125, 146, 136, 160, 122, 12],
                [122, 124, 104, 126, 84, 114, 9],
                [129, 124, 146, 126, 163, 112, 8],
              ]}
            />
            {/* the flat plum cap, tipped to one side, with a pale quill */}
            <Shape d="M84 50 Q62 30 48 -4 Q78 14 98 44 Z" fill={cream.base} ink={2.8} />
            <Line d="M52 2 Q70 26 94 48" w={1.6} />
            {detail ? <Line d="M62 14 L60 8 M70 24 L78 22 M76 31 L70 30 M82 36 L90 33" w={1.3} /> : null}
            <Shape d="M80 78 Q66 70 68 54 Q80 32 122 28 Q164 32 168 54 Q168 70 156 78 Q120 60 80 78 Z" fill={plum.base} ink={3.4} />
            <Shade flip={flip}>
              <Shape d="M132 30 Q164 34 168 54 Q168 70 156 78 Q146 72 138 69 Q146 50 132 30 Z" fill={plum.s2} />
            </Shade>
            <Shape d="M72 56 Q86 38 112 34 Q92 44 84 60 Z" fill={plum.hi} opacity="0.85" />
            <Shape d="M80 78 Q120 56 156 78 L154 84 Q120 66 82 84 Z" fill={plum.s1} ink={2} />
            <Line d="M94 62 Q98 50 110 44 M136 60 Q134 48 124 42" w={1.8} colour={plum.s2} />
          </g>
        }
      />

      {/* near arm and hand on the brass horn, far arm at the hip */}
      <Limb pts={[[44, 200, 34], [36, 250, 28], [78, 240, 20]]} steps={plum} flip={flip} detail={detail} />
      <path d="M70 240 Q120 252 186 226" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <path d="M70 240 Q120 252 186 226" fill="none" stroke={brass.base} strokeWidth="8.4" strokeLinecap="round" />
      <path d="M72 237 Q120 248 184 223" fill="none" stroke="#fff6d8" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
      <path d="M72 244 Q120 256 186 230" fill="none" stroke={brass.s1} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M180 220 Q196 190 206 168 L236 196 Q222 214 192 232 Z" fill={brass.base} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M206 168 L236 196 Q222 214 214 220 Q224 196 206 168 Z" fill={brass.s1} />
      <path d="M186 214 Q196 192 204 176" stroke="#fff6d8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <ellipse cx="222" cy="182" rx="21" ry="7" transform="rotate(46 222 182)" fill="#2a1608" stroke={INK} strokeWidth="2.6" />
      <GripHand x={92} y={238} tone={tone} detail={detail} rot={80} s={1} flip={flip} />
      <Limb pts={[[200, 202, 28], [214, 250, 24]]} steps={{ base: plum.s1, s1: plum.s2, s2: plum.s2, hi: plum.base }} flip={flip} detail={false} folds={false} />
    </g>
  );
}

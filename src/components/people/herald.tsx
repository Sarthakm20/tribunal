import { Brow, Clip, Eye, FaceBase, Hand, INK, Line, Neck, Nose, Shape, Sleeve, faceShape, toneOf, type PersonProps } from "./parts";
import { Torso } from "./torso";
import { darken, lighten } from "../colour";

/**
 * The Herald: a cheerful man of about fifty. Round face, a big ginger
 * moustache, a flat plum cap with a quill, a plum and cream quartered tabard
 * and a brass horn.
 */
export function Herald({ uid, detail }: PersonProps) {
  const tone = toneOf("#e2a583");
  const plum = "#6b2a58";
  const cream = "#eadcb4";
  const ginger = "#c4601c";
  const brass = "#d9a940";
  const face = faceShape({ halfW: 41, cheek: 96, jw: 32, jy: 132, cw: 11, chin: 152 });
  const body = "M12 296 L20 216 Q28 178 72 168 L104 162 L136 162 L168 168 Q212 178 220 216 L228 296 Z";
  const tab = `${uid}-tab`;
  return (
    <g>
      {/* quartered tabard */}
      <Torso uid={uid} d={body} base={plum} rimD="M150 168 Q204 176 214 216 L222 290" plain>
        <Clip id={tab} d={body} />
        <rect x="120" y="150" width="120" height="78" fill={cream} />
        <rect x="0" y="228" width="120" height="80" fill={cream} />
        <path d="M158 150 Q150 212 170 300 L270 300 L270 150 Z" fill="#000" opacity="0.2" />
        <path d="M18 214 Q38 180 82 168 Q60 200 54 300 L10 300 Z" fill="#fff" opacity="0.16" />
        <Line d="M120 164 V300 M0 228 H240" w={3} />
        <path d="M0 226 H240 V232 H0 Z" fill={brass} />
        <Line d="M0 226 H240 M0 232 H240" w={1.6} />
        {detail ? <Line d="M86 250 Q92 270 90 296 M150 252 Q154 272 152 296" w={1.8} colour="#00000055" /> : null}
      </Torso>
      <Sleeve d="M52 198 Q28 240 66 254" colour={plum} shade={darken(plum, 0.35)} light={lighten(plum, 0.2)} />
      {/* shirt collar and neck */}
      <Neck uid={uid} tone={tone} x={102} w={36} top={134} bottom={166} />
      <Shape d="M96 164 L120 190 L144 164 L136 158 L120 172 L104 158 Z" fill={cream} ink={3} />

      {/* the cap, ginger hair at the sides */}
      <FaceBase uid={uid} face={face} tone={tone} detail={detail} earY={104} />
      <Shape d="M82 66 Q70 84 80 112 Q86 96 91 74 Z" fill={ginger} ink={3} />
      <Shape d="M158 66 Q170 84 160 112 Q154 96 149 74 Z" fill={darken(ginger, 0.3)} ink={3} />
      <Shape d="M68 70 Q66 48 100 42 Q120 38 140 42 Q174 48 172 70 Q146 62 120 62 Q94 62 68 70 Z" fill={plum} ink={4} />
      <Shape d="M120 62 Q146 62 172 70 Q174 52 150 44 Q158 56 120 62 Z" fill={darken(plum, 0.35)} />
      <Shape d="M72 66 Q80 52 100 46 Q84 56 80 68 Z" fill={lighten(plum, 0.25)} />
      <Line d="M72 69 Q96 62 120 62 Q146 62 169 69" w={2} />
      <Shape d="M148 50 Q168 14 206 8 Q190 30 172 54 Z" fill={cream} ink={3} />
      <Line d="M150 50 Q176 24 204 10" w={1.8} />
      {detail ? <Line d="M170 36 L182 38 M176 28 L190 30 M162 44 L172 48" w={1.4} /> : null}

      {/* eyes: smiling, lower lids pushed up */}
      <Eye id={`${uid}-el`} cx={101} cy={95} side="l" w={16} h={8.4} lift={0.8} iris="#4a7a9a" detail={detail} />
      <Eye id={`${uid}-er`} cx={139} cy={95} side="r" w={16} h={8.4} lift={0.8} iris="#4a7a9a" detail={detail} />
      <path d="M90 99 Q101 105 112 99 Q101 101 90 99 Z" fill={tone.skin} />
      <path d="M128 99 Q139 105 150 99 Q139 101 128 99 Z" fill={tone.skin} />
      <Brow x1={113} y1={82} x2={90} y2={79} t={4} arch={3} fill={ginger} />
      <Brow x1={127} y1={82} x2={150} y2={79} t={4} arch={3} fill={darken(ginger, 0.2)} />
      <Nose cx={121} top={94} bottom={116} w={14} tone={tone} detail={detail} />
      {detail ? (
        <>
          <Shape d="M86 110 Q94 106 100 112 Q94 118 86 116 Z" fill="#e58a74" />
          <Shape d="M154 110 Q146 106 140 112 Q146 118 154 116 Z" fill="#c26e5c" />
        </>
      ) : null}

      {/* open, laughing mouth under the moustache */}
      <path d="M104 130 Q120 150 136 130 Q120 134 104 130 Z" fill="#3a0f14" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M107 131 Q120 135 133 131 L132 135 Q120 138 108 135 Z" fill="#f6f0e0" />
      <path d="M111 140 Q120 146 129 140 Q120 143 111 140 Z" fill="#c24a4a" />
      {/* the moustache: two big ginger curls */}
      <Shape
        d="M120 119 Q104 111 90 117 Q76 120 74 134 Q80 144 88 138 Q84 130 94 128 Q108 130 120 126 Q132 130 146 128 Q156 130 152 138 Q160 144 166 134 Q164 120 150 117 Q136 111 120 119 Z"
        fill={ginger}
        ink={3}
      />
      <Shape d="M120 119 Q136 111 150 117 Q164 120 166 134 Q160 124 148 122 Q134 120 120 126 Z" fill={darken(ginger, 0.3)} />
      <Shape d="M92 118 Q82 120 78 130 Q84 124 96 124 Z" fill={lighten(ginger, 0.3)} />
      {detail ? <Line d="M112 118 Q96 120 84 132 M128 118 Q144 120 156 132 M100 124 Q92 130 88 136" w={1.4} colour="#5a2a0c" /> : null}

      {/* left hand open in welcome, right hand on the horn */}
      <Hand x={66} y={254} tone={tone} detail={detail} rot={-18} />
      <Sleeve d="M188 198 Q216 236 178 244" colour={plum} shade={darken(plum, 0.35)} light={lighten(plum, 0.2)} />
      <path d="M172 244 Q214 248 216 214" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
      <path d="M172 244 Q214 248 216 214" fill="none" stroke={brass} strokeWidth="10" strokeLinecap="round" />
      <path d="M172 242 Q210 246 213 214" fill="none" stroke={lighten(brass, 0.5)} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M206 214 Q202 190 198 176 L234 168 Q228 190 226 214 Z" fill={brass} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M226 214 Q228 190 234 168 L222 170 Q220 192 218 214 Z" fill={darken(brass, 0.3)} />
      <path d="M200 182 L206 214" stroke={lighten(brass, 0.5)} strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="216" cy="172" rx="19" ry="5.5" transform="rotate(-10 216 172)" fill="#2a1608" stroke={INK} strokeWidth="2.6" />
      <Hand x={182} y={244} tone={tone} detail={detail} rot={-10} />
    </g>
  );
}

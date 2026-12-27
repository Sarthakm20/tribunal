import { useId } from "react";
import { portraitAssets } from "./portrait-assets";
import type { FigureKey } from "./figure";

// Original ink-and-colour portraits for the four advocates. Drawn in a
// common coordinate system so the stage, chips and seats share the same art.
const palettes = {
  "jon-snow": { skin:"#c99679", shade:"#865a51", hair:"#211e29", light:"#514650", coat:"#34434d", trim:"#89969b", bg:"#465d70" },
  "tyrion-lannister": { skin:"#d5a180", shade:"#995d50", hair:"#9c794e", light:"#d2b583", coat:"#632e35", trim:"#d6ac62", bg:"#674343" },
  "daenerys-targaryen": { skin:"#edc4a8", shade:"#b77f79", hair:"#e8dfcf", light:"#fff4df", coat:"#542d39", trim:"#b78d67", bg:"#655565" },
  "grey-worm": { skin:"#87563f", shade:"#57382f", hair:"#201d23", light:"#44343a", coat:"#5c3435", trim:"#b89259", bg:"#574c42" },
} as const;
export function Portrait({who}: {who: FigureKey}) {
  const id=useId().replace(/:/g,"");
  if (!(who in palettes)) return null;
  if (portraitAssets[who]) {
    return <g>
      <image href={`/portraits/${who}.jpg`} x={who === "jon-snow" ? -135 : 0}
        y={who === "jon-snow" ? -20 : 0} width={who === "jon-snow" ? 380 : 240}
        height={who === "jon-snow" ? 311 : 280} preserveAspectRatio="xMidYMid slice" />
    </g>;
  }
  const p=palettes[who as keyof typeof palettes];
  const d=who==="daenerys-targaryen", j=who==="jon-snow", t=who==="tyrion-lannister", g=who==="grey-worm";
  return <g>
    <defs>
      <linearGradient id={id+"bg"} x2="1" y2="1"><stop stopColor={p.bg}/><stop offset="1" stopColor="#161923"/></linearGradient>
      <linearGradient id={id+"skin"} x2="1" y2=".8"><stop stopColor={p.skin}/><stop offset=".55" stopColor={p.skin}/><stop offset="1" stopColor={p.shade}/></linearGradient>
      <pattern id={id+"hatch"} width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#171923" strokeWidth=".7" opacity=".35"/></pattern>
    </defs>
    <rect width="240" height="280" fill={`url(#${id}bg)`}/>
    <g fill="none" stroke={p.trim} opacity=".35"><circle cx="120" cy="96" r="78"/><circle cx="120" cy="96" r="70"/><path d="M0 90H240 M120 0V190 M20 0L220 190 M220 0L20 190"/></g>
    <g stroke="#1c1921" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      {(d||j||t) && <path d={d?"M66 58 Q60 22 110 19 Q163 12 177 63 L193 207 Q175 236 152 220 L76 232 Q49 218 57 181Z":j?"M65 72 Q60 24 108 23 Q168 13 176 72 L185 153 157 184 75 173 52 148Z":"M65 68 Q61 24 112 26 Q169 20 177 71 L168 140 71 142Z"} fill={p.hair}/>}
      <path d="M88 139 L84 177 50 191 Q18 207 7 280 H233 Q222 207 190 191 L155 175 151 138Z" fill={p.coat}/>
      <path d="M89 142 L87 179 119 207 155 177 150 139Z" fill={p.shade}/>
      <path d="M72 81 Q54 75 62 108 Q66 119 76 118 M166 80 Q185 77 178 105 Q174 118 164 117" fill={p.skin}/>
      <path d={t?"M72 62 Q78 37 120 38 Q159 37 169 65 L165 122 Q160 151 128 163 Q103 165 81 143 L72 112Z":"M71 65 Q80 37 120 37 Q157 37 170 66 L165 121 Q159 147 128 164 Q113 168 96 153 L78 130Z"} fill={`url(#${id}skin)`}/>
      <path d="M150 67 L166 79 159 110 165 121 148 144 126 157 142 132 140 118 149 103Z" fill={p.shade} stroke="none"/>
      <path d="M77 99 L87 110 99 112 88 119 80 114Z M126 99 L135 109 128 117 118 114Z" fill={p.shade} stroke="none" opacity=".7"/>
      <path d="M80 84 Q93 76 108 84 M130 83 Q146 75 158 84" fill="none" stroke={p.hair} strokeWidth={d?3:5}/>
      <path d="M81 92 Q93 84 107 92 Q94 100 81 92Z M130 92 Q144 84 157 91 Q144 99 130 92Z" fill="#f4e6d4" strokeWidth="1.7"/>
      <circle cx="96" cy="92" r="4.5" fill={d?"#688fa0":j?"#586773":"#544236"}/><circle cx="143" cy="91" r="4.5" fill={d?"#688fa0":j?"#586773":"#544236"}/>
      <path d="M117 88 L110 113 Q117 119 127 113 M103 133 Q118 127 137 132 Q122 140 105 135" fill="none" strokeWidth="2"/>
      {t && <><path d="M79 111 L95 119 101 125 M85 101 L103 105 M132 104 L151 101 M90 141 Q115 158 145 143" fill="none" stroke={p.shade}/><path d="M74 67 Q64 34 99 25 Q134 13 162 37 L173 69 Q155 59 143 51 Q115 66 74 67Z" fill={p.hair}/></>}
      {j && <><path d="M66 82 Q60 47 77 35 Q90 16 125 26 Q156 20 174 51 L168 84 154 58 Q133 75 114 55 Q91 73 74 67Z" fill={p.hair}/><path d="M78 126 L92 139 104 142 118 138 133 140 150 133 164 122 Q162 153 129 166 Q99 166 78 140Z" fill={p.hair}/><path d="M87 44 Q100 28 119 34 M129 35 Q148 31 161 50 M94 148 L109 157 M130 154 L145 145" stroke={p.light} fill="none"/></>}
      {d && <><path d="M65 82 Q57 40 94 27 Q127 13 157 35 Q179 45 172 91 L158 65 Q133 59 121 42 Q99 64 76 64Z" fill={p.hair}/><path d="M73 57 Q91 34 117 32 M125 31 Q150 36 164 59 M66 95 Q55 142 69 181 M173 91 Q185 155 169 193" fill="none" stroke={p.light} strokeWidth="4"/><path d="M77 48 Q97 27 117 31 M130 34 Q153 42 164 61" fill="none" stroke={p.shade} strokeWidth="2"/></>}
      {g && <><path d="M72 69 Q68 32 103 27 Q150 17 169 52 L170 68 Q120 48 72 69Z" fill={p.hair}/><path d="M82 123 L100 140 122 145 146 136 158 121 Q157 151 127 160 Q100 159 82 137Z" fill={p.hair}/><path d="M78 77 L103 72 M134 72 L159 76" stroke={p.shade} fill="none"/></>}
      <path d="M83 174 L119 204 155 174 181 189 145 223 119 210 94 224 58 190Z" fill={p.trim}/>
      <path d="M50 194 L91 214 110 280 H12Z M190 194 L149 214 130 280 H229Z" fill={p.coat}/>
      <path d="M51 202 L87 221 101 280 M188 202 L153 221 139 280" fill="none" stroke={p.trim} strokeWidth="3"/>
      <path d="M25 235 L72 252 M17 251 L78 270 M215 235 L168 252 M223 251 L162 270" fill="none" stroke={p.trim} opacity=".6"/>
      <path d="M109 218 L120 226 131 218 129 280 H111Z" fill={p.shade}/>
      <circle cx="120" cy="219" r="7" fill={p.trim}/>
    </g>
    <path d="M145 104 L162 100 157 125 145 139 138 131Z M15 222 L46 201 66 229 79 280 H9Z" fill={`url(#${id}hatch)`}/>
  </g>;
}

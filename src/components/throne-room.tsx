/**
 * The throne room, drawn in code (decision 0013). Original art: a plain carved
 * stone throne, columns, arched windows and banners that carry only the app's
 * own seal (a diamond inside a circle). Nothing here is modelled on the TV
 * series: no throne of blades, no beast, no house emblem.
 *
 * Two drawings share these parts: the hall behind the home page, and the
 * opening scene of the introduction. `RoomBackdrop` is drawn in a 800 x 450
 * box and `Throne` in a 600 x 300 box.
 */

const GOLD = "#e8c77a";

/** Column positions in perspective, near to far: depth 0 is the nearest. */
const COLUMN_DEPTHS = [0, 0.42, 0.72] as const;

function column(depth: number) {
  const spread = 380 * (1 - depth * 0.8);
  return {
    left: 400 - spread,
    right: 400 + spread,
    width: 54 * (1 - depth * 0.7),
    top: depth * 60,
    base: 450 - 150 * depth * 1.2,
  };
}

function Column({ cx, c, fill }: { cx: number; c: ReturnType<typeof column>; fill: string }) {
  const x = cx - c.width / 2;
  const cap = 14 * (1 - (c.top / 60) * 0.3);
  return (
    <g>
      <rect x={x} y={c.top} width={c.width} height={c.base - c.top} fill={fill} />
      <rect x={x - c.width * 0.14} y={c.top} width={c.width * 1.28} height={cap} rx="2" fill="#5a4936" />
      <rect x={x - c.width * 0.14} y={c.base - cap} width={c.width * 1.28} height={cap} rx="2" fill="#3a2d20" />
      <rect x={x} y={c.top + cap} width={c.width * 0.12} height={c.base - c.top - 2 * cap} fill="#e8c77a" opacity="0.1" />
    </g>
  );
}

function Window({ cx, w, top, bottom, p }: { cx: number; w: number; top: number; bottom: number; p: string }) {
  const l = cx - w / 2;
  const r = cx + w / 2;
  const arch = w / 2;
  const sill = `M${l} ${bottom} V${top + arch} Q${l} ${top} ${cx} ${top} Q${r} ${top} ${r} ${top + arch} V${bottom} Z`;
  const pad = 4;
  const inner = `M${l + pad} ${bottom} V${top + arch} Q${l + pad} ${top + pad} ${cx} ${top + pad} Q${r - pad} ${top + pad} ${r - pad} ${top + arch} V${bottom} Z`;
  return (
    <g>
      <path d={sill} fill="#2a2118" stroke="#6b5a40" strokeWidth="1.5" />
      <path d={inner} fill={`url(#${p}-sky)`} />
      <circle cx={cx + w * 0.12} cy={top + arch * 1.1} r={w * 0.12} fill="#efe2bf" opacity="0.8" />
      <path
        d={`M${cx} ${top + pad} V${bottom} M${l + pad} ${top + (bottom - top) * 0.45} H${r - pad} M${l + pad} ${top + (bottom - top) * 0.72} H${r - pad}`}
        stroke="#2a2118"
        strokeWidth="3"
        fill="none"
      />
    </g>
  );
}

function Banner({ cx, p }: { cx: number; p: string }) {
  const l = cx - 17;
  const r = cx + 17;
  return (
    <g>
      <rect x={cx - 24} y="-2" width="48" height="6" rx="2" fill="#6b5430" />
      <path d={`M${l} 4 H${r} V300 L${cx} 282 L${l} 300 Z`} fill={`url(#${p}-banner)`} stroke={GOLD} strokeWidth="2" strokeLinejoin="round" />
      <path d={`M${l + 5} 8 V286 M${r - 5} 8 V286`} stroke={GOLD} strokeWidth="1" opacity="0.45" />
      {/* the app's own seal: a diamond inside a circle */}
      <circle cx={cx} cy="225" r="11" fill="none" stroke={GOLD} strokeWidth="2" />
      <path d={`M${cx} 214 L${cx + 11} 225 L${cx} 236 L${cx - 11} 225 Z`} fill="none" stroke={GOLD} strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
}

/** Walls, columns, windows, banners and the floor. No throne. */
export function RoomBackdrop({ p, defs = true }: { p: string; defs?: boolean }) {
  const cols = COLUMN_DEPTHS.map(column);
  const floorLines: number[] = [];
  for (let x = -600; x <= 1400; x += 100) floorLines.push(x);
  return (
    <>
      {defs ? (
      <defs>
        <linearGradient id={`${p}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1510" />
          <stop offset="0.65" stopColor="#120c08" />
          <stop offset="1" stopColor="#0b0806" />
        </linearGradient>
        <radialGradient id={`${p}-backglow`} cx="0.5" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#f0be6e" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f0be6e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}-col`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a3b2a" />
          <stop offset="0.3" stopColor="#2e2418" />
          <stop offset="1" stopColor="#120c08" />
        </linearGradient>
        <linearGradient id={`${p}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#241a11" />
          <stop offset="1" stopColor="#0a0705" />
        </linearGradient>
        <linearGradient id={`${p}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3144" />
          <stop offset="0.6" stopColor="#171b27" />
          <stop offset="1" stopColor="#0c0e14" />
        </linearGradient>
        <linearGradient id={`${p}-banner`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a2a22" />
          <stop offset="1" stopColor="#47110f" />
        </linearGradient>
        <radialGradient id={`${p}-pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f6b94a" stopOpacity="0.32" />
          <stop offset="1" stopColor="#f6b94a" stopOpacity="0" />
        </radialGradient>
      </defs>
      ) : null}

      <rect width="800" height="450" fill={`url(#${p}-wall)`} />
      <rect width="800" height="450" fill={`url(#${p}-backglow)`} />
      {/* a band of stone courses on the back wall */}
      <g stroke="#000" strokeOpacity="0.25" strokeWidth="2">
        {[60, 120, 180, 240].map((y) => (
          <path key={y} d={`M0 ${y} H800`} />
        ))}
      </g>

      {/* the floor, with tile lines running to the far end of the hall */}
      <path d="M0 300 H800 V450 H0 Z" fill={`url(#${p}-floor)`} />
      <g stroke="#000" strokeOpacity="0.4" strokeWidth="1.5" fill="none">
        {floorLines.map((x) => (
          <path key={x} d={`M400 300 L${x} 450`} />
        ))}
        {[310, 324, 344, 372, 412].map((y) => (
          <path key={y} d={`M0 ${y} H800`} />
        ))}
      </g>

      {/* tall arched windows on both sides, with light falling on the floor */}
      <Window cx={196} w={30} top={90} bottom={250} p={p} />
      <Window cx={604} w={30} top={90} bottom={250} p={p} />
      <Window cx={88} w={46} top={50} bottom={280} p={p} />
      <Window cx={712} w={46} top={50} bottom={280} p={p} />
      <g fill={GOLD} opacity="0.09">
        <path d="M66 300 H110 L215 450 H40 Z" />
        <path d="M734 300 H690 L585 450 H760 Z" />
      </g>

      {/* rows of columns, far ones first */}
      {[...cols].reverse().map((c, i) => (
        <g key={i}>
          <Column cx={c.left} c={c} fill={`url(#${p}-col)`} />
          <g transform="translate(800 0) scale(-1 1)">
            <Column cx={c.left} c={c} fill={`url(#${p}-col)`} />
          </g>
        </g>
      ))}

      <Banner cx={300} p={p} />
      <Banner cx={500} p={p} />

      {/* soft light on the floor */}
      <ellipse cx="400" cy="345" rx="300" ry="46" fill={`url(#${p}-pool)`} />
      <ellipse cx="400" cy="420" rx="360" ry="40" fill={`url(#${p}-pool)`} opacity="0.7" />
    </>
  );
}

function CandleStand({ cx, p }: { cx: number; p: string }) {
  return (
    <g>
      <ellipse className="flicker" cx={cx} cy="136" rx="40" ry="34" fill={`url(#${p}-halo)`} opacity="0.9" />
      <path d={`M${cx - 3} 160 H${cx + 3} V268 H${cx - 3} Z`} fill="#4a3a28" />
      <path d={`M${cx - 14} 268 H${cx + 14} L${cx + 20} 278 H${cx - 20} Z`} fill="#3a2d1f" stroke="#6b5430" strokeWidth="1.5" />
      <path d={`M${cx - 20} 150 H${cx + 20} L${cx + 14} 162 H${cx - 14} Z`} fill="#6b5430" stroke={GOLD} strokeWidth="1" strokeOpacity="0.5" />
      {[-11, 0, 11].map((dx) => (
        <g key={dx}>
          <rect x={cx + dx - 3} y="128" width="6" height="22" rx="1" fill="#f2e3bd" />
          <path
            className="flame flicker"
            d={`M${cx + dx} 112 Q${cx + dx + 5} 121 ${cx + dx} 129 Q${cx + dx - 5} 121 ${cx + dx} 112 Z`}
            fill={`url(#${p}-flame)`}
          />
        </g>
      ))}
    </g>
  );
}

/** The dais, the empty throne and the candle stands. Centred at x = 300. */
export function Throne({ p }: { p: string }) {
  const top = "#5b4a38";
  const front = "#2b2017";
  const lip = { stroke: GOLD, strokeOpacity: 0.3, strokeWidth: 1.5 };
  return (
    <>
      <defs>
        <linearGradient id={`${p}-stone`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a6850" />
          <stop offset="0.35" stopColor="#5a4a38" />
          <stop offset="1" stopColor="#2a2016" />
        </linearGradient>
        <linearGradient id={`${p}-stonepanel`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4e4130" />
          <stop offset="1" stopColor="#241b13" />
        </linearGradient>
        <linearGradient id={`${p}-cushion`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a2420" />
          <stop offset="1" stopColor="#4a100e" />
        </linearGradient>
        <radialGradient id={`${p}-flame`} cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.5" stopColor="#f6b94a" />
          <stop offset="1" stopColor="#e07a1f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${p}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f6b94a" stopOpacity="0.32" />
          <stop offset="1" stopColor="#f6b94a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the wide stepped dais: three steps, each with a top and a front */}
      <path d="M25 284 H575 V300 H25 Z" fill={front} />
      <path d="M62 272 H538 L575 284 H25 Z" fill={top} />
      <path d="M62 252 H538 V272 H62 Z" fill={front} />
      <path d="M100 236 H500 L538 252 H62 Z" fill={top} />
      <path d="M100 214 H500 V236 H100 Z" fill={front} />
      <path d="M122 188 H478 L500 214 H100 Z" fill={top} />
      <g fill="none" {...lip}>
        <path d="M25 284 H575 M62 272 H538 M62 252 H538 M100 236 H500 M100 214 H500" />
      </g>
      {/* a dark red runner up the middle */}
      <path d="M278 188 H322 L346 300 H254 Z" fill="#5a1512" opacity="0.9" />
      <path d="M278 188 L254 300 M322 188 L346 300" stroke={GOLD} strokeOpacity="0.5" strokeWidth="1.5" />

      {/* the throne: plain carved stone, a high rounded back */}
      <path d="M238 176 H362 V208 H238 Z" fill={`url(#${p}-stone)`} stroke="#1a130d" strokeWidth="2" />
      <path d="M258 152 V62 Q258 8 300 8 Q342 8 342 62 V152 Z" fill={`url(#${p}-stone)`} stroke="#1a130d" strokeWidth="2.5" />
      <path d="M269 148 V64 Q269 21 300 21 Q331 21 331 64 V148 Z" fill={`url(#${p}-stonepanel)`} stroke="#8a7658" strokeOpacity="0.5" strokeWidth="1.5" />
      <path d="M262 150 V64 M338 150 V64" stroke="#8a7658" strokeOpacity="0.3" strokeWidth="2" />
      {/* a carved ring of seven dots */}
      <circle cx="300" cy="66" r="26" fill="none" stroke="#8a7658" strokeOpacity="0.55" strokeWidth="2" />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
        return (
          <circle
            key={i}
            cx={300 + Math.cos(a) * 18}
            cy={66 + Math.sin(a) * 18}
            r="3.6"
            fill="#17100a"
            stroke="#9a8666"
            strokeOpacity="0.7"
            strokeWidth="1"
          />
        );
      })}
      <path d="M232 140 H258 V190 H232 Z M342 140 H368 V190 H342 Z" fill={`url(#${p}-stone)`} stroke="#1a130d" strokeWidth="2" strokeLinejoin="round" />
      <path d="M232 140 Q245 132 258 140 M342 140 Q355 132 368 140" fill="none" stroke="#8a7658" strokeOpacity="0.5" strokeWidth="2" />
      <rect x="262" y="148" width="76" height="24" rx="7" fill={`url(#${p}-cushion)`} stroke={GOLD} strokeOpacity="0.6" strokeWidth="1.5" />
      <path d="M270 156 H330" stroke="#c0504a" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />

      <CandleStand cx={36} p={p} />
      <CandleStand cx={564} p={p} />
    </>
  );
}

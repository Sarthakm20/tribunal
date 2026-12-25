import { darken, lighten } from "./colour";

/**
 * Arms, hands and held objects for the court's officers (decision 0013).
 * Original abstract heraldry: a round shield, an open book, a sun on a
 * staff, a spear, a horn. The three judges share one pose, hands folded.
 */

export type Emblem =
  | "horn"
  | "shield"
  | "book"
  | "sun"
  | "spear"
  | "plumb"
  | "balance"
  | "ring";

const SKIN = "#cbab88";
const SKIN_SHADE = "#80614a";

type Pose = {
  /** Sleeve centre lines, from the shoulder to the hand. */
  left: string;
  right: string;
  hands: ReadonlyArray<readonly [number, number]>;
};

/** One pose for all three judges, so none looks better than another. */
const JUDGE_POSE: Pose = {
  left: "M66 186 Q44 244 110 240",
  right: "M174 186 Q196 244 130 240",
  hands: [
    [111, 240],
    [129, 240],
  ],
};

export const POSES: Record<Emblem, Pose> = {
  shield: {
    left: "M66 186 Q46 214 100 210",
    right: "M174 186 Q194 214 140 210",
    hands: [
      [102, 209],
      [138, 209],
    ],
  },
  book: {
    left: "M66 186 Q44 240 92 240",
    right: "M174 186 Q196 240 148 240",
    hands: [
      [92, 238],
      [148, 238],
    ],
  },
  sun: {
    left: "M66 186 Q58 252 172 248",
    right: "M174 186 Q202 212 176 226",
    hands: [
      [172, 248],
      [176, 226],
    ],
  },
  spear: {
    left: "M66 186 Q40 210 64 226",
    right: "M174 186 Q182 254 68 248",
    hands: [
      [64, 226],
      [68, 248],
    ],
  },
  horn: {
    left: "M66 186 Q44 240 98 238",
    right: "M174 186 Q198 226 140 216",
    hands: [
      [98, 238],
      [140, 216],
    ],
  },
  plumb: JUDGE_POSE,
  balance: JUDGE_POSE,
  ring: JUDGE_POSE,
};

export function Sleeve({ d, robe }: { d: string; robe: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={darken(robe, 0.55)} strokeWidth="30" />
      <path d={d} stroke={robe} strokeWidth="25" />
      <path
        d={d}
        stroke={lighten(robe, 0.22)}
        strokeWidth="5"
        opacity="0.35"
        transform="translate(-4 -3)"
      />
    </g>
  );
}

/** A cuff in the trim colour with a simple hand on it. */
export function Hand({
  x,
  y,
  trim,
  detail,
}: {
  x: number;
  y: number;
  trim: string;
  detail: boolean;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="12.5"
        fill={darken(trim, 0.25)}
        stroke={darken(trim, 0.55)}
        strokeWidth="1.5"
      />
      <ellipse
        cx={x}
        cy={y}
        rx="9"
        ry="8"
        fill={SKIN}
        stroke={SKIN_SHADE}
        strokeWidth="1.5"
      />
      {detail ? (
        <path
          d={`M${x - 4} ${y - 3} v6 M${x} ${y - 4} v8 M${x + 4} ${y - 3} v6`}
          stroke={SKIN_SHADE}
          strokeWidth="1"
          opacity="0.7"
          fill="none"
        />
      ) : null}
    </g>
  );
}

type Colours = { robe: string; trim: string };

/** The held object, drawn between the sleeves and the hands. */
export function Prop({ kind, robe, trim }: { kind: Emblem } & Colours) {
  const line = {
    fill: "none",
    stroke: trim,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (kind) {
    case "shield":
      return (
        <g>
          <circle cx="120" cy="230" r="29" fill={darken(robe, 0.5)} stroke={trim} strokeWidth="4" />
          <circle cx="120" cy="230" r="20" {...line} strokeWidth="2" opacity="0.8" />
          <circle cx="120" cy="230" r="6" fill={trim} />
          <path d="M120 211 V223 M120 237 V249 M101 230 H113 M127 230 H139" {...line} strokeWidth="2" opacity="0.6" />
        </g>
      );
    case "book":
      return (
        <g>
          <path
            d="M86 208 L86 241 Q104 236 120 243 Q136 236 154 241 L154 208"
            fill="none"
            stroke={darken(robe, 0.5)}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M120 211 Q104 203 88 208 L88 238 Q104 233 120 240 Z" fill="#e8dcc0" stroke={trim} strokeWidth="2.5" />
          <path d="M120 211 Q136 203 152 208 L152 238 Q136 233 120 240 Z" fill="#dccfae" stroke={trim} strokeWidth="2.5" />
          <path d="M96 215 H112 M96 222 H112 M96 229 H110 M128 215 H144 M128 222 H144 M128 229 H142" stroke="#6b5a40" strokeWidth="1.5" opacity="0.8" />
        </g>
      );
    case "sun":
      return (
        <g>
          <path d="M176 184 V286" stroke="#5a3d1c" strokeWidth="5" strokeLinecap="round" />
          <path d="M174.5 190 V284" stroke={trim} strokeWidth="1.2" opacity="0.5" />
          <g stroke={trim} strokeWidth="3" strokeLinecap="round">
            <path d="M176 148 V153 M176 191 V196 M154 172 H159 M193 172 H198 M160 156 L164 160 M188 184 L192 188 M192 156 L188 160 M164 184 L160 188" />
          </g>
          <circle cx="176" cy="172" r="13" fill={trim} stroke={darken(trim, 0.4)} strokeWidth="2" />
          <circle cx="176" cy="172" r="7" fill="none" stroke={darken(trim, 0.35)} strokeWidth="1.5" />
        </g>
      );
    case "spear":
      return (
        <g>
          <path d="M64 70 V286" stroke="#5a4a38" strokeWidth="5" strokeLinecap="round" />
          <path d="M62.5 76 V284" stroke={trim} strokeWidth="1.2" opacity="0.45" />
          <path d="M64 36 L73 64 L64 72 L55 64 Z" fill={trim} stroke={darken(trim, 0.5)} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M64 42 V66" stroke={darken(trim, 0.5)} strokeWidth="1.2" />
          <path d="M57 74 H71" stroke={trim} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "horn":
      return (
        <g>
          <path
            d="M92 244 C96 222 120 206 150 200 L164 191 L172 207 L152 215 C132 221 114 232 106 250 Z"
            fill={trim}
            fillOpacity="0.92"
            stroke={darken(trim, 0.5)}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="168" cy="199" rx="5" ry="12" transform="rotate(-28 168 199)" fill="#2a1a0a" />
          <path d="M116 226 L126 237 M134 214 L138 226" stroke={darken(trim, 0.5)} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "plumb":
      return (
        <JudgeBrooch trim={trim}>
          <path d="M106 196 H134 M120 196 V222" {...line} strokeWidth="3" />
          <path d="M120 236 L112 222 H128 Z" {...line} strokeWidth="3" fill={trim} />
        </JudgeBrooch>
      );
    case "balance":
      return (
        <JudgeBrooch trim={trim}>
          <path d="M120 196 V230 M108 230 H132 M98 205 H142" {...line} strokeWidth="3" />
          <path d="M98 205 L90 221 H106 Z M142 205 L134 221 H150 Z" {...line} strokeWidth="2" />
        </JudgeBrooch>
      );
    case "ring":
      return (
        <JudgeBrooch trim={trim}>
          <g fill={trim}>
            {Array.from({ length: 7 }, (_, i) => {
              const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
              return (
                <circle
                  key={i}
                  cx={120 + Math.cos(a) * 17}
                  cy={215 + Math.sin(a) * 17}
                  r="3.6"
                />
              );
            })}
          </g>
        </JudgeBrooch>
      );
  }
}

/** The judges' chest emblem: the same size and place for all three. */
function JudgeBrooch({ children }: { trim: string; children: React.ReactNode }) {
  return (
    <g transform="translate(120 198) scale(0.7) translate(-120 -214)">
      <circle cx="120" cy="214" r="26" fill="#000" opacity="0.28" />
      {children}
    </g>
  );
}

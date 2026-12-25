import type { ReactNode } from "react";

/**
 * The stone hall behind the home page: layered gradients, an arched window,
 * two columns and candles. Pure decoration (hidden from screen readers).
 * `dim` darkens the hall for the choice step.
 */
export function Hall({
  dim = false,
  children,
  className,
}: {
  dim?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`hall${className ? ` ${className}` : ""}`}>
      <div className="hall-art" aria-hidden="true">
        <div className="hall-wall" />
        <svg
          className="hall-window"
          viewBox="0 0 200 320"
          preserveAspectRatio="xMidYMax meet"
          focusable="false"
        >
          <defs>
            <linearGradient id="hall-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2a3144" />
              <stop offset="0.6" stopColor="#171b27" />
              <stop offset="1" stopColor="#0c0e14" />
            </linearGradient>
            <radialGradient id="hall-moon" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#f3e6c4" stopOpacity="0.9" />
              <stop offset="1" stopColor="#f3e6c4" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hall-frame" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#4a3d2d" />
              <stop offset="0.5" stopColor="#2a2118" />
              <stop offset="1" stopColor="#15100b" />
            </linearGradient>
          </defs>
          <path
            d="M6 320 V118 Q6 8 100 8 Q194 8 194 118 V320 Z"
            fill="url(#hall-frame)"
          />
          <path
            d="M22 320 V120 Q22 24 100 24 Q178 24 178 120 V320 Z"
            fill="url(#hall-sky)"
          />
          <circle cx="132" cy="74" r="34" fill="url(#hall-moon)" />
          <circle cx="132" cy="74" r="9" fill="#efe2bf" opacity="0.85" />
          <g stroke="#2a2118" strokeWidth="5" fill="none">
            <path d="M100 24 V320" />
            <path d="M22 150 H178" />
            <path d="M22 232 H178" />
          </g>
          <g stroke="#6b5a40" strokeWidth="1.5" fill="none" opacity="0.7">
            <path d="M22 320 V120 Q22 24 100 24 Q178 24 178 120 V320" />
          </g>
        </svg>

        <div className="hall-column hall-column-left">
          <span className="hall-capital" />
          <span className="hall-base" />
        </div>
        <div className="hall-column hall-column-right">
          <span className="hall-capital" />
          <span className="hall-base" />
        </div>

        <div className="hall-floor" />
        <div className="hall-glow" />
        <Candle side="left" />
        <Candle side="right" />
        <div className={`hall-shade${dim ? " hall-shade-on" : ""}`} />
      </div>
      {children}
    </div>
  );
}

function Candle({ side }: { side: "left" | "right" }) {
  return (
    <svg
      className={`hall-candle hall-candle-${side}`}
      viewBox="0 0 40 120"
      focusable="false"
    >
      <defs>
        <linearGradient id={`wax-${side}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2e3bd" />
          <stop offset="1" stopColor="#a8946a" />
        </linearGradient>
        <radialGradient id={`flame-${side}`} cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.5" stopColor="#f6b94a" />
          <stop offset="1" stopColor="#e07a1f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="candle-halo flicker" cx="20" cy="30" rx="18" ry="24" fill={`url(#flame-${side})`} opacity="0.5" />
      <path className="candle-flame flicker" d="M20 14 Q27 26 20 36 Q13 26 20 14 Z" fill={`url(#flame-${side})`} />
      <rect x="14" y="38" width="12" height="62" rx="2" fill={`url(#wax-${side})`} />
      <path d="M8 100 H32 L28 112 H12 Z" fill="#6b5430" />
      <path d="M12 112 H28 V118 H12 Z" fill="#3d2f1b" />
    </svg>
  );
}

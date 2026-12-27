import { artStyle } from "@/components/portrait";

const CAST = [
  "jon-snow",
  "tyrion-lannister",
  "daenerys-targaryen",
  "grey-worm",
] as const;

/** Torches in the throne room art (1672 x 941), for the firelight. */
const THRONE_FIRES = [
  { x: 112, y: 440 },
  { x: 1572, y: 440 },
] as const;

/** Torches in the courtroom art (1672 x 941). */
const COURT_FIRES = [
  { x: 52, y: 230 },
  { x: 1622, y: 230 },
] as const;

/** Embers rising from each torch: horizontal offset and delay in seconds. */
const EMBERS = [
  [-18, 0],
  [6, 1.1],
  [22, 2.3],
  [-6, 3.2],
  [14, 4.4],
] as const;

function Fires({
  fires,
  id,
}: {
  fires: readonly { x: number; y: number }[];
  id: string;
}) {
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#ff7a1a" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {fires.map((f) => (
        <g key={f.x}>
          <circle
            className="film-glow"
            cx={f.x}
            cy={f.y}
            r="190"
            fill={`url(#${id})`}
          />
          {EMBERS.map(([dx, delay]) => (
            <circle
              key={dx}
              className="film-ember"
              cx={f.x + dx}
              cy={f.y - 40}
              r="3"
              fill="#ffc46b"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </g>
      ))}
    </>
  );
}

/**
 * The Judgment Day cover, played like a short film: the owner's throne room
 * art with firelight and a slow push in, a cross-fade to the court and its
 * three judges, then the four advocates, and back to the throne. CSS moves
 * opacity and transform only, and the film holds on the throne room when the
 * reader prefers reduced motion. Pure decoration.
 */
export function EntranceArt() {
  return (
    <div className="film">
      <div className="film-slide film-throne">
        <svg
          viewBox="0 0 1672 941"
          preserveAspectRatio="xMidYMid slice"
          className="film-svg"
        >
          <image href="/art/throne-room.webp" width="1672" height="941" />
          <Fires fires={THRONE_FIRES} id="film-fire-throne" />
        </svg>
      </div>
      <div className="film-slide film-court">
        <svg
          viewBox="0 0 1672 941"
          preserveAspectRatio="xMidYMid slice"
          className="film-svg"
        >
          <image href="/art/courtroom.webp" width="1672" height="941" />
          <Fires fires={COURT_FIRES} id="film-fire-court" />
        </svg>
      </div>
      <div className="film-slide film-cast">
        <div className="film-cast-row">
          {CAST.map((who) => (
            <span key={who} className="film-cast-face" style={artStyle(who)} />
          ))}
        </div>
      </div>
      <div className="film-vignette" />
    </div>
  );
}

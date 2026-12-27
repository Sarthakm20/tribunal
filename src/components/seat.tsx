import { Figure, type FigureKey, type FigureState } from "@/components/figure";
import { artStyle, hasPortrait } from "@/components/portrait";

/**
 * A hanging sign: "For Jon Snow". The name always comes from the roster
 * (decision 0013), never from typed text.
 */
export function Sign({ name }: { name: string }) {
  return (
    <div className="sign">
      <span className="sign-chain" aria-hidden="true" />
      <span className="sign-chain" aria-hidden="true" />
      <p className="sign-board">For {name}</p>
    </div>
  );
}

/**
 * A carved seat for an advocate: the figure, large, in an arched alcove,
 * under a hanging sign. Defence and prosecution use the same seat; only the
 * light falls from opposite sides, so the two sides mirror each other.
 */
export function Seat({
  who,
  name,
  side,
  state,
}: {
  who: FigureKey;
  name: string;
  side: "defence" | "prosecution";
  state: FigureState;
}) {
  return (
    <div className={`seat seat-${side}`}>
      <Sign name={name} />
      <div
        className={hasPortrait(who) ? "alcove alcove-art" : "alcove"}
        style={artStyle(who)}
      >
        {hasPortrait(who) ? (
          // The owner's art fills the arch.
          <span className={`alcove-portrait figure-${state}`} aria-hidden="true" />
        ) : (
          <Figure who={who} state={state} className="seat-figure" />
        )}
        <span className="alcove-ledge" aria-hidden="true" />
      </div>
    </div>
  );
}

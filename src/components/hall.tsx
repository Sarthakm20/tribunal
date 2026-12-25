import { useId, type ReactNode } from "react";
import { RoomBackdrop, Throne } from "@/components/throne-room";

/**
 * The throne room behind the home page (decision 0013): a stone hall with
 * columns in perspective, arched windows, two banners, a wide stepped dais,
 * an empty carved throne and candle stands. Pure decoration (hidden from
 * screen readers). `dim` darkens it for the choice step.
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
  const p = `hall${useId().replace(/:/g, "")}`;
  return (
    <div className={`hall${className ? ` ${className}` : ""}`}>
      <div className="hall-art" aria-hidden="true">
        <svg
          className="hall-room"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          <RoomBackdrop p={p} />
        </svg>
        <svg className="throne-art" viewBox="0 0 600 300" focusable="false">
          <Throne p={p} />
        </svg>
        <div className="hall-scrim" />
        <div className={`hall-shade${dim ? " hall-shade-on" : ""}`} />
      </div>
      {children}
    </div>
  );
}

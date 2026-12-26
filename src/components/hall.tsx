import { useId, type ReactNode } from "react";
import { Dock, JudgesBench, RoomBackdrop } from "@/components/throne-room";

/**
 * The court behind the home page (decisions 0013, 0014): a medieval court of
 * law with the judges' bench and its three empty chairs, the railed dock and
 * a small stone throne above. Pure decoration (hidden from screen readers).
 * `dim` darkens it for the choice step. `art` replaces the court drawing,
 * for the comic-cover entrance.
 */
export function Hall({
  dim = false,
  children,
  className,
  art,
}: {
  dim?: boolean;
  children?: ReactNode;
  className?: string;
  art?: ReactNode;
}) {
  const p = `hall${useId().replace(/:/g, "")}`;
  return (
    <div className={`hall${className ? ` ${className}` : ""}`}>
      <div className="hall-art" aria-hidden="true">
        {art ?? (
          <svg
            className="hall-room"
            viewBox="0 0 800 450"
            preserveAspectRatio="xMidYMid slice"
            focusable="false"
          >
            <RoomBackdrop p={p} />
            <JudgesBench />
            <Dock />
          </svg>
        )}
        <div className={`hall-shade${dim ? " hall-shade-on" : ""}`} />
      </div>
      {children}
    </div>
  );
}

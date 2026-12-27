import type { ReactNode } from "react";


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

  return (
    <div className={`hall${className ? ` ${className}` : ""}`}>
      <div className="hall-art" aria-hidden="true">
        {art ?? (
          <div className="hall-room courtroom-backdrop" />
        )}
        <div className={`hall-shade${dim ? " hall-shade-on" : ""}`} />
      </div>
      {children}
    </div>
  );
}

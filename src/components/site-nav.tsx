"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { HOME_EVENT, SKIP_EVENT, requestSkip } from "@/lib/view/site-nav";

/** The top bar: the name in the middle, the two links on the right. */
export function SiteNav() {
  const pathname = usePathname();
  const onHome = pathname === "/";

  function goHome(e: MouseEvent<HTMLAnchorElement>) {
    if (!onHome) return;
    e.preventDefault();
    window.dispatchEvent(new Event(HOME_EVENT));
  }

  function skipToCase(e: MouseEvent<HTMLAnchorElement>) {
    if (onHome) {
      e.preventDefault();
      window.dispatchEvent(new Event(SKIP_EVENT));
      return;
    }
    requestSkip();
  }

  return (
    <nav
      aria-label="Main"
      className="mx-auto grid h-[3.75rem] w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-x-6 px-4 sm:px-6"
    >
      {/* The title stands in the middle; the empty cell balances the links. */}
      <span aria-hidden="true" />
      <Link
        href="/"
        onClick={goHome}
        className="font-display text-accent text-3xl font-bold no-underline"
      >
        The Tribunal
      </Link>
      <span className="flex flex-wrap items-center justify-end gap-x-5 gap-y-0.5 justify-self-end text-right text-sm leading-tight sm:text-base">
        <Link href="/" onClick={skipToCase}>
          Skip to the case
        </Link>
        <Link href="/runs">Past runs</Link>
      </span>
    </nav>
  );
}

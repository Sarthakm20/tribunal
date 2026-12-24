import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Tribunal",
  description:
    "Four advocates argue a decision, then three judges each rule alone. Their verdicts are shown side by side and never combined.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to the content
        </a>
        <header className="border-border border-b">
          <nav
            aria-label="Main"
            className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6"
          >
            <Link href="/" className="font-semibold no-underline">
              The Tribunal
            </Link>
            <Link href="/runs">Past runs</Link>
          </nav>
        </header>
        <main
          id="main"
          className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6"
        >
          {children}
        </main>
      </body>
    </html>
  );
}

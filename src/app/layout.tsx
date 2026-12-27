import type { Metadata } from "next";
import { Alegreya, Grenze_Gotisch } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

const grenze = Grenze_Gotisch({
  subsets: ["latin"],
  variable: "--font-grenze",
  display: "swap",
});

const alegreya = Alegreya({
  subsets: ["latin"],
  variable: "--font-alegreya",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Tribunal",
  description:
    "Four advocates argue a decision, then three judges each rule alone. Their verdicts are shown side by side and never combined.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${grenze.variable} ${alegreya.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to the content
        </a>
        <header className="border-border border-b bg-black/40">
          <nav
            aria-label="Main"
            className="mx-auto grid h-[3.75rem] w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-x-6 px-4 sm:px-6"
          >
            {/* The title stands in the middle; the empty cell balances the link. */}
            <span aria-hidden="true" />
            <Link
              href="/"
              className="font-display text-accent text-3xl font-bold no-underline"
            >
              The Tribunal
            </Link>
            <Link href="/runs" className="justify-self-end">
              Past runs
            </Link>
          </nav>
        </header>
        <main id="main" className="flex w-full flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}

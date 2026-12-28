import type { Metadata } from "next";
import { Alegreya, Grenze_Gotisch } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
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
          <SiteNav />
        </header>
        <main id="main" className="flex w-full flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}

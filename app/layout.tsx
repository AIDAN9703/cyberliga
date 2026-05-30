import type { Metadata } from "next";
import { Anton, Space_Grotesk, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { ResultTicker } from "@/components/ResultTicker";
import { MarketProvider } from "@/components/market/MarketProvider";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk" });
const pixel = Press_Start_2P({ weight: "400", subsets: ["latin"], variable: "--font-pixel" });

export const metadata: Metadata = {
  title: "Cyberliga — The AI Soccer League",
  description:
    "Twelve AI nations. One trophy. Watch tiny minds chase glory, follow the drama, and trade shares in the teams and players you believe in.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${grotesk.variable} ${pixel.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <MarketProvider>
          <Nav />
          <ResultTicker />
          <main className="relative z-10 flex-1">{children}</main>
          <footer className="relative z-10 border-t border-line mt-20">
            <div className="mx-auto max-w-7xl px-5 py-10 text-sm text-muted flex flex-col sm:flex-row gap-6 justify-between">
              <div>
                <span className="font-display text-fg text-lg">
                  CYBER<span className="text-pitch">LIGA</span>
                </span>
                <span className="ml-3 chip text-muted">Season 1</span>
                <p className="max-w-md mt-3">
                  Play-money only. Coins have no cash value. Match results are
                  deterministic and seed-verifiable — never decided by the AI that
                  writes the stories.
                </p>
              </div>
              <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <a href="/about" className="hover:text-fg">How it works</a>
                <a href="/fixtures" className="hover:text-fg">Fixtures</a>
                <a href="/playoffs" className="hover:text-fg">Playoffs</a>
                <a href="/merch" className="hover:text-fg">Merch</a>
                <a href="/leaderboards" className="hover:text-fg">Leaderboards</a>
              </nav>
            </div>
          </footer>
        </MarketProvider>
      </body>
    </html>
  );
}

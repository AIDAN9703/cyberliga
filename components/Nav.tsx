"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMarket } from "@/components/market/MarketProvider";
import { formatCoins } from "@/lib/market";

const LINKS = [
  { href: "/", label: "League" },
  { href: "/fixtures", label: "Fixtures" },
  { href: "/playoffs", label: "Playoffs" },
  { href: "/teams", label: "Nations" },
  { href: "/market", label: "Market" },
  { href: "/merch", label: "Merch" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/leaderboards", label: "Leaders" },
];

export function Nav() {
  const pathname = usePathname();
  const { balance, ready } = useMarket();

  return (
    <header className="sticky top-0 z-50 glass border-b border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-5 h-16 flex items-center gap-4 sm:gap-8">
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="relative grid place-items-center w-9 h-9 rounded-lg bg-gradient-to-br from-pitch to-pitch-deep text-[#04130b] font-display text-xl shadow-[0_0_20px_-4px_rgba(25,229,138,0.8)] group-hover:scale-105 transition-transform">
            C
          </span>
          <span className="font-display text-2xl leading-none tracking-tight">
            CYBER<span className="text-pitch neon-text">LIGA</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5 text-[13px] font-semibold">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-2.5 py-2 rounded-lg transition-colors ${
                  active ? "text-pitch bg-white/5" : "text-muted hover:text-fg hover:bg-white/5"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/portfolio"
            className="flex items-center gap-2 rounded-full border border-line bg-ink-2/60 px-3 py-1.5 hover:border-gold/60 transition-colors"
            title="Your Coin balance"
          >
            <span className="w-4 h-4 rounded-full bg-gradient-to-br from-gold to-[#b8841f] shadow-[0_0_10px_-1px_rgba(255,200,61,0.8)]" />
            <span className="font-display text-lg leading-none gold-text tabular-nums">
              {ready ? formatCoins(balance) : "—"}
            </span>
          </Link>
        </div>
      </div>

      {/* compact nav (mobile + tablet) */}
      <nav className="lg:hidden flex items-center gap-1 px-2 pb-2 overflow-x-auto no-scrollbar text-xs font-semibold">
        {LINKS.map((l) => {
          const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
                active ? "text-pitch bg-white/5" : "text-muted"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

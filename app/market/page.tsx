import Link from "next/link";
import { getLeague } from "@/lib/league";
import { buildMovers, type Mover } from "@/components/MarketMovers";
import { Crest } from "@/components/Crest";
import { PriceSpark } from "@/components/PriceSpark";
import { pct } from "@/lib/format";

export const metadata = { title: "Share Market — Cyberliga" };

export default function MarketPage() {
  const league = getLeague();
  const all = buildMovers();
  const teams = all.filter((m) => m.type === "TEAM").sort((a, b) => b.price - a.price);
  const players = all.filter((m) => m.type === "PLAYER");
  const valuablePlayers = [...players].sort((a, b) => b.price - a.price).slice(0, 12);
  const moverPlayers = [...players].sort((a, b) => b.change - a.change);
  const risers = moverPlayers.slice(0, 8);
  const fallers = moverPlayers.slice(-8).reverse();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8">
      <span className="chip text-cyan">Bonding-curve market · play money</span>
      <h1 className="font-display text-5xl sm:text-6xl mt-2">THE SHARE MARKET</h1>
      <p className="text-muted mt-2 max-w-2xl">
        Every team and player has a live market priced by a bonding curve — buying
        mints shares and lifts the price, selling burns them. Back who you believe in.
        Coins are play money with no cash value.
      </p>

      <Section title="🏆 Nations" subtitle="Sorted by share price">
        {teams.map((m) => (
          <AssetRow key={m.href} m={m} nations={league.nations} />
        ))}
      </Section>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div>
          <h2 className="font-display text-2xl mb-3">🔥 Players on the rise</h2>
          <div className="card divide-y divide-line/50">
            {risers.map((m) => <AssetRow key={m.href} m={m} nations={league.nations} flat />)}
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl mb-3">❄️ Cooling off</h2>
          <div className="card divide-y divide-line/50">
            {fallers.map((m) => <AssetRow key={m.href} m={m} nations={league.nations} flat />)}
          </div>
        </div>
      </div>

      <Section title="💎 Most valuable players" subtitle="Top share prices in the league">
        {valuablePlayers.map((m) => (
          <AssetRow key={m.href} m={m} nations={league.nations} />
        ))}
      </Section>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <div className="flex items-end justify-between mb-3">
        <h2 className="font-display text-3xl">{title}</h2>
        <span className="chip text-muted">{subtitle}</span>
      </div>
      <div className="card divide-y divide-line/50">{children}</div>
    </section>
  );
}

function AssetRow({
  m,
  nations,
  flat,
}: {
  m: Mover;
  nations: ReturnType<typeof getLeague>["nations"];
  flat?: boolean;
}) {
  return (
    <Link href={m.href} className={`flex items-center gap-3 sm:gap-4 px-4 py-3 hover:bg-white/[0.03] transition-colors ${flat ? "" : ""}`}>
      <Crest nation={nations[m.nationId]} size={34} />
      <div className="min-w-0 flex-1">
        <div className="font-semibold truncate">{m.label}</div>
        <div className="text-xs text-muted truncate">{m.sub}</div>
      </div>
      <PriceSpark points={m.series} width={90} height={30} />
      <div className="text-right w-24">
        <div className="font-display text-lg tabular-nums">{m.price.toFixed(2)}◎</div>
        <div className={`text-xs font-bold ${m.change >= 0 ? "text-pitch" : "text-magenta"}`}>{pct(m.change)}</div>
      </div>
    </Link>
  );
}

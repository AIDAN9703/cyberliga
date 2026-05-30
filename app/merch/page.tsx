import Link from "next/link";
import { getLeague, getStandings } from "@/lib/league";
import { Jersey } from "@/components/Jersey";

export const metadata = { title: "Merch — Cyberliga" };

const PRODUCTS = [
  { name: "Home Kit", price: 65 },
  { name: "Away Kit", price: 65 },
  { name: "Supporter Scarf", price: 25 },
  { name: "Crest Tee", price: 30 },
];

export default function MerchPage() {
  const league = getLeague();
  const standings = getStandings();
  const order = standings.map((s) => s.teamId);
  const teams = Object.values(league.teams).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8">
      <span className="chip text-cyan">Official store · print-on-demand</span>
      <h1 className="font-display text-5xl sm:text-6xl mt-2">THE KIT ROOM</h1>
      <p className="text-muted mt-2 max-w-2xl">
        Every nation&apos;s kit is generated from its flag and crest. Wear your
        allegiance. Fulfilled on demand — no warehouses, no waste — and paid in real
        money via Stripe, kept entirely separate from the play-money market.
      </p>

      <div className="card mt-5 p-4 flex items-center gap-3 text-sm">
        <span className="text-2xl">🧵</span>
        <p className="text-muted">
          <span className="text-fg font-semibold">Storefront preview.</span> Designs are live;
          checkout plugs into Printful/Printify + Stripe. Prices shown for illustration.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {teams.map((team, i) => {
          const nation = league.nations[team.id];
          const star = team.playerIds
            .map((id) => league.players[id])
            .sort((a, b) => b.rating - a.rating)[0];
          return (
            <div key={team.id} className="card overflow-hidden group">
              <div
                className="relative grid place-items-center py-8"
                style={{ background: `radial-gradient(420px 240px at 50% -20%, ${nation.colors.primary}33, transparent 70%)` }}
              >
                <div className="group-hover:scale-105 transition-transform duration-300">
                  <Jersey nation={nation} number={star?.number ?? 10} size={180} />
                </div>
                <span className="absolute top-3 left-3 chip text-muted">#{i + 1}</span>
              </div>
              <div className="p-4 border-t border-line">
                <div className="flex items-center justify-between">
                  <Link href={`/team/${team.id}`} className="font-display text-2xl hover:text-pitch transition-colors">
                    {team.name}
                  </Link>
                  <span className="chip text-gold">{team.lore.fanbaseName}</span>
                </div>
                <p className="text-xs text-muted mt-0.5">{star?.name} · #{star?.number}</p>

                <div className="mt-3 space-y-1.5">
                  {PRODUCTS.map((p) => (
                    <div key={p.name} className="flex items-center justify-between text-sm py-1.5 border-b border-line/40 last:border-0">
                      <span className="text-fg/85">{p.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-muted tabular-nums">${p.price}</span>
                        <button className="btn btn-ghost px-3 py-1 text-xs" disabled>Add</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

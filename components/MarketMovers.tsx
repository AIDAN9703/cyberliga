import Link from "next/link";
import { getLeague } from "@/lib/league";
import { microToCoins } from "@/lib/market";
import { Crest } from "@/components/Crest";
import { PriceSpark } from "@/components/PriceSpark";
import { pct } from "@/lib/format";

export interface Mover {
  type: "TEAM" | "PLAYER";
  href: string;
  label: string;
  sub: string;
  nationId: string;
  price: number;
  change: number;
  series: number[];
}

export function buildMovers(): Mover[] {
  const league = getLeague();
  const movers: Mover[] = [];
  for (const m of Object.values(league.markets)) {
    if (m.history.length < 2) continue;
    const series = m.history.map((h) => microToCoins(h.price));
    const first = series[0];
    const last = series[series.length - 1];
    const change = ((last - first) / first) * 100;
    if (m.assetType === "TEAM" && m.teamId) {
      const t = league.teams[m.teamId];
      movers.push({
        type: "TEAM",
        href: `/team/${t.id}`,
        label: t.name,
        sub: t.lore.fanbaseName,
        nationId: t.id,
        price: last,
        change,
        series,
      });
    } else if (m.assetType === "PLAYER" && m.playerId) {
      const p = league.players[m.playerId];
      movers.push({
        type: "PLAYER",
        href: `/player/${p.id}`,
        label: p.name,
        sub: `${p.position} · ${league.teams[p.teamId].name}`,
        nationId: p.teamId,
        price: last,
        change,
        series,
      });
    }
  }
  return movers;
}

export function MarketMovers() {
  const league = getLeague();
  const all = buildMovers();
  const risers = [...all].sort((a, b) => b.change - a.change).slice(0, 5);
  const fallers = [...all].sort((a, b) => a.change - b.change).slice(0, 5);

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <MoverList title="🔥 Hot" rows={risers} nations={league.nations} />
      <MoverList title="❄️ Cold" rows={fallers} nations={league.nations} />
    </div>
  );
}

function MoverList({
  title,
  rows,
  nations,
}: {
  title: string;
  rows: Mover[];
  nations: ReturnType<typeof getLeague>["nations"];
}) {
  return (
    <div className="card p-2">
      <div className="chip text-muted px-2 py-2">{title}</div>
      <div className="space-y-0.5">
        {rows.map((m) => (
          <Link
            key={m.href + m.label}
            href={m.href}
            className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <Crest nation={nations[m.nationId]} size={28} />
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm truncate">{m.label}</div>
              <div className="text-[11px] text-muted truncate">{m.sub}</div>
            </div>
            <PriceSpark points={m.series} width={64} height={26} />
            <div className="text-right w-20">
              <div className="font-display tabular-nums">{m.price.toFixed(1)}◎</div>
              <div className={`text-xs font-bold ${m.change >= 0 ? "text-pitch" : "text-magenta"}`}>
                {pct(m.change)}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

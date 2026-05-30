import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeague } from "@/lib/league";
import { Crest } from "@/components/Crest";
import { PriceChart } from "@/components/PriceChart";
import { TradePanel } from "@/components/market/TradePanel";
import { FollowButton } from "@/components/FollowButton";
import { marketSeries } from "@/lib/chartData";
import { pct } from "@/lib/format";

const POS_LABEL: Record<string, string> = { GK: "Goalkeeper", DF: "Defender", MF: "Midfielder", FW: "Forward" };

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const league = getLeague();
  const player = league.players[id];
  if (!player) notFound();
  const team = league.teams[player.teamId];
  const nation = league.nations[player.teamId];
  const mktId = league.marketByAsset[`PLAYER:${id}`];
  const series = marketSeries(league.markets[mktId]);

  return (
    <div>
      <div className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 opacity-25" style={{
          background: `radial-gradient(700px 320px at 12% 0%, ${nation.colors.primary}, transparent 60%)`,
        }} />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-5 py-10">
          <Link href={`/team/${team.id}`} className="text-sm text-fg/70 hover:text-fg">← {team.name}</Link>
          <div className="flex flex-col sm:flex-row items-start gap-6 mt-4">
            {/* avatar: voxel-style head built from divs */}
            <div className="relative shrink-0">
              <div className="w-28 h-28 rounded-2xl grid place-items-center" style={{ background: `linear-gradient(160deg, ${nation.colors.primary}, ${nation.colors.secondary})` }}>
                <span className="font-display text-6xl text-white/90">{player.number}</span>
              </div>
              <div className="absolute -bottom-3 -right-3"><Crest nation={nation} size={42} /></div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="chip text-cyan">{POS_LABEL[player.position]}</span>
                <span className="chip text-muted">{team.name}</span>
              </div>
              <h1 className="font-display text-6xl leading-none mt-1">{player.name}</h1>
              <div className="flex gap-2 mt-3 flex-wrap">
                {player.lore.traits.map((t) => (
                  <span key={t} className="chip text-gold border border-gold/30 rounded-full px-2.5 py-1">{t}</span>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <FollowButton followKey={`PLAYER:${id}`} label="Follow" />
              <div className="flex gap-3 text-center">
                <Big label="OVR" value={player.rating} />
                <Big label="Goals" value={player.goals} />
                <Big label="Assists" value={player.assists} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-5 py-8 grid lg:grid-cols-[1.5fr_1fr] gap-8">
        <div>
          <div className="card p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl">Share Price</h2>
              <span className={`font-bold ${series.change >= 0 ? "text-pitch" : "text-magenta"}`}>{pct(series.change)}</span>
            </div>
            <PriceChart points={series.points} labels={series.labels} />
          </div>

          <div className="card p-5 mb-6">
            <h3 className="font-display text-xl mb-2">Backstory</h3>
            <p className="text-fg/85 leading-relaxed">{player.lore.backstory}</p>
            <p className="text-muted mt-3">A character {player.lore.personality}.</p>
          </div>

          <div className="card p-5">
            <h3 className="font-display text-xl mb-3">📖 The Arc</h3>
            <ul className="space-y-2">
              {player.lore.arc.map((a, i) => (
                <li key={i} className="flex gap-2 text-fg/85"><span className="text-gold">›</span> Currently {a}.</li>
              ))}
            </ul>
            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-line">
              <Big label="Apps" value={player.apps} />
              <Big label="Form" value={player.form} />
              <Big label="Number" value={player.number} />
            </div>
          </div>
        </div>

        <div>
          <div className="lg:sticky lg:top-24">
            <TradePanel marketId={mktId} assetLabel={player.name.split(" ")[0]} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Big({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="font-display text-3xl leading-none">{value}</div>
      <div className="chip text-muted mt-1">{label}</div>
    </div>
  );
}

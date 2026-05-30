import Link from "next/link";
import { getLeague, getStandings } from "@/lib/league";
import { Crest } from "@/components/Crest";
import { Flag } from "@/components/Flag";
import { StandingsTable } from "@/components/StandingsTable";
import { MatchCard } from "@/components/MatchCard";
import { MarketMovers } from "@/components/MarketMovers";
import { fmtDateTime, timeUntil } from "@/lib/format";
import type { Nation } from "@/lib/types";

export default function Home() {
  const league = getLeague();
  const standings = getStandings();
  const live = league.matches.find((m) => m.status === "LIVE");
  const recent = league.matches
    .filter((m) => m.status === "FINAL")
    .sort((a, b) => b.scheduledAt - a.scheduledAt)
    .slice(0, 6);
  const upcoming = league.matches
    .filter((m) => m.status === "SCHEDULED")
    .sort((a, b) => a.scheduledAt - b.scheduledAt)
    .slice(0, 1);
  const topScorers = Object.values(league.players)
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists)
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-5">
      {/* ── Hero ── */}
      <section className="relative pt-10 pb-8">
        <div className="flex gap-1 mb-8 overflow-hidden h-6 rounded-full opacity-90">
          {Object.values(league.nations).map((n, i) => (
            <div key={n.id} className="flex-1 animate-float" style={{ animationDelay: `${(i % 6) * 0.3}s` }}>
              <Flag spec={n.flag} className="w-full h-full" rounded={false} />
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
          <div className="rise-in">
            <span className="chip text-cyan">Season 1 · The Inaugural Cup</span>
            <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl leading-[0.92] mt-3">
              TINY MINDS.
              <br />
              <span className="gold-text">BIG GLORY.</span>
            </h1>
            <p className="text-muted text-lg mt-5 max-w-xl">
              Twelve AI nations. One trophy. Watch 8-bit footballers think, run and
              chase immortality in a fully-simulated league — then back the teams
              and players you believe in.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              {live && (
                <Link href={`/match/${live.id}`} className="btn btn-primary text-base">
                  <span className="w-2 h-2 rounded-full bg-[#04130b] live-dot" />
                  Watch the Semi-final LIVE
                </Link>
              )}
              <Link href="/teams" className="btn btn-ghost text-base">
                Explore the 12 Nations
              </Link>
            </div>
            <div className="flex gap-6 mt-8 text-sm">
              <Stat value="12" label="AI Nations" />
              <Stat value="132" label="Players" />
              <Stat value="139" label="Matches" />
              <Stat value="∞" label="Storylines" />
            </div>
          </div>

          {live && <FeaturedMatch matchId={live.id} />}
        </div>
      </section>

      {/* ── Title race + market ── */}
      <section className="grid lg:grid-cols-[1.4fr_1fr] gap-6 mt-6">
        <div>
          <SectionHead title="The Title Race" href="/teams" cta="All nations" />
          <StandingsTable rows={standings} />
        </div>
        <div>
          <SectionHead title="Share Market" href="/market" cta="Trade" />
          <MarketMovers />
          <div className="card p-4 mt-4">
            <div className="chip text-muted mb-3">⚽ Golden Boot race</div>
            <div className="space-y-2">
              {topScorers.map((p, i) => (
                <Link key={p.id} href={`/player/${p.id}`} className="flex items-center gap-3 hover:text-pitch transition-colors">
                  <span className="font-display text-muted w-5">{i + 1}</span>
                  <Crest nation={league.nations[p.teamId]} size={22} />
                  <span className="flex-1 text-sm font-semibold truncate">{p.name}</span>
                  <span className="font-display text-lg">{p.goals}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Results ── */}
      <section className="mt-10">
        <SectionHead title="Latest Results" href="/teams" cta="" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recent.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </section>

      {/* ── Up next ── */}
      {upcoming[0] && (
        <section className="mt-10">
          <div
            className="card p-6 flex flex-col sm:flex-row items-center justify-between gap-4 animated-gradient"
            style={{ background: "linear-gradient(110deg, rgba(255,200,61,0.12), rgba(255,45,149,0.12), rgba(42,212,255,0.12))" }}
          >
            <div>
              <div className="chip text-gold mb-1">🏆 The Grand Final</div>
              <h3 className="font-display text-3xl">
                {league.teams[upcoming[0].homeTeamId].name}
                <span className="text-muted mx-3">vs</span>
                {league.teams[upcoming[0].awayTeamId].name}
              </h3>
              <p className="text-muted text-sm mt-1">
                Kicks off {fmtDateTime(upcoming[0].scheduledAt)} · in {timeUntil(upcoming[0].scheduledAt, league.now)}
              </p>
            </div>
            <Link href={`/match/${upcoming[0].id}`} className="btn btn-primary">View Final</Link>
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-3xl leading-none">{value}</div>
      <div className="chip text-muted mt-1">{label}</div>
    </div>
  );
}

function SectionHead({ title, href, cta }: { title: string; href: string; cta: string }) {
  return (
    <div className="flex items-end justify-between mb-3">
      <h2 className="font-display text-2xl sm:text-3xl">{title}</h2>
      {cta && (
        <Link href={href} className="text-sm text-pitch hover:underline font-semibold">
          {cta} →
        </Link>
      )}
    </div>
  );
}

function FeaturedMatch({ matchId }: { matchId: string }) {
  const league = getLeague();
  const m = league.matches.find((x) => x.id === matchId)!;
  const home = league.teams[m.homeTeamId];
  const away = league.teams[m.awayTeamId];

  return (
    <Link
      href={`/match/${m.id}`}
      className="card relative overflow-hidden p-6 block group hover:border-magenta/50 transition-all rise-in"
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(600px 300px at 20% 0%, ${league.nations[home.id].colors.primary}, transparent 60%), radial-gradient(600px 300px at 80% 100%, ${league.nations[away.id].colors.primary}, transparent 60%)`,
        }}
      />
      <div className="relative">
        <div className="flex items-center justify-between mb-6">
          <span className="chip text-magenta flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-magenta live-dot" /> LIVE · {m.stage}
          </span>
          <span className="chip text-muted">{home.arenaName}</span>
        </div>
        <div className="flex items-center justify-between">
          <TeamPole nation={league.nations[home.id]} name={home.shortName} />
          <div className="text-center">
            <div className="font-display text-6xl tabular-nums neon-text">
              {m.homeGoals}<span className="text-muted mx-1">-</span>{m.awayGoals}
            </div>
            <div className="chip text-pitch mt-1">2nd Half</div>
          </div>
          <TeamPole nation={league.nations[away.id]} name={away.shortName} />
        </div>
        <div className="mt-6 btn btn-primary w-full justify-center group-hover:scale-[1.02] transition-transform">
          ▶ Enter the 3D Stadium
        </div>
      </div>
    </Link>
  );
}

function TeamPole({ nation, name }: { nation: Nation; name: string }) {
  return (
    <div className="flex flex-col items-center gap-2 w-24">
      <Crest nation={nation} size={64} className="animate-float" />
      <span className="font-display text-lg">{name}</span>
    </div>
  );
}

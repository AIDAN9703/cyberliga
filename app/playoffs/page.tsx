import Link from "next/link";
import { getLeague } from "@/lib/league";
import { Crest } from "@/components/Crest";
import { makeRng } from "@/lib/rng";
import type { Match } from "@/lib/types";

export const metadata = { title: "Playoffs — Cyberliga" };

export default function PlayoffsPage() {
  const league = getLeague();
  const get = (id: string) => league.matches.find((m) => m.id === id)!;
  const qf = ["m-qf-0", "m-qf-1", "m-qf-2", "m-qf-3"].map(get);
  const sf = ["m-sf-0", "m-sf-1"].map(get);
  const final = get("m-final");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-5 py-8">
      <div className="text-center mb-8">
        <span className="chip text-gold">The road to glory</span>
        <h1 className="font-display text-5xl sm:text-7xl mt-2">THE PLAYOFFS</h1>
        <p className="text-muted mt-2">Top 8 nations. Single-elimination. One champion.</p>
      </div>

      {/* desktop bracket */}
      <div className="hidden lg:flex items-stretch gap-6">
        <Column title="Quarter-finals">
          {qf.map((m) => <BracketCard key={m.id} match={m} />)}
        </Column>
        <Connector />
        <Column title="Semi-finals" center>
          {sf.map((m) => <BracketCard key={m.id} match={m} />)}
        </Column>
        <Connector />
        <Column title="The Final" center>
          <BracketCard match={final} big />
        </Column>
        <Connector />
        <Column title="Champion" center>
          <ChampionCard final={final} />
        </Column>
      </div>

      {/* mobile stacked */}
      <div className="lg:hidden space-y-8">
        <Round title="🏆 Quarter-finals" matches={qf} />
        <Round title="🔥 Semi-finals" matches={sf} />
        <Round title="👑 The Final" matches={[final]} />
        <div className="flex justify-center"><ChampionCard final={final} /></div>
      </div>
    </div>
  );
}

function Column({ title, center, children }: { title: string; center?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex-1 flex flex-col">
      <div className="chip text-muted text-center mb-3">{title}</div>
      <div className={`flex-1 flex flex-col ${center ? "justify-around" : "justify-between"} gap-3`}>
        {children}
      </div>
    </div>
  );
}

function Connector() {
  return (
    <div className="w-6 self-center flex flex-col items-center">
      <div className="text-pitch/40 text-2xl">›</div>
    </div>
  );
}

function Round({ title, matches }: { title: string; matches: Match[] }) {
  return (
    <div>
      <h2 className="font-display text-2xl mb-3">{title}</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {matches.map((m) => <BracketCard key={m.id} match={m} />)}
      </div>
    </div>
  );
}

function winnerOf(m: Match): "home" | "away" | null {
  if (m.status === "SCHEDULED" || m.homeGoals == null || m.awayGoals == null) return null;
  if (m.homeGoals > m.awayGoals) return "home";
  if (m.awayGoals > m.homeGoals) return "away";
  // knockout draws are settled on penalties — mirror the engine's seed logic
  if (m.isPlayoff && m.status === "FINAL") return makeRng(m.rngSeed + "|pens")() < 0.5 ? "home" : "away";
  return null;
}

function wentToPens(m: Match): boolean {
  return m.isPlayoff && m.status === "FINAL" && m.homeGoals != null && m.homeGoals === m.awayGoals;
}

function BracketCard({ match, big }: { match: Match; big?: boolean }) {
  const league = getLeague();
  const home = league.teams[match.homeTeamId];
  const away = league.teams[match.awayTeamId];
  const w = winnerOf(match);
  const pens = wentToPens(match);
  const live = match.status === "LIVE";
  const scheduled = match.status === "SCHEDULED";

  return (
    <Link
      href={`/match/${match.id}`}
      className={`card block p-3 hover:border-pitch/50 transition-all ${big ? "border-gold/40 ring-1 ring-gold/20" : ""}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="chip text-muted">{match.stage}</span>
        {live ? (
          <span className="chip text-magenta flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-magenta live-dot" />LIVE</span>
        ) : scheduled ? (
          <span className="chip text-cyan">Upcoming</span>
        ) : (
          <span className="chip text-pitch">FT</span>
        )}
      </div>
      <Side nationId={home.id} name={home.shortName} goals={match.homeGoals} win={w === "home"} dim={!!w && w !== "home"} pens={pens && w === "home"} />
      <Side nationId={away.id} name={away.shortName} goals={match.awayGoals} win={w === "away"} dim={!!w && w !== "away"} pens={pens && w === "away"} />
    </Link>
  );
}

function Side({ nationId, name, goals, win, dim, pens }: { nationId: string; name: string; goals: number | null; win: boolean; dim: boolean; pens?: boolean }) {
  const league = getLeague();
  return (
    <div className={`flex items-center gap-2 py-1 ${dim ? "opacity-45" : ""}`}>
      <Crest nation={league.nations[nationId]} size={22} />
      <span className={`flex-1 font-semibold text-sm ${win ? "text-pitch" : ""}`}>{name}</span>
      {pens && <span className="chip text-gold">pens</span>}
      <span className="font-display text-lg tabular-nums">{goals ?? "·"}</span>
    </div>
  );
}

function ChampionCard({ final }: { final: Match }) {
  const w = winnerOf(final);
  const league = getLeague();
  const champ = w ? league.teams[w === "home" ? final.homeTeamId : final.awayTeamId] : null;
  return (
    <div className="card p-5 text-center self-center min-w-[180px] animated-gradient" style={{ background: "linear-gradient(150deg, rgba(255,200,61,0.14), rgba(255,45,149,0.1))" }}>
      <div className="text-5xl mb-2">🏆</div>
      <div className="chip text-gold mb-1">Champion</div>
      {champ ? (
        <div className="font-display text-2xl gold-text">{champ.name}</div>
      ) : (
        <div className="font-display text-xl text-muted">Awaiting<br />the Final</div>
      )}
    </div>
  );
}

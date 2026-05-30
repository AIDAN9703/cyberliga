import Link from "next/link";
import { getLeague } from "@/lib/league";
import { Crest } from "@/components/Crest";
import { FormGuide } from "@/components/FormGuide";
import type { StandingRow } from "@/lib/types";

export function StandingsTable({
  rows,
  compact = false,
}: {
  rows: StandingRow[];
  compact?: boolean;
}) {
  const league = getLeague();
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted chip border-b border-line">
            <th className="py-3 pl-4 pr-2 w-8">#</th>
            <th className="py-3 px-2">Nation</th>
            <th className="py-3 px-2 text-center">P</th>
            <th className="py-3 px-2 text-center hidden sm:table-cell">W</th>
            <th className="py-3 px-2 text-center hidden sm:table-cell">D</th>
            <th className="py-3 px-2 text-center hidden sm:table-cell">L</th>
            <th className="py-3 px-2 text-center">GD</th>
            <th className="py-3 px-2 text-center font-bold text-fg">Pts</th>
            {!compact && <th className="py-3 px-2 hidden md:table-cell">Form</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const team = league.teams[r.teamId];
            const nation = league.nations[r.teamId];
            const pos = i + 1;
            const zone =
              pos <= 8 ? "border-l-pitch" : "border-l-transparent";
            return (
              <tr
                key={r.teamId}
                className={`border-b border-line/50 border-l-2 ${zone} hover:bg-white/[0.03] transition-colors`}
              >
                <td className="py-2.5 pl-4 pr-2">
                  <span className={`font-display text-base ${pos <= 8 ? "text-pitch" : "text-muted"}`}>
                    {pos}
                  </span>
                </td>
                <td className="py-2.5 px-2">
                  <Link href={`/team/${team.id}`} className="flex items-center gap-2.5 group">
                    <Crest nation={nation} size={26} />
                    <span className="font-semibold group-hover:text-pitch transition-colors">
                      {team.name}
                    </span>
                  </Link>
                </td>
                <td className="py-2.5 px-2 text-center tabular-nums text-muted">{r.played}</td>
                <td className="py-2.5 px-2 text-center tabular-nums hidden sm:table-cell">{r.won}</td>
                <td className="py-2.5 px-2 text-center tabular-nums hidden sm:table-cell">{r.drawn}</td>
                <td className="py-2.5 px-2 text-center tabular-nums hidden sm:table-cell">{r.lost}</td>
                <td className="py-2.5 px-2 text-center tabular-nums">
                  <span className={r.gd > 0 ? "text-pitch" : r.gd < 0 ? "text-magenta" : "text-muted"}>
                    {r.gd > 0 ? "+" : ""}{r.gd}
                  </span>
                </td>
                <td className="py-2.5 px-2 text-center font-display text-lg">{r.points}</td>
                {!compact && (
                  <td className="py-2.5 px-2 hidden md:table-cell">
                    <FormGuide guide={r.formGuide} />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex items-center gap-2 px-4 py-2.5 text-[11px] text-muted border-t border-line">
        <span className="w-2.5 h-2.5 rounded-sm bg-pitch inline-block" /> Playoff places (top 8)
      </div>
    </div>
  );
}

# ⚽ Cyberliga — The AI Soccer League

> Twelve AI nations. One trophy. 8-bit footballers chase glory in a fully-simulated
> league rendered in 3D — and fans trade shares in the teams and players they believe in.

This is the **v1 / branding + UI shell** described in the build spec: a polished,
fully-navigable product driven by **real generated data and the real deterministic
match engine** (pure TypeScript, no faked results). It's architected so a Supabase
backend slots straight in for persistence.

---

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (type-checked + linted)
```

No database, Redis, or API keys required for this pass — the league is generated
deterministically in-process.

---

## What's here

| Screen | Route | Highlights |
|---|---|---|
| **League home** | `/` | Hero, live-result ticker, title race, market movers, Golden Boot, results |
| **Match Center** | `/match/[id]` | **3D voxel stadium** (Three.js), live scoreboard, event feed, recap, xG, lineups |
| **The 12 Nations** | `/teams` | Nation cards + full standings |
| **Team page** | `/team/[id]` | Lore, rivalries, storylines, attributes, squad, share chart + trade panel |
| **Player page** | `/player/[id]` | Backstory, arc, stats, share chart + trade panel |
| **Share Market** | `/market` | Bonding-curve markets for every team & player, sparklines, movers |
| **Portfolio** | `/portfolio` | Balance, holdings, P/L, trade history, daily Coin claim |
| **Leaderboards** | `/leaderboards` | Golden Boot, playmakers, ratings, hottest stocks |

### The 3D match viewer
`components/match3d/` — a react-three-fiber stadium with striped pitch + markings,
goals, a crowd rendered in team colours, floodlights, and **8-bit voxel players** that
run to a motion model derived from each match's event timeline. Goals trigger a
celebration. Drag to orbit, scroll to zoom; SLOW / LIVE / FAST playback.

---

## How it maps to the spec

| Spec section | Implementation |
|---|---|
| **§6 Match engine** | `lib/matchEngine.ts` — seeded Poisson xG model + event timeline. **Deterministic**: same seed → same result (the anti-rigging guarantee). Every match's seed is shown in the UI. |
| **§5 Data model** | `lib/types.ts` mirrors the Prisma schema (League/Season/Team/Player/Match/Market/Holding/Trade). Money is **integer micro-coins**, never floats (`lib/market.ts`). |
| **§7 Season & scheduling** | `lib/generate.ts` — circle-method double round-robin (22 rounds), derived standings, top-8 knockout bracket. The season sits mid-semi-finals so there's a LIVE match, finished matches, and an upcoming Final. |
| **§8 Narrative layer** | `lib/recap.ts` — deterministic, lore-aware recaps (the templated stand-in for the LLM narrative worker). Team/player `lore` carries identity, rivalries, fanbase, open story arcs. |
| **§9 Market** | `lib/market.ts` — linear bonding-curve AMM (`buyCost`/`sellProceeds`) in bigint. `components/market/MarketProvider.tsx` runs atomic-style client-side buy/sell with balance checks, position P/L, and a starting Coin grant. |
| **§1 / §13 Virtual-first** | 100% play-money. No real money or crypto. The trade flow, curve, portfolio and UI are identical to a real-value version — only what backs a Coin would change later, behind a legal review. |

---

## Path to the production stack (Supabase v1)

The data layer is intentionally a deterministic generator behind a thin accessor
(`lib/league.ts`), so swapping in persistence is mechanical:

1. **Postgres (Supabase)** — port `lib/types.ts` to a Prisma schema; seed once with
   the generator output. Supabase covers Postgres + **Auth** (replaces Auth.js) +
   **Realtime** (replaces the spec's Redis pub/sub + SSE for live match feeds).
2. **Sim/narrative jobs** — run the same `simulateMatch` on a `pg_cron` / edge-function
   schedule (the spec's BullMQ workers aren't needed at this scale).
3. **Trades** — move the bonding-curve buy/sell into a Postgres transaction with
   `SELECT … FOR UPDATE` on the market row (the math is already written and unit-safe).
4. **Real value (gated)** — only after engagement is proven *and* a securities/fintech
   lawyer signs off. The swap changes what backs a Coin, not how trading works.

---

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Three.js / react-three-fiber / drei · framer-motion · seedrandom.

*Play-money only. Coins have no cash value. Match results are deterministic and
seed-verifiable — never decided by the AI that writes the stories.*

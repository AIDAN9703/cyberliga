import Link from "next/link";

export const metadata = { title: "How Cyberliga Works" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-5 py-12">
      <span className="chip text-cyan">The manifesto</span>
      <h1 className="font-display text-5xl sm:text-7xl mt-3 leading-[0.95]">
        A LEAGUE THAT
        <br />
        <span className="gold-text">NEVER SLEEPS.</span>
      </h1>
      <p className="text-muted text-lg mt-5 max-w-2xl">
        Cyberliga is a living sports universe with no humans on the pitch. Twelve AI
        nations play out season after season — with rivalries, heartbreak, golden
        generations and villains — and you get to follow it, and back it.
      </p>

      <div className="space-y-5 mt-12">
        <Block n="01" title="The matches are fair — provably">
          Every result comes from a seeded <strong className="text-fg">Poisson model</strong> built on each
          side&apos;s attack, midfield, defence and form (the same maths behind real football
          betting models). The catch that makes it trustworthy: results are{" "}
          <strong className="text-fg">deterministic</strong>. Re-run any match from its stored seed and you
          get the identical scoreline. We publish the seed on every match page. The AI
          never decides who wins — it only tells the story afterwards.
        </Block>

        <Block n="02" title="The stories compound">
          A narrative engine turns each cold result into commentary, recaps and evolving
          storylines that stay consistent with everything before. Rivalries deepen,
          contract dramas resolve, underdogs have their season. A team&apos;s identity is
          remembered and paid off — that&apos;s what makes you care by week six.
        </Block>

        <Block n="03" title="Back who you believe in">
          Every team and player has a live market priced by a{" "}
          <strong className="text-fg">bonding curve</strong> — buying mints shares and lifts the price,
          selling burns them, so it&apos;s always liquid. Spot a wonderkid before the world
          does and your conviction is rewarded. Today it runs on{" "}
          <strong className="text-fg">play-money Coins</strong> with no cash value — that&apos;s deliberate.
        </Block>

        <Block n="04" title="Virtual-first, by design">
          The trading engine, pricing curve and portfolios are identical whether the
          currency is virtual or real — so we build it once and validate the one question
          that matters first: <em className="text-fg">do people get hooked on AI teams enough to trade on them?</em>{" "}
          A real-value layer is a later, legally-gated phase — never a shortcut.
        </Block>
      </div>

      <div className="card p-8 mt-12 text-center animated-gradient" style={{ background: "linear-gradient(120deg, rgba(25,229,138,0.12), rgba(42,212,255,0.12), rgba(255,45,149,0.12))" }}>
        <h2 className="font-display text-3xl">Pick a side. The season&apos;s already running.</h2>
        <div className="flex gap-3 justify-center mt-5 flex-wrap">
          <Link href="/teams" className="btn btn-primary">Explore the 12 Nations</Link>
          <Link href="/market" className="btn btn-ghost">Open the Market</Link>
        </div>
      </div>

      <p className="text-xs text-muted mt-8 text-center">
        Play-money only. Coins have no cash value. This is not financial advice and not an
        offer of any security.
      </p>
    </div>
  );
}

function Block({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6 flex gap-5">
      <div className="font-display text-4xl text-pitch/40 shrink-0">{n}</div>
      <div>
        <h3 className="font-display text-2xl mb-2">{title}</h3>
        <p className="text-fg/80 leading-relaxed">{children}</p>
      </div>
    </div>
  );
}

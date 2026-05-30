import seedrandom from "seedrandom";

export type RNG = () => number;

export function makeRng(seed: string): RNG {
  return seedrandom(seed);
}

export function randInt(rng: RNG, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pick<T>(rng: RNG, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle<T>(rng: RNG, arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Gaussian-ish via central limit, clamped to [min,max] and rounded. */
export function gauss(rng: RNG, mean: number, sd: number, min = 0, max = 100): number {
  const u = (rng() + rng() + rng() + rng() - 2) / 2; // ~N(0,~0.4)
  const v = mean + u * sd * 2.5;
  return Math.max(min, Math.min(max, Math.round(v)));
}

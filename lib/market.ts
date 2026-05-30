// Linear bonding-curve AMM. All values are micro-coins (1 Coin = 1e6 micro).
// P(S) = p0 + k*S  (price of the next share at supply S)

export const MICRO = 1_000_000n;

/** Cost to BUY `qty` shares starting from `supply`. */
export function buyCost(supply: bigint, qty: bigint, p0: bigint, k: bigint): bigint {
  if (qty <= 0n) return 0n;
  return p0 * qty + k * (supply * qty + (qty * (qty - 1n)) / 2n);
}

/** Proceeds from SELLING `qty` shares from `supply` (symmetric integral). */
export function sellProceeds(supply: bigint, qty: bigint, p0: bigint, k: bigint): bigint {
  if (qty <= 0n || qty > supply) return 0n;
  const newSupply = supply - qty;
  return p0 * qty + k * (newSupply * qty + (qty * (qty - 1n)) / 2n);
}

/** Spot price of the next share. */
export function spotPrice(supply: bigint, p0: bigint, k: bigint): bigint {
  return p0 + k * supply;
}

/** Market cap if every minted share were valued at spot. */
export function marketCap(supply: bigint, p0: bigint, k: bigint): bigint {
  return spotPrice(supply, p0, k) * supply;
}

// ── display helpers ──

export function microToCoins(micro: bigint): number {
  // For display only — never use the float result for ledger math.
  return Number(micro) / 1e6;
}

export function formatCoins(micro: bigint, opts: { decimals?: number } = {}): string {
  const n = microToCoins(micro);
  const decimals = opts.decimals ?? (Math.abs(n) >= 100 ? 0 : 2);
  if (Math.abs(n) >= 1_000_000)
    return (n / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 2 }) + "M";
  if (Math.abs(n) >= 10_000)
    return (n / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 }) + "k";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

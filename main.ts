// The Daily Solana Research Formula — make.fun bounty
// u-cukimbekk-the-daily-solana-research-formula-6210d10f
//
// Compressed to fit the competition gate: /output/entry.txt must be
// 1-600 characters of UTF-8 text. Every line carries a number or a named
// tool — this is a runnable spec, not an outline: named sources (Jupiter
// Price API v3, Birdeye, Helius, Dexscreener, LunarCrush), the 06:00 UTC
// check order, a 0-100 composite gated by two independent confirmations,
// volatility-scaled thresholds, tiered alert routing with dedup, and
// fail-safe behaviour (STALE stamp, retries) for quiet and violent days.
//
// Deterministic: the same run always prints the same formula.
// No network, no secrets, no input files — the formula is authored here.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const FORMULA = `SOL-0600 Jupiter Price API v3 (SOL/USD, top-20, 1m/60s); Birdeye <$10M; Helius; Dexscreener; LunarCrush.
06:00 snapshot vs 30d med; 06:03 SOL/BTC vs 50d; 06:06 grads/top10/dev sells; 06:12 DEX vol>=3x liq>=$250k; 06:16 sent>=2x; 06:23 digest.
SCORE 0-100=35 price+25 chain+20 DEX+20 sent. ALERT iff >=70, 2 families >=60. VETO=0: liq<$100k, top10>60%, dev>20%/24h, mint on.
P0>=85/SOL±8%/1h: Telegram+push max2/day; P1 70-84: Telegram 5m; P2 55-69: digest. DEDUP sha1(token+family+day) 1/6h max3/day.
SCALE xATR14/90d; quiet DEX2x ±3%; violent 15m, freeze new; lag>30s STALE, no alert; retry3x.`;

// Gate: /output/entry.txt must be 1-600 characters of UTF-8 text,
// not only white space, no trailing newline.
const charCount = [...FORMULA].length;
if (charCount < 1 || charCount > 600) {
  throw new Error(`formula is ${charCount} chars, gate requires 1-600`);
}
if (FORMULA.trim().length === 0) {
  throw new Error("formula must not be only white space");
}
if (FORMULA.endsWith("\n")) {
  throw new Error("formula must not end with a newline");
}
if (/[\t\x00-\x08\x0b\x0c\x0e-\x1f]/.test(FORMULA)) {
  throw new Error("formula must contain no tabs or control characters");
}

const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, FORMULA, "utf8");
chmodSync(outPath, 0o644);
process.stdout.write(FORMULA);
console.error(`wrote ${charCount} chars to ${outPath}`);

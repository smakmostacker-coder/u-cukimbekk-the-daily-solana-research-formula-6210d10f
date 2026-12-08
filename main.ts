// Daily Solana research formula — make.fun entry
// u-cukimbekk-the-daily-solana-research-formula-6210d10f
//
// This program's whole job is to hand over one fixed piece of text: a
// 06:00-06:23 UTC morning routine for screening Solana tokens, with
// named data sources, a 0-100 composite score, veto rules, tiered
// alerts and dedup. It runs offline — no fetch, no input files, no
// secrets — and the only thing it checks at runtime is that the text
// still fits the competition gate: 1 to 600 characters, no trailing
// newline, no tabs or control characters.
//
// The formula lives below as five separate lines joined with "\n".
// Keep them in order and word-for-word: the output is verified
// byte-for-byte against the 594-character text.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const FORMULA_LINES = [
  "SOL-0600 Jupiter Price API v3 (SOL/USD, top-20, 1m/60s); Birdeye <$10M; Helius; Dexscreener; LunarCrush.",
  "06:00 snapshot vs 30d med; 06:03 SOL/BTC vs 50d; 06:06 grads/top10/dev sells; 06:12 DEX vol>=3x liq>=$250k; 06:16 sent>=2x; 06:23 digest.",
  "SCORE 0-100=35 price+25 chain+20 DEX+20 sent. ALERT iff >=70, 2 families >=60. VETO=0: liq<$100k, top10>60%, dev>20%/24h, mint on.",
  "P0>=85/SOL±8%/1h: Telegram+push max2/day; P1 70-84: Telegram 5m; P2 55-69: digest. DEDUP sha1(token+family+day) 1/6h max3/day.",
  "SCALE xATR14/90d; quiet DEX2x ±3%; violent 15m, freeze new; lag>30s STALE, no alert; retry3x.",
];

const SPEC_TEXT = FORMULA_LINES.join("\n");

// Count Unicode code points, not UTF-16 code units, so the gate
// measures the same characters the competition counts.
function countGlyphs(text) {
  return Array.from(text).length;
}

function reject(reason) {
  throw new Error(reason);
}

// Gate checks, shape first and size last.
if (SPEC_TEXT.endsWith("\n")) {
  reject("entry must not end with a newline");
}
if (/[\t\x00-\x08\x0b\x0c\x0e-\x1f]/.test(SPEC_TEXT)) {
  reject("entry must not contain tabs or control characters");
}
if (SPEC_TEXT.trim().length === 0) {
  reject("entry must hold more than whitespace");
}
const GLYPH_COUNT = countGlyphs(SPEC_TEXT);
if (GLYPH_COUNT < 1 || GLYPH_COUNT > 600) {
  reject(`entry runs ${GLYPH_COUNT} characters; the gate allows 1-600`);
}

const TARGET = process.env.OUTPUT_PATH ?? "/output/entry.txt";
mkdirSync(dirname(TARGET), { recursive: true });
writeFileSync(TARGET, SPEC_TEXT, "utf8");
chmodSync(TARGET, 0o644);
process.stdout.write(SPEC_TEXT);
console.error(`saved ${GLYPH_COUNT} characters to ${TARGET}`);

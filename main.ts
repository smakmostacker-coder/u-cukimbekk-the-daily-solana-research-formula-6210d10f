// The Daily Solana Research Formula — make.fun bounty
// u-cukimbekk-the-daily-solana-research-formula-6210d10f
//
// A practical AI workflow formula that automates daily Solana market
// research and alerting. It names the data it reads, the exact order its
// daily checks run in, the rule that separates signal from noise, and how
// alerts are raised, routed, and kept from repeating. One tight mechanism:
// a 0–100 composite score, gated by two independent confirmations, with
// volatility-scaled thresholds so the same loop survives a quiet Sunday
// and a violent one.
//
// Deterministic: the same run always prints the same formula.
// No network, no secrets, no input files — the formula is authored here.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const FORMULA = `THE DAILY SOLANA RESEARCH FORMULA — SOL-0600
A loop a quant would actually run. One run a day, 06:00 UTC, ~25 minutes.
Everything below is a number, a name, or a rule — never a vibe.

1. DATA IT READS (named sources, named tools, fixed cadence)
   Price — Jupiter Price API v3 for SOL/USD and the top-20 SPL tokens,
   1-minute candles, polled every 60 s; Birdeye OHLCV for any pair under
   $10M market cap.
   On-chain — Helius Enhanced Transactions API (parsed txns) plus Helius
   webhooks on 12 watched programs: Raydium AMM, Orca Whirlpool, Jupiter
   Aggregator v6, Pump.fun, Drift, Kamino, Marinade, Jito, Tensor,
   Magic Eden, Meteora DLMM, Sanctum. Solana RPC
   getSignaturesForAddress over a fixed 40-wallet watchlist (top funds,
   market makers, known dev wallets), refreshed weekly.
   DEX flow — Dexscreener pair API (volume, liquidity, txns, makers) and
   GeckoTerminal pools, polled every 5 minutes.
   Derivatives — Drift and Jupiter Perps open interest and funding, every
   15 minutes. Funding above +0.05% per 8h = crowded long.
   Sentiment — LunarCrush Galaxy Score + social volume, Santiment social
   dominance, X Search API over a fixed 60-account list, Farcaster
   Solana channel. No influencer quote ever counts alone.
   Macro — BTC dominance (CoinGecko), SOL/BTC and SOL/ETH ratios,
   Solana stablecoin supply (DefiLlama), US 10y (FRED).

2. ORDER OF CHECKS — 06:00 UTC, in this order, no skipping
   06:00  Snapshot: closes, 24h change, 24h volume vs 30-day median.
   06:03  Regime: SOL/BTC vs its 50-day SMA, BTC dominance direction,
          perps funding. Regime is TREND, RANGE, or RISK-OFF — it sets
          every threshold below.
   06:06  On-chain: Pump.fun graduations in the last 24h; top-10 holder
          concentration of each graduate; dev-wallet sells in the last
          24h; new wallets buying >$50k of a token under $5M mcap.
   06:12  DEX: pairs with volume >= 3x their 30-day median AND
          liquidity >= $250k. Anything below $100k liquidity is dropped
          here, not later.
   06:16  Sentiment: LunarCrush social volume >= 2x its 7-day baseline,
          Santiment social dominance >= 1.5%, X-list mention count vs
          its own 30-day median.
   06:20  Scoring: the composite (see section 3). One number per token.
   06:23  Briefing: one page, max 5 bullets, each bullet names the
          token, the score, and the two confirming sources. Nothing
          else ships.

3. SIGNAL VS NOISE — the composite, 0–100
   score = 0.35 * price momentum + 0.25 * on-chain + 0.20 * DEX flow
         + 0.20 * sentiment. Each family is 0–100 on its own scale.
   Price momentum: 24h return vs 30-day ATR, capped at 100.
   On-chain: new-holder growth + dev-hold ratio + graduation quality.
   DEX flow: volume multiple x buyer/seller ratio, capped at 100.
   Sentiment: mention multiple x Galaxy Score percentile.
   ALERT only if score >= 70 AND at least two independent families
   score >= 60. One family screaming alone is noise by definition.
   HARD VETOES (score forced to 0, no alert, ever): liquidity < $100k;
   top-10 holders > 60%; dev sold > 20% of supply in 24h; mint or
   freeze authority still live on a token marketed as renounced;
   volume spike with no price follow-through (+/-2% within 4h).
   A single-source spike, an influencer-only mention with no on-chain
   confirmation, and a volume spike on <$100k liquidity are ignored
   at the source — they never reach the score.

4. ALERTS — routing and dedup
   P0: score >= 85, or SOL moves +/-8% in 1 hour. Telegram Bot API to
   #sol-alerts AND a phone push, immediately, with the two confirming
   sources attached. Max 2 P0s per day.
   P1: score 70–84. Telegram #sol-alerts within 5 minutes.
   P2: score 55–69. Daily digest only, 06:23 UTC, never a live ping.
   Dedup: alert key = sha1(token + signal family + UTC day). One alert
   per key per 6 hours; max 3 alerts per token per day; a repeat of
   the same signal inside the window is counted, not re-sent. The
   06:23 digest lists every suppressed repeat as one line: "SOL
   funding alert fired 3x, sent once." No alert ever repeats verbatim.

5. QUIET SUNDAY VS VIOLENT DAY — thresholds scale with volatility
   Every volume and price threshold is multiplied by (ATR14 / baseline
   ATR14). Baseline is the 90-day median ATR14.
   Quiet day (24h volume < 50% of 30-day median): the DEX volume bar
   drops from 3x to 2x, but price confirmation tightens to +/-3% —
   thin markets lie about volume, so demand price proof.
   Violent day (SOL +/-8% in 1 hour): cadence switches to 15 minutes,
   new-token alerts freeze, only regime, liquidation and funding
   alerts run. If RPC lag exceeds 30 s, fall back to the Birdeye
   cache and stamp every output STALE — never alert on stale data.
   Sunday is not a day off: the loop runs, the bars move, the digest
   still ships. A formula that only works on busy days is a toy.

6. WEEKLY REVIEW — Friday 06:30 UTC, 10 minutes, non-negotiable
   Hit rate per signal family: share of P1 alerts that moved >= 5% in
   the right direction within 48h. Retire any family under 40% hit
   rate for a week; promote any over 65% by raising its weight 0.05.
   The 40-wallet watchlist is re-cut: wallets silent for 30 days out,
   wallets that moved first on two winners in.
   The formula is versioned (SOL-0600 v1, v2, ...) and every change
   is logged with the hit-rate number that justified it.
`;

if (FORMULA.trim().length === 0) {
  throw new Error("formula must not be empty");
}
if (/[\t\x00-\x08\x0b\x0c\x0e-\x1f]/.test(FORMULA)) {
  throw new Error("formula must contain no tabs or control characters");
}
const lines = FORMULA.trimEnd().split("\n");
if (lines.length < 40) {
  throw new Error(`formula is ${lines.length} lines, expected at least 40`);
}

const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, FORMULA, "utf8");
process.stdout.write(FORMULA);
console.error(`wrote ${lines.length} lines to ${outPath}`);

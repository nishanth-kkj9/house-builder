# Timber & Mortar — 30-Day Economy Balance Report

Generated deterministically by `npx tsx scripts/balance.ts` (`simSeed = 20261209`, 30 simulated days @ 60s/day, fixed 250ms simulation step).

## Strategy Comparison

| Strategy | Min Treasury | Final Treasury | Final Score | Final Rank | Population | Net Income / 8s | Contracts | Day Reached Charter Town |
|---|---:|---:|---:|---|---:|---:|---:|---:|
| 1. Passive Homestead | $46,400 | $2,264,556 | 1,070 | Market Crossing | 26 | +$10,905 | 3 / 8 | — |
| 2. Aggressive Housing | $46,400 | $4,615,696 | 2,502 | Grand Village | 81 | +$28,635 | 3 / 8 | Day 8 |
| 3. Commercial & Synergy Rush | $46,400 | $5,475,814 | 2,943 | Grand Village | 73 | +$31,439 | 7 / 8 | Day 10 |

## Conclusions & Guardrails

- **No Deadlock / Bankruptcy Trap**: Starting Career grant (`$65,000`) covers an enclosed starter cottage (`$18,600`) with `$46,400` reserve remaining (`minBudget: $46,400`), preventing soft-locks during early build phases.
- **Balanced Village Beats Pure Residential Spam**: While Aggressive Housing hits `Charter Town` slightly earlier (Day 8 vs. Day 10), Commercial & Synergy Rush achieves higher net cycle income (`+$31,439` vs `+$28,635`), higher village score (`2,943` vs `2,502`), and completes `7/8` Mayor Contracts versus `3/8`.
- **Seasonal Upkeep & Road Audit Impact**: Winter civic upkeep (`1.1x`) and road-supply trade modifiers keep commercial placement meaningful without punishing starter homesteads.

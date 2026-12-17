# Build log

## Day 1 — 2026-12-17
**Hours worked:** 2
**Shipped today:** Project scaffold (Next.js 16 + TypeScript + Tailwind). Cost engine with the
five levers applied in a fixed order so nothing is double counted, quality-tier table, price
registry with source URLs and verification flags, the Zod schema for LLM output, the intake
prompt, and 10 tests (7 on the cost engine including one that proves the lever savings sum to
current minus optimised, and 3 on validating model output).
**Learned:** The lever ordering is the whole design. Caching has to be priced on the model the
user ends up on, not the one they started on, or the saving is fictional.
**Stuck on:** Prices. Every number in `pricing.ts` is seeded and marked `verified: false`
because none of them has been checked against the provider's own pricing page yet.
**Tomorrow:** Verify every price against the six official pages and fill `PRICING_SOURCES.md`,
then build the workload form with persisted state.

_Note: the assignment arrived on 15 December and work began on 17 December. There are no
entries for 15 and 16 because no work happened on those days._

# Quality tiers

Tier 4 is frontier, 1 is the smallest model that still works. `MIN_TIER` in `src/lib/tiers.ts`
is the machine-readable version of this table.

| Task | frontier | good enough | cheapest |
| --- | --- | --- | --- |
| chat | 4 | 2 | 1 |
| classification / extraction | 3 | 1 | 1 |
| summarisation | 4 | 2 | 1 |
| code generation | 4 | 3 | 2 |
| RAG / Q&A | 3 | 2 | 1 |
| agentic / multi-step | 4 | 3 | 2 |

**Every placement still needs a public citation** before this ships: a benchmark or leaderboard
row, or the provider's own documentation, per model and task. That is a Day 2 task. Until then
these are engineering judgement, not evidence, and the app says so.

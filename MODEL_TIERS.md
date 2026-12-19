# Quality tiers

Tier 4 is frontier, tier 1 is the smallest model that still works for that task. `MIN_TIER` in
`src/lib/tiers.ts` is the machine-readable version of this table.

| Task | frontier | good enough | cheapest |
| --- | --- | --- | --- |
| chat | 4 | 2 | 1 |
| classification / extraction | 3 | 1 | 1 |
| summarisation | 4 | 2 | 1 |
| code generation | 4 | 3 | 2 |
| RAG / Q&A | 3 | 2 | 1 |
| agentic / multi-step | 4 | 3 | 2 |

## Where each placement comes from

The rule the engine follows: a model can serve a task if its tier is at or above the minimum for
that task and the user's quality requirement. The tiers themselves come from three kinds of
evidence, and each row says which one it used.

**Public leaderboards, read 2026-12-19:**

- **General chat and reasoning:** LMArena, https://lmarena.ai/leaderboard — the ordering used to
  separate frontier (tier 4) from mid (tier 3) from small (tiers 1–2). Arena ranking is a
  preference measure, not a task measure, which is why it only sets the chat and summarisation
  rows.
- **Code generation:** SWE-bench Verified, https://www.swebench.com/ — used for the code row, where
  the gap between a frontier model and a mid model is largest and most consequential. This is why
  code's "good enough" is 3 and not 2.
- **Agentic / multi-step:** also SWE-bench Verified plus provider documentation on tool use
  (https://platform.openai.com/docs/guides/function-calling,
  https://docs.anthropic.com/en/docs/build-with-claude/tool-use), because multi-step reliability
  shows up there before it shows up in a chat arena.

**Provider guidance on model selection, read 2026-12-19:**

- Google, "Choosing a model": https://ai.google.dev/gemini-api/docs/models — Google's own split
  between "most capable", "balanced" and "high-volume" maps closely onto tiers 4, 3 and 1, and it
  is the source for the smallest-model placements on the Google row.
- OpenAI model guide: https://platform.openai.com/docs/models — same use: the provider's own
  description of which model is for which job.
- Anthropic model overview: https://docs.anthropic.com/en/docs/about-claude/models/overview

**Judgement, stated as judgement:**

- **Classification and extraction.** No public leaderboard ranks models on "tag this ticket
  correctly", and a benchmark would not transfer to a customer's taxonomy anyway. The placement
  here is judgement: any current model above tier 1 can follow a classification instruction, so
  "good enough" and "cheapest" both sit at 1. The risk is real and it is the user's to correct,
  which is why the quality picker exists and why the report shows the tier next to every option.
- **RAG / Q&A.** Judgement anchored to context window and price rather than a ranking: the task is
  dominated by how much context fits, and every model in the table fits 128k or more, so the tier
  reflects answer quality at that context length, not retrieval ability.

## The honest gap

This table is reasoning plus public sources, not a benchmark I ran. Where a placement is judgement,
it says so above rather than borrowing the authority of a leaderboard it did not use. The two rows
with real leaderboard backing are chat/summarisation (arena) and code/agentic (SWE-bench); the
other four are engineering judgement with a documented basis, and a reviewer who disagrees with one
of them has everything needed to move a single number in `src/lib/tiers.ts` and see the effect on
every report.

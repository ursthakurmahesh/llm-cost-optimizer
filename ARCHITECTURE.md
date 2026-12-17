# Architecture

```mermaid
flowchart TD
  A[Landing page] --> B[Plain-English intake]
  A --> C[Manual workload form]
  B --> D{LLM returns JSON?}
  D -- valid --> E[Review screen: inferred fields marked]
  D -- invalid, timeout, or off --> C
  C --> E
  E --> F[Cost engine - deterministic]
  F --> G[Report page + chart]
  G --> H[Email capture]
  H --> I[(Postgres / D1)]
  G --> J[Public share URL + OG image]
```

## Data flow

1. The visitor describes their workload in words, or fills the form directly.
2. The intake route sends the description to an LLM with a strict prompt and parses the reply
   with a Zod schema. Anything that fails validation goes back to the manual form with the error
   shown; the tool works with the LLM switched off.
3. The reviewed workload lines go to the cost engine, which is pure TypeScript with no network
   calls. Levers run in order: downgrade, caching, batch, routing, committed capacity.
4. The report renders and, if the visitor wants it saved, is stored against a public slug.
5. The OG image is generated from the same numbers, so the share card cannot drift from the page.

## Stack and why

- **Next.js App Router with TypeScript.** Server routes keep the LLM key off the client, and the
  share pages and OG image route ship as one deployable unit. TypeScript because the cost engine
  is the product and its inputs come from a language model.
- **Tailwind.** Fast enough to keep visual work inside the time budget, and it is not a template.
- **Zod** for the LLM contract: one schema validates the model's output and types the result.
- **Vitest** because the engine is pure functions and needs no DOM.

## Keeping LLM cost and latency bounded

- One LLM call per intake, a hard input length cap, and a 12 second timeout.
- A hard daily spend cap on the key, enforced in code as a counter and at the provider as a
  budget; when the cap is hit the intake falls back to the manual form and says so.
- Per-IP rate limiting on both the intake and the lead form.
- Everything after intake is deterministic, so a report costs nothing to recompute.

## At 10,000 reports a day

- Keep the engine in-process: it is microseconds of CPU. Move it behind a queue only if reports
  need recomputing when prices change.
- Cache reports by a hash of the workload lines, so identical inputs share one row and one image.
- Put the LLM intake behind its own rate-limited service with a shared daily token budget.
- Replace per-IP limiting with a signed session plus IP, because shared NATs would starve offices.
- Serve public report pages from the edge cache with a short TTL and a read replica behind it.

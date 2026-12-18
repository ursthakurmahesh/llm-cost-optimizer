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

- One LLM call per intake, a 2000-character input cap, and a 15 second timeout.
- A hard daily ceiling on the key. Each call's worst case is priced from the model's own list rate
  and the route refuses before spending if the day's total plus that estimate would cross the cap;
  the actual cost from the provider's token counts is what gets recorded. When the cap is hit the
  intake falls back to the manual form and says so.
- Per-IP rate limiting on the intake (5 per 10 minutes), on share-link creation (20 an hour) and on
  the lead form. It is an in-memory fixed window: correct on one instance, and the note in
  `rateLimit.ts` says so rather than pretending otherwise.
- Everything after intake is deterministic, so a report costs nothing to recompute.

## Storage

One `Store` interface, two implementations: Postgres when `DATABASE_URL` is set (Neon, Supabase or
any Postgres; tables created on first use, every value a bound parameter) and a file store under
`.data` for local development. A shared report is stored as a snapshot of the workload and the
rendered numbers, keyed by a short id; leads are a separate record keyed by that id, which is why
the public page cannot show an email even by accident.

## At 10,000 reports a day

- Keep the engine in-process: it is microseconds of CPU. Move it behind a queue only if reports
  need recomputing when prices change.
- Cache reports by a hash of the workload lines, so identical inputs share one row and one image.
- Put the LLM intake behind its own rate-limited service with a shared daily token budget.
- Replace per-IP limiting with a signed session plus IP, because shared NATs would starve offices.
- Serve public report pages from the edge cache with a short TTL and a read replica behind it.

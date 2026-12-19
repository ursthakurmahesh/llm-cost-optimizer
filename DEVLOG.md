# Dev log

A chronological engineering log: what was done, in what order, and what went wrong. `BUILD_LOG.md`
is the six-day summary in the format the brief asks for; this file is the raw sequence, including
the parts that did not work. Newest last.

## 17 December — scaffold and engine

- Next.js 16 + TypeScript + Tailwind scaffolded. Chose the App Router because the API routes, the
  OG image and the pages then ship as one unit and the LLM key never touches the client.
- Cost engine written as a pure function: `computeReport(lines)`. Levers applied in a fixed order
  to a running total, because applying caching to the model you have just recommended replacing
  produces a saving that does not exist.
- Zod schema for the intake output and the prompt, both before any UI existed.
- 10 tests: 7 on the engine, 3 on validating model output.

## 18 December — prices, form, results page

- Every price checked against the provider's own page. The line-up had moved a generation past
  what memory suggested: GPT-6.3 Astra down to GPT-6 Luna, Claude Fable 5.2 / Sonnet 5.5 / Haiku
  5.5, Gemini 4 Carbon / Neon / Hydrogen. A test now refuses a model without a source URL, a
  checked date and a verified flag.
- Workload form: multiple lines, persisted to localStorage, validated with the same schema the
  engine uses.
- Results page built, then rendered in headless Chromium and looked at. It was wrong in a way no
  test caught: the options table was sorted by price, so a model below the user's quality bar sat
  above the recommendation. Fixed by ordering options that clear the bar first.
- A second render caught a worse one: the line header showed the total after every lever next to a
  table showing list price, so "$1,136 to $16 a month" sat above a $38 row. Fixed with an explicit
  ladder in cents, and two tests that pin the ladder to the total.
- CI broke once on a lint rule about setting state inside an effect, fixed by restructuring rather
  than suppressing.

## 18 December, late — intake, share loop

- Plain-English intake wired end to end: route, validation, reconciliation against the price table,
  and a typed failure for every mode (no key, timeout, provider error, bad JSON) that falls back to
  the form with a readable reason.
- Share loop: `POST /api/reports` stores a snapshot, `/r/[id]` renders it, `/r/[id]/opengraph-image`
  draws the card with the saving on it.
- The OG image route failed at request time, not build time: the renderer refuses a box with more
  than one child unless it declares `display: flex`. Every box now states it.
- Rate limits and the daily LLM ceiling added, both tested.
- 45 tests.

## 19 December — deploy, live intake, sixth provider

- Deployed to Vercel. First deploy worked; share links did not, because the file store cannot write
  on a serverless filesystem. Created a Neon Postgres project, set `DATABASE_URL`, redeployed.
- The intake then failed with a 400 from the provider. Cause: the environment value had been piped
  into the Vercel CLI with a trailing newline, so the model id contained one. Re-added with
  `printf '%s'` and it worked. Test the live endpoint, not the "variable added" message.
- Live intake verified with the brief's own example sentence: two workload lines, inferred fields
  marked.
- Groq added as the sixth provider from its own docs page (its marketing pricing URL redirects
  now), and Google's smallest model added. `PRICING_SOURCES.md` records which providers publish
  fewer than three priced models and why nothing was invented to fill the gap.
- Lead capture built: form, storage, transactional email through Resend with an outbox fallback,
  and the abuse rules. 54 tests.

## What I would do differently

- Look at the rendered page before writing the second test suite. Two of the three real bugs were
  visual.
- Add the deploy on day one. Three features were verified locally and then behaved differently on
  the host, and every one of those gaps cost more to find late than to find on day one.

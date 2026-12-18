# Meterline cost optimiser

A free tool that answers one question for anyone paying for an LLM API: which cheaper model would
do the same job, and what are the pricing levers you are not using? You describe your workload in
plain English or in a form, and get a cost breakdown with a downgrade recommendation, caching,
batch, routing and committed-capacity savings, plus a public report URL you can share.

Status: Day 4 of 6. Built: the verified price table, the deterministic cost engine, the
plain-English intake end to end (textarea, server route, schema validation, manual fallback), the
workload form with persisted state, the results page with the lever chart and per-line options,
and the share loop (public report URL, generated Open Graph and Twitter card, per-IP rate limits,
a 2000-character cap and a hard daily LLM ceiling). Not built yet: lead capture and transactional
email, the deploy, and the last four documents. The day-by-day record is in `BUILD_LOG.md`; the
two files that are his to write are marked as placeholders.

## Quick start

```bash
npm install
npm test          # 45 tests
npm run typecheck
npm run lint
npm run dev       # http://localhost:3000
```

Environment variables, all documented in `.env.example`:

```
LLM_API_KEY=                 # server only, never in the client bundle
LLM_BASE_URL=                # any OpenAI-compatible endpoint
LLM_MODEL=
LLM_DAILY_SPEND_CAP_USD=5    # a call that would cross this is refused, not made
DATABASE_URL=                # Postgres for shared reports and leads
NEXT_PUBLIC_SITE_URL=        # the deploy URL; Open Graph cards are built from it
```

Nothing is required to run it locally: with no key the intake says so and the manual form takes
over, and with no `DATABASE_URL` reports and leads go to a file store in `.data`.

## Decisions

1. **Deterministic cost engine, LLM only at the edge.** The model turns words into structured
   workload lines and nothing else. Money maths in a language model is a bug waiting to happen,
   and the brief's whole point is knowing where not to use AI.
2. **Levers applied in a fixed order to a running total.** Downgrade, then caching on the
   replacement model, then batch on the waitable share, then routing on what is left, then
   committed capacity. This is what stops the tool double counting a caching saving on a model the
   user has already been told to leave.
3. **Zod at the LLM boundary.** The model's JSON is untrusted input; one schema validates it and
   types it, and a failure falls back to the manual form with the reason shown.
4. **Next.js App Router.** One deployable unit for the pages, the API routes that hold the key, and
   the OG image route, with no separate backend to keep in sync.
5. **Prices as data with provenance.** Each model carries its official pricing URL, the date it was
   checked, and a `verified` flag, so the app can refuse to look confident while a number is stale.

6. **A shared report is a snapshot behind an id, and storage is one interface.** The server
   recomputes the numbers from the submitted workload and stores the result, so a link sent to a
   team does not change when a provider changes its prices, and the numbers on a public page never
   come from the browser. Postgres and a local file store sit behind the same `Store` interface, so
   the deploy needs one environment variable and local development needs none.

## Screenshots

Rendered from this build at 1280px, in headless Chromium:

![The workload form](docs/form.png)

![The report page](docs/report.png)

![The public share page](docs/share.png)

![The generated Open Graph card](docs/og.png)

The demo video link and a screenshot of the deployed URL land with the deploy.

# Meterline cost optimiser

A free tool that answers one question for anyone paying for an LLM API: which cheaper model would
do the same job, and what are the pricing levers you are not using? You describe your workload in
plain English or in a form, and get a cost breakdown with a downgrade recommendation, caching,
batch, routing and committed-capacity savings, plus a public report URL you can share.

Status: Day 3 of 6. Built: the verified price table, the deterministic cost engine, the
plain-English intake schema and prompt, the workload form with persisted state, and the results
page with the lever chart and per-line options. Not built yet: the public share URL and Open
Graph image, lead capture and storage, transactional email, rate limiting, and the deploy. The
day-by-day record is in `BUILD_LOG.md`; the two files that are his to write are marked as
placeholders.

## Quick start

```bash
npm install
npm test          # 10 tests
npm run typecheck
npm run lint
npm run dev       # http://localhost:3000
```

Environment variables (none needed on Day 1; listed here as they land):

```
LLM_API_KEY=            # server only, never in the client bundle
LLM_DAILY_SPEND_CAP_USD=5
DATABASE_URL=           # report and lead storage
EMAIL_API_KEY=          # transactional email
```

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

## Screenshots

The form and the report page, rendered from this build:

![The workload form](docs/form.png)

![The report page](docs/report.png)

A third screenshot of the deployed share page, and the demo video link, land with the deploy.

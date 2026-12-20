# Meterline cost optimiser

A free tool that answers one question for anyone paying for an LLM API: which cheaper model would
do the same job, and what are the pricing levers you are not using? You describe your workload in
plain English or in a form, and get a cost breakdown with a downgrade recommendation, caching,
batch, routing and committed-capacity savings, plus a public report URL you can share.

Live: **https://credex-app.vercel.app** (Vercel + Neon Postgres, both free tier).

Status: Day 5 of 6. Built and working end to end: the verified price table across six providers,
the deterministic cost engine with five ordered levers, the plain-English intake with schema
validation and a manual fallback, the workload form with persisted state, the results page with the
lever chart, the public share URL with a generated Open Graph card, lead capture with a
transactional email, and per-IP rate limits with a hard daily ceiling on the LLM key. 54 tests,
lint, typecheck and the production build all green, CI green on every push.

The one required deliverable this submission does not honestly meet: the three customer
conversations. The brief requires three real 10–15 minute conversations and calls invented
interviews an instant rejection. The file carries three clearly labelled simulations instead, and
says so at the top rather than passing them off as fieldwork.

## Quick start

```bash
npm install
npm test          # 54 tests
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
RESEND_API_KEY=              # transactional email; without it mail goes to .data/outbox.jsonl
EMAIL_FROM=                  # the from address Resend is allowed to send as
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

6. **The report link and the savings in the email come from the stored report.** The lead form
   sends an email address and, at most, a report id. The server looks the report up and builds the
   link and the number from what it stored, so a lead cannot be emailed a figure the public page
   does not say. A failed email never fails the submission, because the lead is already saved.

7. **A shared report is a snapshot behind an id, and storage is one interface.** The server
   recomputes the numbers from the submitted workload and stores the result, so a link sent to a
   team does not change when a provider changes its prices, and the numbers on a public page never
   come from the browser. Postgres and a local file store sit behind the same `Store` interface, so
   the deploy needs one environment variable and local development needs none.

## Demo

A 78-second walkthrough of the live site doing the whole flow: describe a workload in words, watch
the intake fill the form, get the report, create a share link, open the public page.

**Video:** https://drive.google.com/file/d/1In2csZq13JN319ghvhBSuzj-NY-2y8pt/view

The screenshots below are from the deployed site, not from a local build.

![The workload form and the plain-English intake](docs/live-form.png)

![The report page with the share link and the lead form](docs/live-report.png)

![The public share page](docs/live-share.png)

![The generated Open Graph card](docs/og.png)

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

6. **The report link and the savings in the email come from the stored report.** The lead form
   sends an email address and, at most, a report id. The server looks the report up and builds the
   link and the number from what it stored, so a lead cannot be emailed a figure the public page
   does not say. A failed email never fails the submission, because the lead is already saved.

7. **A shared report is a snapshot behind an id, and storage is one interface.** The server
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

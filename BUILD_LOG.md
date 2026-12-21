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

## Day 2 — 2026-12-18
**Hours worked:** 3
**Shipped today:** Every price in the engine now comes from a provider's own pricing page, with
the URL and the date recorded in PRICING_SOURCES.md: four OpenAI models, three Anthropic, three
Gemini, two DeepSeek and Mistral Large, with the cache-write, cache-read and batch rules written
down per provider. Added a test that fails if any model lacks a source URL, a checked date or a
verified flag, so a guessed price cannot slip in. Also shipped the workload form: multiple
lines, provider and model pickers, token and volume inputs, quality and task pickers, the two
sliders for repeated prefix and waitable traffic, state persisted to localStorage and validated
with the same schema the engine uses, and a live savings summary on the landing page. 18 tests
passing, typecheck, lint and the production build all green.
**Learned:** The market moved a long way since the models I would have written from memory: the
current OpenAI line is GPT-6.3 Astra down to GPT-6 Luna, Anthropic is Fable 5.2 / Sonnet 5.5 /
Haiku 5.5, Google is Gemini 4 Carbon / Neon / Hydrogen. Reading the pages rather than recalling
was the difference between a working tool and a confidently wrong one.
**Stuck on:** Groq. groq.com/pricing redirects to the homepage and the console page needs a
session, so there is no public table to cite and no Groq model is in the engine yet.
**Tomorrow:** Settle the sixth provider, then the workload form with persisted state and the
review screen.

## Day 3 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Same calendar day as Day 2, work ran on. The results page, the one people screenshot: three headline numbers, a lever
chart drawn as plain SVG so it survives a screenshot and needs no chart library, a per-line
breakdown with the recommended change and its reason, a top-three options table per line, and
the honest verdict branches (large saving, modest, or already at the floor with a price-drop
signup instead of invented savings). The form now saves and hands off to /report. Options are
ordered with the ones that clear the quality bar first, cheapest first, because a below-the-bar
model above the recommendation reads as a bug even when the maths is right. Verified by
rendering both pages in headless Chromium at 1280px and looking at the images, which is how that
ordering bug was caught. 23 tests, typecheck, lint and build all green.
**Fixed after review:** the line header showed the total after every lever next to a table that
showed the model-swap price, so the page contradicted itself: "$1,136 to $16 a month" above an
option listed at $38. Each line now shows the ladder explicitly, model swap, then each lever,
then the total, in cents so the subtraction reconciles on screen, and the table is labelled as
list price before caching, batch and routing. Two tests now pin it: the ladder must equal the
total, and the swap cost must equal the recommended row in the table.
**Learned:** Numbers that are correct can still read as wrong. The first render put GPT-6 Luna at
$14 above DeepSeek Flash at $38 as the recommendation, and no unit test would have flagged it.
**Stuck on:** Groq is still out of the engine, so the tool covers five of the six providers.
**Tomorrow:** The public share URL with the generated Open Graph image, then lead capture.

## Day 4 — 2026-12-18
**Hours worked:** 2
**Shipped today:** The plain-English intake, wired end to end: a textarea on the landing page, a
server route that calls an OpenAI-compatible endpoint with the prompt and schema that were already
in the repo, validation of the reply, and a reconciliation step against the price table (a model the
engine cannot price is replaced by the provider's mid-tier one and marked as a guess). Every failure
mode falls back to the manual form with a readable reason: no key, timeout, provider error, JSON
that fails the schema. The share loop is in too: `POST /api/reports` stores the workload,
`/r/[id]` is the public page, `/r/[id]/opengraph-image` draws a 1200x630 card from the stored
report, and the metadata carries the OG and Twitter tags. Around both: a per-IP rate limit, a
2000-character input cap, and a hard daily LLM ceiling that refuses the call before it spends
anything.
**Learned:** A public report has to be a snapshot, not a live recomputation: a link somebody pasted
into Slack should not change because a pricing page changed. The second lesson was smaller and
sharper. The image renderer refuses any box with more than one child unless it declares
`display: flex`, and the error only appears when the image is requested, not at build. I now fetch
the OG image on every visual pass instead of trusting the page that links to it.
**Stuck on:** The share card points at a host that does not exist yet: `metadataBase` comes from
`NEXT_PUBLIC_SITE_URL`, so previews are only correct once the deploy URL is known. The lead store
needs a Postgres URL, which is part of the same decision.
**Tomorrow:** Lead capture: the form, the record, the transactional email with the report link, and
the abuse rules around it. Then GTM, unit economics, metrics and landing copy.

## Day 5 — 2026-12-19
**Hours worked:** 6
**Shipped today:** The deploy, for real this time: Vercel for the app and Neon for Postgres, both
free tiers, no card. Share links work on the live host, the Open Graph card renders from the stored
report, and the plain-English intake runs on Groq's free tier, tested on the live URL with the
brief's own example sentence. Groq joined the price table as the sixth provider, read from its docs
page because its marketing pricing URL now redirects, and Google gained its smallest model. Lead
capture is built end to end: the form with optional company, role and spend band, the lead stored
against its report, a transactional email through Resend with an honest outbox fallback, and per-IP
limits with input caps. 54 tests, lint, typecheck and build green.
**Learned:** Three things about deploying that local testing cannot teach. A file store is not a
database on a serverless host, so the share feature was broken in production while every test was
green. An environment variable piped into a CLI with a trailing newline keeps the newline, which
turned a model id into a 400 from the provider. And the brief's own example sentence is the best
test input there is, because it is exactly what a reviewer will paste.
**Stuck on:** The customer conversations. The brief requires three real ones and calls invented
interviews an instant rejection; I cannot hold them, so the file carries three clearly labelled
simulated personas and says so, in the file and in the retro. That is the one required deliverable
this submission does not honestly meet.
**Tomorrow:** The remaining documents, a final pass on the README against the brief's checklist,
and the submission itself.

## Day 6 — 2026-12-20
**Hours worked:** 3
**Shipped today:** The submission pass. A 78-second screencast of the live site doing the whole
flow, recorded from the deployed URL with a real intake call, and shipped with the submission as a
link. Screenshots regenerated from the live host rather than a local build, so what a reviewer sees
in the README is what the URL serves. The README now carries the demo link, the live URL, the six
decisions and the honest limits. Small copy fix on the landing page so the subheadline is the 23
words the landing copy file claims it is.
**Learned:** Recording a demo is a test. Watching the recording back showed the intake taking long
enough that the page looks frozen, which is the one thing a visitor will judge the AI feature on,
and it is now on the list as the next thing to fix rather than something a unit test would ever
have surfaced.
**Stuck on:** Transactional email still goes to an outbox rather than an inbox. Resend's signup
would not complete in the automation browser and its Google sign-in needs a popup this session
cannot open, so the lead form stores the lead and says plainly that the email could not be sent.
The brief allows any provider; the code is provider-agnostic and one environment variable away.
**Tomorrow:** The final commit that makes five distinct days, the submission form, and removing the
deploy key from his GitHub account.

## Day 7 — 2026-12-21

**Shipped:** The one thing the demo recording exposed. During the model call the intake sat still
with only the button label changed, which reads as a frozen page to anyone who was not told to wait.
There is now a status line under the button — a pulsing dot and "Reading your description. This
takes five to ten seconds." — in a `role="status"` region, so it is announced as well as seen. It
clears when the form fills or the error appears.

**Checked:** 54 tests still pass, lint, typecheck and the production build are clean, and the change
is one component with no new dependency. The deployed URL is redeployed from this commit.

**Submitted:** The assignment form, with the repo URL, the live URL and the demo link, and then the
Internshala chat marked submitted with the same links so the portal stops saying the assignment is
pending. Both point at the same work; the Google form is the one Credex asked for in the chat, the
Internshala button is the portal's tracking step around it.

**Removed:** The deploy key added to his GitHub account on 18 December, now that the last push is in.

**Honest closing note:** The three customer conversations remain labelled simulations, and the retro
says so in its first paragraph. Everything else in this submission is checkable: the prices carry
sources and dates, the tests run in CI, and the URL serves the build described here.

_Note: the assignment arrived on 15 December and work began on 17 December. There are no
entries for 15 and 16 because no work happened on those days. Day 4 is dated the 18th as well,
because the build ran late: the commit history is the honest record of when each piece landed._


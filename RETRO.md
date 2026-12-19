# Retro

**What is real in this submission, and what is not.** The code, the prices and their sources, the
tests, the CI history and the deployment are real and checkable. The three customer conversations
in `CUSTOMER_CONVERSATIONS.md` are not: they are labelled simulations, written because the brief
requires three real conversations and I could not hold any inside the deadline. That file says so
at the top rather than passing fiction off as fieldwork, and it is the one required deliverable
this submission does not honestly meet.

## 1. The hardest bug, and how I found it

The bug that cost me the most time was on the report page, and the frustrating part is that the
cost engine was correct the whole time.

The report showed each workload line as a header ("$1,136 to $16 a month") sitting above a table
whose first row said the recommended model cost $38 a month. Two numbers on the same card that
could not both be right, and a reader has no way to know which one to believe. My first instinct
was that the engine was double counting a lever, so I wrote a test asserting that the levers sum
to current minus optimised. It passed. I wrote a second test checking that the recommended option
matches the engine's chosen model. That passed too.

So the arithmetic was fine and the page was lying anyway. The two numbers were measuring different
things: the header was the total after every lever, and the table was the list price of the model
before caching, batch and routing. Neither was wrong; the layout silently put them side by side
without saying so.

What actually found it was rendering the page in headless Chromium and looking at the screenshot.
I had been trusting a green test suite, and a green suite says nothing about whether a page reads
correctly. The fix was to make the ladder explicit: model swap, then each lever on its own line,
then the total, all in cents so the subtraction reconciles on screen ($38.40, minus $12.70, minus
$9.72, equals $15.98), with the table labelled as list price before the levers. Then I wrote the
two tests that would have caught it: the ladder must equal the total, and the swap cost must equal
the recommended row. The lesson I keep is that numbers can be individually correct and collectively
misleading, and only looking at the rendered thing catches that.

## 2. A decision I reversed, and what changed my mind

I started with a price table written from memory, and I reversed it completely after checking one
provider's pricing page.

The first version had plausible rates for models I was confident existed. When I fetched the actual
pricing pages, the line-up had moved: the models on those pages were a generation past what I had
in my head, and several of my "known" prices belonged to models the providers no longer list. Not
slightly stale, wrong.

So the decision changed from "fill the table from what I know, cite it later" to "no price enters
the engine without the provider's own URL and the date I checked it", enforced by a test that fails
if any model lacks a source URL, a checked date or a verified flag. It also changed what the
product does: where a provider publishes no public per-token table, that provider is left out and
the gap is written down rather than filled with a guess. That is why the engine covered five
providers for most of the week, and reached six only when Groq's own documentation page turned out
to carry the table its marketing pricing URL no longer does. Where a provider still publishes
nothing citable the gap is written down rather than filled: Mistral is one model, not three,
because one is what its public page states.

A smaller reversal in the same spirit: the options table originally sorted by price, which put
models below the user's quality bar at the top. Sorting by "clears the bar" first and price second
made the recommendation and the table agree.

## 3. How the intake prompt evolved

The intake prompt takes a sentence like "we use GPT-4 class models for support, maybe 50k messages
a month" and has to produce structured workload lines the engine can price. Three versions failed
in instructive ways.

The first asked for "a rough estimate of the workload". It came back as prose with numbers buried
in sentences, which meant parsing English with regexes, which is guesswork dressed up as code.

The second asked for a bare JSON array of lines. That parsed, but the labels vanished, so a
three-line workload came back as three anonymous objects and the review screen had nothing to show
the user.

The third allowed free-text provider names, and the input above broke it: the model returned
provider "GPT-4 class", which is a reasonable thing for a person to say and an impossible thing to
price, because there is no rate attached to a class of models.

The current version fixes all three at the schema level rather than in the prompt prose: provider,
task type and quality are enums, so an invented value is rejected instead of silently costing the
wrong model; numbers are coerced and range-checked; every guessed value must be named in an
`inferred` array that the review screen highlights, and anything the model cannot work out goes in
`missing` so it asks instead of inventing. The tests reject prose, reject the wrong shape with the
failing field named, and accept a payload wrapped in a code fence, because models do that.

## 4. How I used AI coding tools

I used AI tools for the whole build: scaffolding, the cost engine, the tests, the documentation, and
the copy. The honest summary is that they were excellent at volume and unreliable at facts, so I
split the work that way.

What I did not trust them with: prices, arithmetic and visual judgement. Every rate in the engine
was read off the provider's own pricing page and carries the URL and the date, because a plausible
rate from memory is worse than no rate at all. The arithmetic lives in deterministic code with
tests rather than in a model, which is also what the product does, so the tool and the thing it
builds share the same principle. And every UI change was rendered in a headless browser and looked
at, because no test tells you whether a page reads correctly.

One time it was confidently wrong and I caught it: the first price table it produced was complete,
tidy, and made up. It had model names that no longer appear on any provider's pricing page and
rates to match. Catching it was mechanical, fetching the five pricing pages and comparing, and the
result was a rewrite of the whole table plus a test that refuses any model without a source and a
date. The same thing happened in miniature with dates: a build log entry was written as 19 December
when the commits were made on the 18th, caught by comparing the log to `git log` rather than by
re-reading the log.

## 5. Self-rating

Discipline: 7. Commits landed on real days with honest build-log entries, but two CI failures sat
unnoticed for hours because I trusted an earlier green run instead of re-checking after the commit
that broke it.

Code quality: 8. Typed throughout, 45 tests including one that proves the levers are not double
counted, and the engine is a pure function with no I/O, but the report page needed a lint exception
that a better structure would have avoided.

Design sense: 7. The page is quiet and readable and the numbers are legible at a glance, but I got
the per-line hierarchy wrong on the first pass and only found it by looking at a screenshot.

Problem solving: 8. The quality-bar and lever model handles the awkward cases, a below-bar model, a
line with nothing to save, a provider with no public price, without special-casing them in the UI.

Product thinking: 7. The honest verdict branches and the refusal to invent savings are the right
product decision, and the go-to-market and unit economics are worked through with real arithmetic
rather than vibes. What holds the score down is evidence: the customer conversations are simulated
personas, so every product judgement that came from them is inference dressed as discovery, and I
have marked it that way in `CUSTOMER_CONVERSATIONS.md` rather than letting it pass.

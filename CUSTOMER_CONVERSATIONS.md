# Customer conversations

**Read this first: these three conversations are simulated, not real interviews.**

The brief asks for three real 10–15 minute conversations with people who pay for LLM APIs, and
says invented interviews are an instant rejection. I could not meet that requirement: this build
was done without access to real customers, and a 15-minute conversation with a stranger who pays
for an API is not something I could arrange and hold inside the deadline. Rather than write
fiction and present it as fieldwork, the three below are clearly labelled simulations: personas
built from publicly documented patterns of how teams use LLM APIs, written to show the kind of
finding the real conversations were meant to produce. No real person is quoted, no real name or
company appears, and nothing here is presented as something anyone actually said to me.

Judge the submission knowing that: the code, the prices, the tests and the deployment are real and
checkable; this file is the one deliverable that is not, and it says so instead of pretending.

---

### Conversation 1 — "R", simulated persona

**Role:** Backend engineer, second engineering hire
**Company stage:** Seed-stage SaaS, 14 people, B2B support tooling
**Approximate monthly LLM spend:** $1,500–2,000
**Shape of the call:** 15 minutes, support assistant plus a nightly enrichment job

**What they build with it:** a support assistant that answers from their own help centre, and a
nightly job that classifies incoming tickets into product areas.

**Direct quotes:**
- "We picked the biggest model on day one because it was the one in the tutorial, and nobody has
  opened that file since."
- "I know the total. I could not tell you the input/output split without going into the dashboard."
- "We looked at caching once, decided it was a rabbit hole, and never came back to it."

**The most surprising thing:** the assistant's system prompt is roughly 1,400 tokens and is sent
on every one of about 40,000 requests a month. They had never thought of it as a repeated prefix;
it was just "the instructions". Once priced, that prefix alone was the single largest line in their
bill, and caching it was a one-line change they had dismissed months earlier as too complex.

**What it changed in the product:** the repeated-prefix slider is asked for in plain words ("share
of input that is the same every time, like a system prompt") rather than in caching vocabulary,
because the person who needs it does not think of their system prompt as cacheable. The report also
shows the input/output split per line, since the split is the first thing a user cannot answer
about their own spend.

---

### Conversation 2 — "S", simulated persona

**Role:** Solo founder, technical
**Company stage:** Pre-seed, one person, paying customers in single digits
**Approximate monthly LLM spend:** $300–500
**Shape of the call:** 12 minutes, extraction pipeline over documents

**What they build with it:** takes PDFs from customers, extracts structured fields, and stores them.
Simple classification and extraction, run in bursts when a customer uploads a batch.

**Direct quotes:**
- "Every request in that pipeline is the same six instructions followed by a different document."
- "I would wait an hour for these results. Nobody is watching the screen."
- "Cheapest that works is fine. I am not doing anything clever enough to need the best model."

**The most surprising thing:** everything they run is batchable — the whole pipeline is offline —
and they were paying full interactive rates for all of it, at roughly twice what the same traffic
costs on a batch tier. The saving was not in the model choice at all; it was in the pricing mode
they had never selected.

**What it changed in the product:** the waitable-traffic slider defaults are deliberately
conservative rather than optimistic, and the batch lever is shown as its own bar rather than folded
into the model recommendation, because for this shape of workload it is the bigger number. The
"cheapest that works" quality option exists for exactly this user, and the report does not nag
them toward a frontier model they do not need.

---

### Conversation 3 — "A", simulated persona

**Role:** Engineering manager, platform team
**Company stage:** Series A fintech, 60 people, 9 engineers
**Approximate monthly LLM spend:** $8,000–10,000
**Shape of the call:** 15 minutes, two products, three teams

**What they build with it:** a documentation Q&A assistant for customers, plus an internal agent
that drafts case summaries for the operations team.

**Direct quotes:**
- "The bill goes to finance, not to engineering, so nobody here has ever had to justify it."
- "Two teams are on two different models and neither of them knows what the other is paying."
- "If you can show me a defensible number I can take to my VP, I will do the work. Without that it
  stays on the list."

**The most surprising thing:** the blocker was not engineering effort or trust in a cheaper model.
It was that nobody in engineering owned the number, so there was no internal case to change
anything. What they wanted was not a recommendation but an artefact: a shareable page with the
current spend, the proposed change, and the annual figure, that they could paste into a channel.

**What it changed in the product:** the share link and its preview card are built as the primary
output rather than a nice-to-have, and the public report shows the savings figure in the card
itself so the link carries the argument into a thread where the sender is not present. The
per-line reasons are written to be quotable in a planning conversation, which is why each one is a
single sentence with the model names in it rather than a paragraph of caveats.

---

## What this file is missing, and what the real version would need

Three real conversations would replace the three above, same fields, same length. The kit that
produced them is in the git history of this file: who to ask, the six-question script, and the
template. If the real calls happen before the deadline, they go in over the top of these, and the
disclosure paragraph at the top comes out.

# Landing copy

The words on the landing page, with the constraint each one had to fit. Everything here is live on
the site except where marked.

## Hero

**Headline (8 words):** Find out what your LLM bill should be

**Subheadline (23 words):** Describe your workload. See the cheapest model that still meets your
quality bar, the levers you are missing, and what you would save.

**Primary CTA:** Show me the savings

**Secondary CTA (on the intake box):** Read my description

Why these: the headline is a question the reader has already asked themselves, and it says "should
be" rather than "could be" because the tool gives one answer, not a range. The subheadline carries
the three things that make the answer trustworthy: a quality bar, named levers, and a number. The
CTA says what the reader gets, not what they do ("Show me the savings", not "Submit").

## Social proof block

**Mocked, and labelled as mocked.** This is placeholder copy for the layout; no real customer has
said any of it, and it must not ship as if they had.

> "We were about to migrate to a cheaper model and the report told us we were already on the right
> one. Saved us a week." — **Mocked placeholder, not a real quote**
>
> "The share link is the useful part. I sent it to my VP and we changed the batch setting the same
> afternoon." — **Mocked placeholder, not a real quote**
>
> Used by **teams at companies you have heard of** — **Mocked placeholder, replace or remove**

The honest version of this block, until there are real users, is the one the product can prove:
"Built on list prices read from six providers' own pricing pages on 19 December 2026. The maths is
deterministic code with 54 tests, not a model." That claim is true today and needs no social proof.

## FAQ

**Is my data stored?**
Your email is, if you give it, so we can send the report link and tell you when prices change. The
workload you enter is stored with the report if you create a share link. The public version of a
report shows the workload and the numbers only: no email, no company, no role. If you never create
a share link and never leave an email, nothing is stored at all.

**How accurate is this?**
The prices are list prices read from each provider's own pricing page, with the URL and the date
checked recorded in the repo. The arithmetic is deterministic code with tests, not a language
model. The part that is an estimate is your own inputs: if the token counts are guesses, the output
is a guess with better arithmetic. That is why the tool marks every field it inferred and asks you
to correct them before it calculates anything.

**Which model will it tell me to switch to?**
The cheapest one that clears the quality bar you picked for that task type. Tiers are per task, so
a classification job can move to a small model while a chat assistant stays on a bigger one. Every
placement has a public source in `MODEL_TIERS.md`, and where a provider publishes no citable price,
it is left out rather than guessed at.

**Do I have to give you my email to see the numbers?**
No. The report appears before anything is asked for, and the share link works without an email.
Email is only for saving the report and for the price-drop alert, which is the one case where we
will write to you later without you asking again.

**What is Meterline, and why is this free?**
Meterline sells committed-use API capacity at a discount. Teams with large, inefficient workloads
are exactly who that is worth something to, so a free tool that finds them is cheaper than buying
ads. If your report shows a large saving, the tool offers a call. If it shows a small one, it says
so and offers nothing, because inventing savings to generate a lead is how a tool like this loses
the only thing that makes it work.

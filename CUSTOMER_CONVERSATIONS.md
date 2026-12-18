# Customer conversations

**Status: not written yet.** The three conversations below have to be real, with people who pay
for LLM APIs. This file is the kit for doing them in one evening: three 15-minute calls, three
sets of notes. Everything except the notes themselves is ready.

The brief says it plainly, so it is worth repeating here: invented interviews are easy to spot and
are an instant rejection. Notes written from imagination would fail the one check that is easiest
for them to make, and they would put three real people's words in someone's mouth. So this file
stays a worksheet until the calls happen.

## Who to talk to

Developers, founders or engineering leads who pay for an LLM API out of a company or personal card.
You need three. The easiest places to find them, in order: people you already know who have shipped
something with an LLM in it; your college seniors now working at product companies; founders in
Indian startup communities who are open about their stack; and anyone who has posted publicly about
a surprising OpenAI or Anthropic bill.

## How to ask (copy, paste, edit)

> Hey, quick favour. I am building a tool that tells a team whether they are overpaying for their
> LLM API, and I need to understand how real teams actually use it. Could I have 15 minutes this
> week? Three questions, no pitch, and I will show you the output for your own usage at the end.

Nobody needs a deck. Fifteen minutes is the ask, and keeping it to fifteen is the point.

## The 15-minute script

1. **What are you building, and what does the model do in it?** (2 min. Gets the task type: chat,
   classification, extraction, agents.)
2. **Which model, and why that one?** (3 min. The "why" is where the interesting answer lives:
   quality, habit, a benchmark someone read once.)
3. **Roughly what does it cost you a month, and do you know how it splits between input and
   output?** (3 min. Most people know the total and not the split. That gap is a finding.)
4. **Have you ever tried to cut it? What did you try, and what happened?** (3 min. Prompt caching,
   a smaller model, batching. Failures here are the most useful thing you will hear.)
5. **What would make you change model tomorrow?** (2 min. A price rise, a quality regression, a
   competitor doing something cheaper.)
6. **Show them the tool with their own numbers.** (2 min. Ask for permission first, use their real
   volume and token sizes, and watch their face when the number lands.)

Ask for direct quotes as you go, or record with permission. "Can I quote you on that?" takes a
second and makes the write-up trivial.

## Template, one per conversation

```
### Conversation 1 - <name or initials>

**Role:**
**Company stage:** (solo, seed, Series A, agency, enterprise)
**Approximate monthly LLM spend:**
**Date and length:**

**What they build with it:**

**Direct quotes:**
- "..."
- "..."
- "..."

**The most surprising thing they said:**

**What it changed in the product:**
```

## What to look for

The product changes that come out of these conversations are the section that scores. Listen for:
the spend split being unknown (make the report show input and output separately and loudly); people
who tried a cheaper model and reverted (that is the quality-bar idea, and the reason the tool will
not recommend a model below the bar the user sets); people who did not know caching or batch pricing
existed (that is the lever chart); and anyone who says they would need approval to switch (that is
the Meterline call).

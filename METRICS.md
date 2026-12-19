# Metrics

## North Star

**Qualified reports per week: reports where the optimised setup saves more than $500 a month.**

Not reports, not visits, not signups. A report with a $40 saving is a correct answer to a question
nobody was going to pay to solve, and counting it as progress would make the dashboard look healthy
while the business stayed still. $500 a month is roughly the point where an engineering lead will
take a change to their VP, which is the behaviour this tool exists to cause.

The brief warns that daily active users is the wrong answer for a tool people use a few times a
year, and it is right: this product has no retention loop by design. Someone uses it when their
bill changes or their model is deprecated, gets an answer, and leaves. The metric has to measure
how often it produces a decision-worthy answer, not how often anyone comes back.

## The three input metrics that drive it

1. **Completion rate: visits that produce a report.** If this falls below 35%, the form is asking
   for too much or the savings preview is not appearing fast enough. It is the cheapest thing to
   fix and the first thing to instrument.
2. **Share rate: reports that generate a public link.** This is the growth loop and the strongest
   signal that the result was surprising. Below 15% means the report reads as a quote rather than
   an argument.
3. **High-savings incidence: the share of reports over $500 a month.** This is the quality of the
   audience, not the product. If it drops, the traffic is wrong: people with small workloads are
   arriving, and they will never convert.

## What to instrument first

One event, with four properties: `report_created`, carrying the monthly saving in bands, the number
of workload lines, the task types, and whether the workload came from the plain-English intake or
the form. That single event answers the North Star, the high-savings incidence and the
intake-versus-form question at once.

Second, `lead_captured` with the report id and the spend band, and `share_link_created` with the
report id. Three events total. Everything else (page views, session length) is noise for a tool
used once a quarter.

Deliberately not instrumented: individual model choices, token counts, anything that would let a
report be tied to a person on the public side.

## What number would make me change direction

**If fewer than 15% of reports show more than $500 a month of savings, the thesis is wrong.** It
would mean the people arriving have workloads too small for committed capacity to matter, and the
tool is a utility rather than a lead-generation asset. The response would not be more traffic; it
would be aiming at bigger teams, which means gating the tool behind a spend question or going
straight to the invoice channel and treating the public tool as a demo.

A second tripwire: **if the share rate is under 10% while completion is over 50%**, people are
getting answers and not telling anyone, which means the result is not quotable enough. That is a
product problem in the report, not a marketing problem, and it would send the next week into the
report page rather than into distribution.

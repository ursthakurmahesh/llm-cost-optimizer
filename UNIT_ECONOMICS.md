# Unit economics

Every number below is an assumption with its reasoning attached, because a made-up figure with no
derivation is worse than a range. The point is the shape of the funnel, not the third decimal.

## What a converted customer is worth

Meterline sells committed-use capacity at a discount. Assume a mid-size team on **$2,500 a month of
list-price usage** that converts to a committed contract: **$30,000 a year of revenue**, sold at the
brief's flat 20% off list, so the customer pays $24,000 for $30,000 of capacity.

Assume Meterline buys capacity at **70% of list** (a committed-volume discount from the provider,
which is the business model). Cost of goods is $21,000, revenue is $24,000, so **gross profit is
$3,000 a year, a 12.5% gross margin**. That is thin, which is the honest picture of reselling
inference, and it sets everything else.

Call it **$3,000 of gross profit per customer per year**. A more aggressive reading, where Meterline
negotiates 60% of list, gives $6,000. Use $3,000 as the planning number.

## What a report is worth

The funnel, from the lead-capture and share design in the product:

| Step | Rate | Reasoning |
| --- | --- | --- |
| Visit → completed report | 40% | The form is one screen and the savings number appears live as you type |
| Report → email left | 7% | People leave an email to save a link they intend to send to someone |
| Email → call booked | 20% | Only the high-savings branch offers a call, and it offers it to maybe a third of reports |
| Call → paying customer | 25% | A committed-capacity contract is a procurement decision, not an impulse |

That is **0.14% of visits becoming customers**, or about **one customer per 700 completed reports**.

At $3,000 gross profit per customer, **each completed report is worth about $4.30 in gross profit**
(0.0014 × $3,000, with the 40% completion already applied: one customer per 1,750 visits, so $1.70
per visit). Any channel that costs more than that per visit loses money.

## Customer acquisition cost by channel

- **Community answers and Show HN:** $0 cash, maybe six hours of writing. At 1,500 visits that is
  $1.70 × 1,500 = $2,550 of expected gross profit against zero cash. This is why it is first.
- **Direct outreach, 20 messages:** $0 cash, two hours. Even at a 5% reply rate the cost per visit
  is nil.
- **Product Hunt:** $0 cash. Expect 500–1,500 visits in a day and almost nothing afterwards.
- **Newsletter sponsorship:** $1,500 for roughly 3,000 clicks. That is $0.50 a visit against $1.70
  of expected gross profit, so it works on paper and only on paper: the audience is broad, and the
  conversion will be far below the organic rate. Do not start here.
- **Paid search on "reduce OpenAI bill":** $3–8 a click, which is above the entire value of a visit.
  Never.

## The conversion rates this has to hit to be profitable

Blended CAC has to stay under **$3,000** to break even in year one. On organic channels it is
effectively zero, which is the only reason the maths works: at 700 reports per customer, the tool
has to be cheap to run. Inference cost is capped at $5 a day, so a month of running the whole
funnel costs under $150 in model calls plus hosting. That is the entire budget, and it is why the
LLM cap is a product decision, not an infrastructure detail.

## What would have to be true for $1M ARR in 18 months

$1M ARR at $30,000 a customer is **34 customers**. At one customer per 700 completed reports that
is **23,800 completed reports**, or about **44 a day for eighteen months**. At a 40% completion
rate that is 110 visits a day, sustained.

That is not a viral-tool number, which is the point: this is a lead-generation asset with a sales
motion behind it, not a consumer app. The realistic path is a mix: the tool produces maybe a third
of the pipeline and the invoice line and direct sales produce the rest.

What has to be true:
1. The average report shows a saving big enough to start a conversation. If the median is under
   $100 a month, nobody books a call, and the whole funnel collapses at step three.
2. The high-savings branch actually identifies teams with real spend. That means the workload form
   has to be accurate enough that a $9,000-a-month user gets a $9,000-a-month report.
3. Committed capacity keeps a margin. At 12.5% gross margin, one customer pays for a lot of reports;
   at 5%, it does not.
4. The 34 customers do not churn at renewal, which for a discount product is the real risk.

The number to watch is not signups. It is **the share of reports showing more than $500 a month of
savings**, because that is the population the sales motion can actually convert.

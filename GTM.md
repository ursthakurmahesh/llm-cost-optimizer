# Go to market

## Who this is for, precisely

The person who owns the LLM bill at a company big enough to have one and small enough that nobody
owns it full time: a **senior or staff backend engineer, or the engineering lead, at a Series A or B
SaaS company with 5 to 50 engineers**, shipping one or two LLM features in production. Not "AI
startups". The specific person is the one who has the provider's dashboard bookmarked and has never
had time to compare models.

The secondary user is the **solo technical founder** with a paid product, because their bill is
small in absolute terms but they are the whole decision-making process.

## The moment they need it

Two moments, and both are visible from outside.

1. **The first invoice that needs explaining.** A team ships an LLM feature, usage grows quietly,
   and one month the bill crosses a threshold somebody notices, usually a few hundred to a few
   thousand dollars. That week they search things like "how to reduce OpenAI API costs", "prompt
   caching savings", "cheaper alternative to GPT-4 class models".
2. **A deprecation notice.** A provider announces a model retirement and the team has to migrate.
   That is the one moment when changing models is already on the table, and a report that says
   which model to move to and what it saves arrives at exactly the right time.

## Where they spend time online

Hacker News (the pricing threads, not the front page), r/LocalLLaMA and r/ExperiencedDevs, the
Latent Space and MLOps Community Discords, the OpenAI and Anthropic developer forums, and a
specific set of X lists: people who post about inference costs. Newsletters that reach this person:
Ben's Bites, TLDR AI, Import AI, Lenny's.

## First 100 users in 30 days, no paid budget

- **Days 1–3.** Run the tool on ten realistic workloads and publish the results as a short post:
  "we priced the same support bot on six providers, here is the spread". Post it to Hacker News
  (Show HN), r/LocalLLaMA and the two Discords, with the tool linked at the end. The post is the
  content; the tool is the punchline.
- **Days 4–10.** Answer every pricing question in those communities for a week with a real report
  attached, not a pitch. Each answer is a link from a person who was already being asked the exact
  question.
- **Days 11–20.** Direct outreach: search X and HN for people describing a bill they did not expect
  in the last 30 days, and send each one a report built from what they publicly said. Twenty
  messages, each with a specific number for their workload.
- **Days 21–30.** Product Hunt launch, then a second post with the aggregate: what the first
  hundred reports showed about which levers people miss most. Aggregates get shared; tools do not.

The loop is the share card. Every report has a public URL whose preview states the saving, so the
tool spreads inside the thread where somebody is already arguing about cost.

## The one channel only Meterline could use

**The invoice.** Meterline already bills every committed-capacity customer monthly. Nobody else can
put a line in that email. For accounts whose usage pattern suggests they are leaving money on the
table, the invoice carries one line: "your workload would cost $X less on a smaller model, here is
the report". It reaches exactly the right person, at a moment they are already looking at a number,
with no acquisition cost at all. It is also the honest version of the sales motion: the discount
Meterline sells is only worth something if the workload underneath it is efficient first.

## What a good first week looks like

1,000 to 1,500 visits, 40% of them finishing a report, a quarter of those sharing a link, 6 to 8%
leaving an email, and three calls booked from the high-savings branch. If visits arrive and reports
do not, the form is the problem. If reports happen and shares do not, the result is not surprising
enough. If shares happen and emails do not, the ask is in the wrong place.

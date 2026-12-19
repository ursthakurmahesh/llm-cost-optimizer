# Pricing sources

Every price in `src/lib/pricing.ts`, with the official page it came from and the date checked.
Convention: Standard tier, short-context rates where a provider splits them; USD per 1M tokens.

Checked on **2026-12-18**.

## OpenAI

Source: https://platform.openai.com/docs/pricing - "Standard" table, Short rates (requests up to
272,000 input tokens). Batch: "eligible background requests are 30% below Standard for the 2-hour
completion window and 40% below Standard for the 8-hour window"; the engine uses 40%.

- gpt-6.3-astra: input $8.00 / output $40.00 - cached input $0.40 - 30m write $10.00 - 12h write $20.00 - checked 2026-12-18
- gpt-6.2-sol: input $2.00 / output $10.00 - cached input $0.10 - 30m write $2.50 - 12h write $5.00 - checked 2026-12-18
- gpt-6.1-terra: input $1.00 / output $5.00 - cached input $0.05 - 30m write $1.25 - 12h write $2.50 - checked 2026-12-18
- gpt-6-luna: input $0.10 / output $0.50 - cached input $0.01 - 30m write $0.125 - 12h write $0.25 - checked 2026-12-18

## Anthropic

Source: https://docs.anthropic.com/en/docs/about-claude/pricing - "Model pricing", columns
Input / Output / 5m writes / 1h writes / Hits and refreshes. Batch API: "a 50 percent discount on
both input and output tokens".

- claude-fable-5.2: input $8.00 / output $40.00 - cache read $0.20 - 5m write $10.00 - checked 2026-12-18
- claude-sonnet-5.5: input $2.00 / output $10.00 - cache read $0.10 - 5m write $2.50 - checked 2026-12-18
- claude-haiku-5.5: input $0.10 / output $0.50 (prompts up to 100,000 tokens) - cache read $0.01 - 5m write $0.125 - checked 2026-12-18

## Google (Gemini)

Source: https://ai.google.dev/gemini-api/docs/pricing - Standard tab, "Paid Tier, per 1M tokens in
USD". Caching is implicit only: there is no write fee, and the context caching price is the read
rate. The Batch tab shows 50% of the Standard input and output rates, which is the discount used.

- gemini-4-carbon: input $4.00 / output $20.00 - context caching $0.20 - checked 2026-12-18
- gemini-4-neon: input $3.00 / output $15.00 - context caching $0.15 - checked 2026-12-18
- gemini-4-hydrogen: input $1.50 / output $7.50 - context caching $0.075 - checked 2026-12-18

## DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing - peak rates used (off-peak is half).
Cache-hit price is the read rate; there is no separate write fee.

- deepseek-v4-pro: input $1.32 (cache miss) / output $3.96 - cache hit $0.044 - checked 2026-12-18
- deepseek-flash: input $0.30 (cache miss) / output $1.20 - cache hit $0.006 - checked 2026-12-18
- No batch tier is offered.

## Mistral

Source: https://mistral.ai/pricing - the FAQ states the rate for Mistral Large and the general
rules: "Batch processing... reduces the price by 50%, and cached input tokens reduce input cost by
up to 90%".

- mistral-large-4: input $0.50 / output $1.50 - checked 2026-12-18
- **Gap:** the public page does not publish a per-model table, only the Mistral Large example. The
  other Mistral models are priced in the Studio console, which needs an account. Until that is
  read, Mistral is represented by one model.

## Groq

Source: https://console.groq.com/docs/models - the "Supported Models" table, read 2026-12-19. This
is Groq's own docs page and it is public; the marketing pricing URL that used to carry the table
now redirects to the homepage, which is why this was outstanding until today.

- groq-gpt-oss-120b (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M - checked 2026-12-19
- groq-gpt-oss-20b (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M - checked 2026-12-19
- No prompt-cache read price is published, so caching contributes nothing on Groq models rather
  than being guessed. No batch tier is published either.
- **Gap:** Groq's Llama models (llama-3.1-8b-instant, llama-3.3-70b-versatile) are listed as
  "Contact Sales", so there is no per-token rate to cite. Groq is represented by the two priced
  open-weight models.

## Google, smallest model

Source: https://ai.google.dev/gemini-api/docs/pricing - checked 2026-12-19.

- gemini-3.8-flash: input $0.75 / output $3.75 per 1M, cache read $0.075 - **promotional rate that
  runs to 31 December 2026**, then doubles to $1.50 / $7.50. The engine uses the promotional rate
  because that is the price in force on the submission date, and the note is here so a reader can
  see what happens on 1 January.

## Where a provider publishes fewer than three models

The brief asks for a flagship, a mid-tier and a smallest model per provider. Four of the six
publish three or more priced text models and all four are represented that way: OpenAI (4),
Anthropic (3), Google (4), DeepSeek (2). Mistral publishes one citable rate and Groq two, and
DeepSeek's current line is two models. Where the provider does not publish a rate, the engine
lists nothing rather than inventing a price, and this file says which and why.

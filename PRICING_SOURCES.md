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

## Groq - outstanding

The sixth provider is not in the engine yet. https://groq.com/pricing now redirects to the Groq
homepage and https://console.groq.com/pricing returns nothing without a session, so there is no
public per-token table to cite as of 2026-12-18. Either find the current public page (the console's
docs section may carry it) or pick a different hosted open-weight provider with a citable page
(Together, Fireworks, Replicate). No Groq model is listed in `pricing.ts` rather than listing one
with a guessed price.

# Pricing sources

Every price in `src/lib/pricing.ts` carries the official page it came from and the date it was
checked. **As of Day 1 no price has been verified**: each entry is seeded with zero rates and
`verified: false`, and the app must not describe its output as accurate until this file has a
checked date for every model.

## Outstanding checks

| Provider | Page to check |
| --- | --- |
| OpenAI | https://openai.com/api/pricing/ |
| Anthropic | https://www.anthropic.com/pricing |
| Google | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://mistral.ai/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing |
| Groq | https://groq.com/pricing |

For each model the table needs: input $/1M, output $/1M, cache read $/1M, cache write $/1M, the
batch discount, the source URL and the date checked. Format:

```
## <Provider>
- <model>: input $X / output $Y per 1M tokens — <url> — checked YYYY-MM-DD
- Prompt caching: write $X / read $Y per 1M tokens — <url> — checked YYYY-MM-DD
```

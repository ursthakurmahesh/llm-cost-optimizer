# Prompts

## Intake (the only LLM call in the product)

The system prompt and user wrapper live in `src/lib/intakePrompt.ts`; the output contract is the
Zod schema in `src/lib/intakeSchema.ts`.

Why it is shaped this way:

- JSON only, no prose, because parsing prose is guesswork and the app has to fail cleanly.
- Explicit enums for provider, task type and quality, so an invented value is rejected by the
  schema rather than silently costing the wrong model.
- The `inferred` array is the honesty mechanism: every guessed number is named, and the review
  screen marks those fields so the user knows what they are correcting.
- The `missing` array lets the model ask instead of inventing.

What did not work, in order: asking for "a rough estimate" produced prose mixed with numbers;
asking for a bare array of lines lost the per-line labels; allowing free-text provider names let
the model return "GPT-4 class" as a provider, which the engine cannot price. Each of those is now
a schema rule.

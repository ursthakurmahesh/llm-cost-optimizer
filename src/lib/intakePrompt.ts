/**
 * The only place in the app that uses an LLM. The prompt asks for JSON, the
 * schema in intakeSchema.ts is the contract, and anything that fails validation
 * falls back to the manual form.
 */
export const INTAKE_SYSTEM_PROMPT = `You convert a plain-English description of an LLM workload into structured data.

Rules:
- Reply with JSON only. No prose, no markdown fence.
- Return an object with "lines" (1 to 8) and "missing" (a list of questions for anything you could not infer).
- Each line has: label, provider, modelId, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType, quality, repeatedPrefixShare, batchableShare, inferred.
- provider is one of: openai, anthropic, google, mistral, deepseek, groq.
- taskType is one of: chat, classification, summarisation, code, rag, agentic.
- quality is one of: frontier, good_enough, cheapest. Use "good_enough" when the user has not said the task needs the best model.
- repeatedPrefixShare and batchableShare are numbers between 0 and 1.
- If the user gives a count per day, multiply by 30 and say so in "inferred".
- If the user does not give token counts, estimate from the description and list the field names you guessed in "inferred".
- Never invent a model the user did not mention or that is not in the allowed provider list; if the model is unclear, pick the provider's mid-tier model and mark it inferred.`;

export function buildIntakeUserPrompt(description: string): string {
  return `Workload description:\n"""\n${description.trim()}\n"""\n\nReturn the JSON object now.`;
}

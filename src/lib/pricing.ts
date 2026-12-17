import type { ModelPrice, Provider } from './types';

/**
 * Seed price table. Structure and units are final; the numbers are NOT.
 *
 * Every entry has `verified: false` until someone opens its `sourceUrl` and
 * confirms the number against the official pricing page, then records the date
 * in `checkedOn`. PRICING_SOURCES.md tracks which ones are outstanding. Nothing
 * in the app should be described as accurate while any entry is unverified.
 */
const SOURCES: Record<Provider, string> = {
  openai: 'https://openai.com/api/pricing/',
  anthropic: 'https://www.anthropic.com/pricing',
  google: 'https://ai.google.dev/gemini-api/docs/pricing',
  mistral: 'https://mistral.ai/pricing',
  deepseek: 'https://api-docs.deepseek.com/quick_start/pricing',
  groq: 'https://groq.com/pricing',
};

function seed(
  id: string,
  provider: Provider,
  label: string,
  tier: ModelPrice['tier'],
  inputPerMTok: number,
  outputPerMTok: number,
  cacheReadPerMTok: number,
  cacheWritePerMTok: number,
  batchDiscount: number,
): ModelPrice {
  return {
    id,
    provider,
    label,
    tier,
    inputPerMTok,
    outputPerMTok,
    cacheReadPerMTok,
    cacheWritePerMTok,
    batchDiscount,
    sourceUrl: SOURCES[provider],
    checkedOn: null,
    verified: false,
  };
}

export const MODELS: ModelPrice[] = [
  seed('gpt-4o', 'openai', 'GPT-4o', 4, 0, 0, 0, 0, 0.5),
  seed('gpt-4o-mini', 'openai', 'GPT-4o mini', 2, 0, 0, 0, 0, 0.5),
  seed('claude-sonnet', 'anthropic', 'Claude Sonnet', 4, 0, 0, 0, 0, 0.5),
  seed('claude-haiku', 'anthropic', 'Claude Haiku', 2, 0, 0, 0, 0, 0.5),
  seed('gemini-pro', 'google', 'Gemini Pro', 3, 0, 0, 0, 0, 0.5),
  seed('gemini-flash', 'google', 'Gemini Flash', 2, 0, 0, 0, 0, 0.5),
  seed('mistral-large', 'mistral', 'Mistral Large', 3, 0, 0, 0, 0, 0.5),
  seed('mistral-small', 'mistral', 'Mistral Small', 2, 0, 0, 0, 0, 0.5),
  seed('deepseek-chat', 'deepseek', 'DeepSeek Chat', 3, 0, 0, 0, 0, 0.5),
  seed('deepseek-reasoner', 'deepseek', 'DeepSeek Reasoner', 4, 0, 0, 0, 0, 0.5),
  seed('llama-groq', 'groq', 'Llama 3 on Groq', 1, 0, 0, 0, 0, 0.5),
];

export function modelById(id: string): ModelPrice | undefined {
  return MODELS.find((m) => m.id === id);
}

export function allVerified(models: ModelPrice[] = MODELS): boolean {
  return models.every((m) => m.verified);
}
